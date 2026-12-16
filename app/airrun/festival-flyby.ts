import type { Festival } from './festivals';
import type { Blocks } from './voxel-batch';
import { hash } from './data';
import { parcel } from './starlight-carriage';

const navy = 0x1c2743,
    ice = 0xe2f8ff,
    cream = 0xffefbe,
    amber = 0xffbc4a,
    scarlet = 0xc72e3e;
const teal = 0x16736b,
    coral = 0xf26641,
    sky = 0x7ff4eb,
    indigo = 0x4b397a,
    pink = 0xff96b5;
const sides = [-1, 1];

/** A festival procession shares the normal endless course. The kites have
 * articulated bamboo spars and a two-part tail pulled along by the wind. */
function paperKite(b: Blocks, x: number, y: number, z: number, t: number, spring: boolean) {
    const sway = 0.26 * Math.sin(t * 0.83),
        ink = spring ? 0x813669 : scarlet;
    for (let j = -6; j <= 6; j++) {
        const half = 7 - Math.abs(j),
            v = y + j * 1.75;
        const dx = x - Math.sin(sway) * j * 1.75;
        b.box(dx, v, z, half * 3.33, 1.9, 1.07, ink);
        if (half > 1) b.box(dx, v, z + 0.6, half * 3.33 - 2.52, 1.82, 0.44, spring ? pink : amber);
        if (half > 3) b.box(dx, v, z + 0.89, half * 3.33 - 9.25, 1.77, 0.37, cream);
    }
    b.beam(x + sway * 10, y - 10.8, z + 0.92, x - sway * 10, y + 10.8, z + 0.92, 0.55, navy);
    b.box(x, y, z + 1, 23.52, 0.53, 0.81, navy);
    if (spring) {
        for (let j = 0; j < 5; j++) {
            const a = (j * 2 * Math.PI) / 5;
            b.box(x + Math.cos(a) * 3.46, y + Math.sin(a) * 3.46, z + 1.73, 4.2, 3.38, 1.27, pink, a);
        }
        b.box(x, y, z + 2.17, 3.83, 3.84, 1.23, amber, 0.78);
    } else {
        b.box(x, y, z + 1.63, 7.19, 7.2, 0.86, scarlet, 0.785);
        b.box(x, y, z + 2.18, 4.35, 4.39, 0.46, cream, 0.785);
    }
    for (const s of sides) {
        let px = x + sway * 10,
            py = y - 10,
            pz = z;
        for (let j = 0; j < 11; j++) {
            const a = t * 2.16 - j * 0.73;
            const ex = px + s * 0.68 + Math.cos(a) * 1.07,
                ey = py - 0.94 + Math.sin(a) * 0.73,
                ez = pz - 3.09;
            b.beam(px, py, pz, ex, ey, ez, 1.37, j % 3 === 1 ? cream : ink, 0.74);
            px = ex;
            py = ey;
            pz = ez;
        }
    }
    if (spring)
        for (let j = 0; j < 22; j++) {
            const d = (t * 0.28 + hash(j + 8)) % 1;
            b.box(
                x + Math.sin(j * 27 + d * 5) * 16,
                y + 11 - d * 30,
                z - 5 - j * 2,
                1.19,
                0.5,
                1.18,
                j % 3 ? pink : ice,
                t + j,
                d * 4
            );
        }
}

function koi(b: Blocks, x: number, y: number, z: number, t: number) {
    const body = [4.7, 6.7, 7.8, 8, 8.2, 7.72, 7.11, 6.06, 5.58, 4.59, 3.83, 3.2, 2.61, 2.28];
    let tail = x;
    for (let j = 0; j < body.length; j++) {
        const a = 1.86 * t - 0.49 * j,
            u = x + Math.sin(a) * (0.13 + j * j * 0.022),
            v = y + 0.56 * Math.sin(a * 0.75);
        const r = body[j],
            w = z + 16 - j * 2.66,
            col = j <= 2 || j === 6 || j === 11 ? scarlet : ice;
        b.box(u, v, w, 1.46 * r, 1.92 * r, 2.84, col);
        b.box(u, v, w, 1.86 * r, 1.34 * r, 2.88, col);
        b.box(u, v - r * 0.87, w, r * 0.92, 0.25 * r, 2.81, cream);
        if (j > 1 && j < 10) b.box(u, v + r * 0.983, w, 1.52, 2.97, 2.72, j > 7 ? navy : coral);
        for (const s of sides) {
            if (j > 3 && j < 10)
                for (const k of [-1, 1])
                    b.box(u + s * 0.946 * r, v + k * r * 0.27, w, 1, 2.47, 2.42, (j + k) % 3 ? coral : navy, 0, 0, 0.68);
            if (j === 4) b.box(u + s * 9.32, v - 1.63, w - 3.65, 9.41, 1.54, 8.78, coral, s * 0.4 * Math.cos(t * 3), s * 0.46);
            if (j === 1) {
                b.box(u + s * 5.81, v + 1.19, w + 1.49, 2.12, 3.42, 3.26, amber);
                b.box(u + s * 6.27, v + 1.24, w + 2.35, 1.57, 2.13, 2.25, navy);
                b.box(u + s * 6.24, v + 1.49, w + 3.47, 1.13, 0.99, 0.61, ice);
                b.beam(u + s * 3.14, v - 1.62, w + 4.55, u + s * 9.83, v - 3.71 + Math.sin(t * 2), w + 9, 0.64, amber);
            }
        }
        tail = u;
    }
    b.box(x, y - 0.92, z + 17.42, 6.94, 1.7, 1.91, navy);
    for (const s of sides)
        for (let i = 0; i < 5; i++)
            b.box(tail, y + s * (2 + i * 1.42), z - 20 - i * 1.67, 2.66, 2.08, 6.13, i === 4 ? amber : coral, 0, 0, s * 0.4);
}

