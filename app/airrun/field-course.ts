import { hash, rng, THEMES } from './data';
import { FIELD } from './tuning';
import type { Input, RoutePoint, ThemeId } from './types';

export const LOADOUT = {
    rudder: ['감속 방향타','Brake rudder','감속 선회력 +22%','Brake turning +22%'],
    bearing: ['윙팁 센서','Wingtip sensor','근접 통과 +120점','+120 per close call'],
    intake: ['흡기 개조','Ram intake','부스트 응답 +35%','Boost response +35%'],
    magnet: ['수집 안테나','Pickup aerial','코인 수집 반경 7m','7 m coin pickup'],
    lens: ['조준 렌즈','Sight lens','링 통과 +90점','+90 per ring'],
    prism: ['분광기','Spectrometer','결정 수집 +65점','+65 per crystal'],
    gyro: ['정밀 자이로','Precision gyro','정밀 통과 +60점','+60 per perfect pass'],
    patch: ['응급 정비','Field repair','내구도 30 회복','Restore 30 hull'],
    shield: ['예비 실드','Reserve shield','25초 동안 한 번 방어','Block one hit within 25 s'],
    cell: ['러시 전지','Rush cell','러시 충전 +72','+72 rush charge'],
} as const;
export type Perk = keyof typeof LOADOUT;
const CONSUMABLES = new Set<Perk>(['patch','shield','cell']);
export class FlightLoadout {
    private threshold: number = FIELD.draftEvery;
    private sequence = 0;
    readonly installed = new Set<Perk>();
    offer?: { choices: Perk[]; deadline: number };

    step(seed: number, z: number, time: number, choice?: Input['perk']): Perk | undefined {
        if (!this.offer && z >= this.threshold) {
            this.threshold = (Math.floor(z / FIELD.draftEvery) + 1) * FIELD.draftEvery;
            const roll = rng(seed ^ Math.imul(++this.sequence, 74177));
            const pool = (Object.keys(LOADOUT) as Perk[]).filter(id => !this.installed.has(id));
            const choices = Array.from({length: 3}, () => pool.splice(Math.floor(roll() * pool.length), 1)[0]);
            this.offer = {choices, deadline: time + FIELD.draftSeconds * FIELD.draftTimeScale};
            return;
        }
        if (!this.offer || (!choice && time < this.offer.deadline)) return;
        const picked = this.offer.choices[(choice ?? 1) - 1];
        if (!CONSUMABLES.has(picked)) this.installed.add(picked);
        this.offer = undefined;
        return picked;
    }
}
export const FEATURES = {
    storm: ['폭풍 관측선','Storm sounding','표본 구간 3곳 통과','Sample three weather gates'],
    chase: ['협곡 추격','Canyon pursuit','기준 기록보다 앞서 통로 3개 통과','Beat the pace split at three gates'],
    span: ['연속 교각','Viaduct run','통로 3개 통과 · 한 번은 정중앙','Clear three spans, one dead centre'],
} as const;
export type Feature = keyof typeof FEATURES;
const featureIds = Object.keys(FEATURES) as Feature[];
export function featureAt(seed: number, z: number) {
    const first = FIELD.firstFeature + Math.floor(hash(seed + 311) * FIELD.featureJitter);
    if (z < first) return;
    const index = Math.floor((z - first) / FIELD.featureEvery);
    const start = first + index * FIELD.featureEvery;
    const end = start + FIELD.featureLength;
    if (z >= end) return;
    const offset = Math.floor(hash(seed + 113) * featureIds.length);
    return {id: featureIds[(offset + index) % featureIds.length], index, start, end};
}
export type FeatureWindow = NonNullable<ReturnType<typeof featureAt>>;
export class FieldChallenge {
    active?: FeatureWindow & {
        passes: number; precise: boolean; startTime: number; startZ: number; pace: number; won: boolean;
    };
    readonly stamps = new Set<string>();

