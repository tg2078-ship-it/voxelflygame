import assert from 'node:assert/strict';
import fs from 'node:fs';
import { gunzipSync } from 'node:zlib';
import * as T from 'three';
import { Carving } from '../../app/airrun/voxel-carving';
import { assetUrl } from '../../app/airrun/asset-url';
import { type ExhibitAngle, exhibitAngles, measureExhibit, frameExhibit, nativeExhibit } from '../../app/airrun/exhibit';
import { decodeSilhouette, distantSilhouette, DistantMeshes } from '../../app/airrun/distant-mesh';
import { ViewInstances } from '../../app/airrun/view-instances';
import counts from '../../app/airrun/skyline-index.json';
import { catalog } from './fixtures';

const part = new Carving().block(-2, 0, -1, 4, 3, 2, 0x234d66);
assert.equal(part.volume, 24);
const faces = part.surface();
assert.equal(faces.length, 6, 'a uniform solid cuboid has no internal seams');
assert.equal(faces.reduce((sum, face) => sum + face[5] * face[6], 0), 52);
assert.equal(part.surface(), faces, 'static surface is shared');
part.cube(-1, 1, 0, -1);
assert.notEqual(part.surface(), faces);
assert.equal(part.volume, 23);
assert.equal(part.surface().reduce((sum, face) => sum + face[5] * face[6], 0), 56);
assert.throws(() => part.cube(128, 0, 0, 0));
assert.throws(() => part.cube(.1, 0, 0, 0));
assert.throws(() => part.relief(0, 0, 0, 1, [], ['1']));

let frames = 0;
for (const {bounds} of catalog.values()) {
    const root = new T.Group();
    const body = new T.Mesh(new T.BoxGeometry(...bounds.size), new T.MeshBasicMaterial());
    body.position.set(15, 2, -7);
    body.rotation.set(.04, .28, -.03);
    root.add(body);
    const measured = measureExhibit(root);
    const vertex = new T.Vector3();
    for (const aspect of [.475, .85, 1, 16 / 9, 2.45]) {
        const camera = new T.PerspectiveCamera(32, aspect, .001, 50000);
        for (const view of Object.keys(exhibitAngles) as ExhibitAngle[]) {
            const target = frameExhibit(measured, camera, view);
            assert(camera.position.distanceTo(target) > 0);
            for (let i = 0; i < measured.points.length; i += 3) {
                vertex.fromArray(measured.points, i).project(camera);
                assert(Math.abs(vertex.x) < .831 && Math.abs(vertex.y) < .831 && Math.abs(vertex.z) <= 1,
                    'all corners fit ' + view + ' at ' + aspect);
            }
            frames++;
        }
    }
    body.geometry.dispose();
    body.material.dispose();
}
assert.equal(catalog.size, 431);
let bytes = 0;
for (const model of catalog.values()) {
    const url = '/atelier/portraits/' + model.id + '.webp';
    assert.equal(assetUrl(url, '/voxelflygame/'), '/voxelflygame' + url);
    const data = fs.readFileSync('public' + url);
    assert.equal(data.toString('ascii', 8, 12), 'WEBP', model.id);
    assert.equal(data.readUInt32LE(4) + 8, data.length, model.id + ' complete RIFF file');
    bytes += data.length;
    assert.equal(nativeExhibit(model), model);
    if (!model.exports.lod0 || !model.lodBounds?.lod1) continue;
    const preview = { ...model, bounds: model.lodBounds.lod1, exports: {...model.exports, lod0: model.exports.lod1},
        exhibit: { file: model.exports.lod0, bounds: model.bounds } };
    const master = nativeExhibit(preview);
    assert.equal(master.exports.lod0, model.exports.lod0);
    assert.equal(master.bounds, model.bounds);
    assert.equal(preview.exports.lod0, model.exports.lod1);
    assert.equal(preview.bounds, model.lodBounds.lod1);
}

const seen = new Set<string>();
for(const file of fs.readdirSync('public/atelier').filter(f => f.endsWith('.json.gz'))){
    const pack: Record<string, string> = JSON.parse(gunzipSync(fs.readFileSync('public/atelier/'+file)).toString());
    for (const [id,data] of Object.entries(pack)) {
        const meta = catalog.get(id)!;
        assert(id in counts && !seen.has(id));
        assert.equal(file, meta.category + '.json.gz');
        seen.add(id);
        const geometry = decodeSilhouette(data,meta);
        assert.equal(geometry.index!.count, counts[id as keyof typeof counts]*3);
        geometry.computeBoundingBox();
        const box = geometry.boundingBox!;
        for (let axis=0;axis<3;axis++) {
            assert(Math.abs(box.min.getComponent(axis)-meta.bounds.min[axis])<.001,id+' minimum extent');
            assert(Math.abs(box.max.getComponent(axis)-meta.bounds.max[axis])<.001,id+' maximum extent');
        }
        geometry.dispose();
    }
}
assert.equal(seen.size,Object.keys(counts).length);
const meta=catalog.get('cargo_container')!;
assert.throws(()=>decodeSilhouette(btoa('12345678'),meta));
const prop={model:meta.id,role:'collection',collision:true,sx:1,sy:1,sz:1,x:0,y:0,z:0,yaw:0};
assert(distantSilhouette(meta,prop,0,620,65,'balanced'));
assert(!distantSilhouette(meta,prop,0,300,71,'balanced'));
assert(!distantSilhouette(meta,{...prop,role:'advert'},0,1000,60,'balanced'));
let refresh=0, loads=0;
const distant = new DistantMeshes({download:async (url:string)=>{
    loads++;return new Uint8Array(fs.readFileSync('public'+url.split('?')[0]));
}},()=>refresh++);
assert(!distant.geometry(meta));
await new Promise(resolve=>setImmediate(resolve));
assert.equal(refresh,1);
const first=distant.geometry(meta)!;
assert(first?.index?.count);first.dispose();
assert.equal(loads,1);distant.dispose();
assert(!distant.geometry(meta));

const box = new T.BoxGeometry(), material = new T.MeshBasicMaterial();
const mesh = new T.InstancedMesh(box,material,3);
const instances = new ViewInstances([mesh],3);
const offset = new T.Vector3();
const camera = new T.PerspectiveCamera(60,1,.1,100);
const frustum = new T.Frustum().setFromProjectionMatrix(camera.projectionMatrix);
const pose = new T.Matrix4();
for (const [i,z] of [-6,4,-12].entries()) instances.set(i,pose.makeTranslation(0,0,z));
assert.equal(instances.submit(3,offset,frustum),2);
mesh.getMatrixAt(1,pose);assert.equal(pose.elements[14],-12);
assert.equal(instances.submit(3,offset.setZ(22),frustum),0);
assert(!mesh.visible);
instances.set(2,pose.makeTranslation(0,0,-18));
assert.equal(instances.submit(3,offset.setZ(0),frustum),2);
mesh.getMatrixAt(1,pose);assert.equal(pose.elements[14],-18);
assert.equal(instances.submit(3,offset),3);
mesh.getMatrixAt(1,pose);assert.equal(pose.elements[14],4);
mesh.dispose();box.dispose();material.dispose();
console.log({frames, portraits:catalog.size, silhouettes:seen.size, bytes});
