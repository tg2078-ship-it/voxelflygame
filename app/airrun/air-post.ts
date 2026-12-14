import { hash, THEMES, rng, ITINERARY } from './data';
import type { Encounter, RoutePoint, ThemeId, Vec } from './types';

export const TOUR_SECONDS = 75;
export function regionExists(id:unknown): id is ThemeId {
    return THEMES.some(theme=>theme.id===id);
}

export function postalTour(first:ThemeId) {
    const start=ITINERARY.findIndex(t=>t.id===first);
    return ITINERARY.slice(start).concat(ITINERARY.slice(0,start));
}

// Weekly collectibles keep the original shuffle so a midweek upgrade cannot
// change the targets under an already earned stamp.
function weeklyShuffle(first:ThemeId,seed:number) {
    const random = rng(seed ^ 0x134ca7);
    const routes = THEMES.filter(t=>t.id!==first);
    for(let i=routes.length-1;i>0;i--) {
        const j = Math.floor(random()*(i+1));
        [routes[i],routes[j]]=[routes[j],routes[i]];
    }
    return [THEMES.find(t=>t.id===first)!,...routes];
}

export const SECRETS = ['crane','loop','midnight'] as const;
export type Secret = typeof SECRETS[number];
export interface PostAlbum {
    letters: ThemeId[];
    gold: ThemeId[];
    secrets: Secret[];
}

export function validAlbum(raw: unknown): raw is PostAlbum {
    if (!raw || typeof raw !== 'object') return false;
    const album = raw as PostAlbum;
    const list = (items:unknown, ids:readonly string[]) => Array.isArray(items)
        && items.length <= ids.length && items.length === new Set(items).size
        && items.every(id => ids.includes(id));
    return list(album.letters, THEMES.map(t=>t.id)) && list(album.gold, album.letters)
        && list(album.secrets,SECRETS);
}
export function mergeAlbum(previous: PostAlbum | undefined, found: PostAlbum): PostAlbum {
    return {
        letters:[...new Set([...(previous?.letters ?? []),...found.letters])],
        gold:[...new Set([...(previous?.gold ?? []),...found.gold])],
        secrets:[...new Set([...(previous?.secrets ?? []),...found.secrets])],
    };
}

export interface MailTarget extends Vec {
    theme: ThemeId;
    step: 'collect' | 'express';
    rx: number;
    ry: number;
}
export interface MailHud {
    step: MailTarget['step'] | 'received' | 'sealed' | 'secret';
    theme: ThemeId;
    distance?: number;
    points?: number;
    secret?: Secret;
}
type Receipt = { hud: MailHud; expires:number };
export type PostalEvent = 'mail-collect' | 'mail-express' | 'mail-secret';

/** Mail uses existing checked apertures. It adds no collision meshes and
 * never consumes the geography RNG. The next physical gate is an optional
 * express delivery, so a missed seal cannot lose a recovered letter. */
export class AirPost {
    private nextAt = 420;
    private lastTheme?: ThemeId;
    private pending?: ThemeId;
    private receipt?: Receipt;
    private readonly letters = new Set<ThemeId>();
    private readonly gold = new Set<ThemeId>();
    private readonly secrets = new Set<Secret>();
    private bullseyeAt = -Infinity;
    private previousDelivery = -Infinity;
    private deliveryCount = 0;
    get express() { return this.pending !== undefined; }
    get count() { return this.letters.size; }

