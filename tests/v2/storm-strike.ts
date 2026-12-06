import assert from 'node:assert/strict';
import { COURSE_EDITION, hash } from '../../app/airrun/data';
import { LIGHTNING } from '../../app/airrun/tuning';
import { sameFlight, validTrace } from '../../app/airrun/rematch';
import { createSim, controls } from './fixtures';

const frame = 1 / 60;
const boundary = Math.ceil(LIGHTNING.firstPossibleSecond / LIGHTNING.seedWindowSeconds);
const eligible = (seed: number, window: number) => hash(seed + window) < LIGHTNING.chancePerWindow;
let seed = 0;
while (!eligible(seed, boundary - 1) || eligible(seed, boundary)) seed++;
// Start a strike just before the seed window rolls over into an ineligible window.
function storm() {
    const sim = createSim({ seed });
    sim.time = boundary * LIGHTNING.seedWindowSeconds - LIGHTNING.warningSeconds / 2;
    const weather = { ...sim.weather, kind: 'storm' as const, wind: 0 };
    sim.weatherController.get = () => weather;
    sim.step(frame, controls());
    assert.equal(sim.hud(controls()).stormStrike?.seconds, LIGHTNING.warningSeconds);
    return sim;
}

for (const response of ['straight', 'turn', 'shield', 'clear'] as const) {
    const sim = storm(), input = controls(), initial = sim.hp;
    if (response === 'turn') input.x = 1;
    if (response === 'shield') sim.effects.set('shield', 8);
    if (response === 'clear') sim.weatherController.get = () => ({ ...sim.weather, kind: 'clear' });
    for (let i = 0; i < LIGHTNING.warningSeconds / frame - 2; i++) sim.step(frame, input);
    assert.equal(sim.hp, initial, 'The full warning precedes damage');
    assert.equal(sim.hud(input).stormStrike?.evading, response === 'clear' ? undefined : response === 'turn');
    for (let i = 0; i < 6; i++) sim.step(frame, input);
    assert.equal(sim.hud(input).stormStrike, undefined);
    assert.equal(sim.hp, initial - (response === 'straight' ? LIGHTNING.damage : 0));
    assert.equal(sim.metrics.shieldBlocks, response === 'shield' ? 1 : 0);
    assert.equal(sim.lightningDone, response !== 'clear');
}
const flight = createSim();
for (let i = 0; i < 120; i++) flight.step(frame, controls());
flight.fail('착륙', 'Landed', {x:flight.x, y:flight.y, z:flight.z});
const trace = flight.result().trace!;
assert.equal(trace.edition, COURSE_EDITION);
assert(validTrace({ ...trace, edition: 10 }));
assert(!sameFlight(trace, { ...trace, edition: 10 }));
console.log(JSON.stringify({ stormResponses: 4, crossedSeedWindow: true, previousTraceReadable: true }));
