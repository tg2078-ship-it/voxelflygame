import { Blocks } from './voxel-batch';
import { parcel } from './starlight-carriage';

export const STREETS = ['chalet', 'clock', 'market', 'rink', 'tree', 'bakery'] as const;
export type Street = (typeof STREETS)[number] | 'workshop';
export type Lot = {
    x: number;
    y: number;
    foot: number;
    z: number;
    side: number;
    index: number;
    kind: Street;
    lod: 0 | 1 | 2;
};
const frost = 0xe0f2ff,
    powder = 0xfffcf5,
    snow = 0xc4ddee,
    cream = 0xffeda5,
    teal = 0x12636a,
    pine = 0x125747;
const red = 0xbf293d,
    brick = 0x893b48,
    spruce = 0x214858,
    gold = 0xffbd4e,
    cocoa = 0x674136,
    dark = 0x23334d;
const lights = [0xfa4c52, 0xffe092, 0x5cd7ba, 0x6fa9ff];
const sides = [-1, 1];
const skaters = [red, teal, 0xd1882b];

function fir(b: Blocks, x: number, y: number, z: number, h: number, party: boolean, detail: boolean) {
    const k = h / 14;
    b.box(x, y + 2 * k, z, 1.12 * k, 4 * k, 1.12 * k, cocoa);
    const tiers = party ? 6 : 4;
    for (let j = 0; j < tiers; j++) {
        const width = (party ? 9.8 : 6.6) * (1 - (0.78 * j) / (tiers - 1)) * k,
            level = y + (3 + j * (9 / (tiers - 1))) * k;
        b.box(x, level, z, width, 3.2 * k, width, j % 2 ? pine : 0x1b6864, 0, j * 0.73);
        b.box(x, level + 1.53 * k, z, width + 0.07, 0.48 * k, width + 0.07, frost, 0, j * 0.73);
        if (party && detail)
            for (let n = 0; n < 6; n++) {
                const an = (n * Math.PI) / 3 + j * 0.73;
                const r = width * 0.566;
                b.box(
                    x + r * Math.sin(an),
                    level + 0.32 * k,
                    z + r * Math.cos(an),
                    0.59 * k,
                    0.71 * k,
                    0.59 * k,
                    lights[(n + j) % 4]
                );
            }
    }
    if (party) {
        b.box(x, y + 14.38 * k, z, 1.65 * k, 1.65 * k, 0.75 * k, gold, 0.785);
        b.box(x, y + 14.38 * k, z + 0.25 * k, 0.63 * k, 3 * k, 0.4 * k, cream);
        b.box(x, y + 14.38 * k, z + 0.25 * k, 3 * k, 0.59 * k, 0.37 * k, cream);
    }
}

function gable(b: Blocks, x: number, y: number, z: number, wall: number, cap: number, close: boolean) {
    b.box(x, y + 3.71, z, 13, 7.42, 13, wall);
    b.box(x, y + 0.55, z, 13.48, 1.1, 13.46, spruce);
    b.box(x, y + 6.99, z, 13.7, 0.47, 13.73, cap);
    for (let j = 0; j < 6; j++) {
        const w = 16 - j * 2.4;
        b.box(x, y + 7.96 + j * 1.03, z, w, 1.09, 15, frost);
        b.box(x, y + 7.68 + j * 1.03, z + 7.45, w - 2.45, 1.02, 0.38, wall);
        if (close) b.box(x, y + 7.46 + j * 1.03, z, w + 0.15, 0.25, 15.08, cap);
    }
    b.box(x, y + 10.28, z + 7.71, 2.68, 2.68, 0.31, cap, 0.785);
    b.box(x, y + 10.28, z + 7.91, 1.79, 1.79, 0.15, cream, 0.785);
    b.box(x, y + 2.43, z + 6.57, 2.51, 4.81, 0.37, cocoa);
    b.box(x, y + 3.31, z + 6.8, 1.41, 1.6, 0.14, cream);
    b.box(x, y + 4.95, z + 6.99, 3.61, 0.44, 1.96, powder);
    for (const side of sides) {
        b.box(x + side * 4.21, y + 4.12, z + 6.53, 2.66, 3.3, 0.25, cream);
        b.box(x + side * 4.21, y + 4.12, z + 6.73, 0.21, 3.39, 0.29, cap);
        for (const az of [-3.71, 0, 3.71]) b.box(x + side * 6.53, y + 4.14, z + az, 0.28, 3.05, 2.16, 0xffb859);
        if (!close) continue;
        b.box(x + side * 6.39, y + 3.81, z + 6.43, 0.66, 7.52, 0.66, cap);
        b.box(x + side * 4.21, y + 4.38, z + 6.75, 2.73, 0.22, 0.23, cap);
        b.box(x + side * 4.21, y + 2.43, z + 6.91, 3.25, 0.43, 1.21, frost);
        b.box(x + side * 6.69, y + 4.41, z, 0.21, 0.19, 12.7, cap);
        b.box(x + side * 6.73, y + 2.43, z, 0.74, 0.4, 11, frost);
        for (let i = 0; i < 4; i++)
            b.box(x + side * (0.91 + i * 1.55), y + 6.68 - 0.4 * Math.sin(i), z + 7.3, 0.64, 0.63, 0.53, lights[i]);
    }
    if (close)
        for (let i = 0; i < 3; i++)
            b.box(x, y + 0.67 - 0.23 * i, z + 7.15 + i * 0.71, 3.32 + 0.34 * i, 1.43 - 0.46 * i, 0.87, 0x849fbb);
}