function telescope(b: Blocks, x: number, y: number, z: number, t: number) {
    for (let i = -3; i <= 3; i++) {
        b.box(x, y, z + i * 3.3, 11, 9, 3.46, i % 2 ? ice : navy);
        b.box(x, y, z + i * 3.3, 8.41, 11.3, 3.32, i % 2 ? ice : amber);
    }
    for (const s of sides) {
        b.box(x + 13 * s, y, z, 22, 1.39, 1.8, amber);
        for (let j = 0; j < 4; j++) {
            const tx = x + s * (8.71 + j * 4.2);
            b.box(tx, y, z, 4.09, 12, 1.1, 0x253983);
            for (let i = -2; i <= 2; i++) b.box(tx, y + i * 2.13, z + 0.61, 4, 0.32, 0.23, 0x6ba2f2);
        }
    }
    for (let j = 0; j < 16; j++) {
        const a = (j * Math.PI) / 8 + t * 0.43;
        b.box(x + 4.94 * Math.cos(a), y + 4.94 * Math.sin(a), z + 11.97, 1.47, 1.99, 2.6, j % 4 ? amber : ice, a);
    }
    b.box(x, y, z + 12, 5.87, 5.86, 1.53, 0x1476aa, 0.78);
    b.box(x, y, z + 13.03, 3.76, 3.76, 1.15, sky, 0.785);
}

function lantern(b: Blocks, x: number, y: number, z: number, t: number, pumpkin: boolean) {
    for (let j = -4; j <= 4; j++) {
        const r = Math.sqrt(25 - j * j) * 2.3;
        const paint = pumpkin ? (j % 2 ? 0xdc541d : 0xff8935) : j % 2 ? scarlet : cream;
        b.box(x, y + j * 2.4, z, r * 2, 2.59, r * 1.33, paint);
        b.box(x, y + j * 2.4, z, r * 1.36, 2.61, r * 2, paint);
    }
    for (const s of sides) {
        b.beam(x + s * 5.1, y - 8, z, x + s * 3.14, y - 14.51, z, 0.5, amber);
        if (pumpkin) {
            b.box(x + s * 4.22, y + 2.2, z + 11.03, 4.26, 3.09, 1.93, navy, -s * 0.32);
            b.box(x + s * 4.24, y + 1.81, z + 12, 2.61, 1.29, 0.41, amber, -s * 0.32);
        } else {
            b.box(x + s * 5, y + 0.1, z + 11.61, 4.97, 4.95, 1, teal, 0.785);
            b.box(x + s * 5, y + 0.1, z + 12.23, 2.9, 2.9, 0.63, amber, 0.785);
        }
    }
    if (pumpkin) {
        for (let j = -3; j <= 3; j++) b.box(x + j * 1.94, y - 3.44 + 0.21 * j * j, z + 11.23, 2.04, j % 2 ? 1.46 : 2.6, 1.72, navy);
        b.box(x, y + 9.21, z, 25, 1.86, 19, navy);
        for (let j = 0; j < 6; j++)
            b.box(x + j * j * 0.26, y + 11.3 + j * 1.91, z, 13.1 - 1.73 * j, 2.3, 12.4 - 1.67 * j, j === 1 ? indigo : navy);
        b.box(x, y + 13.22, z + 5.21, 3.47, 2.54, 0.87, amber);
        for (let j = 0; j < 3; j++) {
            const a = t * 1.37 + j * 2.09;
            const u = x + Math.sin(a) * 15,
                v = y + 8 + 3 * Math.cos(a * 2.38),
                w = z + Math.cos(a) * 15;
            b.box(u, v, w, 1.61, 1.44, 1.18, navy);
            for (const s of sides) {
                const beat = Math.sin(a * 6) * 1.51;
                b.beam(u + s * 0.53, v, w, u + s * 3.68, v + beat, w, 1.42, indigo, 0.78);
                b.box(u + s * 3.8, v + beat, w, 1.49, 0.83, 1.13, navy, -0.5 * s);
            }
        }
        b.box(x, y - 15.66, z, 7.6, 3.47, 6.72, indigo);
        b.box(x, y - 14.01, z, 8.13, 0.78, 7.28, amber);
    } else {
        parcel(b, x, y - 20, z, 7, 6.28, 6.21, 0);
        for (let i = 0; i < 6; i++) {
            const a = t * 0.4 + (i * Math.PI) / 3;
            b.box(x + Math.sin(a) * 4.44, y + 11.62, z + Math.cos(a) * 4.44, 0.84, 1.35, 0.86, amber);
        }
    }
}

export function festivalActor(b: Blocks, id: Festival['id'], x: number, y: number, z: number, time: number) {
    switch (id) {
        case 'dawn':
        case 'bloom':
            return paperKite(b, x, y, z, time, id === 'bloom');
        case 'surf':
            return koi(b, x, y, z, time);
        case 'lunar':
            return telescope(b, x, y, z, time);
        default:
            return lantern(b, x, y, z, time, id === 'hollow');
    }
}

export function flyby(b: Blocks, event: Festival, distance: number, seed: number, time: number) {
    const index = Math.floor((distance + 440) / 920);
    const salt = seed + index * 1477;
    const side = hash(salt + 7) > 0.5 ? 1 : -1;
    const z = distance - (index * 920 + 316 + hash(salt + 1) * 77);
    if (z > 58 || z < -890) return;
    const x = side * (76 + Math.sin(0.41 * time + index) * 8);
    const y = 64 + 5 * Math.sin(0.83 * time + index) + Math.max(0, -z - 640) ** 2 * 0.008;
    festivalActor(b, event.id, x, y, z, time);
}
