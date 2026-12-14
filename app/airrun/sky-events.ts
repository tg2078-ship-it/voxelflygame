import type { ThemeId } from './types';
import { hash } from './data';
import type { FlightSimulation } from './simulation';

export const FESTIVALS = {
    flock: { ko:'철새와 나란히', en:'Fly in formation', action:'정밀 통과', how:'Centre passes', prize:360 },
    meteor: { ko:'유성우', en:'Meteor shower', action:'가속 통과', how:'Boost passes', prize:440 },
    lantern: { ko:'풍등 축제', en:'Lantern night', action:'감속 통과', how:'Brake passes', prize:420 },
};
type Festival=keyof typeof FESTIVALS;
export const REGIONAL_PRIZE=620;
// Each local event signals a change of manoeuvre. The same steps drive
// the cue, the formation beside the player and the pass judge.
export const REGIONAL_FLIGHTS:Record<ThemeId,readonly [string,string,Festival,Festival,number]>={
    coast:['갈매기 추월','Outrun the gulls','flock','meteor',0x63f7ee],
    village:['종탑의 메아리','Belfry echo','lantern','flock',0xffc065],
    city:['심야 급행','Midnight express','meteor','lantern',0x7aeeff],
    ice:['빙벽 돌파','Icefall sprint','lantern','meteor',0xadf2ff],
    desert:['모래시계','Hourglass','meteor','flock',0xfca74b],
    forest:['숲의 숨결','Canopy drift','flock','lantern',0x97e48d],
    aurora:['북극광을 따라','Polar lights','flock','meteor',0x93ffca],
    farm:['풍차 사이로','Windmill gap','meteor','lantern',0xffd376],
    korea:['단청 아래','Painted eaves','lantern','flock',0xff7662],
    volcano:['용암 쇄도','Lava surge','lantern','meteor',0xff6b3e],
    river:['물수제비','Skipping stones','meteor','flock',0xa0eeff],
    landmark:['석탑의 그림자','Pagoda shadow','flock','lantern',0xf1bfff],
    waterfall:['무지개 너머','Over the rainbow','lantern','meteor',0x63eaff],
};
type Stage='scheduled'|'telegraph'|'active'|'resolution';
export interface SkyCue {
    id:Festival;
    region?:ThemeId;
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
    private lastRegion?:ThemeId;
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
        const region=this.lastRegion!==sim.theme?sim.theme:undefined;
        this.lastRegion=region;
        const opening=region?REGIONAL_FLIGHTS[region][2]:id;
        this.last=opening;
        this.live={id:opening,region,stage:'scheduled',until:sim.time+.5,seconds:0,span,hits:0,lastGate:-1};
    }
    step(sim:FlightSimulation) {
        const f=this.live;
        if(sim.failed || sim.training || sim.eRemaining || sim.weather.kind==='storm' || (f?.region && f.region!==sim.theme)) {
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
        if(++f.hits<2){
            if(f.region) f.id=REGIONAL_FLIGHTS[f.region][3];
            return 0;
        }
        f.stage='resolution'; f.until=time+2;
        return f.region?REGIONAL_PRIZE:FESTIVALS[f.id].prize;
    }
    hud():SkyCue|undefined {
        const f=this.live;
        if(!f || f.stage==='scheduled') return;
        return {id:f.id,region:f.region,stage:f.stage,hits:f.hits,seconds:f.seconds};
    }
}
