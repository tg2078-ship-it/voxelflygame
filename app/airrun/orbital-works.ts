import { hash, rng } from './data';
import type { District, Solid } from './sky-districts';
import type { Blocks } from './voxel-batch';

const iron = 0x263453,
    black = 0x14243f,
    steel = 0x567599,
    silver = 0x98b0c7,
    ice = 0xd9edf5;
const orange = 0xe66a3b,
    amber = 0xffc964,
    neon = 0x5ce7ef,
    mint = 0x9afce7;
const rockTypes = [
    [0x322942, 0x513e65, 0x775e88, 0x927696, 0x56ecff, 0xc1ffff],
    [0x2b354f, 0x445879, 0x6589af, 0x9db9d2, 0x74dfef, 0xeffffd],
    [0x442e43, 0x714452, 0xa35a50, 0xcd8575, 0xff9a39, 0xffebb3],
    [0x2f2f50, 0x4c4867, 0x645f7e, 0x8683a2, 0xb28bff, 0xffd0f7],
    [0x233349, 0x3f5267, 0x507588, 0x759baa, 0x73dba3, 0xc0ff9b],
];
const sides = [-1, 1] as const;

/** A stepped eroded volume. The ore layer is carved into the same columns
 * as the stone, and fragments occupy the outer rim of a shallow crater. */
export function meteor(b: Blocks, x: number, y: number, z: number, r: number, salt: number, detail: boolean, frozen = false) {
    const rand = rng(salt),
        p = rockTypes[frozen ? 1 : Math.floor(rand() * rockTypes.length)];
    const n = detail ? 9 : 6,
        cell = (2 * r) / n;
    const broad = 0.84 + rand() * 0.42,
        h = 0.67 + rand() * 0.58;
    const strike = (rand() - 0.5) * 0.98,
        dip = (rand() - 0.5) * 0.68,
        cut = rand() * 0.49 - 0.29;
    const hot = rand() > 0.34;
    const crack = rand() - 0.5;
    for (let i = 0; i < n; i++) {
        const a = ((i + 0.5) * 2) / n - 1;
        for (let j = 0; j < n; j++) {
            const v = ((j + 0.5) * 2) / n - 1;
            const edge = 1.01 + rand() * 0.19 - a * a - v * v;
            if (edge < 0) continue;
            const px = x + a * r * broad,
                py = y + v * r * h;
            const rim = (a - strike) ** 2 + (v - dip) ** 2;
            const ore = hot && Math.abs(v - cut - a * crack - 0.12 * Math.sin(8 * a)) < 0.123;
            const hollow = rim < 0.115,
                raised = rim >= 0.115 && rim < 0.244;
            const layers = Math.max(0.68, Math.round(Math.sqrt(edge) * n * 0.49 + rand() * 0.81));
            const tail = cell * layers;
            const front = Math.max(0.43 * cell, tail + (raised ? 0.61 : hollow ? -1.06 : 0) * cell);
            const key = Math.min(
                3,
                Math.max(0, Math.floor(1.52 + 0.76 * rand() + 0.99 * v - 0.49 * a + (raised ? 0.52 : hollow ? -0.9 : 0)))
            );
            b.box(px, py, z + (front - tail) * 0.5, cell * broad, cell * h, tail + front, p[key]);
            if (ore) {
                b.box(px, py, z + front, cell * broad * 0.91, cell * h * 0.82, cell * 0.43, p[0]);
                b.box(px, py, z + front + 0.2 * cell, cell * broad * 0.57, cell * h * 0.52, cell * 0.39, p[rand() > 0.73 ? 5 : 4]);
            }
            if (detail && (raised || rand() < 0.077)) {
                b.box(
                    px - 0.12 * cell,
                    py + 0.18 * cell,
                    z + front + 0.14 * cell,
                    cell * 0.49,
                    cell * 0.53,
                    cell * 0.37,
                    p[Math.min(key + 1, 3)]
                );
            }
        }
    }
}

