import { nativeFetch } from './image-runtime';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { gunzipSync } from 'node:zlib';
import { fitScenery } from '../../app/airrun/scenery-assembly';
import { animatedFittings as activeMaterial, movement } from '../../app/airrun/scenery-motion';
import { sceneryEffect } from '../../app/airrun/scenery-playback';
import { exteriors } from '../../app/airrun/scenery-designs';
import { resolveModelLOD } from '../../app/airrun/graphics';
import { updateModelPose } from '../../app/airrun/model-pose';
import { catalog, suppliedAssets } from './fixtures';
// The same decoded atlas images are referenced by every native model.
T.Cache.enabled = true;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const assetRoot = process.env.AIRRUN_ASSET_ROOT ?? 'public';
globalThis.fetch = async (url) => {
    if (/^(blob:|data:)/.test(String(url))) return nativeFetch(url);
    try {
        return new Response(fs.readFileSync(path.join(assetRoot, String(url).split('?')[0])));
    } catch {
        return new Response(null, { status: 404 });
    }
};
let count = 0,
    clips = 0,
    bytes = 0,
    trafficPoses = 0;
const overshoot: [string, number, number][] = [];
const detailed = new Set<string>();
let totalFittings = 0,
    animatedFittings = 0,
    surfaces = 0,
    vertices = 0,
    expandedVertices = 0,
    attributeBytes = 0,
    expandedBytes = 0;
const mechanisms = new Set<number>();
const kineticModels = new Set<string>();
for (const asset of catalog.values())
    for (const [lod, url] of Object.entries(asset.exports)) {
        const zip = fs.readFileSync(path.join(assetRoot, url)),
            raw = url.endsWith('.gz') ? gunzipSync(zip) : zip;
        bytes += zip.length;
        const gltf = await loader.parseAsync(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.byteLength), '');
        const textures = (await gltf.parser.getDependencies('texture')) as T.Texture[];
        assert(
            textures.every((texture) => texture instanceof T.Texture && ((texture.image as { width?: number })?.width ?? 0) > 0),
            asset.id + ' all referenced images decode'
        );
        assert.equal(
            gltf.animations.length,
            asset.animationsByLod?.[lod as 'lod0']?.length ?? asset.animations.length,
            asset.id + ' ' + lod + ' clips'
        );
        if (asset.category !== 'aircraft') {
            const label = asset.id + '/' + lod;
            const level = resolveModelLOD(asset, Number(lod.slice(3)) as 0 | 1 | 2 | 3);
            updateModelPose(gltf.scene);
            const groups = fitScenery(gltf.scene, asset, level, gltf.animations);
            assert(groups > 0, label + ' surface geometry has a matching parent');
            const box = new T.Box3();
            let triangles = 0;
            gltf.scene.traverseVisible((node) => {
                if (!(node instanceof T.Mesh) || node.name !== 'Atelier_' + asset.id) return;
                const g = node.geometry as T.BufferGeometry;
                const { position, color, normal } = g.attributes;
                assert(
                    position && color.normalized && color.count === position.count && position.count === normal.count,
                    label + ' fitting palette'
                );
                const index = g.index;
                assert(index && index.count % 3 === 0 && index.count > 0, label + ' indexed triangle list');
                assert(normal.normalized && normal.array instanceof Int8Array, label + ' packed normals');
                const motion = g.attributes.fittingMotion;
                assert.equal(!!motion, node.material.name === activeMaterial, label + ' private animation shader');
                if (motion) {
                    assert.equal(motion.count, position.count, label + ' movement binding');
                    for (let i = 0; i < motion.count; i++) {
                        const id = motion.getW(i);
                        if (!id) continue;
                        assert(Number.isInteger(id) && id > 0 && id <= movement.glint, label + ' known movement');
                        assert(Number.isFinite(motion.getX(i) + motion.getY(i) + motion.getZ(i)), label + ' finite motion');
                        if (id === movement.stream) assert(motion.getY(i) > 0 && motion.getZ(i) > 0, label + ' positive drop');
                        if (id === movement.pennant) assert.notEqual(motion.getY(i), 0, label + ' pennant span');
                        mechanisms.add(id);
                        kineticModels.add(asset.id);
                    }
                }
                for (let i = 0; i < index.count; i += 3) {
                    const a = index.getX(i),
                        b = index.getX(i + 1),
                        c = index.getX(i + 2);
                    if (a === b || b === c || a === c || Math.max(a, b, c) >= position.count)
                        throw new Error(label + ' invalid triangle');
                    if (motion && (motion.getW(a) !== motion.getW(b) || motion.getW(b) !== motion.getW(c)))
                        throw new Error(label + ' split motion');
                }
                for (let i = 0; i < normal.count; i++) {
                    const squared = normal.getX(i) ** 2 + normal.getY(i) ** 2 + normal.getZ(i) ** 2;
                    if (!(squared >= 0.975 && squared <= 1.025))
                        throw new Error(label + ' invalid normal ' + i + ' length squared ' + squared);
                }
                vertices += position.count;
                expandedVertices += index.count;
                attributeBytes += Object.values(g.attributes).reduce((n, v) => n + v.array.byteLength, 0) + index.array.byteLength;
                expandedBytes += (motion ? 43 : 27) * index.count;
                assert(
                    g.boundingBox && !g.boundingBox.isEmpty() && Number.isFinite(g.boundingSphere?.radius),
                    label + ' finite bounds'
                );
                box.union(g.boundingBox.clone().applyMatrix4(node.matrixWorld));
                triangles += index.count / 3;
                if (node.parent !== gltf.scene) animatedFittings++;
            });
            assert(triangles > 0, label + ' visible fittings');
            const native = asset.lodBounds?.[('lod' + level) as 'lod0'] ?? asset.bounds;
            const extra = Math.max(0.12, Math.max(...native.size) * 0.19);
            const error = Math.max(
                ...box.max.toArray().map((max, i) => max - native.max[i]),
                ...box.min.toArray().map((min, i) => native.min[i] - min)
            );
            if (error > extra) overshoot.push([label, +error.toFixed(3), +extra.toFixed(3)]);
            if (asset.id === 'fishing_boat' && level < 2) {
                assert(
                    gltf.scene.getObjectByName('boat_motion')?.children.some((c) => c.name === 'Atelier_fishing_boat'),
                    label + ' mast moves with hull'
                );
            }
            totalFittings += triangles;
            detailed.add(asset.id);
            surfaces++;
        }
        count++;
        clips += gltf.animations.length;
        if (asset.category === 'traffic' && asset.moving) {
            gltf.scene.updateMatrixWorld(true);
            const positions: T.Matrix4[] = [];
            gltf.scene.traverse((n) => {
                if (/^(wheel|wing)_/.test(n.name)) positions.push(n.matrixWorld.clone());
            });
            const mixer = new T.AnimationMixer(gltf.scene);
            for (const clip of gltf.animations) mixer.clipAction(clip).play();
            mixer.setTime(0.13);
            gltf.scene.updateMatrixWorld(true);
            let i = 0,
                changed = 0;
            gltf.scene.traverse((n) => {
                if (/^(wheel|wing)_/.test(n.name)) {
                    if (!n.matrixWorld.equals(positions[i++])) changed++;
                }
            });
            assert(changed > 0, asset.id + ' exported motion changes pose');
            trafficPoses += changed;
            mixer.stopAllAction();
        }
        gltf.scene.traverse((n) => {
            if (n instanceof T.Mesh) {
                n.geometry.dispose();
                for (const mat of Array.isArray(n.material) ? n.material : [n.material]) mat.dispose();
            }
        });
    }
