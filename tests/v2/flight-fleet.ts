import { nativeFetch } from './image-runtime';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import * as T from 'three';
import { AIRCRAFT } from '../../app/airrun/data';
import { ModelLibrary, parkAircraft, poseAircraft } from '../../app/airrun/assets';
import { assetUrl } from '../../app/airrun/asset-url';
import { equipmentPath, setAirframeFinish } from '../../app/airrun/airframe-finish';
import { finPaint } from '../../app/airrun/fin-paint';
import fleet from '../../app/airrun/fleet-manifest.json';
import { inspectionPoints } from '../../app/airrun/inspection';
import { flightMounts } from '../../app/airrun/flight-mounts';
import { PositionLights } from '../../app/airrun/position-lights';
import { catalog } from './fixtures';

globalThis.fetch = async url => {
    if (/^(blob:|data:)/.test(String(url))) return nativeFetch(url);
    try { return new Response(await fs.readFile(path.join('public',String(url).split('?')[0]))); }
    catch { return new Response(null,{status:404}); }
};
assert.equal(Object.keys(fleet).length,AIRCRAFT.length);
const lib=new ModelLibrary();
await lib.init(()=>{});
const starter=await lib.load(AIRCRAFT[0].model,0);
assert(equipmentPath(AIRCRAFT[0].model,0));
assert.deepEqual(Object.keys(finPaint).sort(),Object.keys(fleet).sort());
assert.equal(new Set(Object.values(finPaint).map(f=>f.rows.join(','))).size,22);
assert.equal(fleet.cessna_skyhawk.pattern,'club');
let originalPanels=0;
starter.scene.traverse(node=>{
    if(!(node instanceof T.Mesh) || node.material.name!=='E12_SHARED_SURFACE')return;
    const shader={uniforms:{},vertexShader:'',fragmentShader:''} as T.WebGLProgramParametersWithUniforms;
    node.material.onBeforeCompile(shader,{} as T.WebGLRenderer);
    assert.equal(shader.uniforms.airStock.value,true);
    assert.equal(shader.uniforms.airPattern.value,-1);
    assert.equal(shader.uniforms.finMark.value,finPaint.cessna_skyhawk.rows);
    originalPanels++;
});
assert(originalPanels>0);

let levels=0, rigs=0, painted=0;
for(const plane of AIRCRAFT){
    const meta=catalog.get(plane.model)!;
    const {wing,jets} = flightMounts(meta);
    if (!['gyro','coaxial','rescue'].includes(plane.id)) {
        assert(wing && wing.x > plane.span * .36 && wing.x < plane.span * .52, plane.id);
        const y = wing.y + (meta.bounds.min[1]+meta.bounds.max[1])/2;
        assert(y >= meta.bounds.min[1] && y <= meta.bounds.max[1]);
    }
    if (plane.jet) {
        assert(jets && jets.length === (['delta','swept'].includes(plane.id) ? 2 : 1));
        assert(jets.every(j => j.z > 0 && j.z <= meta.bounds.max[2] && j.r > .1));
        assert(Math.abs(jets.reduce((sum,j) => sum+j.x,0)) < .001);
    } else assert.equal(jets, undefined);
    for(const lod of [0,2] as const){
        const kit=equipmentPath(plane.model,lod)!;
        assert.equal(assetUrl(kit,'/voxelflygame/'),'/voxelflygame'+kit);
        const instance=await lib.instance(plane.model,lod,true);
        parkAircraft(instance);
        const lights=new PositionLights(instance.model,meta,inspectionPoints(instance.root));
        assert.equal(lights.lamps.mesh.parent,instance.model);
        lights.update(.01,false,1);
        const batch=lights.lamps.mesh;
        assert(batch.count>0 && batch.count<batch.instanceMatrix.count,plane.id+' lamp positions');
        assert(batch.instanceMatrix.array.subarray(0,batch.count*16).every(Number.isFinite));
        lights.dispose();
        assert.deepEqual([...instance.actions.keys()],meta.animationsByLod!['lod'+lod as 'lod0'|'lod2']);
        assert.equal(instance.meta.groundRotationX,meta.groundRotationX);
        assert(Number.isFinite(parkAircraft(instance)));
        const initial=new Map<T.Object3D,T.Quaternion>();
        instance.model.traverse(node=>{
            if(node.name.startsWith('Shaft__')){
                assert.equal(node.parent?.name,node.name.slice('Shaft__'.length));
                initial.set(node.parent!,node.parent!.quaternion.clone());rigs++;
            }
            if(!(node instanceof T.Mesh))return;
            const uvw=node.geometry.getAttribute('airframeCoord');
            if(uvw){
                assert.equal(uvw.count,node.geometry.getAttribute('position').count);
                assert(setAirframeFinish(node.material,new T.Color('#ffbb00'),new T.Color('#235cab')));
                assert(setAirframeFinish(node.material));
                painted++;
            }
        });
        poseAircraft(instance,.137,.52,-.4,false,.3);
        for(const [pivot,rotation] of initial)assert(pivot.quaternion.angleTo(rotation)>.01,plane.id+' spinning shaft');
        for(const [name,action] of instance.actions){
            if (/door|ramp|scoop|airbrake/.test(name))assert(action.paused && action.time===0, name+' closed in flight');
            if (name==='dorsal_airbrake_cycle') {
                poseAircraft(instance,.5,.52,-.4,false,1,1);
                assert.equal(action.time,action.getClip().duration*.5);
            }
            if (name.startsWith('elevon') || name.startsWith('rudder_') && name.endsWith('_cycle')) {
                const hinge=instance.model.getObjectByName(name.replace('_cycle',''))!;
                poseAircraft(instance,0,1,0,false,1);
                const positive=hinge.quaternion.clone();
                poseAircraft(instance,0,-1,0,false,1);
                assert(positive.angleTo(hinge.quaternion)>.3,name+' responds in both directions');
                poseAircraft(instance,0,-1,0,false,1);
                assert(positive.angleTo(hinge.quaternion)>.3,name+' holds its angle at pause');
            }
        }
        const parts=instance.model.getObjectByName(plane.model+'_metal') as T.Mesh;
        assert(parts?.isMesh,plane.id+' fitted hardware');
        parts.geometry.computeBoundingBox();
        const box=parts.geometry.boundingBox!;
        for(let axis=0;axis<3;axis++){
            assert(box.min.getComponent(axis)>=meta.bounds.min[axis]-.001);
            assert(box.max.getComponent(axis)<=meta.bounds.max[axis]+.001);
        }
        assert(instance.materials.some(m=>m.name==='E12_SHARED_SURFACE' && m.map && m.normalMap));
        instance.dispose();lib.trim(2);levels++;
    }
}
assert(rigs>15 && painted>=levels-2);
lib.dispose();

const fallback = new ModelLibrary();
const model = 'pitts_s2c';
fallback.byId = catalog;
const download = fallback.download.bind(fallback);
fallback.download = (url, id) => url.startsWith('/flight-fleet/') ? Promise.reject(new Error('Offline fittings')) : download(url, id);
const flyable = await fallback.instance(model, 0);
assert(flyable.materials.some(m => m.userData.airframeDesign === model));
assert(!flyable.model.getObjectByName(model + '_metal'));
assert.deepEqual([...flyable.actions.keys()], catalog.get(model)!.animationsByLod!.lod0);
flyable.dispose();
fallback.dispose();
console.log(JSON.stringify({airframes:AIRCRAFT.length,detailLevels:levels,workingShafts:rigs,paintedSurfaces:painted,starterOriginal:true}));
