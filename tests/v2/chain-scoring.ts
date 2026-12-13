import assert from 'node:assert/strict';
import { createSim } from './fixtures';
import { FlightAdventure, type AdventureFrame } from '../../app/airrun/adventure';
import { applyRun, ensureQuests } from '../../app/airrun/progression';
import { parseSave, validateResult } from '../../app/airrun/state';
import { freshSave } from '../../app/airrun/data';

const frame = (time:number):AdventureFrame => ({time,distance:time*50,speed:50,altitude:25,
    controlling:true,boosting:false,hyper:false,theme:'coast',weather:'clear',
    availablePassages:3,availableRings:3,availableCoins:15});
const mixed=new FlightAdventure(111), repeats=new FlightAdventure(111);
for(const a of [mixed,repeats]){
    a.advance(frame(0));
    a.event('ring','a');
    a.advance(frame(1));
    a.event(a===mixed?'route':'ring','b',true);
    a.event('ring','c');
}
assert(mixed.hud()!.flow.value > repeats.hud()!.flow.value);
assert(mixed.hud()!.flow.chain===3);
assert(mixed.takeAwards().some(x=>x.kind==='flow' && x.points>0));
assert.deepEqual(mixed.takeAwards(),[]);
mixed.advance(frame(9));
assert.equal(mixed.hud()!.flow.chain,0);
assert.equal(mixed.hud()!.flow.multiplier,1);
assert.equal(mixed.hud()!.flow.value,0);

for(const end of ['damage','hyperStart','crash','finish'] as const) {
    const sim=createSim();
    sim.adventure.event('ring','1',true);
    sim.effects.set('multiplier',5);
    sim.adventure.event('ring','2',true);
    assert.equal(sim.bonus,75+150+44);
    const total=sim.bonus;
    sim.adventure.event('ring','2',true);
    assert.equal(sim.bonus,total);
    assert.equal(sim.metrics.bonus,total);
    assert.equal(sim.hud({x:0,y:0,boost:false,brake:false}).score,total);
    assert(!('vault' in sim.adventure.hud()!));
    sim.effects.clear();
    sim.adventure[end]();
    sim.adventure.finish();
    const r=sim.result(true);
    assert.equal(r.bonus,total);
    assert.equal(r.debrief?.flowBonus,44);
    assert.equal(r.debrief?.vault,undefined);
    assert(validateResult(r));
    const save=applyRun(ensureQuests(freshSave()),r);
    assert(parseSave(save));
    assert.equal(applyRun(save,r).coins,save.coins);
}

const perks=createSim();
perks.loadout.installed.add('gyro');
perks.loadout.installed.add('bearing');
perks.adventure.event('ring','centre',true);
assert.equal(perks.adventure.debrief().precisionBonus,135);
const before=perks.bonus;
perks.risk(240,'near','mark');
assert.equal(perks.bonus-before,360+18);
console.log('Immediate chain and equipment bonuses, damage, hyper, finish and recovery OK');
