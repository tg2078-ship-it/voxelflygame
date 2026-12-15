import type { Blocks } from './voxel-batch';
import { brass, gold, spruce, velvet, white, sides } from './starlight-carriage';

const hoof = 0x32203a,
    chocolate = 0x613329,
    cream = 0xf4d7ac,
    hide = 0xb6683d,
    cinnamon = 0x87432a;
const rein = 0x6f2931,
    dark = 0x271e2c,
    glint = 0xfffada;
const dorsal = [
    [-0.84, 0.39, 0.78],
    [-0.66, 0.47, 0.94],
    [-0.34, 0.5, 0.97],
    [0.06, 0.5, 0.99],
    [0.4, 0.48, 1.02],
    [0.71, 0.47, 0.94],
    [0.94, 0.366, 0.73],
];

function bell(b: Blocks, x: number, y: number, z: number, k: number) {
    b.box(x, y, z, 0.16 * k, 0.18 * k, 0.16 * k, brass);
    b.box(x, y - 0.072 * k, z, 0.205 * k, 0.072 * k, 0.205 * k, gold);
    b.box(x, y - 0.136 * k, z, 0.075 * k, 0.068 * k, 0.077 * k, chocolate);
}

function harness(b: Blocks, x: number, y: number, z: number, side: number, a: number, lean: number, surge: number) {
    // Leather traces sag between the moving chest and the eyelets in the bow.
    // The thinner steering lines go all the way back to the pilot's mittens.
    for (let line = 0; line < 2; line++) {
        const startX = side * (line ? 0.62 : 1.56),
            startY = line ? 1.45 : 0.95,
            startZ = line ? -0.72 : -1.89;
        const endX = x - side * (line ? 0.33 : 0.41),
            endY = y + (line ? 0.79 : 0.064),
            endZ = z - (line ? 0.84 : 0.45);
        let px = startX,
            py = startY,
            pz = startZ;
        const tension = side * lean * 0.094;
        for (let j = 1; j <= 13; j++) {
            const k = j / 13,
                arc = Math.sin(k * Math.PI);
            const qx = startX + (endX - startX) * k + arc * (side * (line ? 0.04 : 0.18) - lean * 0.24);
            const qy =
                startY +
                (endY - startY) * k +
                arc * ((line ? -0.074 : -0.46) + (0.39 * surge + tension) * (line ? 0.13 : 1) + 0.047 * Math.sin(a - 3 * k));
            const qz = startZ + (endZ - startZ) * k;
            b.beam(px, py, pz, qx, qy, qz, line ? 0.044 : 0.095, line ? chocolate : rein, line ? 0.043 : 0.083);
            if (!line && j % 4 === 2) {
                b.box(qx, qy, qz, 0.127, 0.126, 0.123, brass);
                bell(b, qx, qy - 0.105, qz + 0.038 * Math.sin(a + j), 0.87);
            }
            px = qx;
            py = qy;
            pz = qz;
        }
    }
}

function leg(b: Blocks, x: number, y: number, z: number, l: number, fore: number, phase: number, surge: number, coat: number) {
    // Hind knees fold forwards and the front knees tuck under the chest.
    // Solve the two segments from their common pivot to keep hooves attached.
    const cycle = phase + fore * 1.34 + l * (0.77 - 0.15 * fore);
    const kick = Math.sin(cycle),
        fold = 0.5 - 0.5 * Math.cos(cycle - 0.31);
    const upper = (0.75 + 0.23 * surge) * kick - fore * 0.19;
    const lower = upper + fore * (0.2 + fold * 0.94) + 0.12 * Math.sin(cycle - 0.62);
    const ax = x + l * 0.323,
        ay = y - 0.14,
        az = z + fore * 0.56;
    const ky = ay - 0.59 * Math.cos(upper),
        kz = az - 0.59 * Math.sin(upper);
    const fy = ky - 0.58 * Math.cos(lower),
        fz = kz - 0.58 * Math.sin(lower);
    b.box(ax, ay, az, 0.337, 0.53, 0.42, coat, 0, 0, upper * 0.49);
    b.beam(ax, ay, az, ax, ky, kz, 0.24, coat, 0.26);
    b.box(ax, ky, kz, 0.233, 0.222, 0.238, chocolate, 0, 0, upper);
    b.beam(ax, ky, kz, ax, fy, fz, 0.165, chocolate, 0.18);
    b.box(ax, fy + 0.18 * Math.cos(lower), fz + 0.18 * Math.sin(lower), 0.19, 0.167, 0.189, cream, 0, 0, lower);
    b.box(ax, fy + 0.09 * Math.cos(lower), fz + 0.09 * Math.sin(lower), 0.207, 0.06, 0.2, brass, 0, 0, lower);
    b.box(ax, fy, fz - 0.036, 0.24, 0.175, 0.302, hoof, 0, 0, lower - 0.1);
}

