import { gateHold } from './turn-clearance';
import { AircraftSweep } from './aircraft-sweep';
import { festivalAt, type Festival } from './festivals';
import { EXPRESS } from './aurora-express';
import { SkyDirector } from './sky-events';
import { DispatchRun, CIRCUIT_LIMIT, type Special, type PersonalLap } from './dispatch-run';
import { FlightLoadout, FieldChallenge, signalFor, signalOutcome } from './field-course';
import { AirPost, postalTour, TOUR_SECONDS } from './air-post';
import { BankExit } from './bank-exit';
import { PassageRally } from './passage-rally';
import { InputRecorder } from './rematch';
import { FIELD, LIGHTNING, FLIGHT, IMPACT, POINTS, flightReward } from './tuning';
import { PrecisionLink } from './precision-link';
import { COURSE_EDITION, FLIGHT_PROFILE, ITINERARY, AIRCRAFT, cruiseSpeed, targetSpeed, stats, themeAt, THEMES, damp, clamp, smooth, mix, hash, emptyMetrics } from './data';
import { journeyTheme, journeyThemes, JOURNEY_MARKS } from './journey';
import { RushDrive } from './rush';
import { buildEncounter, validateReachability } from './patterns';
import { ASCENT } from './ascent';
import { FlightSchool } from './flight-school';
import { systemSpec } from './airframe-systems';
import { proceduralPattern, recoveryLine, harborDeparture, DIFFICULTIES, type Difficulty } from './encounter-director';
import { populateThemeCollection, themeCollection } from './model-collection';
import { AIRSPACE } from './graphics';
import { groundAt } from './world-ground';
import { FlightContract, ReplayRecorder, courseClock, replayPose, type ContractId, type FlightReplay } from './mastery';
import { FlightAdventure, type AdventureFrame, type AdventureAward } from './adventure';
import { SortieDirector, sortieStageAt, SORTIE_COMPLETION_BONUS } from './sortie';
import { createRouteChoice, choiceCrossing, choiceHUD, ROUTE_CHOICE_BONUS, type RouteChoice } from './route-choice';
export { groundAt } from './world-ground';
import { WeatherController, nightAt, SUN_PRESETS, type SkyPreset, type SunPreset } from './weather';
import { createTrickPath, sampleTrickPath, predictTrickDistances, type TrickKnot, type TrickPathResult } from './trick-path';
import { trickContext, type TrickPlanRequest } from './trick-protocol';
import { obstacleContact, collisionBounds, transformBox, sweepAABB, type ProxyData } from './collision';
import type { Aircraft, Settings, PracticeConfig, AssetMeta, Encounter, Obstacle, Pickup, Vec, Weather, Input, HUD, RunResult, ThemeId, ItemKind, FlightMode } from './types';
export interface RunConfig {
    mailRoute?: ThemeId;
    dispatch?:Special;
    cometWake?:boolean;
    winterStage?:number;
    lap?:PersonalLap;
    personalDistances?: { manual: number; hyper: number };
    contractId?: ContractId;
    rival?: { replay: FlightReplay; score: number };
    mode?: FlightMode;
    dailyKey?: string;
    id: string;
    seed: number;
    plane: string;
    level: number;
    practice: PracticeConfig | null;
    settings: Settings;
    catalog: Map<string, AssetMeta>;
    proxies: Map<string, ProxyData>;
    coach?: boolean;
    /** Explicit course profile for legacy replay checks. Never read from pilot settings. */
    profile?: Difficulty;
    onEvent?: (kind: string, position?: Vec) => void;
    isObstacleVisible?: (obstacle: Obstacle) => boolean;
}
export class FlightSimulation {
    adventure: FlightAdventure;
    readonly sortie?: SortieDirector;
    completed = false;
    contract?: FlightContract;
    recorder = new ReplayRecorder();
    controls = new InputRecorder();
    readonly difficulty: Difficulty;
    config: RunConfig;
    plane: Aircraft;
    private readonly airframe: AircraftSweep;
    performance: ReturnType<typeof stats>;
    x = 0;
    y = 24;
    z = 0;
    vx = 0;
    vy = 0;
    speed = 40;
    time = 0;
    motionTime = 0;
    roll = 0;
    pitch = 0;
    yaw = 0;
    hp: number;
    maxHp: number;
    combo = 0;
    comboUntil = 0;
    bonus = 0;
    coins = 0;
    metrics = emptyMetrics();
    weatherController = new WeatherController();
    sunPreset: SunPreset = 'auto';
    skyPreset: SkyPreset = 'auto';
    get solarTime() {
        if (this.skyway) return 95+this.skyway.orbit(this.z)*53;
        if (this.dispatch?.kind === 'winter') return 148;
        return this.scenic && this.sunPreset !== 'auto' ? SUN_PRESETS[this.sunPreset] : this.time;
    }
    setScenery(sun:SunPreset, sky:SkyPreset) {
        if (!this.scenic) return;
        this.sunPreset=sun;
        this.skyPreset=sky;
        this.advanceWeather(0);
    }
    private advanceWeather(dt:number) {
        if(this.skyway){
            const night=this.skyway.orbit(this.z);
            Object.assign(this.weather,{night,cloud:.22*(1-night),fog:0,wind:0});
            return;
        }
        this.weather=this.weatherController.get(this.time,dt,this.theme,this.config.seed,this.config.practice,this.skyPreset);
        if (this.scenic) this.weather.night=nightAt(this.solarTime);
        this.dispatch?.weather(this.weather,this.time);
    }
    weather: Weather = { kind: 'clear', cloud: .12, rain: 0, fog: .04, wind: .1, wet: 0, night: 0, lightning: 0, snow: false };
    theme: ThemeId = 'coast';
    variant = 0;
    encounters: Encounter[] = [];
    obstacles: Obstacle[] = [];
    pickups: Pickup[] = [];
    effects = new Map<ItemKind, number>();
    nextStart = 0;
    serial = 0;
    lastPattern = '';
    hitCooldown = 0;
    failed = false;
    reason = '';
    reasonEn = '';
    impact: Vec = { x: 0, y: 0, z: 0 };
    shake = 0;
    boost = 0;
    rescueUsed = false;
    graceUntil = 0;
    private lessonProtection=0;
    private rescueUntil = 0;
    slowUntil = 0;
    private hazardScanAt = 0;
    hazard = false;
    rush = new RushDrive();
    private readonly tour?: ReturnType<typeof postalTour>;
    readonly post = new AirPost();
    readonly skyDirector=new SkyDirector();
    readonly loadout = new FlightLoadout();
    private upgradeReceipt?: {value: NonNullable<HUD['recentUpgrade']>; until: number};
    readonly fieldChallenge = new FieldChallenge();
    readonly dispatch?: DispatchRun;
    get skyway(){return this.dispatch?.sky;}
    get scenic() { return this.dispatch?.kind==='free'; }
    get fieldEnabled() { return !this.scenic && !this.dispatch?.marked && !this.config.practice && !this.sortie && this.config.mode !== 'daily'; }
    get nextSignal() {
        if (!this.fieldEnabled || this.training || this.eRemaining) return;
        for (const encounter of this.encounters) {
            const s=encounter.signal;
            if (s && s.z>this.z && s.z-this.z<=FIELD.warningDistance) return s;
        }
    }
    sectorEnteredAt = 0;
    boosting = false;
    message = '';
    messageEn = '';
    messageUntil = 0;
    eUsed = false;
    eRemaining = 0;
    eTime = 0;
    eStart = { x: 0, y: 0 };
    eExit = { x: 0, y: 0 };
    trickRoll = 0;
    trickPitch = 0;
    trickYaw = 0;
    trickVariant = 1;
    shieldExpiredAt = -1;
    repairAt = -1;
    eEndedAt = -1;
    lastDamageZ = -1;
    lastWeather = '';
    lastSlot = -1;
    lastRequired = { x: 0, y: 24 };
    lastCheckpoint = 0;
    landmarkTimer = 0;
    lastMinorHitZ = -1;
    recoveryAt = -1;
    lightningWarn = 0;
    lightningDone = false;
    damageCount = 0;
    snowCleanDistance = 0;
    ePath: TrickKnot[] = [];
    ePathClear = false;
    discoveryImages: Record<string, string> = {};
    modelCycle = new Map<ThemeId, Set<string>>();
    discoveredModels = new Set<string>();
    readonly link = new PrecisionLink();
    private get canLink() {
        return this.fieldEnabled && !this.tour && !this.config.mailRoute && !this.training && !this.eRemaining
            && !this.failed && this.time >= Math.max(this.graceUntil, this.hitCooldown);
    }
    private ringStreak = 0;
    private bestRingStreak = 0;
    private ringJudgement?: { offset: number; until: number; award: number; speedBonus: number };
    private lessonRings = new Map<number, { x: number; y: number }>();
    private choices = new Map<string, RouteChoice>();
    private choiceRetryAt = 0;
    coach?: FlightSchool;
    module: ReturnType<typeof systemSpec>;
    private moduleUntil = 0;
    private repairPasses = 0;
    readonly rally?: PassageRally;
    readonly corner = new BankExit();
    latestModel = '';
    surveyMilestones = new Map<ThemeId, number>();
    readonly festivalDay?: string;
    readonly festival?: Festival;
    constructor(config: RunConfig) { this.config = config;
        // Freeze the UTC calendar on takeoff. Midnight cannot swap the
        // objective or livery in the middle of a run.
        if(!config.mailRoute && !config.practice && !config.coach && !config.dispatch && (config.mode??'endless')==='endless'){
            const now=new Date();
            this.festival=festivalAt(now);
            if(this.festival)this.festivalDay=now.toISOString().slice(0,10);
        }
        if(config.dispatch) this.dispatch=new DispatchRun(config.dispatch, config.winterStage,config.lap,config.seed);
        this.sortie = config.mode === 'sortie' ? new SortieDirector() : undefined; this.difficulty = config.mode === 'daily' || this.dispatch?.marked ? FLIGHT_PROFILE : config.profile ?? FLIGHT_PROFILE; this.plane = AIRCRAFT.find(p => p.id === config.plane) ?? AIRCRAFT[0]; this.performance = stats(this.plane, config.level); this.performance.speed *= DIFFICULTIES[this.difficulty].speedMultiplier; this.hp = this.maxHp = this.performance.hp; this.speed = cruiseSpeed(0, this.performance.speed); this.tour = config.mailRoute && !config.practice && !this.sortie ? postalTour(config.mailRoute) : undefined;
        this.airframe = new AircraftSweep(this.plane.model);
        this.theme = config.practice?.theme ?? this.tour?.[0].id ?? 'coast'; this.variant = config.practice?.variant ?? 0; this.discoveredModels.add(this.plane.model);
        if (!this.dispatch?.marked && !this.scenic && (this.difficulty === 'standard' || this.difficulty === 'expert')) {
            this.rally = new PassageRally(this.performance.speed, (this.difficulty === 'expert' ? 1.12 : 1.06));
        }
        this.module = systemSpec(this.plane);
        if (!config.mailRoute && config.coach && !this.sortie && !config.practice && config.mode!=='daily') {
            this.coach=new FlightSchool();
            this.speed*=FlightSchool.cruiseFactor;
        }
        this.generate(); this.adventure = new FlightAdventure(config.seed, award => this.adventureAward(award)); this.adventure.advance(this.adventureFrame({ x: 0, y: 0, boost: false, brake: false }, false)); if (this.sortie) this.contract = new FlightContract(config.contractId ?? 'precision', cruiseSpeed(0, this.performance.speed), this.difficulty); this.recorder.record(0, this, this.roll); }
    private adventureAward(award: AdventureAward) {
        const extra = award.kind === 'precision' && this.loadout.installed.has('gyro') ? FIELD.precisionAward : 0;
        const earned = this.addBonus(award.points + extra, false);
        if (award.kind === 'precision') {
            this.metrics.precisionPasses = (this.metrics.precisionPasses ?? 0) + 1;
            if (this.canLink) this.link.arm(this.z, this.time);
            this.notify('정밀 통과 +' + earned, 'PERFECT LINE +' + earned, 'precision');
        }
        if (award.kind === 'operation') this.notify(award.title, award.titleEn, 'operation-complete');
        return earned;
    }
    private adventureFrame(input: Input, hyper: boolean, previous?: Vec): AdventureFrame {
        const horizon = this.z + Math.max(1200, this.speed * 25);
        let availablePassages = 0, availableRings = 0;
        for (const encounter of this.encounters)
            for (const route of encounter.route) if (route.z > this.z && route.z < horizon) availablePassages++;
        for (const pickup of this.pickups) if (!pickup.collected && pickup.z > this.z && pickup.z < horizon) {
            if (pickup.kind === 'ring') availableRings++;
        }
        const steering = Math.hypot(input.x, input.y) > .2 && !!previous && Math.abs(input.x * (this.x - previous.x) + input.y * (this.y - previous.y)) > .001;
        return { time: this.time, distance: this.z, speed: this.speed, altitude: this.y - groundAt(this.x, this.z, this.theme, this.config.seed, this.variant), controlling: steering, boosting: this.boosting, hyper, theme: this.theme, weather: this.weather.kind, availablePassages, availableRings };
    }
    notify(ko: string, en: string, kind = 'notice') { this.message = ko; this.messageEn = en; this.messageUntil = this.time + 2.1; this.config.onEvent?.(kind, { x: this.x, y: this.y, z: this.z }); }
    /** The planner uses world distance; the flying clock is reserved for scoring. */
    courseTheme(distance: number) {
        if (this.config.practice) return { theme: THEMES.find(t => t.id === this.config.practice!.theme)!, variant: this.config.practice.variant };
        const cruiseTime = courseClock(distance, this.performance.speed);
        if (this.tour) {
            const slot = this.dispatch?.marked ? 0 : Math.floor(cruiseTime / TOUR_SECONDS);
            const theme = this.tour[slot % this.tour.length];
            const variant = theme.id==='korea' ? Math.floor((slot + ITINERARY.indexOf(this.tour[0]))/this.tour.length) % 4 : 0;
            return { theme,variant };
        }
        return this.sortie ? journeyTheme(this.config.seed, cruiseTime) : themeAt(this.config.seed, Math.floor(cruiseTime / 180));
    }
    private rushCredit(source: string, amount: number) {
        if (!this.eRemaining && this.rush.credit(source, amount)) this.notify('러시 충전 완료', 'RUSH READY', 'rush-ready');
    }
    journeyHUD() {
        if (!this.sortie || this.config.practice) return undefined;
        const themes = journeyThemes(this.config.seed), index = Math.max(0, themes.indexOf(this.theme));
        const clock = courseClock(this.z, this.performance.speed), start = JOURNEY_MARKS[index], end = JOURNEY_MARKS[index + 1] ?? 180;
        return { themes, index, progress: clamp((clock - start) / (end - start), 0, 1), arrival: this.time - this.sectorEnteredAt < 3.2 };
    }
    // District plots are authored per encounter. Navigation interpolates continuously
    // between gate centres, including the approach on either side of a chunk seam.
    private clearFlightLine(encounter: Encounter) {
        const previous = this.encounters.at(-1);
        const tail = previous?.route.at(-1);
        const start = tail ? { ...tail, z: tail.z + 60 } : { ...this.lastRequired, z: encounter.start };
        const samples: Vec[] = [start];
        for (const [i, gate] of encounter.route.entries()) {
            const previousGate = encounter.route[i - 1] ?? start;
            const nextGate = encounter.route[i + 1] ?? { ...gate, z: encounter.start + encounter.length };
            const from = samples[samples.length - 1];
            const approachZ = Math.max(from.z, gate.z - gateHold(previousGate, gate));
            for (let i = 1; i <= 6; i++) {
                const t = i / 6, curve = smooth(t);
                samples.push({ x: mix(from.x, gate.x, curve), y: mix(from.y, gate.y, curve), z: mix(from.z, approachZ, t) });
            }
            samples.push({ x: gate.x, y: gate.y, z: gate.z + gateHold(gate, nextGate) });
        }
        const clearance = { x: Math.max(this.plane.span * .34 + 3.5, this.plane.span * .5 + 1.5), y: 3.5, z: this.plane.length * .5 + 1 };
        const removed = new Set<string>();
        const key = (model: string, at: Vec) => [model, at.x, at.y, at.z].join('/');
        for (const sector of previous ? [previous, encounter] : [encounter]) {
            const plots = new Set<string>();
            const blocked = new Set<typeof sector.placements[number]>();
            for (const p of sector.placements) {
                if (p.course || !p.collision) continue;
                const meta = this.config.catalog.get(p.model)!;
                const bounds = meta.motionBounds ?? meta.bounds;
                const center = bounds.min.map((v, i) => (v + bounds.max[i]) / 2);
                const box = transformBox(center, bounds.size, p, { x: p.sx, y: p.sy, z: p.sz }, p.yaw);
                if (p.move) { box.min[p.move.axis] -= p.move.amplitude; box.max[p.move.axis] += p.move.amplitude; }
                if (box.max.z < start.z - clearance.z || box.min.z > samples[samples.length - 1].z + clearance.z) continue;
                // A pilot can still be banking away from the inside wall for
                // a fraction of a second after a hard reversal. Protect the
                // swept exit, without widening the whole lane or its gates.
                if (p.role === 'cutting' || p.role === 'approach bend') {
                    box.min.z -= Math.min(32, cruiseSpeed(p.z, this.performance.speed) * .45);
                }
                if (samples.some((b, i) => i > 0 && sweepAABB(samples[i - 1], b, box, clearance))) {
                    blocked.add(p);
                    if (p.group) plots.add(p.group);
                }
            }
            sector.placements = sector.placements.filter(p => {
                if (!blocked.has(p) && !(p.group && plots.has(p.group))) return true;
                if (sector === previous && p.collision) removed.add(key(p.model, p));
                return false;
            });
        }
        if (removed.size) this.obstacles = this.obstacles.filter(o => !removed.has(key(o.model, o.home ?? o.position)));
    }
    generate(required = 0) {
        if(this.skyway) {
            if(!this.encounters.length) this.encounters.push(this.skyway.sector);
            this.skyway.advance(this.time);
            return;
        }
        const ahead = Math.max(1050, this.speed * 8, required);
        while (this.nextStart < this.z + ahead) {
            const forecast = this.sortie ? FLIGHT.maxBurstFactor : mix(1, FLIGHT.maxBurstFactor, smooth(this.nextStart / 4200));
            const courseSpeed = targetSpeed(this.nextStart, this.performance.speed, forecast);
            const { theme, variant } = this.courseTheme(this.nextStart);
            const entry = { ...this.lastRequired, z: this.nextStart };
            const seconds = courseClock(this.nextStart, this.performance.speed);
            const profile = this.training && !this.serial ? 'rookie' : this.difficulty;
            let pattern = proceduralPattern(theme.id, variant, this.config.seed, this.serial, this.nextStart, 0, profile, seconds, this.plane.span);
            const build = (p: typeof pattern) => {
                if (this.sortie && !p.generation.recovery) {
                    const forecast = courseClock(this.nextStart, this.performance.speed);
                    const stage = sortieStageAt(forecast);
                    p = { ...p, generation: { ...p.generation, spacing: p.generation.spacing * stage.spacingMultiplier,
                        lead: p.generation.lead * (this.serial === 0 ? 1 : stage.spacingMultiplier) } };
                }
                // A runway laid out while braking must also be flyable at maximum boost.
                // The hard physical ceiling bounds future acceleration on both sides of a seam.
                const minimum = FLIGHT.burstLimit * FLIGHT.minReaction;
                const spacing = Math.max(minimum, p.generation.minimumSpacing ?? 0);
                const previousZ = this.encounters.at(-1)?.route.at(-1)?.z ?? 0;
                const paced = { ...p, generation: { ...p.generation, fieldFeatures: this.fieldEnabled && p.generation.fieldFeatures !== false,
                    technicalTerrain: profile === 'standard' || profile === 'expert',
                    minimumSpacing: spacing,
                    lead: Math.max(p.generation.lead, previousZ + spacing - this.nextStart),
                } };
                return buildEncounter(paced, this.nextStart, this.config.seed, { byId: this.config.catalog }, this.plane.span, this.serial + 1, this.lastRequired, true);
            };
            if (!this.serial && theme.id === 'coast' && this.config.seed % 4 === 2 && !this.config.practice && (this.config.mode ?? 'endless') === 'endless')
                pattern = harborDeparture(pattern, this.config.seed);
            let e = build(pattern);
            const reachable = () => validateReachability(e, courseSpeed, this.performance.handling, this.plane.span, entry);
            if (!reachable()) {
                // Use the actual portal centre and the time each turn needs. A tight
                // climb should not stretch the other legs or erase an entire town.
                const gates = e.route.filter(r => r.role !== 'orientation');
                const legs = gates.map((r,i) => {
                    const prev = gates[i-1] ?? entry;
                    return Math.ceil(courseSpeed * (.7 + Math.max(Math.abs(r.x-prev.x)/18, Math.abs(r.y-prev.y)/12) / this.performance.handling));
                });
                const generation = { ...pattern.generation, legMinimums: legs.slice(1),
                    lead: Math.max(pattern.generation.lead, legs[0] ?? 0) };
                e = build({ ...pattern, generation });
                for (let attempt = 1; !reachable() && attempt <= 3; attempt++) {
                    pattern = proceduralPattern(theme.id, variant, this.config.seed, this.serial, this.nextStart, attempt, profile, seconds, this.plane.span);
                    e = build(pattern);
                }
                if (!reachable()) {
                    // Rebuild from waypoints, never move a completed bridge, its
                    // supports or pickups independently.
                    pattern = recoveryLine(pattern, entry, courseSpeed, this.performance.handling, this.plane.span, this.serial === 0);
                    e = build(pattern);
                }
            }
            const cycle = this.modelCycle.get(e.theme) ?? new Set<string>();
            this.modelCycle.set(e.theme, cycle);
            populateThemeCollection(e, this.config.catalog, this.config.seed, cycle, this.plane.span);
            this.clearFlightLine(e);
            if (this.fieldEnabled) {
                e.signal = signalFor(e.theme,e.route,this.config.seed,e.start);
                this.post.schedule(e,this.config.seed);
            }
            this.dispatch?.schedule(e);
            this.encounters.push(e);
            const last = e.route[e.route.length - 1];
            this.lastRequired = { x: last.x, y: last.y };
            this.lastPattern = pattern.id;
            this.serial++;
            for (const p of e.placements) {
                if (!p.collision)
                    continue;
                const meta = this.config.catalog.get(p.model)!;
                this.obstacles.push({ id: this.serial * 1000 + this.obstacles.length % 1000, model: p.model, position: { x: p.x, y: p.y, z: p.z }, home: { x: p.x, y: p.y, z: p.z }, scale: { x: p.sx, y: p.sy, z: p.sz }, yaw: p.yaw, size: { x: meta.bounds.size[0] * p.sx, y: meta.bounds.size[1] * p.sy, z: meta.bounds.size[2] * p.sz }, small: !!p.small, role: p.role, animationPhase: p.animationPhase, moving: p.move, hit: false, scored: false });
            }
            this.pickups.push(...e.pickups);
            this.nextStart = e.start + e.length;
        }
        this.encounters = this.encounters.filter(e => e.start + e.length > this.z - 160);
        this.obstacles = this.obstacles.filter(o => o.position.z > this.z - 150);
        this.pickups = this.pickups.filter(p => p.z > this.z - 80 && (!p.collected || p.kind === 'ring'));
    }
    step(dt: number, input: Input) {
        if (this.failed || this.completed)
            return;
        this.controls.record(input);
        const fieldActive = this.fieldEnabled && !this.training && !this.eRemaining;
        if (fieldActive || this.loadout.offer) {
            const picked=this.loadout.step(this.config.seed,this.z,this.time,input.perk);
            if (picked) {
                this.upgradeReceipt = {value: {id:picked, automatic:!input.perk}, until:this.time + FIELD.receiptSeconds};
                if (picked==='patch') { const hp=Math.min(FIELD.repair,this.maxHp-this.hp); this.hp+=hp; this.metrics.repair+=hp; }
                if (picked==='shield') this.effects.set('shield',FIELD.shieldSeconds);
                if (picked==='cell') this.rush.recharge(FIELD.rushCharge);
                this.config.onEvent?.('field-kit');
            }
        }
        if (fieldActive) this.fieldChallenge.begin(this.config.seed,this.z,this.time,cruiseSpeed(this.z,this.performance.speed));
        input.perk=undefined;
        const signal=this.nextSignal;
        if (input.rush && !this.scenic && !this.eRemaining && this.rush.activate()) { this.notify('러시 · 5초 가속 + 코인 자석', 'RUSH · 5s BOOST + COIN MAGNET', 'rush'); }
        input.rush = false;
        const old = { x: this.x, y: this.y, z: this.z, roll:this.roll, pitch:this.pitch, yaw:this.yaw };
        const damageBefore = this.damageCount;
        this.time += dt;
        this.shake = Math.max(0, this.shake - dt * 2);
        for (const [kind, left] of this.effects) {
            const remaining = left - dt;
            if (remaining <= 0) {
                this.effects.delete(kind);
                if (kind === 'shield')
                    this.shieldExpiredAt = this.z;
            }
            else
                this.effects.set(kind, remaining);
        }
        const slow = this.effects.has('slow') ? .65 : 1;
        this.motionTime += dt * slow;
        const sector = this.encounters.find(e => this.z >= e.start && this.z < e.start + e.length);
        const selected = sector ? { theme: THEMES.find(t => t.id === sector.theme)!, variant: sector.variant } : this.courseTheme(this.z);
        const nextTheme = selected.theme.id;
        if (nextTheme !== this.theme || selected.variant !== this.variant) {
            this.sectorEnteredAt = this.time;
            this.theme = nextTheme;
            this.variant = selected.variant;
            this.notify(selected.theme.name + ' 진입', selected.theme.en + ' · ENTERING', 'theme');
        }
        this.advanceWeather(dt);
        const w = this.weather;
        if(this.fieldEnabled) this.skyDirector.step(this);
        const assisted=this.training && this.time<FlightSchool.assistedSeconds;
        const baseline = cruiseSpeed(this.z, this.performance.speed) * (assisted?FlightSchool.cruiseFactor:1);
        const control = input.boost === input.brake ? 1 : input.boost ? FLIGHT.boost : FLIGHT.brake;
        const rushing = this.rush.hud().remaining > 0 && !this.eRemaining;
        this.boosting = (control > 1 || rushing && control >= 1) && !(input.boost && input.brake);
        this.boost = damp(this.boost, this.boosting ? 1 : 0, this.boosting ? 3.5 : 5, dt);
        const activeE = this.eRemaining > 0;
        if (activeE || this.time < this.graceUntil) this.corner.reset();
        else if (!(input.boost && input.brake) && this.corner.release(this.time, control)) {
            if (this.corner.quickExit && this.fieldEnabled && !this.training) {
                const earned = this.addBonus(180, false);
                this.notify('정밀 탈출 +' + earned, 'APEX EXIT +' + earned, 'apex-exit');
            } else this.notify('코너 탈출 · 재가속', 'CORNER EXIT · ACCELERATING', 'corner-exit');
        }
        const exitDrive = this.corner.active(this.time) && control >= 1 ? 1.22 : 1;
        const modifier = activeE ? FLIGHT.hyper : control * (Math.max(exitDrive, this.effects.has('turbo') ? 1.25 : 1, rushing && control >= 1 ? 1.18 : 1)) * slow;
        const slipstream = this.module?.id==='turbine' && !activeE && this.time<this.moduleUntil ? 1+this.module.strength/100 : 1;
        const target = Math.min(FLIGHT.burstLimit, baseline * modifier * slipstream);
        const speedK = activeE ? 4 : (target < this.speed ? 4.2 : 2.2) * this.performance.accel * (this.boosting && target > this.speed ? this.performance.boostResponse * (this.loadout.installed.has('intake') ? FIELD.response : 1) : 1);
        this.speed = damp(this.speed, target, speedK, dt);
        this.z += this.speed * dt;
        if (activeE) {
            this.eTime += dt;
            if (this.eTime >= 15 - 1e-9)
                this.eTime = 15;
            this.eRemaining = Math.max(0, 15 - this.eTime);
            this.trickPosition(dt);
            if (this.eRemaining <= 0) {
                this.eEndedAt = this.z;
                this.trickRoll = this.trickPitch = this.trickYaw = 0;
                input.x = input.y = 0;
                input.boost = input.brake = false;
                this.vx = this.vy = 0;
                this.notify('조종 복귀 · 다음 통로 확인', 'CONTROL RESTORED · READ THE NEXT LINE', 'e-end');
            }
        }
        else {
            const sensitivity = this.config.settings.sensitivity;
            const dead = (v: number) => Math.abs(v) < .12 ? 0 : Math.sign(v) * Math.pow((Math.abs(v) - .12) / .88, 1.22 / sensitivity);
            const brakingTurn = control < .95 && !(input.boost && input.brake);
            const tx = dead(input.x) * 18 * this.performance.handling * (brakingTurn ? 1.18 * (this.loadout.installed.has('rudder') ? FIELD.brakingRudder : 1) : 1), ty = dead(input.y) * 12 * this.performance.handling;
            this.vx = damp(this.vx, tx, 6.5 * this.performance.handling * sensitivity, dt);
            this.vy = damp(this.vy, ty, 7.5 * this.performance.handling * sensitivity, dt);
            const wind = Math.sin(this.motionTime * .8 + this.config.seed) * w.wind * .65;
            this.x += this.vx * dt + wind * dt;
            // Small, predictable ridge lift. It fades as the pilot steers
            // vertically and never pushes an aircraft into a low opening.
            const ridge=this.theme==='volcano'||this.theme==='waterfall'||this.theme==='forest';
            const lift=ridge && this.fieldEnabled ? .48*Math.sin(this.z*.014+this.config.seed)
                *(1-Math.min(1,Math.abs(input.y)*2))*smooth((this.y-9)/9) : 0;
            this.y += (this.vy+lift+(this.skyway?.lift(this.z)??0))*dt;
            this.x = clamp(this.x, -AIRSPACE.halfWidth, AIRSPACE.halfWidth);
            this.y = clamp(this.y, .25, AIRSPACE.ceiling);
            if (Math.abs(this.x) > AIRSPACE.softEdge)
                this.x -= Math.sign(this.x) * (Math.abs(this.x) - AIRSPACE.softEdge) * dt * .55;
            this.corner.steer(this.time, this.x - old.x, input.x, brakingTurn);
            this.roll = damp(this.roll, -input.x * (brakingTurn ? .61 : .44) - clamp(this.vx / 24, -1, 1) * .10, 8, dt);
            this.pitch = damp(this.pitch, input.y * .12 + Math.atan2(this.vy, this.speed) * .45, 8, dt);
            this.yaw = damp(this.yaw, -Math.atan2(this.vx, this.speed) * .55, 6, dt);
        }
        this.generate();
        this.upcomingChoice();
        this.metrics.distance = this.z;
        this.metrics.time = this.time;
        const dz = this.z - old.z;
        this.rush.advance(dt, dz, activeE);
        const ground = groundAt(this.x, this.z, this.theme, this.config.seed, this.variant);
        if (assisted) {
            this.y=Math.max(ground+3,this.y);
            // Keep a brief exit margin if the pilot closes the lesson mid-obstacle.
            this.lessonProtection=this.time+.7;
        }
        if (!this.scenic) this.adventure.advance(this.adventureFrame(input, activeE, old));
        const key = this.theme === 'korea' ? `korea:${this.variant}` : this.theme;
        if (!this.skyway) this.metrics.themeTime[key] = (this.metrics.themeTime[key] ?? 0) + dt;
        if (!this.skyway && !this.metrics.themes.includes(key) && this.metrics.themeTime[key] >= 20) {
            this.metrics.themes.push(key);
            this.notify('풍경 발견 · ' + selected.theme.name, 'DISCOVERED · ' + selected.theme.en, 'discover');
        }
        if (!this.metrics.weathers.includes(w.kind))
            this.metrics.weathers.push(w.kind);
        if (w.rain > .35)
            this.metrics.rainDistance += dz;
        if (w.night > .5)
            this.metrics.nightDistance += dz;
        else
            this.metrics.dayDistance += dz;
        if (w.snow) {
            this.snowCleanDistance += dz;
            this.metrics.snowSafe = Math.max(this.metrics.snowSafe, this.snowCleanDistance);
        }
        else
            this.snowCleanDistance = 0;
        if (this.shieldExpiredAt >= 0 && this.lastDamageZ < this.shieldExpiredAt)
            this.metrics.postShield = Math.max(this.metrics.postShield, this.z - this.shieldExpiredAt);
        if (this.repairAt >= 0 && this.lastDamageZ < this.repairAt)
            this.metrics.postRepair = Math.max(this.metrics.postRepair, this.z - this.repairAt);
        if (this.eEndedAt >= 0 && this.lastDamageZ < this.eEndedAt)
            this.metrics.postE = Math.max(this.metrics.postE, this.z - this.eEndedAt);
        if (this.recoveryAt >= 0 && this.lastDamageZ < this.recoveryAt)
            this.metrics.recoveryDistance = Math.max(this.metrics.recoveryDistance, this.z - this.recoveryAt);
        if (!activeE) {
            if (control > 1)
                this.metrics.boost += dz;
            const altitude = this.y - ground;
            if (!this.scenic && !this.skyway && altitude >= 5 && altitude <= 12) {
                const prev = Math.floor(this.metrics.low / 10);
                this.metrics.low += dz;
                if (this.theme === 'coast')
                    this.metrics.coastLow += dz;
                const earned = Math.floor(this.metrics.low / 10) - prev;
                if (earned > 0)
                    this.addBonus(earned * 4, false);
            }
            if (!this.skyway && this.y - ground < IMPACT.groundThreshold && this.time >= Math.max(this.lessonProtection,this.graceUntil)) {
                this.lethalImpact(this.theme === 'coast' || this.theme === 'river' ? '수면 충돌' : '지면 충돌', 'GROUND / WATER IMPACT', old);
                return;
            }
        }
        const radius = this.airframe.prepare(old, this);
        if(this.skyway){
            const event=this.skyway.transit(old,this,dt,this.airframe);
            if(event==='impact'){
                this.shake=.45;
                this.combo=0;
                this.link.interrupt(this.z); this.adventure.damage();
                this.notify('구조물 접촉 · 이번 코어 잠김','CONTACT · CORE OFFLINE','damage');
            }else if(event==='relic'){
                this.addBonus(ASCENT.relicAward,false);
                this.notify(this.skyway.score.temple && this.skyway.score.relics===ASCENT.templeKeys?'숨은 신전 개방':'유물 +550',
                    this.skyway.score.temple && this.skyway.score.relics===ASCENT.templeKeys?'HIDDEN TEMPLE OPEN':'RELIC +550','sky-relic');
            }
        }
        if (!this.skyway && !activeE && this.time >= this.hazardScanAt) {
            this.hazardScanAt = this.time + IMPACT.scanPeriod;
            const danger = this.collisionAhead(slow);
            if(danger && !this.hazard && this.time>=this.graceUntil) this.config.onEvent?.('terrain-warning');
            this.hazard=danger;
        }
        const contacts: { obstacle: Obstacle; meta: AssetMeta; oldPosition: Vec; hit: ReturnType<typeof obstacleContact> }[] = [];
        for (const o of this.obstacles) {
            const oldPos = o.moving ? { ...o.position } : o.position;
            if (o.moving) {
                const base = o.home;
                if (base) {
                    o.position[o.moving.axis] = base[o.moving.axis] + Math.sin(this.motionTime * o.moving.frequency + o.moving.phase) * o.moving.amplitude;
                }
            }
            if (this.config.isObstacleVisible && !this.config.isObstacleVisible(o)) continue;
            const meta = this.config.catalog.get(o.model)!, broad = collisionBounds(o, meta, this.config.proxies.get(o.model));
            const shiftZ = oldPos.z - o.position.z;
            if (broad.max.z + Math.max(0, shiftZ) < old.z - radius.z || broad.min.z + Math.min(0, shiftZ) > this.z + radius.z)
                continue;
            contacts.push({ obstacle: o, meta, oldPosition: oldPos, hit: activeE ? null : this.airframe.contact(o, meta, this.config.proxies.get(o.model), old, this, oldPos, this.motionTime) });
        }
        // Construction order is unrelated to impact order. Process the first
        // swept contact before any later damage, shield use or near-miss award.
        contacts.sort((a, b) => (a.hit?.t ?? Infinity) - (b.hit?.t ?? Infinity) || Number(a.obstacle.small) - Number(b.obstacle.small) || a.obstacle.id - b.obstacle.id);
        for (const { obstacle: o, meta, oldPosition, hit } of contacts) {
            if (!activeE) {
                if (hit && this.time >= this.graceUntil && this.time>=this.lessonProtection) {
                    if (!o.small) {
                        this.impact={x:mix(old.x,this.x,hit.t),y:mix(old.y,this.y,hit.t),z:mix(old.z,this.z,hit.t)};
                        if(this.effects.delete('shield')) {
                            this.link.interrupt(this.z); this.metrics.shieldBlocks++;
                            this.graceUntil=this.time+IMPACT.grace;
                            this.notify('방패 소진 · 통로로 복귀하세요','SHIELD BROKEN · REJOIN THE LINE','shield');
                            return;
                        }
                        this.lethalImpact('대형 구조물 충돌', 'STRUCTURE IMPACT', { x: mix(old.x, this.x, hit.t), y: mix(old.y, this.y, hit.t), z: mix(old.z, this.z, hit.t) });
                        return;
                    }
                    if (!o.hit && this.time >= this.hitCooldown) {
                        o.hit = true;
                        this.metrics.minorHits++;
                        this.lastMinorHitZ = this.z;
                        if (this.effects.has('shield')) {
                            this.effects.delete('shield');
                            this.shieldExpiredAt = this.z;
                            this.link.interrupt(this.z); this.metrics.shieldBlocks++;
                            this.notify('보호막이 충격을 흡수했습니다', 'SHIELD ABSORBED THE HIT', 'shield');
                        }
                        else {
                            this.damage(Math.min(IMPACT.maxSmall, Math.round(IMPACT.smallBase + IMPACT.smallSpeed * Math.max(0, this.speed - FLIGHT.start))));
                            if (this.failed || this.time < this.graceUntil) return;
                        }
                    }
                }
            }
            if (!this.scenic && !activeE && !hit && !o.hit && !o.scored && old.z < oldPosition.z && this.z >= o.position.z) {
                const nearRadius = { x: radius.x + 1.8, y: 2.85, z: this.plane.length * .25 };
                if (obstacleContact(o, meta, this.config.proxies.get(o.model), old, { x: this.x, y: this.y, z: this.z }, nearRadius, oldPosition, this.motionTime)) {
                    const narrowLine = this.encounters.some(e => e.route.some(r => Math.abs(r.z - o.position.z) < 35 && Math.hypot(this.x - r.dangerX, this.y - r.dangerY) < 6));
                    o.scored = true;
                    if (!narrowLine)
                        this.risk(this.boosting ? POINTS.boostedNear : POINTS.near, 'near', `obstacle:${o.id}`);
                }
            }
        }
        if (this.scenic) return;
        if (!activeE) this.coach?.advance(dt,input,control,Math.hypot(this.x-old.x,this.y-old.y));
        for (const p of this.pickups) {
            const reach = p.kind === 'ring' ? 0 : radius.z;
            if (p.collected || p.z < old.z - reach || p.z > this.z + reach)
                continue;
            const t = clamp((p.z - old.z) / (this.z - old.z || 1), 0, 1), x = mix(old.x, this.x, t), y = mix(old.y, this.y, t);
            const offset = Math.hypot(x - p.x, y - p.y);
            if (p.kind === 'ring' && (activeE || offset > p.radius)) {
                this.ringStreak = 0;
                continue;
            }
            if (p.kind !== 'ring' && offset > Math.max(p.radius, p.kind === 'coin' && rushing ? 8 : p.kind==='coin' && this.dispatch?.sleigh && this.boosting ? 6 : p.kind==='coin' && this.loadout.installed.has('magnet') ? FIELD.magnet : 3))
                continue;
            if (activeE && p.kind !== 'coin')
                continue;
            p.collected = true;
            // Coincident orientation markers share a single precision award.
            if (p.kind === 'ring' && !p.risk) this.lessonRings.set(p.z, { x: p.x, y: p.y });
            const central = p.kind === 'ring' && offset <= p.radius * .30;
            this.collect(p.kind, `pickup:${p.id}`, central);
            if (p.kind === 'ring') {
                this.coach?.pass();
                if (central && this.module?.id==='capacitor') {
                    this.rushCredit('capacitor:'+p.id,this.module.strength);
                    this.moduleUntil=this.time+1.4;
                }
                this.ringStreak = central ? this.ringStreak + 1 : 0;
                this.bestRingStreak = Math.max(this.bestRingStreak, this.ringStreak);
                this.metrics.centreChain = this.bestRingStreak;
                const award = central && this.ringStreak % 3 === 0 ? 300 : 0;
                const speedBonus = p.speedGate && (this.boosting || rushing) ? 250 : 0;
                this.bonus += award + speedBonus;
                this.metrics.bonus = this.bonus;
                this.ringJudgement = { offset, award, speedBonus, until: this.time + 2.5 };
            }
        }
        if (!activeE)
            for (const e of this.encounters)
                for (let i = 0; i < e.route.length; i++) {
                    const r = e.route[i];
                    if (e.passed.has(i) || old.z > r.z || this.z < r.z)
                        continue;
                    e.passed.add(i);
                    const crossing = clamp((r.z - old.z) / Math.max(1e-9, this.z - old.z), 0, 1);
                    const crossingX = mix(old.x, this.x, crossing), crossingY = mix(old.y, this.y, crossing);
                    const dx = Math.abs(crossingX - r.x), dy = Math.abs(crossingY - r.y);
                    if(this.skyway) {
                        const award=this.skyway.cross(r,dx,dy,control>1 && this.boost>.7,this.time);
                        if(award){
                            if(award.relay) this.dispatch!.splits.push(this.time);
                            if(award.points) this.addBonus(award.points,false);
                            this.config.onEvent?.(this.dispatch!.finished?'lap-finish':award.sound,{x:crossingX,y:crossingY,z:r.z});
                            if(this.skyway.lost){
                                this.completed=true;
                                this.adventure.finish();
                                this.reason='한 구간에서 관문 두 곳을 놓쳤습니다';
                                this.reasonEn='TWO MISSES IN ONE SECTOR';
                                return;
                            }
                        }
                    }
                    const check = this.dispatch?.cross(r,dx,dy,control>1 && this.boost>.7,this.time,
                        !this.failed && this.time>=this.graceUntil && this.damageCount===damageBefore);
                    if(check) {
                        this.config.onEvent?.(check,{x:crossingX,y:crossingY,z:r.z});
                        if(check!=='check-miss') this.addBonus(this.dispatch?.finished?1000:180,false);
                    }
                    const lessonRing = this.lessonRings.get(r.z);
                    this.lessonRings.delete(r.z);
                    if (this.fieldEnabled && !this.training && !this.failed && this.time >= this.graceUntil && this.damageCount === damageBefore) {
                        const award = this.post.cross(r,e.theme,dx,dy,this.time,control > 1 && this.boost > .7);
                        if (award) {
                            this.post.received(award.theme,this.addBonus(award.points,false),this.time,award.kind==='mail-express');
                            this.config.onEvent?.(award.kind, {x:crossingX,y:crossingY,z:r.z});
                        }
                    }
                    if (dx > r.width / 2 || dy > r.height / 2) {
                        if (r.role !== 'orientation') this.rally?.reset();
                        continue;
                    }
                    this.coach?.pass();
                    const candidate = this.choices.get(`${e.start}:${i}`);
                    if (candidate && choiceCrossing(candidate, old, { x: this.x, y: this.y, z: this.z }) === 'risk') {
                        if (this.adventure.routeChoice(candidate.id, ROUTE_CHOICE_BONUS))
                            this.config.onEvent?.('choice', { x: crossingX, y: crossingY, z: r.z });
                    }
                    this.rushCredit(`route:${e.start}:${i}`, dx < r.width * .18 && dy < r.height * .22 ? 14 : 5);
                    this.metrics.directionPass++;
                    if (control < .95)
                        this.metrics.brakePass++;
                    // The optional opening is a control lesson in clear air,
                    // not a hazardous narrow passage. Its coincident safe/risk
                    // marker must never pay risk bonuses or advance risk quests.
                    const danger = r.role !== 'orientation' && Math.hypot(crossingX - r.dangerX, crossingY - r.dangerY) < 6;
                    if (this.effects.has('slow') && danger)
                        this.metrics.slowPass++;
                    if (w.kind === 'fog')
                        this.metrics.fogPass++;
                    if (danger) {
                        this.metrics.riskPaths++;
                        this.risk(POINTS.narrow, 'narrow', `passage:${e.start}:${i}`);
                    }
                    else {
                        this.metrics.safePaths++;
                        this.notify('안전 경로 통과', 'SAFE LINE CLEARED', 'pass');
                    }
                    // An orientation ring and its coincident direction marker are one
                    // physical feat. Both goal types can progress, but it earns
                    // one precision/flow award rather than manufacturing a chain.
                    const sharedLesson = r.role === 'orientation' && !!lessonRing && Math.hypot(lessonRing.x - r.x, lessonRing.y - r.y) < .01;
                    this.adventure.event('route', `passage:${e.start}:${i}`, Math.hypot(dx / Math.max(1, r.width / 2), dy / Math.max(1, r.height / 2)) <= .25, !sharedLesson);
                    if ((r.role === 'bridge' || r.role === 'under') && ['coast', 'river'].includes(this.theme))
                        this.metrics.bridgePass++;
                    if (r.role === 'roof' && this.theme === 'village')
                        this.metrics.roofPass++;
                    if (r.role !== 'orientation' && !this.failed && this.damageCount === damageBefore && this.time >= this.graceUntil) {
                        const precise = dx < r.width * .18 && dy < r.height * .22;
                        const festival=this.skyDirector.cross(r.z,this.time,precise,this.boost>.85,control<.95);
                        if(festival) {
                            this.addBonus(festival,false);
                            const region=this.skyDirector.current?.region;
                            if(region) this.fieldChallenge.stamps.add(region+':local');
                            this.config.onEvent?.('festival-clear',{x:crossingX,y:crossingY,z:r.z});
                        }
                        if (this.fieldEnabled && !this.training && this.fieldChallenge.pass(e.theme,r.z,this.time,precise)) {
                            this.addBonus(FIELD.featureAward,false);
                            this.notify('특별 항로 완주 +'+FIELD.featureAward,'FEATURE CLEAR +'+FIELD.featureAward,'field-clear');
                        }
                        // The alternate line rewards commitment, not tapping Shift on the scoring frame.
                        if (this.fieldEnabled && !this.training && precise && control > 1 && this.boost > .92 && dx < 2.4 && dy < 1.8) {
                            const earned = this.addBonus(120, false);
                            this.notify('고속 정중앙 +' + earned, 'FULL THROTTLE +' + earned, 'speed-pass');
                        }
                        this.structuralPass(precise, r.z, this.time - (1 - crossing) * dt);
                        if (precise && control < .95 && !(input.boost && input.brake) && this.corner.cross(this.time))
                            this.notify('코너 포착 · 감속을 풀어 재가속', 'APEX CAUGHT · RELEASE BRAKE', 'apex');
                    }
                    if (this.theme === 'city')
                        this.metrics.cityPass++;
                    if (['desert', 'waterfall'].includes(this.theme))
                        this.metrics.canyonPass++;
                }
        if (signal && old.z < signal.z && this.z >= signal.z && !this.failed && !activeE && this.damageCount===damageBefore && this.time>=this.graceUntil) {
            const fraction=(signal.z-old.z)/(this.z-old.z);
            const outcome=signalOutcome(signal,mix(old.x,this.x,fraction),mix(old.y,this.y,fraction),control<1,this.boosting);
            if (outcome==='clear') {
                this.addBonus(FIELD.hazardAward,false);
                this.notify('위험 구간 통과 +'+FIELD.hazardAward,'HAZARD CLEAR +'+FIELD.hazardAward,'hazard-clear');
            } else if (outcome==='hit') {
                if (this.effects.delete('shield')) { this.link.interrupt(this.z); this.metrics.shieldBlocks++; }
                else this.damage(FIELD.hazardDamage);
            }
        }
        if (fieldActive && this.post.count && !this.failed && this.post.discover(this.theme,this.time,this.ringStreak))
            this.config.onEvent?.('mail-secret');
        if (this.combo && this.time > this.comboUntil)
            this.combo = 0;
        if (w.kind === 'storm' && this.time >= LIGHTNING.firstPossibleSecond && !this.lightningDone && (this.lightningWarn > 0 || hash(this.config.seed + Math.floor(this.time / LIGHTNING.seedWindowSeconds)) < LIGHTNING.chancePerWindow)) {
            if (!this.lightningWarn) {
                this.lightningWarn = this.time + LIGHTNING.warningSeconds;
                this.notify(`번개 접근 · 좌우로 초속 ${LIGHTNING.lateralEscapeSpeed}m 이상 회피`, `LIGHTNING · MOVE SIDEWAYS AT LEAST ${LIGHTNING.lateralEscapeSpeed} m/s`, 'warning');
            }
            else if (this.time > this.lightningWarn) {
                this.lightningDone = true;
                if (!activeE && Math.abs(this.vx) < LIGHTNING.lateralEscapeSpeed) {
                    if (this.effects.has('shield')) {
                        this.effects.delete('shield');
                        this.link.interrupt(this.z); this.metrics.shieldBlocks++;
                    }
                    else
                        this.damage(LIGHTNING.damage);
                }
            }
        }
        if (w.kind !== 'storm') {
            this.lightningWarn = 0;
            this.lightningDone = false;
        }
        if (!this.failed && this.dispatch?.train?.step(dt,this.time,this.z,baseline,
                this.damageCount===damageBefore && this.time>=this.graceUntil)) {
            this.bonus+=EXPRESS.bonus;
            this.metrics.bonus=this.bonus;
            this.notify('오로라 특급 동행 +' + EXPRESS.bonus, 'AURORA EXPRESS +' + EXPRESS.bonus,'express-pass');
        }
        const line = this.recordLine;
        if (!this.failed && line !== undefined && old.z < line && this.z >= line) {
            this.notify('개인 거리 기록 돌파', 'PERSONAL DISTANCE RECORD', 'record-pass');
        }
        this.recorder.record(this.time,this,this.roll);
        if (this.dispatch?.marked && !this.failed && (this.dispatch.finished || (this.dispatch.clock && this.time>=CIRCUIT_LIMIT))) {
            const d=this.dispatch;
            this.completed=true;
            this.adventure.finish();
            const won=d.rivalTime!==undefined && this.time<d.rivalTime;
            [this.reason,this.reasonEn]=!d.finished ? ['시간 종료','TIME EXPIRED']
                : this.skyway ? ['새벽 정거장 도착','DAWN STATION REACHED']
                : !d.clock ? ['별빛 배송 완료','STARLIGHT DELIVERED']
                : d.kind==='trial' ? ['타임어택 완주','TIME TRIAL COMPLETE']
                : won ? ['기록 경주 우승','GHOST BEATEN'] : ['기록 경주 완주','GHOST FINISH'];
        }
        if (this.sortie && !this.failed) {
            if (!activeE && this.contract) {
                for (const reward of this.contract.observe({ perfect: this.adventure.debrief().perfectPasses, boost: this.metrics.boost, risk: this.metrics.near + this.metrics.narrow })) {
                    this.bonus += reward; this.metrics.bonus = this.bonus;
                    this.notify(`비행 목표 ${this.contract.result().tier}/3 · +${reward}`, `FLIGHT CONTRACT ${this.contract.result().tier}/3 · +${reward}`, 'operation-complete');
                }
            }
            const before = this.sortie.hud().stage.id;
            const summary = this.adventure.debrief();
            if (this.sortie.advance(dt, activeE, { operations: summary.operationsCompleted, perfectPasses: summary.perfectPasses })) {
                this.completed = true;
                this.adventure.finish();
                // Completion has a fixed, one-time score. Active power-ups do
                // not multiply it and result/checkpoint reads never pay it.
                this.bonus += SORTIE_COMPLETION_BONUS;
                this.metrics.bonus = this.bonus;
                this.reason = '3분 출격 완수'; this.reasonEn = 'SORTIE COMPLETE';
                this.notify('출격 완수 · +1,200', 'SORTIE COMPLETE · +1,200', 'sortie-complete');
            } else {
                const stage = this.sortie.hud().stage;
                if (stage.id !== before) this.notify(stage.label, stage.en, 'sortie-stage');
            }
        }
    }
    get trickDirection() {
        const middle = this.ePath.find(knot => knot.t >= (this.ePath.at(-1)?.t ?? 0) * .4);
        return (middle?.x ?? this.eStart.x) >= this.eStart.x ? 1 : -1;
    }
    get recordLine(): number | undefined {
        const records = this.config.personalDistances;
        if (!records || !this.fieldEnabled) return;
        const distance = this.eUsed ? records.hyper : records.manual;
        return Number.isFinite(distance) && distance > 0 ? Math.floor(distance) + 1 : undefined;
    }
    get training() {return !!this.coach && this.coach.lesson!=='complete';}
    private structuralPass(precise: boolean, z: number, time: number) {
        if (this.module?.id==='repair' && ++this.repairPasses>=2) {
            this.repairPasses=0;
            const recovered=Math.min(this.maxHp-this.hp,Math.ceil(this.maxHp*this.module.strength/100));
            this.hp+=recovered; this.metrics.repair+=recovered;
            if (recovered) this.moduleUntil=this.time+1.5;
        }
        const award = this.rally?.cross(z, time, precise);
        if (award) {
            this.bonus += award;
            this.metrics.bonus = this.bonus;
            this.notify('에어 랠리 완주 +' + award, 'AIR RALLY FINISH +' + award, 'relay');
        } else if (this.rally) this.config.onEvent?.(this.rally.chain === 1 ? 'rally-start' : 'rally-split');
    }
    addBonus(base: number, combo = true) { const factor = (combo ? 1 + .15 * Math.min(Math.max(0, this.combo - 1), 10) : 1) * (this.effects.has('multiplier') ? 2 : 1); const score = Math.floor(base * factor); this.bonus += score; this.metrics.bonus = this.bonus; return score; }
    risk(base: number, kind: 'near' | 'narrow', source?: string) {
        this.combo = this.time <= this.comboUntil ? this.combo + 1 : 1;
        this.comboUntil = this.time + 7;
        if (this.module?.id==='turbine') this.moduleUntil=this.time+3;
        this.metrics.maxCombo = Math.max(this.metrics.maxCombo, this.combo);
        this.metrics[kind]++;
        const high = this.speed >= cruiseSpeed(this.z, this.performance.speed) * 1.12;
        if (high)
            this.metrics.highRisk++;
        if (kind === 'near' && this.effects.has('turbo'))
            this.metrics.turboNear++;
        if (this.theme === 'forest' && kind === 'near')
            this.metrics.forestNear++;
        if (this.weather.kind === 'storm' && kind === 'near')
            this.metrics.stormNear++;
        this.addBonus(base + (high ? 80 : 0) + (kind === 'near' && this.loadout.installed.has('bearing') ? FIELD.nearAward : 0));
        this.notify(kind === 'near' ? '근접 통과' : '좁은 통과', kind === 'near' ? 'CLOSE CALL' : 'NARROW LINE', 'risk');
        if (source && !this.eRemaining && this.adventure.event(kind, source) && this.canLink) {
            const award = this.link.cross(this.z, this.time, high);
            if (award) {
                this.bonus += award;
                this.metrics.bonus = this.bonus;
                this.metrics.links = (this.metrics.links ?? 0) + 1;
                this.metrics.linkPoints = (this.metrics.linkPoints ?? 0) + award;
                this.config.onEvent?.('precision-link', { x: this.x, y: this.y, z: this.z });
            }
        }
    }
    collect(kind: ItemKind, source?: string, perfect = false) {
        if (kind === 'coin') {
            this.coins++;
            this.metrics.coins++;
            this.metrics.weatherCoins[this.weather.kind] = (this.metrics.weatherCoins[this.weather.kind] ?? 0) + 1;
            this.config.onEvent?.('coin');
            if (source && !this.eRemaining) { this.rushCredit(source, .6); }
            return;
        }
        if (kind === 'ring') {
            if (source) this.rushCredit(source, perfect ? 18 : 8);
            this.metrics.rings++;
            if (this.weather.night > .5)
                this.metrics.nightRings++;
            if (this.effects.has('multiplier'))
                this.metrics.multRings++;
            this.addBonus(150 + (this.loadout.installed.has('lens') ? FIELD.ringAward : 0));
            this.notify('링 통과', 'RING CLEAR', 'ring');
            if (source && !this.eRemaining) this.adventure.event('ring', source, perfect);
            return;
        }
        if (kind === 'crystal') {
            this.metrics.crystals++;
            this.addBonus(75 + (this.loadout.installed.has('prism') ? FIELD.crystalAward : 0));
            this.config.onEvent?.('crystal');
            return;
        }
        if (!this.metrics.effects.includes(kind))
            this.metrics.effects.push(kind);
        if (kind === 'repair') {
            const heal = Math.min(35, this.maxHp - this.hp);
            this.hp += heal;
            this.metrics.repair += heal;
            this.repairAt = this.z;
            if (heal > 0 && this.lastMinorHitZ >= 0)
                this.recoveryAt = this.z;
            this.notify('기체 수리 +' + heal, 'AIRFRAME REPAIRED +' + heal, 'repair');
            return;
        }
        if (kind === 'slow')
            this.effects.delete('turbo');
        if (kind === 'turbo')
            this.effects.delete('slow');
        this.effects.set(kind, kind === 'shield' ? 10 : kind === 'multiplier' ? 12 : kind === 'slow' ? 6 : 5);
        this.notify({ shield: '보호막', multiplier: '점수 ×2', slow: '슬로우 타임', turbo: '터보' }[kind] ?? kind, kind.toUpperCase(), 'effect');
    }
    private collisionAhead(motionRate: number) {
        const end = {
            x: this.x + this.vx * IMPACT.lookahead,
            y: this.y + this.vy * IMPACT.lookahead,
            z: this.z + this.speed * IMPACT.lookahead,
        };
        for (const fraction of [.5, 1]) {
            const terrain = groundAt(mix(this.x,end.x,fraction),mix(this.z,end.z,fraction),this.theme,this.config.seed,this.variant);
            if (mix(this.y,end.y,fraction) < terrain + IMPACT.groundThreshold) return true;
        }
        return this.obstacles.some(obstacle => {
            if (obstacle.hit || obstacle.position.z + obstacle.size.z < this.z - this.plane.length || obstacle.position.z - obstacle.size.z > end.z + this.plane.length
                || this.config.isObstacleVisible && !this.config.isObstacleVisible(obstacle)) return false;
            const eta = clamp((obstacle.position.z - this.z) / Math.max(1,this.speed),0,IMPACT.lookahead);
            const poseTime = this.motionTime + motionRate * eta;
            let predicted = obstacle;
            if (obstacle.moving && obstacle.home) {
                const { axis, amplitude, frequency } = obstacle.moving;
                const position = { ...obstacle.position };
                position[axis] = obstacle.home[axis] + Math.sin(poseTime * frequency + obstacle.moving.phase) * amplitude;
                predicted = { ...obstacle, position };
            }
            const meta = this.config.catalog.get(obstacle.model)!;
            return !!this.airframe.contact(predicted, meta, this.config.proxies.get(obstacle.model), this, end, obstacle.position, poseTime);
        });
    }
    private lethalImpact(ko:string,en:string,at:Vec) {
        if (this.rescueUsed) { this.fail(ko,en,at); return; }
        this.rescueUsed=true;
        if(this.hp>1){
            if(!this.metrics.damage) this.metrics.cleanDistance=this.z;
            this.metrics.damage+=this.hp-1; this.damageCount++;
            this.link.interrupt(this.z); this.adventure.damage(); this.rush.damage();
            this.lastDamageZ=this.z; this.combo=0; this.snowCleanDistance=0;
        }
        this.rally?.reset(); this.corner.reset(); this.post.interrupt();
        this.hp=1;
        this.graceUntil=this.rescueUntil=this.time+IMPACT.grace;
        this.slowUntil=this.time+IMPACT.slowTime;
        this.y=Math.max(this.y,groundAt(this.x,this.z,this.theme,this.config.seed,this.variant)+IMPACT.recoveryHeight);
        this.vy=Math.max(0,this.vy);
        this.notify('비상 복구 · 내구도 1 · 즉시 회피','LAST CHANCE · 1 HP · PULL CLEAR','rescue');
    }
    damage(amount: number) {
        if(this.time<this.graceUntil) return;
        if (this.metrics.damage === 0)
            this.metrics.cleanDistance = this.z;
        this.hp -= amount;
        this.metrics.damage += amount;
        this.damageCount++;
        this.rally?.reset(); this.corner.reset(); this.post.interrupt();
        this.link.interrupt(this.z); this.adventure.damage(); this.rush.damage();
        this.snowCleanDistance = 0;
        this.lastDamageZ = this.z;
        this.combo = 0;
        this.hitCooldown = this.time + .6;
        this.shake = .5;
        this.notify('기체 손상 −' + amount, 'AIRFRAME DAMAGE −' + amount, 'damage');
        if (this.hp <= 0)
            this.lethalImpact('기체 내구도 소진', 'AIRFRAME DESTROYED', { x: this.x, y: this.y, z: this.z });
    }
    fail(ko: string, en: string, at: Vec) { this.link.interrupt(this.z); this.adventure?.crash(); this.rush.damage(); this.failed = true; this.reason = ko; this.reasonEn = en; this.impact = at; this.shake = 1; this.config.onEvent?.('crash', at); }
    observeLandmark(id: string, real: boolean) {
        if (this.config.practice || this.failed || this.completed)
            return;
        const key = (real ? 'real:' : 'fiction:') + id;
        if (!this.metrics.landmarks.includes(key)) {
            this.metrics.landmarks.push(key);
            this.notify('랜드마크 발견', 'LANDMARK DISCOVERED', 'discover');
        }
    }
    observeModel(id: string) {
        if (this.config.practice || this.failed || this.completed || !this.config.catalog.has(id) || this.discoveredModels.has(id)) return;
        this.discoveredModels.add(id);
        this.latestModel = this.config.catalog.get(id)!.title;
        const count = themeCollection(this.theme, this.config.catalog).filter(meta => this.discoveredModels.has(meta.id)).length;
        const milestone = Math.floor(count / 8), previous = this.surveyMilestones.get(this.theme) ?? 0;
        if (milestone > previous) {
            this.surveyMilestones.set(this.theme, milestone);
            const reward = (milestone - previous) * POINTS.survey; this.addBonus(reward, false);
            this.notify(`새 풍경 ${count}종 · 탐사 보너스 +${reward}`, `${count} SCENES · SURVEY BONUS +${reward}`, 'discover');
        }
    }
    /** Only the next passage is proved, at most twice per second while streaming. */
    private upcomingChoice(): RouteChoice | undefined {
        for (const [id, choice] of this.choices) if (choice.z < this.z - 80) this.choices.delete(id);
        if (this.skyway || this.eRemaining > 0 || this.failed || this.completed) return undefined;
        for (const encounter of this.encounters) {
            const index = encounter.route.findIndex(route => route.z > this.z + 5);
            if (index < 0) continue;
            const route = encounter.route[index], id = `${encounter.start}:${index}`;
            const existing = this.choices.get(id);
            if (existing) return existing;
            if (route.z - this.z > Math.max(380, this.speed * 8) || this.time < this.choiceRetryAt) return undefined;
            this.choiceRetryAt = this.time + .5;
            const previous = encounter.route[index - 1] ?? { ...(encounter.entry ?? { x: 0, y: 24 }), z: encounter.start };
            const next = encounter.route[index + 1] ?? { x: route.x, y: route.y, z: encounter.start + encounter.length };
            const candidate = createRouteChoice(route, id, { plane: this.plane, speed: Math.max(this.speed, targetSpeed(next.z, this.performance.speed, 1.25)), handling: this.performance.handling, previous, next, catalog: this.config.catalog, proxies: this.config.proxies, obstacles: this.obstacles, ground: (x, z) => groundAt(x, z, encounter.theme, this.config.seed, encounter.variant) });
            if (candidate) { this.choices.set(id, candidate); return candidate; }
            return undefined;
        }
        return undefined;
    }
    hudChoice() { return this.upcomingChoice(); }
    activateE() { const request = this.trickSnapshot(); return request ? this.engageTrick(request, createTrickPath(trickContext(request, this.config.proxies))) : false; }
    trickSnapshot(): TrickPlanRequest | null {
        if (this.dispatch?.marked || this.eUsed || this.failed || this.completed) return null;
        const start = { x: this.x, y: this.y, z: this.z };
        const future = predictTrickDistances({ start, speed: this.speed, performance: this.performance });
        this.generate(future.at(-1)!.z - this.z + 200);
        return { start, speed: this.speed, performance: this.performance, span: this.plane.span, length: this.plane.length, routes: this.encounters.flatMap(e => e.route), obstacles: this.obstacles, assets: [...new Set(this.obstacles.map(o => o.model))].map(id => this.config.catalog.get(id)!), seed: this.config.seed, theme: this.theme, variant: this.variant, atTime: this.time };
    }
    engageTrick(request: TrickPlanRequest, path: TrickPathResult) {
        if (this.eUsed || this.failed || this.completed || this.time !== request.atTime || this.x !== request.start.x || this.y !== request.start.y || this.z !== request.start.z) return false;
        if (!path.clear) {
            this.notify('안전 공간에서 다시 발동하세요', 'ACTIVATE IN CLEAR AIRSPACE', 'warning');
            return false;
        }
        this.rally?.reset(); this.corner.reset(); this.post.interrupt();
        this.eUsed = true;

        this.adventure.hyperStart();
        this.link.interrupt(this.z);
        this.eRemaining = 15;
        this.eTime = 0;
        this.eStart = { x: this.x, y: this.y };
        this.combo = 0;
        this.ePath = path.knots;
        this.ePathClear = path.clear;
        this.trickVariant = path.strength;
        const exit = sampleTrickPath(this.ePath, 15, path.knots.find(p => p.t === 15)!.z);
        this.eExit = { x: exit.x, y: exit.y };
        this.notify('하이퍼 트릭 · 15초 무적', 'HYPER TRICK · 15 SECONDS', 'e-start');
        return true;
    }
    trickPosition(dt: number) {
        const t = Math.min(this.eTime, 15), p = sampleTrickPath(this.ePath, t, this.z);
        this.x = p.x;
        this.y = p.y;
        const reduced = this.config.settings.reducedMotion;
        this.trickRoll = 0;
        this.trickPitch = 0;
        this.trickYaw = 0;
        if (!reduced && this.trickVariant > 0) {
            const lead = sampleTrickPath(this.ePath, Math.min(15,t+.32), this.z);
            const direction = this.trickDirection;
            const bank = Math.atan2(lead.x-p.x, Math.max(3,this.speed*.32));
            const climb = Math.atan2(lead.y-p.y, Math.max(3,this.speed*.32));
            const envelope = smooth(clamp(t/1.5,0,1)) * smooth(clamp((15-t)/2,0,1));
            const roll = smooth(clamp((t-3.3)/4.6,0,1));
            this.trickRoll = direction * roll * 2*Math.PI - envelope*(bank*.85+direction*.32*Math.sin(t*.69));
            this.trickYaw = -bank * envelope;
            this.trickPitch = envelope * (climb + .12*Math.sin(t*.8));
        }
        this.roll = damp(this.roll, 0, 6, dt);
        this.pitch = damp(this.pitch, 0, 6, dt);
        this.yaw = damp(this.yaw, 0, 6, dt);
    }
    hud(input: Input): HUD { const ghost = this.config.rival ? replayPose(this.config.rival.replay, this.time) : null; const choice = this.upcomingChoice(); const ahead = this.encounters.flatMap(e => e.route).filter(point => point.z > this.z + 5).slice(0,3);
        const next = ahead[0], signal = this.nextSignal; return {
        solarTime:this.solarTime, skyEvent:this.skyDirector.hud(),
        dispatch:this.dispatch?.hud(this.time, !this.skyway && this.dispatch.marked ? this.post.hud(this.encounters,this.z,this.time)?.distance : undefined,this.z),
        mail: this.fieldEnabled && !this.training && !this.eRemaining ? this.post.hud(this.encounters,this.z,this.time) : undefined,
        regionSeconds:this.tour ? TOUR_SECONDS : 180,
        regionCruiseTime:courseClock(this.z,this.performance.speed),
        flightLine:ahead.map((p,i)=>({side:p.x-(i ? ahead[i-1].x : this.x),climb:p.y-(i ? ahead[i-1].y : this.y),distance:p.z-this.z})),
        recentUpgrade: this.upgradeReceipt && this.time < this.upgradeReceipt.until ? this.upgradeReceipt.value : undefined,
        installedUpgrades: this.loadout.installed.size ? [...this.loadout.installed] : undefined,
        draft: this.loadout.offer && {choices:this.loadout.offer.choices,seconds:Math.max(0,(this.loadout.offer.deadline-this.time)/FIELD.draftTimeScale)},
        fieldEvent: this.fieldChallenge.active && {id:this.fieldChallenge.active.id,passes:this.fieldChallenge.active.passes,distance:Math.max(0,this.fieldChallenge.active.end-this.z),won:this.fieldChallenge.active.won,
            paceDelta:this.fieldChallenge.active.id==='chase'?this.z-this.fieldChallenge.active.startZ-(this.time-this.fieldChallenge.active.startTime)*this.fieldChallenge.active.pace*FIELD.chasePace:undefined},
        signal: signal && {...signal, distance:signal.z-this.z},
        stormStrike: this.lightningWarn > this.time && !this.lightningDone ? {
            seconds: this.lightningWarn - this.time,
            evading: Math.abs(this.vx) >= LIGHTNING.lateralEscapeSpeed,
        } : undefined,
        precisionLink: this.canLink ? this.link.cue(this.z, this.time) : undefined,
        handling: { corner: this.corner.active(this.time) ? 'exit' : this.corner.ready(this.time) ? 'ready' : undefined, warning:this.hazard, rescue:this.time<this.rescueUntil, protectedFor:Math.max(0, this.graceUntil-this.time) }, regionEntry: !this.sortie && this.sectorEnteredAt>0 && this.time-this.sectorEnteredAt<2.5, coach:this.coach?.hud(this.time), module:this.module ? { id:this.module.id, name:this.module.name,en:this.module.en,strength:this.module.strength,active:this.time<this.moduleUntil,progress:this.module.id==='repair' ? this.repairPasses/2 : 0 } : undefined, relay:this.rally?.hud(this.time, this.z), attitude: { bank:this.roll+this.trickRoll, pitch:this.pitch+this.trickPitch, climb:this.eRemaining ? (sampleTrickPath(this.ePath, Math.min(15,this.eTime+.2),this.z).y-this.y)/.2 : this.vy }, ringPass: this.ringJudgement && this.time < this.ringJudgement.until ? { offset: this.ringJudgement.offset, award: this.ringJudgement.award, speedBonus: this.ringJudgement.speedBonus, streak: this.ringStreak } : undefined, recordLine: this.recordLine, rush: this.rush.hud(), journey: this.journeyHUD(), difficulty: this.difficulty, contract: this.contract?.result(), ghost: ghost && !this.eUsed ? { delta: this.z - ghost.z, score: this.config.rival!.score } : undefined, sortie: this.sortie?.hud(), choice: choice ? choiceHUD(choice, { x: this.x, y: this.y, z: this.z }, ROUTE_CHOICE_BONUS * (this.effects.has('multiplier') ? 2 : 1)) : undefined, adventure: this.adventure.hud(), collection: { found: themeCollection(this.theme, this.config.catalog).filter(meta => this.discoveredModels.has(meta.id)).length, total: themeCollection(this.theme, this.config.catalog).length, latest: this.latestModel }, navigation: next ? { distance: next.z - this.z, dx: next.x - this.x, dy: next.y - this.y, role: next.role, crossing:next.crossing } : undefined, distance: this.z, score: Math.floor(this.z) + this.bonus, bonus: this.bonus, coins: this.coins, combo: this.combo, maxCombo: this.metrics.maxCombo, speed: this.speed * 3.6, hp: Math.max(0, this.hp), maxHp: this.maxHp, altitude: this.y - groundAt(this.x, this.z, this.theme, this.config.seed, this.variant), time: this.time, theme: this.theme, variant: this.variant, weather: this.weather, braking: input.brake && !input.boost, boost: this.boost, eUsed: this.eUsed, eRemaining: this.eRemaining, effects: [...this.effects].map(([kind, remaining]) => ({ kind, remaining })), message: this.message, messageEn: this.messageEn, messageUntil: this.messageUntil, route: this.encounters.find(e => e.start + e.length > this.z)?.title ?? '', routeEn: this.encounters.find(e => e.start + e.length > this.z)?.en ?? '', fps: 0, draws: 0, triangles: 0, metrics: { ...this.metrics } }; }
    result(interrupted = false): RunResult { const distance = Math.floor(this.z), bonus = this.bonus, practice = !!this.config.practice || this.scenic; const mode=this.config.mode ?? 'endless', level=this.config.level, seed=this.config.seed>>>0;
        const trace = !this.config.coach && !this.tour && !practice && !this.eUsed && !interrupted && (this.failed || this.completed) && this.time>=1 && this.controls.complete ? {
            edition:COURSE_EDITION, mode, level, seed, plane:this.plane.id, difficulty:this.difficulty, control:'hold' as const,
            sensitivity:this.config.settings.sensitivity, score:distance+bonus, distance, seconds:this.time, frames:this.controls.frames,
            inputStream:this.controls.encode(), replay:this.recorder.result(this.time,this,this.roll),
        } : undefined;
        return { ...(this.festivalDay?{festivalDay:this.festivalDay}:{}), dispatch:this.dispatch?.report(distance, this.dispatch.clock && this.completed && this.dispatch.finished ? this.recorder.result(this.time,this,this.roll) : undefined),
            mailRoute:this.tour?.[0].id, postAlbum:this.post.album(), ...(this.fieldChallenge.stamps.size ? {fieldStamps:[...this.fieldChallenge.stamps]} : {}), trace, seed, level, relayClears:this.rally?.clears ?? 0, rally:this.rally?.result(), bankExits:this.corner.exits, bestRingStreak: this.bestRingStreak, rush: { ...this.rush.result(), distance: Math.min(distance, this.rush.result().distance) }, courseEdition: COURSE_EDITION, difficulty: this.difficulty, ...(this.sortie ? { seed: this.config.seed >>> 0, level: this.config.level, contract: this.contract?.result(), ...(this.completed && !this.eUsed && !interrupted ? { replay: trace?.replay ?? this.recorder.result(this.time,this,this.roll) } : {}) } : {}), ...(this.sortie ? { sortie: { ...this.sortie.result(), operations: this.adventure.debrief().operationsCompleted, perfectPasses: this.adventure.debrief().perfectPasses } } : {}), mode: this.config.mode ?? 'endless', ...(this.config.dailyKey ? { dailyKey: this.config.dailyKey } : {}), debrief: this.adventure.debrief(), id: this.config.id, date: new Date().toISOString(), planeId: this.plane.id, distance, bonus, score: distance + bonus, coins: this.coins, reward: practice ? 0 : flightReward(distance,bonus,this.coins), maxCombo: this.metrics.maxCombo, eUsed: this.eUsed, practice, interrupted, reason: this.reason || '비행 종료', reasonEn: this.reasonEn || 'FLIGHT ENDED', metrics: structuredClone({ ...this.metrics, distance, bonus }), discoveryImages: { ...this.discoveryImages }, discoveredModels: [...this.discoveredModels] }; }
}