/** A cut face on the drifting collision volume. All colour and relief stays
 * inside the depth tested by the flight solver, including the crystal seams. */
export function oreFace(b: Blocks, d: District, w: Solid, x: number, z: number, t: number) {
    const y = w.y,
        front = z + w.d * 0.5;
    const mining = d.kind === 'mine' || d.kind === 'quarry';
    const x0 = x + d.side * 5.54,
        y0 = y + w.h * 0.223;
    const salt = d.seed;
    const p = rockTypes[d.kind === 'comet' ? 1 : d.kind === 'quarry' ? 2 : d.kind === 'mine' ? 4 : 0];
    b.box(x, y, z - 1.45, w.w, w.h, w.d - 2.9, p[1]);
    const cols = 8,
        rows = Math.max(9, Math.round(w.h / 3.5)),
        dx = w.w / cols,
        dy = w.h / rows;
    for (let i = 0; i < cols; i++)
        for (let j = 0; j < rows; j++) {
            const a = salt + i * 37 + j * 97,
                u = (i + 0.5) / cols - 0.5,
                v = (j + 0.5) / rows - 0.5;
            const px = x + u * w.w,
                py = y + v * w.h;
            const rim = (u + 0.13 * d.side) ** 2 + (v - 0.14) ** 2;
            const line = (u + 0.38 * Math.sin(6 * v) + 0.138 * Math.cos(17 * v)) * d.side;
            const seam = Math.abs(line) < 0.095;
            const light = Math.floor(1.27 + hash(a) * 1.28 + v * 1.31 + (rim < 0.029 ? -1.3 : rim < 0.085 ? 0.71 : 0));
            const recess = mining && Math.abs(px - x0) < 7 && Math.abs(py - y0) < 7;
            const deep = recess ? 1.5 : rim < 0.034 ? 1.46 : seam ? 1.21 : Math.round(hash(a + 14) * 3) * 0.19;
            const block = 3 - deep;
            b.box(px, py, front - 3 + block * 0.5, dx, dy, block, p[Math.max(0, Math.min(light, 3))]);
            if (seam && !recess) {
                b.box(px, py, front - 0.97, dx * 0.81, dy, 0.58, p[0]);
                b.box(px, py, front - 0.62, dx * 0.38, dy * 0.94, 0.71, p[4]);
                if (hash(a + 7) > 0.47) b.box(px + 0.39, py + 0.41, front - 0.25, 0.73, dy * 0.46, 0.42, p[5]);
            } else if (deep > 0.21 && !recess) {
                b.box(px + 0.4, py - 0.21, front - deep + 0.06, dx * 0.43, dy * 0.49, 0.2, p[2]);
            }
        }
    if (mining) {
        const inset = front - 1.18;
        b.box(x0, y0, inset - 0.3, 9.19, 9.19, 0.67, black);
        for (let j = 0; j < 12; j++) {
            const a = (j * Math.PI) / 6;
            b.box(x0 + Math.cos(a) * 4.33, y0 + Math.sin(a) * 4.33, inset + 0.085, 1.42, 2.29, 0.51, j % 3 ? iron : orange, a);
        }
        for (let j = 0; j < 3; j++) b.box(x0, y0, inset + 0.48, 0.71, 7.1, 0.37, silver, t * 1.7 + (j * Math.PI) / 3);
        b.box(x0, y0, inset + 0.86, 2.2, 2.2, 0.39, amber, t * 1.7);
    }
}

/** A segmented parabolic dish. Concentric spars climb away from the vertex
 * and converge on the same feed horn, visible against both the star field and sun. */
