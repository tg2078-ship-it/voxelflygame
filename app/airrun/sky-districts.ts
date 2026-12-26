import type { AircraftSweep } from './aircraft-sweep';
import { clamp, rng } from './data';
import type { Beacon } from './ascent';
import type { Vec } from './types';

const GARDENS=['aqueduct','windmill','orchard','harbour'] as const;
const TEMPLE=['palace','belfry','waterfall','highbridge'] as const;
const BELT=['mine','comet','quarry','observatory'] as const;
const STATION=['shipyard','reactor','drydock','array'] as const;
export type DistrictKind=(typeof GARDENS|typeof TEMPLE|typeof BELT|typeof STATION)[number] | 'portal' | 'terminus';
export type Solid=Vec & { w:number; h:number; d:number; drift:number; phase:number; };
export interface District {
    index:number; kind:DistrictKind; seed:number; side:number; orbit:boolean;
    z:number; tower:number; curve:number; height:number;
    walls:Solid[]; relic?:Vec;
    lift:number;
}

// A bag gives each stage its own landmarks without repeating a single prefab
// down a lane. Geometry is planned *after* the flight line, with independent RNG.
export function planDistricts(seed:number,route:Beacon[]): District[] {
    const random=rng(seed^0x719dd213);
    const order: DistrictKind[]=[];
    for (const kit of [GARDENS,TEMPLE,BELT,STATION]){
        const bag=[...kit];
        if(kit===GARDENS) order.push(...bag.splice(bag.indexOf('aqueduct'),1));
        while(bag.length) order.push(...bag.splice(Math.floor(random()*bag.length),1));
        if(kit===TEMPLE) order.push('portal');
        else if(kit===STATION) order.push('terminus');
        else order.push(order[order.length-4+Math.floor(random()*3)]);
    }
    return route.map((g,i)=>{
        const prev=route[i-1]??{cx:0,cy:24,z:0,driftX:0,driftY:0};
        const side=g.cx>prev.cx?-1:1,orbit=i>=10;
        const kind=order[i];
        const walls:Solid[]=[];
        // Protect the whole turn, including both ends of the moving gate and
        // the swept wing radius of the largest aircraft, at every drift phase.
        const left=Math.min(g.cx-g.driftX,prev.cx-prev.driftX)-17;
        const right=Math.max(g.cx+g.driftX,prev.cx+prev.driftX)+17;
        const floor=Math.min(g.cy-g.driftY,prev.cy-prev.driftY)-9;
        const roof=Math.max(g.cy+g.driftY,prev.cy+prev.driftY)+9;
        const approach=g.z-(g.z-prev.z)*(.32+random()*.21);
        const drift=orbit?2.7:0;
        const phase=random()*6.28;
        // An offset cliff runs along the outside of a bank. A second feature
        // narrows the exit vertically. Both use the same shape for draw and sweep.
        const axis=side<0?left:right;
        walls.push({x:axis+side*(13+drift),y:prev.cy,z:approach,w:26,h:31+random()*24,d:18+random()*18,drift,phase});
        const low=g.cy>prev.cy;
        const deck=low ? Math.max(floor,g.cy-g.driftY-13) : Math.min(roof,g.cy+g.driftY+13);
        walls.push({x:g.cx,y:deck+(low?-1:1)*8,z:g.z-16,w:46+random()*16,h:16,d:13,drift:0,phase});
        // Offset side caches are possible on both climb and dive lines. Their
        // deviation is optional and leaves at least 90 m to recover the gate.
        const relic=[1,3,5,7,11,13,16,18].includes(i) ? {
            x:clamp(prev.cx*.43+g.cx*.57-side*4,-19,19),
            y:clamp(prev.cy*.43+g.cy*.57+(low?4:-4),8,44),z:g.z-(g.z-prev.z)*.48
        } : undefined;
        return {kind,index:i,seed:Math.floor(random()*2147483647),side,orbit,z:g.z,
            tower:68+random()*29,curve:random()*2-1,height:random()*24+10,walls,relic,
            lift:!orbit && low ? 1.7 : 0};
    });
}

export function wallX(wall:Solid,time:number) {
    return wall.x+Math.sin(time*1.3+wall.phase)*wall.drift;
}
// Slab intersection in the moving block's reference frame. This also catches
// grazing a corner between frames without a diagonally oversized hit box.
export function strikes(wall:Solid,from:Vec,to:Vec,time:number,dt:number,wing:number | AircraftSweep) {
    if (typeof wing !== 'number') {
        const x = wallX(wall, time);
        return wing.crossesBox(from, to, {
            min: { x: x - wall.w/2, y: wall.y - wall.h/2, z: wall.z - wall.d/2 },
            max: { x: x + wall.w/2, y: wall.y + wall.h/2, z: wall.z + wall.d/2 },
        }, x - wallX(wall, time - dt));
    }
    if (from.z>wall.z+wall.d/2 || to.z<wall.z-wall.d/2) return false;
    let enter=0, exit=1;
    function axis(a:number,b:number,extent:number){
        if(a===b) return Math.abs(a)<=extent;
        const lo=(-extent-a)/(b-a),hi=(extent-a)/(b-a);
        enter=Math.max(enter,Math.min(lo,hi));
        exit=Math.min(exit,Math.max(lo,hi));
        return enter<=exit;
    }
    return axis(from.z-wall.z,to.z-wall.z,wall.d/2)
        && axis(from.x-wallX(wall,time-dt),to.x-wallX(wall,time),wall.w/2+wing)
        && axis(from.y-wall.y,to.y-wall.y,wall.h/2+1.05);
}
