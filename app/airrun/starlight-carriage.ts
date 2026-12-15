import type { Blocks } from './voxel-batch';

export const brass = 0xe79838,
    gold = 0xffda7a,
    velvet = 0xb3203c,
    wine = 0x571c36,
    white = 0xfff4dd;
export const spruce = 0x11675d,
    leather = 0x733844,
    sides = [-1, 1] as const;
const cherry = 0xd82e42,
    shadow = 0x351d37,
    mint = 0x69d7b5,
    oldGold = 0xc87831;
const rims = [1.53, 1.36, 1.08, 0.82, 0.72, 0.67, 0.64, 0.68, 0.76, 0.9, 1.12, 1.28, 1.55, 1.79, 1.92];
const bow = [
    [-0.65, -1.45],
    [-0.51, -1.61],
    [-0.33, -1.77],
    [-0.1, -1.86],
    [0.12, -1.95],
    [0.34, -2.02],
    [0.58, -2.09],
    [0.8, -2.1],
    [1, -2.03],
    [1.16, -1.88],
    [1.24, -1.7],
];
const curl = [
    [-1.73, -1.3],
    [-2.08, -1.25],
    [-2.38, -1.08],
    [-2.55, -0.82],
    [-2.59, -0.5],
    [-2.5, -0.25],
    [-2.28, -0.13],
    [-2.07, -0.2],
    [-2.02, -0.39],
    [-2.16, -0.5],
];

function seal(b: Blocks, y: number, z: number, face: number) {
    // Enamel compass rose with a white four-point highlight in a brass bezel.
    b.box(0, y, z, 0.82, 0.82, 0.12, oldGold, 0.785);
    b.box(0, y, z + face * 0.055, 0.7, 0.7, 0.12, spruce, 0.785);
    for (const a of [0, Math.PI / 2, 0.785, -0.785]) {
        const h = a === 0 ? 0.98 : a === Math.PI / 2 ? 0.82 : 0.55;
        b.box(0, y, z + face * 0.115, 0.098, h, 0.061, gold, a);
    }
    b.box(0, y, z + face * 0.163, 0.22, 0.22, 0.08, white, 0.785);
}

