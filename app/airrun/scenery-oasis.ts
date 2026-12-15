import { kiln, mosaic, turquoise, urns, windcatcher } from './voxel-canyon';
import * as T from 'three';
import { type Joinery, cedar, copper, cream, honey, jade, sides, steel } from './scenery-joinery';

// Palm trunk centres, height of the last wooden ring, reach and phyllotaxis
// offset. Each hand-measured crown grows from the existing trunk, including
// on the lower-resolution palms where the leaflets used to float in space.
const groves: Record<string, number[][]> = {
    desert_oasis: [
        [7.34, 10.37, 4.01, 3.53, 0.9],
        [-7.63, 9.7, 2.98, 3.01, 0.39],
        [-5.62, 8.45, -4.99, 2.792, 0.71],
    ],
    oasis_palm_courtyard: [
        [-3.67, 5.1, -3.42, 1.99, 0.151],
        [4.14, 5.32, 2.58, 2.229, 0.816],
        [4.34, 4.7, -2.88, 1.925, 0.29],
        [-3.7, 4.42, 2.63, 1.885, 0.733],
    ],
    oasis_windpowered_noria: [[-3.489, 3.89, 2.09, 1.742, 0.57]],
};

// Preserve the wind controller, its low grasses and the dense centre
// foliage. Fold the disconnected outer leaf cubes in towards each trunk.
export function shapePalms(root: T.Group, id: string) {
    const coords = groves[id];
    if (!coords) return;
    const point = new T.Vector3(),
        inverse = new T.Matrix4();
    root.traverse((mesh) => {
        if (!(mesh instanceof T.Mesh) || !mesh.name.startsWith('E12_foliage_wind_static_shell')) return;
        const g = mesh.geometry as T.BufferGeometry;
        const { position } = g.attributes;
        const points = new Float32Array(position.count * 3);
        inverse.copy(mesh.matrixWorld).invert();
        for (let i = 0; i < position.count; i++) {
            point.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
            if (point.y > 2.16) {
                let island = coords[0],
                    nearest = Infinity;
                for (const cluster of coords) {
                    const d = (cluster[0] - point.x) ** 2 + (cluster[2] - point.z) ** 2;
                    if (d < nearest) {
                        island = cluster;
                        nearest = d;
                    }
                }
                const [x, y, z, r] = island;
                if (point.y > y - r * 0.613 && nearest < r * r * 1.91)
                    point.set(x + (point.x - x) * 0.364, y + (point.y - y) * 0.311, z + (point.z - z) * 0.364);
            }
            point.applyMatrix4(inverse).toArray(points, i * 3);
        }
        g.setAttribute('position', new T.BufferAttribute(points, 3));
        g.computeBoundingBox();
        g.computeBoundingSphere();
    });
}

function palm(j: Joinery, x: number, y: number, z: number, r: number, phase: number) {
    const wood = r * 0.091;
    j.drum(x, y - r * 0.42, z, wood, r * 0.52, cedar, 0.754, 7);
    for (let i = 1; i <= (j.fine ? 6 : 3); i++)
        j.drum(x, y - i * 0.247 * r, z, wood * 1.022, r * 0.057, i % 2 ? 0xb37138 : 0x985e36, 0.934, 6);
    j.joint('E12_foliage_wind_static_shell');
    const branches = j.fine ? 11 : 8;
    for (let k = 0; k < branches; k++) {
        const a = (2 * Math.PI * k) / branches + phase,
            dx = Math.cos(a),
            dz = Math.sin(a);
        const radius = r * (0.887 + 0.148 * Math.sin(k * 13.14 + phase)),
            tilt = k % 3 === 0 ? 0.263 : 0.113;
        const X = x + dx * radius * 0.52,
            Y = y + tilt * r,
            Z = z + dz * radius * 0.52;
        const tip = y + r * (tilt - 0.402);
        const ink = [0x598c3d, 0x437739, 0x689e44, 0x4d7830][k % 4];
        j.strut(x, y - r * 0.022, z, X, Y, Z, 0.188 * r, ink, 0.066 * r);
        j.strut(X, Y, Z, x + dx * radius, tip, z + dz * radius, 0.183 * r, k % 2 ? 0x76aa47 : 0x9bb44a, 0.058 * r);
        if (j.fine)
            for (const side of sides) {
                j.strut(
                    X,
                    Y,
                    Z,
                    X + (0.17 * dx + side * 0.131 * dz) * radius,
                    Y - r * 0.132,
                    Z + (0.17 * dz - side * 0.131 * dx) * radius,
                    0.094 * r,
                    ink,
                    0.045 * r
                );
            }
    }
    j.joint();
    if (j.fine)
        for (let k = 0; k < 4; k++) {
            const a = k * 2.4;
            j.drum(
                x + 0.098 * r * Math.sin(a),
                y - 0.157 * r,
                z + 0.093 * r * Math.cos(a),
                r * 0.077,
                r * 0.17,
                k % 2 ? copper : 0xd99a49,
                0.832,
                6
            );
        }
}

