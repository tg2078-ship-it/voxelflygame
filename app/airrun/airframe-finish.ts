import * as T from 'three';
import { finPaint } from './fin-paint';
import designs from './fleet-manifest.json';
import { AIRFRAME_REVISION } from './data';
import type { AssetMeta } from './types';

type Design = (typeof designs)[keyof typeof designs];
const fleet: Record<string, Design> = designs;
const patterns = ['expedition', 'heritage', 'checker', 'flash', 'trainer', 'sweep', 'tide', 'freight', 'rescue', 'arrow', 'kite', 'comet', 'sprint'];
export function equipmentPath(model: string, lod: number) {
    return Object.hasOwn(fleet,model) ? '/flight-fleet/' + model + (lod >= 2 ? '-far' : '') + '.glb.gz?v=' + AIRFRAME_REVISION : undefined;
}

const enamelShader = `
varying vec4 vAirframe;
uniform vec3 airColor, airAccent, airTrim;
uniform int airPattern;
uniform bool airStock;
uniform vec4 finFrame;
uniform int finMark[13];
uniform vec3 finInlay;
vec3 enamel(vec3 grain) {
    float x=abs(vAirframe.x*2.0-1.0), y=vAirframe.y, z=vAirframe.z;
    // Coordinates follow the skin in rest space. Breaks, stepped pinstripes
    // and the spine remain lined up even when a control surface moves.
    vec3 paint=airColor;
    if(vAirframe.w<.01)return grain;
    // A single palette index per cell, sampled before any aileron, rudder
    // or joint animation. No overlaid quad, UV seam or extra draw call.
    vec2 cell=((vec2(z,y)-finFrame.xy)/finFrame.zw*vec2(1.,-1.)+.5)*13.;
    if(all(greaterThanEqual(cell,vec2(0.))) && all(lessThan(cell,vec2(13.)))){
        int index=(finMark[int(cell.y)] >> (int(cell.x)*2)) & 3;
        if(index!=0){
            vec3 colour=index==1 ? vec3(.009,.021,.042) : index==2 ? vec3(1.,.91,.73) : finInlay;
            return mix(grain,colour*(.90+.10*grain.r),vAirframe.w);
        }
    }
    if(airPattern<0){
        if(airStock)return grain;
        float hi=max(grain.r,max(grain.g,grain.b));
        if(hi<.095)return grain;
        float lo=min(grain.r,min(grain.g,grain.b));
        return ((hi-lo)/hi>.3?airAccent:airColor)*clamp(.60+hi*.56,.60,1.15);
    }
    if(airPattern>=9 && airPattern<=11){
        float wave=z-.47*x;
        if(airPattern==9){
            // Two long nested arrows on the blue display aircraft.
            float lane=wave+.20*max(0.,x-.6);
            if(x>.88 || (lane>.18 && lane<.255) || abs(lane-.39)<.036)paint=airAccent;
            if(abs(lane-.28)<.018 || abs(lane-.45)<.012)paint=airTrim;
            if(x<.12 && y>.48)paint=x<.04?airAccent:airColor;
        }else if(airPattern==10){
            // Broken chevron follows the delta's swept leading edge.
            float lane=z-.53*x;
            if(x>.82 || (lane>.115 && lane<.247) || z>.78)paint=airAccent;
            if(abs(lane-.283)<.021 || abs(x-.78)<.016)paint=airTrim;
            if(z>.8 && y>.58)paint=y<.82?airColor:airAccent;
        }else{
            // An inverse sweep so the stripe runs toward the forward tips.
            float lane=z+.32*x;
            if(x>.83 || abs(lane-.65)<.07 || (x<.11 && y>.41))paint=airAccent;
            if(abs(lane-.53)<.02 || (x>.67 && x<.73))paint=airTrim;
        }
        if(x<.145 && y<.45){
            float belt=y-.15*z;
            if(abs(belt-.28)<.042)paint=airAccent;
            else if(abs(belt-.345)<.012)paint=airTrim;
        }
        if(z<.1 || (y>.9 && z>.68))paint=airAccent;
    }else if(airPattern==4){
        float bar=x+.35*z;
        if(x>.245){
            if(bar>.915 || (bar>.71 && bar<.8))paint=airAccent;
            if(abs(bar-.86)<.027 || x>.945)paint=airTrim;
        }else{
            float stream=y-.42*z;
            if(abs(stream-.26)<.105 || y>.81 || z<.18)paint=airAccent;
            if(abs(stream-.135)<.025 || abs(z-.2)<.03 || y>.945)paint=airTrim;
        }
    }else if(airPattern==12){
        if(x>.22){
            if(x>.86 || (x>.66 && x<.72))paint=airAccent;
            if(x>.75 && x<.79)paint=airTrim;
        }else if(z<.19 || (z>.80 && y>.62) || abs(y-.43-.17*z)<.053)paint=airAccent;
        else if(abs(z-.23)<.022 || abs(y-.52-.17*z)<.017)paint=airTrim;
    }else if(x>.25){
        if(airPattern==2 && x>.55){
            if(mod(floor(x*18.)+floor(z*26.),2.)>.5)paint=airAccent;
        }else if(airPattern==1){
            if(x>.89 || (x>.65 && x<.70))paint=airAccent;
            else if(x>.83 && x<.855)paint=airTrim;
        }else{
            float slash=x+(airPattern==3?-.88:airPattern==5?.92:-.30)*(z-.42);
            if(slash>.82 || (slash>.60 && slash<.645))paint=airAccent;
            else if(slash>.765 && slash<.797)paint=airTrim;
        }
    }else if(z>.77 && y>.59){
        float tail=z-.22*y;
        if(tail>.66 && tail<.73)paint=airAccent;
        else if(tail>.63 && tail<=.65)paint=airTrim;
    }else{
        float line=airPattern==3?.39+.45*abs(z-.49):airPattern==6?.51-.10*cos(z*6.283185):
            airPattern==5?.30+.46*z:airPattern==7?.34+.12*z:.40+.17*z;
        float d=y-line;
        if(abs(d)<.060 || (airPattern==0 && d<-.19))paint=airAccent;
        else if(d>.068 && d<.098)paint=airTrim;
        if(airPattern==8){
            if((z>.48 && z<.64)||(z>.22 && z<.27))paint=airAccent;
            else if((z>.45 && z<.465)||(z>.65 && z<.666))paint=airTrim;
        }
    }
    float peak=max(grain.r,max(grain.g,grain.b));
    // Preserve the voxel grain under the enamel, never threshold by
    // brightness. Dark painted panels used to disintegrate into black flecks.
    return mix(grain,paint*(.82+.17*sqrt(peak)),vAirframe.w);
}
`;
interface Paint { stock: { value: boolean }; body: T.Color; accent: T.Color; trim: T.Color }
const inks=new WeakMap<T.Material,Paint>();