export function buildCarriage(b: Blocks) {
    b.box(0, -0.45, 0.86, 3.41, 0.34, 4.26, shadow);
    b.box(0, -0.22, 0.86, 3.66, 0.18, 4.4, brass);
    b.box(0, -0.069, 0.86, 3.57, 0.13, 4.34, wine);
    for (let i = -4; i <= 4; i++) b.box(i * 0.36, 0.012, 0.74, 0.34, 0.06, 3.98, i % 2 ? 0x995043 : 0x803336);
    // Bent timber risers carry a hooked brass shoe. The cold steel edge sits
    // just under the gilding, catching light as the runners bank past camera.
    for (const side of sides) {
        const x = side * 1.59;
        b.box(x, -1.295, 0.89, 0.26, 0.18, 5.39, brass);
        b.box(x, -1.394, 0.92, 0.31, 0.076, 5.46, 0x94bdce);
        b.box(x + side * 0.134, -1.25, 0.87, 0.036, 0.054, 5.35, gold);
        for (const z of [-0.87, 0.93, 2.68]) {
            b.box(x, -0.93, z, 0.24, 0.72, 0.26, leather, 0, 0, 0.29);
            b.beam(x, -1.19, z - 0.15, x, -0.51, z - 0.57, 0.16, oldGold);
            b.beam(x, -1.19, z - 0.07, x, -0.51, z + 0.48, 0.16, oldGold);
            b.box(x, -1.19, z - 0.093, 0.35, 0.13, 0.46, gold);
            b.box(x + side * 0.13, -0.85, z + 0.025, 0.07, 0.13, 0.13, gold, 0.65);
        }
        for (let i = 1; i < curl.length; i++) {
            const [z0, y0] = curl[i - 1],
                [z, y] = curl[i];
            b.beam(x, y0, z0, x, y, z, 0.255, i % 4 === 0 ? brass : gold, 0.17);
        }
        b.box(x, -0.48, -2.19, 0.24, 0.2, 0.19, white, 0.8);
        b.box(x, -1.21, 3.49, 0.26, 0.17, 0.48, brass, 0, 0, -0.53);
        b.box(x, -1.07, 3.66, 0.29, 0.19, 0.25, gold);
        b.beam(x, -0.89, -0.9, x, -0.51, -2.19, 0.16, leather);
        b.beam(x, -0.49, -2.21, x, 0.12, -1.69, 0.18, brass);
        // Scalloped carved side boards, inset scroll and two lines of rivets.
        for (let i = 0; i < rims.length; i++) {
            const h = rims[i],
                z = -1.57 + i * 0.322,
                wx = side * 1.68;
            b.box(wx, h * 0.5 - 0.09, z, 0.41, h + 0.16, 0.33, i % 4 === 0 ? 0xc4293e : velvet);
            b.box(wx, h + 0.028, z, 0.52, 0.115, 0.345, gold);
            b.box(wx, h - 0.073, z, 0.49, 0.084, 0.328, oldGold);
            b.box(wx + side * 0.224, 0.036, z, 0.069, 0.147, 0.326, wine);
            b.box(wx + side * 0.222, 0.19 + (h - 0.65) * 0.65, z, 0.06, 0.089, 0.331, brass);
            if (i % 2 === 0) b.box(wx + side * 0.235, -0.09, z, 0.055, 0.079, 0.079, gold, 0.7);
        }
        for (let i = 0; i < 7; i++) {
            const z = 1.35 + 0.25 * i,
                y = 0.28 + i * i * 0.022;
            b.box(side * 1.932, y, z, 0.085, 0.26, 0.34, i % 2 ? 0x1b836d : spruce, 0, 0, -i * 0.093);
            if (i % 2) b.box(side * 1.98, y + 0.12, z, 0.096, 0.105, 0.105, white, 0.6);
        }
        for (let i = 0; i < 4; i++) b.box(side * 1.94, 0.47 + i * 0.12, 2.32 + 0.13 * i, 0.061, 0.17, 0.17, cherry, 0.6);
        // Stacked carriage lamps are visible above the parcels from behind.
        for (const z of [-1.56, 2.93]) {
            const y = z < 0 ? 1.62 : 2.01;
            b.box(x, y + 0.03, z, 0.36, 0.13, 0.34, leather);
            b.box(x, y + 0.22, z, 0.252, 0.34, 0.27, 0xffb84d);
            b.box(x, y + 0.22, z, 0.265, 0.17, 0.28, white);
            b.box(x, y + 0.46, z, 0.41, 0.12, 0.39, oldGold);
            b.box(x, y + 0.55, z, 0.24, 0.115, 0.24, brass);
            b.box(x, y + 0.65, z, 0.1, 0.1, 0.1, gold, 0.79);
        }
    }
    for (let i = 0; i < bow.length; i++) {
        const [y, z] = bow[i];
        b.box(0, y, z, 3.35, 0.241, 0.324, i > 8 ? brass : i % 3 ? velvet : cherry);
        if (i > 0 && i < 9) for (const side of sides) b.box(side * 1.27, y, z - 0.146, 0.12, 0.241, 0.1, brass);
    }
    b.box(0, 1.29, -1.67, 3.43, 0.13, 0.4, white);
    seal(b, 0.5, -2.24, -1);
    for (const s of sides) {
        for (let i = 0; i < 4; i++) b.box(s * (0.48 + 0.18 * i), 0.44 + 0.067 * i, -2.239, 0.21, 0.12, 0.09, gold);
        b.box(s * 1.56, 0.64, -1.78, 0.4, 1.23, 0.46, velvet);
        b.box(s * 1.56, 1.21, -1.81, 0.49, 0.13, 0.62, brass);
    }
    // Upholstered cockpit, tufted back and arm rests.
    b.box(0, 0.25, 0.38, 2.5, 0.35, 1.52, shadow);
    b.box(0, 0.444, 0.38, 2.54, 0.18, 1.55, spruce);
    b.box(0, 0.56, 0.38, 2.53, 0.067, 1.57, mint);
    b.box(0, 1.01, 1.08, 2.56, 1.2, 0.4, spruce, 0, 0, 0.115);
    b.box(0, 1.64, 1.14, 2.74, 0.16, 0.46, gold);
    b.box(0, 1.74, 1.14, 2.61, 0.098, 0.42, white);
    for (let i = -3; i <= 3; i++) {
        b.box(i * 0.35, 1.06, 0.872, 0.31, 1.03, 0.137, i % 2 ? spruce : 0x1d796a, 0, 0, 0.115);
        b.box(i * 0.35, 1.28, 0.826, 0.07, 0.076, 0.073, gold);
    }
    for (const side of sides) {
        b.box(side * 1.2, 0.7, 0.27, 0.28, 0.38, 1.39, wine);
        b.box(side * 1.2, 0.908, 0.29, 0.34, 0.147, 1.48, cherry);
        b.box(side * 1.2, 0.971, 0.29, 0.37, 0.076, 1.5, brass);
    }
    // Stern breastwork and a sealed North Pole mail hatch.
    b.box(0, 0.39, 2.11, 3.31, 0.79, 1.58, leather);
    b.box(0, 0.71, 2.98, 3.55, 1.73, 0.28, velvet);
    b.box(0, 0.77, 3.16, 2.7, 1.16, 0.19, wine);
    b.box(0, 0.82, 3.275, 2.34, 0.89, 0.05, velvet);
    for (const y of [0.16, 1.4]) b.box(0, y, 3.19, 3.28, 0.1, 0.18, brass);
    b.box(0, 1.56, 2.98, 3.58, 0.145, 0.39, gold);
    for (const s of sides) {
        for (let i = 0; i < 5; i++) b.box(s * (0.49 + 0.14 * i), 0.7 + i * 0.073, 3.326, 0.158, 0.19, 0.069, i % 2 ? brass : gold);
        b.box(s * 1.435, 0.81, 3.198, 0.3, 0.89, 0.19, oldGold);
        b.box(s * 1.435, 0.83, 3.31, 0.251, 0.59, 0.081, 0xff6643);
        b.box(s * 1.435, 0.88, 3.364, 0.16, 0.24, 0.04, white);
    }
    seal(b, 0.805, 3.32, 1);
    b.commit();
}

const paper = [spruce, 0x457dbe, 0xf5ad32, 0xc83657, 0x498466, 0x5f467d];
const ribbon = [gold, white, velvet, white, mint, 0xffcd42];
export function parcel(b: Blocks, x: number, y: number, z: number, w: number, h: number, d: number, style: number) {
    const c = paper[style],
        r = ribbon[style],
        top = y + h;
    b.box(x, y + h * 0.5, z, w, h, d, c);
    b.box(x, top - h * 0.09, z, w * 1.05, 0.18 * h, d * 1.05, c);
    b.box(x, y + h * 0.5, z, w * 0.164, h * 1.04, d * 1.07, r);
    b.box(x, y + h * 0.5, z, w * 1.07, h * 1.05, d * 0.19, r);
    for (const s of sides) {
        b.box(x + s * w * 0.154, top + h * 0.098, z, w * 0.32, h * 0.094, d * 0.19, r, s * 0.55);
        b.box(x + s * w * 0.257, top + h * 0.084, z, w * 0.129, h * 0.13, d * 0.19, r, -s * 0.55);
    }
    b.box(x, top + h * 0.081, z, w * 0.13, h * 0.16, d * 0.214, r);
}
