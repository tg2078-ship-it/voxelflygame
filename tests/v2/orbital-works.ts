import assert from 'node:assert/strict';
import * as T from 'three';
import { Blocks } from '../../app/airrun/voxel-batch';
import { Skyway } from '../../app/airrun/ascent';
import { orbitalSite, oreFace } from '../../app/airrun/orbital-works';
import { wallX } from '../../app/airrun/sky-districts';
import { packetShip, orbitalTug } from '../../app/airrun/sky-harbour';

const b = new Blocks(900);
const matrix = new T.Matrix4();
const size = new T.Vector3();
const bounds = new T.Box3();
const unit = new T.Box3(new T.Vector3(-0.5, -0.5, -0.5), new T.Vector3(0.5, 0.5, 0.5));
const kinds = new Set<string>();
let faces = 0,
    parts = 0;
for (let seed = 0; seed < 32; seed++) {
    for (const district of new Skyway(seed).districts) {
        if (!district.orbit) continue;
        kinds.add(district.kind);
        b.mesh.count = 0;
        orbitalSite(b, district, seed % 2 === 0);
        for (let i = 0; i < b.mesh.count; i++) {
            b.mesh.getMatrixAt(i, matrix);
            bounds.copy(unit).applyMatrix4(matrix);
            assert(
                bounds
                    .getSize(size)
                    .toArray()
                    .every((f) => f > 0)
            );
            assert(
                bounds.max.x < -29 || bounds.min.x > 29 || bounds.min.y > 53 || bounds.max.y < 0,
                'station detail on route ' + district.kind
            );
        }
        const w = district.walls[0];
        for (const t of [0, 1.73, 7.8]) {
            const x = wallX(w, t);
            b.mesh.count = 0;
            oreFace(b, district, w, x, 0, t);
            assert(b.mesh.count > 60);
            for (let i = 0; i < b.mesh.count; i++) {
                b.mesh.getMatrixAt(i, matrix);
                bounds.copy(unit).applyMatrix4(matrix);
                assert(bounds.min.x >= x - w.w * 0.5 - 0.001 && bounds.max.x <= x + w.w * 0.5 + 0.001);
                assert(bounds.min.y >= w.y - w.h * 0.5 - 0.001 && bounds.max.y <= w.y + w.h * 0.5 + 0.001);
                assert(bounds.min.z >= -w.d * 0.5 - 0.001 && bounds.max.z <= w.d * 0.5 + 0.001);
                parts++;
            }
            faces++;
        }
    }
}
assert.equal(kinds.size, 9);
for (const vessel of [packetShip, orbitalTug]) {
    b.mesh.count = 0;
    vessel(b, 83, 50, 8, 0);
    const rest = b.mesh.instanceMatrix.array.slice();
    b.mesh.count = 0;
    vessel(b, 83, 50, 8, 0.367);
    assert(b.mesh.instanceMatrix.array.some((v, i) => v !== rest[i]));
}
b.dispose();
console.log('Orbital set clearance and moving asteroid bounds', { kinds: kinds.size, faces, parts });
