import { animatedFittings, fitMovements, type MotionRange, type Movement } from './scenery-motion';
import type { Carving } from './voxel-carving';
import * as T from 'three';
import { rgb, type Inks } from './scenery-palette';

const rings = new Map<number, number[][]>();
function circle(n: number) {
    let ring = rings.get(n);
    if (!ring) {
        ring = Array.from({ length: n }, (_, i) => [
            Math.cos(((i + 0.5) * 2 * Math.PI) / n),
            Math.sin(((i + 0.5) * 2 * Math.PI) / n),
        ]);
        rings.set(n, ring);
    }
    return ring;
}

/**
 * Immediate geometry writer. Local X/Y run across a measured rectangle, Z
 * comes out of the surface. Never allocate a Three geometry per brick, nail
 * or leaf. One shared vertex-colour mesh is emitted per animated joint.
 */
export class SceneryForm {
    private points: number[] = [];
    private colors: number[] = [];
    private indices: number[] = [];
    private ranges?: MotionRange[];
    private offset = 0;
    motion(kind: Movement, a: number, b: number, c: number, emit: () => void) {
        const start = this.points.length / 3;
        emit();
        const end = this.points.length / 3;
        if (end > start) (this.ranges ??= []).push({ start, end, kind, a, b, c });
    }
    private frame = new T.Matrix4();
    private color: number[] = [];
    private unit = 1;
    private thickness = 1;
    private breadth = 1;
    fine = false;
    variant = 0;
    constructor(readonly inks: Inks) {}
    get triangles() {
        return this.indices.length / 3;
    }
    begin(frame: T.Matrix4, w: number, h: number, depth: number, fine: boolean, variant: number) {
        this.frame.copy(frame).scale(new T.Vector3(w, h, depth));
        this.unit = w / h;
        this.breadth = w;
        this.thickness = depth;
        this.variant = variant;
        this.fine = fine;
        this.offset = this.points.length;
    }
    get aspect() {
        return this.unit;
    }
    get width() {
        return this.breadth;
    }
    get rise() {
        return this.thickness;
    }
    get added() {
        return this.points.length !== this.offset;
    }
    // Share only the diagonal of a planar face. A cube still has six crisp
    // normals; adjacent faces, colours and animation ranges never share.
    private quad() {
        const a = this.points.length / 3 - 4;
        this.indices.push(a, a + 1, a + 2, a, a + 2, a + 3);
    }
    private point(x: number, y: number, z: number) {
        const e = this.frame.elements;
        this.points.push(
            e[0] * x + e[4] * y + e[8] * z + e[12],
            e[1] * x + e[5] * y + e[9] * z + e[13],
            e[2] * x + e[6] * y + e[10] * z + e[14]
        );
        this.colors.push(this.color[0], this.color[1], this.color[2]);
    }
    // Footprint and physical depth are decoupled to keep a continuous root
    // even for a broad lintel on a very narrow moving door.
    block(x: number, y: number, w: number, h: number, bottom: number, top: number, ink: number, angle = 0, closed = false) {
        this.color = rgb(ink);
        const c = Math.cos(angle),
            s = Math.sin(angle);
        const emit = (i: number, z: number) => {
            const u = (i === 0 || i === 3 ? -0.5 : 0.5) * w,
                v = (i < 2 ? -0.5 : 0.5) * h;
            this.point(x + u * c - v * s, y + v * c + u * s, z);
        };
        for (let i = 0; i < 4; i++) {
            const j = (i + 1) % 4;
            emit(i, bottom);
            emit(j, bottom);
            emit(j, top);
            emit(i, top);
            this.quad();
        }
        emit(0, top);
        emit(1, top);
        emit(2, top);
        emit(3, top);
        this.quad();
        if (closed || bottom > 0) {
            emit(0, bottom);
            emit(3, bottom);
            emit(2, bottom);
            emit(1, bottom);
            this.quad();
        }
    }
    line(x1: number, y1: number, x2: number, y2: number, w: number, z: number, ink: number, thick = 0.09) {
        const dx = x2 - x1,
            dy = y2 - y1;
        this.block((x1 + x2) / 2, (y1 + y2) / 2, Math.hypot(dx, dy) + 0.015, w, z - thick, z, ink, Math.atan2(dy, dx));
    }
    // Radius is measured in local width units. Preserve round housings even
    // on a narrow seat. dx/dy tilt crystals, leaves and flared capitals.
    post(x: number, y: number, r: number, z0: number, z1: number, ink: number, taper = 1, n = 8, dx = 0, dy = 0) {
        const ring = circle(n);
        this.color = rgb(ink);
        const emit = (i: number, high: boolean) => {
            const [u, v] = ring[i],
                radius = high ? r * taper : r;
            this.point(x + u * radius + (high ? dx : 0), y + v * radius * this.unit + (high ? dy : 0), high ? z1 : z0);
        };
        for (let i = 0; i < n; i++) {
            const j = (i + 1) % n;
            emit(i, false);
            emit(j, false);
            emit(j, true);
            if (taper > 0) {
                emit(i, true);
                this.quad();
            } else {
                const a = this.points.length / 3 - 3;
                this.indices.push(a, a + 1, a + 2);
            }
        }
        const cap = (high: boolean) => {
            const a = this.points.length / 3;
            for (let i = 0; i < n; i++) emit(i, high);
            for (let i = 1; i < n - 1; i++) this.indices.push(a, a + i + (high ? 0 : 1), a + i + (high ? 1 : 0));
        };
        if (taper > 0) cap(true);
        if (z0 > 0) cap(false);
    }
    /** Local up is the measured face normal. All three voxel edges keep
     * the same world length, even when the patch is wide and shallow. */
    stand(shape: Carving, x: number, y: number, z: number, scale: number, yaw = 0) {
        const basis = this.frame.clone();
        const pitch = scale * this.breadth;
        this.frame
            .multiply(new T.Matrix4().makeTranslation(x, y, z))
            .scale(new T.Vector3(scale, scale * this.unit, pitch / this.thickness))
            .multiply(new T.Matrix4().makeRotationX(Math.PI * 0.5))
            .multiply(new T.Matrix4().makeRotationY(yaw));
        this.carve(shape);
        this.frame.copy(basis);
    }
    carve(shape: Carving) {
        for (const [x, y, z, axis, sign, w, h, code] of shape.surface()) {
            const swatch = rgb(code & 0xffffff);
            const exposure = 1 - 0.115 * Math.floor(code / 16777216);
            this.color = swatch.map((c) => Math.round(exposure * c));
            const u = sign > 0 ? w : 0,
                v = sign > 0 ? 0 : h;
            const emit = (a: number, b: number) => {
                if (axis === 0) this.point(x, y + a, z + b);
                else if (axis === 1) this.point(x + b, y, z + a);
                else this.point(x + a, y + b, z);
            };
            emit(0, 0);
            emit(u, v);
            emit(w, h);
            emit(w - u, h - v);
            this.quad();
        }
    }
    mesh(material: T.Material, label: string) {
        const g = new T.BufferGeometry();
        g.setAttribute('position', new T.Float32BufferAttribute(this.points, 3));
        g.setAttribute('color', new T.Uint8BufferAttribute(this.colors, 3, true));
        g.setIndex(this.indices);
        if (this.ranges) {
            fitMovements(g, this.ranges);
            // A static sibling (e.g. a rotating wheel with a shader-animated
            // river on the root) must not inherit the custom attribute.
            material = material.clone();
            material.name = animatedFittings;
        }
        g.computeVertexNormals();
        const vectors = g.attributes.normal.array;
        const normals = new Int8Array(vectors.length);
        for (let i = 0; i < normals.length; i++) normals[i] = Math.round(vectors[i] * 127);
        g.setAttribute('normal', new T.BufferAttribute(normals, 3, true));
        g.computeBoundingBox();
        g.computeBoundingSphere();
        const mesh = new T.Mesh(g, material);
        mesh.name = 'Atelier_' + label;
        return mesh;
    }
}