// Called on each private skin material as well as the shared gallery finish.
// Shader hooks are not copied by Three's Material.clone().
export function bindAirframeFinish(material: T.MeshStandardMaterial) {
    const design=fleet[material.userData.airframeDesign];
    if(!design || inks.has(material)) return;
    const mark=finPaint[material.userData.airframeDesign];
    const ink={stock:{value:true},body:new T.Color(design.body),accent:new T.Color(design.accent),trim:new T.Color(design.trim)};
    inks.set(material,ink);
    material.onBeforeCompile = shader => {
        shader.uniforms.airStock=ink.stock;
        shader.uniforms.finFrame={value:new T.Vector4(...mark.frame)};
        shader.uniforms.finMark={value:mark.rows};
        shader.uniforms.finInlay={value:new T.Color(mark.inlay)};
        shader.uniforms.airColor={value:ink.body}; shader.uniforms.airAccent={value:ink.accent};
        shader.uniforms.airTrim={value:ink.trim}; shader.uniforms.airPattern={value:patterns.indexOf(design.pattern)};
        shader.vertexShader='attribute vec4 airframeCoord; varying vec4 vAirframe;\n'+shader.vertexShader
            .replace('#include <begin_vertex>', '#include <begin_vertex>\n vAirframe=airframeCoord;');
        shader.fragmentShader=enamelShader+shader.fragmentShader
            .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n if(airPattern>=0)metalnessFactor=mix(metalnessFactor,.15,vAirframe.w);')
            .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n if(airPattern>=0)roughnessFactor=mix(roughnessFactor,.43,vAirframe.w*.88);')
            .replace('#include <color_fragment>',
            '#ifdef USE_COLOR_ALPHA\n diffuseColor *= vec4(enamel(vColor.rgb),vColor.a);\n#elif defined(USE_COLOR)\n diffuseColor.rgb *= enamel(vColor.rgb);\n#endif');
    };
    material.customProgramCacheKey=()=>AIRFRAME_REVISION;
}
export function setAirframeFinish(material:T.Material, body?:T.Color, accent?:T.Color) {
    const ink=inks.get(material);
    if(!ink)return false;
    const design=fleet[material.userData.airframeDesign];
    ink.stock.value=!(body && accent);
    if(body && accent){ink.body.copy(body);ink.accent.copy(accent);}
    else {ink.body.set(design.body);ink.accent.set(design.accent);}
    return true;
}
// The two silver intake collars are authored in the stationary joint of the
// supplied tiltrotor. Their bind-space coordinates coincide with the rotating
// nacelles. Rebind just those islands so they stay on the intakes during VTOL.
export function bindTiltrotorCollars(root:T.Group){
    const point=new T.Vector3();
    root.updateMatrixWorld(true);
    let moved=0;
    root.traverse(mesh=>{
        if(!(mesh instanceof T.SkinnedMesh))return;
        const {position,skinIndex,skinWeight}=mesh.geometry.attributes;
        const {bones}=mesh.skeleton;
        const shell=bones.findIndex(b=>b.name==='static_shell');
        const left=bones.findIndex(b=>b.name==='nacelle_tilt_-1');
        const right=bones.findIndex(b=>b.name==='nacelle_tilt_1');
        if(shell<0 || left<0 || right<0 || !skinIndex || !skinWeight)return;
        mesh.skeleton.update();
        for(let i=0;i<position.count;i++){
            if(skinIndex.getX(i)!==shell || skinWeight.getX(i)<.999)continue;
            mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
            if(Math.abs(Math.abs(point.x)-7.5)>.63 || Math.abs(point.y-3.05)>.61 ||
                Math.abs(point.z+1.42)>.22)continue;
            skinIndex.setX(i, point.x<0?left:right);
            moved++;
        }
        if(moved)skinIndex.needsUpdate=true;
    });
    return moved;
}
export function finishAirframe(scene: T.Group, meta: AssetMeta) {
    if (meta.id==='tiltrotor_rescue_vtol')bindTiltrotorCollars(scene);
    if (!Object.hasOwn(fleet,meta.id)) return;
    const metalSkin = ['delta_interceptor_jet','forward_swept_test_jet','f16_fighting_falcon','l39_albatros','p51d_mustang'].includes(meta.id);
    const [width,height,length]=meta.bounds.size,[minX,minY,minZ]=meta.bounds.min;
    const point=new T.Vector3(), unit=(v:number)=>Math.round(T.MathUtils.clamp(v,0,1)*65535);
    scene.updateMatrixWorld(true);
    scene.traverse(mesh=>{
        if (!(mesh instanceof T.Mesh) || mesh.material.name!=='E12_SHARED_SURFACE') return;
        const geometry=mesh.geometry, uv=geometry.getAttribute('uv'), vertices=geometry.getAttribute('position');
        if (!uv || !geometry.getAttribute('color')) return;
        if(mesh instanceof T.SkinnedMesh)mesh.skeleton.update();
        const coords=new Uint16Array(vertices.count*4);
        for(let i=0;i<vertices.count;i++){
            mesh.getVertexPosition(i,point).applyMatrix4(mesh.matrixWorld);
            coords[i*4]=unit((point.x-minX)/width);coords[i*4+1]=unit((point.y-minY)/height);
            coords[i*4+2]=unit((point.z-minZ)/length);
            const u=uv.getX(i), v=uv.getY(i);
            // The foil and fuselage of the two experimental jets use brushed
            // aluminium in the atlas. Leave low gear, lenses and rubber intact.
            const painted=v<.25 && (u<.25 || metalSkin && u<.5 && point.y>minY+height*.29);
            coords[i*4+3]=painted?65535:0;
        }
        geometry.setAttribute('airframeCoord',new T.Uint16BufferAttribute(coords,4,true));
        mesh.material.userData.airframeDesign=meta.id;
        bindAirframeFinish(mesh.material);
    });
}

