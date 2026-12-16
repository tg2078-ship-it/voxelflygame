import { flyby } from './festival-flyby';
import { REGIONAL_FLIGHTS } from './sky-events';
import { Skyline } from './skyline';
import { ExpressView } from './express-view';
import { WinterVillage } from './winter-village';
import { Blocks } from './voxel-batch';
import * as T from 'three';
import { hash, smooth } from './data';
import type { FlightSimulation } from './simulation';
import type { ThemeId } from './types';

type Traffic = 'birds' | 'balloon' | 'lanterns' | 'kites' | 'cinders';
const SKY: Record<ThemeId, Traffic> = {
    coast:'birds', village:'balloon', city:'kites', ice:'birds', desert:'balloon',
    forest:'birds', farm:'balloon', korea:'kites', river:'birds', landmark:'lanterns',
    aurora:'lanterns', volcano:'cinders', waterfall:'birds',
};

// One bounded instance buffer for the moving silhouettes and one for the
// postage marker. Their geometries are released by FlightFX's root traversal.
export class PostFlightFX {
    readonly root = new T.Group();
    private skyline?:Skyline;
    private village?:WinterVillage;
    private railway?:ExpressView;
    private traffic = new Blocks(192);
    private parade=new Blocks(208).shaded();
    private stamp = new Blocks(48);
    constructor() {
        this.root.add(this.traffic.mesh,this.stamp.mesh,this.parade.mesh);
        this.stamp.mesh.material.transparent=true;
        this.stamp.mesh.material.depthWrite=false;
    }
    private birds(x:number,y:number,z:number,time:number,salt:number,count:number) {
        const b=this.traffic;
        for(let i=0;i<count;i++) {
            const side=i%2===0 ? 1 : -1, rank=Math.ceil(i/2);
            const t=time*(3.6+hash(salt+i)*1.6)+i*1.34;
            const flap=Math.sin(t)*(.28+.21*Math.cos(t*.21))+.16;
            const cx=x+side*rank*6+Math.sin(.17*t)*3;
            const cy=y+rank*1.5+Math.sin(t*.22)*1.8;
            const cz=z+rank*4;
            b.box(cx,cy,cz,1,.85,3.5,0xf5efe1);
            for (const wing of [-1,1]) {
                const a=flap-.32+.14*Math.sin(t-.56);
                const elbowX=cx+wing*2.2*Math.cos(flap), elbowY=cy+2.2*Math.sin(flap);
                b.box((elbowX+cx)*.5,(elbowY+cy)*.5,cz,2.4,.42,1.4,0xf9f8e9,wing*flap);
                b.box(elbowX+wing*1.15*Math.cos(a),elbowY+1.15*Math.sin(a),cz-.4,2.45,.32,1,0x364755,wing*a);
            }
        }
    }
    private balloon(x:number,y:number,z:number,time:number,side:number) {
        const b=this.traffic, dark=side>0?0xad4438:0x326a82;
        for (let tier=0;tier<8;tier++) {
            const w=[4,7,11,15,17,17,14,9][tier];
            const color=tier===4 || tier===1 ? 0xffdfaa : dark;
            b.box(x,y+tier*2.25,z,w,2.26,w*.68,color);
            b.box(x,y+tier*2.25,z,w*.68,2.26,w,color);
            b.box(x,y+tier*2.25,z+w*.5,2.7,2.26,.2,tier===4?dark:0xffc055);
        }
        for (const i of [-1,1]) b.box(x+i*1.45,y-3.4,z,.23,5.1,.28,0x533f36);
        b.box(x,y-2,z,1.6,1.4+Math.sin(time*4)*.45,1.6,0xffcc64);
        b.box(x,y-6,z,4,2.8,3.8,0x825234,.06*Math.sin(time));
        b.box(x,y-5,z,4.3,.55,4,0xdb9a55);
    }
    private fly(theme:ThemeId,x:number,y:number,z:number,t:number,salt:number,detail:boolean) {
        const mode=SKY[theme], b=this.traffic;
        if(mode==='birds') return this.birds(x,y,z,t,salt,detail?7:4);
        if(mode==='balloon') return this.balloon(x,y,z,t,Math.sign(x));
        if(mode==='kites') {
            for(let k=0;k<(detail?4:2);k++) {
                const a=t+k*1.6, cx=x+12*k+3*Math.sin(a), cy=y+5*Math.sin(a*.6);
                b.box(cx,cy,z-k*6,5,5,.4,k%2?0xffc25a:0xcb4334,Math.PI*.25+.15*Math.sin(a));
                b.box(cx,cy,z-k*6+.25,2.2,2.2,.2,0xfff4cc,Math.PI*.25);
                for(let i=0;i<7;i++) b.box(cx+Math.sin(a-i*.7)*i*.37,cy-3-i*1.4,z-k*6,
                    1.1,1.6,.34,i%2?0xe8f4db:0x245679,.28*Math.sin(a-i*.55));
            }
        } else {
            for(let i=0;i<(detail?15:8);i++) {
                const cx=x+(hash(salt+i*93)-.5)*60+Math.sin(t*.6+i)*4;
                const cy=y+hash(salt+i*7)*27+Math.sin(t*.72+i)*3;
                const cz=z+i*4;
                if(mode==='cinders') {
                    b.box(cx,cy,cz,.8,1+hash(salt+i)*3,.8,i%2?0xff762d:0xffcb52,.3*Math.cos(t+i));
                } else {
                    b.box(cx,cy,cz,2.1,3,2.1,theme==='aurora'?0x70f9da:0xff9758);
                    b.box(cx,cy-1,cz,2.2,.46,2.2,0xffeea5);
                    b.box(cx,cy+1.7,cz,2,.42,2,0x414153);
                }
            }
        }
    }
    update(sim:FlightSimulation, motionTime:number, detail:boolean) {
        const reduced=sim.config.settings.reducedMotion, t=reduced ? 0 : motionTime;
        const seed=sim.config.seed;
        if(!this.skyline) {
            this.skyline=new Skyline();
            this.root.add(this.skyline.blocks.mesh);
        }
        this.skyline?.update(sim);
        if(sim.dispatch?.kind==='winter') {
            if(!this.village) {
                this.village=new WinterVillage();
                this.root.add(this.village.batch.mesh,this.village.residents.mesh);
            }
            this.village.draw(sim,t,detail);
            if(!this.railway){
                this.railway=new ExpressView();
                this.root.add(this.railway.batch.mesh);
            }
            this.railway.draw(sim,t,detail);
        } else {
            if (this.village) this.village.batch.mesh.visible=this.village.residents.mesh.visible=false;
            if (this.railway) this.railway.batch.mesh.visible=false;
        }
        this.traffic.mesh.count=0;
        const cell=Math.floor(sim.z/610);
        for(let i=cell;i<=cell+1;i++) {
            const salt=seed+i*719;
            const z=i*610+220+hash(salt)*245;
            if (z<sim.z-60 || z>sim.z+680) continue;
            const theme=sim.encounters.find(e=>e.start<=z && e.start+e.length>z)?.theme ?? sim.theme;
            const side=hash(salt+544)>.5?1:-1;
            // Always above and outboard of all manual and automated flight lines.
            const x=side*(91+hash(salt+29)*32+14*Math.sin(t*.23+salt));
            this.fly(theme,x,83+hash(salt+92)*22+Math.cos(t*.36)*3,sim.z-z,t,salt,detail);
        }
        this.traffic.commit();
        this.parade.mesh.count=0;
        const festival=sim.skyDirector.current;
        if(festival?.stage==='active' || festival?.stage==='telegraph') {
            const fade=festival.stage==='telegraph'?smooth((3-festival.seconds)/2):smooth(festival.seconds/2);
            const b=this.parade;
            const tint=festival.region?REGIONAL_FLIGHTS[festival.region][4]:0xffefd6;
            for(const side of [-1,1]) for(let i=0;i<(detail?9:5);i++) {
                const k=i+side*47, height=sim.y+11+hash(k)*14+45*(1-fade);
                const x=sim.x+side*(19+i*3+5*Math.sin(t*.5+k)),z=-55-i*14;
                if(festival.id==='flock') {
                    const tilt=.6*Math.sin(t*4+k);
                    b.box(x,height,z,.63,.56,2.5,tint);
                    for(const wing of [-1,1]) b.box(x+wing*1.23,height+tilt,z,2.4,.29,.87,0xffd68b,wing*tilt);
                } else if(festival.id==='lantern') {
                    const y=height+Math.sin(t*.7+k)*4;
                    b.box(x,y,z,2.3,3.5,2.3,festival.region?tint:0xff8844,0,k+t*.18);
                    b.box(x,y-1.5,z,2,1,2,0xffea9b,0,k+t*.18);
                } else {
                    const y=height+21-18*((t*.78+hash(k))%1);
                    b.box(x,y,z,1.5,1.5,1.5,tint);
                    b.box(x+side*5,y+4,z,13,.6,.5,0xffb953,side*.67);
                }
            }
        }
        if(sim.festival) flyby(this.parade, sim.festival, sim.z, seed, t);
        this.parade.commit();
        this.stamp.mesh.count=0;
        if((sim.fieldEnabled || sim.dispatch?.marked) && !sim.training && !sim.eRemaining) {
            const mark=sim.post.ahead(sim.encounters,sim.z);
            if(mark) {
                const d=mark.z-sim.z, b=this.stamp;
                const gold=mark.step==='express' || sim.dispatch?.marked, color=gold?0xffbf46:0x83f8df;
                const pulse=reduced ? 0 : .12*Math.sin(4*t);
                const x=mark.x,y=mark.y,z=-d;
                b.mesh.material.opacity=smooth((320-d)/64)*smooth((d-5)/13);
                for (const side of [-1,1]) {
                    for (const v of [-1,1]) {
                        const edge=x+side*(mark.rx+pulse), high=y+v*(mark.ry+pulse);
                        b.box(edge,high-v*.53,z,.26,1.25,.25,color);
                        b.box(edge-side*.53,high,z,1.25,.26,.25,color);
                    }
                    if(gold) for(let j=0;j<3;j++) b.box(x+side*(mark.rx+1.6),y,z-j*2,.47,1.5,.4,color,.44*side);
                }
                // Floating enamel envelope. Leave the centre completely clear.
                const cy=y+mark.ry+2.4+pulse;
                if(sim.dispatch?.kind==='winter') {
                    b.box(x,cy,z,3.2,2.45,2.45,0xc83146);
                    b.box(x,cy+.95,z,3.47,.56,2.63,0xef4951);
                    b.box(x,cy,z,.52,2.54,2.68,color);
                    for(const s of [-1,1]) b.box(x+s*.58,cy+1.49,z,1.27,.35,.58,color,s*.45);
                } else if(sim.dispatch?.clock) {
                    for(let i=0;i<6;i++) for(let j=0;j<3;j++) b.box(x+(i-2.5)*.93,cy+j*.93,z+.22*Math.sin(t*4+i),.94,.94,.3,(i+j)%2?0xfff6e1:0x16294b);
                } else {
                b.box(x,cy,z,5.6,3.45,.42,0x153d4b);
                b.box(x,cy,z+.25,5.1,3,.25,color);
                for(const s of [-1,1]) b.box(x+s*1.2,cy+.35,z+.51,3,.37,.2,0x173346,s*.53);
                }
            }
        }
        this.stamp.commit();
    }
}
