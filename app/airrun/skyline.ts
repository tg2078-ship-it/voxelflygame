import type { ThemeId } from './types';
import { hash } from './data';
import { Blocks } from './voxel-batch';
import { renderedTerrainHeight } from './world-ground';
import type { FlightSimulation } from './simulation';

// Far enough from the racing line to stay below the contrast of live gates.
// Rebuild only as a street block or a lighting threshold crosses the camera.
export class Skyline {
    readonly blocks=new Blocks(1280);
    private key='';
    private origin=0;
    update(sim:FlightSimulation) {
        const mesh=this.blocks.mesh;
        const cell=Math.floor(sim.z/72), night=sim.weather.night>.42;
        const key=[sim.config.seed,sim.theme,sim.variant,cell,night].join('-');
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
                    const sector=sim.encounters.find(e=>e.start<=z && e.start+e.length>z);
                    const theme=sector?.theme??sim.theme, variant=sector?.variant??sim.variant;
                    const y=renderedTerrainHeight(x,z,theme,sim.config.seed,variant);
                    const h=(45+hash(salt+4)*88)*(block%5===0?1.24:1);
                    if(theme==='city'||theme==='korea' && variant===0)this.tower(x,y,z,h,salt,night);
                    else if(hash(salt+71)>.24)this.ridge(x,Math.max(0,y),z,h,salt,theme,variant,night);
                }
            }
            this.blocks.commit();
        }
        mesh.position.z=sim.z-this.origin;
    }
    private ridge(x:number,y:number,z:number,height:number,salt:number,theme:ThemeId,variant:number,night:boolean) {
        const b=this.blocks,d=this.origin-z;
        const frozen=theme==='ice'||theme==='aurora';
        const coast=theme==='coast'||theme==='korea' && variant===3;
        const desert=theme==='desert',lava=theme==='volcano';
        const low=theme==='farm'||theme==='village'||theme==='korea' && variant===2;
        const temple=theme==='landmark'||theme==='korea' && variant===1;
        const falls=theme==='waterfall'||theme==='river';
        // Independent clusters with a low saddle, a high asymmetric shoulder
        // and distinct strata. All foundations stay well beyond the corridor.
        const h=height*(low?.24:coast?.45:frozen?.91:.62);
        const width=29+hash(salt+77)*19;
        const rock=night?0x243152:frozen?0x7397b2:desert?0xb37456:lava?0x524353:coast?0x6a7c81:0x597271;
        const ledge=night?0x36486b:frozen?0xa4cce0:desert?0xe3a474:lava?0x674f55:0x728787;
        const cap=night?0x466680:frozen?0xe8f9ff:desert?0xf7c482:lava?0x383949:low?0xa2b466:0x5b926e;
        const bias=Math.sign(x)*(hash(salt+8)-.55);
        for(let j=0;j<5;j++){
            const w=width*(1-j*(desert?.055:.14)),r=j===0?32:0;
            b.box(x+bias*4*j,y+(j+.5)*h/5-r*.5,d,w,h/5+r+.12,w*.96,j%2?ledge:rock);
            if(desert||frozen)b.box(x+bias*4*j,y+(j+1)*h/5,d,w+1.1,.92,w*.96+1,j===4?cap:ledge);
        }
        const top=y+h,u=x+bias*16;
        b.box(u,top,d,width*(desert?.82:.47),2,width*(desert?.79:.45),cap);
        if(temple && hash(salt+66)>.34){
            for(let i=0;i<4;i++){
                const w=19-i*2.8;
                b.box(u,top+i*7+4,d,w,7,w,0xac6251);
                b.box(u,top+i*7+5,d,w+.2,1.8,w+.2,night?0xffc164:0xf8dfac);
                b.box(u,top+i*7+7,d,w+7,1.8,w+7,0x293e4e);
                b.box(u,top+i*7+8,d,w+3,1,w+3,0x356165);
            }
            b.box(u,top+32,d,1.3,9,1.3,0xe7aa56);
        } else if(falls && hash(salt+32)>.4){
            for(let i=-1;i<=1;i++){
                const v=top-2-Math.abs(i)*6;
                b.box(u+i*4,v-(h+27)*.5,d+width*.5,4,h+27,3,i===0?0x83ccdf:0x5fb2ce);
                b.box(u+i*4,v,d+width*.25,4,2,width*.55,0xc2eef5);
                b.box(u+i*4,v-h*.33,d+width*.5+1.6,.9,h*.61,1,0xc8f5f7);
            }
        } else if(lava||frozen||desert) {
            for(let i=0;i<6;i++){
                const q=hash(salt+16+i*81),v=h*(.3+q*.82);
                const px=u+(i-2.5)*6;
                b.box(px,y+v*.5-9,d+17,9,v+18,10,i%2?rock:ledge);
                b.box(px,y+v,d+17,9.4,2,10.5,cap);
                if(lava)b.box(px+1,y+v*.77,d+22.1,1.3,v*.45,.5,i%2?0xfb7938:0xb84f3c);
            }
        } else {
            for(let i=-1;i<=1;i++){
                const px=u+i*width*.16,r=hash(salt+i*79+18)*6+7;
                b.box(px,top+3,d,1.4,7,1.4,0x534740);
                for(let j=0;j<3;j++){
                    const w=r*(.92-j*.22);
                    b.box(px,top+5+r*j*.31,d,w,r*.39,w,night?0x22374a:[0x29575a,0x31695d,0x53906b][j]);
                }
            }
        }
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