function antenna(b: Blocks, x: number, y: number, z: number, side: number, scale: number, detail: boolean) {
    b.box(x, y - 23 * scale, z - 2, 6 * scale, 36 * scale, 9 * scale, iron);
    for (const k of sides) {
        b.box(x + k * 4 * scale, y - 16 * scale, z - 1, 2 * scale, 31 * scale, 5 * scale, k === side ? orange : silver);
        b.box(x + k * 5 * scale, y, z, 2 * scale, 9 * scale, 9 * scale, steel, 0, 0, 0.74);
    }
    b.box(x, y, z, 9 * scale, 9 * scale, 8 * scale, black);
    for (let j = 0; j < 24; j++) {
        const a = (j * Math.PI) / 12,
            dx = Math.cos(a),
            dy = Math.sin(a);
        for (let k = detail ? 0 : 1; k < 3; k++) {
            const radius = (7 + k * 5) * scale,
                depth = 3 + k * k;
            b.box(
                x + dx * radius,
                y + dy * radius,
                z + depth * scale,
                5.46 * scale,
                radius * 0.272,
                3.36 * scale,
                j % 6 === 1 ? steel : k === 2 ? ice : silver,
                a
            );
        }
        if (detail && j % 3 === 0)
            b.box(x + dx * 18.99 * scale, y + dy * 18.99 * scale, z + 9 * scale, 1.31 * scale, 4.61 * scale, 1.77 * scale, neon, a);
        if (j % 8 === 0) b.beam(x + dx * 18 * scale, y + dy * 18 * scale, z + 9 * scale, x, y, z + 23 * scale, 0.76 * scale, orange);
    }
    b.box(x, y, z + 23 * scale, 6 * scale, 6 * scale, 4 * scale, iron, 0.785);
    b.box(x, y, z + 26 * scale, 3 * scale, 3 * scale, 3 * scale, amber, 0.785);
}

function dockCrane(b: Blocks, x: number, y: number, z: number, s: number, ore: boolean) {
    const accent = ore ? amber : orange;
    const nose = x - 19 * s;
    for (let j = -2; j <= 2; j++) {
        const p = y + j * 13;
        for (const f of sides) {
            b.box(x + f * 5, p, z, 2.1, 13.1, 8, steel);
            b.beam(x - 5 * f, p - 6, z + 3, x + 5 * f, p + 6, z + 3, 1.36, accent);
        }
        b.box(x, p - 6.5, z, 15, 2, 10, iron);
        b.box(x, p - 6.1, z + 5.01, 11, 1, 0.75, neon);
    }
    b.box(x - s * 6, y + 33, z, 41, 4, 9, accent);
    b.box(x + s * 11, y + 34, z, 12, 13, 12, iron);
    b.box(x + s * 10, y + 37, z + 6.11, 9, 1.31, 1.3, ice);
    b.box(x, y + 41, z, 5, 17, 5, silver);
    b.beam(x, y + 49, z, nose, y + 35, z, 1.02, ice);
    b.beam(x, y + 49, z, x + s * 10, y + 35, z, 1.02, ice);
    for (const f of sides) {
        b.box(nose + f * 3, y + 21, z, 0.66, 22, 1, iron);
        b.box(nose + f * 6.95, y + 6, z, 1.97, 10, 12, steel);
        b.box(nose + f * 5.37, y + 1.1, z, 5.6, 2, 13, accent);
    }
    b.box(nose, y + 11, z, 16, 2, 13, iron);
    b.box(nose, y + 6.37, z, 12, 8.8, 11, ore ? 0x734852 : 0x2c7297);
    for (let j = -2; j <= 2; j++) b.box(nose + j * 2.33, y + 6.42, z + 5.7, 0.63, 8.8, 1, j === 0 ? neon : silver);
}