    schedule(e: Encounter, seed:number) {
        const eligible = e.route.filter(p=>p.role !== 'orientation' && p.z>=this.nextAt);
        if (!eligible.length) return;
        const index = e.theme !== this.lastTheme ? 0 : Math.floor(hash(seed+e.start*31)*eligible.length);
        const point = eligible[index];
        point.airmail = true;
        this.lastTheme = e.theme;
        this.nextAt = point.z + 1100 + Math.round(hash(seed + point.z*47)*680);
    }
    private target(point: RoutePoint, theme: ThemeId): MailTarget {
        return {
            x:point.x,y:point.y,z:point.z,theme:this.pending ?? theme,
            step:this.pending ? 'express' : 'collect',
            rx:Math.min(point.width*.21,4.4),ry:Math.min(point.height*.25,3.4),
        };
    }
    ahead(encounters: Encounter[], z:number): MailTarget | undefined {
        for (const sector of encounters) for (const point of sector.route) {
            if (point.z-z>320) return;
            if (point.z>z && point.role!=='orientation' && (this.pending || point.airmail)) return this.target(point,sector.theme);
        }
    }
    interrupt() { this.pending=undefined; this.deliveryCount=0; this.bullseyeAt=-Infinity; }
    cross(point:RoutePoint, theme:ThemeId, dx:number, dy:number, time:number, boosting:boolean) {
        if (point.role==='orientation' || (!point.airmail && !this.pending)) return;
        const target=this.target(point,theme);
        this.pending=undefined;
        if (Math.hypot(dx/target.rx, dy/target.ry)>1) {
            this.deliveryCount=0;
            return;
        }
        if (target.step==='collect') {
            this.pending=theme;
            this.letters.add(theme);
            this.bullseyeAt = Math.hypot(dx, dy) <= 1 ? time : -Infinity;
            return {theme,points:160,kind:'mail-collect' as const};
        }
        if (!boosting) { this.deliveryCount=0; return; }
        this.gold.add(target.theme);
        this.deliveryCount++;
        this.previousDelivery=time;
        return {theme:target.theme,points:400,kind:'mail-express' as const};
    }
    received(theme:ThemeId, points:number, time:number, express:boolean) {
        this.receipt={hud:{theme,step:express?'sealed':'received',points},expires:time+(express?2.4:1.1)};
    }
    discover(theme:ThemeId,time:number,ringStreak:number): Secret | undefined {
        const id = this.deliveryCount>=2 && !this.secrets.has('crane') ? 'crane'
            : time>=this.bullseyeAt && time-this.bullseyeAt<=1 && !this.secrets.has('loop') ? 'loop'
            : time-this.previousDelivery<10 && ringStreak>=3 ? 'midnight' : undefined;
        if (!id || this.secrets.has(id)) return;
        this.secrets.add(id);
        this.receipt={hud:{theme,step:'secret',secret:id},expires:time+3};
        return id;
    }
    hud(encounters:Encounter[],z:number,time:number) {
        const target = this.ahead(encounters,z);
        const receipt = this.receipt && this.receipt.expires>time ? this.receipt.hud : undefined;
        if (target && (!receipt || target.z-z<155)) return {
            theme:target.theme, step:target.step, distance:Math.ceil(target.z-z),
        };
        return receipt;
    }
    album(): PostAlbum | undefined {
        return this.count ? {letters:[...this.letters], gold:[...this.gold], secrets:[...this.secrets]} : undefined;
    }
}

export interface WeeklyPost {
    week:number;
    delivered:ThemeId[];
    medals:number;
}
export const WEEKLY_REWARD=180;
export function postalWeek(ms=Date.now()) {
    // Week starts at Monday 00:00 UTC, independent of the browser locale.
    return Math.floor((ms+3*86400000)/604800000);
}
export function weeklyStops(week:number) {
    const start=THEMES[(week%THEMES.length+THEMES.length)%THEMES.length].id;
    return weeklyShuffle(start,week).slice(0,3).map(t=>t.id);
}
export function validWeekly(data:WeeklyPost) {
    if(!data || !Number.isSafeInteger(data.week) || Math.abs(data.week)>15000000
        || !Number.isSafeInteger(data.medals) || data.medals<0 || !Array.isArray(data.delivered)
        || data.delivered.length>3 || data.delivered.length!==new Set(data.delivered).size) return false;
    const stops=weeklyStops(data.week);
    return data.delivered.every(id=>stops.includes(id)) && (data.delivered.length<3 || data.medals>0);
}
export function weeklyDelivery(previous:WeeklyPost|undefined,gold:ThemeId[],week:number) {
    if(previous && previous.week>week) return {data:previous,reward:0};
    const delivered=previous?.week===week ? previous.delivered : [];
    const stops=weeklyStops(week);
    const found=stops.filter(id=>gold.includes(id) || delivered.includes(id));
    const earned=found.length===3 && delivered.length<3;
    return {data:{week,delivered:found,medals:(previous?.medals??0)+Number(earned)},reward:earned?WEEKLY_REWARD:0};
}
