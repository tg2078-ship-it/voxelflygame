import { AirPost, postalTour, validAlbum, postalWeek, weeklyStops, weeklyDelivery, validWeekly, WEEKLY_REWARD } from '../../app/airrun/air-post';
import { Skyline } from '../../app/airrun/skyline';
import { Sleigh } from '../../app/airrun/sleigh';
import { WinterVillage } from '../../app/airrun/winter-village';
import { REGIONAL_FLIGHTS,REGIONAL_PRIZE,SkyDirector } from '../../app/airrun/sky-events';
import assert from 'node:assert/strict';
import { clamp, DEFAULT_SETTINGS, THEMES, freshSave } from '../../app/airrun/data';
import { routePosition } from '../../app/airrun/trick-path';
import { controls, createSim } from './fixtures';
import { circuitSeed, validDispatch, validLog, inSeason } from '../../app/airrun/dispatch-run';
import { applyRun, ensureQuests } from '../../app/airrun/progression';
import { parseSave, validateResult } from '../../app/airrun/state';

function fly(sim: ReturnType<typeof createSim>, boost=true,local=false) {
    const input = controls();
    let last = {x:0, y:24};
    const stick = (n: number) => Math.sign(n) * (.12 + .88 * Math.min(1, Math.abs(n)) ** (1/1.22));
    for (let frame = 0; frame < 65*60 && !sim.failed && !sim.completed; frame++) {
        const routes = sim.encounters.flatMap(e => e.route);
        const start = {...last, z:Math.max(0, sim.encounters[0].start - 90)};
        const goal = routePosition(routes, sim.z + sim.speed * .3, start);
        const dx = goal.x - sim.x, dy = goal.y - sim.y;
        input.x = stick(clamp(dx * 3 / (18 * sim.performance.handling), -1, 1));
        input.y = stick(clamp(dy * 3 / (12 * sim.performance.handling), -1, 1));
        input.brake = Math.abs(dx) > 5 || Math.abs(dy) > 4;
        input.boost = boost && !input.brake;
        const event=sim.skyDirector.current;
        if(local && event){
            input.boost=event.id==='meteor';
            input.brake=event.id==='lantern';
        }
        sim.step(1/60, input);
        if(local && sim.fieldChallenge.stamps.has(sim.theme+':local'))return true;
        last = sim.encounters[0].route.at(-1)!;
    }
    return !sim.failed;
}


const settings={...DEFAULT_SETTINGS,difficulty:'standard' as const};
const base=ensureQuests(freshSave());
let pilot=base;
const times:number[]=[];
for (const {id} of THEMES) {
    const sim=createSim({id,dispatch:'trial',seed:circuitSeed(id),mailRoute:id,settings});
    assert.equal(sim.activateE(),false);
    assert.equal(sim.theme,id);
    assert(fly(sim));
    const r=sim.result();
    assert.equal(r.dispatch?.splits.length,4,id);
    assert(validDispatch(r) && validateResult(r),id);
    assert(r.dispatch?.lap);
    times.push(sim.time);
    pilot=applyRun(pilot,r);
    assert.deepEqual(pilot.logbook!.laps[id],r.dispatch.lap);
    assert.equal(applyRun(pilot,r),pilot);
    assert(!pilot.runs[0].dispatch!.lap);
}
assert.equal(Object.keys(pilot.logbook!.laps).length,13);
assert.deepEqual(pilot.bests,base.bests);
assert(parseSave(JSON.parse(JSON.stringify(pilot))));
const broken=structuredClone(pilot);
broken.logbook!.laps.coast!.splits.reverse();
assert(!validLog(broken.logbook!) && !parseSave(broken));
const lap=pilot.logbook!.laps.coast!;
const ghost=createSim({id:'race',dispatch:'race',seed:circuitSeed('coast'),mailRoute:'coast',settings,lap,rival:{replay:lap.replay,score:0}});
assert(fly(ghost));
assert.equal(ghost.hud(controls()).dispatch!.delta,0);
assert(validateResult(ghost.result()));
for (const seed of [42,73,311]){
    const sim=createSim({dispatch:'winter',seed,mailRoute:'ice',settings});
    const village=new WinterVillage();
    village.draw(sim,12,true);
    assert(village.batch.mesh.count>0 && village.batch.mesh.count<=1200);
    village.batch.dispose();
    assert(fly(sim));
    assert.equal(sim.dispatch?.splits.length,4);
    assert(sim.weather.snow);
    assert(validateResult(sim.result()));
    const unlocked=applyRun(base,sim.result());
    const restored=parseSave(JSON.parse(JSON.stringify(unlocked)));
    assert.equal(restored?.logbook?.winter,4);
}
const missed=createSim({id:'partial',dispatch:'winter',seed:42,mailRoute:'ice',settings});
fly(missed,false);
assert.equal(missed.dispatch!.stage,3);
const partial=applyRun(base,missed.result(true));
assert.equal(partial.logbook!.winter,3);
const last=createSim({id:'last',dispatch:'winter',winterStage:3,seed:42,mailRoute:'ice',settings});
assert(fly(last) && last.completed);
assert.equal(applyRun(partial,last.result()).logbook!.winter,4);
assert(!inSeason(new Date('2026-11-30T23:59:59Z')));
assert(inSeason(new Date('2026-12-01T00:00:00Z')));
assert(inSeason(new Date('2027-01-06T23:59:59Z')));
assert(!inSeason(new Date('2027-01-07T00:00:00Z')));
const sleigh=new Sleigh();
const still=sleigh.rig.mesh.instanceMatrix.array.slice();
sleigh.update(.12,.4,1,false);
assert.notDeepEqual(sleigh.rig.mesh.instanceMatrix.array,still);
for(const batch of [sleigh.rig,sleigh.hull,sleigh.dust]){
    assert(batch.mesh.count>0 && batch.mesh.count<=batch.mesh.instanceMatrix.count);
    assert(batch.mesh.instanceMatrix.array.every(Number.isFinite));
}
sleigh.dispose();
const tour=postalTour('city');
assert.equal(tour[0].id,'city');
assert.equal(new Set(tour).size,13);
assert.deepEqual(tour,postalTour('city'));
const free=createSim({mailRoute:'city',dispatch:'free',settings});
const skyline=new Skyline();
skyline.update(free);
assert(skyline.blocks.mesh.count>100 && skyline.blocks.mesh.count<1000);
const basis=skyline.blocks.mesh.instanceMatrix.version;
skyline.update(free);
assert.equal(skyline.blocks.mesh.instanceMatrix.version,basis);
skyline.blocks.dispose();
for(let i=0;i<60*50;i++) free.step(1/60,{...controls(),y:-1,boost:true});
assert(free.failed && free.rescueUsed);
assert.equal(free.result().reward,0);
assert.equal(applyRun(base,free.result(true)),base);
const adventure=createSim({mailRoute:'forest',dispatch:'sleigh',settings});
assert(adventure.dispatch?.sleigh);
assert(fly(adventure));
const report=adventure.result(true);
assert(validateResult(report));
assert(report.postAlbum?.letters.includes('forest'));
const saved=applyRun(base,report);
assert(parseSave(saved)?.postAlbum?.letters.includes('forest'));
assert(!validAlbum({letters:['city'],gold:['farm'],secrets:[]}));
const mark=adventure.encounters.flatMap(e=>e.route).find(p=>p.role!=='orientation')!;
const post=new AirPost();
const parcel={...mark,airmail:true};
const offCentre=new AirPost();
assert.equal(offCentre.cross(parcel,'city',1.1,0,4,false)?.points,160);
assert.equal(offCentre.discover('city',4,0),undefined);
for (const t of [10,21]){
    assert.equal(post.cross(parcel,'city',0,0,t,false)?.points,160);
    if(t===10) assert.equal(post.discover('city',t+1,0),'loop');
    assert.equal(post.cross(mark,'city',0,0,t+3,true)?.points,400);
    assert.equal(post.discover('city',t+4,3),t===10?'midnight':'crane');
}
assert(validAlbum(post.album()));
const dir=new SkyDirector();
const scene=createSim({seed:50,settings});
scene.generate(2400);
scene.z=660;scene.speed=60;scene.time=16;
dir.step(scene);
assert.equal(dir.current?.stage,'scheduled');
scene.time=17; dir.step(scene);
assert.equal(dir.hud()?.stage,'telegraph');
scene.time=20; dir.step(scene);
assert.equal(dir.hud()?.stage,'active');
assert.equal(dir.cross(935,21,true,true,true),0);
assert.equal(dir.cross(935,21,true,true,true),0);
assert(dir.cross(1268,22,true,true,true)>0);
assert.equal(dir.cross(1556,23,true,true,true),0);
scene.time=25;dir.step(scene);
assert(!dir.hud());
console.log('13 timed courses',Math.min(...times),Math.max(...times),'ghost, tour, letters, seasons, events, saves OK');

