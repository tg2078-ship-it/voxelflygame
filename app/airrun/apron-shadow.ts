import * as T from 'three';

const side = 192;

/** Project the parked silhouette onto the stand. Near contacts leave a small
 * dark impression, with a wider penumbra below the wings. Rebuild only when
 * the selection changes, never on orbit, zoom, lighting or animation frames. */
export class ApronShadow {
    private texels = new Uint8Array(side * side * 4);
    private texture = new T.DataTexture(this.texels, side, side, T.RGBAFormat);
    private coat = new T.MeshBasicMaterial({
        color: 0x020d19,
        map: this.texture,
        transparent: true,
        depthWrite: false,
        toneMapped: false,
    });
    readonly mesh = new T.Mesh(new T.PlaneGeometry(), this.coat);
    private source?: T.Vector3[];
    constructor() {
        this.texture.magFilter = this.texture.minFilter = T.LinearFilter;
        this.mesh.rotation.x = -Math.PI / 2;
        this.mesh.visible = false;
        this.mesh.renderOrder = 1;
    }
    private imprint(points: T.Vector3[]) {
        let range = 3;
        for (const p of points) range = Math.max(range, Math.abs(p.x), Math.abs(p.z));
        const span = (range + 2.8) * 2;
        this.mesh.scale.set(span, span, 1);
        const density = (side - 1) / span;
        const floor = new Float32Array(side * side).fill(Infinity);
        for (const p of points) {
            const i = Math.round((p.x + span * 0.5) * density) + side * Math.round((span * 0.5 - p.z) * density);
            floor[i] = Math.min(floor[i], Math.max(0, p.y));
        }
        const data = this.texels;
        data.fill(255);
        for (let i = 3; i < data.length; i += 4) data[i] = 0;
        for (let i = 0; i < floor.length; i++) {
            const y = floor[i];
            if (y > 8) continue;
            const cx = i % side,
                cy = Math.floor(i / side);
            const radius = Math.min(2.68, 0.34 + 0.94 * y) * density;
            const falloff = 1 / (radius * radius),
                alpha = 200 / (1 + 1.65 * y);
            const right = Math.min(side - 1, cx + radius),
                bottom = Math.min(side - 1, cy + radius);
            for (let py = Math.max(0, Math.ceil(cy - radius)); py <= bottom; py++) {
                const peak = 1 - (py - cy) ** 2 * falloff;
                for (let px = Math.max(0, Math.ceil(cx - radius)); px <= right; px++) {
                    const weight = peak - (px - cx) ** 2 * falloff;
                    if (weight <= 0) continue;
                    const j = (px + py * side) * 4 + 3;
                    data[j] = Math.max(data[j], alpha * weight * weight);
                }
            }
        }
        this.texture.needsUpdate = true;
        this.source = points;
    }
    update(points: T.Vector3[], pose: T.Vector3, parked: boolean) {
        const alpha = 1 - T.MathUtils.smoothstep(pose.y, 0.53, 4);
        this.mesh.visible = parked && points.length > 0 && alpha > 0;
        if (!this.mesh.visible) return;
        if (this.source !== points) this.imprint(points);
        this.mesh.position.set(pose.x, Math.abs(pose.z) < 16 ? 0.507 : 0.405, pose.z);
        this.coat.opacity = alpha;
    }
    dispose() {
        this.mesh.removeFromParent();
        this.mesh.geometry.dispose();
        this.coat.dispose();
        this.texture.dispose();
        this.source = undefined;
    }
}
