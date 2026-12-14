import { planDistricts } from './sky-districts';
import { ASCENT, Skyway, createSkyway, type AscentScore, type AscentHud } from './ascent';
import { AuroraExpress, EXPRESS, type ExpressHud } from './aurora-express';
import { regionExists } from './air-post';
import { COURSE_EDITION, THEMES, ITINERARY, FLIGHT_PROFILE, smooth } from './data';
import { validReplay, type FlightReplay } from './mastery';
import type { Encounter, RoutePoint, RunResult, Save, ThemeId, Weather } from './types';

export type Special = 'ascent' | 'trial' | 'race' | 'free' | 'winter' | 'sleigh';
export const SEASONS = {
    winter: { title: 'Operation Starlight', region: 'ice', opens:1201, closes:106, prize:'sleigh' },
} as const;
export function inSeason(date=new Date(), id:keyof typeof SEASONS='winter') {
    const {opens, closes}=SEASONS[id];
    const day=(date.getUTCMonth()+1)*100+date.getUTCDate();
    return opens>closes ? day>=opens || day<=closes : day>=opens && day<=closes;
}
export function timed(kind?:Special) { return kind==='trial' || kind==='race'; }
// Each mode owns its departure. Cleared legs remain in the log, and the
// qualifying lap remains accessible from Race after Trial moves forward.
export function departure(save:Save,kind?:Special):ThemeId {
    if(kind==='winter') return SEASONS.winter.region;
    if(kind==='free') return 'coast';
    if(kind==='ascent') return 'aurora';
    if(timed(kind)){
        const laps=save.logbook?.laps;
        const last=save.logbook?.lastCircuit;
        if(last && laps?.[last]?.edition===COURSE_EDITION){
            const index=ITINERARY.findIndex(t=>t.id===last);
            return kind==='race'?last:ITINERARY[(index+1)%ITINERARY.length].id;
        }
        return 'coast';
    }
    return ITINERARY.find(t=>!save.postAlbum?.letters.includes(t.id))?.id ?? 'coast';
}
export const CIRCUIT_LIMIT=49;
export const CHECKS=4;
export function circuitSeed(region:ThemeId, edition:number=COURSE_EDITION) {
    return 0x41ce0000 + edition*100 + THEMES.findIndex(t=>t.id===region);
}
export interface PersonalLap {
    edition:number;
    splits:number[];
    distance:number;
    replay:FlightReplay;
}
export interface PilotLog {
    // Highest number of powered cores collected in a completed skyway.
    skyCores?:number;
    temple?:true;
    lastCircuit?:ThemeId;
    winter:number;
    conductor?:true;
    laps:Partial<Record<ThemeId,PersonalLap>>;
}
export interface DispatchReport {
    sky?:AscentScore;
    kind:Special;
    start:number;
    conductor?:true;
    splits:number[];
    rival?:number;
    lap?:PersonalLap;
}
export function validLap(lap:PersonalLap) {
    const times=lap?.splits;
    return !!lap && Number.isInteger(lap.edition) && lap.edition>0 && lap.edition<=COURSE_EDITION
        && Array.isArray(times) && times.length===CHECKS && times.every((v,i)=>Number.isFinite(v) && v>(times[i-1]??0)+1 && v<=CIRCUIT_LIMIT)
        && Number.isInteger(lap.distance) && lap.distance>=1400 && lap.distance<=6500
        && validReplay(lap.replay,times[CHECKS-1],lap.distance)
        && Math.abs(lap.replay.samples.at(-1)![3]-lap.distance)<1.1;
}
export function validLog(log:PilotLog) {
    return !!log && (log.temple===undefined || log.temple===true) && (log.skyCores===undefined || Number.isInteger(log.skyCores) && log.skyCores>=0 && log.skyCores<=ASCENT.perLeg*ASCENT.legs)
        && (log.conductor === undefined || log.conductor === true) && Number.isInteger(log.winter) && log.winter>=0 && log.winter<=CHECKS
        && !!log.laps && typeof log.laps==='object' && !Array.isArray(log.laps)
        && (log.lastCircuit===undefined || regionExists(log.lastCircuit) && !!log.laps[log.lastCircuit])
        && Object.entries(log.laps).every(([k,v])=>regionExists(k) && validLap(v));
}
export function validDispatch(run:RunResult) {
    const report=run.dispatch;
    if (!report) return report===undefined;
    const {kind,start,splits,rival,lap}=report;
    if (!run.mailRoute || run.mode!=='endless' || !['ascent','trial','race','free','sleigh','winter'].includes(kind)
        || !Number.isInteger(start) || start<0 || start>=CHECKS || (start && kind!=='winter')
        || !Array.isArray(splits) || splits.length+start>CHECKS || run.practice!==(kind==='free')
        || !splits.every((v,i)=>Number.isFinite(v) && v>(splits[i-1]??0)+1 && v<=run.metrics.time+.001)
        || run.distance < 350*splits.length) return false;
    if (report.conductor!==undefined && (report.conductor!==true || kind!=='winter' || (run.courseEdition??0)<15
        || run.metrics.time<EXPRESS.seconds || run.bonus<EXPRESS.bonus)) return false;
    if (kind==='race' ? !Number.isFinite(rival) || rival!<=0 || rival!>CIRCUIT_LIMIT : rival!==undefined) return false;
    if (kind==='ascent') {
        const score=report.sky;
        if(!score || run.mailRoute!=='aurora' || run.difficulty!==FLIGHT_PROFILE || (run.courseEdition??0)<17 ||
            !Number.isSafeInteger(run.seed) || run.eUsed || lap!==undefined || ![score.flown,score.hits,score.cores].every(v=>Number.isInteger(v)&&v>=0)) return false;
        const {flown,hits,cores}=score;
        const route=createSkyway(run.seed!).route;
        const relics=score.relics??0;
        const available=planDistricts(run.seed!,route).filter(d=>d.relic && d.relic.z<=run.distance);
        if(!Number.isInteger(relics) || relics<0 || relics>available.length || score.relics===null) return false;
        if(score.temple!==undefined && (score.temple!==true || relics<ASCENT.templeKeys || available.filter(d=>d.index<9).length<ASCENT.templeKeys)) return false;
        const completed=splits.length;
        return flown===route.filter(g=>g.z<=run.distance).length && cores<=hits && hits<=flown && hits===run.metrics.directionPass
            && flown-hits<=completed+2
            && hits>=ASCENT.required*completed && flown>=completed*ASCENT.perLeg && flown<=(completed+1)*ASCENT.perLeg
            && (flown!==(completed+1)*ASCENT.perLeg || hits<=flown-2)
            && run.bonus>=relics*ASCENT.relicAward+cores*ASCENT.coreAward+(hits-cores)*ASCENT.passAward+completed*ASCENT.legAward;
    }
    if(report.sky!==undefined) return false;
    if (timed(kind)) {
        if (!run.courseEdition || run.courseEdition>COURSE_EDITION || run.seed!==circuitSeed(run.mailRoute,run.courseEdition) || run.planeId!=='skyhawk' || run.level!==1
            || run.difficulty!==(run.courseEdition>=17?FLIGHT_PROFILE:'standard') || run.eUsed || splits.some(t=>t>CIRCUIT_LIMIT)) return false;
        return lap===undefined || (validLap(lap) && lap.edition===run.courseEdition && lap.distance===run.distance
            && lap.splits.every((v,i)=>v===splits[i]));
    }
    return !lap && (kind==='winter' ? run.mailRoute==='ice' && !run.eUsed : !splits.length);
}

