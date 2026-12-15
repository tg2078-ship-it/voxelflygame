import * as T from 'three';
import { gunzipSync } from 'three/addons/libs/fflate.module.js';
import triangleCounts from './skyline-index.json';
import type { AssetMeta, Placement, Settings } from './types';
import type { ModelLibrary } from './assets';

const counts:Readonly<Record<string,number>>=triangleCounts;
const profiles={
    balanced:{range:232,angle:.107},
    high:{range:395,angle:.065},
    ultra:{range:640,angle:.04},
};

/** This is a render-only LOD. Never substitute it for a collision asset,
 * motion clip, the loading barrier, a hangar shot or a collectible. */
export function distantSilhouette(meta:AssetMeta,p:Placement,level:0|1|2|3,range:number,
    speed:number,quality:Settings['quality']){
    const cost=counts[meta.id];
    if(!cost || p.move || p.role==='advert')return false;
    const {size}=meta.bounds,profile=profiles[quality];
    const diameter=Math.max(size[0]*p.sx,size[1]*p.sy,size[2]*p.sz);
    if(range<profile.range || diameter>range*profile.angle)return false;
    if(p.collision && range<speed*4.25+diameter+48)return false;
    const native=meta.renderCosts?.[('lod'+level) as 'lod0'|'lod1'|'lod2'|'lod3']?.triangles;
    return !!native && native>cost*1.5;
}

// Compact little-endian position, colour and index streams. Position uses the
// original frame, so both foot contact and centre survive quantisation.
export function decodeSilhouette(value:string,meta:AssetMeta){
    if(value.length>80000)throw Error('Skyline mesh too large');
    const packed=Uint8Array.from(atob(value),c=>c.charCodeAt(0));
    const view=new DataView(packed.buffer),verts=view.getUint16(0,true),count=view.getUint16(2,true);
    if(verts<3 || count<3 || count%3!==0 || count>4608 || packed.length!==4+9*verts+2*count)
        throw Error('Invalid skyline layout');
    const {min,size}=meta.bounds;
    const position=new Float32Array(verts*3),color=new Uint8Array(verts*3),index=new Uint16Array(count);
    for(let i=0;i<position.length;i++){
        position[i]=min[i%3]+size[i%3]*(view.getUint16(4+i*2,true)/65535);
        const x=packed[4+verts*6+i];
        color[i]=Math.round(x*x/255);
    }
    for(let i=0;i<count;i++){
        const id=view.getUint16(4+9*verts+i*2,true);
        if(id>=verts)throw Error('Invalid skyline index');
        index[i]=id;
    }
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.BufferAttribute(position,3));
    geometry.setAttribute('color',new T.Uint8BufferAttribute(color,3,true));
    geometry.setIndex(new T.BufferAttribute(index,1));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
    return geometry;
}

/** Fetch a district once, separately from critical GLB traffic. Keep encoded
 * silhouettes here. The world owns decoded buffers and its normal LRU evicts
 * them. A missing or stale optional pack leaves the normal source LOD intact. */
export class DistantMeshes {
    readonly material=new T.MeshLambertMaterial({name:'Horizon',vertexColors:true,flatShading:true});
    private requested=new Set<string>();
    private packs=new Map<string,Record<string,string>>();
    private disposed=false;
    constructor(private catalog:Pick<ModelLibrary,'download'>, private refresh:()=>void){}
    private async load(category:string){
        this.requested.add(category);
        try{
            let bytes=await this.catalog.download('/atelier/'+category+'.json.gz',category);
            if(this.disposed)return;
            if(bytes[0]===31 && bytes[1]===139)bytes=gunzipSync(bytes);
            const pack=JSON.parse(new TextDecoder().decode(bytes));
            if(!pack || typeof pack!=='object' || Array.isArray(pack))return;
            this.packs.set(category,pack);
            this.refresh();
        }catch{
            // No retry loop on hosts which only ship the standard GLB set.
        }
    }
    geometry(meta:AssetMeta){
        if(this.disposed || !counts[meta.id])return;
        const {category,id}=meta;
        if(!this.requested.has(category))void this.load(category);
        const pack=this.packs.get(category);
        if(!pack || typeof pack[id]!=='string')return;
        try {
            const geometry=decodeSilhouette(pack[id],meta);
            if(geometry.index!.count===counts[id]*3)return geometry;
            geometry.dispose();
        }catch{
            // Quarantine just that entry, not the rest of this region.
        }
        delete pack[id];
    }
    dispose(){
        this.disposed=true;
        this.packs.clear();
        this.requested.clear();
        this.material.dispose();
    }
}
