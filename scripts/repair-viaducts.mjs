// The deck and the lower masonry were exported at different elevations.
// Fit the original arches up to the underside of each slab without changing
// X/Z clearance, the deck, atlas colours, UVs, hierarchy or triangle IDs.
import fs from 'node:fs';
import { gzipSync, gunzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
import assert from 'node:assert/strict';
const require = createRequire(import.meta.url);
const { MeshoptDecoder, MeshoptEncoder } = createRequire(require.resolve('@types/three/package.json'))('meshoptimizer');
await Promise.all([MeshoptDecoder.ready, MeshoptEncoder.ready]);

const path = 'public/models/catalog.json',
    version = 'springing-1';
let text = fs.readFileSync(path, 'utf8');
const updates = new Map();
function fit(threshold, scale, count, read, write) {
    let crown = 0,
        slab = Infinity;
    for (let i = 0; i < count; i++) {
        const y = read(i) * scale;
        if (y < threshold) crown = Math.max(crown, y);
        else slab = Math.min(slab, y);
    }
    // Fail closed if a different asset has already been installed.
    assert(slab - crown > 0.42 && slab - crown < 1.36);
    const factor = (slab + 0.093) / crown;
    for (let i = 0; i < count; i++) {
        const p = read(i);
        if (p * scale < threshold) write(i, p * factor, factor);
    }
    return { crown, slab };
}
function pad(bytes, fill = 0) {
    const padded = Buffer.alloc(Math.ceil(bytes.byteLength / 4) * 4, fill);
    bytes.copy(padded);
    return padded;
}
function repair(model, level, file, threshold) {
    const src = gunzipSync(fs.readFileSync(file)),
        length = src.readUInt32LE(12);
    const doc = JSON.parse(src.toString('utf8', 20, 20 + length)),
        binary = src.subarray(28 + length);
    const node = doc.nodes.find((n) => n.mesh === 0),
        attrs = doc.meshes[0].primitives[0].attributes;
    assert(node.translation[1] === 0 && !node.rotation && doc.meshes.length === 1);
    assert(
        attrs.POSITION === 0 &&
            attrs.NORMAL === 1 &&
            doc.accessors[0].componentType === 5123 &&
            doc.accessors[1].componentType === 5122
    );
    const blocks = doc.bufferViews.map((view) => {
        const e = view.extensions.KHR_meshopt_compression;
        return { e, bytes: binary.subarray(e.byteOffset, e.byteOffset + e.byteLength) };
    });
    for (const i of [0, 1]) {
        const block = blocks[i],
            { e } = block;
        assert(e.mode === 'ATTRIBUTES' && !e.filter && doc.accessors[i].bufferView === i && !doc.accessors[i].byteOffset);
        block.data = Buffer.alloc(e.byteStride * e.count);
        MeshoptDecoder.decodeGltfBuffer(block.data, e.count, e.byteStride, block.bytes, e.mode);
    }
    const [pos, norm] = blocks;
    const at = (i) => i * pos.e.byteStride + 2;
    const bounds = fit(
        threshold,
        node.scale[1],
        pos.e.count,
        (i) => pos.data.readUInt16LE(at(i)) / 65535,
        (i, y, factor) => {
            pos.data.writeUInt16LE(Math.round(y * 65535), at(i));
            const p = norm.e.byteStride * i;
            const v = [0, 2, 4].map((k) => norm.data.readInt16LE(p + k));
            v[1] /= factor;
            const length = Math.hypot(...v) || 1;
            for (let j = 0; j < 3; j++) norm.data.writeInt16LE(Math.round((v[j] * 32767) / length), p + j * 2);
        }
    );
    let offset = 0;
    const chunks = blocks.map(({ bytes, data, e }) => {
        if (data) bytes = Buffer.from(MeshoptEncoder.encodeGltfBuffer(data, e.count, e.byteStride, e.mode));
        e.byteOffset = offset;
        e.byteLength = bytes.length;
        const next = pad(bytes);
        offset += next.length;
        return next;
    });
    const last = blocks.at(-1).e;
    doc.buffers[0].byteLength = last.byteOffset + last.byteLength;
    const json = pad(Buffer.from(JSON.stringify(doc)), 32);
    const result = Buffer.concat([src.subarray(0, 20), json, src.subarray(20 + length, 28 + length), ...chunks]);
    result.writeUInt32LE(result.length, 8);
    result.writeUInt32LE(json.length, 12);
    result.writeUInt32LE(offset, 20 + json.length);
    const packed = gzipSync(result, { level: 9 });
    updates.set(file, packed);
    model.geometry[level].bytes = packed.length;
    model.geometry[level].addedPositionErrorM = Math.max(...node.scale) / 131070;
    console.log(model.id, level, 'joined gap', (bounds.slab - bounds.crown).toFixed(3));
}
function collider(file, threshold) {
    const proxy = JSON.parse(gunzipSync(fs.readFileSync(file)));
    assert(proxy.meshes.length === 1);
    const { indices, positions, bvh, node } = proxy.meshes[0];
    const anchor = proxy.rig.nodes.find((n) => n.name === node);
    assert(anchor.p[1] === 0);
    fit(
        threshold,
        anchor.s[1],
        positions.length / 3,
        (i) => positions[i * 3 + 1],
        (i, y) => (positions[i * 3 + 1] = y)
    );
    function refit(index) {
        const record = bvh.nodes[index];
        const values = record.indices
            ? record.indices.flatMap((i) => [0, 1, 2].map((d) => positions[indices[3 * i + d] * 3 + 1]))
            : [...refit(record.left), ...refit(record.right)];
        return [(record.min[1] = Math.min(...values)), (record.max[1] = Math.max(...values))];
    }
    const [lo, hi] = refit(bvh.root);
    assert(lo === 0 && Math.abs(hi - 1) < 0.0002);
    updates.set(file, gzipSync(JSON.stringify(proxy), { level: 9 }));
}
for (const [id, threshold] of [
    ['ancient_stone_aqueduct', 4.96],
    ['mountain_rail_viaduct', 6.193],
]) {
    const start = text.indexOf('{"id":"' + id + '",');
    const end = text.indexOf('},{"id":', start) + 1;
    assert(start > 0 && end > start);
    const model = JSON.parse(text.slice(start, end));
    if (model.repairRevision === version) continue;
    for (const [level, file] of Object.entries(model.exports)) repair(model, level, 'public' + file, threshold);
    collider('public' + model.proxy, threshold);
    model.repairRevision = version;
    text = text.slice(0, start) + JSON.stringify(model) + text.slice(end);
}
if (updates.size) updates.set(path, text);
for (const [file, data] of updates) fs.writeFileSync(file, data);
