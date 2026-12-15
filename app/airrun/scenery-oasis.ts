import * as T from 'three';
import { type Joinery, cedar, copper, cream, honey, jade, sides, steel } from './scenery-joinery';

// Palm trunk centres, height of the last wooden ring, reach and phyllotaxis
// offset. Each hand-measured crown grows from the existing trunk, including
// on the lower-resolution palms where the leaflets used to float in space.
const groves:Record<string,number[][]>={
    desert_oasis:[[7.34,10.37,4.01,3.53,.9],[-7.63,9.7,2.98,3.01,.39],[-5.62,8.45,-4.99,2.792,.71]],
    oasis_palm_courtyard:[[-3.67,5.1,-3.42,1.99,.151],[4.14,5.32,2.58,2.229,.816],[4.34,4.7,-2.88,1.925,.29],[-3.7,4.42,2.63,1.885,.733]],
    oasis_windpowered_noria:[[-3.489,3.89,2.09,1.742,.57]],
};

// Preserve the wind controller, its low grasses and the dense centre
// foliage. Fold the disconnected outer leaf cubes in towards each trunk.
export function shapePalms(root:T.Group,id:string){
    const coords=groves[id];
    if(!coords)return;
    const point=new T.Vector3(),inverse=new T.Matrix4();
    root.traverse(mesh=>{
        if(!(mesh instanceof T.Mesh) || !mesh.name.startsWith('E12_foliage_wind_static_shell'))return;
        const g=mesh.geometry as T.BufferGeometry;
        const {position}=g.attributes;
        const points=new Float32Array(position.count*3);
        inverse.copy(mesh.matrixWorld).invert();
        for(let i=0;i<position.count;i++){
            point.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);
            if(point.y>2.16){
                let island=coords[0],nearest=Infinity;
                for(const cluster of coords){
                    const d=(cluster[0]-point.x)**2+(cluster[2]-point.z)**2;
                    if(d<nearest){island=cluster;nearest=d;}
                }
                const [x,y,z,r]=island;
                if(point.y>y-r*.613 && nearest<r*r*1.91) point.set(x+(point.x-x)*.364,y+(point.y-y)*.311,z+(point.z-z)*.364);
            }
            point.applyMatrix4(inverse).toArray(points,i*3);
        }
        g.setAttribute('position',new T.BufferAttribute(points,3));
        g.computeBoundingBox();
        g.computeBoundingSphere();
    });
}

function palm(j:Joinery,x:number,y:number,z:number,r:number,phase:number){
    const wood=r*.091;
    j.drum(x,y-r*.42,z,wood,r*.52,cedar,.754,7);
    for(let i=1;i<=(j.fine?6:3);i++)j.drum(x,y-i*.247*r,z,wood*1.022,r*.057,i%2?0xb37138:0x985e36,.934,6);
    j.joint('E12_foliage_wind_static_shell');
    const branches=j.fine?11:8;
    for(let k=0;k<branches;k++){
        const a=2*Math.PI*k/branches+phase,dx=Math.cos(a),dz=Math.sin(a);
        const radius=r*(.887+.148*Math.sin(k*13.14+phase)),tilt=k%3===0?.263:.113;
        const X=x+dx*radius*.52, Y=y+tilt*r, Z=z+dz*radius*.52;
        const tip=y+r*(tilt-.402);
        const ink=[0x598c3d,0x437739,0x689e44,0x4d7830][k%4];
        j.strut(x,y-r*.022,z,X,Y,Z,.188*r,ink,.066*r);
        j.strut(X,Y,Z,x+dx*radius,tip,z+dz*radius,.183*r,k%2?0x76aa47:0x9bb44a,.058*r);
        if(j.fine)for(const side of sides){
            j.strut(X,Y,Z,X+(.17*dx+side*.131*dz)*radius,Y-r*.132,Z+(.17*dz-side*.131*dx)*radius,.094*r,ink,.045*r);
        }
    }
    j.joint();
    if(j.fine)for(let k=0;k<4;k++){
        const a=k*2.4;
        j.drum(x+.098*r*Math.sin(a),y-.157*r,z+.093*r*Math.cos(a),r*.077,r*.17,k%2?copper:0xd99a49,.832,6);
    }
}

export function grove(j:Joinery) {
    const coords=groves[j.meta.id];
    if(!coords)return false;
    for(const [x,y,z,r,phase] of coords)palm(j,x,y,z,r,phase);
    if(j.meta.id==='desert_oasis'){
        // Shaded jetty on the sandy rim and a little reed bed.
        const x=-.716,z=6.546;
        j.box(x,.881,z,3.15,.187,3.816,cedar);
        for(let i=0;i<9;i++)j.box(x,.988,z+(i-4)*.414,3.189,.074,.39,i%3?0xbf7642:0xb16a39);
        for(const s of sides){
            for(const d of sides){
                const X=x+s*1.338,Z=z+d*1.466;
                j.drum(X,.219,Z,.111,2.928,cedar,.843,6);
                j.drum(X,2.921,Z,.166,.173,honey,.812,6);
            }
            j.box(x+s*1.338,3.022,z,.149,.141,3.653,steel);
        }
        for(let i=-3;i<=3;i++)j.box(x+i*.487,3.173,z,.489,.196,3.712,i%2?jade:cream);
        for(const s of sides)j.box(x,3.061,z+s*1.61,3.481,.15,.14,cedar);
        for(let k=0;k<11;k++){
            const X=3.16+k*.094,Z=5.067+.431*Math.sin(k*.83);
            j.drum(X,.427,Z,.058,.77+.727*Math.sin(.49*k)**2,k%2?0x436e3c:0x729b40,.213,5,.264*Math.cos(k),.158);
        }
    }else if(j.meta.id==='oasis_palm_courtyard'){
        for(const s of sides){
            j.box(0,.655,s*2.384,6.714,.135,.224,copper);
            j.box(0,.745,s*2.387,6.72,.084,.202,jade);
            for(const d of sides)j.post(d*2.985,.7,s*2.392,1.416,cedar);
        }
    }
    return true;
}
