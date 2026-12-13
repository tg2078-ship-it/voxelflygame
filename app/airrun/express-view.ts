import { Blocks } from './voxel-batch';
import type { FlightSimulation } from './simulation';

const cream=0xffefb7, red=0xbb213d, coal=0x24384a, snow=0xe8faff, gold=0xe5a542;
// The aurora rail stays above the ice village, outside the playable corridor.
// Car positions use the same rear coupler as the pacing judge.
export class ExpressView {
    readonly batch=new Blocks(420);
    draw(s:FlightSimulation,t:number,detail:boolean) {
        const train=s.dispatch?.train,b=this.batch;
        b.mesh.count=0;
        if(!train) { b.commit(); return; }
        const x=-45, rail=55, tail=s.z-train.tail;
        const start=Math.floor(s.z/10)*10;
        for(const side of [-1,1]){
            b.box(x+side*2.3,rail,-210,.65,.56,540,0x65ded9);
            b.box(x+side*2.3,rail-.5,-210,.31,.55,540,0x2770a5);
        }
        for(let i=-5;i<48;i++) {
            const z=s.z-start-i*10;
            b.box(x,rail-.48,z,7,.65,.85,0x428cb0);
            if(i%2===0) b.box(x+3.7,rail-.48,z,.78,.78,.78,cream,.785);
        }
        for(let car=0;car<4;car++) {
            const z=tail-10-car*21, engine=car===3;
            const paint=car%2?red:0x116262;
            const y=rail+1.86+.08*Math.sin(t*4-car*.95);
            b.box(x,y,z,7,1.45,20,coal);
            b.box(x,y+.82,z,7.2,.5,20,gold);
            b.box(x,y,z+10,2,.7,2.5,coal);
            for(const side of [-1,1]) {
                for(const offset of [-6,6]){
                    b.box(x+side*3.1,rail+1.25,z+offset,1.3,2.2,3.3,0x122234);
                    if(detail) b.box(x+side*3.76,rail+1.25,z+offset,.3,1.45,1.45,gold,0,0,t*2.4);
                }
                b.box(x+side*2.57,y+2,z+9.94,1,1,.42,car===0?0xff5c43:cream);
            }
            if(engine){
                b.box(x,y+3.8,z+5,7,5.7,8,red);
                b.box(x,y+5.2,z+5,7.1,1.9,6.8,cream);
                b.box(x,y+6.8,z+5,8.5,.95,10,snow);
                for(let i=0;i<4;i++) b.box(x,y+3.6,z-4,5.6,5.6,11,0x235160,i*Math.PI/8);
                for(const i of [-8,-2]) b.box(x,y+3.6,z+i,6.3,6.3,.62,gold,.39);
                b.box(x,y+7,z-6,2.4,5.6,2.4,coal);
                b.box(x,y+9.6,z-6,3.8,1,3.8,red);
                for(let i=0;i<(detail?12:6);i++){
                    const f=(i/(detail?12:6)+t*.51)%1;
                    const size=1.2+f*2;
                    b.box(x+Math.sin(i+f)*1.6,y+11+10*f,z-6+23*f,size,size,size,0xacd4e6,f,i);
                }
            } else {
                b.box(x,y+3.6,z,6.8,5.1,19,paint);
                b.box(x,y+6.4,z,7.6,1.1,19.6,snow);
                b.box(x,y+5.55,z,7.2,.3,19.2,gold);
                for(let i=-2;i<=2;i++) b.box(x,y+4.1,z+i*3.5,7,2.15,2.4,cream);
                b.box(x,y+3.8,z+9.6,2.65,5,.4,coal);
                b.box(x,y+4.6,z+9.86,1.84,1.8,.4,cream);
                if(car===0){
                    for(let j=0;j<3;j++) b.box(x,y+7.6,z+9.8,.75,4.5,.7,0xffda6c,j*Math.PI/3);
                    for(let i=0;i<7;i++) b.box(x+3.66,y+5.62,z-8+i*2.66,.52,.58,.54,i%2?0xff7055:cream);
                }
                if(car===1) for(const i of [-1,0,1]){
                    b.box(x,y+8.5,z+i*5,3.7,3.4,3.6,i===0?0x0e8685:0xd23948);
                    b.box(x,y+8.5,z+i*5,3.8,3.6,.77,gold);
                    b.box(x,y+10.3,z+i*5,1.6,.7,1.6,cream,.68);
                }
            }
        }
        b.commit();
    }
}
