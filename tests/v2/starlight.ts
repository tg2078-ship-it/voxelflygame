import assert from 'node:assert/strict';
import * as T from 'three';
import { Sleigh } from '../../app/airrun/sleigh';
import { VoxelPrint } from '../../app/airrun/voxel-print';
import { createSim } from './fixtures';
import { WinterVillage } from '../../app/airrun/winter-village';
import { ExpressView } from '../../app/airrun/express-view';
import { STREETS, winterBuildings, winterMotion } from '../../app/airrun/winter-square';
import { Blocks } from '../../app/airrun/voxel-batch';

const long = new Blocks(3);
long.box(0, 0, 0, 2, 1, 6, 0xfc495a);
long.box(0, 0, 2, 6, 1, 1, 0x344eef);
long.beam(-2, -3, -1, 2, 4, 1, 0.3, 0x77df87);
long.commit();
const print = new VoxelPrint(320, 180);
const pose = new T.Matrix4();
long.mesh.getMatrixAt(2, pose);
for (const sign of [-1, 1]) {
    const tip = new T.Vector3(0, 0, sign * 0.5).applyMatrix4(pose);
    assert(tip.distanceTo(sign === -1 ? new T.Vector3(-2, -3, -1) : new T.Vector3(2, 4, 1)) < 0.05);
}
long.mesh.count = 2;
const pixels = print.draw([long], 0, 0, 26, 0, 0);
const middle = (90 * 320 + 160) * 4;
assert(pixels[middle] > pixels[middle + 2], 'long foreground face must cover the crossing girder');
assert(pixels[middle + 4 * 50] < pixels[middle + 4 * 50 + 2], 'exposed blue girder');
assert.equal(pixels[3], 0, 'transparent printed border');
long.dispose();

const sleigh = new Sleigh(),
    batches = [sleigh.hull, sleigh.rig],
    card = new VoxelPrint(864, 528);
const swept = [0, 0, 0, 0];
for (let frame = 0; frame < 96; frame++) {
    sleigh.update(0.047, Math.sin(frame * 0.24), frame % 36 < 24 ? 1 : 0, false, frame % 36 >= 24 ? 1 : 0);
    const rgba = card.draw(batches, (frame * Math.PI) / 24, 0.31, 60, 0.69, -1.18);
    let pixels = 0;
    for (let i = 3; i < rgba.length; i += 4)
        if (rgba[i]) {
            pixels++;
            const x = (i >> 2) % 864,
                y = Math.floor(i / (4 * 864));
            swept[0] = Math.max(swept[0], 432 - x);
            swept[1] = Math.max(swept[1], x - 432);
            swept[2] = Math.max(swept[2], 264 - y);
            swept[3] = Math.max(swept[3], y - 264);
        }
    assert(pixels > 25000);
    for (const { mesh } of [...batches, sleigh.dust]) {
        assert(mesh.count <= mesh.instanceMatrix.count);
        assert(mesh.instanceMatrix.array.every(Number.isFinite));
    }
}
assert(swept[0] < 430 && swept[1] < 430 && swept[2] < 261 && swept[3] < 261, 'printing margin ' + swept);
sleigh.update(0.3, 0, 0, true);
const reduced = sleigh.rig.mesh.instanceMatrix.array.slice();
sleigh.update(0.5, 0.6, 1, true);
assert.deepEqual(sleigh.rig.mesh.instanceMatrix.array, reduced);
assert(sleigh.dust.mesh.count <= 2, 'reduced motion leaves the red nose light only');
const pieces = sleigh.rig.mesh.count + sleigh.hull.mesh.count;
sleigh.dispose();
console.log('Starlight card and running gear', { swept, pieces });

const village = new WinterVillage(),
    track = new ExpressView();
const blanks = new Blocks(120);
const signatures = new Set<string>();
for (const kind of [...STREETS, 'workshop'] as const) {
    const site = { x: 55, y: 3, foot: -1, z: -68, side: 1, kind, index: 1, lod: 0 as const };
    blanks.mesh.count = 0;
    winterBuildings(blanks, site);
    signatures.add(Array.from(blanks.mesh.instanceMatrix.array.slice(0, blanks.mesh.count * 16)).join(' '));
    blanks.mesh.count = 0;
    winterMotion(blanks, site, 0);
    const idle = blanks.mesh.instanceMatrix.array.slice();
    blanks.mesh.count = 0;
    winterMotion(blanks, site, 1.27);
    assert(blanks.mesh.count > 0 && blanks.mesh.instanceMatrix.array.some((n, i) => n !== idle[i]), 'moving detail for ' + kind);
}
blanks.dispose();
assert.equal(signatures.size, 7);
let staticPeak = 0,
    actorPeak = 0,
    trainPeak = 0;
for (const seed of [0, 42, 641, 77121]) {
    const sim = createSim({ dispatch: 'winter', seed, mailRoute: 'ice' });
    for (const detail of [false, true]) {
        for (let i = 0; i < 24; i++) {
            sim.z = i * 88 + 5;
            village.draw(sim, i, detail);
            const generation = village.batch.mesh.instanceMatrix.version;
            sim.z += 0.5;
            village.draw(sim, i + 0.2, detail);
            assert.equal(village.batch.mesh.instanceMatrix.version, generation, 'static village was rebuilt');
            assert.equal(village.batch.mesh.position.z, village.residents.mesh.position.z);
            track.draw(sim, i, detail);
            for (const { mesh } of [village.batch, village.residents, track.batch]) {
                assert(mesh.instanceMatrix.array.every(Number.isFinite));
                assert(mesh.count <= mesh.instanceMatrix.count);
            }
            staticPeak = Math.max(staticPeak, village.batch.mesh.count);
            actorPeak = Math.max(actorPeak, village.residents.mesh.count);
            trainPeak = Math.max(trainPeak, track.batch.mesh.count);
        }
    }
}
assert(staticPeak <= 1200 && actorPeak <= 320 && trainPeak <= 640);
for (const b of [village.batch, village.residents, track.batch]) b.dispose();
console.log({ staticPeak, actorPeak, trainPeak });
