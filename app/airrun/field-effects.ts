import * as T from 'three';
import { HAZARDS } from './field-course';
import { FIELD } from './tuning';
import type { FlightSimulation } from './simulation';

// One draw for local wind/debris, one for the storm corridor. Nothing spans
// the safe opening; the footprints here use the same radii as adjudication.
export class FieldEffects {
    readonly root = new T.Group();
    private readonly pose = new T.Object3D();
    private readonly debris = new T.InstancedMesh(new T.BoxGeometry(1,1,1),
        new T.MeshBasicMaterial({transparent:true,opacity:.69,depthWrite:false}),36);
    private readonly clouds = new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
        new T.MeshStandardMaterial({color:0x829bb5,flatShading:true,roughness:1}),30);
    constructor() {
        for (const batch of [this.debris,this.clouds]) {
            batch.frustumCulled=false;
            batch.instanceMatrix.setUsage(T.DynamicDrawUsage);
            this.root.add(batch);
        }
    }
    update(sim:FlightSimulation, time:number) {
        const signal=sim.nextSignal;
        this.debris.visible=!!signal;
        if (signal) {
            const spec=HAZARDS[signal.kind], phase=sim.config.settings.reducedMotion?0:time;
            this.debris.material.color.setHex(spec[3]);
            const motion = spec[2];
            for (let i = 0; i < this.debris.count; i++) {
                const strand = i * 2.39996;
                const age = (i * .61803 + phase * .16) % 1;
                const height = age * 2 - 1;
                let angle = strand, radius = FIELD.hazardRadius;
                let x, y, z;
                if (motion === 'brake') {
                    // Crosswinds stream across the warning volume in short horizontal rows.
                    x = height * radius * signal.side;
                    y = Math.sin(strand) * FIELD.hazardHeight;
                    z = Math.cos(strand) * radius;
                    this.pose.rotation.set(0, .1 * Math.sin(strand), .13 * signal.side);
                    this.pose.scale.set(3.1, .18, .32);
                } else {
                    angle += motion === 'roll' ? phase * 1.5 + height : phase * .6;
                    // Spray fans outward as it rises; sleet falls in a narrow column.
                    radius *= motion === 'rise' ? .28 + age * .68
                        : motion === 'sink' ? .76 : .56 + .38 * Math.abs(height);
                    x = Math.cos(angle) * radius;
                    z = Math.sin(angle) * radius;
                    y = (motion === 'sink' ? -height : height) * FIELD.hazardHeight;
                    this.pose.rotation.set(motion === 'sink' ? -.65 : .32, -angle, signal.side * .34);
                    if (motion === 'roll') this.pose.scale.set(2.4, .28, .43);
                    else if (motion === 'boost') this.pose.scale.set(.85, .68, .70);
                    else this.pose.scale.set(.35, motion === 'rise' ? 1.15 : 1.85, .45);
                }
                this.pose.position.set(signal.x + x, signal.y + y, sim.z - signal.z + z);
                this.pose.updateMatrix();
                this.debris.setMatrixAt(i, this.pose.matrix);
            }
            this.debris.instanceMatrix.needsUpdate=true;
        }
        const event=sim.fieldChallenge.active;
        this.clouds.visible=event?.id==='storm';
        if (event?.id==='storm') {
            for (let i=0;i<this.clouds.count;i++) {
                const z=event.start+(i+.5)/this.clouds.count*FIELD.featureLength;
                const phase=i*2.39996+sim.config.seed%17;
                this.pose.position.set((i%2?1:-1)*(60+10*Math.sin(phase)),53+10*Math.cos(phase),sim.z-z);
                this.pose.rotation.set(0,phase,0);this.pose.scale.set(27,11+3*Math.cos(phase),42);
                this.pose.updateMatrix();this.clouds.setMatrixAt(i,this.pose.matrix);
            }
            this.clouds.instanceMatrix.needsUpdate=true;
        }
    }
}
