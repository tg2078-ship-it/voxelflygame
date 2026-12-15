import { type Joinery, carbon, cedar, copper, cream, glass, honey, nickel, sides, steel, tile } from './scenery-joinery';

export const sand=0xc6ad81, slate=0x626d79, warmStone=0xbda890, basalt=0x505461;
export function court(k:Joinery,top:number,tint=warmStone,curb=0x817465,inset=.1) {
    const {min,size}=k.meta.lodBounds?.[k.level===1?'lod1':'lod0']??k.meta.bounds;
    const cx=min[0]+size[0]*.5,cz=min[2]+size[2]*.5,w=size[0]-inset,d=size[2]-inset;
    const h=Math.min(.37,Math.max(.079,top-min[1]));
    k.box(cx,top-h*.55,cz,w,h*.93,d,curb);
    k.box(cx,top-.043,cz,w-.088,.085,d-.088,tint);
    for(const s of sides){
        k.box(cx+s*(w*.5-.23),top,cz,.134,.034,d-.372,curb);
        k.box(cx,top,cz+s*(d*.5-.23),w-.332,.035,.137,curb);
    }
    return top-.029;
}
export function bunting(k:Joinery,x0:number,x1:number,y:number,z:number,sag:number,count:number,colours:number[]){
    const step=(x1-x0)/count;
    const drop=(i:number)=>4*sag*i*(count-i)/(count*count);
    const dy=Math.min(.57,step*.761);
    for(let i=0;i<count;i++){
        const x=x0+i*step,cy=y-drop(i+.5);
        k.strut(x,y-drop(i),z,x+step,y-drop(i+1),z,.039,carbon);
        const c=colours[i%colours.length];
        k.box(x+step*.5,cy-dy*.182,z,.683*step,dy*.474,.068,c);
        k.box(x+step*.5,cy-dy*.569,z,.433*step,dy*.347,.068,c);
        k.box(x+step*.5,cy-dy*.821,z,.201*step,dy*.197,.068,c);
    }
}
export function stoop(k:Joinery,x:number,y:number,z:number,width:number,height:number,wall=tile,trim=cream){
    const w=width,h=height;
    k.box(x,y+h*.49,z,w,h,.301,wall);
    for(const s of sides){
        k.box(x+w*.446*s,y+h*.51,z-.159,.126,h,.156,trim);
        k.box(x+w*.19*s,y+h*.617,z-.167,w*.29,h*.44,.109,glass);
        k.box(x+w*.089*s,y+h*.332,z-.225,.052,.191,.107,honey);
    }
    k.box(x,y+h,z-.123,w*1.117,.125,.284,trim);
    k.box(x,y+h+.135,z-.359,w*1.198,.239,.954,wall);
    k.box(x,y+.078,z-.403,w*1.187,.212,.986,trim);
}
export function chimney(k:Joinery,x:number,y:number,z:number,w:number,h:number,body=cedar,trim=copper){
    k.box(x,y+h*.33,z,w,h*1.34,w,body);
    k.box(x,y+h*.813,z,w*1.14,h*.106,w*1.14,trim);
    k.box(x,y+h,z,w*1.257,h*.154,w*1.257,trim);
    k.box(x,y+h*1.078,z,w*.797,.032,w*.797,carbon);
    if(k.fine)for(const i of [1,2,3])k.box(x+w*.157*(i%2?1:-1),y+h*.205*i,z-w*.506,w*.366,h*.074,.051,trim);
}
export function balcony(k:Joinery,x:number,y:number,z:number,w:number,trim=steel){
    k.box(x,y,z,w,.191,.771,trim);
    k.rails(x-w*.461,y+.079,z-.279,x+w*.461,z-.279,.772,Math.max(3,Math.round(w/.68)),nickel);
    for(const s of sides)k.strut(x+s*w*.411,y-.473,z+.369,x+s*w*.411,y-.041,z-.227,.098,trim);
}
