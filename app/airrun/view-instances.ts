import * as T from 'three';

/**
 * Three frustum-tests an InstancedMesh as a single sphere. A pier in front
 * of the camera used to submit every identical pier behind the aircraft too.
 * Retain the full transforms for collision/readiness and compact only the
 * instance buffer that goes to WebGL. A photo orbit can expose any side.
 */
export class ViewInstances {
    readonly source: Float32Array;
    private bounds:T.Sphere;
    private last: Int32Array;
    private changed:Uint8Array;
    private shape=new T.Sphere();
    private transform=new T.Matrix4();
    constructor(readonly meshes:T.InstancedMesh[],capacity:number) {
        this.source=new Float32Array(capacity*16);
        this.last=new Int32Array(capacity).fill(-1);
        this.changed=new Uint8Array(capacity);
        this.bounds=new T.Sphere();
        for(const mesh of meshes){
            if(!mesh.geometry.boundingSphere) mesh.geometry.computeBoundingSphere();
            this.bounds.union(mesh.geometry.boundingSphere!);
            mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
            // Avoid a stale whole-batch sphere after an animated placement moves.
            mesh.frustumCulled=false;
        }
    }
    set(i:number,matrix:T.Matrix4) {
        matrix.toArray(this.source,i*16);
        this.changed[i]=1;
    }
    submit(count:number, offset:T.Vector3,frustum?:T.Frustum) {
        let n=0,dirty=false;
        for(let i=0;i<count;i++) {
            if(frustum) {
                this.shape.copy(this.bounds).applyMatrix4(this.transform.fromArray(this.source,i*16));
                this.shape.center.add(offset);
                this.shape.radius+=.5;
                if(!frustum.intersectsSphere(this.shape)) continue;
            }
            if(this.last[n]!==i || this.changed[i]) {
                const transform=this.source.subarray(i*16,i*16+16);
                for(const m of this.meshes) m.instanceMatrix.array.set(transform,n*16);
                this.last[n]=i;
                dirty=true;
            }
            this.changed[i]=0;
            n++;
        }
        // A moved object may reappear in an old slot after being invisible.
        // Invalidate the tail so the old transform can never be reused.
        if(n<this.meshes[0]?.count) this.last.fill(-1,n,this.meshes[0].count);
        for(const m of this.meshes) {
            m.count=n;
            m.visible=n>0;
            if(dirty) m.instanceMatrix.needsUpdate=true;
        }
        return n;
    }
}