/** Install replacement blades on the moving source pivot. Some distant files
 * already batch their blades into a skinned mesh. Keep that driven surface. */
export function installEquipment(scene: T.Group, kit: T.Group) {
    const retired = new Set<T.BufferGeometry>();
    const blades: T.Mesh[] = [];
    kit.traverse(node => { if (node instanceof T.Mesh && node.name.startsWith('Shaft__')) blades.push(node); });
    for (const blade of blades) {
        const pivot = scene.getObjectByName(blade.name.slice('Shaft__'.length));
        const replaced: T.Mesh[] = [];
        pivot?.traverse(node => { if (node instanceof T.Mesh && !(node instanceof T.SkinnedMesh)) replaced.push(node); });
        if (pivot && replaced.length) {
            for (const mesh of replaced) { mesh.removeFromParent(); retired.add(mesh.geometry); }
            pivot.add(blade);
        } else {
            blade.removeFromParent();
            if (blade instanceof T.Mesh) {
                retired.add(blade.geometry);
                for (const m of Array.isArray(blade.material)?blade.material:[blade.material]) m.dispose();
            }
        }
    }
    scene.add(kit);
    scene.traverse(node => { if (node instanceof T.Mesh) retired.delete(node.geometry); });
    for (const g of retired) g.dispose();
}
