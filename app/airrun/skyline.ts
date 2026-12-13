import { hash } from './data';
import { Blocks } from './voxel-batch';
import { renderedTerrainHeight } from './world-ground';
import type { FlightSimulation } from './simulation';

// Far enough from the racing line to stay below the contrast of live gates.
// Rebuild only as a street block or a lighting threshold crosses the camera.
export class Skyline {
    readonly blocks=new Blocks(1000);
    private key='';
    private origin=0;
    update(sim:FlightSimulation) {
        const mesh=this.blocks.mesh;
        if(sim.theme!=='city' && !(sim.theme==='korea' && sim.variant===0)) {
            mesh.visible=false;
            return;
        }
        const cell=Math.floor(sim.z/72), night=sim.weather.night>.42;
        const key=sim.theme+'-'+cell+'-'+night;
        mesh.visible=true;
        if(this.key!==key) {
            this.key=key;
            this.origin=cell*72;
            mesh.count=0;
            for(let block=cell;block<=cell+14;block++) {
                for(const side of [-1,1]) {
                    const salt=sim.config.seed+block*137+side*33;
                    if(hash(salt)<.13) continue;
                    const z=block*72+hash(salt+8)*18;
                    const x=side*(132+hash(salt+3)*66);
                    const y=renderedTerrainHeight(x,z,sim.theme,sim.config.seed);
                    const h=(45+hash(salt+4)*88)*(block%5===0?1.24:1);
                    this.tower(x,y,z,h,salt,night);
                }
            }
            this.blocks.commit();
        }
        mesh.position.z=sim.z-this.origin;
    }
    private tower(x:number,y:number,z:number,h:number,seed:number,night:boolean) {
        const b=this.blocks,d=this.origin-z;
        const k=Math.floor(hash(seed+6)*4),w=26+hash(seed+2)*16;
        const glass=night?0x29465b:[0x607d91,0x729299,0x858b9f,0x557883][k];
        const shade=night?0x1e324c:0x476272;
        const frame=night?0x4b677a:0xa2b6bb;
        const lit=night?(k%2?0x83ddd4:0xffda97):0xb5cbd0;
        b.box(x,y+h*.5-5,d,w,h+10,31,glass);
        b.box(x,y+h*.5-4,d,w+1,h+8,20,shade);
        b.box(x,y+h,d,w+1.4,2.6,32,frame);
        if(k===0) {
            for(let i=0;i<4;i++) b.box(x,y+h+3+i*5,d,w*(.8-.13*i),5,27-i*4,shade);
            b.box(x,y+h+29,d,1.6,25,1.6,frame);
            b.box(x,y+h+42,d,2.1,2,2.1,0xff7853);
        } else if(k===1) {
            for(const side of [-1,1]) b.box(x+side*w*.41,y+h+6,d,5,22,17,shade);
            b.box(x,y+h+17,d,w,3,17,lit);
        } else {
            b.box(x-w*.22,y+h*.42,d+12,w*.36,h*.88,22,frame);
            b.box(x+w*.28,y+h*.54,d+11,w*.21,h*1.13,18,shade);
        }
        for(let index=0;index<8;index++) {
            const cy=y+h*(.13+index*.105);
            const color=hash(seed+37*index)<(night?.47:.22)?lit:frame;
            if(k<2) {
                b.box(x,cy,d+15.6,w*.91,1.9,.55,color);
                b.box(x-Math.sign(x)*w*.51,cy,d,1,2,25,color);
            } else b.box(x-Math.sign(x)*w*.51,cy,d,1,2,25,color);
        }
        if(k===3) b.box(x,y+h*.9,d+23,3,h*.31,.62,lit);
    }
}
