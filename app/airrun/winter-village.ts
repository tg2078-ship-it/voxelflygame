import { Blocks } from './voxel-batch';
import { hash } from './data';
import { renderedTerrainHeight } from './world-ground';
import type { FlightSimulation } from './simulation';

const ice=0xd3ecff, cream=0xfff3cc, pine=0x185954, red=0xb8334b;
type Lot = {x:number;y:number;z:number;side:number;index:number};

/** All lights and articulated village scenery share a single draw call. */
export class WinterVillage {
    readonly batch=new Blocks(1200);
    private cell=-1;
    private lots:Lot[]=[];
    private layout(s:FlightSimulation,cell:number) {
        this.cell=cell;
        this.lots=[];
        for(let i=Math.max(1,cell);i<=cell+6;i++) {
            for(const side of [-1,1]) {
                const z=i*88+hash(i*7+side)*25;
                for(const offset of [47,68,86]) {
                    const x=side*offset;
                    if(s.encounters.some(e=>e.placements.some(p=>{
                        if(Math.abs(p.z-z)>80) return false;
                        const size=s.config.catalog.get(p.model)?.bounds.size;
                        return !!size && Math.hypot(p.x-x,p.z-z)<12+Math.hypot(size[0]*p.sx,size[2]*p.sz)*.5;
                    }))) continue;
                    const y=Math.max(.15,renderedTerrainHeight(x,z,'ice',s.config.seed));
                    this.lots.push({x,y,z,side,index:i});
                    break;
                }
            }
        }
    }
    draw(s:FlightSimulation,t:number,detail:boolean) {
        const cell=Math.floor(s.z/88),b=this.batch;
        if(this.cell!==cell) this.layout(s,cell);
        b.mesh.count=0;
        const gate=s.dispatch?.stage===2?s.post.ahead(s.encounters,s.z):undefined;
        const workshop=gate && this.lots.reduce<Lot|undefined>((best,l)=>
            !best||Math.abs(l.z-gate.z)<Math.abs(best.z-gate.z)?l:best,undefined);
        for(const lot of this.lots) {
            const {x,y,z,side,index}=lot, dz=s.z-z;
            if(dz>35 || dz< (detail?-530:-365)) continue;
            const star=lot===workshop;
            const wall=star?red:[0x923641,0x955338,0x286774][index%3];
            b.box(x,y-2,dz,21,5,23,0x829dbc);
            b.box(x,y+.6,dz,21,.8,23,ice);
            b.box(x,y+5,dz,13,8,13,wall);
            for(let i=0;i<6;i++) {
                b.box(x,y+9.4+i*.98,dz,16-i*2.3,1.14,15,ice);
                b.box(x,y+9+i*.98,dz+7.45,12-i*2,.96,.35,wall);
                b.box(x,y+9+i*.98,dz+7.7,1.1,.96,.36,0x613541);
            }
            b.box(x+4,y+13,dz-3,2,5,2,0x753742);
            b.box(x+4,y+15.6,dz-3,2.4,.64,2.4,ice);
            b.box(x,y+3,dz+6.5,2.3,4,.42,0x50343c);
            for(const k of [-1,1]) {
                for(const row of [3.6,7]) {
                    b.box(x+k*4,y+row,dz+6.54,2.25,2,.24,cream);
                    b.box(x+k*4,y+row,dz+6.7,.24,2,.12,wall);
                    b.box(x-side*6.55,y+row,dz+k*3,.28,1.97,2.1,0xffb350);
                }
            }
            for(let i=0;i<9;i++) b.box(x-6+i*1.5,y+8.55,dz+7.6,.67,.6,.6,
                [0xff5552,0xffe198,0x77f5d5][(i+index+Math.floor(t*1.5))%3]);
            const tx=x-side*8;
            b.box(tx,y+3,dz+7,1,4,1,0x714334);
            for(let k=0;k<5;k++) {
                b.box(tx,y+4+1.72*k,dz+7,6-k,2.4,6-k,pine,0,k*.44);
                b.box(tx,y+5.1+1.72*k,dz+7,5.9-k,.38,5.9-k,ice,0,k*.44);
                b.box(tx+Math.sin(k*2),y+4+1.72*k,dz+10-k*.48,.61,.61,.61,k%2?red:cream);
            }
            b.box(tx,y+13,dz+7,1.36,1.36,.78,0xffcc52,.785);
            if(star) for(let i=0;i<8;i++) b.box(x,y+21+Math.sin(t*3),dz,1,8,.96,0xffd361,i*.78);
            if(detail || dz>-165) {
                const cx=x+side*5;
                b.box(cx,y+2.3,dz+9,2.44,2.6,2.4,ice);
                b.box(cx,y+4.2,dz+9,1.77,1.76,1.77,ice);
                b.box(cx,y+4.2,dz+10,.37,.35,.85,0xff8844);
                b.box(cx,y+3.5,dz+9,2,.4,2,red);
                b.box(cx,y+5.1,dz+9,2.37,.32,2.3,0x203450);
                b.box(cx,y+5.64,dz+9,1.59,1,1.59,0x203450);
                b.box(cx+1.9,y+3.42+.6*Math.sin(t*5),dz+9,2.4,.21,.21,0x6c4433,.5+.72*Math.sin(t*5));
            }
        }
        b.commit();
    }
}
