import { useEffect, useRef } from 'react';
import * as T from 'three';
import { Sleigh } from './sleigh';

const faces=[[0,1,3,2],[4,6,7,5],[0,4,5,1],[2,3,7,6],[0,2,6,4],[1,5,7,3]];

/** Project the very same articulated rig onto the printed card without
 * creating a second WebGL context or loading duplicate models. */
export default function SleighPreview({reduced,ko}:{reduced:boolean;ko:boolean}) {
    const canvas=useRef<HTMLCanvasElement>(null);
    useEffect(()=>{
        const el=canvas.current,ctx=el?.getContext('2d');
        if(!el || !ctx) return;
        const rig=new Sleigh(),matrix=new T.Matrix4(),color=new T.Color(),view=new T.Matrix4();
        let yaw=1.98,last=0,raf=0,drag:number|undefined,dirty=true;
        function draw(ms:number) {
            if(!el||!ctx) return;
            if(reduced&&!dirty) return;
            raf=requestAnimationFrame(draw);
            if(ms-last<50||document.hidden||el.getBoundingClientRect().bottom<0) return;
            const dt=Math.min(.07,(ms-last)/1000);
            last=ms;
            dirty=false;
            if(!reduced && drag===undefined) yaw+=dt*.18;
            rig.update(dt,0,.34,reduced);
            view.makeRotationFromEuler(new T.Euler(.33,yaw,0,'XYZ'));
            ctx.clearRect(0,0,864,528);
            const boxes:{corners:T.Vector3[];depth:number;tint:T.Color}[]=[];
            for(const {mesh} of [rig.hull,rig.rig]) for(let i=0;i<mesh.count;i++) {
                mesh.getMatrixAt(i,matrix);
                mesh.getColorAt(i,color);
                matrix.premultiply(view);
                const corners=Array.from({length:8},(_,n)=>new T.Vector3(
                    ((n>>2)&1)-.5,((n>>1)&1)-.5,(n&1)-.5).applyMatrix4(matrix));
                boxes.push({corners,depth:matrix.elements[14],tint:color.clone()});
            }
            ctx.save();
            ctx.translate(432+Math.sin(yaw)*51,306);
            ctx.scale(64,-64);
            for(const {corners,tint} of boxes.sort((a,b)=>a.depth-b.depth)) {
                for(const face of faces) {
                    const a=corners[face[0]],b=corners[face[1]],c=corners[face[2]];
                    if((b.x-a.x)*(c.y-a.y)-(b.y-a.y)*(c.x-a.x)<=0) continue;
                    ctx.fillStyle=tint.clone().multiplyScalar(face[0]===2?1.23:face[0]===4||face[0]===0?.69:1).getStyle();
                    ctx.beginPath();
                    ctx.moveTo(a.x,a.y);
                    for(const index of face.slice(1)) ctx.lineTo(corners[index].x,corners[index].y);
                    ctx.closePath(); ctx.fill();
                }
            }
            ctx.restore();
        }
        const point=(e:PointerEvent)=>{el.setPointerCapture(e.pointerId);drag=e.clientX;};
        const move=(e:PointerEvent)=>{
            if(drag===undefined) return;
            yaw+=(e.clientX-drag)*.018;
            drag=e.clientX; dirty=true;
            if(reduced) {cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}
        };
        const end=()=>{drag=undefined;};
        const keys=(e:KeyboardEvent)=>{
            if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
                e.preventDefault();yaw+=e.key==='ArrowLeft'?-.28:.28;dirty=true;
                if(reduced) {cancelAnimationFrame(raf);raf=requestAnimationFrame(draw);}
            }
        };
        el.addEventListener('pointerdown',point);
        el.addEventListener('pointermove',move);
        el.addEventListener('lostpointercapture',end);
        el.addEventListener('keydown',keys);
        raf=requestAnimationFrame(draw);
        return ()=>{
            cancelAnimationFrame(raf);
            el.removeEventListener('pointerdown',point);
            el.removeEventListener('pointermove',move);
            el.removeEventListener('lostpointercapture',end);
            el.removeEventListener('keydown',keys);
            rig.dispose();
        };
    },[reduced]);
    return <canvas ref={canvas} className="sleigh-preview" width={864} height={528} tabIndex={0}
        aria-label={ko?'산타의 썰매 · 드래그 또는 방향키로 회전':'Santa’s Sleigh · drag or use arrow keys to rotate'}/>;
}
