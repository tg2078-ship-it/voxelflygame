import * as T from 'three';
import { Blocks } from './voxel-batch';
import { hash, damp } from './data';
import { brass, gold, velvet, wine, white, spruce, leather, sides, buildCarriage, parcel } from './starlight-carriage';
import { reindeer } from './starlight-team';

const bundle = [0.98, 1.26, 1.38, 1.41, 1.32, 1.14, 0.79, 0.53, 0.48, 0.72, 0.84];
const shades = [wine, 0x941d37, velvet, 0xc82638, 0xdb3942, 0xce3139, velvet, wine, gold, velvet, 0xce3139];
const skin = 0xffb486;

function courier(b: Blocks, t: number, lean: number, surge: number) {
    const bounce = 0.039 * Math.sin(t - 0.64),
        x = -lean * 0.111,
        z = 0.37 - 0.152 * surge;
    b.box(x, 0.86, z, 1.03, 0.55, 0.798, velvet);
    b.box(x, 1.217, z, 0.957, 0.409, 0.796, velvet);
    b.box(x, 0.977, z, 1.08, 0.143, 0.817, 0x452438);
    b.box(x, 0.982, z - 0.417, 0.223, 0.176, 0.077, brass);
    b.box(x, 1.435, z, 1.013, 0.164, 0.846, white);
    const head = 1.765 + bounce;
    b.box(x, head, z, 0.828, 0.679, 0.749, skin, lean * 0.053);
    b.box(x, head - 0.061, z + 0.269, 0.948, 0.598, 0.376, white);
    b.box(x, head - 0.157, z - 0.332, 0.865, 0.338, 0.272, white);
    for (let i = 0; i < 3; i++) b.box(x, head - 0.342 - 0.092 * i, z - 0.437, 0.71 - i * 0.218, 0.133, 0.208, white);
    b.box(x, head + 0.079, z, 0.864, 0.137, 0.78, leather);
    b.box(x, head + 0.069, z - 0.393, 0.33, 0.084, 0.068, gold);
    b.box(x, head - 0.039, z - 0.485, 0.198, 0.129, 0.124, 0xef8c63);
    for (const l of sides) {
        b.box(x + l * 0.188, head + 0.09, z - 0.446, 0.301, 0.246, 0.111, gold);
        b.box(x + l * 0.188, head + 0.09, z - 0.504, 0.224, 0.182, 0.06, 0x0e3e56);
        b.box(x + l * 0.188 - 0.033, head + 0.117, z - 0.54, 0.077, 0.048, 0.021, 0x82d8dc);
        b.box(x + l * 0.228, head - 0.134, z - 0.506, 0.311, 0.115, 0.129, white, l * 0.197);
        b.box(x + l * 0.438, head - 0.086, z + 0.017, 0.139, 0.319, 0.367, white);
        b.box(x + l * 0.478, head + 0.052, z + 0.028, 0.182, 0.347, 0.343, wine);
        b.box(x + l * 0.58, 1.243, z - 0.027, 0.308, 0.417, 0.434, velvet, l * 0.118);
        b.beam(x + l * 0.589, 1.274, z - 0.042, l * 0.62, 1.433, -0.545, 0.279, velvet);
        b.box(l * 0.62, 1.416, -0.485, 0.312, 0.317, 0.173, white, 0, 0, 0.185);
        b.box(l * 0.62, 1.451, -0.664, 0.249, 0.265, 0.282, spruce);
        b.box(l * 0.52, 1.478, -0.734, 0.122, 0.167, 0.172, spruce);
    }
    b.box(x, head + 0.356, z, 0.931, 0.197, 0.862, white);
    b.box(x, head + 0.512, z, 0.842, 0.187, 0.797, velvet);
    b.box(x, head + 0.671, z + 0.056, 0.686, 0.167, 0.66, velvet);
    const tip = z + 0.583 + surge * 0.142,
        cy = head + 0.688 + 0.034 * Math.sin(t - 1.23);
    b.beam(x, head + 0.703, z + 0.041, x + 0.228, cy, tip, 0.354, velvet, 0.258);
    b.box(x + 0.274, cy - 0.149, tip, 0.264, 0.315, 0.281, velvet);
    b.box(x + 0.307, cy - 0.366, tip, 0.274, 0.274, 0.276, white, lean * 0.194);
}

