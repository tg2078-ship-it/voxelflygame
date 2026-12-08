// Run separately to compare the same four departures before and after course tuning.
import assert from 'node:assert/strict';
import { clamp, THEMES } from '../../app/airrun/data';
import { transformBox } from '../../app/airrun/collision';
import { routePosition } from '../../app/airrun/trick-path';
import { controls, createSim } from './fixtures';

const seeds = [10, 42, 73, 311];
type Theme = typeof THEMES[number];
function departure(theme: Theme, seed: number) {
    const sim = createSim({seed});
    sim.courseTheme = () => ({theme, variant:0});
    sim.nextStart = sim.serial = 0;
    sim.lastRequired = {x:0, y:24};
    sim.encounters = [];
    sim.obstacles = [];
    sim.pickups = [];
    sim.modelCycle.clear();
    sim.generate(4800);
    return sim;
}

function fly(sim: ReturnType<typeof createSim>, guided: boolean) {
    const input = controls();
    let last = {x:0, y:24};
    const stick = (n: number) => Math.sign(n) * (.12 + .88 * Math.min(1, Math.abs(n)) ** (1/1.22));
    for (let frame = 0; frame < 90*60 && !sim.failed; frame++) {
        if (guided) {
            const routes = sim.encounters.flatMap(e => e.route);
            const start = {...last, z:Math.max(0, sim.encounters[0].start - 90)};
            const goal = routePosition(routes, sim.z + sim.speed * .3, start);
            const dx = goal.x - sim.x, dy = goal.y - sim.y;
            input.x = stick(clamp(dx * 3 / (18 * sim.performance.handling), -1, 1));
            input.y = stick(clamp(dy * 3 / (12 * sim.performance.handling), -1, 1));
            input.brake = Math.abs(dx) > 5 || Math.abs(dy) > 4;
        }
        sim.step(1/60, input);
        last = sim.encounters[0].route.at(-1)!;
    }
    return !sim.failed;
}

for (const theme of THEMES) {
    let distance = 0, models = 0, longestGap = 0, guided = 0, idleCrashes = 0;
    for (const seed of seeds) {
        const sim = departure(theme, seed), stations: number[] = [];
        distance += sim.nextStart;
        for (const {placements} of sim.encounters) for (const p of placements) {
            if (!p.collision || p.role === 'foundation') continue;
            const meta = sim.config.catalog.get(p.model)!;
            const bounds = meta.motionBounds ?? meta.bounds;
            const center = bounds.min.map((v, i) => (v + bounds.max[i]) / 2);
            const box = transformBox(center, bounds.size, p, {x:p.sx, y:p.sy, z:p.sz}, p.yaw);
            if (box.max.x < -28 || box.min.x > 28 || box.max.y < 15 || box.min.y > 52) continue;
            stations.push(p.z);
        }
        models += stations.length;
        stations.sort((a, b) => a - b);
        for (let i = 1; i < stations.length; i++) longestGap = Math.max(longestGap, stations[i] - stations[i-1]);
        guided += Number(fly(sim, true));
        idleCrashes += Number(!fly(departure(theme, seed), false));
    }
    console.log(JSON.stringify({theme:theme.id, modelsPerKm:+(models * 1000 / distance).toFixed(1),
        longestGap:+longestGap.toFixed(1), guided, idleCrashes}));
    assert.equal(guided, seeds.length, theme.id + ' guide line must remain flyable');
    assert.equal(idleCrashes, seeds.length, theme.id + ' requires pilot input');
    assert(longestGap < 400, theme.id + ' contains a long empty flight-height corridor');
}
