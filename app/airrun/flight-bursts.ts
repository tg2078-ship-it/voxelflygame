import type { Vector3 } from 'three';
import { Blocks } from './voxel-batch';
import { hash } from './data';

type Cue = 'ring' | 'shield' | 'rescue' | 'damage' | 'crash' | 'e-start';

/** Wing-mounted feedback stays visible through the chase camera's transit
 * across a pickup. A single dynamic batch, with no particle allocations. */
export class FlightBursts {
    private readonly blocks = new Blocks(120);
    readonly mesh = this.blocks.mesh;
    private start = -10;
    private cue: Cue = 'ring';
    private duration = 0;

    constructor() {
        this.mesh.name = 'wing-feedback';
        this.mesh.material.toneMapped = false;
    }

    trigger(kind: string, time: number) {
        if (kind !== 'ring' && kind !== 'shield' && kind !== 'rescue' &&
            kind !== 'damage' && kind !== 'crash' && kind !== 'e-start') return;
        if (kind === 'ring' && time < this.start + this.duration && this.cue !== 'ring') return;
        this.cue = kind;
        this.start = time;
        this.duration = kind === 'crash' ? 1.18 : kind === 'ring' ? .62 : .84;
    }

    update(time: number, left: Vector3, right: Vector3, localZ: number, reduced: boolean) {
        const t = (time - this.start) / this.duration;
        const b = this.blocks;
        this.mesh.count = 0;
        if (t < 0 || t >= 1 || reduced) {
            this.mesh.visible = false;
            return;
        }
        const hit = this.cue === 'damage' || this.cue === 'crash';
        const shell = this.cue === 'shield' || this.cue === 'rescue';
        const color = hit ? 0xff6030 : shell ? 0x65faff : this.cue === 'ring' ? 0xffb539 : 0x42acff;
        const bank = Math.atan2(right.y - left.y, right.x - left.x);
        const cx = (left.x + right.x) * .5, cy = (left.y + right.y) * .5;
        const half = Math.hypot(right.x-left.x, right.y-left.y) * .5;
        for (let side = -1; side <= 1; side += 2) {
            const tip = side < 0 ? left : right;
            if (hit) {
                // A short core flash and tumbling fragments falling behind
                // the wing. Vary drag and delayed ignition per fragment.
                for (let i = 0; i < 24; i++) {
                    const n = hash(i * 877 + side * 317);
                    const age = (t - .12 * n) / (1 - .12 * n);
                    if (age <= 0) continue;
                    const spin = age * (6 + 12 * n);
                    const size = (.08 + .19 * n) * (1 - age * age);
                    const x = tip.x + side * (1 - (1 - age) ** 3) * (n * 6 - 2);
                    const y = tip.y + age * (hash(i * 71) * 11 - 4) - 7 * age * age;
                    b.box(x, y, localZ + tip.z + age * (4 + 8 * n), size, size, size * (2 + (1 - age) * 5),
                        age < .16 ? 0xfff5c9 : i % 3 ? color : 0xffbb5e, spin, spin * .37, spin * .21);
                }
            } else {
                // A broken shell splits outwards. For a pass, a pair of
                // segmented ribbons wrap each wing then curl into the wake.
                for (let strand = -1; strand <= 1; strand += 2) {
                    for (let i = 0; i < 24; i++) {
                        const u = i / 24, age = (t - u * .29) / (1 - u * .29);
                        if (age < 0) continue;
                        const release = 1 - (1 - age) ** 3;
                        const angle = bank + side * strand * (shell ? u * 1.43 : .76 * Math.sin(age * 3.7) + u * .18);
                        const radius = half + .27 + release * (shell ? 4 + hash(i) * 3 : 3.5 + u);
                        const size = (.16 + .09 * (1 - u)) * (1 - age ** 2) * (1 - .52 * u);
                        b.box(cx + side * Math.cos(angle) * radius, cy + side * Math.sin(angle) * radius,
                            localZ + tip.z + age * 5 + u * (shell ? 1 : 7), size, size * (shell ? 3 : 1),
                            shell ? size * 1.5 : .47 * (1 - age), i % 6 < 2 ? 0xfff9e9 : color,
                            angle + (shell ? age * side * 3 : 0), -side * .21, strand * .22);
                    }
                }
            }
        }
        b.commit();
    }
}
