import * as T from 'three';

// One preallocated instance buffer per material, shared by every part of a rig.
export class Blocks {
    readonly mesh: T.InstancedMesh<T.BoxGeometry,T.MeshBasicMaterial>;
    private unit = new T.Object3D();
    private tint = new T.Color();
    constructor(limit:number) {
        this.mesh = new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),limit);
        this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.mesh.frustumCulled=false;
        this.mesh.count=0;
        this.mesh.setColorAt(0,this.tint);
    }
    box(x:number,y:number,z:number,w:number,h:number,d:number,color:number,bank=0,yaw=0,pitch=0) {
        const unit=this.unit;
        unit.position.set(x,y,z);
        unit.scale.set(w,h,d);
        unit.rotation.set(pitch,yaw,bank,'YXZ');
        unit.updateMatrix();
        this.mesh.setMatrixAt(this.mesh.count,unit.matrix);
        this.mesh.setColorAt(this.mesh.count++,this.tint.setHex(color));
    }
    dispose() {
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
        this.mesh.dispose();
    }
    commit() {
        const mesh=this.mesh;
        mesh.visible=mesh.count>0;
        if (!mesh.visible) return;
        mesh.instanceMatrix.needsUpdate=true;
        if (mesh.instanceColor) mesh.instanceColor.needsUpdate=true;
    }
}
