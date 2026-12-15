import * as T from 'three';

function dynamic(count: number, width: number) {
    return new T.InstancedBufferAttribute(new Float32Array(count * width), width).setUsage(T.DynamicDrawUsage);
}

/** Each rig keeps a single draw call. Capacity is an estimate, never a limit
 * on visible parts. Animated rigs often change pose but keep their paint. */
export class Blocks {
    readonly mesh: T.InstancedMesh<T.BoxGeometry, T.MeshBasicMaterial>;
    private unit = new T.Object3D();
    private tint = new T.Color();
    private paint: Int32Array;
    private dirtyColor = false;
    constructor(limit: number) {
        const capacity = Math.max(1, Math.ceil(limit));
        this.mesh = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshBasicMaterial(), capacity);
        this.mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
        this.mesh.instanceColor = dynamic(capacity, 3);
        this.paint = new Int32Array(capacity).fill(-1);
        this.mesh.frustumCulled = false;
        this.mesh.count = 0;
    }

    /** Bake the light once in local space. Preserve the bright upward face and
     * cool the underside so stepped edges stay legible when seen from behind. */
    shaded() {
        const g = this.mesh.geometry,
            n = g.attributes.normal;
        const tint = new Float32Array(n.count * 3);
        for (let i = 0; i < n.count; i++) {
            const light = 0.68 + 0.31 * n.getY(i) - 0.24 * n.getX(i) + 0.09 * n.getZ(i);
            tint.set([light, light, Math.min(1, light + 0.08)], i * 3);
        }
        g.setAttribute('color', new T.BufferAttribute(tint, 3));
        this.mesh.material.vertexColors = true;
        return this;
    }

    private grow() {
        const mesh = this.mesh;
        const size = this.paint.length * 2;
        const matrices = dynamic(size, 16),
            colors = dynamic(size, 3);
        matrices.array.set(mesh.instanceMatrix.array);
        colors.array.set(mesh.instanceColor!.array);
        const paint = new Int32Array(size).fill(-1);
        paint.set(this.paint);
        // Three caches VAOs by mesh and GL buffers by attribute. Release both
        // while the old attributes are still attached, keeping scene references.
        mesh.dispose();
        mesh.instanceMatrix = matrices;
        mesh.instanceColor = colors;
        this.paint = paint;
        this.dirtyColor = true;
    }

    box(x: number, y: number, z: number, w: number, h: number, d: number, color: number, bank = 0, yaw = 0, pitch = 0) {
        const unit = this.unit,
            index = this.mesh.count;
        if (index === this.paint.length) this.grow();
        unit.position.set(x, y, z);
        unit.scale.set(w, h, d);
        unit.rotation.set(pitch, yaw, bank, 'YXZ');
        unit.updateMatrix();
        this.mesh.setMatrixAt(index, unit.matrix);
        if (this.paint[index] !== color) {
            this.mesh.setColorAt(index, this.tint.setHex(color));
            this.paint[index] = color;
            this.dirtyColor = true;
        }
        this.mesh.count++;
    }
    /** Beam between articulated endpoints. The small overlap hides cracks at
     * the joins of segmented reins, trusses and telescoping axles. */
    beam(x: number, y: number, z: number, toX: number, toY: number, toZ: number, width: number, color: number, height = width) {
        const dx = toX - x,
            dy = toY - y,
            dz = toZ - z;
        const flat = Math.hypot(dx, dz);
        this.box(
            x + dx * 0.5,
            y + dy * 0.5,
            z + dz * 0.5,
            width,
            height,
            Math.hypot(flat, dy) + Math.min(width, height) * 0.25,
            color,
            0,
            Math.atan2(dx, dz),
            -Math.atan2(dy, flat)
        );
    }
    dispose() {
        this.mesh.geometry.dispose();
        this.mesh.material.dispose();
        this.mesh.dispose();
    }
    commit() {
        const mesh = this.mesh;
        mesh.visible = mesh.count > 0;
        if (!mesh.visible) return;
        mesh.boundingSphere = null;
        mesh.boundingBox = null;
        const pose = mesh.instanceMatrix;
        pose.clearUpdateRanges();
        pose.addUpdateRange(0, mesh.count * 16);
        pose.needsUpdate = true;
        if (this.dirtyColor) {
            const color = mesh.instanceColor!;
            color.clearUpdateRanges();
            color.addUpdateRange(0, mesh.count * 3);
            color.needsUpdate = true;
            this.dirtyColor = false;
        }
    }
}