function energySpire(b: Blocks, x: number, y: number, z: number, reactor: boolean) {
    const light = reactor ? 0xfd7751 : neon;
    const jacket = reactor ? 0x853543 : 0x387dae;
    b.box(x, y, z, 15, 68, 15, jacket, 0.0, 0.785);
    for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
            dx = Math.cos(a),
            dz = Math.sin(a);
        b.box(x + dx * 9, y, z + dz * 9, 4, 67, 4, steel, 0, -a);
        b.box(x + dx * 10.81, y, z + dz * 10.81, 1.66, 61, 2.63, light, 0, -a);
        b.box(x + dx * 14.75, y, z + dz * 14.75, 3, 45, 2.5, silver, 0, -a);
        for (const s of sides) b.beam(x + dx * 15, y + s * 22, z + dz * 15, x + dx * 12, y + s * 28, z + dz * 12, 2.75, silver);
    }
    for (const f of sides) {
        b.box(x, y + f * 35, z, 15, 6.9, 15, iron);
        b.box(x, y + f * 39, z, 9, 2.6, 9, orange);
        for (let j = 0; j < 2; j++)
            for (let k = 0; k < 3; k++) {
                b.box(x, y + f * (29 + j * 3.54), z, 24, 2.14, 24, j ? ice : iron, 0, k * 0.5236);
                b.box(x, y + f * 6, z, 24, 1.81, 24, iron, 0, k * 0.5236);
            }
    }
}

function calibrationArc(b: Blocks, z: number, finish: boolean, half: boolean) {
    for (let j = 0; j < (half ? 21 : 40); j++) {
        const a = (j * Math.PI) / 20,
            x = Math.cos(a) * 52,
            y = 24 + Math.sin(a) * 47;
        const mark = j % 5 === 0;
        b.box(x, y, z, 7.2, 8.41, 8, mark ? orange : steel, a);
        b.box(x, y, z + 4.5, 5.16, 7, 1.88, iron, a);
        b.box(x, y, z + 5.65, 1.34, 5, 0.76, mark ? amber : finish ? mint : neon, a);
        if (mark) {
            b.box(Math.cos(a) * 56.2, 24 + Math.sin(a) * 51.2, z, 5.75, 10, 16, iron, a);
            b.box(Math.cos(a) * 56.2, 24 + Math.sin(a) * 51.2, z + 8.11, 3.45, 6.43, 1.2, orange, a);
        }
    }
}

export function orbitalSite(b: Blocks, d: District, detail: boolean) {
    const { kind, seed, side, height } = d;
    const finish = kind === 'terminus';
    for (const s of sides) {
        const x = s * (78 + hash(seed + s * 88) * 10),
            z = s === side ? 42 : 131;
        switch (kind) {
            case 'observatory':
                antenna(b, x, s === side ? 39 : 55, z, s, s === side ? 1.47 : 0.87, detail);
                break;
            case 'comet':
                meteor(b, x, 36 + s * 22, z, 21, seed + s * 713, detail, true);
                for (let j = 0; j < 12; j++) {
                    const k = seed + 53 * j + s;
                    b.box(
                        x + hash(k) * 24 - 12,
                        36 + s * 22 + hash(k + 9) * 22 - 11,
                        z - 51,
                        j % 3 ? 1.21 : 2.39,
                        j % 2 ? 1.34 : 0.94,
                        87 + hash(k + 2) * 37,
                        j % 3 ? 0x5488be : neon
                    );
                }
                break;
            case 'mine':
            case 'quarry':
                dockCrane(b, x, height + 2, z, s, true);
                meteor(b, x, height - 35, z, 22, seed + 117 * s, detail);
                break;
            case 'shipyard':
            case 'drydock':
                dockCrane(b, x, height + 5, z, s, false);
                if (s === side) energySpire(b, s * 93, 8, z + 43, false);
                break;
            case 'array':
                if (s === side) antenna(b, x, 26, z, s, 1.33, detail);
                else antenna(b, x, 72, z, s, 0.9, detail);
                break;
            default:
                energySpire(b, x, height + 5, z, !finish);
        }
    }
    if (kind === 'reactor' || finish || kind === 'drydock') calibrationArc(b, 0, finish, kind === 'drydock');
    if (finish) calibrationArc(b, 89, true, true);
}
