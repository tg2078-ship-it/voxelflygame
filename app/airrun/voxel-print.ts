import * as T from 'three';
import type { Blocks } from './voxel-batch';

/** Orthographic prints of the game rigs. Keep a depth per pixel so that
 * a long runner, reins and a cargo lid can cross in either draw order.
 * Shares the game's instance matrices without a second WebGL context. */
export class VoxelPrint {
    private readonly depth: Float32Array;
    readonly rgba: Uint8ClampedArray<ArrayBuffer>;
    private readonly view = new T.Matrix4();
    private readonly base = new T.Matrix4();
    private readonly pose = new T.Matrix4();
    private readonly angles = new T.Euler();
    private readonly tint = new T.Color();
    private readonly ink = new T.Color();

    constructor(
        readonly width: number,
        readonly height: number
    ) {
        this.depth = new Float32Array(width * height);
        this.rgba = new Uint8ClampedArray(width * height * 4);
    }

    draw(groups: readonly Blocks[], yaw: number, pitch: number, pixelsPerUnit: number, centerY = 0.55, centerZ = -1, bank = 0) {
        const { view, base, pose, tint, width, height } = this;
        this.depth.fill(-Infinity);
        this.rgba.fill(0);
        view.makeRotationFromEuler(this.angles.set(pitch, yaw, bank, 'XYZ'));
        const m = view.elements;
        m[12] = -centerY * m[4] - centerZ * m[8];
        m[13] = -centerY * m[5] - centerZ * m[9];
        for (const { mesh } of groups) {
            if (!mesh.visible) continue;
            mesh.updateWorldMatrix(true, false);
            base.multiplyMatrices(view, mesh.matrixWorld);
            for (let i = 0; i < mesh.count; i++) {
                mesh.getMatrixAt(i, pose);
                mesh.getColorAt(i, tint);
                pose.premultiply(base);
                const e = pose.elements;
                for (let j = 0; j <= 12; j += 4) {
                    e[j] *= pixelsPerUnit;
                    e[j + 1] *= -pixelsPerUnit;
                    e[j + 2] *= pixelsPerUnit;
                }
                e[12] += width * 0.5;
                e[13] += height * 0.5;
                this.face(e, 0, 4, 8);
                this.face(e, 4, 8, 0);
                this.face(e, 8, 0, 4);
            }
        }
        return this.rgba;
    }

    private face(e: readonly number[], n: number, a: number, b: number) {
        const { width, height, depth, rgba, ink } = this;
        const sign = e[n + 2] >= 0 ? 1 : -1;
        const ux = e[a],
            uy = e[a + 1],
            uz = e[a + 2],
            vx = e[b],
            vy = e[b + 1],
            vz = e[b + 2];
        const det = ux * vy - vx * uy;
        if (Math.abs(det) < 0.02) return;
        const x0 = e[12] + (e[n] * sign - ux - vx) * 0.5;
        const y0 = e[13] + (e[n + 1] * sign - uy - vy) * 0.5;
        const z0 = e[14] + (e[n + 2] * sign - uz - vz) * 0.5;
        const minX = Math.max(0, Math.floor(x0 + Math.min(0, ux) + Math.min(0, vx)));
        const minY = Math.max(0, Math.floor(y0 + Math.min(0, uy) + Math.min(0, vy)));
        const maxX = Math.min(width, Math.ceil(x0 + Math.max(0, ux) + Math.max(0, vx)));
        const maxY = Math.min(height, Math.ceil(y0 + Math.max(0, uy) + Math.max(0, vy)));
        if (maxX <= minX || maxY <= minY) return;
        // Warm upper key and a cool reflected light on the far cheek.
        const cosine = (sign * (-0.52 * e[n] - 0.76 * e[n + 1] + 0.37 * e[n + 2])) / Math.hypot(e[n], e[n + 1], e[n + 2]);
        ink.copy(this.tint).multiplyScalar(0.52 + 0.69 * Math.max(0, cosine));
        ink.b += 0.014 * (1 - cosine);
        ink.convertLinearToSRGB();
        const r = ink.r * 255,
            g = ink.g * 255,
            blue = ink.b * 255;
        const du = vy / det,
            dv = -uy / det;
        const edgeU = (0.85 * Math.hypot(ux, uy)) / Math.abs(det);
        const edgeV = (0.85 * Math.hypot(vx, vy)) / Math.abs(det);
        for (let y = minY; y < maxY; y++) {
            const dx = minX + 0.5 - x0,
                dy = y + 0.5 - y0;
            let u = dx * du - (dy * vx) / det,
                v = dx * dv + (dy * ux) / det;
            let index = y * width + minX;
            for (let x = minX; x < maxX; x++, index++, u += du, v += dv) {
                if (u < -0.00001 || u > 1.00001 || v < -0.00001 || v > 1.00001) continue;
                const z = z0 + u * uz + v * vz;
                if (z <= depth[index]) continue;
                depth[index] = z;
                const offset = index * 4;
                const outer = edgeU < 0.16 && edgeV < 0.16 && (u < edgeV || u > 1 - edgeV || v < edgeU || v > 1 - edgeU);
                const light = outer ? 1.08 : 1;
                rgba[offset] = r * light;
                rgba[offset + 1] = g * light;
                rgba[offset + 2] = blue * light;
                rgba[offset + 3] = 255;
            }
        }
    }
}
