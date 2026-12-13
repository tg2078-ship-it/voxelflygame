import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { AIRCRAFT, COURSE_EDITION, THEMES, freshSave } from '../../app/airrun/data';
import { buildEncounter } from '../../app/airrun/patterns';
import { proceduralPattern } from '../../app/airrun/encounter-director';
import { dailyBest, recordDailyRun } from '../../app/airrun/daily-route';
import { tileElevation } from '../../app/airrun/world-ground';
import { catalog, createSim, controls, proxies } from './fixtures';

for (const mode of ['endless', 'sortie', 'daily'] as const) {
    const standard = createSim({ mode, seed: 71 });
    const braking = createSim({ mode, seed: 71 });
    // Simulate divergent generation horizons without introducing damage or steering into the comparison.
    standard.generate(27_000);
    for (const z of [600, 1500, 3300, 8800, 13700, 22000, 26300]) {
        braking.z = z;
        braking.speed = 32 + z % 53;
        braking.time = z / braking.speed;
        braking.generate(Math.min(4200, 27_000 - z));
        for (const sector of braking.encounters.filter(encounter => encounter.start < 27_000)) {
            const counterpart = standard.encounters.find(encounter => encounter.start === sector.start);
            assert(counterpart);
            // The newest sector's next neighbor may not exist yet to reserve its exit.
            assert.deepEqual(sector.route, counterpart.route);
            assert.equal(sector.theme, counterpart.theme);
            assert.equal(sector.variant, counterpart.variant);
            if (sector !== braking.encounters.at(-1)) {
                assert.deepEqual(sector.placements, counterpart.placements);
                assert.deepEqual(sector.pickups, counterpart.pickups);
            }
        }
    }
}
const opening = createSim({ mode: 'endless' }).encounters[0];
assert.match(opening.en, /HARBOUR DEPARTURE/);
assert(opening.route.filter(point => point.role === 'orientation').length >= 2);
assert(opening.route.find(point => point.role === 'wall')!.width >= AIRCRAFT[0].span * 1.9);

const newModels = [...catalog.keys()].filter(id => id.startsWith('diorama_'));
assert.equal(newModels.length, 24);
for (const id of newModels) {
    const meta = catalog.get(id)!;
    const bytes = readFileSync(`public${meta.exports.lod0}`);
    assert.equal(bytes.toString('ascii', 0, 4), 'glTF');
    assert.equal(bytes.readUInt32LE(8), bytes.length);
    assert(proxies.get(id)!.static.length > 5);
    assert(meta.lodBounds!.lod1!.size.every(size => size > 0));
}
const placed = new Set<string>();
for (const theme of THEMES) for (let variant = 0; variant < (theme.id === 'korea' ? 4 : 1); variant++) {
    for (const seed of [5, 17, 42, 73, 89, 94, 172, 250]) {
        const start = 1024;
        const pattern = proceduralPattern(theme.id, variant, seed, 4, start);
        const sector = buildEncounter(pattern, start, seed, { byId: catalog }, AIRCRAFT[0].span, 5, undefined, true);
        assert.equal(sector.length % 128, 0);
        for (const placement of sector.placements.filter(p => p.model.startsWith('diorama_'))) {
            placed.add(placement.model);
            assert(placement.z >= sector.start && placement.z < sector.start + sector.length);
            assert(placement.anchored);
        }
    }
}
assert.deepEqual([...placed].sort(), newModels.sort(), 'all new models occur in generated encounters');
for (const x of [-640, -112, 112, 640]) {
    const before = tileElevation(x, 1024, 896, 'coast', 42, 0, { after: { theme: 'village', variant: 0 } });
    const after = tileElevation(x, 1024, 1024, 'village', 42, 0, { before: { theme: 'coast', variant: 0 } });
    assert(Math.abs(before - after) < 1e-8, 'neighboring background tiles share the boundary height');
}

const day = '2026-12-11';
const daily = createSim({ mode: 'daily', dailyKey: day });
daily.step(1 / 60, controls());
const current = daily.result();
const legacy = { ...current, id: 'old', courseEdition: COURSE_EDITION - 1 };
const before = recordDailyRun(freshSave(), legacy);
const after = recordDailyRun(before, current);
assert.equal(dailyBest(after, day, false, COURSE_EDITION - 1)?.runId, legacy.id);
assert.equal(dailyBest(after, day, false, COURSE_EDITION)?.runId, current.id);
console.log(JSON.stringify({ modes: 3, assets: newModels.length, placed: placed.size, status: 'passed' }));
