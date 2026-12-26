import assert from 'node:assert/strict';
import { THEMES } from '../../app/airrun/data';
import { transformBox } from '../../app/airrun/collision';
import { AIRSPACE } from '../../app/airrun/graphics';
import { catalog, createSim } from './fixtures';

// Same pilot and seed in every region. Include the final encounter in full,
// as the stream may already have filled part of the next kilometre.
const seed = 713;
let total = 0, adjacent = 0;
for (const { id } of THEMES) {
    const sim = createSim({ seed, practice: { theme: id, variant: 0, night: false, weather: 'clear', plane: 'skyhawk', level: 1 } });
    sim.generate(9000);
    const reach = AIRSPACE.halfWidth + sim.plane.span / 2;
    const line: string[] = [];
    const plots = sim.encounters.flatMap(e => e.placements).sort((a,b) => a.z - b.z);
    for (const p of plots) {
        const meta = catalog.get(p.model)!;
        const b = meta.motionBounds ?? meta.bounds;
        const scale = { x: p.sx, y: p.sy, z: p.sz };
        const box = transformBox(b.min.map((n,i) => (n + b.max[i]) / 2), b.size, p, scale, p.yaw);
        if (p.move) {
            box.min[p.move.axis] -= p.move.amplitude;
            box.max[p.move.axis] += p.move.amplitude;
        }
        if (box.min.x > reach || box.max.x < -reach || box.min.y > AIRSPACE.ceiling + 3 || box.max.y < 2) continue;
        if (p.role === 'rail') continue;
        assert(p.collision, `${id} / ${p.model} has a reachable non-solid surface`);
        if (p.role === 'foundation') continue;
        const [w,h,d] = meta.bounds.size;
        assert(Math.max(w*p.sx,h*p.sy,d*p.sz) >= 7, `${id} / ${p.model} too small to read`);
        line.push(p.model);
    }
    const pairs = line.filter((v,i) => i > 0 && line[i-1] === v).length;
    assert(line.length >= 200 && new Set(line).size >= 15, id + ' needs sufficient scenery and variety');
    assert(pairs / line.length < .07, id + ' repeats too many neighbouring silhouettes');
    adjacent += pairs;
    total += line.length;
}
console.log({ seed, regions: THEMES.length, total, adjacent });
