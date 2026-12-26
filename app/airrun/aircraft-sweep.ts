import { Euler, Matrix4, Vector3 } from 'three';
import shapes from './airframe-contact.json';
import { collisionBounds, obstacleContact, sweepAABB, type Contact, type ProxyData } from './collision';
import type { AssetMeta, Box, Obstacle, Vec } from './types';

interface Attitude { pitch:number; yaw:number; roll:number }
type Cell = { source:number[]; a:Vector3; b:Vector3; r:Vector3 };
const rotation = (m: Matrix4, e: Euler, p: Attitude) => m.makeRotationFromEuler(e.set(p.pitch,p.yaw,p.roll,'YXZ'));
function projected(m:number[],axis:number,x:number,y:number,z:number) {
    return (m[axis]*x)**2 + (m[axis+4]*y)**2 + (m[axis+8]*z)**2;
}

/** Fit once to both attitudes of a physics step, then reuse for every obstacle.
 * Native coordinates point down -Z. The simulation advances towards +Z. */
export class AircraftSweep {
    private readonly cells: Cell[];
    private readonly euler=new Euler();
    private readonly before=new Matrix4();
    private readonly after=new Matrix4();
    private readonly a=new Vector3();
    private readonly b=new Vector3();
    private readonly extent=new Vector3();

    constructor(model:string) {
        const parts=shapes[model as keyof typeof shapes];
        if(!parts) throw Error('Missing airframe collision data for '+model);
        this.cells=parts.map(source=>({source,a:new Vector3(),b:new Vector3(),r:new Vector3()}));
    }

    prepare(from:Attitude,to:Attitude) {
        const start=rotation(this.before,this.euler,from), finish=rotation(this.after,this.euler,to);
        const u=start.elements,v=finish.elements, size=this.extent.set(0,0,0);
        for(const {source,a,b,r} of this.cells){
            const [x,y,z,w,h,d]=source;
            a.set(x,y,z).applyMatrix4(start); a.z=-a.z;
            b.set(x,y,z).applyMatrix4(finish); b.z=-b.z;
            r.x=Math.sqrt(Math.max(projected(u,0,w,h,d),projected(v,0,w,h,d)));
            r.y=Math.sqrt(Math.max(projected(u,1,w,h,d),projected(v,1,w,h,d)));
            r.z=Math.sqrt(Math.max(projected(u,2,w,h,d),projected(v,2,w,h,d)));
            size.x=Math.max(size.x,Math.max(Math.abs(a.x),Math.abs(b.x))+r.x);
            size.y=Math.max(size.y,Math.max(Math.abs(a.y),Math.abs(b.y))+r.y);
            size.z=Math.max(size.z,Math.max(Math.abs(a.z),Math.abs(b.z))+r.z);
        }
        return size;
    }

    /** Skyway uses directly authored moving solids with no model proxy. */
    crossesBox(start: Vec, end: Vec, box: Box, shiftX: number) {
        const { a, b, extent } = this;
        if (start.z - extent.z > box.max.z || end.z + extent.z < box.min.z) return false;
        for (const cell of this.cells) {
            a.copy(cell.a).add(start);
            a.x += shiftX;
            b.copy(cell.b).add(end);
            if (sweepAABB(a, b, box, cell.r)) return true;
        }
        return false;
    }

    contact(o:Obstacle,meta:AssetMeta,proxy:ProxyData|undefined,start:Vec,end:Vec,old:Vec,time:number) {
        const {min,max}=collisionBounds(o,meta,proxy), {a,b,extent}=this;
        const dx=o.position.x-old.x,dy=o.position.y-old.y,dz=o.position.z-old.z;
        if (Math.max(start.x+dx,end.x)+extent.x<min.x || Math.min(start.x+dx,end.x)-extent.x>max.x ||
            Math.max(start.y+dy,end.y)+extent.y<min.y || Math.min(start.y+dy,end.y)-extent.y>max.y ||
            Math.max(start.z+dz,end.z)+extent.z<min.z || Math.min(start.z+dz,end.z)-extent.z>max.z) return null;
        let first: Contact|null=null;
        for(const cell of this.cells){
            const r=cell.r;
            a.copy(cell.a).add(start); b.copy(cell.b).add(end);
            if (Math.max(a.x+dx,b.x)+r.x<min.x || Math.min(a.x+dx,b.x)-r.x>max.x ||
                Math.max(a.y+dy,b.y)+r.y<min.y || Math.min(a.y+dy,b.y)-r.y>max.y ||
                Math.max(a.z+dz,b.z)+r.z<min.z || Math.min(a.z+dz,b.z)-r.z>max.z) continue;
            const hit=obstacleContact(o,meta,proxy,a,b,r,old,time);
            if(hit && (!first || hit.t<first.t)) first=hit;
            if(first?.t===0) break;
        }
        return first;
    }
}