function freight(b: Blocks, t: number, lean: number, surge: number) {
    // Bow parcels sit low. The heavy centre of the sack reacts later than
    // the sled, with the knot, ties and postal label trailing a little more.
    const lag = 0.105 * lean + 0.047 * Math.sin(t - 0.61),
        sway = 0.093 * surge;
    const base = 0.5,
        z = 2.088;
    for (let i = 0; i < bundle.length; i++) {
        const k = i * 0.1,
            w = bundle[i];
        b.box(base + lag * k, 0.85 + i * 0.173, z + sway * k, w, 0.189, w * 0.813, shades[i], -0.128 * lean * k);
    }
    for (const l of sides) {
        b.box(base + l * 0.252 + lag * 0.4, 1.43, z + 0.553 + sway * 0.4, 0.087, 0.55, 0.046, wine, l * 0.15);
        b.box(base + lag + l * 0.262, 2.26, z + 0.238 + sway, 0.49, 0.128, 0.149, gold, l * 0.322);
    }
    b.box(base + lag, 2.236, z + 0.245 + sway, 0.16, 0.164, 0.128, gold, 0.77);
    b.beam(base + lag, 2.22, z + 0.283 + sway, base - 0.25 + lag, 1.99, z + 0.489 + sway, 0.068, brass);
    b.box(base - 0.26 + lag, 1.94, z + 0.506 + sway, 0.289, 0.264, 0.066, white, 0.187 + lag);
    b.box(base - 0.253 + lag, 1.968, z + 0.544 + sway, 0.113, 0.113, 0.036, spruce, 0.68);
    parcel(b, -0.807, 0.797, 2.226, 0.991, 0.734, 0.934, 0);
    parcel(b, -1.142, 0.797, 1.524, 0.512, 0.688, 0.494, 1);
    parcel(b, -0.879, 1.539, 2.264, 0.759, 0.564, 0.69, 2);
    parcel(b, -0.94, 2.109, 2.226, 0.445, 0.359, 0.438, 3);
    parcel(b, 1.324, 0.806, 2.37, 0.455, 0.85, 0.66, 5);
    parcel(b, 1.332, 1.66, 2.36, 0.42, 0.483, 0.491, 1);
    parcel(b, -0.279, 1.505, 1.648, 0.391, 0.343, 0.43, 4);
}

/** The entire sled and team use three draws, including emissive particles. */
export class Sleigh {
    readonly root = new T.Group();
    readonly hull = new Blocks(448).shaded();
    readonly rig = new Blocks(480).shaded();
    readonly dust = new Blocks(160);
    private gait = 0;
    private tilt = 0;
    private surge = 0;
    constructor() {
        this.root.add(this.hull.mesh, this.rig.mesh, this.dust.mesh);
        this.dust.mesh.material.depthWrite = false;
        this.dust.mesh.material.blending = T.AdditiveBlending;
        this.dust.mesh.material.transparent = true;
        this.dust.mesh.material.toneMapped = false;
        buildCarriage(this.hull);
        this.update(0, 0, 0, false);
    }
    update(dt: number, roll: number, boost: number, reduced: boolean, braking = 0) {
        const motion = reduced ? 0 : 1;
        this.surge = damp(this.surge, boost - 0.47 * braking, 4.6, dt);
        this.tilt = damp(this.tilt, roll, 5, dt);
        if (!reduced) this.gait += dt * (6.21 + 4.64 * this.surge);
        const t = this.gait,
            lean = reduced ? 0 : this.tilt,
            surge = reduced ? 0 : this.surge,
            b = this.rig;
        this.root.rotation.x = motion * (0.024 * Math.sin(t - 0.6) + 0.046 * surge);
        this.root.position.y = motion * 0.069 * Math.sin(t);
        b.mesh.count = 0;
        this.dust.mesh.count = 0;
        freight(b, t, lean, surge);
        courier(b, t, lean, surge);
        for (const side of sides) reindeer(b, this.dust, side, t, lean, surge);
        b.commit();

        if (!reduced)
            for (let i = 0; i < 51; i++) {
                const v = (hash(i * 113) + t * 0.109) % 1,
                    s = (1 - v) * (0.096 + 0.086 * Math.max(0, surge));
                const dir = i % 2 ? 1 : -1;
                const x = dir * (1.64 + v * Math.sin(i * 11 + t * 0.52)) - 0.24 * lean * v;
                const y = -1.16 + v * Math.sin(i + t),
                    z = 3.5 + v * (6 + 7 * surge);
                const a = t + i;
                if (i % 4 === 0) {
                    for (let j = 0; j < 3; j++) this.dust.box(x, y, z, s * 0.41, s * 3.64, s * 0.38, 0xa2ddff, a + (j * Math.PI) / 3);
                    this.dust.box(x, y, z, s, s, s, white);
                } else this.dust.box(x, y, z, s, s, s * (1 + Math.max(0, surge) * 4), i % 5 === 0 ? 0x64caff : gold, a);
            }
        this.dust.commit();
    }
    dispose() {
        this.root.removeFromParent();
        this.hull.dispose();
        this.rig.dispose();
        this.dust.dispose();
    }
}
