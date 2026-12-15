// Four braces in the supplied caravanserai were exported in Z-up space,
// around seven metres below the foundation. Convert only that disconnected
// island in all four native LODs and its triangle collider to the Y-up frame.
import fs from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { MeshoptEncoder, MeshoptDecoder } = createRequire(require.resolve('@types/three/package.json'))('meshoptimizer');
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);

const file = 'public/models/catalog.json';
const original = fs.readFileSync(file, 'utf8');
const model = JSON.parse(original).assets.find((a) => a.id === 'adobe_caravanserai');
if (model.bounds.min[1] > -1) {
    console.log('Caravanserai is already grounded.');
    process.exit(0);
}
const before = JSON.stringify(model);
const updates = new Map();
function aligned(bytes, fill = 0) {
    const padded = Buffer.alloc(Math.ceil(bytes.length / 4) * 4, fill);
    bytes.copy(padded);
    return padded;
}
function transform(y, z, t, s) {
    const height = t[1] + s[1] * y;
    if (height >= -4) return;
    assert(height >= -7.22 && height < -5.75);
    const depth = t[2] + s[2] * z;
    return [(depth - t[1]) / s[1], (-height - t[2]) / s[2]];
}
function fixGlb(file, lod) {
    const raw = gunzipSync(fs.readFileSync(file)),
        length = raw.readUInt32LE(12);
    const doc = JSON.parse(raw.toString('utf8', 20, 20 + length)),
        binary = raw.subarray(28 + length);
    const { translation: t, scale: s } = doc.nodes.find((n) => n.mesh === 0);
    assert(doc.meshes.length === 1 && doc.accessors[0].componentType === 5123);
    const blocks = doc.bufferViews.map((v) => {
        const e = v.extensions.KHR_meshopt_compression;
        return { e, src: binary.subarray(e.byteOffset, e.byteOffset + e.byteLength) };
    });
    const decoded = blocks.slice(0, 2).map(({ e, src }) => {
        const data = Buffer.alloc(e.count * e.byteStride);
        MeshoptDecoder.decodeGltfBuffer(data, e.count, e.byteStride, src, e.mode);
        return data;
    });
    const [positions, normals] = decoded;
    const stride = blocks[1].e.byteStride;
    const float = doc.accessors[1].componentType === 5126;
    let changed = 0,
        minY = 65535;
    for (let i = 0; i < doc.accessors[0].count; i++) {
        const p = i * blocks[0].e.byteStride,
            n = i * stride;
        const pair = transform(positions.readUInt16LE(p + 2) / 65535, positions.readUInt16LE(p + 4) / 65535, t, s);
        if (pair) {
            for (let j = 0; j < 2; j++) positions.writeUInt16LE(Math.round(pair[j] * 65535), p + 2 + j * 2);
            const [nx, ny, nz] = [0, 1, 2].map((j) =>
                float ? normals.readFloatLE(n + j * 4) : normals.readInt16LE(n + j * 2) / 32767
            );
            const v = [nx, (nz * s[1]) / s[2], (-ny * s[2]) / s[1]],
                d = Math.hypot(...v) || 1;
            for (let j = 0; j < 3; j++) {
                if (float) normals.writeFloatLE(v[j] / d, n + j * 4);
                else normals.writeInt16LE(Math.round((v[j] / d) * 32767), n + j * 2);
            }
            changed++;
        }
        minY = Math.min(minY, positions.readUInt16LE(p + 2));
    }
    assert(changed > 0 && minY > 20000);
    doc.accessors[0].min[1] = minY;
    const bounds = model.lodBounds[lod];
    bounds.min[1] = +(t[1] + (s[1] * minY) / 65535).toFixed(6);
    bounds.size[1] = bounds.max[1] - bounds.min[1];
    assert(Math.abs(bounds.min[1]) < 0.45);
    let offset = 0;
    const revised = blocks.map(({ e, src }, i) => {
        const bytes = i < 2 ? Buffer.from(MeshoptEncoder.encodeGltfBuffer(decoded[i], e.count, e.byteStride, e.mode)) : src;
        e.byteOffset = offset;
        e.byteLength = bytes.byteLength;
        offset += aligned(bytes).length;
        return aligned(bytes);
    });
    const last = blocks.at(-1).e;
    doc.buffers[0].byteLength = last.byteOffset + last.byteLength;
    const json = aligned(Buffer.from(JSON.stringify(doc)), 32);
    const out = Buffer.concat([
        Buffer.from(raw.subarray(0, 20)),
        json,
        Buffer.from(raw.subarray(20 + length, 28 + length)),
        ...revised,
    ]);
    out.writeUInt32LE(out.length, 8);
    out.writeUInt32LE(json.length, 12);
    out.writeUInt32LE(offset, 20 + json.length);
    const compressed = gzipSync(out, { level: 9 });
    model.geometry[lod].bytes = compressed.length;
    model.geometry[lod].addedPositionErrorM = Math.max(...s) / 131070;
    console.log(lod, changed, 'brace vertices, floor', bounds.min[1]);
    updates.set(file, compressed);
}
for (const [lod, url] of Object.entries(model.exports)) fixGlb('public' + url, lod);
const proxyPath = 'public' + model.proxy,
    proxy = JSON.parse(gunzipSync(fs.readFileSync(proxyPath)));
const { p: t, s } = proxy.rig.nodes.find((n) => n.name === 'E12_MESH_1');
const { positions, indices, bvh } = proxy.meshes[0];
let changed = 0;
for (let i = 0; i < positions.length; i += 3) {
    const pair = transform(positions[i + 1], positions[i + 2], t, s);
    if (pair) {
        positions[i + 1] = pair[0];
        positions[i + 2] = pair[1];
        changed++;
    }
}
assert(changed > 0);
// Topology and triangle IDs remain stable. Refit both leaf and parent boxes.
function refit(index) {
    const node = bvh.nodes[index];
    const children = node.indices ? [] : [refit(node.left), refit(node.right)];
    for (let d = 0; d < 3; d++) {
        const samples = node.indices
            ? node.indices.flatMap((id) => [0, 1, 2].map((j) => positions[3 * indices[id * 3 + j] + d]))
            : children.flatMap((n) => [n.min[d], n.max[d]]);
        node.min[d] = Math.min(...samples);
        node.max[d] = Math.max(...samples);
        assert(Number.isFinite(node.min[d] + node.max[d]));
    }
    return node;
}
const box = refit(bvh.root);
const low = t[1] + s[1] * box.min[1],
    high = t[1] + s[1] * box.max[1];
assert(Math.abs(low - model.lodBounds.lod0.min[1]) < 0.02);
proxy.staticBounds.c[1] = (low + high) / 2;
proxy.staticBounds.s[1] = high - low;
model.bounds = model.lodBounds.lod0;
model.motionBounds = structuredClone(model.bounds);
model.placement.ground_contact_y_m = model.bounds.min[1];
model.groundOffsetY = -model.bounds.min[1];
model.repairRevision = 'courtyard-braces-1';
console.log(changed, 'collider vertices, floor', low);
updates.set(proxyPath, gzipSync(JSON.stringify(proxy), { level: 9 }));
// Do not reformat unrelated catalog rows, including numeric precision.
const start = original.indexOf('{"id":"adobe_caravanserai",');
const end = original.indexOf('},{"id":', start);
assert(start > 0 && end > start && JSON.stringify(JSON.parse(original.slice(start, end + 1))) === before);
updates.set(file, original.slice(0, start) + JSON.stringify(model) + original.slice(end + 1));
for (const [path, data] of updates) fs.writeFileSync(path, data);
