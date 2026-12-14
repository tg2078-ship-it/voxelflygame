import assert from 'node:assert/strict';
import { catalog, controls, createSim, proxies } from './fixtures';
import { collisionBounds, obstacleContact } from '../../app/airrun/collision';
import { clamp, DEFAULT_SETTINGS, THEMES } from '../../app/airrun/data';
import { routePosition } from '../../app/airrun/trick-path';
import type { ThemeId } from '../../app/airrun/types';
import type { FlightSimulation } from '../../app/airrun/simulation';

const distance = 3600;
const samples = [42,73,311,731,7,88];
const results = [];

// Physical coverage and a flyable line are different properties. Check the
// silhouette, sweep the actual proxies, then fly without changing the world.
function survey(sim: FlightSimulation) {
    sim.generate(distance);
    for (const encounter of sim.encounters) {
        const signal = encounter.signal;
        if (signal) assert(!encounter.route.some(r=>r.crossing && r.z===signal.z), 'hazard conflicts with a physical opening');
    }
    const radius = { x:sim.plane.span*.34, y:1.05, z:sim.plane.length*.25 };
    const tall: number[] = [];
    const lines = [[0,24],[0,51],[-21,51],[21,51]];
    const hits = lines.map(() => 0);
    for (const o of sim.obstacles) {
        const meta = catalog.get(o.model)!, proxy = proxies.get(o.model);
        const b = collisionBounds(o,meta,proxy);
        if (b.min.z >= distance) continue;
        if (b.max.x >= -22 && b.min.x <= 22 && b.max.y >= 29) tall.push(Math.round(o.position.z));
        if (o.small) continue;
        for (const [i,[x,y]] of lines.entries()) {
            if (b.max.x < x-radius.x || b.min.x > x+radius.x || b.max.y < y-1 || b.min.y > y+1) continue;
            if (obstacleContact(o,meta,proxy,{x,y,z:0},{x,y,z:distance},radius,undefined,0)) hits[i]++;
        }
    }
    const markers = [0,...tall.sort((a,b) => a-b),distance];
    const maxgap = Math.max(...markers.slice(1).map((v,i) => v-markers[i]));
    const input = controls();
    for (let i=0; i<5500 && sim.z<distance && !sim.failed; i++) {
        sim.step(1/60,input);
        if (sim.hp < sim.maxHp || sim.rescueUsed || sim.failed) break;
    }
    return {tall:tall.length,maxgap,hits,hit:Math.round(Math.min(distance,sim.z))};
}

function fly(sim: FlightSimulation) {
    const input = controls();
    const stick = (v:number) => Math.sign(v)*(.12+.88*Math.abs(clamp(v,-1,1))**(1/1.22));
    for (let i=0; i<5400 && sim.z<distance && !sim.failed; i++) {
        const first = sim.encounters[0];
        const entry = {...(first.entry ?? {x:0,y:24}),z:Math.max(0,first.start-90)};
        const aim = routePosition(sim.encounters.flatMap(e=>e.route),sim.z+sim.speed*.3,entry);
        const dx = aim.x-sim.x, dy = aim.y-sim.y;
        input.x = stick(dx*3/(18*sim.performance.handling));
        input.y = stick(dy*3/(12*sim.performance.handling));
        input.brake = Math.abs(dx)>5 || Math.abs(dy)>4;
        sim.step(1/60,input);
    }
    return sim.z>=distance && !sim.failed && !sim.rescueUsed && sim.hp === sim.maxHp;
}

let flights = 0;
for (const {id} of THEMES) {
    const local = [];
    for (const seed of samples) {
        const route = {seed, ...(id === 'coast' ? {} : {mailRoute:id})};
        const metrics = survey(createSim(route));
        local.push(metrics);
        results.push({id,seed,...metrics});
        if (samples.indexOf(seed)<3) {
            for (const difficulty of ['standard','expert'] as const) {
                const sim = createSim({...route,profile:difficulty,settings:{...DEFAULT_SETTINGS,difficulty}});
                assert(fly(sim), `${id} ${seed} ${difficulty} requires recovery near ${Math.round(sim.z)}m`);
                flights++;
            }
        }
    }
    assert(local.every(r => r.hits[1]>0), id+' has a straight ceiling bypass');
    assert(local.reduce((sum,r) => sum+r.maxgap,0)/local.length < 380, id+' has long gaps at cruise height');
    assert(local.reduce((sum,r) => sum+r.hit,0)/local.length < 500, id+' allows unsteered flight for too long');
}
for (const difficulty of ['rookie','relaxed'] as const) {
    const sim = createSim({profile:difficulty,settings:{...DEFAULT_SETTINGS,difficulty}});
    sim.generate(distance);
    assert(!sim.encounters.some(e => e.placements.some(p=>p.role==='cutting') || e.route.some(p=>p.crossing)));
}
// At full cruise the director can choose a different generation fallback.
// Inspect real endless transitions too, without forcing a region or teleporting.
const sectors = [];
for (const difficulty of ['standard','expert'] as const) for (const seed of samples.slice(0,3)) {
    const sim = createSim({seed,profile:difficulty,settings:{...DEFAULT_SETTINGS,difficulty}});
    sim.generate(75_000);
    const zones: {theme:ThemeId;start:number;end:number}[] = [];
    for (const e of sim.encounters) {
        const last = zones.at(-1);
        if (last?.theme === e.theme) last.end = e.start+e.length;
        else zones.push({theme:e.theme,start:e.start,end:e.start+e.length});
    }
    const radius = {x:sim.plane.span*.34,y:1.05,z:sim.plane.length*.25};
    for (const {theme,start,end} of zones) {
        if (end-start < distance) continue;
        const tall: number[] = [];
        let high = 0;
        for (const o of sim.obstacles) {
            if (o.position.z < start || o.position.z >= end) continue;
            const meta = catalog.get(o.model)!, proxy = proxies.get(o.model);
            const b = collisionBounds(o,meta,proxy);
            if (b.max.x>=-22 && b.min.x<=22 && b.max.y>=29) tall.push(o.position.z);
            if (!o.small && b.max.y>=51-radius.y &&
                obstacleContact(o,meta,proxy,{x:0,y:51,z:start},{x:0,y:51,z:end},radius,undefined,0)) high++;
        }
        const markers = [start,...tall.sort((a,b)=>a-b),end];
        const gaps = Math.round(Math.max(...markers.slice(1).map((v,i)=>v-markers[i])));
        const perKm = +(tall.length*1000/(end-start)).toFixed(1);
        assert(high>0 && gaps<600 && perKm>=8, `${theme} loses its obstacles after ${start}m`);
        sectors.push({difficulty,seed,theme,start,end,tall:tall.length,perKm,gaps,high});
    }
}
assert(sectors.some(v=>v.start>0 && v.theme==='village'));
assert(sectors.some(v=>v.start>0 && v.theme==='city'));
console.log(JSON.stringify({results,flights,sectors}));
