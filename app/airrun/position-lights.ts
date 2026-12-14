import * as T from 'three';
import { Blocks } from './voxel-batch';
import type { AssetMeta } from './types';

// Anchor the glass, fairings and lamps on the authored sockets, including the
// extra pair on biplanes. Rotor tips and swept surfaces without sockets stay bare.
export class PositionLights {
    readonly lamps=new Blocks(40);
    private mounts:{x:number;y:number;z:number;side:number}[]=[];
    private phase=-1;
    constructor(root:T.Object3D,meta:AssetMeta,surface:readonly T.Vector3[]){
        for(const [id,[x,y,z]] of Object.entries(meta.sockets)){
            if(!id.startsWith('nav_') && id!=='tail_beacon')continue;
            this.mounts.push({x,y,z,side:id==='tail_beacon'?0:Math.sign(x)});
        }
        // The two rotorcraft without light sockets need a different mounting
        // point. Choose a real cabin vertex on each side, below the rotors.
        if(!this.mounts.length && surface.length){
            const [,eyeY,eyeZ]=meta.sockets.pilot_eye;
            const inverse=root.matrix.clone().invert();
            const local=surface.map(point=>point.clone().applyMatrix4(inverse));
            for(const side of [-1,1]){
                const target=new T.Vector3(side*1.65,eyeY-.36,eyeZ+1.8);
                let nearest=local[0];
                for(const vertex of local)
                    if(vertex.distanceToSquared(target)<nearest.distanceToSquared(target))nearest=vertex;
                this.mounts.push({x:nearest.x,y:nearest.y,z:nearest.z,side});
            }
        }
        this.lamps.mesh.name='Navigation lights';
        this.lamps.mesh.material.toneMapped=false;
        root.add(this.lamps.mesh);
    }
    update(time:number,reduced:boolean,night:number){
        const t=(time%1.85);
        const pulse=!reduced && (t<.085 || t>.22 && t<.294);
        const phase=Number(pulse)+2*Number(night>.4);
        if(this.phase===phase)return;
        this.phase=phase;
        const b=this.lamps;
        b.mesh.count=0;
        for(const {x,y,z,side} of this.mounts){
            const glass=side<0?0xff3945:side>0?0x09ff92:0xff653e;
            const r=night>.4?.165:.135;
            b.box(x,y,z,.19,.108,side?.51:.21,0x253348);
            b.box(x,y+.05,z,.15,.084,side?.45:.18,0xabc0c9);
            b.box(x+side*.065,y+.06,z+.025,r,r,.26,glass);
            b.box(x+side*.035,y+.052,z+.207,.095,.105,.075,0xfff8d4);
            if(pulse) b.box(x,y+.11,z+.17,r*1.18,r*1.3,.18,0xfffcee);
        }
        b.commit();
    }
    dispose(){this.lamps.mesh.removeFromParent();this.lamps.dispose();}
}
