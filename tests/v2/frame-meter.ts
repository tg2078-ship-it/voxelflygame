import assert from 'node:assert/strict';
import { FlightMeter, GraphicsTimer, performanceMeter } from '../../app/airrun/frame-meter';
import { DEFAULT_SETTINGS } from '../../app/airrun/data';
import type { WebGLRenderer } from 'three';

let issued = 0,
    removed = 0,
    active = 0,
    read = 0,
    enabled = true,
    available = false,
    disjoint = false,
    lost = false;
const gl = {
    QUERY_RESULT: 3,
    QUERY_RESULT_AVAILABLE: 4,
    CURRENT_QUERY: 5,
    isContextLost: () => lost,
    getExtension: (ext: string) =>
        !enabled
            ? null
            : ext === 'WEBGL_debug_renderer_info'
              ? { UNMASKED_RENDERER_WEBGL: 6 }
              : { TIME_ELAPSED_EXT: 1, GPU_DISJOINT_EXT: 2 },
    getParameter: (v: number) => (v === 6 ? 'ANGLE, SwiftShader' : disjoint),
    getQuery: () => active,
    createQuery: () => ++issued,
    beginQuery: (id: number, q: number) => {
        assert(!active);
        active = q;
    },
    endQuery: () => {
        assert(active);
        active = 0;
    },
    deleteQuery: () => removed++,
    getQueryParameter: (q: number, what: number) => {
        if (what === 4) return available;
        assert(available && !disjoint);
        read++;
        return 5700000;
    },
} as unknown as WebGL2RenderingContext;

const timer = new GraphicsTimer(gl);
assert.equal(timer.device, 'software');
for (let i = 0; i < 8; i++) {
    timer.start(i * 120);
    timer.finish();
}
assert.equal(issued, 4, 'bound outstanding work');
assert.equal(read, 0, 'never wait for results');
available = true;
timer.start(1200);
timer.finish();
assert.equal(read, 4);
assert.equal(timer.elapsed, 5.7);
disjoint = true;
timer.start(1400);
timer.finish();
assert.equal(timer.elapsed, null);
assert.equal(read, 4);
assert.equal(issued, removed);
disjoint = false;
timer.start(1550);
timer.clear();
assert.equal(active, 0);
assert.equal(issued, removed);
lost = true;
timer.start(1700);
timer.finish();
assert.equal(issued, removed);
lost = false;
enabled = false;
const noTimer = new GraphicsTimer(gl);
noTimer.start(0);
noTimer.finish();
assert.equal(noTimer.elapsed, null);
assert.equal(noTimer.device, 'unreported');

const renderer = {
    getContext: () => gl,
    domElement: { width: 960, height: 540 },
    info: { render: { calls: 78, triangles: 390011 }, memory: { textures: 7, geometries: 310 } },
} as unknown as WebGLRenderer;
const flight = {},
    meter = new FlightMeter(renderer);
const frame = (ms: number, run = flight) => {
    meter.begin(ms, DEFAULT_SETTINGS, run);
    meter.end(ms, DEFAULT_SETTINGS.quality, 3.427);
};
assert.equal(performanceMeter.get().enabled, false);
let changed = 0;
const off = performanceMeter.subscribe(() => changed++);
performanceMeter.set(true);
for (let i = 0; i < 401; i++) frame(i * 20);
assert(changed < 20, 'HUD updates at most twice per second');
const stats = performanceMeter.get().report!;
assert.equal(stats.gpuMs, null);
assert.equal(stats.fps, 50);
assert.equal(stats.p95, 20);
assert.equal(stats.renderMs, 3.4);
assert.equal(stats.triangles, 390011);
meter.suspend();
frame(42000);
assert.equal(performanceMeter.get().report!.fps, 50, 'pause is not GPU work');
renderer.domElement.width = 720;
frame(42020);
assert.equal(performanceMeter.get().report?.width, 960, 'pause during an adaptive resize keeps the last complete sample');
frame(42040);
assert.equal(performanceMeter.get().report?.width, 720);
assert.equal(performanceMeter.get().report?.frameWindow, 1, 'new resolution starts a new window');
frame(42060, {});
assert.equal(performanceMeter.get().report, null, 'new flight starts a new window');
performanceMeter.set(false);
assert.equal(performanceMeter.get().report, null);
off();
meter.reset();
console.log('Frame statistics, timer backlog, disjoint clocks, pauses, reset and software fallback OK');