function antler(b: Blocks, x: number, y: number, z: number, l: number, bob: number) {
    let px = x + l * 0.224,
        py = y + 0.249,
        pz = z + 0.115;
    for (let j = 0; j < 5; j++) {
        const dx = 0.31 + j * 0.163,
            qx = x + l * dx;
        const qy = y + 0.55 + [0, 0.205, 0.274, 0.36, 0.63][j],
            qz = z + 0.118 + j * 0.053 + bob * j;
        b.beam(px, py, pz, qx, qy, qz, j > 2 ? 0.095 : 0.129, j === 4 ? cream : chocolate);
        if (j < 4) {
            const tx = qx + l * (j === 0 ? -0.052 : 0.05),
                ty = qy + (j === 0 ? 0.4 : 0.263),
                tz = qz - (j === 0 ? 0.236 : 0.046);
            b.beam(qx, qy, qz, tx, ty, tz, 0.085, j < 2 ? chocolate : 0x906044);
            b.box(tx, ty + 0.041, tz, 0.089, 0.13, 0.089, cream, l * 0.12);
        }
        px = qx;
        py = qy;
        pz = qz;
    }
}

/** The two animals have different coats, gait leads, ear flicks and blink phases. */
export function reindeer(b: Blocks, lights: Blocks, side: number, t: number, lean: number, surge: number) {
    const lead = side < 0;
    const a = t + side * 0.71 + Math.sin(0.22 * t + side) * 0.135;
    const x = side * 2.63 + lean * 0.39 + 0.061 * Math.sin(a * 0.5),
        y = 0.57 + 0.167 * Math.sin(a),
        z = -3.91 - 0.36 * surge + side * 0.206;
    const coat = lead ? hide : cinnamon,
        tack = lead ? velvet : spruce;
    const bob = 0.128 * Math.sin(a - 0.79);
    const head = y + 1.047 + bob,
        faceZ = z - 1.055 - 0.12 * surge;
    harness(b, x, y, z, side, a, lean, surge);
    for (const [dz, h, w] of dorsal) {
        b.box(x, y, z + dz, w, h * 1.82, 0.41, coat);
        b.box(x, y - h * 0.83, z + dz, w * 0.83, 0.14, 0.406, cream);
        b.box(x, y + h * 0.87, z + dz, w * 0.81, 0.124, 0.398, chocolate);
    }
    b.box(x, y + 0.044, z - 0.45, 1.046, 1.028, 0.206, tack);
    b.box(x, y + 0.05, z - 0.479, 1.06, 1.031, 0.05, gold);
    b.box(x, y + 0.469, z + 0.255, 0.926, 0.126, 0.945, tack);
    for (const l of sides) {
        b.box(x + l * 0.51, y + 0.23, z + 0.252, 0.064, 0.52, 0.86, tack);
        b.box(x + l * 0.543, y + 0.047, z + 0.257, 0.042, 0.066, 0.84, gold);
        b.box(x + l * 0.55, y + 0.24, z + 0.25, 0.069, 0.213, 0.213, cream, 0.1, 0, 0.78);
        b.box(x + l * 0.54, y + 0.09, z - 0.446, 0.119, 0.209, 0.219, brass, 0.15);
        for (const k of [0, 1, 2])
            b.box(x + l * (0.494 - k * 0.037), y + 0.19 - 0.077 * k, z + 0.685 + k * 0.13, 0.048, 0.094, 0.105, cream);
        for (const pos of sides) leg(b, x, y, z, l, pos, a, surge, coat);
    }
    const flick = 0.53 + 0.42 * Math.sin(a - 0.89);
    b.box(x, y + 0.167, z + 1.145, 0.3, 0.311, 0.435, cream, 0, 0, -flick);
    b.box(x, y + 0.2 + 0.14 * Math.sin(flick), z + 1.29, 0.259, 0.248, 0.244, white, 0, 0, -flick);
    // A layered white ruff, brass collar and a flying scarf.
    b.beam(x, y + 0.041, z - 0.63, x, head, faceZ + 0.041, 0.69, coat, 0.71);
    for (let j = 0; j < 4; j++)
        b.box(x, y + 0.082 + j * 0.172, z - 1.01 - j * 0.087, 0.49 + j * 0.048, 0.22, 0.27, j === 3 ? white : cream);
    b.box(x, y + 0.592, z - 0.876, 0.854, 0.216, 0.915, tack, 0, 0, -0.28);
    b.box(x, y + 0.562, z - 0.89, 0.878, 0.05, 0.936, brass, 0, 0, -0.28);
    bell(b, x, y + 0.333, z - 1.353, 1.24);
    let sx = x + side * 0.31,
        sy = y + 0.66,
        sz = z - 0.66;
    for (let j = 0; j < 7; j++) {
        const ex = x + side * (0.34 + j * 0.04) - lean * 0.024 * j;
        const ey = y + 0.65 + j * 0.033 + 0.098 * Math.sin(a * 0.72 - j * 0.78);
        const ez = sz + 0.228 + 0.057 * surge;
        b.beam(sx, sy, sz, ex, ey, ez, 0.217, j === 4 ? gold : tack, 0.089);
        sx = ex;
        sy = ey;
        sz = ez;
    }
    b.box(x, head, faceZ, 0.842, 0.71, 0.839, coat, 0, 0, bob * 0.42);
    b.box(x, head + 0.342, faceZ + 0.037, 0.683, 0.178, 0.696, coat);
    b.box(x, head + 0.432, faceZ - 0.047, 0.365, 0.116, 0.441, chocolate);
    b.box(x, head - 0.107, faceZ - 0.41, 0.736, 0.45, 0.46, cream);
    b.box(x, head - 0.193, faceZ - 0.629, 0.576, 0.243, 0.266, white);
    b.box(x, head - 0.158, faceZ - 0.765, 0.242, 0.034, 0.031, chocolate);
    const noseZ = faceZ - 0.798,
        red = lead ? 0xff233d : hoof;
    b.box(x, head - 0.024, noseZ, 0.316, 0.249, 0.227, red);
    b.box(x - 0.063, head + 0.032, noseZ - 0.118, 0.087, 0.068, 0.031, lead ? 0xffc793 : 0x9f807c);
    if (lead) {
        const size = 0.31 + 0.039 * Math.sin(a * 1.27);
        lights.box(x, head - 0.024, noseZ, size + 0.08, size, size, 0xa50812);
        lights.box(x, head - 0.024, noseZ, size + 0.21, size + 0.14, size + 0.14, 0x5e0a09);
    }
    const blink = Math.cos(t * 0.325 + side * 2.015) > 0.997;
    for (const l of sides) {
        b.box(x + l * 0.365, head + 0.091, faceZ - 0.362, 0.155, 0.247, 0.164, chocolate);
        b.box(x + l * 0.38, head + 0.072, faceZ - 0.444, 0.139, blink ? 0.039 : 0.177, 0.086, dark);
        if (!blink) b.box(x + l * 0.409, head + 0.115, faceZ - 0.494, 0.067, 0.062, 0.023, glint);
        const ear = l * (0.52 + 0.139 * Math.sin(0.49 * t + l + side));
        b.box(x + l * 0.54, head + 0.265, faceZ + 0.113, 0.389, 0.202, 0.241, coat, ear);
        b.box(x + l * 0.571, head + 0.271, faceZ + 0.014, 0.254, 0.098, 0.086, 0xf79484, ear);
        antler(b, x, head, faceZ, l, bob * 0.25);
        b.box(x + l * 0.31, head + 0.143, faceZ - 0.436, 0.153, 0.053, 0.042, cream, l * 0.16);
    }
}