// All regional pairs must change technique. A repeated or incorrectly
// flown gate consumes the opportunity but cannot duplicate an award.
for(const theme of THEMES){
    const stage=new SkyDirector();
    const sim=createSim({seed:50,settings});
    sim.generate(2400);
    sim.theme=theme.id;
    for(const e of sim.encounters)e.theme=theme.id;
    sim.z=660;
    sim.speed=60;
    for(const t of [16,17,20]){sim.time=t;stage.step(sim);}
    const [,,first,second]=REGIONAL_FLIGHTS[theme.id];
    assert.notEqual(first,second);
    assert.equal(stage.hud()?.region,theme.id);
    assert.equal(stage.hud()?.id,first);
    const gate=(z:number,action:string)=>stage.cross(z,21,action==='flock',action==='meteor',action==='lantern');
    assert.equal(gate(900,second),0);
    assert.equal(gate(900,first),0);
    assert.equal(stage.hud()?.hits,0);
    assert.equal(gate(990,first),0);
    assert.equal(stage.hud()?.id,second);
    assert.equal(gate(1220,second),REGIONAL_PRIZE);
    assert.equal(gate(1280,second),0);
}
// Replay the first festival against actual procedural districts. This must
// use stick inputs and the normal tick so the postal markers and gust warnings
// have their usual priority. Verify the stamp survives settlement and reload.
for(const theme of THEMES){
    const sim=createSim({id:'festival-'+theme.id,seed:42,mailRoute:theme.id});
    assert(fly(sim,false,true));
    const result=sim.result();
    assert(validateResult(result));
    const stamp=theme.id+':local';
    assert(result.fieldStamps?.includes(stamp));
    const saved=applyRun(base,result);
    assert(parseSave(saved)?.fieldStamps?.includes(stamp));
    assert.equal(applyRun(saved,result),saved);
}
const sunday=postalWeek(Date.parse('2026-12-13T23:59:59Z'));
assert.equal(postalWeek(Date.parse('2026-12-14T00:00:00Z')),sunday+1);
const stops=weeklyStops(sunday);
const week=weeklyDelivery(undefined,stops.slice(0,2),sunday);
assert(validWeekly(week.data) && !week.reward);
const cleared=weeklyDelivery(week.data,stops,sunday);
assert.equal(cleared.reward,WEEKLY_REWARD);
assert.equal(weeklyDelivery(cleared.data,stops,sunday).reward,0);
assert.equal(weeklyDelivery(cleared.data,stops,sunday-1).reward,0);
assert.equal(weeklyDelivery(cleared.data,[],sunday+1).data.medals,1);
