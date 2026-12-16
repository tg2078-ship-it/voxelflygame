import { festivalFor } from './festivals';
import { assetUrl } from './asset-url';
import type { Settings } from './types';
import type { FlightSimulation } from './simulation';
export class GameAudio {
    private readonly samples = new Map<string,AudioBuffer>();
    private duckUntil = 0;
    private failures = new Set<string>();
    constructor(private readonly onFailure?: (files: string[]) => void) {}
    private missing(name: string) {
        if (this.disposed || this.failures.has(name)) return;
        this.failures.add(name);
        this.onFailure?.([...this.failures]);
    }
    context: AudioContext | null = null;
    master: GainNode | null = null;
    music: GainNode | null = null;
    sfx: GainNode | null = null;
    engine: GainNode | null = null;
    ambient: GainNode | null = null;
    private orbital?:GainNode;
    private voices:AudioBufferSourceNode[]=[];
    private lastEvent=new Map<string,number>();
    buffers = new Map<string, AudioBuffer>();
    layers = new Map<string, {
        source: AudioBufferSourceNode;
        gain: GainNode;
    }>();
    ready = false;
    started = false;
    disposed = false;
    lastCoin = 0;
    private nextBell=0;
    private bellIndex=0;
    streams = new Map<string, {
        element: HTMLAudioElement;
        source: MediaElementAudioSourceNode;
        gain: GainNode;
    }>();
    async unlock() {
        if (this.disposed)
            return;
        if (!this.context) {
            const Constructor = window.AudioContext ?? (window as Window & {
                webkitAudioContext?: typeof AudioContext;
            }).webkitAudioContext;
            if (!Constructor)
                return;
            this.context = new Constructor();
            const c = this.context!;
            this.master = c.createGain();
            this.music = c.createGain();
            this.sfx = c.createGain();
            this.engine=c.createGain();
            this.ambient=c.createGain();
            this.engine.connect(this.master);
            this.ambient.connect(this.master);
            this.engine.gain.value=this.ambient.gain.value=0;
            const compressor = c.createDynamicsCompressor();
            compressor.threshold.value = -14;
            compressor.ratio.value = 3;
            this.music.connect(this.master);
            this.sfx.connect(this.master);
            this.master.connect(compressor);
            compressor.connect(c.destination);
            this.music.gain.value = 0;
            this.sfx.gain.value = 0;
            for (const name of ['horizon', 'velocity']) {
                const element = new Audio(assetUrl('/audio/' + name + '.mp3'));
                element.addEventListener('error', () => this.missing(name), { once: true });
                element.loop = true;
                element.preload = 'auto';
                const source = c.createMediaElementSource(element), gain = c.createGain();
                gain.gain.value = 0;
                source.connect(gain);
                gain.connect(this.music);
                this.streams.set(name, { element, source, gain });
                void element.play().catch(() => { });
            }
            void this.load();
            void this.loadEvents();
        }
        try {
            await this.context?.resume();
        }
        catch { /* A muted audio context must not prevent flight. */ }
        for (const stream of this.streams.values())
            if (stream.element.paused)
                void stream.element.play().catch(() => { });
    }
    private async loadEvents() {
        const c=this.context;
        if (!c) return;
        try {
            const index=await fetch(assetUrl('/audio/event-index.json'));
            if (!index.ok) return;
            const names: unknown=await index.json();
            if (!Array.isArray(names)) return;
            await Promise.all(names.filter((id): id is string=>typeof id==='string' && /^[a-z0-9-]+$/.test(id)).map(async id=>{
                try {
                    const file=await fetch(assetUrl('/audio/sfx/'+id+'.mp3'));
                    if (!file.ok) throw Error(String(file.status));
                    const sample=await c.decodeAudioData(await file.arrayBuffer());
                    if (!this.disposed) this.samples.set(id,sample);
                } catch { this.missing(id); }
            }));
        } catch { /* Older offline deliveries use synthesized events. */ }
    }
    async load() {
        const c = this.context;
        if (!c)
            return;
        await Promise.all(['rain', 'wind', 'propeller', 'jet', 'waves', 'city', 'forest'].map(async (name) => {
            try {
                const r = await fetch(assetUrl('/audio/' + name + '.mp3'));
                if (!r.ok) throw new Error(String(r.status));
                this.buffers.set(name, await c.decodeAudioData(await r.arrayBuffer()));
            }
            catch { this.missing(name); }
        }));
        if (!this.disposed) {
            this.ready = true;
            this.begin();
        }
    }
    begin() {
        if (this.started || !this.ready || !this.context)
            return;
        this.started = true;
        const start = this.context.currentTime + .08;
        for (const [name, buffer] of this.buffers) {
            const source = this.context.createBufferSource(), gain = this.context.createGain();
            source.buffer = buffer;
            source.loop = true;
            source.connect(gain);
            gain.connect(name==='jet'||name==='propeller'?this.engine!:this.ambient!);
            gain.gain.value = 0;
            source.start(start);
            this.layers.set(name, { source, gain });
        }
    }
    update(settings: Settings, sim: FlightSimulation | null, paused: boolean) {
        if (!this.context || !this.master)
            return;
        const c = this.context, now = c.currentTime;
        const set = (g: GainNode | null | undefined, v: number) => {
            if (g)
                g.gain.setTargetAtTime(v, now, .18);
        };
        set(this.master, settings.volume);
        set(this.music, settings.music * (paused ? .25 : now < this.duckUntil ? .48 : 1));
        set(this.sfx, settings.sfx * (paused ? .15 : 1));
        set(this.engine,settings.engine*(paused?.10:now<this.duckUntil?.68:1));
        set(this.ambient,settings.ambient*(paused?.12:1));
        const orbit=sim?.skyway?.orbit(sim.z)??0;
        if(orbit && !this.orbital && this.ambient){
            const gain=this.orbital=c.createGain();
            gain.gain.value=0;
            gain.connect(this.ambient);
            // A slowly beating fifth fades in as the atmosphere thins.
            for(const hz of [73.42,110,110.22]){
                const tone=c.createOscillator();
                tone.frequency.value=hz;
                tone.connect(gain);
                tone.start();
            }
        }
        set(this.orbital,orbit*.017);
        const flow = sim?.adventure.hud()?.flow.value ?? 0;
        const musicIntensity = sim ? Math.min(1, Math.max((sim.speed - 40) / 75, sim.combo / 18, flow / 100 * .85, sim.rush.hud().remaining > 0 ? 1 : 0)) : .05;
        set(this.streams.get('horizon')?.gain, sim ? .38 - musicIntensity*.19 : .22);
        set(this.streams.get('velocity')?.gain, sim ? (musicIntensity * .46 + (sim.eRemaining > 0 ? .32 : 0)) : 0);
        set(this.layers.get('rain')?.gain, sim ? sim.weather.rain * .45 : 0);
        set(this.layers.get('wind')?.gain, sim ? (1-orbit*.96)*Math.min(.30, sim.speed / 250 + sim.boost * .07) : .025);
        set(this.layers.get('propeller')?.gain, sim && !sim.dispatch?.sleigh && !sim.plane.jet ? .16 + sim.boost * .055 : 0);
        set(this.layers.get('jet')?.gain, sim?.plane.jet && !sim.dispatch?.sleigh ? .19 + (sim?.boost ?? 0) * .08 : 0);
        set(this.layers.get('waves')?.gain, sim?.skyway ? .12*(1-orbit) : sim && ['coast', 'river', 'waterfall'].includes(sim.theme) ? .12 : 0);
        set(this.layers.get('city')?.gain, sim && (sim.theme === 'city' || sim.theme === 'korea' && sim.variant === 0) ? .09 : 0);
        set(this.layers.get('forest')?.gain, sim && ['forest', 'village', 'farm'].includes(sim.theme) ? .09 : 0);
        if(!paused && sim?.dispatch?.sleigh && now>=this.nextBell) {
            this.event(sim.boosting ? 'sleigh-boost' : 'sleigh-bell');
            this.nextBell=now+(sim.boosting?.68:1.6);
        }
        for (const name of ['propeller', 'jet']) {
            const layer = this.layers.get(name);
            if (layer)
                layer.source.playbackRate.setTargetAtTime(sim ? Math.min(2, Math.max(.6, sim.speed / 60)) : .7, now, .15);
        }
    }
    event(kind: string) {
        const c = this.context;
        if (!c || !this.sfx || c.state !== 'running')
            return;
        const now = c.currentTime;
        if (kind === 'coin' && now - this.lastCoin < .065)
            return;
        if (kind === 'coin')
            this.lastCoin = now;
        const priority=['crash','e-start','field-clear','damage','sky-relay','sky-core','precision-link'].includes(kind);
        if(now-(this.lastEvent.get(kind)??-1)<.045)return;
        this.lastEvent.set(kind,now);
        if(priority) this.duckUntil=now+.8;
        const sample=this.samples.get(kind);
        if (sample) {
            const source=c.createBufferSource();
            source.buffer=sample; source.connect(this.sfx);
            if(this.voices.length>=12){
                if(!priority) {source.disconnect();return;}
                this.voices.shift()!.stop();
            }
            this.voices.push(source);
            source.onended=()=>{
                const index=this.voices.indexOf(source);
                if(index>=0)this.voices.splice(index,1);
                source.disconnect();
            };
            source.start(now);
            return;
        }
        const pitches: Record<string, number[]> = {
            'hangar-door':[146.83,220], 'rally-start':[392,587], 'rally-split':[494,740], relay:[587,740,880,1175],
            festival:[523,659,784], 'festival-clear':[659,784,988,1318],
            'sky-relic':[740,932,1109,1480,1864], 'sky-pass':[659,988], 'sky-core':[740,1109,1480], 'sky-relay':[494,740,988,1245,1480],
            'lap-split':[784,1046], 'lap-finish':[523,784,988,1046,1568], 'check-miss':[392,330],
            'express-pass':[523,659,784,988,1318], gift:[880,1318,1760], 'starlight-unlock':[587,740,880,1175,1109,880,988,1318,1480,1760],
            'sleigh-boost':[1175,1760], 'sleigh-bell':[1175,1568],
            'mail-collect':[659,988,1175], 'mail-express':[494,740,988,1175,1480], 'mail-secret':[784,622,988,1568],
            'field-clear':[392,494,587,784], 'field-kit':[494,660,880], 'hazard-clear':[440,660],
            'precision-link': [554, 830, 1109, 1319, 1661],
            'apex-exit':[494,740,988,1480], 'speed-pass':[587,880,1175],
            apex:[784,988], 'corner-exit':[392,587,880],
            rescue:[165,220,440], 'terrain-warning':[698,698],
            'record-pass': [523, 659, 784, 1046],
 'rush-ready': [659, 988, 1318], rush: [196, 392, 784, 1568], coin: [1046, 1568], crystal: [1318, 1975], ring: [784, 1175, 1568], repair: [523, 659, 784], shield: [440, 880], risk: [330, 660], theme: [523, 784, 1046], discover: [659, 880, 1318], 'sortie-complete': [392, 523, 659, 784, 1046, 1318, 1568], 'sortie-stage': [523, 784, 1046], choice: [784, 1175, 1568], 'operation-complete': [392, 587, 784, 988, 1175, 1568], precision: [1175, 1568, 2349], 'e-start': [110, 220, 440, 880], 'e-end': [880, 659, 523], damage: [80, 51], crash: [47, 32], pass: [587], ui: [740, 988], approval: [523, 659, 784, 1046], reward: [523, 659, 784, 1046, 1318, 1568], upgrade: [392, 523, 659, 784, 1046], notice: [] };
        const bell=kind.startsWith('sleigh-');
        const event = kind.startsWith('season-') ? festivalFor(kind.slice(7)) : undefined;
        const notes = event ? [...event.notes] : pitches[kind] ?? [];
        if(bell) notes[0]=[587,740,880,988,784,880,740,494][this.bellIndex++%8];
        for (let i = 0; i < notes.length; i++) {
            const o = c.createOscillator(), g = c.createGain();
            o.type = ['crash', 'damage'].includes(kind) ? 'sawtooth' : kind === 'e-start' ? 'triangle' : 'sine';
            const start = now + i * (event || kind==='starlight-unlock'?.12:.055), duration = bell ? .46 : kind === 'e-start' ? .7 : kind === 'crash' ? .8 : .23;
            o.frequency.setValueAtTime(notes[i], start);
            o.frequency.exponentialRampToValueAtTime(notes[i] * (kind === 'crash' ? .25 : 1.003), start + duration);
            g.gain.setValueAtTime(0, start);
            g.gain.linearRampToValueAtTime((bell ? .024 : .12) / Math.max(1, notes.length * .5), start + .01);
            g.gain.exponentialRampToValueAtTime(.0001, start + duration);
            o.connect(g);
            g.connect(this.sfx);
            o.start(start);
            o.stop(start + duration + .02);
        }
        if (['crash', 'damage', 'e-start', 'shield'].includes(kind)) {
            const size = c.sampleRate * .45, buffer = c.createBuffer(1, size, c.sampleRate), a = buffer.getChannelData(0);
            for (let i = 0; i < a.length; i++)
                a[i] = (Math.random() * 2 - 1) * Math.exp(-i / a.length * 5);
            const source = c.createBufferSource(), filter = c.createBiquadFilter(), g = c.createGain();
            source.buffer = buffer;
            filter.type = 'lowpass';
            filter.frequency.value = kind === 'crash' ? 1400 : 4500;
            g.gain.value = .16;
            source.connect(filter);
            filter.connect(g);
            g.connect(this.sfx);
            source.start(now);
        }
    }
    dispose() {
        this.disposed = true;
        for (const stream of this.streams.values()) {
            stream.element.pause();
            stream.element.removeAttribute('src');
            stream.element.load();
            stream.source.disconnect();
            stream.gain.disconnect();
        }
        this.streams.clear();
        for (const l of this.layers.values())
            l.source.stop();
        this.layers.clear();
        this.voices.length=0;
        this.buffers.clear();
        this.samples.clear();
        void this.context?.close();
    }
}
