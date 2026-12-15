// Rebuild from the supplied GLB meshes. No runtime ray casts, no source edits.
// npm run forge:models (the outputs are committed, not rebuilt on every deploy)
import fs from 'node:fs';
import pools from '../app/airrun/water-surfaces.json' with { type: 'json' };
import { gunzipSync, gzipSync } from 'node:zlib';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { MeshoptSimplifier } from 'three/addons/libs/meshopt_simplifier.module.js';

globalThis.self ??= globalThis;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(() => ({ name: 'SURFACE_PASS', loadTexture: () => Promise.resolve(new T.Texture()) }));
await MeshoptSimplifier.ready;
const source = ['catalog', 'traffic-catalog', 'diorama-catalog'].flatMap(
    (id) => JSON.parse(fs.readFileSync('public/models/' + id + '.json', 'utf8')).assets
);
const round = (v) => +v.toFixed(5);
const N = 76,
    N2 = N * N;
const up = new T.Vector3(0, 1, 0);
const views = [
    [0, 2, 1, 1],
    [0, 2, 1, -1],
    [2, 0, 1, 1],
    [2, 0, 1, -1],
    [1, 0, 2, 1],
];

// A depth and joint buffer for each elevation and the roof. Keep only broad
// patches on one rigid part. The patch cannot straddle a door or hinge.
class Elevation {
    height = new Float32Array(N2).fill(-Infinity);
    owner = new Int32Array(N2).fill(-1);
    topJoint = new Int32Array(N2).fill(-1);
    constructor([axis, u, v, sign], min, max) {
        Object.assign(this, { axis, u, v, sign, min, max });
        this.du = (max[u] - min[u]) / (N - 1);
        this.dv = (max[v] - min[v]) / (N - 1);
    }
    face(p, a, b, c, owner, normal) {
        const { axis, u, v, du, dv, min, sign } = this;
        const x = (p[a + u] - min[u]) / du,
            y = (p[a + v] - min[v]) / dv;
        const ux = (p[b + u] - p[a + u]) / du,
            uy = (p[b + v] - p[a + v]) / dv;
        const vx = (p[c + u] - p[a + u]) / du,
            vy = (p[c + v] - p[a + v]) / dv;
        const det = ux * vy - uy * vx;
        if (Math.abs(det) < 1e-7) return;
        const x0 = Math.max(0, Math.ceil(x + Math.min(0, ux, vx))),
            x1 = Math.min(N - 1, Math.floor(x + Math.max(0, ux, vx)));
        const y0 = Math.max(0, Math.ceil(y + Math.min(0, uy, vy))),
            y1 = Math.min(N - 1, Math.floor(y + Math.max(0, uy, vy)));
        const face = normal * sign > 0.991 ? owner : -1;
        for (let row = y0; row <= y1; row++)
            for (let col = x0; col <= x1; col++) {
                const s = ((col - x) * vy - (row - y) * vx) / det,
                    t = ((row - y) * ux - (col - x) * uy) / det;
                if (s < -0.0001 || t < -0.0001 || s + t > 1.0001) continue;
                const h = sign * (p[a + axis] + s * (p[b + axis] - p[a + axis]) + t * (p[c + axis] - p[a + axis])),
                    i = row * N + col;
                if (h > this.height[i]) {
                    this.height[i] = h;
                    this.owner[i] = face;
                    this.topJoint[i] = normal * sign > 0.5 ? owner : -1;
                }
            }
    }
    // Many ridgelines, ledges and island crowns are gently sloping and will
    // never yield a rectangular planar seat. Locate the largest bearing areas
    // on the upper envelope, requiring the entire footprint to share a joint.
    crests(bounds, existing, natural) {
        const { height, du, dv, min, topJoint, axis } = this;
        const roof = axis === 1;
        const [sx, sy, sz] = bounds,
            small = Math.min(sx, sz);
        const limit = Math.min(natural ? 5.5 : 4.5, (roof ? small : sy) * 0.53);
        const tolerance = Math.min(0.29, Math.max(0.055, limit * 0.095));
        const picks = [];
        for (let j = 1; j < N - 1; j += 2)
            for (let i = 1; i < N - 1; i += 2) {
                const k = j * N + i,
                    joint = topJoint[k];
                const level = roof ? (height[k] - min[1]) / sy : j / (N - 1);
                if (joint < 0 || level < (natural ? 0.14 : 0.43)) continue;
                const p = [0, 0, 0];
                p[axis] = height[k] * this.sign;
                p[this.u] = min[this.u] + i * du;
                p[this.v] = min[this.v] + j * dv;
                const limitU = Math.min(i, N - 1 - i, Math.ceil(limit / du / 2));
                const limitV = Math.min(j, N - 1 - j, Math.ceil(limit / dv / 2));
                let a = limitU,
                    radius = 0;
                for (let dy = 0; dy <= limitV && a >= 0; dy++) {
                    let dx = 0;
                    for (; dx <= a; dx++) {
                        const f = dy * N;
                        if (!ok(k + f + dx) || !ok(k + f - dx) || !ok(k - f + dx) || !ok(k - f - dx)) break;
                    }
                    a = dx - 1;
                    if (a < 0) break;
                    radius = Math.max(radius, Math.min((a + 0.16) * du, (dy + 0.16) * dv * (roof ? 1 : 2.4)));
                }
                function ok(z) {
                    return topJoint[z] === joint && Math.abs(height[z] - height[k]) < tolerance;
                }
                const w = Math.min(limit, 2 * radius);
                if (w < Math.min(0.16, small * 0.035)) continue;
                const weight = w * (0.46 + level ** 2) * (1 + 0.1 * Math.cos(i * 17 + j * 13));
                picks.push({ weight, p, w, joint });
            }
        picks.sort((a, b) => b.weight - a.weight);
        const accepted = [];
        for (const { p, w, joint } of picks) {
            if ([...existing, ...accepted].some((seat) => Math.hypot(...p.map((v, i) => v - seat[i + 2])) < (seat[5] + w) * 0.65))
                continue;
            accepted.push([joint, (axis + 1) * this.sign, ...p.map(round), round(w), round(w * (roof ? 0.8 : 0.43))]);
            if (accepted.length >= (natural ? (roof ? 9 : 3) : 2)) break;
        }
        return accepted;
    }
    // Natural ledges are sloped. Require a rooted centre and measure the
    // available shelf beneath it, not just the size of a single level voxel.
    summits(size) {
        const { du, dv, min, height, topJoint } = this;
        const peaks = [];
        const spacing = Math.max(0.8, Math.min(size[0], size[2]) * 0.183);
        for (let j = 2; j < N - 2; j++)
            for (let i = 2; i < N - 2; i++) {
                const k = i + j * N,
                    y = height[k],
                    h = (y - min[1]) / size[1];
                if (h < 0.21 || topJoint[k] < 0) continue;
                const x = min[0] + du * i,
                    z = min[2] + dv * j;
                const high = Math.max(height[k + 1], height[k - 1], height[k + N], height[k - N]);
                if (high > y + Math.min(0.6, size[1] * 0.05)) continue;
                let span = 0;
                for (let r = 0.19; r < Math.min(3, spacing); r += 0.17) {
                    let fits = true;
                    for (let a = 0; a < 8; a++) {
                        const u = i + Math.round((r * Math.cos(a * 0.785398)) / du),
                            v = j + Math.round((r * Math.sin(a * 0.785398)) / dv);
                        if (u < 0 || v < 0 || u >= N || v >= N || Math.abs(height[u + v * N] - y) > Math.min(r * 1.55 + 0.58, 3.16)) {
                            fits = false;
                            break;
                        }
                    }
                    if (!fits) break;
                    span = r;
                }
                if (span < 0.35) continue;
                peaks.push({
                    x,
                    y,
                    z,
                    index: topJoint[k],
                    score: span * (0.13 + Math.pow(h, 1.78)) * (0.89 + 0.1 * Math.cos(i * 3 + j * 17)),
                    w: span * 1.87,
                });
            }
        peaks.sort((a, b) => b.score - a.score);
        const out = [];
        for (const { x, y, z, w, index } of peaks) {
            if (out.some((seat) => Math.hypot(x - seat[2], z - seat[4]) < Math.max(spacing, (seat[5] + w) * 0.539))) continue;
            out.push([index, 2, round(x), round(y), round(z), round(w), round(w * 0.91)]);
            if (out.length === 9) break;
        }
        return out;
    }
    seat() {
        const { axis, u, v, du, dv, sign, min, owner, height } = this;
        const roof = axis === 1,
            limit = roof ? 3.1 : 5.6;
        const maxU = Math.max(1, Math.ceil(limit / du / 2)),
            maxV = Math.max(1, Math.ceil(limit / dv / 2));
        let best = 0,
            cell;
        for (let j = 2; j < N - 2; j++)
            for (let i = 2; i < N - 2; i++) {
                const k = j * N + i;
                if (owner[k] < 0 || (!roof && j < N * 0.18)) continue;
                const near = (o) => owner[k + o] === owner[k] && Math.abs(height[k + o] - height[k]) < 0.023;
                if (!near(1) || !near(-1) || !near(N) || !near(-N)) continue;
                let a = 1,
                    b = 0;
                while (a < maxU && a < i && i + a < N - 1 && near(a + 1) && near(-a - 1)) a++;
                for (let r = 1; r <= maxV && r <= j && j + r < N; r++) {
                    let extent = 0;
                    for (; extent <= a; extent++)
                        if (!near(r * N + extent) || !near(r * N - extent) || !near(-r * N + extent) || !near(-r * N - extent)) break;
                    a = extent - 1;
                    if (a < 1) break;
                    const width = Math.min(limit, a * du * 1.82, r * dv * (roof ? 2.2 : 4.0));
                    const weight = 1 - Math.abs((roof ? 0.5 : 0.59) - j / N) * 0.58 - Math.abs(i / N - 0.5) * 0.28;
                    if (width * weight > best) {
                        const p = [0, 0, 0];
                        p[axis] = sign * height[k];
                        p[u] = min[u] + i * du;
                        p[v] = min[v] + j * dv;
                        best = width * weight;
                        b = r;
                        cell = [
                            owner[k],
                            sign * (axis + 1),
                            ...p.map(round),
                            round(width),
                            round(Math.min(width * (roof ? 0.8 : 0.44), b * dv * 1.82)),
                        ];
                    }
                }
            }
        return best > 0.035 ? cell : undefined;
    }
}