function noria(j: Joinery) {
    // The original shaft turns about X. Both bands and all the bucket
    // straps ride the same joint, including on the coarser LOD.
    j.joint('noria_bucket_wheel');
    for (const side of sides) {
        const x = -1 + side * (j.fine ? 0.229 : 0.212);
        for (let i = 0; i < 16; i++) {
            const a = (i * Math.PI) / 8,
                b = a + Math.PI / 8;
            const y = 2.5 + Math.cos(a) * 2.005,
                z = Math.sin(a) * 2.005;
            const v = 2.5 + Math.cos(b) * 2.005,
                w = Math.sin(b) * 2.005;
            j.strut(x, y, z, x, v, w, 0.116, cedar);
            j.strut(x + side * 0.036, y, z, x + side * 0.036, v, w, 0.047, copper);
            if (i % 2 === 0) {
                j.strut(x, 2.5, 0, x, y, z, 0.088, 0xb26a35);
                j.strut(x, y, z, x + side * 0.116, y, z, 0.118, honey);
            }
        }
    }
    j.strut(-1.382, 2.501, 0.002, -0.613, 2.501, 0.002, 0.521, copper);
    j.joint();
    for (const side of sides) {
        const x = -1 + side * 0.524;
        j.box(x, 0.299, 0, 0.297, 0.312, 1.618, steel);
        j.box(x, 2.48, 0, 0.204, 0.334, 0.363, steel);
        j.strut(x, 0.392, -0.652, x, 2.54, 0, 0.148, cedar);
        j.strut(x, 0.392, 0.652, x, 2.54, 0, 0.148, cedar);
        j.strut(-1 + side * 0.236, 2.5, 0, x + side * 0.179, 2.5, 0, 0.161, honey);
        // Turquoise tilework and matching bands on both sides of the flume.
        j.box(1.044, 4.383, 1.077 + 0.17 * side, 4.984, 0.088, 0.098, cedar);
        j.box(1.044, 4.449, 1.077 + 0.17 * side, 5.008, 0.075, 0.102, turquoise);
        j.box(3.077, 3.691, 2.568 + side * 1.666, 3.864, 0.32, 0.19, kiln);
        j.box(3.079, 3.843, 2.568 + side * 1.666, 3.941, 0.08, 0.226, turquoise);
        for (let i = 0; i < 10; i++) j.box(1.319 + i * 0.39, 3.691, 2.568 + side * 1.769, 0.183, 0.173, 0.082, i % 2 ? cream : honey);
    }
    j.box(1.055, 4.434, 1.072, 4.929, 0.076, 0.291, 0x5cd0d2);
    for (let i = 0; i < 12; i++) {
        const x = 4.317 - i * 0.778,
            z = -0.641 + 0.322 * Math.sin(i * 1.582);
        j.motion('glint', i * 1.519, 2.133, 0.881, () => {
            j.box(x, 0.274, z, 0.368 + (i % 3) * 0.071, 0.106, 0.109, 0x79cec8);
            j.box(x - 0.266, 0.274, z + 0.177, 0.137, 0.079, 0.08, 0xb7e9d9);
        });
    }
    j.box(3.36, 3.994, 1.08, 0.592, 0.929, 0.596, kiln);
    j.box(1.443, 3.932, 1.082, 0.222, 0.816, 0.303, cedar);
    j.carve(urns, 3.851, 3.512, 2.143, 0.112);
    j.carve(windcatcher, 1.844, 3.476, 3.29, 0.121);
    j.carve(mosaic, 3.073, 2.458, 0.911, 0.063);
    for (let i = 0; i < 7; i++) {
        const x = 1.388 + i * 0.522;
        j.box(x, 2.984, 0.842, 0.496, 0.196, 0.69, i % 2 ? turquoise : cream);
        j.box(x, 2.802, 0.567, 0.46, 0.289, 0.143, i % 2 ? jade : 0xf5c879);
    }
}

export function grove(j: Joinery) {
    const coords = groves[j.meta.id];
    if (!coords) return false;
    for (const [x, y, z, r, phase] of coords) palm(j, x, y, z, r, phase);
    if (j.meta.id === 'oasis_windpowered_noria') noria(j);
    else if (j.meta.id === 'desert_oasis') {
        // Shaded jetty on the sandy rim and a little reed bed.
        const x = -0.716,
            z = 6.546;
        j.box(x, 0.881, z, 3.15, 0.187, 3.816, cedar);
        for (let i = 0; i < 9; i++) j.box(x, 0.988, z + (i - 4) * 0.414, 3.189, 0.074, 0.39, i % 3 ? 0xbf7642 : 0xb16a39);
        for (const s of sides) {
            for (const d of sides) {
                const X = x + s * 1.338,
                    Z = z + d * 1.466;
                j.drum(X, 0.219, Z, 0.111, 2.928, cedar, 0.843, 6);
                j.drum(X, 2.921, Z, 0.166, 0.173, honey, 0.812, 6);
            }
            j.box(x + s * 1.338, 3.022, z, 0.149, 0.141, 3.653, steel);
        }
        for (let i = -3; i <= 3; i++) j.box(x + i * 0.487, 3.173, z, 0.489, 0.196, 3.712, i % 2 ? jade : cream);
        for (const s of sides) j.box(x, 3.061, z + s * 1.61, 3.481, 0.15, 0.14, cedar);
        for (let k = 0; k < 11; k++) {
            const X = 3.16 + k * 0.094,
                Z = 5.067 + 0.431 * Math.sin(k * 0.83);
            j.drum(
                X,
                0.427,
                Z,
                0.058,
                0.77 + 0.727 * Math.sin(0.49 * k) ** 2,
                k % 2 ? 0x436e3c : 0x729b40,
                0.213,
                5,
                0.264 * Math.cos(k),
                0.158
            );
        }
    } else if (j.meta.id === 'oasis_palm_courtyard') {
        for (const s of sides) {
            j.box(0, 0.655, s * 2.384, 6.714, 0.135, 0.224, copper);
            j.box(0, 0.745, s * 2.387, 6.72, 0.084, 0.202, jade);
            for (const d of sides) j.post(d * 2.985, 0.7, s * 2.392, 1.416, cedar);
        }
    }
    return true;
}
