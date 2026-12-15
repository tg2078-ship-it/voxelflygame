import * as T from 'three';
import type { AssetMeta, Placement } from './types';
import { hash } from './data';

// The grove on a distant hillside occupies only a few pixels. Give its crown
// a real, faceted profile at that size rather than drawing each needle. Native
// rigs are still used at the edge of the course and throughout the gallery.
const species = ['pine_tree_single','pine_cluster','snowy_fir_cluster','decorative_tree','orchard_windbreak'] as const;
type Species = typeof species[number];
export function hasCanopy(p: Placement): p is Placement & {model: Species} {
    return !p.collision && p.role === 'landscape' && species.includes(p.model as Species);
}

export function canopyGeometry(kind: Species) {
    const positions: number[] = [], colors: number[] = [], indices: number[] = [];
    const c = new T.Color();
    function vertex(x: number, y: number, z: number, tint: number, shade: number) {
        positions.push(x,y,z);
        c.setHex(tint).multiplyScalar(shade);
        colors.push(c.r,c.g,c.b);
    }
    // Four-sided offset frusta. Adjacent tiers overlap and the lower canopy
    // is in shade. The cap of the last tier catches the sunset.
    function tier(x: number, bottom: number, z: number, width: number, height: number,
        depth: number, ratio: number, color: number, drift=0, cap=false) {
        const first=positions.length/3;
        for (const [dx,dz] of [[-1,1],[1,1],[1,-1],[-1,-1]]) {
            vertex(x+dx*width*.5,bottom,z+dz*depth*.5,color,.65);
            vertex(x+dx*width*ratio*.5+drift,bottom+height,z+dz*depth*ratio*.5,color,1.18);
        }
        for(let i=0;i<8;i+=2) {
            const l=first+i,r=first+(i+2)%8;
            indices.push(l,r,r+1,l,r+1,l+1);
        }
        if(cap) indices.push(first+1,first+3,first+5,first+1,first+5,first+7);
        indices.push(first,first+4,first+2,first,first+6,first+4);
    }
    function fir(x:number,z:number,h:number,w:number,frost:boolean) {
        tier(x,0,z,w*.15,h*.65,w*.14,.65,0x664739);
        for (let j=0;j<4;j++) {
            const t=j/4,spread=w*(1-t*.78);
            const tint=frost?[0x285363,0x8bafb4,0xc4dfeb,0xedf8fa][j]:[0x143f3c,0x205849,0x39735a,0x589069][j];
            tier(x,h*(.19+t*.77),z,spread,h*(j===3?.2325:.34),spread*.91,j===3?.11:.6,tint,(j%2?1:-1)*w*.045,j===3);
        }
    }
    function orchard(x:number,z:number,h:number,w:number) {
        tier(x,0,z,w*.16,h*.66,w*.17,.74,0x654130);
        tier(x,.36*h,z,w*.93,.36*h,w,.85,0x337153,.02*w,true);
        tier(x-.18*w,.56*h,z+.12*w,w*.64,.27*h,w*.72,.81,0x5a914d,0,true);
        tier(x+.21*w,.53*h,z-.04*w,w*.61,.37*h,w*.65,.76,0x7ea747,0,true);
        tier(x,.75*h,z-.12*w,w*.58,h*.25,w*.54,.78,0x9bb853,0,true);
    }
    if(kind==='pine_tree_single') fir(0,0,1,.61,false);
    else if(kind==='decorative_tree') orchard(0,0,1,1);
    else if(kind==='orchard_windbreak'){
        orchard(-.34,0,.84,.31); orchard(0,.08,1,.39); orchard(.32,-.07,.76,.37);
    } else {
        const frost=kind==='snowy_fir_cluster';
        fir(.03,-.23,1,.55,frost); fir(-.28,.15,.72,.42,frost); fir(.29,.22,.86,.48,frost);
        fir(-.09,.32,.47,.30,frost);
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    g.setIndex(indices);
    g.computeBoundingBox();
    const b=g.boundingBox!,cen=b.getCenter(new T.Vector3()),size=b.getSize(new T.Vector3());
    g.translate(-cen.x,-b.min.y,-cen.z);
    g.scale(1/size.x,1/size.y,1/size.z);
    g.computeVertexNormals();
    g.computeBoundingSphere();
    return g;
}

export class Canopy {
    readonly root=new T.Group();
    readonly stands=new Map<Species,T.InstancedMesh<T.BufferGeometry,T.MeshLambertMaterial>>();
    private wind={value:new T.Vector2()};
    private material=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
    private unit=new T.Object3D();
    private tint=new T.Color();
    constructor(parent:T.Group) {
        parent.add(this.root);
        this.material.name='Hillside canopy';
        this.material.onBeforeCompile=shader=>{
            shader.uniforms.uCanopy=this.wind;
            shader.vertexShader='uniform vec2 uCanopy;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
                #include <begin_vertex>
                float phase=instanceMatrix[3].x*.39+instanceMatrix[3].z*.09817477;
                transformed.x+=sin(uCanopy.x+phase)*uCanopy.y*position.y*position.y;
            `);
        };
    }
    rebuild(placements:Placement[],catalog:Map<string,AssetMeta>,origin:number) {
        const sets=new Map<Species,Placement[]>();
        for(const p of placements) if(hasCanopy(p) && catalog.has(p.model)) {
            const group=sets.get(p.model)??[];
            group.push(p);
            sets.set(p.model,group);
        }
        for(const [kind,m] of this.stands) m.visible=sets.has(kind);
        for(const [kind,stand] of sets) {
            let m=this.stands.get(kind);
            if(!m || m.instanceMatrix.count<stand.length) {
                const g=m?.geometry??canopyGeometry(kind);
                if(m) { m.removeFromParent();m.dispose(); }
                m=new T.InstancedMesh(g,this.material,Math.max(32,T.MathUtils.ceilPowerOfTwo(stand.length)));
                m.name='Hillside '+kind;
                this.stands.set(kind,m);this.root.add(m);
            }
            const {min,max,size}=catalog.get(kind)!.bounds;
            m.count=stand.length;
            for(let i=0;i<stand.length;i++) {
                const p=stand[i],cos=Math.cos(p.yaw),sin=Math.sin(p.yaw);
                const x=(min[0]+max[0])*.5*p.sx,z=(min[2]+max[2])*.5*p.sz;
                this.unit.rotation.y=p.yaw;
                this.unit.scale.set(size[0]*p.sx,size[1]*p.sy,size[2]*p.sz);
                this.unit.position.set(p.x+cos*x+sin*z,p.y+min[1]*p.sy,origin-p.z-sin*x+cos*z);
                this.unit.updateMatrix();
                m.setMatrixAt(i,this.unit.matrix);
                const seed=hash(p.x*173+p.z);
                m.setColorAt(i,this.tint.setRGB(.76+seed*.38,.79+seed*.28,1.06-seed*.31));
            }
            m.instanceMatrix.needsUpdate=true;
            m.instanceColor!.needsUpdate=true;
            m.computeBoundingSphere();
            m.boundingSphere!.radius+=2;
        }
    }
    update(offset:number,time:number,wind:number) {
        this.root.position.z=offset;
        this.wind.value.set(time*1.45, .018+.024*Math.min(1,wind));
    }
    dispose() {
        for(const m of this.stands.values()) {m.geometry.dispose();m.dispose();}
        this.stands.clear();
        this.material.dispose();
        this.root.removeFromParent();
    }
}
