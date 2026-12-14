import assert from 'node:assert/strict';
import { AIRCRAFT, DEFAULT_SETTINGS, cruiseSpeed, freshSave, stats, targetSpeed, upgradeCost } from '../../app/airrun/data';
import { DIFFICULTIES, type Difficulty } from '../../app/airrun/encounter-director';
import { ECONOMY, FLIGHT, coursePressure } from '../../app/airrun/tuning';
import { ensureQuests } from '../../app/airrun/progression';
import { parseSave, recoverPilot } from '../../app/airrun/state';
import { sameFlight } from '../../app/airrun/rematch';
import { controls, createSim } from './fixtures';

let combinations = 0;
for (const difficulty of Object.keys(DIFFICULTIES) as Difficulty[]) {
    const stages = [0, 5, 10, 30, 60, 100, 200].map(km => coursePressure(km * 1000, difficulty, 20, 11));
    for (const [i, a] of stages.entries()) {
        if (!i) continue;
        const b = stages[i-1];
        assert(a.index > b.index && a.spacing < b.spacing && a.width <= b.width && a.moving > b.moving && a.compound > b.compound);
    }
    for (const plane of AIRCRAFT) for (const level of [1, ECONOMY.levelCap[plane.grade]]) {
        const factor = stats(plane, level).speed * DIFFICULTIES[difficulty].speedMultiplier;
        const sim = createSim({ plane: plane.id, level, profile:difficulty, settings: { ...DEFAULT_SETTINGS, difficulty } });
        for (const distance of [0, 60000, 200000]) {
            assert(cruiseSpeed(distance, factor) <= FLIGHT.cruiseLimit);
            const burst = targetSpeed(distance, factor, FLIGHT.boost * FLIGHT.maxBurstFactor);
            assert(burst <= FLIGHT.burstLimit);
            sim.nextStart = sim.z = distance;
            sim.speed = cruiseSpeed(distance, factor) * FLIGHT.brake;
            sim.serial = distance ? 32 : 0;
            sim.encounters = []; sim.generate(2400);
            const route = sim.encounters.flatMap(e => e.route).filter(r => r.role !== 'orientation');
            for (let j = 1; j < route.length; j++) assert((route[j].z - route[j-1].z) / burst >= FLIGHT.minReaction - 1e-9);
            combinations++;
        }
        for (const higher of AIRCRAFT.filter(p => ECONOMY.gradeIndex[p.grade] > ECONOMY.gradeIndex[plane.grade])) {
            const high = stats(higher, 1), low = stats(plane, ECONOMY.levelCap[plane.grade]);
            assert(['handling','accel','hp','boostResponse'].filter(k => high[k as keyof typeof high] > low[k as keyof typeof low]).length >= 2);
        }
    }
}
const pilot = ensureQuests(freshSave());
pilot.balanceEdition = 7; pilot.coins = 50; pilot.levels.skyhawk = 20;
const refund = Array.from({length:15}, (_,i) => upgradeCost(AIRCRAFT[0], i+5)).reduce((a,b) => a+b);
const converted = parseSave(pilot)!;
assert.equal(converted.levels.skyhawk, 5); assert.equal(converted.coins, 50+refund);
assert.deepEqual(parseSave(converted), converted);
assert.equal(recoverPilot({...pilot, quests: 'broken'})!.save.coins, converted.coins);
const a = createSim({seed:731}), b = createSim({seed:731});
for (let i=0;i<420;i++) {
    const input={...controls(),x:Math.sin(i/90),boost:i<220};
    a.step(1/60,{...input}); b.step(1/60,{...input});
}
for (const sim of [a,b]) sim.fail('완료','Finish',{x:sim.x,y:sim.y,z:sim.z});
assert(a.result().trace);
assert.deepEqual(a.result().trace,b.result().trace);
const current=a.result().trace!;assert(!sameFlight({...current,edition:9},current));
console.log(JSON.stringify({ combinations, refund, deterministicFrames:420, status:'passed' }));