    begin(seed: number, z: number, time: number, pace: number) {
        if (this.active && z < this.active.end && z >= this.active.start) return;
        const window = featureAt(seed, z);
        this.active = window && {...window, passes: 0, precise: false, startTime: time, startZ: z, pace, won: false};
    }
    pass(theme: ThemeId, z: number, time: number, precise: boolean) {
        const stage = this.active;
        if (!stage || stage.won || z < stage.start || z >= stage.end) return false;
        stage.passes++;
        stage.precise ||= precise;
        if (stage.passes < FIELD.featurePasses || (stage.id === 'span' && !stage.precise)) return false;
        const paceDistance = (time - stage.startTime) * stage.pace * FIELD.chasePace;
        if (stage.id === 'chase' && z - stage.startZ < paceDistance) return false;
        stage.won = true;
        this.stamps.add(theme + ':' + stage.id);
        return true;
    }
}
export function validStamps(value: unknown): value is string[] {
    return Array.isArray(value) && value.length <= THEMES.length * (featureIds.length+1)
        && new Set(value).size === value.length
        && value.every(stamp => THEMES.some(t => stamp===t.id+':local' || featureIds.some(id => stamp === t.id + ':' + id)));
}

type Counter = 'rise'|'sink'|'brake'|'boost';
export const HAZARDS = {
    coast: ['선박 후류','Ship wake','rise',0x6ed2eb], village: ['풍차 난류','Rotor wash','brake',0xf0b774],
    city: ['고가철도 돌풍','Viaduct gust','brake',0xf2bc65], ice: ['빙벽 하강풍','Icefall shear','sink',0x9de7ed],
    desert: ['모래 돌풍','Dust devil','boost',0xe7a462], forest: ['수관 난류','Canopy wake','rise',0x8dcf9d],
    river: ['수문 물보라','Spillway spray','rise',0x80d8e1], volcano: ['분기공 상승류','Vent updraft','rise',0xfa9263],
    farm: ['탈곡장 분진','Threshing dust','boost',0xd3b565],
    korea: ['골목 횡풍','Alley crosswind','brake',0xe2afa1],
    landmark: ['성벽 난류','Rampart rotor','boost',0xdba677],
    aurora: ['극지 돌풍','Polar squall','sink',0x9ed7d3],
    waterfall: ['협곡 물안개','Gorge spray','rise',0xa4dce9],
} as const satisfies Record<ThemeId,readonly [string,string,Counter,number]>;
export type Signal = {kind: ThemeId; x: number; y: number; z: number; side: number};
export function signalFor(theme: ThemeId, route: RoutePoint[], seed: number, start: number): Signal | undefined {
    // A gust must never ask the pilot to climb into a bridge deck or
    // bank into a pier. Keep the manoeuvre on an open part of the route.
    const gates = route.filter(p => p.role !== 'orientation' && !p.crossing);
    if (!gates.length) return;
    const gate = gates[Math.floor(hash(seed + Math.floor(start) + 917) * gates.length)];
    const side = gate.x > 0 ? -1 : 1;
    return {kind: theme, x: gate.x + side * FIELD.hazardOffset, y: gate.y, z: gate.z, side};
}

export function signalOutcome(s: Signal, x: number, y: number, brake: boolean, boost: boolean) {
    const lateral = (x - s.x) * s.side, altitude = y - s.y;
    if (Math.abs(lateral) > FIELD.hazardRadius * FIELD.bypassFactor ||
        Math.abs(altitude) > FIELD.hazardHeight * FIELD.bypassFactor) return 'bypass';
    if (lateral <= -FIELD.hazardRadius * FIELD.escapeFactor) return 'clear';
    if (Math.abs(lateral) > FIELD.hazardRadius || Math.abs(altitude) > FIELD.hazardHeight) return 'bypass';

    let clear: boolean;
    switch (HAZARDS[s.kind][2]) {
        case 'rise':  clear = altitude >= FIELD.hazardHeight * FIELD.verticalEscape; break;
        case 'sink':  clear = altitude <= -FIELD.hazardHeight * FIELD.verticalEscape; break;
        case 'brake': clear = brake; break;
        case 'boost': clear = boost; break;
    }
    return clear ? 'clear' : 'hit';
}
