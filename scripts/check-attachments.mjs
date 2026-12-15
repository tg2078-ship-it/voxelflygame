// Rest-pose screening for isolated decoration clusters. Build clusters from
// touching triangle bounds, then test against native vertices AND triangle
// interiors. A pass cannot rule out fine gaps inside a connected cluster.
// Use: npm run check:attachments -- @coastal windmill
import { measureIslands, referencedVertices } from './scenery-islands.mjs';
import * as T from 'three';
import fs from 'node:fs';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { gunzipSync } from 'node:zlib';
import { fitScenery } from '../app/airrun/scenery-assembly.ts';
import { updateModelPose } from '../app/airrun/model-pose.ts';
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
loader.register(() => ({ name: 'aux', loadTexture: () => Promise.resolve(new T.Texture()) }));
globalThis.self = globalThis;

const path = 'public/models/';
const cat = ['catalog', 'diorama-catalog', 'traffic-catalog'].flatMap((c) => JSON.parse(fs.readFileSync(path + c + '.json')).assets);
const filter = new Set(process.argv.slice(2));
const p = new T.Vector3(),
    box = new T.Box3(),
    v = new T.Vector3(),
    tmp = new T.Vector3();
const fmt = (arr) => arr.map((f) => +f.toFixed(2)).join(',');
let count = 0,
    issues = 0;
for (const a of cat.filter((m) => m.category !== 'aircraft' && (!filter.size || filter.has(m.id) || filter.has('@' + m.category))))
    for (const level of process.env.AIRRUN_ALL_LODS ? [0, 1, 2, 3] : [0, 1]) {
        const file = a.exports['lod' + level];
        if (!file) continue;
        let b = fs.readFileSync('public' + file);
        if (b[0] == 31) b = gunzipSync(b);
        const { scene, animations } = await loader.parseAsync(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), '');
        updateModelPose(scene);
        fitScenery(scene, a, level, animations);
        if (process.env.AIRRUN_SCAN_SURFACES) {
            const span = Math.max(...a.bounds.size);
            const islands = measureIslands(scene, span);
            for (const island of islands.slice(1)) {
                const size = island.box.getSize(v);
                if (island.box.min.y <= a.bounds.min[1] + Math.min(0.24, span * 0.03) || size.length() < Math.max(0.15, 0.031 * span))
                    continue;
                console.log('ISLAND', a.id, level, island.count, fmt(island.box.getCenter(tmp).toArray()), fmt(size.toArray()));
            }
        }
        const lumps = [];
        const native = [];
        const toler = Math.min(0.04, Math.max(0.016, 0.0016 * Math.max(...a.bounds.size)));
        scene.traverseVisible((n) => {
            if (!n.isMesh) return;
            if (n.name !== 'Atelier_' + a.id) {
                native.push(n);
                return;
            }
            const pos = n.geometry.attributes.position;
            const indices = n.geometry.index;
            for (let i = 0; i < (indices?.count ?? pos.count); i += 3) {
                const q = new T.Box3();
                for (let j = 0; j < 3; j++)
                    q.expandByPoint(p.fromBufferAttribute(pos, indices ? indices.getX(i + j) : i + j).applyMatrix4(n.matrixWorld));
                let touched = true,
                    ntris = 1;
                while (touched) {
                    touched = false;
                    box.copy(q).expandByScalar(toler);
                    for (let j = lumps.length - 1; j >= 0; j--)
                        if (box.intersectsBox(lumps[j].b)) {
                            touched = true;
                            q.union(lumps[j].b);
                            ntris += lumps[j].tris;
                            lumps.splice(j, 1);
                        }
                }
                lumps.push({ b: q, tris: ntris });
            }
        });
        count++;
        if (!lumps.length) {
            console.log('EMPTY', a.id, level);
            issues++;
            continue;
        }
        for (const l of lumps) {
            l.dist = 1e6;
            l.diff = new T.Vector3();
            l.ext = l.b.clone().expandByScalar(toler);
        }
        const check = lumps.slice();
        for (const m of native) {
            const pos = m.geometry.attributes.position,
                ix = m.geometry.index?.array ?? null;
            const pts = new Float32Array(pos.count * 3),
                visible = referencedVertices(m.geometry);
            for (let i = 0; i < pos.count; i++) {
                if (visible && !visible[i]) continue;
                m.getVertexPosition(i, p).applyMatrix4(m.matrixWorld);
                p.toArray(pts, i * 3);
                for (let j = check.length - 1; j >= 0; j--) {
                    const l = check[j];
                    l.b.clampPoint(p, tmp);
                    const d = p.distanceToSquared(tmp);
                    if (d < l.dist) {
                        l.dist = d;
                        l.diff.subVectors(p, tmp);
                    }
                    if (d < toler * toler) check.splice(j, 1);
                }
                if (!check.length) break;
            }
            if (!check.length) break;
            const t = new T.Triangle();
            for (let i = 0; i < (ix ? ix.length : pos.count); i += 3) {
                t.a.fromArray(pts, (ix ? ix[i] : i) * 3);
                t.b.fromArray(pts, (ix ? ix[i + 1] : i + 1) * 3);
                t.c.fromArray(pts, (ix ? ix[i + 2] : i + 2) * 3);
                box.makeEmpty().expandByPoint(t.a).expandByPoint(t.b).expandByPoint(t.c);
                for (let j = check.length - 1; j >= 0; j--)
                    if (check[j].ext.intersectsBox(box) && check[j].ext.intersectsTriangle(t)) check.splice(j, 1);
                if (!check.length) break;
            }
            if (!check.length) break;
        }
        for (const l of check) {
            console.log(
                a.id,
                level,
                l.tris,
                'o',
                fmt(l.b.getCenter(v).toArray()),
                'w',
                fmt(l.b.getSize(v).toArray()),
                'shift',
                fmt(l.diff.toArray())
            );
            issues++;
        }
    }
console.log({ count, issues });

if (issues || !count) process.exitCode = 1;
