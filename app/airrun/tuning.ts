/** Storm strike parameters shared by adjudication and the player's warning. */
export const LIGHTNING = {
    firstPossibleSecond: 540,
    seedWindowSeconds: 80,
    chancePerWindow: .15,
    warningSeconds: 1.5,
    lateralEscapeSpeed: 2,
    damage: 35,
} as const;

export const FLIGHT = {
    start: 40, growth: 12, growthDistance: 600, distanceGrowth: .0006,
    cruiseLimit: 95, burstLimit: 125, minReaction: 1.6, hyper: 1.2,
    baseLimit: 90 / 1.15, maxBurstFactor: 1.42, difficultyDistance: 35000,
    boost: 1.35, brake: .7,
} as const;
export const BOOST = {
    heatPerSecond: .155, passiveCooling: .078, brakeCooling: .16, slipstreamCooling: .10,
    lockout: 3, restartHeat: .40, nearCooling: .25, narrowCooling: .18, ringStreakCooling: .28,
} as const;
export const DODGE = {
    active: .35, cooldown: 4, perfect: .15, perfectCooling: .36, slowTime: .32, timeScale: .55,
} as const;
export const IMPACT = {
    grace: 1.5, slowTime: .48, recoveryHeight: 5, groundThreshold: 1.5,
    smallBase: 18, smallSpeed: .38, maxSmall: 95, lookahead: .95, scanPeriod: .13,
} as const;
export const POINTS = { near: 240, boostedNear: 420, narrow: 390, perfectRoll: 550, survey: 75, metresPerCoin: 36, pointsPerCoin: 115 } as const;
export const flightReward = (distance:number, bonus:number, coins:number) => Math.floor(distance/POINTS.metresPerCoin)+Math.floor(bonus/POINTS.pointsPerCoin)+coins;
export const difficultyIndex = (distance: number) => Math.log1p(Math.max(0, distance) / FLIGHT.difficultyDistance);
export const ECONOMY = {
    edition: 8, levelCap: { C: 5, B: 7, A: 9, S: 12 },
    gradeIndex: { C: 0, B: 1, A: 2, S: 3 },
    speedBase: 1.15, gradeSpeed: .035, speedStep: .013, speedReturn: .9,
    gradeAccel: .29, gradeHandling: .23, gradeCooling: .13,
    accelSpread: .55, handlingSpread: .72,
    accelStep: .013, handlingStep: .012, hpStep: .032, coolingStep: .008,
    priceUnit: { C: 45, B: 70, A: 110, S: 160 }, priceGrowth: .04, priceRound: 5,
    legacyUnit: { C: 50, B: 80, A: 130, S: 200 },
    legacySpeedStep: .031,
    firstPurchase: { stearman: { previous: 1500, price: 1000 }, albatros: { previous: 10000, price: 7800 } },
} as const;

export const ROUTE = {
    // Each row defines the entry spacing, side clearance and frequency ranges.
    relaxed: { interval: 315, gap: 33, moving: .08, compound: .05, pressure: .62 },
    rookie: { interval: 282, gap: 30, moving: .12, compound: .09, pressure: .82 },
    standard: { interval: 239, gap: 23, moving: .21, compound: .19, pressure: 1 },
    expert: { interval: 214, gap: 20.5, moving: .29, compound: .27, pressure: 1.22 },
    spacingLimit: 195, gapLimit: 15, spanClearance: 1.42, compression: .7,
    movingGrowth: .34, compoundGrowth: .42,
    maxLeg: { relaxed: 430, rookie: 370, standard: 324, expert: 296 },
    cycleSeconds: 78, pushEnd: 47, rewardEnd: 63,
    rewardCrystals: 2, rewardSpacing: 1.10, restSpacing: 1.22, rewardChance: .78, restChance: .54,
    jitter: .045, compoundOffset: 34, movingOffset: 22, sideBuffer: 12,
    flank: { width: 16, height: 32, depth: 15 },
} as const;
export function coursePressure(distance: number, difficulty: 'relaxed'|'rookie'|'standard'|'expert', seconds: number, span: number) {
    const profile = ROUTE[difficulty], index = difficultyIndex(distance);
    const ease = 1 / (1 + index * profile.pressure * ROUTE.compression);
    const phase = Math.max(0, seconds) % ROUTE.cycleSeconds;
    const rhythm = phase < ROUTE.pushEnd ? 'push' : phase < ROUTE.rewardEnd ? 'reward' : 'rest';
    const scale = rhythm === 'push' ? 1 : rhythm === 'reward' ? ROUTE.rewardSpacing : ROUTE.restSpacing;
    const chance = rhythm === 'push' ? 1 : rhythm === 'reward' ? ROUTE.rewardChance : ROUTE.restChance;
    return {
        rhythm, index, spacing: (ROUTE.spacingLimit + (profile.interval - ROUTE.spacingLimit) * ease) * scale,
        width: Math.max(span * ROUTE.spanClearance, ROUTE.gapLimit + (profile.gap - ROUTE.gapLimit) * ease),
        moving: (profile.moving + ROUTE.movingGrowth * (1 - ease)) * chance,
        compound: (profile.compound + ROUTE.compoundGrowth * (1 - ease)) * chance,
    };
}