function jointPath(root, node) {
    const indices = [];
    while (node && node !== root) {
        indices.unshift(node.parent.children.indexOf(node));
        node = node.parent;
    }
    return indices.join('.');
}
function readMeshes(scene, asset, primary) {
    scene.updateMatrixWorld(true);
    const meshes = [];
    const jointIndex = new Map(),
        paths = [];
    function joint(node) {
        if (!jointIndex.has(node)) {
            jointIndex.set(node, paths.length);
            paths.push(jointPath(scene, node));
        }
        return jointIndex.get(node);
    }
    const box = new T.Box3(),
        point = new T.Vector3();
    let count = 0,
        faces = 0;
    scene.traverse((mesh) => {
        if (!mesh.isMesh) return;
        if (mesh.isSkinnedMesh) mesh.skeleton.update();
        const { position, color, skinIndex, skinWeight, uv } = mesh.geometry.attributes;
        const atlas = mesh.material.name === 'E12_SHARED_SURFACE' && uv && color;
        const p = new Float32Array(position.count * 3);
        const c = primary ? new Float32Array(p.length) : null;
        const owners = new Int32Array(position.count);
        const eligible = !/glaz|glass|water|rubber/i.test(mesh.material.name) && !mesh.morphTargetInfluences;
        const rigid = eligible ? joint(mesh) : -1;
        for (let i = 0; i < position.count; i++) {
            mesh.getVertexPosition(i, point).applyMatrix4(mesh.matrixWorld);
            point.toArray(p, 3 * i);
            box.expandByPoint(point);
            owners[i] =
                mesh.isSkinnedMesh && eligible
                    ? skinWeight.getX(i) > 0.998
                        ? joint(mesh.skeleton.bones[skinIndex.getX(i)])
                        : -1
                    : rigid;
            // Foam, open water and glacial pools must still occlude the
            // lower layers, but a ladder or flower box cannot sit on them.
            if (atlas) {
                const slot = Math.floor(uv.getX(i) * 4) + 4 * Math.floor(uv.getY(i) * 4);
                if (slot === 13) owners[i] = -1;
                if (slot === 0 && point.y <= pools[asset.id] && pools[asset.id] > -4) {
                    const r = color.getX(i),
                        g = color.getY(i),
                        b = color.getZ(i);
                    if (r >= 0.28 && b >= r + 0.051 && g >= r + 0.04 && g <= b) owners[i] = -1;
                }
            }
            if (c) {
                const base = mesh.material.color;
                c[3 * i] = base.r * (color?.getX(i) ?? 1);
                c[3 * i + 1] = base.g * (color?.getY(i) ?? 1);
                c[3 * i + 2] = base.b * (color?.getZ(i) ?? 1);
            }
        }
        const idx = mesh.geometry.index?.array ?? Uint32Array.from({ length: position.count }, (_, i) => i);
        meshes.push({ p, c, owners, idx });
        count += position.count;
        faces += idx.length;
    });
    const size = box.getSize(new T.Vector3()).toArray();
    const min = box.min.toArray(),
        max = box.max.toArray();
    const sides = views.map((view) => new Elevation(view, min, max));
    const vertices = primary ? new Float32Array(count * 3) : null,
        colors = primary ? new Float32Array(count * 3) : null,
        indices = primary ? new Uint32Array(faces) : null;
    const normal = new T.Vector3(),
        ab = new T.Vector3(),
        ac = new T.Vector3(),
        a = new T.Vector3(),
        b = new T.Vector3(),
        c = new T.Vector3();
    let start = 0,
        base = 0,
        backup = null,
        area = 0;
    for (const { p, c: rgb, idx, owners } of meshes) {
        if (primary) {
            vertices.set(p, base * 3);
            colors.set(rgb, base * 3);
            for (let i = 0; i < idx.length; i++) indices[start++] = idx[i] + base;
            base += p.length / 3;
        }
        for (let i = 0; i < idx.length; i += 3) {
            const i0 = idx[i],
                i1 = idx[i + 1],
                i2 = idx[i + 2];
            const owner = owners[i0] === owners[i1] && owners[i1] === owners[i2] ? owners[i0] : -1;
            a.fromArray(p, i0 * 3);
            b.fromArray(p, i1 * 3);
            c.fromArray(p, i2 * 3);
            normal.crossVectors(ab.subVectors(b, a), ac.subVectors(c, a));
            const surface = normal.length();
            if (surface < 1e-8) continue;
            normal.multiplyScalar(1 / surface);
            for (const view of sides)
                if (normal.getComponent(view.axis) * view.sign > 0)
                    view.face(p, i0 * 3, i1 * 3, i2 * 3, owner, normal.getComponent(view.axis));
            // Thin or diagonal latticework. The incircle is guaranteed to
            // stay inside its face even when it turns around a moving joint.
            if (owner < 0 || normal.dot(up) < -0.3) continue;
            const lenA = b.distanceTo(c),
                lenB = ac.length(),
                lenC = ab.length(),
                perimeter = lenA + lenB + lenC;
            const radius = surface / perimeter;
            if (radius <= area) continue;
            area = radius;
            const centre = a.clone().multiplyScalar(lenA).addScaledVector(b, lenB).addScaledVector(c, lenC).divideScalar(perimeter);
            const w = Math.min(radius * 1.54, 3);
            backup = [owner, 0, ...centre.toArray().map(round), round(w), round(w * 0.48), ...normal.toArray().map(round)];
        }
    }
    let seats = sides.map((side) => side.seat()).filter(Boolean);
    const natural =
        /rock|mesa|arch$|sea_stacks|cliff|ice_(?:canyon|spire|shelf)|glacier_wall|waterfall|cave|needle|peak|grotto|diorama_(?:basalt|falls|mailice|prism)|basalt|slot_canyon|mountain_peak|ice_cathedral/.test(
            asset.id
        );
    const reef =
        /^(?:sea_stacks|rocky_arch|rocky_ridge|mountain_peak|columnar_basalt_outcrop|glacier_cliff|glacier_wall_segment|weathered_coastal_arch|fern_basalt_grotto|natural_arch|striped_slot_canyon|layered_rocks|mesa_cliff|sandstone_spire|red_mesa_sky_arch|misty_lake_rock_islets|waterfall_cliff|stormworn_sea_cave)$/.test(
            asset.id
        );
    if (Math.max(...size) > 2.8 && !/flock|track$/.test(asset.id)) {
        for (const view of sides) {
            if (view.axis !== 1 && !natural) continue;
            if (reef && view.axis === 1) {
                const peaks = view.summits(size);
                if (peaks.length) {
                    seats = seats.filter((p) => p[1] !== 2);
                    seats.push(...peaks);
                    continue;
                }
            }
            seats.push(...view.crests(size, seats, natural));
        }
    }
    if (!seats.length && backup) seats.push(backup);
    if (!seats.length) throw Error('No rigid attachment for ' + asset.id);
    for (const seat of seats) seat[0] = paths[seat[0]];
    return { seats, vertices, colors, indices, min, size, masks: [sides[0], sides[2], sides[4]].map((view) => view.height) };
}

