import type { Movement } from './scenery-motion';
import type { Carving } from './voxel-carving';
import * as T from 'three';
import { SceneryForm } from './scenery-form';
import type { Inks } from './scenery-palette';
import type { AssetMeta } from './types';

export const sides = [-1, 1] as const;
export const carbon = 0x162838,
    steel = 0x617789,
    cream = 0xffedd2,
    nickel = 0xb2c7c5;
export const copper = 0xc17739,
    honey = 0xffb447,
    glass = 0x235366,
    lamp = 0xffecad,
    scarlet = 0xd93632;
export const cedar = 0x80452e,
    tile = 0x27384b,
    blue = 0x2c668e,
    jade = 0x317d75;

/** Metre-space detail on a measured point of the unposed model. Vertices are
 * written into the same joint meshes as doors, eaves and surface decorations. */
export class Joinery {
    private form: SceneryForm;
    private frame = new T.Matrix4();
    private axis = new T.Matrix4().makeRotationX(-Math.PI / 2);
    private origin = new T.Vector3();
    private end = new T.Vector3();
    private matrix = new T.Matrix4();
    private up = new T.Vector3(0, 1, 0);
    private right = new T.Vector3(1, 0, 0);
    private target: T.Object3D;
    constructor(
        private root: T.Object3D,
        private groups: Map<T.Object3D, SceneryForm>,
        readonly tones: Inks,
        readonly meta: AssetMeta,
        readonly level: number,
        readonly fine: boolean
    ) {
        this.target = root;
        this.form = this.select(root);
    }
    private select(node: T.Object3D) {
        const pen = this.groups.get(node) ?? new SceneryForm(this.tones);
        this.target = node;
        this.frame.copy(node.matrixWorld).invert();
        return pen;
    }
    joint(name?: string) {
        const node = (name && this.root.getObjectByName(name)) || this.root;
        if (this.target !== node) this.form = this.select(node);
        return this;
    }
    private start(matrix: T.Matrix4) {
        if (!this.groups.has(this.target)) this.groups.set(this.target, this.form);
        this.form.begin(matrix, 1, 1, 1, this.fine, 0);
    }
    /** For lightweight movement on the root of a non-rigged landmark. */
    motion(kind: Movement, a: number, b: number, c: number, emit: () => void) {
        this.form.motion(kind, a, b, c, emit);
    }
    carve(shape: Carving, x: number, y: number, z: number, pitch: number, yaw = 0) {
        this.matrix.makeRotationY(yaw).scale(this.origin.setScalar(pitch)).setPosition(x, y, z);
        this.start(this.matrix.premultiply(this.frame));
        this.form.carve(shape);
    }
    box(x: number, y: number, z: number, w: number, h: number, d: number, ink: number, yaw = 0) {
        this.start(this.matrix.multiplyMatrices(this.frame, this.axis));
        this.form.block(x, -z, w, d, y - h * 0.5, y + h * 0.5, ink, yaw, true);
    }
    drum(x: number, y: number, z: number, r: number, h: number, ink: number, top = 1, n = this.fine ? 10 : 7, dx = 0, dz = 0) {
        this.start(this.matrix.multiplyMatrices(this.frame, this.axis));
        this.form.post(x, -z, r, y, y + h, ink, top, n, dx, -dz);
    }
    /** Section perpendicular to both end points. The overlap at each
     * end keeps cables and braces connected when viewed from below. */
    strut(x: number, y: number, z: number, u: number, v: number, w: number, size: number, ink: number, depth = size) {
        const a = this.origin.set(x, y, z),
            b = this.end.set(u, v, w);
        const len = a.distanceTo(b);
        if (len < 0.0001) return;
        this.matrix.lookAt(b, a, Math.abs(v - y) > 0.999 * len ? this.right : this.up).setPosition(a);
        this.start(this.matrix.premultiply(this.frame));
        this.form.block(0, 0, size, depth, -size * 0.19, len + size * 0.19, ink, 0, true);
    }
    band(x: number, y: number, z: number, r: number, thickness: number, ink: number, alongX = false, n = this.fine ? 16 : 10) {
        for (let j = 0; j < n; j++) {
            const a = (2 * Math.PI * j) / n,
                b = (2 * Math.PI * (j + 1)) / n;
            const i = r * Math.cos(a),
                k = r * Math.cos(b);
            this.strut(
                x + (alongX ? 0 : i),
                y + r * Math.sin(a),
                z + (alongX ? i : 0),
                x + (alongX ? 0 : k),
                y + r * Math.sin(b),
                z + (alongX ? k : 0),
                thickness,
                ink
            );
        }
    }
    post(x: number, y: number, z: number, h: number, ink: number, bulb = lamp) {
        this.drum(x, y, z, 0.103, h * 0.77, ink, 0.86, 6);
        this.drum(x, y + h * 0.73, z, 0.196, h * 0.084, ink, 1.12, 6);
        this.drum(x, y + h * 0.81, z, 0.178, h * 0.192, bulb, 0.91, 6);
        this.drum(x, y + h, z, 0.232, 0.205, ink, 0.21, 6);
    }
    /** A short fence with regular uprights aligned to a specific ledge. */
    rails(x: number, y: number, z: number, u: number, w: number, h: number, count: number, ink: number) {
        const t = Math.min(0.078, h * 0.091);
        for (let j = 0; j <= count; j++)
            this.box(x + ((u - x) * j) / count, y + h * 0.5, z + ((w - z) * j) / count, t, h + 0.062, t, ink);
        this.strut(x, y + h, z, u, y + h, w, t * 1.17, ink);
        if (this.fine) this.strut(x, y + h * 0.47, z, u, y + h * 0.47, w, t * 0.671, ink);
    }
    panes(x: number, y: number, z: number, w: number, h: number, count: number, frame = cream, tint = glass) {
        const t = w / count;
        this.box(x, y, z, w, h, 0.264, frame);
        for (let i = 0; i < count; i++) {
            const dx = x + (i - (count - 1) * 0.5) * t;
            this.box(dx, y, z, t * 0.823, h * 0.82, 0.316, i % 3 === 1 ? blue : tint);
            if (this.fine) this.box(dx, y + h * 0.17, z, t * 0.833, 0.048, 0.344, nickel);
        }
        this.box(x, y - h * 0.5, z, w * 1.042, 0.127, 0.372, frame);
    }
    tree(x: number, y: number, z: number, h: number, top: number, mid: number, trunk = cedar) {
        this.drum(x, y, z, h * 0.057, h * 0.69, trunk, 0.772, 6, h * 0.074);
        this.drum(x, y + h * 0.41, z, h * 0.313, h * 0.31, mid, 1.08, 7, h * 0.06);
        this.drum(x + h * 0.06, y + h * 0.71, z, h * 0.349, h * 0.213, top, 0.617, 7, -h * 0.042);
        if (this.fine) this.drum(x + h * 0.018, y + h * 0.918, z, h * 0.225, h * 0.119, top, 0.427, 7);
    }
}
