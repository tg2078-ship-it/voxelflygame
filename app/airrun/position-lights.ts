import * as T from 'three';
import { measuredStations } from './flight-mounts';
import { Blocks } from './voxel-batch';
import type { AssetMeta } from './types';

// Anchor the glass, fairings and lamps on the authored sockets, including the
// extra pair on biplanes. Rotor tips and swept surfaces without sockets stay bare.
export class PositionLights {
    readonly lamps=new Blocks(72);
    private mounts:{x:number;y:number;z:number;side:number}[]=[];
    private phase=-1;
    constructor(root:T.Object3D,meta:AssetMeta,surface:readonly T.Vector3[]){
        for(const [id,[x,y,z]] of Object.entries(meta.sockets)){
            if(!id.startsWith('nav_') && id!=='tail_beacon')continue;
            this.mounts.push({x,y,z,side:id==='tail_beacon'?0:Math.sign(x)});
        }
        const tip = measuredStations(meta.id).tip;
        if (tip) for (const side of [-1, 1]) {
            this.mounts.push({x: side*tip[0], y: tip[1], z: tip[2], side});
        }
        // Rotorcraft without light sockets need a different mounting
        // point. Choose a real cabin vertex on each side, below the rotors.
        if(!this.mounts.some(m => m.side !== 0) && surface.length){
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
        const t = time % 1.85;
        // A double wing strobe, followed by the single red anti-collision
        // beacon. Quantise the afterglow so idle frames need no GPU uploads.
        const flash = (age: number) => reduced || age < 0 || age >= .18 ? 0 : age < .075 ? 2 : 1;
        const pulse = Math.max(flash(t), flash(t-.235)), beacon = flash(this.mounts.length > 1 ? t-.82 : t);
        const phase = pulse + 3*beacon + 9*Number(night>.4);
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
            // Recessed reflector, lens cap and paired retaining bands.
            b.box(x+side*.045,y+.08,z-.14,.13,.084,.057,0x344355);
            b.box(x+side*.07,y+.126,z+.015,.084,.027,.138,side<0?0xffa8a3:side>0?0xa2fee0:0xffa174);
            for(const dz of [-.105,.156]) b.box(x+side*.065,y+.067,z+dz,.156,.138,.016,0x8d9ea5);
            const light = side ? pulse : beacon;
            if (light) {
                const size = r*(light === 2 ? 1.28 : .82);
                b.box(x,y+.11,z+.17,size,size,.18,side ? 0xfffcee : 0xff7752);
                if (light === 2) b.box(x,y+.11,z+.17,.055,size*1.65,.055,0xfffcee);
            }
        }
        b.commit();
    }
    dispose(){this.lamps.mesh.removeFromParent();this.lamps.dispose();}
}
