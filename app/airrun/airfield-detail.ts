import * as T from 'three';
import { Blocks } from './voxel-batch';
import { DEPARTURE } from './flight-presentation';

/** Scenery and workshop details share one batch. The far coast is only
 * visible before departure, when the streamed flight world is hidden. */
export class AirfieldDetail {
    readonly root = new T.Group();
    readonly apron = new Blocks(1300).shaded();
    readonly coast = new Blocks(480).shaded();
    readonly gantry = new Blocks(76).shaded();
    readonly lamps = new Blocks(64);
    private clock = 0;
    private lastStep = -1;

    constructor() {
        const b = this.apron, steel = 0x344a58, edge = 0x6f8990, warm = 0xf8c477;
        this.root.add(b.mesh, this.coast.mesh, this.lamps.mesh, this.gantry.mesh);
        // Glazed inspection gallery behind the tool racks. Offset the panes
        // and mullions in depth to keep the silhouettes clean at low angles.
        for (let bay = 0; bay < 6; bay++) {
            const x = -32.5+13*bay;
            b.box(x,7.4,33.46,12.65,5.4,.78,0x233746);
            b.box(x,4.78,32.8,12.94,.35,2.45,edge);
            b.box(x,9.98,32.91,12.94,.4,1.52,steel);
            b.box(x,9.64,32.16,10.2,.11,.18,0xffdfad);
            b.box(x,6.2,31.59,12.98,.11,.12,0xc1995a);
            for(let i=0;i<5;i++){
                const sx = x+(i-2)*2.42;
                b.box(sx,7.76,33,2.22,2.62,.29,(i+bay)%5===0 ? 0x956e4c : 0x315564);
                b.box(sx,8.76,32.82,2.19,.56,.14,(i+bay)%5===0 ? 0xffd693 : 0x7396a3);
                b.box(sx,6.77,32.8,2.24,.25,.17,steel);
                b.box(sx-1.15,5.52,31.59,.08,1.32,.10,edge);
            }
            for(const side of [-1,1]) {
                b.beam(x+side*5.95,5,32.7,x+side*4.3,3.37,33.5,.19,steel);
                b.box(x+side*6.34,10.65,33.48,.24,20.3,.62,steel);
            }
        }
        // Recessed turntable bolts, twelve brass index marks and inset lamps.
        for(let i=0;i<72;i++) {
            const a=i*Math.PI/36, x=Math.sin(a), z=Math.cos(a);
            b.box(x*11.42,.495,z*11.42,.083,.028,.083,edge,0,a);
            if(i%6===0) b.box(x*11.05,.498,z*11.05,.13,.022,.44,warm,0,a);
            if(i%3===0) b.box(x*12.16,.389,z*12.16,.85,.044,.24,0x1a2831,0,a);
        }

        // Runway aiming marks and ground lights. Keep the departure centre
        // clear, with all raised scenery outside the navigable corridor.
        const start=DEPARTURE.runwayStart;
        for(const side of [-1,1]){
            b.box(side*15.2,.365,start-58,.24,.022,115,0xc2cbbe);
            for(let i=0;i<5;i++) b.box(side*(3.5+2.2*i),.37,start-6,1.28,.024,8,0xdad6bc);
            for(let i=0;i<9;i++){
                const z=start-11-12*i;
                b.box(side*17.1,.42,z,.74,.32,.72,steel);
                b.box(side*17.1,.66,z,.53,.16,.54,0x68b5bd);
                if(i===2||i===6) b.box(side*7,.37,z,2.3,.024,9,0xe8e1ca);
            }
            for(let i=0;i<26;i++){
                const z=-70-i*2.9, x=side*(38+2.4*Math.sin(i*4.24+side));
                const h=3.1+2*Math.sin(i*1.31+side)**2;
                b.box(x,.265+h*.22,z,.56,h*.44,.53,0x5b5448);
                for(let j=0;j<3;j++){
                    const w=(.77-.21*j)*h;
                    b.box(x,.265+h*(.44+.208*j),z,w,h*.33,w,[0x325855,0x426e5c,0x79955e][j]);
                }
            }
        }
        b.commit();
        // The departure opening looks out between two stepped headlands.
        const c=this.coast;
        c.box(0,-3.5,-424,1200,3,520,0x699ba5);
        for(let layer=0;layer<3;layer++) for(let i=-20;i<=20;i++){
            const x=i*20, z=-236-layer*107;
            const channel = Math.abs(i-layer)-2;
            if (channel <= 0) continue;
            const ridge = 10 + layer*7 + 6*Math.sin(i*2+layer) + 7*Math.cos(i*.57+layer);
            const height = Math.max(4, 4*Math.round((ridge + channel*1.3)*Math.min(1,channel*.26)/4));
            c.box(x,height*.5-3,z,20.05,height,36,[0x477982,0x72939c,0x8ba6b4][layer]);
            c.box(x,height-2,z,20.05,3,32,[0x678977,0x89a6a4,0xadc0c0][layer]);
            if(layer===0) for(let j=0;j<3;j++) {
                const tx=x+j*6-6, h=4+(i+j+21)%6;
                c.box(tx,height-.5+h*.5,z-10,4,h,4,0x46766a);
                c.box(tx,height+h,z-10,2.2,h*.3,2.2,0x658164);
            }
        }
        c.commit();
        this.update(0, true);
    }

