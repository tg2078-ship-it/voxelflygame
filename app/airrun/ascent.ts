import type { AircraftSweep } from './aircraft-sweep';
import { clamp, rng, smooth } from './data';
import { planDistricts, strikes, type District, type Solid } from './sky-districts';
import type { Encounter, RoutePoint, Vec } from './types';

// A finite flight with four relays. Only the luminous aperture at the plane
// of a relay scores. The support islands and satellites are outside the arena.
export const ASCENT = {
    perLeg:5, legs:4, required:4, mastery:6, coreX:2.7, coreY:2.2,
    coreAward:420, passAward:115, legAward:700, relicAward:550, relicRadius:3.7, templeKeys:3,
} as const;
export const LEG_NAMES = [
    ['바람의 정원','Wind gardens'], ['구름 신전','Cloud temple'],
    ['유성 지대','Meteor belt'], ['새벽 정거장','Dawn station'],
] as const;
export interface AscentScore { flown:number; hits:number; cores:number; relics:number; temple?:true }
export interface AscentHud extends AscentScore {
    leg:number; cleared:number; range:number; orbit:boolean; feedback?:'miss'|'hit'|'core'|'relay'|'relic'|'impact';
    sealed:boolean; passes:number;
}
export interface Beacon extends RoutePoint {
    cx:number; cy:number; phase:number; driftX:number; driftY:number;
}
export type AscentSector = Omit<Encounter, "route"> & {route:Beacon[]};
export function createSkyway(seed:number): AscentSector {
    const random=rng(seed ^ 0x57a71);
    const route:Beacon[]=[];
    let x=0,y=24,z=0;
    let turn=random()<.5?1:-1, climb=random()<.5?1:-1;
    for(let i=0;i<ASCENT.legs*ASCENT.perLeg;i++){
        const leg=Math.floor(i/ASCENT.perLeg);
        // Switch the dominant axis. Sometimes carry a bank through the next
        // gate, sometimes reverse it after a short, mainly vertical move.
        if(Math.abs(x)>11) turn=-Math.sign(x);
        else if(i && random()<.43) turn*=-1;
        if(y>33 || y<17) climb=y>33?-1:1;
        else if(i && random()<.42) climb*=-1;
        const vertical=random() < (leg===1?.7:.36);
        const dx=turn*(vertical?5+random()*7:14+random()*6);
        const dy=climb*(vertical?9+random()*4:3+random()*5);
        x=clamp(x+dx,-19,19);
        y=clamp(y+dy,10,41);
        z+=i===0?265:i===10?330:205+Math.floor(random()*60);
        const driftX=leg>=2 && !vertical?3:0;
        const driftY=leg>0 && !driftX?2:0;
        route.push({x,y,z,cx:x,cy:y,driftX,driftY,phase:random()*Math.PI*2,
            width:16-leg*1.6,height:13-leg*1.35,role:'relay',
            dangerX:x,dangerY:y+12});
    }
    return { id:'skyway', theme:'aurora', variant:0, title:'천공 돌파', en:'Skybound',
        start:0,length:z+300,placements:[],pickups:[],route,passed:new Set() };
}
export class Skyway {
    readonly sector: AscentSector;
    readonly districts:District[];
    readonly broken=new Set<Solid>();
    readonly recovered=new Set<number>();
    time=0;
    sealed=false;
    readonly score:AscentScore={flown:0,hits:0,cores:0,relics:0};
    private cleared=0;
    private passes=0;
    private last?:AscentHud['feedback'];
    private until=0;
    lost=false;
    constructor(seed:number){
        this.sector=createSkyway(seed);
        this.districts=planDistricts(seed,this.sector.route);
    }
    get district(){return this.districts[this.score.flown];}
    lift(z:number) {
        const d=this.district;
        return d ? d.lift*smooth(1-Math.abs(z-d.walls[0].z)/42) : 0;
    }
    // A strike shatters the obstacle and breaks the precision chain. The
    // pilot can still save the relay by reaching the ordinary aperture.
    transit(from:Vec,to:Vec,dt:number,wing:number | AircraftSweep){
        const d=this.district;
        if(!d) return;
        for(const wall of d.walls){
            if(this.broken.has(wall) || !strikes(wall,from,to,this.time,dt,wing)) continue;
            this.broken.add(wall);
            this.sealed=true;
            this.last='impact'; this.until=this.time+1.25;
            return 'impact';
        }
        const p=d.relic;
        if(!p || this.recovered.has(d.index) || from.z>=p.z || to.z<p.z) return;
        const t=(p.z-from.z)/(to.z-from.z);
        if(Math.hypot(from.x+(to.x-from.x)*t-p.x,from.y+(to.y-from.y)*t-p.y)>ASCENT.relicRadius) return;
        this.recovered.add(d.index);
        this.score.relics++;
        if(d.index<9 && this.score.relics>=ASCENT.templeKeys) this.score.temple=true;
        this.last='relic'; this.until=this.time+1.25;
        return 'relic';
    }
    get target(){return this.sector.route[this.score.flown];}
    get leg(){return Math.min(3,Math.floor(this.score.flown/ASCENT.perLeg));}
    get portal(){return this.sector.route[9].z;}
    orbit(z:number){return smooth((z-this.portal+105)/290);}
    // Drift is absolute, never integrated from rendered frames. Guidance,
    // the visible frame and swept pass share the same simulation coordinates.
    advance(time:number) {
        this.time=time;
        const {route}=this.sector;
        for(let i=this.score.flown;i<route.length;i++){
            const g=route[i];
            const drift=Math.sin(g.phase+time*1.22);
            g.x=g.cx+drift*g.driftX;
            g.y=g.cy+drift*g.driftY;
            // Station irises cycle between generous and narrow. Even at full
            // closure the powered centre remains inside the aperture.
            if(i>=ASCENT.perLeg*3){
                const open=.5+.5*Math.sin(time*1.86+g.phase);
                g.width=8.2+open*5.6;
                g.height=6.5+open*3.5;
            }
        }
    }
    cross(point:RoutePoint, dx:number,dy:number,boost:boolean,time:number){
        if (this.lost || point!==this.target) return;
        const hit=dx<=point.width/2 && dy<=point.height/2;
        const core=hit && !this.sealed && boost && dx<=ASCENT.coreX && dy<=ASCENT.coreY;
        this.sealed=false;
        this.score.flown++;
        if(hit){
            this.passes|=1<<((this.score.flown-1)%ASCENT.perLeg);
            this.cleared++;
            this.score.hits++;
        }
        if(core) this.score.cores++;
        const end=this.score.flown%ASCENT.perLeg===0;
        const progress=end?ASCENT.perLeg:this.score.flown%ASCENT.perLeg;
        this.lost=progress-this.cleared>ASCENT.perLeg-ASCENT.required;
        const relay=end && !this.lost;
        this.last=relay?'relay':!hit?'miss':core?'core':'hit';
        this.until=time+1.1;
        if(relay){this.cleared=0;this.passes=0;}
        return { relay, points:(core?ASCENT.coreAward:hit?ASCENT.passAward:0)+(relay?ASCENT.legAward:0),
            sound:this.lost?'check-miss':relay?'sky-relay':core?'sky-core':hit?'sky-pass':'check-miss' };
    }
    hud(time:number,z:number):AscentHud {
        return {...this.score,passes:this.passes,sealed:this.sealed,leg:this.leg,cleared:this.cleared,orbit:z>=this.portal,
            range:Math.max(0,Math.ceil((this.target?.z??z)-z)),feedback:this.until>time?this.last:undefined};
    }
}
