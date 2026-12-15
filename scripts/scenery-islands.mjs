import * as THREE from 'three';

// Conservative surface voxelisation of the actual posed triangles, including
// skins. Quantisation deliberately ignores seams smaller than two grid units.
// An island is a review candidate, not proof of a defect. Split bridge heads,
// suspended props, distant birds and animation poses may be separate by design.
export function referencedVertices(geometry) {
    const index = geometry.index;
    if (!index) return null;
    const visible = new Uint8Array(geometry.attributes.position.count);
    for (const i of index.array) visible[i] = 1;
    return visible;
}

export function measureIslands(root, span, resolution = 152) {
    const pitch = Math.max(0.023, Math.min(0.195, span / resolution));
    const bounds = new THREE.Box3();
    const vertex = new THREE.Vector3();
    const pieces = [];
    root.traverseVisible((mesh) => {
        if (!mesh.isMesh) return;
        const g = mesh.geometry;
        const visible = referencedVertices(g);
        const p = new Float32Array(g.attributes.position.count * 3);
        for (let i = 0; i < p.length; i += 3) {
            if (visible && !visible[i / 3]) continue;
            mesh.getVertexPosition(i / 3, vertex).applyMatrix4(mesh.matrixWorld);
            bounds.expandByPoint(vertex);
            vertex.toArray(p, i);
        }
        pieces.push([p, g.index?.array, visible]);
    });
    if (!pieces.length) return [];
    const size = bounds.getSize(vertex);
    const [width, height, depth] = size.toArray().map((v) => Math.ceil(v / pitch) + 4);
    const plane = width * height;
    const count = plane * depth;
    if (count > 36_000_000) throw Error('Invalid geometry extent in support scan');
    const cells = new Uint8Array(count);
    const filled = [];
    const offsets = [];
    for (let z = -1; z <= 1; z++)
        for (let y = -1; y <= 1; y++)
            for (let x = -1; x <= 1; x++) {
                if (x || y || z) offsets.push(x + width * y + plane * z);
            }
    function put(x, y, z) {
        const cell = Math.floor(x) + Math.floor(y) * width + Math.floor(z) * plane;
        if (cells[cell] === 0) {
            cells[cell] = 1;
            filled.push(cell);
        }
    }
    for (const [p, index, visible] of pieces) {
        for (let i = 0; i < p.length; i += 3) {
            if (visible && !visible[i / 3]) continue;
            p[i] = 2 + (p[i] - bounds.min.x) / pitch;
            p[i + 1] = 2 + (p[i + 1] - bounds.min.y) / pitch;
            p[i + 2] = 2 + (p[i + 2] - bounds.min.z) / pitch;
            put(p[i], p[i + 1], p[i + 2]);
        }
        const length = index?.length ?? p.length / 3;
        for (let i = 0; i < length; i += 3) {
            const a = 3 * (index ? index[i] : i),
                b = 3 * (index ? index[i + 1] : i + 1),
                c = 3 * (index ? index[i + 2] : i + 2);
            const ax = p[a],
                ay = p[a + 1],
                az = p[a + 2];
            const dx = p[b] - ax,
                dy = p[b + 1] - ay,
                dz = p[b + 2] - az;
            const ex = p[c] - ax,
                ey = p[c + 1] - ay,
                ez = p[c + 2] - az;
            const n = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz), Math.abs(ex), Math.abs(ey), Math.abs(ez)));
            if (n <= 1) continue;
            const m = Math.max(Math.abs(dx - ex), Math.abs(dy - ey), Math.abs(dz - ez));
            for (let j = 1; j <= n; j++) {
                const t = j / n;
                const steps = Math.max(1, Math.ceil(m * t));
                for (let k = 0; k <= steps; k++) {
                    const u = (k / steps) * t,
                        v = t - u;
                    put(ax + u * dx + v * ex, ay + u * dy + v * ey, az + u * dz + v * ez);
                }
            }
        }
    }
    const queue = new Int32Array(filled.length);
    const clusters = [];
    for (const seed of filled) {
        if (cells[seed] !== 1) continue;
        const box = new THREE.Box3();
        let tail = 1;
        queue[0] = seed;
        cells[seed] = 2;
        for (let i = 0; i < tail; i++) {
            const cell = queue[i];
            const z = Math.floor(cell / plane),
                y = Math.floor((cell - plane * z) / width);
            const x = cell - width * y - plane * z;
            box.expandByPoint(
                vertex
                    .set(x - 1.5, y - 1.5, z - 1.5)
                    .multiplyScalar(pitch)
                    .add(bounds.min)
            );
            for (const offset of offsets) {
                const next = cell + offset;
                if (cells[next] === 1) {
                    cells[next] = 2;
                    queue[tail++] = next;
                }
            }
        }
        if (tail > 6) clusters.push({ box, count: tail });
    }
    return clusters.sort((a, b) => b.count - a.count);
}
