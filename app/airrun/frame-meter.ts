import type { WebGLRenderer } from 'three';
import type { Settings } from './types';

type Timer = { TIME_ELAPSED_EXT: number; GPU_DISJOINT_EXT: number };
type Graphics = WebGL2RenderingContext;
const capacity = 240;
type Device = 'software' | 'unreported' | 'device';
export interface FrameReport {
    device: Device;
    width: number;
    height: number;
    quality: Settings['quality'];
    frames: number;
    frameWindow: number;
    fps: number;
    p95: number;
    renderMs: number;
    gpuMs: number | null;
    gpuSamples: number;
    draws: number;
    triangles: number;
    textures: number;
    geometries: number;
}
interface Snapshot {
    enabled: boolean;
    report: FrameReport | null;
}
const empty: Snapshot = { enabled: false, report: null };
let snapshot = empty;
const listeners = new Set<() => void>();
function publish(value: Snapshot) {
    snapshot = value;
    for (const fn of listeners) fn();
}

// Per tab, opt in. No renderer name, pilot ID or timing data leaves the game.
export const performanceMeter = {
    get: () => snapshot,
    server: () => empty,
    subscribe(fn: () => void) {
        listeners.add(fn);
        return () => {
            listeners.delete(fn);
        };
    },
    set(enabled: boolean) {
        if (enabled !== snapshot.enabled) publish({ enabled, report: null });
    },
};

class Samples {
    private data = new Float64Array(capacity);
    private offset = 0;
    private count = 0;
    private total = 0;
    reset() {
        this.offset = this.count = this.total = 0;
    }
    get size() {
        return this.count;
    }
    get mean() {
        return this.total / Math.max(1, this.count);
    }
    push(value: number) {
        if (!Number.isFinite(value) || value < 0) return;
        if (this.count === capacity) this.total -= this.data[this.offset];
        this.total += value;
        this.data[this.offset] = value;
        this.offset = (this.offset + 1) % capacity;
        this.count = Math.min(capacity, this.count + 1);
    }
    percentile(p: number) {
        if (!this.count) return 0;
        const sorted = this.data.slice(0, this.count).sort();
        return sorted[Math.ceil(this.count * p) - 1];
    }
}

/** EXT_disjoint_timer_query_webgl2 is optional. Never synchronously wait on
 * the driver or read an unavailable result. A disjoint clock invalidates the
 * complete queue, including any apparently available values. */
export class GraphicsTimer {
    private timer: Timer | null;
    private pending: WebGLQuery[] = [];
    private active: WebGLQuery | null = null;
    private nextAt = -Infinity;
    private results = new Samples();
    readonly device: Device;
    constructor(private gl: Graphics) {
        this.timer = gl.getExtension('EXT_disjoint_timer_query_webgl2');
        const info = gl.getExtension('WEBGL_debug_renderer_info');
        const name = info ? String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) || '') : '';
        this.device = !name
            ? 'unreported'
            : /swiftshader|llvmpipe|softpipe|software|microsoft basic render/i.test(name)
              ? 'software'
              : 'device';
    }
    get elapsed() {
        return this.results.size ? this.results.mean : null;
    }
    get count() {
        return this.results.size;
    }
    start(now: number) {
        const gl = this.gl,
            timer = this.timer;
        if (!timer || now < this.nextAt || this.active || gl.isContextLost()) return;
        this.nextAt = now + 115;
        const target = timer.TIME_ELAPSED_EXT;
        if (gl.getParameter(timer.GPU_DISJOINT_EXT)) {
            this.clear();
            return;
        }
        while (this.pending.length) {
            const query = this.pending[0];
            if (!gl.getQueryParameter(query, gl.QUERY_RESULT_AVAILABLE)) break;
            this.results.push(Number(gl.getQueryParameter(query, gl.QUERY_RESULT)) / 1e6);
            gl.deleteQuery(query);
            this.pending.shift();
        }
        if (this.pending.length >= 4 || gl.getQuery(target, gl.CURRENT_QUERY)) return;
        const query = gl.createQuery();
        if (!query) return;
        gl.beginQuery(target, query);
        this.active = query;
    }
    finish() {
        const gl = this.gl;
        if (!this.active || !this.timer) return;
        if (!gl.isContextLost()) {
            gl.endQuery(this.timer.TIME_ELAPSED_EXT);
            this.pending.push(this.active);
        }
        this.active = null;
    }
    clear() {
        this.finish();
        if (!this.gl.isContextLost()) for (const query of this.pending) this.gl.deleteQuery(query);
        this.pending.length = 0;
        this.results.reset();
    }
}

type ObservedRenderer = Pick<WebGLRenderer, 'domElement' | 'info' | 'getContext'>;
const tidy = (n: number) => Math.round(n * 10) / 10;
export class FlightMeter {
    private gpu?: GraphicsTimer;
    private last: number | undefined;
    private reportAt = -Infinity;
    private intervals = new Samples();
    private render = new Samples();
    private flight?: object;
    private setup = '';
    private frames = 0;
    constructor(private renderer: ObservedRenderer) {}
    begin(ms: number, settings: Settings, flight: object) {
        const { width, height } = this.renderer.domElement;
        const setup = [width, height, settings.quality, settings.targetFPS].join('/');
        if (this.flight !== flight || this.setup !== setup) {
            // Keep the previous, labelled sample available during adaptive
            // resizes. A pause can fall on the first frame of a new size.
            const newFlight = this.flight !== flight;
            this.reset();
            this.setup = setup;
            this.flight = flight;
            if (newFlight && snapshot.report) publish({ enabled: true, report: null });
        }
        if (this.last !== undefined && ms > this.last) this.intervals.push(ms - this.last);
        this.last = ms;
        this.gpu ??= new GraphicsTimer(this.renderer.getContext() as Graphics);
        this.gpu.start(ms);
    }
    end(ms: number, quality: Settings['quality'], cpu: number) {
        this.gpu?.finish();
        if (!snapshot.enabled || !this.gpu) return;
        this.render.push(cpu);
        this.frames++;
        if (ms < this.reportAt || !this.intervals.size) return;
        this.reportAt = ms + 500;
        const {
            info,
            domElement: { width, height },
        } = this.renderer;
        const elapsed = this.gpu.elapsed;
        publish({
            enabled: true,
            report: {
                width,
                height,
                quality,
                device: this.gpu.device,
                frames: this.frames,
                frameWindow: this.intervals.size,
                fps: tidy(1000 / this.intervals.mean),
                p95: tidy(this.intervals.percentile(0.95)),
                renderMs: tidy(this.render.mean),
                gpuMs: elapsed == null ? null : tidy(elapsed),
                gpuSamples: this.gpu.count,
                draws: info.render.calls,
                triangles: info.render.triangles,
                geometries: info.memory.geometries,
                textures: info.memory.textures,
            },
        });
    }
    suspend() {
        this.last = undefined;
    }
    reset() {
        this.suspend();
        this.gpu?.clear();
        this.gpu = undefined;
        this.intervals.reset();
        this.render.reset();
        this.flight = undefined;
        this.reportAt = -Infinity;
        this.frames = 0;
    }
}