// Every supplied model remains available; theme/collision checks govern actual placement.
// Do not require unrelated airport infrastructure to appear in every flight environment.
for (const asset of suppliedAssets)
    assert(catalog.has(asset.id) && asset.exports.lod1 && asset.exports.lod2, asset.id + ' available');
assert.deepEqual([...detailed].sort(), Object.keys(exteriors).sort());
assert.equal(new Set(Object.values(exteriors).map((x) => x.join('/'))).size, detailed.size);
assert.deepEqual(overshoot, [], 'No new hardware outside its model envelope');
assert.deepEqual([...mechanisms].sort(), Object.values(movement).sort());
for (const id of detailed) {
    if (id.startsWith('diorama_')) assert(kineticModels.has(id), id + ' has a moving fixture');
    assert.equal(!!sceneryEffect(id, true), kineticModels.has(id), id + ' playback controls reflect the actual model');
}
assert(vertices < 0.75 * expandedVertices);
assert(attributeBytes < 0.7 * expandedBytes);
console.log(
    JSON.stringify({
        vertices,
        expandedVertices,
        attributeBytes,
        expandedBytes,
        kineticModels: kineticModels.size,
        detailedModels: detailed.size,
        surfaces,
        totalFittings,
        animatedFittings,
        suppliedModels: suppliedAssets.length,
        supplementaryModels: catalog.size - suppliedAssets.length,
        exports: count,
        animationClips: clips,
        trafficPoseChanges: trafficPoses,
        compressedBytes: bytes,
        status: 'passed',
    })
);