function clockTower(b: Blocks, x: number, y: number, z: number, near: boolean) {
    b.box(x, y + 5.17, z, 10.49, 10.36, 10.5, brick);
    b.box(x, y + 1.18, z, 11.19, 2.36, 11.17, dark);
    b.box(x, y + 2.51, z + 5.49, 3.32, 5.11, 0.65, cocoa);
    for (const s of sides) {
        b.box(x + s * 4.91, y + 5.36, z + 5, 0.9, 10.61, 0.9, spruce);
        b.box(x + s * 5.24, y + 6, z, 0.45, 5.83, 3.1, cream);
        b.box(x + s * 2.88, y + 6.95, z + 5.24, 1.49, 3.82, 0.54, cream);
    }
    for (let i = 0; i < 3; i++) b.box(x, y + 10.63 + i * 0.68, z, 13 - 1.6 * i, 0.77, 13 - 1.6 * i, frost);
    b.box(x, y + 15, z, 7.31, 6.36, 7.31, teal);
    for (let i = 0; i < 2; i++) {
        b.box(x, y + 15, z, 4.86, 4.86, 7.68, gold, 0.785 * i);
        b.box(x, y + 15, z, 7.65, 4.86, 4.86, gold, 0, 0, 0.785 * i);
        b.box(x, y + 15, z, 4.1, 4.1, 7.87, cream, 0.785 * i);
        b.box(x, y + 15, z, 7.89, 4.1, 4.1, cream, 0, 0, 0.785 * i);
    }
    if (near)
        for (let i = 0; i < 8; i++) {
            const a = (i * Math.PI) / 4;
            b.box(x + Math.sin(a) * 1.97, y + 15 + Math.cos(a) * 1.97, z + 3.969, 0.188, 0.39, 0.14, brick, -a);
        }
    for (let i = 0; i < 6; i++) b.box(x, y + 18.4 + i * 1.2, z, 10.1 - i * 1.72, 1.25, 10.1 - i * 1.72, i % 3 === 0 ? frost : red);
    b.box(x, y + 25, z, 0.36, 3.2, 0.37, gold);
    b.box(x, y + 26.79, z, 1.46, 1.46, 0.99, cream, 0.785);
}

function booth(b: Blocks, x: number, y: number, z: number, c: number, near: boolean) {
    b.box(x, y + 1.04, z, 7.72, 2.09, 6.11, c);
    b.box(x, y + 2.13, z, 8.21, 0.39, 6.72, cocoa);
    b.box(x, y + 3.89, z - 2.58, 7.36, 3.61, 0.63, cream);
    for (const s of sides) b.box(x + s * 3.56, y + 3.82, z + 2.82, 0.45, 3.96, 0.45, cocoa);
    for (let j = -3; j <= 3; j++) {
        b.box(x + j * 1.18, y + 5.49, z, 1.19, 0.41, 7.74, j % 2 ? powder : c, 0, 0, 0.17);
        b.box(x + j * 1.18, y + 4.74, z + 3.74, 1.2, 0.65, 0.35, j % 2 ? powder : c);
    }
    b.box(x, y + 6.17, z - 2.49, 8.55, 0.78, 3.27, frost, 0, 0, 0.12);
    if (near)
        for (let i = 0; i < 5; i++) {
            b.box(x + (i - 2) * 1.21, y + 2.85, z + 2.08, 0.99, 1.04, 0.99, lights[(i + 1) % 4]);
            b.box(x + (i - 2) * 1.21, y + 2.86, z + 2.08, 0.23, 1.06, 1.031, i % 2 ? gold : powder);
        }
}