    // Lift before traversing the rail. A delayed pendulum follows carriage
    // acceleration and settles while lowering the crate at the opposite stop.
    private moveGantry(time: number, reduced: boolean) {
        const b = this.gantry;
        b.mesh.count = 0;
        const phase = time % 36, t = phase % 18, sign = phase < 18 ? 1 : -1;
        const lift = T.MathUtils.smootherstep(t, .5, 4.7) - T.MathUtils.smootherstep(t, 13.6, 17.7);
        const x = sign * (44 * T.MathUtils.smootherstep(t, 4, 14) - 22);
        const sway = (t > 4 && t < 17) ? sign * Math.sin((t-4)*.73) * Math.sin(Math.PI*(t-4)/13) * .84 : 0;
        const cx = x - sway, y = 1.65 + 7.4 * lift;
        const orange = 0xf38c3c, ink = 0x203142, steel = 0x879ba1;
        b.box(x,17.77,24,5,.72,3.46,orange);
        b.box(x,17.16,24,3.8,.54,2.36,ink);
        for (let j=-3;j<=3;j++) b.box(x+j*.52,17.76,22.23,.22,.72,.1,ink,-.33);
        for (let i=-1;i<=1;i+=2) {
            b.box(x+2.2*i,17.77,22.21,.36,.22,.16,reduced || Math.sin(time*6+i)>0 ? 0xffefac : orange);
            b.box(x+1.72*i,18.56,23.22,.82,.86,.48,steel);
            for (let j=-1;j<=1;j+=2) {
                b.beam(x+i*.81,17,24+j*.5,cx+i*.57,y+3,24+j*.4,.072,ink);
                b.beam(cx+i*.57,y+2.82,24+j*.4,cx+i*2.12,y+1.05,24+j*1.05,.086,orange);
            }
            b.box(cx+2.13*i,y,24,.18,2.43,2.56,steel);
            b.box(cx+1.48*i,y,24,.17,2.37,2.65,ink);
            b.box(cx,y+i*1.12,24,4.5,.15,2.62,steel);
        }
        b.box(cx,y+3,24,1.67,.43,1.21,orange);
        b.box(cx,y,24,4.22,2.2,2.47,0x996440);
        for (let i=-5;i<=5;i++) b.box(cx+i*.37,y,22.75,.29,2.09,.13,0xbe8252);
        b.box(cx,y+.28,22.62,1.2,.89,.09,0xede2c1);
        b.box(cx,y+.28,22.56,.71,.18,.05,ink);
        b.commit();
    }

    update(dt:number, reduced:boolean) {
        if (!reduced) this.clock += dt;
        if (!reduced || this.lastStep !== -2) this.moveGantry(reduced ? 0 : this.clock, reduced);
        const step = reduced ? -2 : Math.floor(this.clock*12)%72;
        if (step === this.lastStep) return;
        this.lastStep=step;
        const b=this.lamps;
        b.mesh.count=0;
        for(let i=0;i<24;i++){
            const a = i*Math.PI/12;
            const age=(step+36-i*3)%36;
            b.box(Math.sin(a)*12.16,.42,Math.cos(a)*12.16,.66,.033,.14,
                reduced ? 0x68969b : age<3 ? 0xe3fff5 : age<9 ? 0x84d5c6 : 0x48646b,0,a);
        }
        for(let i=0;i<9;i++) for(const side of [-1,1])
            b.box(side*17.1,.77,DEPARTURE.runwayStart-11-12*i,.48,.1,.5,
                !reduced && Math.floor(step/2)%9===i ? 0xffe8ac : 0x8ce9f1);
        b.commit();
    }

    dispose() {
        this.root.removeFromParent();
        for (const batch of [this.apron,this.coast,this.lamps,this.gantry]) batch.dispose();
    }
}
