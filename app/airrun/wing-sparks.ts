import * as T from 'three';

// Mirrored strips follow the aircraft's interpolated wing tips. The first
// few cubes fold inward before the two helices peel away into the wake.
export class WingSparks {
    readonly mesh = new T.InstancedMesh(
        new T.BoxGeometry(1, 1, 1),
        new T.MeshBasicMaterial({ toneMapped: false }),
        72
    );
    private readonly pose = new T.Object3D();
    private readonly ink = new T.Color();
    private start = -Infinity;
    private linked = false;

    constructor() {
        this.mesh.name = 'Wing tip glints';
        this.mesh.visible = false;
        this.mesh.frustumCulled = false;
        this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.mesh.setColorAt(0, this.ink);
        this.mesh.instanceColor!.setUsage(T.DynamicDrawUsage);
    }

    cue(kind: string, time: number) {
        if (kind === 'damage' || kind === 'rescue' || kind === 'crash' || kind === 'e-start') {
            this.start = -Infinity;
        } else if (kind === 'precision-link' || (kind === 'precision' && time - this.start > (this.linked ? .95 : .32))) {
            this.linked = kind === 'precision-link';
            this.start = time;
        }
    }

    update(time: number, left: T.Vector3, right: T.Vector3, orientation: T.Quaternion, offsetZ: number, reduced: boolean) {
        const age = time - this.start;
        const { mesh, pose, linked } = this;
        mesh.visible = false;
        mesh.count = 0;
        if (reduced || age < 0 || age > (linked ? .92 : .42)) return;
        const count = linked ? 18 : 9;
        const strands = linked ? 2 : 1;
        for (let side = -1; side <= 1; side += 2) {
            const origin = side < 0 ? left : right;
            for (let strand = 0; strand < strands; strand++) {
                for (let i = 0; i < count; i++) {
                    const t = (age - i * (linked ? .018 : .014) - strand * .055) / (linked ? .55 : .30);
                    if (t <= 0 || t >= 1) continue;
                    const arc = t * (linked ? 4.7 : 2.7) + strand * Math.PI;
                    const release = Math.max(0, (t - .09) / .91);
                    const sweep = (1 - (1 - release) ** 3) * (linked ? 3.5 : 1.5);
                    const radius = (.22 + sweep * .26) * Math.sin(t * Math.PI);
                    const x = side * (sweep + radius * Math.cos(arc) - .28 * Math.sin(Math.min(1, t * 6) * Math.PI));
                    const y = radius * Math.sin(arc) + .55 * t;
                    const z = t * (linked ? 8 : 4);
                    pose.position.set(x, y, z).applyQuaternion(orientation).add(origin);
                    pose.position.z += offsetZ;
                    pose.rotation.set(.18 * Math.cos(arc), side * (.16 + .68 * (1 - t)), side * arc);
                    pose.quaternion.premultiply(orientation);
                    const width = (.04 + .13 * Math.sin(Math.PI * t)) * (1 - i / count * .55) * (linked ? 1.3 : 1);
                    pose.scale.set(width, width, width * (1.2 + 2.4 * (1 - t)));
                    pose.updateMatrix();
                    mesh.setMatrixAt(mesh.count, pose.matrix);
                    const mint = (side < 0) !== !!strand;
                    this.ink.setHex(i % 5 === 0 ? 0xffffec : mint ? 0x49f5ec : 0xffba50);
                    mesh.setColorAt(mesh.count++, this.ink);
                }
            }
        }
        mesh.visible = mesh.count > 0;
        mesh.instanceMatrix.needsUpdate = true;
        mesh.instanceColor!.needsUpdate = true;
    }
}