export function winterBuildings(b: Blocks, lot: Lot) {
    const { x, y, z, side, foot, kind, lod } = lot;
    const near = lod === 0,
        mid = lod < 2;
    b.box(x, (y + foot) * 0.5 - 0.26, z, 21.66, y - foot, 23.55, 0x829dbc);
    b.box(x, y - 0.35, z, 21.5, 0.7, 23.5, snow);
    // A staggered ice shelf hides the cut sides of the foundation. Always
    // stay within the clearance reserved by the winter lot planner.
    for (const s of sides) {
        for (let j = -1; j <= 1; j++) {
            const phase = Math.sin(lot.index * 5.7 + j * 12.1 + s);
            const q = 2.64 + 0.85 * phase;
            if (!mid) {
                b.box(x + s * 10.4, y - 0.98, z + j * 7.4, q, 1.33, 7.48, frost);
                b.box(x + j * 6.76, y - 0.97, z + s * 11.26, 6.87, 1.16, q, powder);
                continue;
            }
            const drop = 0.16 + 0.27 * (1 + phase);
            b.box(x + s * 10.4, y - drop - 0.66, z + j * 7.4, q, 1.33, 7.48, j === 0 ? 0x8fc7e6 : 0xadd6eb);
            b.box(x + s * 10.4, y - drop, z + j * 7.4, q + 0.12, 0.38, 7.47, frost);
            b.box(x + j * 6.76, y - drop - 0.6, z + s * 11.26, 6.87, 1.16, q, 0x91bcd6);
            b.box(x + j * 6.76, y - drop, z + s * 11.26, 6.86, 0.32, q + 0.11, powder);
        }
        if (near) {
            b.box(x + s * 7.16, y - 0.71, z + 12.91, 3.87, 0.89, 1.83, 0xceebfb, 0, s * 0.18);
            b.box(x + s * 5.27, y - 0.68, z + 13.36, 1.56, 0.7, 1.73, 0xb7e4ed, 0, s * 0.19);
        }
    }
    if (kind === 'market') {
        booth(b, x - side * 4.87, y, z + 3, teal, near);
        booth(b, x + side * 4.62, y, z + 1, red, near);
        fir(b, x + side * 5, y, z - 6, 13, false, near);
        for (const s of sides) b.box(x + s * 9, y + 4.94, z + 8.39, 0.31, 9.91, 0.31, brick);
        for (let i = -4; i <= 4; i++) {
            const level = y + 8.53 + i * i * 0.088;
            b.box(x + 2 * i, level, z + 8.38, 2.12, 0.128, 0.13, cocoa, i * 0.086);
            b.box(x + 2 * i, level - 0.49, z + 8.38, 0.7, 0.83, 0.75, lights[(i + 4) % 4]);
        }
    } else if (kind === 'rink') {
        b.box(x, y + 0.03, z, 16, 0.27, 16, 0x73c4ea);
        b.box(x, y + 0.03, z, 14, 0.27, 14, 0x73c4ea, 0, 0.785);
        for (let j = 0; j < 12; j++) {
            const a = (j * Math.PI) / 6;
            b.box(x + 9.11 * Math.sin(a), y + 0.48, z + 9.11 * Math.cos(a), 4.91, 0.86, 1.67, powder, 0, a);
            if (j % 3 === 0) {
                b.box(x + 9.11 * Math.sin(a), y + 3.22, z + 9.11 * Math.cos(a), 0.53, 5.43, 0.53, spruce);
                b.box(x + 9.11 * Math.sin(a), y + 6, z + 9.11 * Math.cos(a), 1.25, 1.77, 1.25, cream);
                b.box(x + 9.11 * Math.sin(a), y + 7, z + 9.11 * Math.cos(a), 1.81, 0.43, 1.78, red);
            }
        }
        for (const s of sides) fir(b, x + s * 7.63, y, z - 8.77, 14 + s * 2, false, near);
        if (mid) for (const s of sides) b.box(x + 3.17 * s, y + 0.189, z + 2 * s, 4.28, 0.048, 0.28, 0xb6f5ff, 0, 0.52);
    } else if (kind === 'tree') {
        fir(b, x, y, z - 1.91, 23.4, true, mid);
        if (near)
            for (let j = 0; j < 4; j++)
                parcel(b, x - 5.11 + j * 3.39, y, z + 4.39 + (j % 2), 2.95, 1.48 + (j % 2), 2.78, (j + 1) % 5);
        if (!near) for (let j = 0; j < 4; j++) b.box(x - 5 + j * 3.31, y + 1, z + 4.56, 2.96, 2, 2.8, lights[j]);
    } else if (kind === 'clock') {
        clockTower(b, x, y, z - 1.1, mid);
        fir(b, x + side * 7.57, y, z + 5.81, 10.56, false, false);
    } else {
        const mill = kind === 'workshop',
            bake = kind === 'bakery';
        gable(b, x, y, z, mill ? red : bake ? 0xce7244 : teal, mill ? spruce : bake ? brick : cocoa, mid);
        b.box(x + 4, y + 11, z - 3, 2.12, 8.21, 2.06, brick);
        b.box(x + 4, y + 15.12, z - 3, 2.67, 0.65, 2.78, frost);
        b.box(x + 4, y + 15.47, z - 3, 1.53, 0.11, 1.37, dark);
        if (mill) {
            b.box(x, y + 1.36, z + 9.37, 16.7, 1.57, 3.92, spruce);
            b.box(x, y + 2.13, z + 9.37, 17.14, 0.32, 4.16, gold);
            b.box(x - side * 6.89, y + 12, z - 3, 2.61, 24, 2.61, red);
            for (let i = 0; i < 4; i++) b.box(x - side * 6.89, y + 9 + i * 4, z - 3, 2.7, 1.83, 2.7, frost);
            b.box(x - side * 6.89, y + 24, z - 3, 3.81, 0.97, 3.81, gold);
        } else if (bake) {
            b.box(x, y + 4.09, z + 8.48, 6.81, 1.63, 0.43, brick);
            for (let i = -3; i <= 3; i++) b.box(x + i * 1.24, y + 5.56, z + 8, 1.27, 0.47, 3.77, i % 2 ? red : cream, 0, 0, 0.21);
            b.box(x, y + 1.01, z + 8.83, 8.51, 2.02, 1.85, cocoa);
            if (mid) for (let i = -2; i <= 2; i++) b.box(x + 1.42 * i, y + 2.31, z + 8.83, 1.18, 0.67, 0.84, gold, 0.05 * i);
        } else fir(b, x - side * 7.22, y, z + 7.9, 10.71, false, near);
    }
}