export interface DispatchHud {
    sky?:AscentHud;
    kind:Special;
    stage:number;
    train?:ExpressHud;
    remaining:number;
    delta?:number;
    distance?:number;
    missed:boolean;
    best?:number;
}

export class DispatchRun {
    readonly splits:number[]=[];
    readonly clock:boolean;
    readonly train?:AuroraExpress;
    readonly sky?:Skyway;
    private nextAt=380;
    private missedUntil=0;
    private stormAt=-Infinity;
    constructor(readonly kind:Special,readonly start=0, readonly record?:PersonalLap,seed=0) {
        if(kind==='ascent') this.sky=new Skyway(seed);
        this.clock=timed(kind);
        if (kind==='winter') this.train=new AuroraExpress();
        if (start===1) this.stormAt=0;
    }
    get sleigh() { return this.kind==='winter'||this.kind==='sleigh'; }
    get stage() { return this.start+this.splits.length; }
    get marked() { return this.clock || !!this.sky || this.kind==='winter'; }
    get finished() { return this.stage===CHECKS; }
    get rivalTime() { return this.kind==='race' ? this.record?.splits.at(-1) : undefined; }
    schedule(sector:Encounter) {
        if (!this.marked) return;
        for(const gate of sector.route) {
            if (gate.z<this.nextAt || gate.role==='orientation') continue;
            gate.airmail=true;
            this.nextAt=gate.z+365;
        }
    }
    // Use the real swept intersection of an already verified passage. Missed
    // checkpoints reappear at the next mark, without teleporting the pilot.
    cross(point:RoutePoint,dx:number,dy:number,boost:boolean,time:number,clean:boolean) {
        if (!this.marked || !point.airmail || this.finished || (this.clock && time>CIRCUIT_LIMIT)) return;
        const precise=Math.hypot(dx/Math.min(4.4,point.width*.21),dy/Math.min(3.4,point.height*.25))<=1;
        if (!clean || !precise || (this.kind==='winter' && this.stage===3 && !boost)) {
            this.missedUntil=time+2;
            return 'check-miss';
        }
        this.splits.push(time);
        if(this.stage===1) this.stormAt=time;
        if(this.finished) return this.clock?'lap-finish':'starlight-unlock';
        return this.clock?'lap-split':'gift';
    }
    weather(w:Weather,time:number) {
        if(this.kind!=='winter') return;
        const snow=this.stage===1 ? smooth((time-this.stormAt)/2) : 0;
        const tail=this.stage===2 && this.splits.length ? 1-smooth((time-this.splits.at(-1)!)/3) : 0;
        const intensity=Math.max(snow,tail);
        Object.assign(w,{kind:'rain',snow:true,rain:.22+.63*intensity,wind:.12+.3*intensity,
            fog:.05+.2*intensity,cloud:.18+.56*intensity,night:.84,lightning:0});
    }
    hud(time:number,distance?:number,z=0):DispatchHud {
        const i=this.splits.length-1, previous=this.record?.splits[i];
        return { kind:this.kind, sky:this.sky?.hud(time,z), stage:this.stage, train:this.train?.hud(), remaining:Math.max(0,CIRCUIT_LIMIT-time),
            delta:previous!==undefined ? this.splits[i]-previous : undefined,
            distance, missed:time<this.missedUntil, best:this.record?.splits.at(-1) };
    }
    report(distance:number,replay?:FlightReplay):DispatchReport {
        const splits=this.splits.slice();
        const lap=this.clock && this.finished && replay ? {splits,distance,replay,edition:COURSE_EDITION} : undefined;
        return {kind:this.kind,...(this.sky?{sky:{...this.sky.score}}:{}),start:this.start,splits,rival:this.rivalTime,lap,...(this.train?.won?{conductor:true as const}:{})};
    }
}
