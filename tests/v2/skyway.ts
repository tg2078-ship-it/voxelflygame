import assert from 'node:assert/strict';
import * as T from 'three';
import { AIRCRAFT, DEFAULT_SETTINGS, freshSave, ITINERARY, themeAt } from '../../app/airrun/data';
import { ASCENT, Skyway, createSkyway } from '../../app/airrun/ascent';
import { planDistricts, strikes, wallX } from '../../app/airrun/sky-districts';
import { DistrictView } from '../../app/airrun/sky-architecture';
import { PositionLights } from '../../app/airrun/position-lights';
import { Skyline } from '../../app/airrun/skyline';
import { catalog } from './fixtures';
import { SkywayView } from '../../app/airrun/skyway-view';
import { departure, validDispatch } from '../../app/airrun/dispatch-run';
import { journeyThemes } from '../../app/airrun/journey';
import { ensureQuests, applyRun } from '../../app/airrun/progression';
import { parseSave, validateResult } from '../../app/airrun/state';
import { createSim, controls } from './fixtures';

const pilot=ensureQuests(freshSave());
assert.equal(departure(pilot),'coast');
assert.equal(departure(pilot,'ascent'),'aurora');
const posted={...pilot,postAlbum:{letters:['coast' as const],gold:[],secrets:[]}};
assert.equal(departure(posted),'village');
assert.equal(departure(posted,'free'),'coast');
for(const seed of [0,42,353,0xFFFFFFFF]){
    assert.deepEqual(journeyThemes(seed),ITINERARY.slice(0,4).map(t=>t.id));
    for(let slot=0;slot<52;slot++) assert.deepEqual(themeAt(seed,slot),themeAt(0,slot));
}
for(const difficulty of ['relaxed','rookie','standard','expert'] as const){
    const settings={...DEFAULT_SETTINGS,difficulty};
    assert.equal(parseSave({...pilot,settings})?.settings.difficulty,'expert');
    for(const mode of ['endless','daily','sortie'] as const)
        assert.equal(createSim({mode,settings}).difficulty,'expert');
}
const tutorial=createSim({coach:true}), full=createSim();
assert(tutorial.speed<full.speed*.7);
const down={...controls(),y:-1};
for(let i=0;i<600;i++) tutorial.step(1/60,down);
assert(tutorial.training && !tutorial.failed && !tutorial.rescueUsed && tutorial.hp===tutorial.maxHp);
tutorial.coach=undefined;
for(let i=0;i<600&&!tutorial.failed;i++) tutorial.step(1/60,down);
assert(tutorial.rescueUsed || tutorial.failed);

const scenery=new Skyline(), lampRoot=new T.Group();
let maxFacade=0;
for(const {id} of ITINERARY){
    const sim=createSim({mailRoute:id,dispatch:'free'});
    for(const seed of [0,1,2,42,0xffffffff]){
        sim.config.seed=seed;
        scenery.update(sim);
        const mesh=scenery.blocks.mesh;
        assert(mesh.count>40 && mesh.count<=mesh.instanceMatrix.count);
        assert(mesh.instanceMatrix.array.subarray(0,mesh.count*16).every(Number.isFinite));
        maxFacade=Math.max(maxFacade,mesh.count);
    }
}
scenery.blocks.dispose();
for(const plane of AIRCRAFT){
    const model=catalog.get(plane.model)!;
    if(!Object.keys(model.sockets).some(k=>k.startsWith('nav_')||k==='tail_beacon'))continue;
    const rig=new PositionLights(lampRoot,model,[]);
    rig.update(.01,false,1);
    const mesh=rig.lamps.mesh;
    const count=mesh.count;
    assert(count>0 && count<mesh.instanceMatrix.count);
    assert(mesh.instanceMatrix.array.subarray(0,count*16).every(Number.isFinite));
    rig.update(.02,true,1);
    assert(mesh.count<count);
    rig.dispose();
}
assert.equal(lampRoot.children.length,0);

