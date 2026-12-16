import assert from 'node:assert/strict';
import { PrecisionLink, LINK_RANGE } from '../../app/airrun/precision-link';
import { parseSave, validateResult } from '../../app/airrun/state';
import { applyRun, ensureQuests, makeQuest, QUESTS } from '../../app/airrun/progression';
import { freshSave } from '../../app/airrun/data';
import { controls, createSim } from './fixtures';

const link = new PrecisionLink();
link.arm(100, 2);
assert.equal(link.cross(100, 2, true), 0);
assert.equal(link.cross(131, 2.5, true), 0);
assert.equal(link.cross(100 + LINK_RANGE, 8, true), 500);
assert.equal(link.cross(100 + LINK_RANGE, 8, true), 0);
link.arm(100 + LINK_RANGE, 8);
assert.equal(link.cross(550, 9, true), 0);
link.arm(600, 10);
assert.equal(link.cross(601 + LINK_RANGE, 17, true), 0);
link.arm(1100, 19);
link.interrupt(1200);
assert.equal(link.cross(1250, 21, true), 0);

function corridor(boost: boolean, offset = 0) {
    const events: string[] = [];
    const sim = createSim({onEvent: kind => events.push(kind)});
    const first = sim.encounters[0];
    const route = {...first.route[0], x: sim.x, y: sim.y, dangerX: sim.x, dangerY: sim.y, z: 145, role: 'under'};
    sim.pickups = [{id: 739, kind:'ring', x:sim.x+offset, y:sim.y, z:10, radius:6, risk:true, collected:false}];
    sim.encounters = [{...first, start:0, route:[route], passed:new Set()}];
    sim.obstacles = [];
    sim.nextStart = 1e9;
    while (sim.z < 155 && !sim.failed) sim.step(1/60,{...controls(),boost});
    assert.equal(sim.metrics.rings, 1);
    assert.equal(sim.metrics.narrow, 1);
    assert.equal(sim.metrics.links ?? 0, offset ? 0 : 1);
    assert.equal(events.filter(e=>e==='precision-link').length, offset ? 0 : 1);
    const expected = offset ? 0 : boost ? 500 : 350;
    assert.equal(sim.metrics.linkPoints ?? 0,expected);
    assert.equal(sim.hud(controls()).precisionLink?.points ?? 0,expected);
    const result = sim.result(true);
    assert(validateResult(result));
    assert.equal(result.score,result.distance+result.bonus);
    assert.equal(result.bonus,sim.bonus);
    return result;
}
const successful = corridor(false);
corridor(true);
corridor(false,4);
for (const config of [{mode:'daily' as const}, {mode:'sortie' as const}, {coach:true}]) {
    const sim = createSim(config);
    sim.adventure.event('ring','initial',true);
    assert.equal(sim.hud(controls()).precisionLink,undefined);
}
const manual = createSim();
manual.adventure.event('ring','initial',true);
manual.damage(10);
assert.equal(manual.hud(controls()).precisionLink,undefined);

const original = ensureQuests(freshSave());
delete original.challengeRevision;
original.coins = 105;
original.career = 8;
original.careerProgress = 250;
original.quests[0] = {...original.quests[0],id:'C01', progress:25};
original.quests[1] = {...original.quests[1],id:'I01', progress:35};
original.quests[5] = {...original.quests[5],id:'P03', progress:1};
original.quests[2] = {...original.quests[2],id:'T09', progress:0};
const snapshot = structuredClone(original);
const save = parseSave(original)!;
assert.deepEqual(snapshot,original);
assert.equal(save.coins,105+60+120+120);
assert.equal(save.careerProgress,3);
assert.equal(save.quests.length,6);
assert.equal(new Set(save.quests.map(q=>q.uid)).size,6);
assert.equal(new Set(save.quests.map(q=>q.id)).size,6);
assert.deepEqual(save.quests[2],original.quests[2]);
assert.deepEqual(parseSave(save),save);
assert.equal(parseSave({...original, quests:original.quests.map((q,i)=>i===0?{...q,progress:51}:q)}),null);
assert.equal(parseSave({...original, quests:original.quests.map((q,i)=>i===0?{...q,id:'X99'}:q)}),null);
const settled = applyRun(save,successful);
assert.equal(settled.quests[2].progress,1);
assert.deepEqual(applyRun(settled,successful),settled);
for (let i=0;i<900;i++) {
    const slot=i%6;
    const replacement=makeQuest(save,slot,save.quests.map(q=>q.id));
    assert(QUESTS.some(q=>q.id===replacement.id));
    assert(!save.quests.some(q=>q.id===replacement.id));
    save.quests[slot]=replacement;
}
console.log('Precision links, physical gate crossings, exclusions, migration and 900 quest replacements passed');
