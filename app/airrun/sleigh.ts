import * as T from 'three';
import { Blocks } from './voxel-batch';
import { hash, damp } from './data';

const brass=0xf6af36, gold=0xffda7a, velvet=0xb52137, wine=0x621b35, white=0xfff4dd;
const hide=0xa4572f, hoof=0x412631, spruce=0x147568, leather=0x673831;
const sides=[-1,1];

/** Local forward is -Z, with the pilot at the centre of the normal flight rig.
 * Legs and traces are solved from their moving attachment points each frame. */
export class Sleigh {
    readonly root=new T.Group();
    readonly hull=new Blocks(144);
    readonly rig=new Blocks(240);
    readonly dust=new Blocks(64);
    private gait=0;
    private tilt=0;
    private surge=0;
    constructor() {
        this.root.add(this.hull.mesh,this.rig.mesh,this.dust.mesh);
        this.dust.mesh.material.depthWrite=false;
        this.dust.mesh.material.blending=T.AdditiveBlending;
        this.dust.mesh.material.transparent=true;
        const b=this.hull;
        b.box(0,-.37,1,3.6,.42,3.85,wine);
        b.box(0,-.09,1,3.75,.18,3.93,brass);
        b.box(0,.26,2.4,3.5,1,1.13,velvet);
        b.box(0,.84,2.91,3.85,.18,.28,gold);
        b.box(0,.42,3,2.9,.62,.15,wine);
        b.box(0,.48,3.1,.48,.48,.12,gold,.785);
        b.box(0,.47,-.82,3.75,.96,.3,velvet);
        b.box(0,.98,-.87,3.94,.18,.36,white);
        b.box(0,.24,.48,2.48,.43,1.25,spruce);
        b.box(0,.73,1.05,2.6,1.23,.39,spruce,0,0,.14);
        b.box(0,1.37,1.15,2.74,.18,.48,white);
        for(const s of sides) {
            const x=s*1.63;
            b.box(x,-1.23,.8,.29,.2,5.42,brass);
            b.box(x,-1.32,.83,.32,.07,5.53,white);
            for(const z of [-.38,2.5]) b.box(x,-.85,z,.21,.86,.26,leather,0,0,.3);
            for(let i=0;i<5;i++) {
                const a=i*Math.PI/5;
                b.box(x,-.72-.47*Math.cos(a),-1.92-.5*Math.sin(a),.29,.28,.39,gold,0,0,a);
            }
            for(let i=0;i<10;i++) {
                const z=-1.06+i*.44, h=.77+.065*(i-4)**2;
                b.box(x, h*.5-.07,z,.46,h,.45,i%3===0?0xd72e3c:velvet);
                b.box(x,h-.045,z,.55,.15,.46,gold);
                b.box(x+s*.25,.34,z,.08,.13,.45,wine);
            }
            for(let j=0;j<4;j++) b.box(x+s*.28,.4+j*.09,2.14+.21*j,.08,.24,.21,gold);
            b.box(s*.98,.47,3.12,.36,.34,.18,0xff8d4e);
            b.box(s*.98,.47,3.22,.19,.19,.09,white);
        }
        this.hull.commit();
        this.update(0,0,0,false);
    }
    update(dt:number,roll:number,boost:number,reduced:boolean) {
        this.surge=damp(this.surge,boost,4.6,dt);
        this.tilt=damp(this.tilt,roll,5,dt);
        if (!reduced) this.gait+=dt*(6.2+4.6*this.surge);
        const t=this.gait,b=this.rig, lean=reduced?0:this.tilt;
        this.root.rotation.x=reduced?0:.024*Math.sin(t-.6)+.045*this.surge;
        this.root.position.y=reduced?0:.065*Math.sin(t);
        b.mesh.count=0;
        const sackX=.47+lean*.42;
        for(let i=0;i<5;i++) {
            const size=[1.2,1.48,1.27,.66,.86][i];
            b.box(sackX+.045*i*Math.sin(t-.4*i),.94+.25*i,2.18+.26*this.surge,size,.28,size*.78,
                [wine,velvet,0xdd3f39,brass,velvet][i],-.15*lean);
        }
        for(let i=0;i<3;i++) {
            const x=[-.89,-1.22,1.47][i], z=[2.42,1.54,1.68][i]+.12*this.surge, w=[.89,.61,.65][i];
            b.box(x,.86+w*.42,z,w,w,w,[spruce,0x457dbe,velvet][i]);
            b.box(x,.86+w*.42,z,.15,w+.05,w+.05,gold);
            b.box(x,.86+w*.42,z,w+.03,w+.03,.13,gold);
            for(const s of sides) b.box(x+s*.13,.92+w*.92,z,.28,.1,.15,gold,s*.48);
        }
        for(const side of sides) {
            const a=t+side*.54, x=side*2.88+lean*.52, y=.62+.18*Math.sin(a), z=-3.26-.32*this.surge+.13*side;
            // Two slack leather traces, each carrying four brass bells.
            for(let j=0;j<10;j++) {
                const k=(j+.5)/10, h=.63+(y-.28)*k-(.42-.27*this.surge)*Math.sin(k*Math.PI);
                const cx=1.36*side*(1-k)+x*k, cz=-.95+(z+.36)*k;
                b.box(cx,h,cz,.09,.08,.4,leather,0,-side*.54,.48*(k-.4));
                if(j%3===0) b.box(cx,h-.08+.055*Math.sin(a+j),cz,.18,.19,.18,gold);
            }
            b.box(x,y,z,.88,.86,1.72,hide);
            b.box(x,y+.4,z,.72,.17,1.48,leather);
            b.box(x,y-.38,z,.73,.17,1.45,white);
            b.box(x,y,z+.94,.34,.36,.36,white,0,0,.33*Math.sin(a));
            b.box(x,y+.36,z-.64,.7,1.04,.72,hide,0,0,-.34);
            b.box(x,y+.59,z-.82,.81,.22,.81,velvet);
            b.box(x,y+.44,z-1.21,.23,.24,.23,brass);
            const head=y+1.03+.13*Math.sin(a-.79);
            b.box(x,head,z-.96,.78,.7,.86,hide,0,0,.13*Math.sin(a-.4));
            b.box(x,head-.13,z-1.5,.61,.39,.44,white);
            b.box(x,head-.06,z-1.77,.29,.28,.22,side<0?0xff2634:hoof);
            for(const l of sides) {
                b.box(x+l*.41,head+.08,z-1.12,.07,.16,.17,hoof);
                b.box(x+l*.47,head+.27,z-.82,.4,.2,.26,hide,.45*l);
                b.box(x+l*.34,head+.57,z-.88,.12,.68,.15,leather,-l*.37);
                for(let j=0;j<3;j++) {
                    b.box(x+l*(.43+j*.19),head+.83+j*.11,z-.83,.24,.13,.14,leather);
                    b.box(x+l*(.47+j*.19),head+1.01+j*.11,z-.83,.12,.36,.14,leather);
                }
                for(const leg of sides) {
                    const upper=.87*Math.sin(a+l*.37+leg*1.4), lower=upper*.68+.56*Math.cos(a-.52+leg*1.4);
                    const lx=x+l*.29, lz=z+leg*.56, kneeY=y-.21-.59*Math.cos(upper), kneeZ=lz-.59*Math.sin(upper);
                    b.box(lx,(y-.21+kneeY)*.5,(lz+kneeZ)*.5,.23,.68,.24,hide,0,0,upper);
                    b.box(lx,kneeY-.23*Math.cos(lower),kneeZ-.23*Math.sin(lower),.18,.55,.19,leather,0,0,lower);
                    b.box(lx,kneeY-.49*Math.cos(lower),kneeZ-.49*Math.sin(lower),.24,.18,.28,hoof,0,0,lower);
                }
            }
        }
        b.commit();
        this.dust.mesh.count=0;
        if(!reduced) for(let i=0;i<44;i++) {
            const v=(hash(i*113)+t*.11)%1, s=(1-v)*(.11+.08*this.surge);
            this.dust.box((i%2?1:-1)*(1.64+v*Math.sin(i*11+t*.52)),-1.16+v*Math.sin(i+t),
                3+v*(6+7*this.surge),s,s,s*(1+this.surge*3),i%3===0?0xc4f6ff:gold,t+i);
        }
        this.dust.commit();
    }
    dispose() { this.root.removeFromParent(); this.hull.dispose(); this.rig.dispose(); this.dust.dispose(); }
}