// Preserve hard colour seams where possible. The generated skyline meshes
// are for small angular sizes only. They never stand in for collision data.
function silhouettes(indices, vertices, low, dims, masks) {
    // Each candidate must preserve negative space as well as the outer box.
    // Compare opaque pixels against the original front, side and top views.
    const high = low.map((x, i) => x + dims[i]);
    let worst = 1;
    for (const [v, mask] of masks.entries()) {
        const plane = new Elevation(views[2 * v], low, high);
        for (let i = 0; i < indices.length; i += 3)
            plane.face(vertices, indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3, 0, 1);
        let union = 0,
            overlap = 0;
        for (let i = 0; i < N2; i++) {
            const a = mask[i] !== -Infinity,
                b = plane.height[i] !== -Infinity;
            if (a || b) union++;
            if (a && b) overlap++;
        }
        worst = Math.min(worst, overlap / Math.max(1, union));
    }
    return worst;
}

function horizon({ vertices: p, colors, indices, size }, masks) {
    if (indices.length < 720) return;
    const budget = Math.min(620, Math.max(108, Math.round(Math.sqrt(indices.length / 3) * 4.7)));
    const candidates = [];
    function attempt(simplified) {
        if (simplified.length >= indices.length * 0.8 || simplified.length > 4608 || simplified.length < 36) return;
        const span = new T.Box3(),
            pt = new T.Vector3(),
            points = new Map();
        for (const index of simplified)
            if (!points.has(index)) {
                span.expandByPoint(pt.fromArray(p, index * 3));
                points.set(index, points.size);
            }
        const dims = span.getSize(pt).toArray();
        if (dims.some((v, i) => !v || v < size[i] * 0.86)) return;
        const overlap = silhouettes(simplified, p, span.min.toArray(), dims, masks);
        if (overlap < 0.77) return;
        // Prefer the detailed solution if it improves the silhouette, but
        // don't pay 800 triangles for a one-pixel change on the horizon.
        candidates.push({ simplified, dims, span, points, score: overlap - 0.000034 * simplified.length });
    }
    if (indices.length < 170000) {
        const [seamed] = MeshoptSimplifier.simplifyWithAttributes(
            indices,
            p,
            3,
            colors,
            3,
            [0.07, 0.07, 0.07],
            null,
            budget * 3,
            0.085,
            ['Permissive', 'Prune']
        );
        attempt(seamed);
    }
    if (!candidates.length || candidates[0].simplified.length > budget * 3.7) {
        for (const count of [budget, budget * 2]) {
            const [cluster] = MeshoptSimplifier.simplifySloppy(indices, p, 3, null, Math.floor(count) * 3, 0.173);
            attempt(cluster);
            if (candidates.length) break;
        }
    }
    if (!candidates.length) return;
    const { simplified, dims, span, points } = candidates.sort((a, b) => b.score - a.score)[0];
    const data = Buffer.alloc(4 + points.size * 9 + 2 * simplified.length);
    data.writeUInt16LE(points.size);
    data.writeUInt16LE(simplified.length, 2);
    const start = 4 + points.size * 6;
    const offset = span.min.toArray();
    for (const [index, id] of points)
        for (let j = 0; j < 3; j++) {
            data.writeUInt16LE(
                Math.round(T.MathUtils.clamp((p[3 * index + j] - offset[j]) / dims[j], 0, 1) * 65535),
                4 + id * 6 + j * 2
            );
            data[start + id * 3 + j] = Math.round(Math.sqrt(T.MathUtils.clamp(colors[3 * index + j], 0, 1)) * 255);
        }
    for (let i = 0; i < simplified.length; i++) data.writeUInt16LE(points.get(simplified[i]), start + points.size * 3 + i * 2);
    return data.toString('base64');
}

