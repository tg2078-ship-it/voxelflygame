import { meteor, orbitalSite } from './orbital-works';
import { rng } from './data';
import { Blocks } from './voxel-batch';
import type { District } from './sky-districts';

export function shadedBlocks(capacity:number){
    return new Blocks(capacity).shaded();
}

const jade=0x208780, ink=0x233859, gold=0xffbd55, plaster=0xffe6bf, clay=0xbb4c3e;
const steel=0x687695, navy=0x253454, ice=0xc1dcf1, solar=0xee713b, neon=0x49f4fe;
const sides=[-1,1];

// One static batch per resident district. Local +Z points back to the pilot.
// Only the moving assemblies and shutters are rebuilt each animation frame.
class Builder {
    private random:()=>number;
    private trim= rng(0);
    constructor(private b:Blocks,private d:District,private detail:boolean){this.random=rng(d.seed);this.trim=rng(d.seed^0x7321);}
    private terrace(x:number,y:number,z:number,r:number) {
        const b=this.b,side=Math.sign(x);
        for(let i=0;i<8;i++){
            const size=r*(1-i*.087);
            b.box(x+side*i,y-i*7-3,z,size*2,7.1,size*1.9,[0x8c7583,0x705976,0x605373,0x534966][i%4]);
        }
        // Jointed basalt columns break up the underside, with mineral seams.
        for(let j=0;j<(this.detail?21:12);j++){
            const a=j*2.39996,tall=8+this.trim()*38;
            const u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
            b.box(u,y-tall/2-1,v,5,tall,6,0x807087);
            b.box(u,y,v,5.2,2.2,6.1,0x328778);
            if(j%3===1)b.box(u,y-tall-2,v,2.6,7,2.6,0x68d9e8,.2);
        }
        b.box(x,y,z,2*r+1,3,r*2,0x397864);
        b.box(x,y+2,z,2*r,1.3,r*1.9,0xb5cf73);
        for(let j=0;j<12;j++){
            const u=x+(this.random()-.5)*r*1.85,v=z+(this.random()-.5)*r*1.8;
            b.box(u,y+3.2,v,3,1.7,3,this.random()<.5?0x568951:0x7cb957);
        }
    }
    private pagoda(x:number,y:number,z:number,stories:number,size=1){
        const b=this.b,close=Math.abs(x)<105;
        const roof=this.d.kind==='belfry'?0x496698:this.d.kind==='portal'?0x55528b:jade;
        for(let i=0;i<stories;i++){
            const r=14-i*1.65,h=y+i*14*size;
            const box=(u:number,v:number,w:number,a:number,c:number,d:number,color:number)=>
                b.box(x+u*size,h+v*size,z+w*size,a*size,c*size,d*size,color);
            box(0,1,0,r*2+1,2,r*1.55,plaster);
            box(0,6,0,r*1.58,9,r,clay);
            for(let j=-2;j<=2;j++){
                box(j*r*.36,6,r*.51,2.9,5,.6,ink);
                box(j*r*.36,6,r*.54,1.6,3,.5,0xffd392);
                box(j*r*.43,6,r*.72,1.3,10,1.4,clay);
            }
            box(0,10,0,r*2.26,1,r*1.85,gold);
            for(let j=0;j<4;j++)box(0,11+j,0,2*r+6-j*3,1.2,1.8*r+3-j*3,j===0?ink:roof);
            for(const s of sides) {
                box(s*(r+2),12,0,2,2,r*1.8+2,roof);
                if (close) {
                    box(s*(r+.75),12.7,0,2,1.1,r*1.72+1,roof);
                    box(s*(r+2.67),13.31,0,1.1,1.45,r*1.83+2,ink);
                    box(s*r,8,r*.85,2.13,1.31,2.2,0xffc255);
                    box(s*r,6.26,r*.85,1.46,.47,1.43,ink);
                    box(s*r,5.07,r*.85,.44,2.32,.51,gold);
                    for(const face of sides) {
                        box(s*r*.79,6,r*.249*face,.51,5.21,3,ink);
                        box(s*r*.807,6,r*.249*face,.37,4.17,2.32,0xffcc79);
                        box(s*r*.836,6,r*.249*face,.4,4.23,.32,clay);
                    }
                }
                box(s*(r+2),13.5,r*.9,2,1.5,2,gold);
                box(s*r,8,r*.85,1.8,3,2,0xff664a);
            }
        }
        const h=y+stories*14*size;
        if(close){
            for(let j=0;j<3;j++){
                const w=(14-j*3.4)*size;
                b.box(x,h+(j+.54)*size,z,w,1.08*size,w*.86,roof);
            }
            for(const s of sides){
                b.box(x+s*4.42*size,h+3*size,z,1.37*size,4*size,1.24*size,gold);
                b.box(x+s*4.55*size,h+5.12*size,z,1.63*size,1.67*size,1.39*size,0xf28b52,.79);
            }
        }
        b.box(x,h+4*size,z,1.8*size,9*size,1.8*size,gold);
        b.box(x,h+10*size,z,3*size,3*size,3*size,0xffef93,.785);
    }
    private pine(x:number,y:number,z:number,blossom:boolean) {
        const b=this.b,s=.58+this.random()*.87;
        b.box(x,y+4*s,z,2*s,8*s,2*s,0x754849);
        // Keep the placement RNG independent of crown detail.
        if(Math.abs(x)<103){
            const bend=Math.sin(7*x+z)*1.97*s;
            for(let k=0;k<3;k++){
                const angle=k*2.391+x;
                const ux=x+bend+Math.cos(angle)*4.32*s, uz=z+Math.sin(angle)*4.11*s;
                const v=y+(7+k*1.39)*s;
                b.beam(x,y+3.41*s,z,ux,v,uz,1.09*s,0x783c41);
                const width=(blossom?6.41:5.21)*s;
                b.box(ux,v,uz,width,2.7*s,width*.82,blossom?0xd65477:0x185560);
                b.box(ux,v+1.74*s,uz,width*.78,1.35*s,width*.69,blossom?0xff9c9a:0x63ae7b);
            }
            b.box(x+bend,y+14*s,z,(blossom?5:2.96)*s,2.15*s,4.07*s,blossom?0xffcbc5:0x82c776);
        }
        for(let i=0;i<4;i++){
            const width=blossom?10-i:11-i*2;
            const u=blossom?Math.sin(i*4)*s*2:0;
            b.box(x+u,y+(6+i*2.25)*s,z,width*s,3*s,width*s,
                (blossom?[0xb74761,0xed6576,0xff9292,0xffc0a0]:[0x144b54,0x226d62,0x279877,0x61ba79])[i]);
        }
    }
    private bridge(y:number,z:number,water:boolean){
        const b=this.b;
        b.box(0,y,z,174,5,13,0xd18c67);
        for(const u of sides)b.box(0,y+5,z+u*6,170,.94,1.2,clay);
        b.box(0,y-3,z,174,1.6,13.6,ink);
        b.box(0,y+3,z,174,1.3,11,water?0x52e2ee:plaster);
        for(const s of sides){
            for(let j=0;j<3;j++){
                const x=s*(44+j*5);
                b.box(x,y-j*4-4,z,8,5,10,plaster);
            }
            b.box(s*59,y-18,z,9,36,12,0x954049);
            for(let j=0;j<3;j++) b.box(s*59,y-6-j*11,z,11,1.75,13,plaster);

            for(let j=0;j<12;j++) {
                const u=s*(3+j*7);
                b.box(u,y+4,z+6,1,4,1,j%3?plaster:gold);
                if (j%3===2) {
                    b.box(u,y+5.61,z+6,2,1.16,2,ink);
                    b.box(u,y+7.02,z+6,1.42,1.72,1.41,0xffbf69);
                    b.box(u,y+8.01,z+6,2.22,.56,2.21,jade);
                }
            }
        }
    }
    private kingdom(){
        const {height,tower,side,kind,curve}=this.d;
        const b=this.b;
        const grand=kind==='palace'||kind==='portal';
        const high=kind==='highbridge'||kind==='aqueduct'||kind==='belfry';
        if(high || grand) this.bridge(68+Math.abs(curve)*7,-6,kind==='aqueduct');
        if(!high || kind==='aqueduct') this.bridge(-14,40,true);
        for(const s of sides) {
            const hero=s===side;
            const x=s*(hero?70:74+Math.abs(curve)*12);
            const y=hero?height:height-10;
            const z=hero?-4:-23;
            this.terrace(x,y,z,hero?24:22);
            if(grand||high || (kind==='harbour' && hero))
                this.pagoda(x,y+3,z,grand?4:high?3:2,hero?1.05:.78);
            else for(let j=0;j<5;j++){
                const a=j*2.4;
                this.pine(x+Math.cos(a)*13,y+3,z+Math.sin(a)*14,kind==='orchard'||j===0);
            }
            for(let j=-1;j<=1;j++) this.pine(x+13*j,y+3,z+17,j===0 || hero);
            const edge=x-s*(hero?25:23);
            if(hero || kind==='waterfall' || kind==='aqueduct'){
                b.box(edge,y-35,z+9,5,75,10,0x63d3ea);
                b.box(edge,y+2,z+9,7,2,11,0xebfff7);
                b.box(edge-s*2.7,y-29,z+10,.6,63,3,0xb2fffb);
            }
            const mill=kind==='windmill'||kind==='orchard';
            const midX=mill?s*56:s*(55+12*this.random()),midZ=mill?117:103+26*this.random();
            this.terrace(midX,-9,midZ,13);
            this.pine(midX+7*s,-6,midZ,!hero);
            if(mill) {
                b.box(midX,16,midZ,7,46,6,plaster);
                for(let i=0;i<4;i++) b.box(midX,4+i*10,midZ,8,2,7,clay);
                b.box(midX,39,midZ,9,6,7,jade);
            }
            const primary=this.random;
            this.random=rng(this.d.seed+s*913777);
            // Outer skyline, visible through the gaps between the near islands.
            for(let j=0;j<(this.detail?5:3);j++){
                const u=s*(tower+56+j*49),v=y+this.random()*88-55,w=z+135-j*43;
                this.terrace(u,v,w,17+this.random()*8);
                if(j%2) this.pagoda(u,v+3,w,2+j%3);
                else for(let k=-1;k<=1;k++) this.pine(u+10*k,v+3,w,hero);
            }
            this.random=primary;
        }
        // A terraced canal below the legal floor carries the eye into the turn.
        for(let j=0;j<9;j++){
            const x=curve*18+Math.sin(j*.39)*6,z=j*22+9;
            b.box(x,-21,z,45,9,22,0x31556d);
            b.box(x,-16,z,41,2,22,0x337fa4);
            const dx=Math.sin(j*2.72)*12;
            b.box(x+dx,-14.916,z+3,2.41,.102,10,0x58b6c3);
            b.box(x+dx+3,-14.911,z+.86,.91,.117,5.6,0x8fd5df);
            if(j%3===2)for(const side of sides){
                const u=x+side*13;
                b.box(u,-14.76,z,5,.5,3.76,0x4d9a65);
                b.box(u,-14.21,z,2,.81,2,0xe97686,.33);
                b.box(u,-13.76,z,.9,.56,.95,0xffe5af);
            }
            for(const s of sides) {
                b.box(x+s*20,-13,z,4,5,22,0x57ac9a);
                b.box(x+s*18,-14,z,1,1.2,14,0x96e8d8);
            }
        }
    }
    private panel(x:number,y:number,z:number,s:number){
        const b=this.b;
        b.box(x,y,z,27,2,2,steel);
        for(let j=-2;j<=2;j++){
            b.box(x+j*5,y,z+2,4.6,21,1,0x203466);
            for(let k=-2;k<=2;k++) b.box(x+j*5,y+4*k,z+2.6,4.5,.35,.55,0x517ac2);
        }
        b.box(x+s*13,y,z+2,1,22,2,neon);
    }
    private mast(x:number,y:number,z:number,h:number){
        const b=this.b;
        b.box(x,y,z,12,h,14,navy);
        for(const s of sides){
            b.box(x+6*s,y,z+3,2,h,3,steel);
            b.box(x+3*s,y,z+7,1,h-1,1,neon);
        }
        for(let i=-2;i<=2;i++){
            const v=y+i*h*.2;
            b.box(x,v,z,16,h*.12,17,i%2?steel:ice);
            b.box(x,v+1,z+9,11,2,2,navy);
            for(const s of sides)b.box(x+s*5,v-1,z+9,5,1,.5,solar);
        }
        b.box(x,y+h/2+5,z,.8,12,.8,ice);
        b.box(x,y+h/2+12,z,1.5,2,1.5,0xff4652);
    }
    private orbit(){
        const {kind,side,height,curve}=this.d, b=this.b;
        const dock=['reactor','array','shipyard','drydock','terminus'].includes(kind);
        for(const s of sides){
            const x=s*(56+8*Math.abs(curve)),z=s===side?5:-15;
            if(kind==='array'||kind==='observatory'||dock && s===side){
                this.mast(x,height,z,dock?94:68);
                if(kind==='array' || kind==='observatory'){
                    this.panel(x+s*20,height+18,z,s);
                    this.panel(x+s*20,height-11,z,s);
                }
            }
            // Far rocks use a private seed so the silhouettes on the first
            // two depth planes don't move when the pilot changes quality.
            this.random=rng(this.d.seed+s*5173);
            const count=dock?2:this.detail?5:3;
            for(let j=0;j<count;j++){
                const u=s*(111+this.random()*138),v=this.random()*166-68,w=this.random()*185;
                const r=11+this.random()*20;
                meteor(b,u,v,w,r,this.d.seed+83*j+37*s,this.detail && j<2,kind==='comet');
            }
        }
        orbitalSite(b,this.d,this.detail);
        // Twin guideways, turbine bays, and amber runway strobes below the pilot.
        for(let j=0;j<10;j++){
            const z=12+j*20;
            for(const s of sides) {
                const x=s*(dock?23:33)+curve*8;
                b.box(x,-19,z,17,9,20,navy);
                b.box(x,-14,z,12,2,17,steel);
                b.box(x-s*5,-12.8,z,1,.75,13,j%3?neon:solar);
                if(j%3===0) b.box(x,-10,z,7,7,12,0x303857);
            }
        }
    }
    build(unlocked:boolean){
        if(this.d.orbit) return this.orbit();
        this.kingdom();
        if(!unlocked) return;
        // Opening the sanctuary adds a third tier to the bridge. The lowest
        // stone is above the ceiling even when entering at maximum altitude.
        const b=this.b;
        for(let i=0;i<4;i++)b.box(0,64+i*3,-6,24+i*8,3.1,21+i*5,i%2?gold:ink);
        this.pagoda(0,75,-6,4,1.34);
        for(const s of sides){
            for(let j=0;j<12;j++){
                b.box(s*(16+j*3),87+j*1.5,-4,3,7+j,2,j%2?gold:0xffeda8);
                b.box(s*(18+j*3),81+j*1.3,-4,2,4+j,1,jade);
            }
        }
    }
}

export class DistrictView {
    readonly batch=shadedBlocks(2640);
    district?:District;
    private high=false;
    private opened=false;
    paint(d:District,detail:boolean,temple=false){
        const opened=d.kind==='portal' && temple;
        if(this.district===d && this.high===detail && this.opened===opened)return;
        this.opened=opened;
        this.district=d;
        this.high=detail;
        this.batch.mesh.count=0;
        new Builder(this.batch,d,detail).build(opened);
        this.batch.commit();

    }
}