function skater(b: Blocks, x: number, y: number, z: number, t: number, j: number, near: boolean) {
    const a = t * (0.63 + j * 0.11) + j * 2.32,
        stride = Math.sin(t * 5.3 + 2 * j);
    const cx = x + Math.cos(a) * (6.16 - j * 1.75),
        cz = z + Math.sin(a) * (5.38 - j * 0.86),
        cy = y + 0.174;
    const c = skaters[j];
    b.box(cx, cy + 1.52, cz, 1.19, 1.33, 1, c, 0.19 * stride, -a);
    b.box(cx, cy + 2.35, cz, 0.97, 0.9, 0.9, 0xffc58c, 0, -a);
    b.box(cx, cy + 2.83, cz, 1.08, 0.37, 1, c, 0, -a);
    b.box(cx, cy + 3.1, cz, 0.44, 0.43, 0.44, powder);
    for (const s of sides) {
        const dx = s * Math.cos(a),
            dz = s * Math.sin(a);
        b.beam(cx + dx * 0.32, cy + 1.62, cz + dz * 0.32, cx + dx * 1.4, cy + 1.56 + stride * s * 0.47, cz + dz * 1.4, 0.34, c);
        b.beam(
            cx + dx * 0.3,
            cy + 1.07,
            cz + dz * 0.3,
            cx + dx * 0.446 + s * 0.377 * stride,
            cy + 0.149,
            cz + dz * 0.444,
            0.39,
            dark
        );
        if (near) b.box(cx + dx * 0.446 + s * 0.377 * stride, cy + 0.141, cz + dz * 0.444, 0.41, 0.261, 0.81, powder, 0, -a);
    }
}

