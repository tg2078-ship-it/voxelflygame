// The front stairs were supplied as a separate flight, rising AWAY from
// the gate and ending at a sheer drop. Join two flights at a high point
// outside the passage. Keep the artist's stonework, UVs and material, and
// update the native triangle collider using the same operation.
import fs from 'node:fs';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { gzipSync, gunzipSync } from 'node:zlib';
const require = createRequire(import.meta.url);
const { MeshoptEncoder, MeshoptDecoder } = createRequire(require.resolve('@types/three/package.json'))('meshoptimizer');
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready]);

const catalog = 'public/models/catalog.json';
const text = fs.readFileSync(catalog, 'utf8');
const id = 'fortress_wall_gate';
const start = text.indexOf('{"id":"' + id + '",');
const end = text.indexOf('},{"id":', start) + 1;
assert(start > 0 && end > start);
const model = JSON.parse(text.slice(start, end));
if (model.repairRevision === 'moon-bridge-1') {
    console.log('Fortress bridge already installed.');
    process.exit(0);
}
const updates = new Map();

// Coordinates are expressed in the node's quantized space. Rotate the
// front half 180° (two sign changes preserve winding). Stretch the return
// to the edge of the gate but never into the declared Z passage.
function bridge(count, t, s, getPosition, indices) {
    const old = [],
        front = [],
        back = [],
        lookup = new Map();
    let minimum = Infinity,
        maximum = -Infinity;
    for (let i = 0; i < count; i++) {
        const [x, y, z] = getPosition(i).map((v, j) => t[j] + s[j] * v);
        if (z >= -6) continue;
        assert(Math.abs(x) < 4.6 && y < 2.8);
        minimum = Math.min(minimum, z);
        maximum = Math.max(maximum, z);
        lookup.set(i, count + old.length);
        old.push(i);
    }
    assert(minimum < -12 && maximum < -8 && maximum > -9.5);
    const ridge = -8.25,
        foot = -3.54;
    const a = (ridge - minimum) / (maximum - minimum),
        b = (foot - ridge) / (maximum - minimum);
    for (const i of old) {
        const [x, y, z] = getPosition(i);
        front.push([(-2 * t[0]) / s[0] - x, y, (ridge - t[2] - a * (t[2] + s[2] * z - minimum)) / s[2]]);
        back.push([x, y, (ridge - t[2] + b * (t[2] + s[2] * z - minimum)) / s[2]]);
    }
    const added = [];
    for (let i = 0; i < indices.length; i += 3) {
        const triangle = [lookup.get(indices[i]), lookup.get(indices[i + 1]), lookup.get(indices[i + 2])];
        if (triangle.every((v) => v === undefined)) continue;
        assert(triangle.every(Number.isInteger), 'stairs must be a separate surface');
        added.push(...triangle);
    }
    assert(added.length > 0);
    return { old, front, back, added, a, b };
}
function pad(data, fill = 0) {
    const buffer = Buffer.alloc(Math.ceil(data.length / 4) * 4, fill);
    data.copy(buffer);
    return buffer;
}
for (const [level, path] of Object.entries(model.exports)) {
    const source = gunzipSync(fs.readFileSync('public' + path));
    const size = source.readUInt32LE(12);
    const doc = JSON.parse(source.toString('utf8', 20, 20 + size));
    const binary = source.subarray(28 + size);
    const { translation: t, scale: s, mesh } = doc.nodes.find((n) => n.name === 'E12_MESH_1' && n.mesh !== undefined);
    const primitive = doc.meshes[mesh].primitives[0],
        attrs = primitive.attributes;
    const decoded = new Map();
    function read(i) {
        const attr = doc.accessors[i],
            view = doc.bufferViews[attr.bufferView];
        const e = view.extensions.KHR_meshopt_compression;
        assert(attr.count === e.count && !attr.byteOffset && (!e.filter || e.filter === 'COLOR'));
        // Duplicate the filtered color bytes before decoding to avoid rounding.
        const data = Buffer.alloc(e.count * e.byteStride);
        MeshoptDecoder.decodeGltfBuffer(
            data,
            e.count,
            e.byteStride,
            binary.subarray(e.byteOffset, e.byteOffset + e.byteLength),
            e.mode
        );
        const result = { attr, e, data, step: e.byteStride };
        decoded.set(attr.bufferView, result);
        return result;
    }
    const position = read(attrs.POSITION),
        normal = read(attrs.NORMAL),
        indices = read(primitive.indices);
    const floating = normal.attr.componentType === 5126;
    assert(position.attr.componentType === 5123 && (floating || normal.attr.componentType === 5122));
    const Index = indices.step === 4 ? Uint32Array : Uint16Array;
    const index = new Index(indices.data.buffer, indices.data.byteOffset, indices.attr.count);
    const count = position.attr.count;
    const get = (i) => [0, 1, 2].map((d) => position.data.readUInt16LE(position.step * i + d * 2) / 65535);
    const { old, front, back, added, a, b } = bridge(count, t, s, get, index);
    for (const i of Object.values(attrs)) {
        const attr = doc.accessors[i],
            row = decoded.get(attr.bufferView) ?? read(i);
        const { data, step } = row,
            copy = Buffer.alloc(step * (count + old.length));
        data.copy(copy);
        for (const [k, from] of old.entries()) {
            data.copy(copy, (count + k) * step, from * step, (from + 1) * step);
            if (i === attrs.POSITION) {
                for (let d = 0; d < 3; d++) {
                    copy.writeUInt16LE(Math.round(front[k][d] * 65535), from * step + d * 2);
                    copy.writeUInt16LE(Math.round(back[k][d] * 65535), (count + k) * step + d * 2);
                }
            }
            if (i === attrs.NORMAL) {
                const [x, y, z] = [0, 1, 2].map((d) =>
                    floating ? data.readFloatLE(from * step + d * 4) : data.readInt16LE(from * step + d * 2)
                );
                for (const [at, v] of [
                    [from, [-x, y, -z / a]],
                    [count + k, [x, y, z / b]],
                ]) {
                    const mag = Math.hypot(...v) || 1;
                    for (let d = 0; d < 3; d++) {
                        if (floating) copy.writeFloatLE(v[d] / mag, at * step + d * 4);
                        else copy.writeInt16LE(Math.round((32767 * v[d]) / mag), at * step + d * 2);
                    }
                }
            }
        }
        row.data = copy;
        attr.count = row.e.count = count + old.length;
    }
    assert(indices.step === 4 || count + old.length < 65536);
    indices.data = Buffer.concat([indices.data, Buffer.from(new Index(added).buffer)]);
    indices.attr.count = indices.e.count = index.length + added.length;
    if (indices.attr.max) indices.attr.max = [count + old.length - 1];
    let offset = 0,
        plain = 0;
    const chunks = doc.bufferViews.map((v, i) => {
        const e = v.extensions.KHR_meshopt_compression;
        const bytes = decoded.has(i)
            ? Buffer.from(MeshoptEncoder.encodeGltfBuffer(decoded.get(i).data, e.count, e.byteStride, e.mode))
            : binary.subarray(e.byteOffset, e.byteOffset + e.byteLength);
        v.byteOffset = plain;
        v.byteLength = e.byteStride * e.count;
        plain += Math.ceil(v.byteLength / 4) * 4;
        e.byteOffset = offset;
        e.byteLength = bytes.length;
        const padded = pad(bytes);
        offset += padded.length;
        return padded;
    });
    doc.buffers[0].byteLength = offset;
    doc.buffers[1].byteLength = plain;
    const json = pad(Buffer.from(JSON.stringify(doc)), 32);
    const output = Buffer.concat([source.subarray(0, 20), json, source.subarray(20 + size, 28 + size), ...chunks]);
    output.writeUInt32LE(output.length, 8);
    output.writeUInt32LE(json.length, 12);
    output.writeUInt32LE(offset, 20 + json.length);
    const packed = gzipSync(output, { level: 9 });
    updates.set('public' + path, packed);
    model.geometry[level].bytes = packed.length;
    model.geometry[level].triangles += added.length / 3;
    model.renderCosts[level].triangles += added.length / 3;
    model.geometry[level].addedPositionErrorM = Math.max(...s) / 131070;
    console.log(level, old.length, 'stone vertices,', added.length / 3, 'new faces');
}
const proxyPath = 'public' + model.proxy;
const proxy = JSON.parse(gunzipSync(fs.readFileSync(proxyPath)));
const { positions, indices, bvh } = proxy.meshes[0];
const { p, s } = proxy.rig.nodes.find((n) => n.name === 'E12_MESH_1');
const { old, front, back, added } = bridge(positions.length / 3, p, s, (i) => positions.slice(3 * i, 3 * i + 3), indices);
const first = indices.length / 3;
for (const [i, j] of old.entries()) {
    for (let d = 0; d < 3; d++) positions[3 * j + d] = front[i][d];
    positions.push(...back[i]);
}
indices.push(...added);
proxy.sourceTriangles = indices.length / 3;
// Refit existing BVH and add a small independent branch for the new half.
function add(ids) {
    const split = ids.length >> 1;
    const record = ids.length <= 8 ? { indices: ids } : { left: add(ids.slice(0, split)), right: add(ids.slice(split)) };
    return bvh.nodes.push(record) - 1;
}
const right = add(Array.from({ length: added.length / 3 }, (_, i) => first + i));
bvh.root = bvh.nodes.push({ left: bvh.root, right }) - 1;
function refit(i) {
    const node = bvh.nodes[i];
    const children = node.indices ? [] : [refit(node.left), refit(node.right)];
    node.min = [];
    node.max = [];
    for (let d = 0; d < 3; d++) {
        const values = node.indices
            ? node.indices.flatMap((id) => [0, 1, 2].map((j) => positions[3 * indices[3 * id + j] + d]))
            : children.flatMap((n) => [n.min[d], n.max[d]]);
        node.min.push(Math.min(...values));
        node.max.push(Math.max(...values));
    }
    return node;
}
refit(bvh.root);
updates.set(proxyPath, gzipSync(JSON.stringify(proxy), { level: 9 }));
model.repairRevision = 'moon-bridge-1';
updates.set(catalog, text.slice(0, start) + JSON.stringify(model) + text.slice(end));
for (const [path, data] of updates) fs.writeFileSync(path, data);
