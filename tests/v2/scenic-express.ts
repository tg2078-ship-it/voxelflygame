import assert from 'node:assert/strict';
import { AuroraExpress, EXPRESS } from '../../app/airrun/aurora-express';
import { DEFAULT_SETTINGS, freshSave, clamp } from '../../app/airrun/data';
import { ExpressView } from '../../app/airrun/express-view';
import { circuitSeed, validDispatch, validLog } from '../../app/airrun/dispatch-run';
import { routePosition } from '../../app/airrun/trick-path';
import { applyRun, ensureQuests } from '../../app/airrun/progression';
import { parseSave, validateResult } from '../../app/airrun/state';
import { lightAt, SUN_PRESETS, type SunPreset } from '../../app/airrun/weather';
import { controls, createSim } from './fixtures';

const free=createSim({dispatch:'free',mailRoute:'coast',seed:42});
for(const sun of Object.keys(SUN_PRESETS) as Exclude<SunPreset,'auto'>[]) {
    for (const sky of ['cloudy','clear','rain','snow','storm','fog'] as const) {
        const before=free.time;
        free.setScenery(sun,sky);
        assert.equal(before,free.time);
        assert.equal(lightAt(free.solarTime).phase,sun);
        assert.equal(free.weather.snow,sky==='snow');
        free.step(1/60,controls());
        assert.equal(free.weather.kind,sky==='snow'?'rain':sky);
        assert.equal(free.weather.night,lightAt(free.solarTime).night);
    }
}
free.setScenery('auto','auto');
assert.equal(free.solarTime,free.time);
assert.equal(free.weather.kind,'clear');
assert.equal(free.result(true).reward,0);
const contact=createSim({dispatch:'free',mailRoute:'coast',seed:42});
assert.equal(contact.hud(controls()).dispatch?.kind,'free');
const dive={...controls(),y:-1};
for(let i=0;i<600 && !contact.failed;i++) contact.step(1/60,dive);
assert(contact.rescueUsed || contact.failed);
assert.equal(contact.result().reward,0);
assert.equal(contact.coins,0);
assert(validateResult(contact.result()));
const ordinary=createSim();

assert(!ordinary.scenic);
ordinary.setScenery('night','rain');
assert.equal(ordinary.solarTime,0);
assert.equal(ordinary.weather.rain,0);
const train=new AuroraExpress();
train.tail=100;
for(let i=0;i<160;i++) train.step(1/60,i/60,train.tail-100,50,true);
assert(train.held>2);
train.step(1/60,3,train.tail-100,50,false);
assert.equal(train.held,0);
let won=0;
for(let i=0;i<650;i++) if(train.step(1/60,3+i/60,train.tail-100,50,true)) won++;
assert.equal(won,1);
assert(train.won);
assert(!validLog({winter:4,laps:{},conductor:1 as unknown as true}));
const settings={...DEFAULT_SETTINGS,difficulty:'standard' as const};
const ticket=ensureQuests(freshSave());
for (const seed of [42,73,311]) {
    const sim=createSim({dispatch:'winter',seed,mailRoute:'ice',settings});
    const loco=sim.dispatch!.train!;
    const view=new ExpressView();
    view.draw(sim,0,true);
    const mesh=view.batch.mesh;
    assert(mesh.count>120 && mesh.count<mesh.instanceMatrix.count);
    const startPose=mesh.instanceMatrix.array.slice();
    const input=controls();
    let last={x:0,y:24},paid=0;
    const stick=(v:number)=>Math.sign(v)*(.12+.88*Math.min(1,Math.abs(v))**(1/1.22));
    sim.config.onEvent=kind=>{if(kind==='express-pass') paid++;};
    for(let i=0;i<2400 && !sim.failed && !sim.completed;i++) {
        const routes=sim.encounters.flatMap(e=>e.route);
        const start={...last,z:Math.max(0,sim.encounters[0].start-90)};
        const goal=routePosition(routes,sim.z+sim.speed*.3,start);
        const dx=goal.x-sim.x, dy=goal.y-sim.y;
        input.x=stick(clamp(dx*3/(18*sim.performance.handling),-1,1));
        input.y=stick(clamp(dy*3/(12*sim.performance.handling),-1,1));
        input.brake=Math.abs(dx)>5 || Math.abs(dy)>4 || (!loco.won && loco.gap<91);
        input.boost=!input.brake && (loco.won || loco.gap>108);
        sim.step(1/60,input);
        last=sim.encounters[0].route.at(-1)!;
    }
    view.draw(sim,sim.time,false);
    assert.notDeepEqual(mesh.instanceMatrix.array,startPose);
    assert(mesh.instanceMatrix.array.every(Number.isFinite));
    view.batch.dispose();
    const r=sim.result();
    assert.equal(paid,1);
    assert(loco.won && sim.completed && r.dispatch!.conductor && r.bonus>=EXPRESS.bonus);
    assert(validateResult(r));
    assert(!validDispatch({...r,bonus:0}));
    const after=applyRun(ticket,r);
    assert(parseSave(after)?.logbook?.conductor);
    assert.equal(applyRun(after,r).coins,after.coins);
    console.log('ticket',seed,sim.time,r.dispatch!.splits.length);
}
const trial=createSim({dispatch:'trial',mailRoute:'coast',settings,seed:circuitSeed('coast')});
const r=trial.result(true);
assert(validDispatch({...r,difficulty:'standard',courseEdition:14,seed:circuitSeed('coast',14)}));
assert(!validDispatch({...r,difficulty:'standard',courseEdition:15,seed:circuitSeed('coast',14)}));
console.log('Photo settings, season timing, save integrity and prior circuit seeds OK');