function snowman(b: Blocks, x: number, y: number, z: number, t: number) {
    b.box(x, y + 1.37, z, 2.79, 2.72, 2.59, powder);
    b.box(x, y + 3.52, z, 1.97, 1.91, 1.91, frost);
    b.box(x, y + 3.45, z + 1.15, 0.37, 0.35, 0.85, 0xff7833);
    b.box(x, y + 2.62, z, 2.33, 0.49, 2.29, red);
    b.box(x - 0.72, y + 2.1, z + 1.38, 0.49, 1.58, 0.25, red, 0.233);
    b.box(x, y + 4.52, z, 2.53, 0.32, 2.42, dark);
    b.box(x, y + 5.29, z, 1.72, 1.35, 1.69, dark);
    b.box(x, y + 4.98, z, 1.85, 0.23, 1.77, red);
    for (const k of sides) {
        const a = 0.47 + k * 0.68 * Math.sin(t * 2.91);
        const ax = x + k * (1 + Math.cos(a) * 2.27),
            ay = y + 2.13 + Math.sin(a) * 2.27;
        b.box(x + k * 0.49, y + 3.78, z + 1, 0.262, 0.267, 0.215, dark);
        b.beam(x + k, y + 2.13, z, ax, ay, z, 0.24, cocoa);
        b.box(ax, ay, z, 0.61, 0.74, 0.64, red, k * a);
        b.box(x, y + 1.36 + k * 0.48, z + 1.32, 0.356, 0.367, 0.23, dark);
    }
}

export function winterMotion(b: Blocks, lot: Lot, t: number) {
    const { x, y, z, kind, lod, side, index } = lot;
    if (lod === 2 && kind !== 'workshop') return;
    if (t !== 0) t += index * 1.439;
    if (kind === 'clock') {
        for (let hand = 0; hand < 2; hand++) {
            const a = hand ? t * 0.054 + 2.09 : t * 0.65,
                h = hand ? 1.38 : 2;
            b.beam(x, y + 15, z + 2.977, x + Math.sin(a) * h, y + 15 + Math.cos(a) * h, z + 2.977, 0.22, dark);
            b.beam(
                x - side * 4.05,
                y + 15,
                z - 1.1,
                x - side * 4.05,
                y + 15 + Math.cos(a) * h,
                z - 1.1 + side * Math.sin(a) * h,
                0.22,
                dark
            );
        }
        for (let i = 0; i < 4; i++)
            b.box(
                x - side * (0.55 + i * 1.07),
                y + 25.6 + 0.28 * Math.sin(i - t * 2.29),
                z - 1.1,
                1.19,
                1.88,
                0.34,
                i === 1 ? gold : red
            );
    }
    if (kind === 'rink') {
        for (let i = 0; i < 3; i++) skater(b, x, y, z, t, i, lod === 0);
        return;
    }
    if (kind === 'tree' || kind === 'chalet' || kind === 'market') snowman(b, x + side * 5.78, y, z + 9.5, t);
    if (kind === 'workshop') {
        const xs = x - side * 6.89,
            ys = y + 25.97 + Math.sin(t * 1.46) * 0.16;
        for (let j = 0; j < 4; j++) b.box(xs, ys, z - 3, 1, 7.1, 0.96, gold, j * Math.PI * 0.25 + t * 0.47);
        b.box(xs, ys, z - 3, 1.75, 1.75, 1.46, cream, 0.78);
        // Meshed cog and parcel conveyor sit below the doorway, outboard of the course.
        for (let k = 0; k < 3; k++) b.box(x - side * 6.84, y + 8.34, z - 3, 0.93, 8.33, 8.33, dark, 0, 0, t * 0.57 + k * 0.5236);
        for (let j = 0; j < 6; j++) {
            const a = (j * Math.PI) / 6 + t * 0.57;
            b.box(x - side * 7.61, y + 8.34, z - 3, 0.84, 11.74, 0.94, gold, 0, 0, a);
        }
        b.box(x - side * 8.19, y + 8.34, z - 3, 1.52, 3.37, 3.36, red, 0, 0, t * 0.57);
        for (let j = 0; j < 4; j++) {
            const progress = (t * 0.17 + j * 0.25) % 1;
            const h = Math.min(1, progress * 17, (1 - progress) * 17);
            if (h > 0.05) parcel(b, x - 7.22 + progress * 14.44, y + 2.299, z + 9.37, 2.31, h * 2.03, 2.18, j);
        }
    }
    if (kind === 'bakery' || kind === 'chalet' || kind === 'workshop')
        for (let i = 0; i < (lod === 0 ? 6 : 3); i++) {
            const u = (t * 0.31 + i * 0.167) % 1,
                size = 1.36 * (1 - u) + 0.47;
            b.box(x + 4 + u * 4 * side, y + 16.15 + u * 8, z - 3 + Math.sin(u * 8 + t) * u, size, size, size, 0xb4cedc, u * 0.75, u);
        }
}
