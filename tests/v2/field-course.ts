import assert from 'node:assert/strict';
import { AIRCRAFT, freshSave, THEMES } from '../../app/airrun/data';
import { FieldChallenge, featureAt, FlightLoadout, HAZARDS, LOADOUT, signalOutcome, validStamps } from '../../app/airrun/field-course';
import { FIELD } from '../../app/airrun/tuning';
import { InputRecorder, readControls } from '../../app/airrun/rematch';
import { applyRun, ensureQuests } from '../../app/airrun/progression';
import { parseSave, validateResult } from '../../app/airrun/state';
import { controls, createSim } from './fixtures';
import type { Input } from '../../app/airrun/types';

const seen=new Set<string>();
for(let seed=1;seed<25;seed++) {
    const draft=new FlightLoadout(), copy=new FlightLoadout();
    for(let n=1;n<=12;n++) {
        const z=n*FIELD.draftEvery, time=n*70;
        for(const d of [draft,copy]) d.step(seed,z,time);
        const offer=draft.offer!;
        assert.deepEqual(offer,copy.offer);assert.equal(new Set(offer.choices).size,3);
        assert(offer.choices.every(p=>!draft.installed.has(p)));
        offer.choices.forEach(p=>seen.add(p));
        const manual=n%2 ? 2 : undefined;
        const at=manual?time+.1:offer.deadline;
        assert.equal(draft.step(seed,z,at,manual),offer.choices[(manual??1)-1]);
        copy.step(seed,z,at,manual);
        assert.deepEqual(draft.installed,copy.installed);
    }
}
assert.equal(seen.size,Object.keys(LOADOUT).length);
const recorder=new InputRecorder();
for (const perk of [undefined,1,2,3] as const) recorder.record({...controls(),perk});
assert.deepEqual([...readControls(recorder.encode())].map(f=>f.perk),[undefined,1,2,3]);

assert.deepEqual(Object.keys(HAZARDS).sort(),THEMES.map(t=>t.id).sort());
for(const kind of Object.keys(HAZARDS) as (keyof typeof HAZARDS)[]) {
    const s={kind,side:1,x:0,y:20,z:250}, action=HAZARDS[kind][2];
    assert.equal(signalOutcome(s,-8,20,false,false,false),'clear');
    assert.equal(signalOutcome(s,0,20,false,false,false),'hit');
    assert.equal(signalOutcome(s,0,20+(action==='rise'?5:action==='sink'?-5:0),action==='brake',action==='boost',action==='roll'),'clear');
    assert.equal(signalOutcome(s,25,20,false,false,false),'bypass');
}
const challenge=new FieldChallenge();
for(let i=0;i<3;i++) {
    const z=FIELD.firstFeature+FIELD.featureJitter+i*FIELD.featureEvery;
    challenge.begin(15,z,10,60);
    assert(challenge.active);assert(featureAt(15,z));
    for(let j=1;j<=3;j++) assert.equal(challenge.pass('ice',z+j*200,10+j*2,true),j===3);
    assert(!challenge.pass('ice',z+800,18,true));
}
assert.equal(challenge.stamps.size,3);assert(validStamps([...challenge.stamps]));assert(!validStamps(['ice:missing']));
const native=createSim();native.z=FIELD.draftEvery;native.nextStart=1e7;native.step(1/60,controls());
assert.equal(native.hud(controls()).draft?.choices.length,3);
const key=native.loadout.offer!.choices[1], command:Input={...controls(),perk:2};
assert(native.activateE()); // An open draft remains selectable during a hyper manoeuvre.
native.step(1/60,command);assert(!native.loadout.offer);assert.equal(command.perk,undefined);
assert.deepEqual(native.hud(controls()).recentUpgrade,{id:key,automatic:false});
assert(!native.hud(controls()).draft);
native.loadout.offer = {choices:['cell','patch','shield'],deadline:native.time+1};
const startingCharge = native.rush.hud().charge;
native.step(1/60,{...controls(),perk:1});
assert.equal(native.rush.hud().charge, Math.min(100, startingCharge + FIELD.rushCharge));
native.loadout.offer = {choices:['shield','cell','patch'],deadline:native.time};
native.step(1/60, controls());
assert.deepEqual(native.hud(controls()).recentUpgrade,{id:'shield',automatic:true});
const record={...native.result(),fieldStamps:[...challenge.stamps]};
assert(validateResult(record));const saved=applyRun(ensureQuests(freshSave()),record);
assert.deepEqual(parseSave(saved)?.fieldStamps,record.fieldStamps);
assert.deepEqual(applyRun(saved,record).fieldStamps,saved.fieldStamps);
assert(!validateResult({...record,fieldStamps:['unknown']}));

let themes=0;
for(const theme of THEMES) {
    const sim=createSim({practice:{theme:theme.id,variant:0,plane:AIRCRAFT[0].id,night:false,weather:'clear',level:1}});
    sim.generate(4200);
    const bends=sim.encounters.flatMap(e=>e.placements).filter(p=>p.role.startsWith('approach ') && p.collision);
    assert(bends.length>=3,theme.id+' has physical approaches between gates');
    themes++;
}

// The browser audio graph is optional. A delivered sample takes precedence,
// and one missing event must leave both its synthesizer and the score active.
const { GameAudio } = await import('../../app/airrun/audio');
const failures: string[][] = [];
const audio = new GameAudio(files => failures.push(files));
const sample = {} as AudioBuffer;
let samplesPlayed = 0, notesPlayed = 0;
const param = {
    value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {},
    setTargetAtTime(value: number) { this.value = value; },
};
const gain = () => ({ gain: {...param}, connect() {} });
const audioClock = {
    state: 'running', currentTime: 2,
    decodeAudioData: async () => sample,
    createBufferSource: () => ({
        buffer: null, connect() {}, start() { assert.equal(this.buffer, sample); samplesPlayed++; },
    }),
    createOscillator: () => ({frequency:param, connect() {}, start() { notesPlayed++; }, stop() {}}),
    createGain: gain,
};
audio.context = audioClock as unknown as AudioContext;
const master = gain(), music = gain(), sfx = gain();
Object.assign(audio,{master,music,sfx});
const oldFetch = globalThis.fetch;
try {
    globalThis.fetch = async url => {
        if (String(url).endsWith('event-index.json')) return Response.json(['field-clear','field-kit']);
        return String(url).endsWith('/sfx/field-clear.mp3') ? new Response(new Uint8Array([1])) : new Response(null,{status:404});
    };
    await (audio as unknown as {loadEvents(): Promise<void>}).loadEvents();
} finally { globalThis.fetch = oldFetch; }
assert.deepEqual(failures, [['field-kit']]);
audio.event('field-clear');
assert.equal(samplesPlayed,1);
assert.equal(notesPlayed,0);
audio.event('field-kit');
assert.equal(notesPlayed,3);
audio.update(native.config.settings, null, false);
const ducked = music.gain.value;
audioClock.currentTime += 1;
audio.update(native.config.settings, null, false);
assert(music.gain.value > ducked);

console.log(JSON.stringify({perks:seen.size, themeHazards:Object.keys(HAZARDS).length, physicalApproachThemes:themes, atlasStamps:challenge.stamps.size, audioSampleAndFallback:true}));
