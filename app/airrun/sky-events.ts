import { hash } from './data';
import type { FlightSimulation } from './simulation';

export const FESTIVALS = {
    flock: { ko:'철새와 나란히', en:'Fly in formation', action:'정밀 통과', how:'Centre passes', prize:360 },
    meteor: { ko:'유성우', en:'Meteor shower', action:'가속 통과', how:'Boost passes', prize:440 },
    lantern: { ko:'풍등 축제', en:'Lantern night', action:'감속 통과', how:'Brake passes', prize:420 },
};
type Festival=keyof typeof FESTIVALS;
type Stage='scheduled'|'telegraph'|'active'|'resolution';
export interface SkyCue {
    id:Festival;
    stage:Stage;
    hits:number;
    seconds:number;
}
interface Live extends SkyCue {
    until:number;
    lastGate:number;
    span:number;
}
export class SkyDirector {
    private next=15;
    private serial=0;
    private last?:Festival;
    private live?:Live;
    get current() {return this.live;}
    private cooldown(sim:FlightSimulation) {
        this.live=undefined;
        this.next=sim.time+18+hash(sim.config.seed+this.serial*641)*16;
    }
    private schedule(sim:FlightSimulation) {
        this.next=sim.time+1;
        if(sim.hazard || sim.nextSignal || sim.post.express || sim.post.ahead(sim.encounters,sim.z)
            || sim.fieldChallenge.active || sim.loadout.offer || sim.time<sim.graceUntil) return;
        const span=sim.difficulty==='expert'?12:sim.difficulty==='standard'?15:19;
        const from=sim.z+sim.speed*4, to=from+sim.speed*(span-2);
        let gates=0;
        for(const sector of sim.encounters) {
            if (sector.theme!==sim.theme && sector.start<to && sector.start+sector.length>from) return;
            for(const r of sector.route) if(r.z>=from && r.z<to && r.role!=='orientation' && !r.airmail) gates++;
        }
        if(gates<2) return;
        const urban=['city','korea','village','landmark'].includes(sim.theme);
        const rare=sim.weather.night>.34 || ['aurora','volcano','desert'].includes(sim.theme);
        const weights:Record<Festival,number>={
            flock:urban?1:4, meteor:(rare?5:1)+(sim.boosting?1:0), lantern:urban?5:2,
        };
        if(this.last) weights[this.last]=0;
        const roll=hash(sim.config.seed+509*++this.serial)*(weights.flock+weights.lantern+weights.meteor);
        const id=roll<weights.flock?'flock':roll<weights.flock+weights.meteor?'meteor':'lantern';
        this.last=id;
        this.live={id,stage:'scheduled',until:sim.time+.5,seconds:0,span,hits:0,lastGate:-1};
    }
    step(sim:FlightSimulation) {
        const f=this.live;
        if(sim.failed || sim.training || sim.eRemaining || sim.weather.kind==='storm') {
            if(f) this.cooldown(sim);
            return;
        }
        if(!f) {
            if(sim.time>=this.next) this.schedule(sim);
            return;
        }
        f.seconds=Math.max(0,f.until-sim.time);
        if(f.seconds>0) return;
        if(f.stage==='scheduled') {
            f.stage='telegraph'; f.until=sim.time+3;
            sim.config.onEvent?.('festival');
        } else if(f.stage==='telegraph') {
            f.stage='active'; f.until=sim.time+f.span;
        } else if(f.stage==='active') {
            f.stage='resolution'; f.until=sim.time+1.3;
        } else this.cooldown(sim);
    }
    cross(z:number,time:number,precision:boolean,boost:boolean,brake:boolean) {
        const f=this.live;
        if(!f || f.stage!=='active' || time>=f.until || z<=f.lastGate) return 0;
        f.lastGate=z;
        if(!(f.id==='flock'?precision:f.id==='meteor'?boost:brake)) return 0;
        if(++f.hits<2) return 0;
        f.stage='resolution'; f.until=time+2;
        return FESTIVALS[f.id].prize;
    }
    hud():SkyCue|undefined {
        const f=this.live;
        if(!f || f.stage==='scheduled') return;
        return {id:f.id,stage:f.stage,hits:f.hits,seconds:f.seconds};
    }
}
