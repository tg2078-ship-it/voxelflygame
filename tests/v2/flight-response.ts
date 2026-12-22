import assert from 'node:assert/strict';
import { CHECK_SECONDS, controlCheck } from '../../app/airrun/control-check';
import { FlightMotion } from '../../app/airrun/flight-motion';
import { BankExit } from '../../app/airrun/bank-exit';
import { COURSE_EDITION, AIRCRAFT } from '../../app/airrun/data';
import { proceduralPattern, recoveryLine } from '../../app/airrun/encounter-director';
import { buildEncounter, validateReachability } from '../../app/airrun/patterns';
import { validateResult } from '../../app/airrun/state';
import { catalog, controls, createSim } from './fixtures';

// Compare the same held command over equal wall time, including low frame rates.
function motionAt(rate:number) {
    const rig = new FlightMotion();
    return Array.from({length: rate/2}, (_,frame) =>
        rig.sample(1/rate, frame/rate, .5, 1, -.4, false, false)).at(-1)!;
}
const low = motionAt(30), high = motionAt(120);
for (const key of Object.keys(low) as (keyof typeof low)[])
    assert(Math.abs(low[key]-high[key]) < 1e-8, key);
const response = new FlightMotion();
response.cue('damage',1,false);
assert.equal(response.advance(.03,false),0);
assert(response.holding);
assert(Math.abs(response.advance(.05,false) - (.08 - .065*.74)) < 1e-9);
assert(!response.holding);
response.cue('rescue',2,true);
assert.equal(response.advance(.02,true),.02);
const reduced = response.sample(.1,2,1,1,1,true,true);
for (const key of ['pitch','wing','cameraBank','lateral','pull','fov'] as const) assert.equal(reduced[key],0);

const braking = new FlightMotion().sample(.2,.2,0,0,0,false,false,true);
assert(braking.pull < 0 && braking.fov < 0 && braking.pitch > 0);
assert.equal(new FlightMotion().sample(.2,.2,0,1,.5,false,true,true).yaw,0);
const checking = Array.from({length: 600}, (_,i) => controlCheck(i/100,false));
for (const axis of ['x','y'] as const) {
    assert.equal(Math.max(...checking.map(p=>p[axis])), 1);
    assert.equal(Math.min(...checking.map(p=>p[axis])), -1);
}
for (const t of [-1,0,CHECK_SECONDS,7]) assert.deepEqual(controlCheck(t,false),{x:0,y:0,spool:0,brake:0});
assert(controlCheck(2,true).spool < controlCheck(2,false).spool);

for (const delay of [.05,.50,.6,1.59,1.61]) {
    const exit = new BankExit();
    exit.steer(1,3,1,true);
    assert(exit.cross(1.1));
    assert.equal(exit.release(1.1+delay,1),delay < 1.6);
    assert.equal(exit.quickExit,delay < .55);
    assert(!exit.release(1.1+delay,1));
    exit.reset();
    assert(!exit.quickExit && !exit.active(1.1+delay));
}
function throughGate(frames:number, dx:number, role:string) {
    const events:string[]=[];
    const sim=createSim({onEvent:kind=>events.push(kind)});
    sim.encounters=[sim.encounters[0]];
    sim.encounters[0].route=[];
    sim.nextStart=1e8;
    sim.obstacles=[]; sim.pickups=[];
    const input={...controls(),boost:true};
    for(let i=0;i<frames;i++)sim.step(1/60,input);
    sim.encounters[0].route.push({z:sim.z+.1,x:sim.x+dx,y:sim.y,width:22,height:16,dangerX:sim.x+14,dangerY:sim.y,role});
    for(let i=0;i<6;i++)sim.step(1/60,input);
    return events.filter(k=>k==='speed-pass').length;
}
assert.equal(throughGate(70,0,'wall'),1);
assert.equal(throughGate(70,3,'wall'),0);
assert.equal(throughGate(70,0,'orientation'),0);
assert.equal(throughGate(1,0,'wall'),0);

// On the two v10 histories even the same level-4 Skyhawk has different velocity contracts.
const sim=createSim({mode:'sortie',level:4,contractId:'velocity',profile:'standard'});
for(let i=0;i<240;i++)sim.step(1/60,controls());
const result=sim.result();
function velocity(first:number, courseEdition:number) {
    return validateResult({...result,courseEdition, trace:undefined,
        contract:{...result.contract!,targets:[first,first*2,first*3]}});
}
assert(velocity(1750,10) && velocity(1675,10));
assert(!velocity(1725,10) && !velocity(1750,COURSE_EDITION));
assert(velocity(1675,COURSE_EDITION));
assert(!validateResult({...result,difficulty:'unknown'}));

// Even at maximum forward speed the emergency grammar must retain physical turns.
const span = Math.max(...AIRCRAFT.map(a=>a.span));
for(const difficulty of ['standard','expert','rookie','relaxed'] as const) {
    for(let seed=1;seed<=6;seed++) {
        const entry = {x:seed%2 ? -22 : 22,y:seed%2 ? 14 : 42,z:4096};
        const plan = proceduralPattern('city',0,seed,4,entry.z,0,difficulty,60,span);
        const recovered = recoveryLine(plan,entry,125,1,span,false);
        const sector = buildEncounter(recovered,entry.z,seed,{byId:catalog},span,5,entry,true);
        assert(validateReachability(sector,125,1,span,entry));
        assert.equal(sector.route.length,plan.steps.length);
        assert(sector.route.length >= 2 && sector.placements.some(p=>p.course && p.collision));
        assert(sector.pickups.some(p=>p.kind==='ring'));
    }
}
