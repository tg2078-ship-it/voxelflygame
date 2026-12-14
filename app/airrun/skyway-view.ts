import * as T from 'three';
import { ASCENT, type Beacon, type Skyway } from './ascent';
import { hash } from './data';
import { Blocks } from './voxel-batch';

import { DistrictView, shadedBlocks } from './sky-architecture';
import { wallX, type Solid, type District } from './sky-districts';

export class SkywayView {
    readonly scenery=shadedBlocks(3200);
    readonly signals=new Blocks(920);
    private readonly views:DistrictView[]=[];
    constructor(private root:T.Group) {
        root.add(this.scenery.mesh,this.signals.mesh);
    }
    private airship(x:number,y:number,z:number,t:number,orbit:boolean) {
        const b=this.scenery;
        if(orbit){
            b.box(x,y,z,9,7,40,0x91acc1);
            b.box(x,y+4,z,6,3,24,0x334162);
            b.box(x,y+7,z+3,6,3,8,0x90f4ff);
            for(const s of [-1,1]){
                b.box(x+s*8,y,z+2,10,3,18,0x637595);
                for(let j=0;j<3;j++)b.box(x+s*8,y+2,z+j*6-4,6,4,5,0xdf7037);
                b.box(x+s*7,y,z-11,6,6,8,0x304263);
                b.box(x+s*7,y,z-17,4,4,6+Math.sin(t*7),0x61dffd);
            }
            return;
        }
        // Curved blimp envelope, fabric seams, suspension cables and twin props.
        for(let i=-5;i<=5;i++){
            const radius=Math.sqrt(34-i*i)*2.1;
            b.box(x,y,z+i*6,radius*1.65,radius*2,6,i%3===0?0xe7794b:0xffdc9b);
            b.box(x,y,z+i*6,radius*1.9,radius,6,i%3===0?0xb9473a:0xffc069);
        }
        b.box(x,y-16,z,8,5,21,0x804741);
        b.box(x,y-13,z,9,3,18,0x276577);
        b.box(x,y+6,z+30,2,16,12,0xd4483d);
        for(const s of [-1,1]) {
            b.box(x+s*6,y,z+30,10,1.8,8,0xcd6243);
            for(const u of [-1,1]) b.box(x+4*s,y-12,z+7*u,.4,9,.4,0x433447);
            b.box(x+6*s,y-16,z+3,5,2,4,0xca7440);
            b.box(x+8*s,y-16,z+6,1,7,1,0xffeacc,s*t*10);
        }
    }
    private life(d:District,z:number,t:number,run:Skyway){
        const b=this.scenery,side=d.side;
        if(d.kind==='harbour'||d.kind==='shipyard'||d.index===0||d.kind==='mine'||d.kind==='terminus')
            this.airship(-side*(67+6*Math.sin(t*.3)),51+5*Math.sin(t*.53),z+91+Math.sin(t*.2)*24,t,d.orbit);
        if(d.kind==='windmill'||d.kind==='orchard'){
            for(const s of [-1,1]) {
                const x=s*56;
                for(let i=0;i<4;i++){
                    const a=t*.97+i*Math.PI/2;
                    b.box(x+Math.cos(a)*8,39+Math.sin(a)*8,z+120,15,2.6,1.5,0xfceac0,a);
                    b.box(x+Math.cos(a)*15,39+Math.sin(a)*15,z+120,2,2.7,1.6,0xd65340,a);
                }
                b.box(x,39,z+121,5,5,4,0x247c7e);
            }
        }
        if(!d.orbit) {
            for(let i=0;i<17;i++){
                const a=hash(d.seed+i), h=(t*26+i*4)%68;
                b.box(side*42,d.height-h,z+5+a*8,.7,1+4*a,.85,0xeaffff);
            }
            // Rising pollen traces the same volume that produces gentle lift.
            if(d.lift)for(let j=0;j<13;j++){
                const r=hash(d.seed-j)*2*Math.PI;
                const y=(j*4+t*12)%40;
                b.box(Math.sin(r)*18,y,z+d.z-d.walls[0].z+Math.cos(r)*19,.27,3,.27,0xc8ffde);
            }
            if(d.kind==='portal' && run.score.temple){
                for(const s of [-1,1])for(let j=0;j<27;j++){
                    const h=(j*2.47+t*24)%64;
                    b.box(s*(33+4*hash(d.seed+j)),67-h,z,1,2+hash(j)*5,.9,0xffec94);
                }
                for(let j=0;j<24;j++){
                    const a=t*.8+j*Math.PI/12;
                    b.box(Math.cos(a)*30,30+Math.sin(a)*30,z-5,2,4,2,0xffd96c,a);
                }
            }
        }
    }
    private obstacle(w:Solid,d:District,distance:number,time:number,t:number){
        const b=this.scenery;
        const x=wallX(w,time),y=w.y,z=distance-w.z;
        const rock=d.orbit && w.drift>0;
        const tier=d.orbit?0x344667:0x75495a;
        const facade=d.orbit?0x8aa7c4:0xc27053;
        const glow=d.orbit?0x61dfee:0xffbc56;
        const front=z+w.d*.5;
        b.box(x,y,z,w.w,w.h,w.d,rock?0x655073:tier);
        if(rock){
            for(let j=0;j<14;j++){
                const u=hash(d.seed+j),v=hash(d.seed-j-1);
                b.box(x+(u-.5)*(w.w-8),y+(v-.5)*(w.h-9),front,6,7,2,v<.36?0x493e61:0x857391,j*.19);
            }
            for(let j=0;j<5;j++)
                b.box(x+j*1.2,y+Math.cos(j)*3,front+2,1.7,7,1.8,j%2?0x6bffff:0x9e63ec,.35*j);
        } else {
            for(const s of [-1,1]){
                b.box(x,y+s*(w.h/2-1.5),z,w.w,3,w.d+.6,facade);
                b.box(x,y+s*(w.h/2-.35),front+.6,w.w,.7,.5,glow);
                b.box(x+s*(w.w*.5-1.9),y,front,3.8,w.h,1.5,facade);
            }
            const lateral=w===d.walls[0];
            if(!d.orbit && lateral){
                // Timber towers with projecting eaves, tiled caps and lanterns.
                const tiers=Math.max(2,Math.floor(w.h/11));
                for(let i=0;i<tiers;i++){
                    const v=y-w.h/2+(i+.5)*w.h/tiers;
                    for(let j=-2;j<=2;j++){
                        b.box(x+j*4,v,front,3.6,7,1,0x293856);
                        b.box(x+j*4,v+1,front+.7,2.5,3.5,.6,i%2?0xffca75:0xffefb0);
                        b.box(x+j*4,v+1,front+1.1,.3,3.6,.35,0x80373f);
                    }
                    b.box(x,v+4,front+1,25,2,4,0x176063);
                    b.box(x,v+3,front+2,24,.6,3,glow);
                }
            }else if(!d.orbit && (d.kind==='portal'||d.kind==='palace'||d.kind==='belfry'||d.kind==='aqueduct')){
                // A moving gilded dial between two carved lattice panels.
                for(const s of [-1,1]){
                    b.box(x+s*w.w*.29,y,front,w.w*.31,11,1.3,0x1a535a);
                    for(let j=0;j<4;j++){
                        const px=x+s*(9+j*3.6);
                        b.box(px,y,front+1,.8,10,.6,0xe8a161,.32);
                        b.box(px,y,front+1.1,.8,10,.6,0xffca81,-.32);
                    }
                }
                b.box(x,y,front+1,10,10,1,0x1b354e,Math.PI/4);
                for(let i=0;i<16;i++){
                    const a=i*Math.PI/8+t*.29;
                    b.box(x+Math.cos(a)*5,y+Math.sin(a)*5,front+1.7,1.5,1.9,1,i%4?glow:0xf8ffe9,a);
                }
                b.box(x,y,front+2,4.5,4.5,1,0x67dfce,-t*.42);
                b.box(x,y,front+2.6,2.6,2.6,.6,glow,t*.42);
            }else if(d.orbit && (d.kind==='reactor'||d.kind==='drydock'||d.kind==='mine'||d.kind==='terminus')){
                for(let j=-1;j<=1;j++){
                    const px=x+j*w.w*.27;
                    b.box(px,y,front,12,12,1,0x12273c);
                    for(let k=0;k<10;k++){
                        const a=k*Math.PI/5+t*(j===0?1.9:-1.4);
                        b.box(px+Math.cos(a)*4,y+Math.sin(a)*4,front+1.2,3.6,1.4,1,0x7290a7,a+.37);
                    }
                    b.box(px,y,front+1.6,4.6,4.6,.8,glow,Math.PI/4);
                    b.box(px,y,front+2.2,2.4,2.4,.5,0xeaffff,Math.PI/4);
                }
            }else for(let j=0;j<6;j++){
                const px=x+(j-2.5)*(w.w-7)/6;
                b.box(px,y,front,(w.w-7)/7,w.h-7,.8,j%2?0x2b455b:0x3b526a);
                b.box(px,y+(w.h-9)/2,front+.55,1.9,1,.55,glow);
            }
        }
        const edge=x-d.side*(w.w*.5-1.2);
        if(w===d.walls[0])for(let i=-2;i<=2;i++){
            for(const s of [-1,1])b.box(edge,y+6*i+s*.89,front+2,2.9,.85,1,0xff9355,d.side*s*.72);
        }

    }
    private station(x:number,y:number,z:number,t:number) {
        const b=this.scenery;
        b.box(x,y,z,6,58,7,0x475278);
        for(const s of [-1,1]){
            b.box(x,y+s*23,z,12,16,13,0xb7c9d8);
            b.box(x,y+s*24,z,12.5,3,13.5,0xf58744);
            for(let j=0;j<4;j++){
                b.box(x+s*(11+j*7),y,z,6.6,18,1,0x242b62);
                for(let a=-1;a<=1;a++)b.box(x+s*(11+j*7),y+a*5.5,z+.8,6,.6,.6,0x598fe8);
            }
        }
        for(let j=0;j<32;j++){
            const a=j*Math.PI/16+t*.21;
            b.box(x+Math.cos(a)*18,y+Math.sin(a)*18,z+8,3,3.6,4,j%4===0?0x64f8ff:0xcbd6e4,a);
        }
        b.box(x,y,z+6,11,11,12,0xf5f4d8,Math.PI/4);
        b.box(x,y,z+13,6,6,2,0x46efff,Math.PI/4);
    }
    private gate(g:Beacon,distance:number,orbit:boolean,next:boolean,t:number,portal:boolean,sealed:boolean) {
        const b=this.signals,x=g.x,y=g.y,z=-distance;
        const w=g.width/2,h=g.height/2;
        const rim=next?0x5cfff7:0x96aaca, metal=orbit?0x455376:0x355268;
        const pulse=1+.15*Math.sin(4*t);
        for(const s of [-1,1]){
            b.box(x+s*(w+1.4),y,z,2.8,h*2+5,2.4,metal);
            b.box(x,y+s*(h+1),z,w*2+2,2,2,metal);
            b.box(x+s*(w+.38),y,z+1.35,.76,h*2+1.5,.45,rim);
            b.box(x,y+s*(h+.38),z+1.35,w*2,.76,.45,rim);
            for(const u of [-1,1]){
                b.box(x+s*(w+2.2),y+u*(h+1.5),z,3.5,3.6,3,orbit?0xe7efff:0xffd384,Math.PI/4);
                b.box(x+s*(w+2.2),y+u*(h+1.5),z+1.8,2,2,.6,0xf38049,Math.PI/4);
                if(next && !sealed){
                    const px=x+s*ASCENT.coreX,py=y+u*ASCENT.coreY;
                    b.box(px-.67*s,py,z,1.95,.96,.3,0x6e3c20);
                    b.box(px,py-.55*u,z,.96,1.75,.3,0x6e3c20);
                    b.box(px-.67*s,py,z+.25,1.68,.57,.3,0xffaf28);
                    b.box(px,py-.55*u,z+.25,.57,1.42,.3,0xffe672);
                    b.box(x+s*(w+6+pulse),y+u*.93,z,3.6,.58,.6,0xfff9d5,u*s*.65);
                }
            }
        }
        if(portal) for(let i=0;i<48;i++) {
            const a=i*Math.PI/24+t*.32;
            b.box(x+Math.cos(a)*20,y+Math.sin(a)*20,z,2.8,2.5,3,i%4?0x886fe0:0xc5ffff,a);
        }
    }
    draw(run:Skyway, distance:number, time:number, seed:number, detail:boolean){
        const b=this.scenery;
        b.mesh.count=this.signals.mesh.count=0;
        // 1,175 m of visible course at minimum 205 m spacing fits six slots.
        // Key by absolute district to keep resident batches intact at handoff.
        for(const part of this.views) if(part)part.batch.mesh.visible=false;
        const visible=detail?1090:865;
        for(const d of run.districts) {
            const z=distance-d.z;
            if(z>85 || z< -visible) continue;
            const part=this.views[d.index%6]??=new DistrictView();
            if(!part.batch.mesh.parent) this.root.add(part.batch.mesh);
            part.paint(d,detail,run.score.temple);
            part.batch.mesh.position.z=z;
            part.batch.mesh.visible=true;
            this.life(d,z,time,run);
            for(const w of d.walls){
                if(!run.broken.has(w) && distance<=w.z+w.d*.5) this.obstacle(w,d,distance,run.time,time);
            }
            const p=d.relic;
            if(p && p.z>=distance && !run.recovered.has(d.index)){
                const r=this.signals,depth=distance-p.z;
                r.box(p.x,p.y,depth,3.5,3.5,3.5,0x742fdd,.785,time*1.7);
                r.box(p.x,p.y,depth+2,1.8,1.8,.9,0xfbe2ff,.785);
                for(let i=0;i<8;i++){
                    const a=time*1.3+i*Math.PI/4;
                    r.box(p.x+Math.cos(a)*3.7,p.y+Math.sin(a)*3.7,depth,.55,1.7,.55,0xdd86ff,a);
                }
            }
        }
        // Seeded cloud islands and meteor clusters have their own spatial
        // frequency, independent of the spacing between the flight challenges.
        const start=Math.floor(distance/117);
        for(let i=start-1;i<=start+(detail?12:9);i++){
            const k=seed+7919*i, side=hash(k+9)>.5?1:-1;
            const z=distance-i*117-18;
            if(z>60)continue;
            if(i*117<run.portal){
                for(let j=0;j<6;j++){
                    const a=k+j*531,px=(j%2?1:-1)*(45+hash(a)*216)+Math.sin(time*.15+a)*8;
                    const y=-51-hash(a+4)*66,depth=z-48*hash(a+3);
                    for(let h=0;h<5;h++){
                        const u=hash(a+h)*47-23, v=hash(a-h)*41-20;
                        const rise=Math.round((1-Math.abs(u)/28)*4)*4;
                        b.box(px+u,y+rise,depth+v,32,17,29,0xbac4e3);
                        b.box(px+u,y+rise+10,depth+v,28,5,25,0xffeddf);
                    }
                }
            }else{
                if(hash(k)>.48) this.station(side*(112+hash(k+9)*110),42+hash(k)*54,z,time);
                for(let j=0;j<(detail?9:5);j++){
                    const a=k+j*17,r=3+hash(a)*11;
                    const x=(j%2?1:-1)*(64+hash(a+1)*213),y=hash(a+2)*230-92;
                    const spin=hash(a+3)*6+time*.09;
                    b.box(x,y,z,r*1.8,r*1.4,r*1.55,0x786686,spin,spin*.43);
                    b.box(x,y,z,r*1.37,r*1.93,r*1.18,0x564d75,spin,spin*.43);
                    b.box(x,y+r*.35,z+r*.6,r,r*.7,r,0x9a80a5,spin);
                }
                for(let j=0;j<4;j++){
                    const px=side*(80+hash(k+j+11)*150),py=125-((time*56+hash(k+j)*160)%184);
                    b.box(px,py,z,1.35,1.35,1.35,0xfff5d0);
                    b.box(px+6,py+8,z,.8,20,.8,0xf59856,-.64);
                }
            }
        }
        for(const g of run.sector.route){
            const d=g.z-distance;
            if(d<0 || d>810) continue;
            this.gate(g,d,g.z>run.portal,g===run.target,time,g.z===run.portal,run.sealed);
        }
        if(time>0 && run.score.flown){
            const last=run.sector.route[run.score.flown-1], delta=distance-last.z;
            if(delta>=0 && delta<62 && run.hud(time,distance).feedback!=='miss'){
                for(let i=0;i<18;i++){
                    const a=i*Math.PI*2/18,r=4+delta*.21,w=(1-delta/62)*.65;
                    this.signals.box(last.x+Math.cos(a)*r,last.y+Math.sin(a)*r,-1-delta*.14,w,w,1.8,i%2?0xffc655:0x77fdeb,a);
                }
            }
        }
        b.commit();
        this.signals.commit();
    }
    dispose(){
        for(const v of this.views)if(v){v.batch.mesh.removeFromParent();v.batch.dispose();}
        this.views.length=0;
        this.scenery.mesh.removeFromParent();this.signals.mesh.removeFromParent();
        this.scenery.dispose();this.signals.dispose();
    }
}
