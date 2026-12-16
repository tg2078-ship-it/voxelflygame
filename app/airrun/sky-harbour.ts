import type { Blocks } from './voxel-batch';

const red = 0xc24439,
    amber = 0xffb74a,
    linen = 0xffe6b7,
    ink = 0x28364c,
    sea = 0x186163,
    brass = 0xec9945;
const foam = 0xd3eceb,
    steel = 0x798da4,
    blue = 0x354878,
    aqua = 0x72edfc;
const sides = [-1, 1];

/** A postal barge. Its five longitudinal bands rise in steps at the prow. */
export function packetShip(b: Blocks, x: number, y: number, z: number, t: number) {
    for (let j = -6; j <= 6; j++) {
        const q = Math.abs(j);
        const radius = [12.52, 12.4, 12.05, 11.34, 10, 7.92, 4.65][q];
        const seam = q === 3 || q === 6;
        const w = z + j * 5;
        b.box(x, y, w, 1.91 * radius, 0.96 * radius, 5.08, seam ? red : amber);
        b.box(x, y, w, 1.55 * radius, 1.61 * radius, 5.05, seam ? red : 0xfcc56e);
        b.box(x, y, w, 0.94 * radius, 1.92 * radius, 5.07, seam ? 0xe1603f : linen);
        b.box(x, y, w, 1.93 * radius, 1.82, 5.11, sea);
    }
    b.box(x, y - 17, z, 7.4, 3.7, 21.5, red);
    b.box(x, y - 18.74, z, 5, 2.45, 18, ink);
    b.box(x, y - 14.97, z, 8, 2.42, 20.2, sea);
    b.box(x, y - 13.34, z, 8.72, 0.93, 21.9, brass);
    b.box(x, y - 15.25, z - 9.4, 7, 4.43, 4, sea);
    b.box(x, y - 14.63, z - 10.31, 6.7, 2.24, 3.02, linen);
    for (let j = -3; j <= 3; j++) b.box(x, y - 14.88, z + 2.55 * j, 8.18, 1.57, 1.59, linen);
    for (let j = 0; j < 4; j++) b.box(x, y + 4 + j * 2.6, z + 25 + j * 1.77, 1.96, 3.1, 11.38 - j, j === 2 ? linen : red);
    for (const sign of sides) {
        for (let k = -1; k <= 1; k++) {
            b.beam(x + sign * 7, y - 8, z + k * 12, x + sign * 3.46, y - 13.44, z + k * 9, 0.37, ink);
            b.box(x + sign * 3.56, y - 13.46, z + 9 * k, 0.83, 0.87, 0.93, amber);
        }
        for (let j = 0; j < 4; j++) {
            b.box(x + sign * (5 + j * 2.7), y, z + 25 + j * 1.72, 2.87, 1.42, 11.58 - j, red);
        }
        b.box(x + sign * 6, y - 16, z + 1.1, 5.33, 1.27, 3.23, sea);
        b.box(x + sign * 8.74, y - 16, z + 1.2, 3.14, 3.4, 6.64, brass);
        b.box(x + sign * 8.74, y - 16, z + 4.74, 2.18, 2.19, 1.79, ink);
        for (let j = 0; j < 3; j++) {
            const a = t * sign * 9.3 + (j * 2 * Math.PI) / 3;
            b.box(x + sign * 8.74 + 2.13 * Math.cos(a), y - 16 + 2.13 * Math.sin(a), z + 5.76, 4.42, 0.93, 0.71, linen, a);
        }
        b.box(x + sign * 8.74, y - 16, z + 6, 1.94, 1.94, 1.21, red);
        b.box(x + sign * 11.97, y, z, 0.39, 7, 7, sea, 0, 0, 0.785);
        b.box(x + sign * 12.23, y, z, 0.26, 4.6, 4.6, linen, 0, 0, 0.785);
        b.box(x + sign * 12.41, y, z, 0.29, 2.4, 2.4, red, 0, 0, 0.785);
    }
    b.box(x, y, z - 32.6, 5.28, 5.28, 1.4, sea, 0.785);
    b.box(x, y, z - 33.5, 2.18, 2.18, 1.5, brass, 0.785);
}

export function orbitalTug(b: Blocks, x: number, y: number, z: number, t: number) {
    b.box(x, y, z, 8.77, 7.75, 37, steel);
    b.box(x, y + 2.7, z, 6.46, 5.38, 29, foam);
    b.box(x, y - 3.61, z - 1, 6, 2.53, 31, ink);
    b.box(x, y, z + 18.44, 7.48, 5.31, 5.2, foam);
    b.box(x, y, z + 21.42, 5.83, 2.9, 1.7, ink);
    b.box(x, y + 4.62, z + 8, 6.53, 3.85, 9.34, blue);
    b.box(x, y + 5, z + 12.49, 5.64, 2.04, 1.59, aqua);
    b.box(x, y + 6.93, z + 8.27, 6.91, 0.84, 9.8, foam);
    for (let i = 0; i < 3; i++) b.box(x + (i - 1) * 2.21, y + 5, z + 13.39, 0.31, 2.36, 0.31, steel);
    for (const s of sides) {
        b.box(x + s * 8, y - 1, z, 10.1, 3.14, 24.9, ink);
        b.box(x + s * 8, y + 0.7, z + 1, 9.66, 1.1, 22, steel);
        for (let j = -1; j <= 1; j++) {
            const wz = z + 2 + j * 6.44;
            b.box(x + s * 8.62, y + 3.1, wz, 6.91, 4.7, 6.25, j === 0 ? blue : red);
            for (const f of sides) b.box(x + s * 8.62, y + 3.1, wz + 2.34 * f, 7.04, 4.82, 0.52, amber);
        }
        b.box(x + s * 11.21, y - 2.37, z + 9.21, 3.73, 2.87, 9.65, foam);
        b.box(x + s * 11.21, y - 2.37, z + 14, 2.43, 1.4, 0.89, aqua);
        b.box(x + s * 8.35, y + 1, z - 11, 7.36, 7.14, 9.73, blue);
        b.box(x + s * 8.35, y + 1, z - 14, 7.71, 7.47, 1.37, amber);
        b.box(x + s * 8.35, y + 1, z - 16, 6.49, 6.23, 3.57, ink);
        const plume = 6 + 1.22 * Math.sin(t * 7 + s);
        b.box(x + s * 8.35, y + 1, z - 17 - plume * 0.5, 4, 4, plume, 0x41aedf);
        b.box(x + s * 8.35, y + 1, z - 17 - plume * 0.65, 2, 2, plume * 1.31, aqua);
        b.box(x + s * 6.71, y + 6, z - 11, 0.93, 7.46, 5.55, foam);
        b.box(x + s * 6.71, y + 9.53, z - 11, 1, 1, 5.71, red);
        b.box(x + s * 6.71, y + 10.09, z - 11.78, 0.75, 0.56, 0.8, aqua);
    }
}