const categories = new Map(),
    frames = {};
const summary = {};
const filter = new Set(process.argv.slice(2));
for (const asset of source) {
    if (asset.category === 'aircraft' || (filter.size && !filter.has(asset.category))) continue;
    const { id, category } = asset;
    frames[id] = {};
    const pack = categories.get(category) ?? {};
    categories.set(category, pack);
    const log = (summary[category] ??= { models: 0, seats: 0, farMeshes: 0, farTriangles: 0 });
    log.models++;
    let full;
    for (const lod of [0, 1, 2, 3]) {
        const url = asset.exports['lod' + lod];
        if (!url) continue;
        let bytes = fs.readFileSync('public' + url);
        if (bytes[0] === 31 && bytes[1] === 139) bytes = gunzipSync(bytes);
        const { scene } = await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength), '');
        const shell = readMeshes(scene, asset, lod <= 1);
        // Keep one readable wall and one crest on small silhouettes. Moving
        // parts can use different skeleton layouts in the lower exports.
        if (lod > 1) {
            const byArea = (a, b) => b[5] * b[6] - a[5] * a[6];
            const walls = shell.seats.filter((v) => v[1] !== 2).sort(byArea);
            const roofs = shell.seats.filter((v) => v[1] === 2).sort((a, b) => b[3] + b[5] - a[3] - a[5]);
            shell.seats = [walls[0], roofs[0]].filter(Boolean);
        }
        frames[id][lod] = shell.seats;
        log.seats += shell.seats.length;
        if (lod <= 1) full ??= shell;
        if (lod === 1) {
            // Some supplied lower levels have a much narrower silhouette. In
            // that case retry from the high resolution source itself.
            const far = horizon(shell, full.masks) ?? (shell !== full ? horizon(full, full.masks) : null);
            full = null;
            if (far) {
                pack[id] = far;
                log.farMeshes++;
                log.farTriangles += Buffer.from(far, 'base64').readUInt16LE(2) / 3;
            }
        }
        scene.traverse((mesh) => {
            if (mesh.isMesh) {
                mesh.geometry.dispose();
                mesh.material.dispose();
            }
        });
    }
    if (Object.keys(frames).length % 25 === 0) console.log(id, Object.keys(frames).length);
}
console.log(summary);
if (!filter.size) {
    fs.mkdirSync('public/atelier', { recursive: true });
    for (const [category, pack] of categories)
        if (Object.keys(pack).length)
            fs.writeFileSync('public/atelier/' + category + '.json.gz', gzipSync(JSON.stringify(pack), { level: 9 }));
    const counts = Object.fromEntries(
        [...categories.values()].flatMap((pack) =>
            Object.entries(pack).map(([id, data]) => [id, Buffer.from(data, 'base64').readUInt16LE(2) / 3])
        )
    );
    fs.writeFileSync('app/airrun/skyline-index.json', JSON.stringify(counts, null, 2) + '\n');
    const byId = Object.entries(frames).map(([id, f]) => '  "' + id + '": ' + JSON.stringify(f));
    fs.writeFileSync('app/airrun/workshop-seats.json', '{\n' + byId.join(',\n') + '\n}\n');
}