const scene=new T.Group(), view=new SkywayView(scene);
let maxBoxes=0, maxDistrict=0;
const landmarks=new Set<string>(), districtView=new DistrictView();
const wing=Math.max(...AIRCRAFT.map(plane=>plane.span*.34));
for(let seed=0;seed<64;seed++){
    const flight=new Skyway(seed), path=flight.sector.route;
    assert.deepEqual(path,createSkyway(seed).route);
    assert.equal(path.length,20);
    assert.deepEqual(flight.districts,planDistricts(seed,path));
    for(const [i,point] of path.entries()){
        const prev=path[i-1]??{cx:0,cy:24,z:0,driftX:0,driftY:0};
        const time=(point.z-prev.z)/125;
        assert(time>=1.6);
        assert(Math.abs(point.cx-prev.cx)+point.driftX+prev.driftX < time*18);
        assert(Math.abs(point.cy-prev.cy)+point.driftY+prev.driftY < time*12);
        assert(Math.abs(point.cx)+point.driftX<23 && point.cy-point.driftY>0 && point.cy+point.driftY<52);
        const district=flight.districts[i];
        assert.notEqual(district.kind,flight.districts[i-1]?.kind);
        assert.equal(district.orbit,i>=10);
        landmarks.add(district.kind);
        for(const w of district.walls){
            // Every phase of the ideal flight line must clear both walls.
            for(const phase of [-1,0,1]){
                const from={x:prev.cx+phase*prev.driftX,y:prev.cy+phase*prev.driftY,z:prev.z};
                const to={x:point.cx-phase*point.driftX,y:point.cy-phase*point.driftY,z:point.z};
                assert(!strikes(w,from,to,phase,1/60,wing));
                const x=wallX(w,phase), y=w.y;
                assert(strikes(w,{x,y,z:w.z-25},{x,y,z:w.z+25},phase,1/60,wing));
            }
        }
        if(seed<6){
            for(const detail of [true,false]){
                districtView.paint(district,detail,true);
                const mesh=districtView.batch.mesh;
                assert(mesh.count>200 && mesh.count<=mesh.instanceMatrix.count);
                maxDistrict=Math.max(maxDistrict,mesh.count);
                assert(mesh.instanceMatrix.array.subarray(0,mesh.count*16).every(Number.isFinite));
            }
            const t=point.z/95;
            flight.advance(t);
            assert(point.width>2*ASCENT.coreX && point.height>2*ASCENT.coreY);
            view.draw(flight,point.z-5,t,seed,seed%2===0);
            for(const b of [view.scenery,view.signals]){
                assert(b.mesh.count>0 && b.mesh.count<=b.mesh.instanceMatrix.count);
                assert(b.mesh.instanceMatrix.array.subarray(0,b.mesh.count*16).every(Number.isFinite));
            }
            maxBoxes=Math.max(maxBoxes,view.scenery.mesh.count);
        }
    }
}
assert.equal(landmarks.size,18);
districtView.batch.dispose();
assert(scene.children.length<=8);
view.dispose();
assert.equal(scene.children.length,0);
const damaged=new Skyway(4), block=damaged.district.walls[0];
const before={x:block.x,y:block.y,z:block.z-35},after={...before,z:block.z+35};
assert.equal(damaged.transit(before,after,1/60,wing),'impact');
assert.equal(damaged.transit(before,after,1/60,wing),undefined);
assert.equal(damaged.cross(damaged.target,0,0,true,2)?.points,ASCENT.passAward);
assert.equal(damaged.cross(damaged.target,0,0,true,4)?.points,ASCENT.coreAward);
const boundary=new Skyway(42);
const first=boundary.target;
assert.equal(boundary.cross(first,first.width/2,first.height/2,true,3)?.points,ASCENT.passAward);
assert.equal(boundary.cross(first,0,0,true,3.01),undefined);
assert.equal(boundary.cross(boundary.target,ASCENT.coreX,ASCENT.coreY,true,5)?.points,ASCENT.coreAward);
boundary.cross(boundary.target,99,0,true,8);
boundary.cross(boundary.target,0,0,false,10);
assert.equal(boundary.hud(10,0).passes,0b1011);
assert(boundary.cross(boundary.target,0,0,false,12)?.relay && !boundary.lost);

function fly(seed:number,plane:string,guide:boolean,detour=false){
    const s=createSim({id:'sky-'+seed,dispatch:'ascent',mailRoute:'aurora',seed,plane});
    const stick=(n:number)=>Math.sign(n)*(.12+.88*Math.min(1,Math.abs(n))**(1/1.22));
    assert(!s.activateE());
    for(let i=0;i<120*60 && !s.completed && !s.failed;i++){
        const p=s.skyway!.district?.relic;
        const g=detour && p && s.z<p.z ? p:s.skyway!.target, dx=g.x-s.x,dy=g.y-s.y;
        const brake=Math.abs(dx)>6||Math.abs(dy)>4;
        const h=s.performance.handling;
        s.step(1/60,guide?{x:stick(dx*4/(18*h)),y:stick(dy*4/(12*h)),boost:!brake,brake}:controls());
        if(i%300===0) assert(validateResult(s.result(true)));
    }
    assert(s.completed && !s.failed);
    assert.equal(s.skyway!.lost,!guide);
    const run=s.result();
    assert(validateResult(run));
    assert(!run.metrics.themes.length && !run.metrics.themeTime.aurora);
    return run;
}
let min=20;
for(const p of AIRCRAFT){
    const run=fly(42,p.id,true);
    assert.equal(run.dispatch!.splits.length,4);
    min=Math.min(min,run.dispatch!.sky!.cores);
}
for(const seed of [0,1,5,42,120,241,0xFFFFFFFF]){
    const lost=fly(seed,'skyhawk',false);
    assert.equal(applyRun(pilot,lost).logbook!.skyCores,undefined);
    const won=fly(seed,'skyhawk',true);
    const saved=applyRun(pilot,won);
    assert.equal(applyRun(saved,won),saved);
    assert.equal(parseSave(JSON.parse(JSON.stringify(saved)))?.logbook?.skyCores,won.dispatch!.sky!.cores);
    assert(!parseSave({...saved,logbook:{...saved.logbook,skyCores:21}}));
    assert(!validDispatch({...won,bonus:0}));
    assert(!validDispatch({...won,dispatch:{...won.dispatch!,sky:{flown:20,hits:20,cores:21,relics:0}}}));
}
const recovered=fly(42,'skyhawk',true,true);
assert.equal(recovered.dispatch?.sky?.relics,8);
assert.equal(recovered.dispatch?.sky?.temple,true);
assert.equal(parseSave(applyRun(pilot,recovered))?.logbook?.temple,true);
assert(!validDispatch({...recovered,dispatch:{...recovered.dispatch!,sky:{...recovered.dispatch!.sky!,relics:9}}}));
assert(min>=ASCENT.mastery);
console.log({airframes:AIRCRAFT.length,minimumCores:min,maxBoxes,maxDistrict,maxFacade,seeds:64});
