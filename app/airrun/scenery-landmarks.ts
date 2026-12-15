import * as T from 'three';
import { SceneryForm } from './scenery-form';
import type { Inks } from './scenery-palette';

const pair = [-1, 1];
const graphite = 0x21303f,
    zinc = 0x718493,
    white = 0xf4ecd6,
    brass = 0xc68b46;
const lacquer = 0xb43524,
    pine = 0x164f46,
    teal = 0x48a08b,
    tile = 0x253448,
    amber = 0xffbc59;
const landmarks = new Set([
    'lighthouse',
    'hero_clifftop_lighthouse',
    'polar_lighthouse',
    'rocky_headland_lighthouse',
    'lighthouse_keeper_estate',
    'coastal_bridge',
    'clifftop_coastal_villa',
    'cargo_container',
    'coastal_rescue_patrol_boat',
    'fishing_boat',
    'skyscraper',
    'seoul_tower',
    'wind_turbine',
    'traditional_pavilion',
    'temple_bell_pavilion',
    'hanok_gate',
    'adobe_caravanserai',
    'polar_research_station',
]);

/** Larger architectural profiles use the measured metre grid rather than
 * planar patch coordinates. No parts run through a navigable span. */
export function landmark(id: string, tones: Inks, root: T.Object3D, fine: boolean) {
    if (!landmarks.has(id)) return;
    const p = new SceneryForm(tones);
    const [, iron, , accent, light, edge] = tones;
    const frame = new T.Matrix4().makeRotationX(-Math.PI / 2).premultiply(root.matrixWorld.clone().invert());
    p.begin(frame, 1, 1, 1, fine, 0);
    const box = (x: number, y: number, z: number, w: number, h: number, d: number, c: number, turn = 0) =>
        p.block(x, -z, w, d, y - h * 0.5, y + h * 0.5, c, turn);
    const drum = (x: number, y: number, z: number, r: number, h: number, c: number, taper = 1, n = fine ? 14 : 9) =>
        p.post(x, -z, r, y, y + h, c, taper, n);
    const spire = (x: number, y: number, z: number, h: number) => {
        drum(x, y, z, 0.124, h, zinc, 0.47, 6);
        for (const k of [0.24, 0.67, 0.92]) drum(x, y + k * h, z, 0.134, 0.115, accent, 1, 6);
        drum(x, y + h, z, 0.141, 0.225, 0xff543b, 0.8, 7);
    };
    function gallery(x: number, y: number, z: number, r: number, h: number, count: number) {
        drum(x, y - 0.24, z, r * 0.807, 0.281, graphite, 1.24, count);
        drum(x, y, z, r * 1.014, 0.154, white, 0.99, count);
        const side = r * Math.sin(Math.PI / count) * 2.05,
            rail = r * Math.cos(Math.PI / count);
        for (let i = 0; i < count; i++) {
            const a = (i * 2 * Math.PI) / count,
                b = a + Math.PI / count;
            box(x + r * Math.sin(b), y + h * 0.5, z + r * Math.cos(b), 0.067, h, 0.067, graphite, b);
            box(x + rail * Math.sin(a), y + h, z + rail * Math.cos(a), side, 0.078, 0.091, graphite, a);
            if (fine) box(x + rail * Math.sin(a), y + h * 0.56, z + rail * Math.cos(a), side, 0.047, 0.051, zinc, a);
        }
    }
    const deck = (x: number, y: number, z: number, dx: number, dz: number) => {
        box(x, y, z, dx, 0.23, dz, graphite);
        box(x, y + 0.139, z, dx * 0.977, 0.1, dz * 0.985, brass);
    };
    if (id === 'lighthouse' || id === 'polar_lighthouse' || id === 'hero_clifftop_lighthouse') {
        const hero = id.startsWith('hero'),
            arctic = id.startsWith('polar');
        const y = hero ? 10.82 : 23.86,
            r = hero ? 1.45 : 1.82;
        gallery(0, y, 0, r * 1.32, hero ? 0.68 : 0.96, hero ? 12 : 16);
        const bands = hero ? [0.59, 3.49, 6.65, 9.94] : [5.13, 9.17, 13.78, 19.442, 22.83];
        for (const k of bands) {
            const width = hero ? 2.08 - k * 0.062 : 2.127 - k * 0.014;
            drum(0, k, 0, width, 0.128, arctic ? 0x69b2be : brass, 1.024);
            drum(0, k + 0.112, 0, width * 1.023, 0.089, graphite, 0.995);
        }
        const levels = hero ? [1.868, 5.127, 8.293] : [7.3, 11.79, 16.83, 21.08];
        for (const h of levels) {
            const width = hero ? 2.008 - h * 0.062 : 2.068 - h * 0.014;
            for (const s of pair) {
                const size = hero ? 0.416 : 0.617;
                box(s * width, h, 0, 0.193, 1.042, size + 0.196, graphite);
                box(s * (width + 0.101), h, 0, 0.056, 0.848, size, arctic ? 0xa0edff : 0xffd477);
                box(s * (width + 0.136), h, 0, 0.041, 0.92, 0.058, brass);
                box(s * (width + 0.136), h, 0, 0.045, 0.068, size, brass);
                box(s * width, h - 0.536, 0, 0.452, 0.116, size + 0.31, white);
            }
        }
        if (!hero) {
            drum(0, 27.77, 0, 2.344, 0.21, graphite);
            drum(0, 27.957, 0, 2.32, 0.277, arctic ? 0x71aeb0 : lacquer, 0.848);
            for (const s of pair) {
                box(s * 1.68, 24.064, 0, 0.325, 0.296, 1.133, arctic ? edge : accent);
                box(s * 1.68, 24.278, 0, 0.31, 0.177, 0.577, light);
            }
        }
    } else if (id === 'rocky_headland_lighthouse' || id === 'lighthouse_keeper_estate') {
        const point = id.startsWith('rocky'),
            x = point ? 0 : 3.6,
            z = point ? 0.994 : 2.89;
        const y = point ? 8.221 : 11.54;
        gallery(x, y, z, point ? 1.564 : 1.37, 0.52, 10);
        if (!point && !fine) drum(x, 6.496, z, 0.988, 5.078, white, 0.962, 10);
        for (let i = 0; i < 3; i++) {
            const h = y - 1.35 * (i + 1);
            drum(x, h, z, point ? 1.228 : 1.058, 0.18, i % 2 ? graphite : brass);
            box(x, h + 0.535, z - (point ? 1.15 : 0.917), 0.403, 0.563, 0.194, graphite);
            box(x, h + 0.555, z - (point ? 1.268 : 1.026), 0.265, 0.412, 0.057, light);
        }
        if (point) {
            // Windbreaks next to the keeper's path, outside the stair.
            for (const [x, y, z, h] of [
                [2.69, 2.121, 1.72, 0.75],
                [2.874, 2.112, 1.014, 0.982],
                [-2.73, 2.174, 1.417, 0.765],
            ]) {
                drum(x, y - 0.74, z, 0.743, h + 0.27, 0x52774b, 0.91, 7);
                drum(x, y + h - 0.5, z, 0.647, h * 0.55, 0x90b34e, 0.78, 7);
            }
        }
    } else if (id === 'coastal_bridge') {
        // Copper coping and stone voussoirs track the outer piers, leaving
        // the three original openings completely free.
        for (const s of pair) {
            box(0, 12.886, 3.93 * s, 36.14, 0.298, 0.297, 0x606c73);
            box(0, 12.583, 3.93 * s, 36.14, 0.27, 0.266, 0xe9bc7c);
            for (const x of [-16.22, -5.452, 5.452, 16.22]) {
                box(x, 11.97, s * 3.844, 1.26, 1.14, 0.561, 0xb9ab8a);
                box(x, 12.216, s * 4.096, 0.479, 0.57, 0.196, 0x53626e);
                box(x, 12.236, s * 4.222, 0.306, 0.327, 0.116, 0xf0b047);
                if (fine) box(x, 11.348, s * 3.972, 1.417, 0.22, 0.342, 0x70625b);
            }
        }
    } else if (id === 'clifftop_coastal_villa') {
        // Café terrace with a two-colour sail canopy. The front passage
        // and the balcony handrail remain visible beneath it.
        for (const x of [-3.33, 0.76]) for (const z of [-1.76, 1.66]) box(x, 8.508, z, 0.144, 1.832, 0.144, graphite);
        for (let j = 0; j < 8; j++) box(-3.437 + j * 0.61, 9.372, 0.032, 0.612, 0.125, 4.115, j % 2 ? white : 0x27a197);
        for (const z of [-1.673, 1.66]) box(-1.28, 9.217, z, 4.795, 0.212, 0.147, brass);
        for (const x of [-4.91, 4.91]) {
            box(x, 7.86, -0.55, 0.721, 0.511, 4.884, 0x774631);
            for (let j = -2; j <= 2; j++)
                box(x, 8.212, -0.55 + j * 0.899, 0.684, 0.65 + j * 0.034, 0.917, j % 2 ? 0x598642 : 0x8fba50);
        }
        for (const y of [3.88, 6.912]) {
            box(0, y, -4.635, 11.517, 0.122, 0.317, 0x37998b);
            box(0, y, 4.565, 11.517, 0.122, 0.317, 0x37998b);
        }
    } else if (id === 'cargo_container') {
        const end = fine ? 3.174 : 3.264,
            side = fine ? 1.35 : 1.364;
        for (let i = -10; i <= 10; i++) box(i * 0.277, fine ? 2.607 : 2.714, 0, 0.107, 0.042, 2.22, 0xb8322d);
        for (const s of pair) {
            for (const z of [-1.248, 1.248])
                for (const y of [0.096, 2.476]) {
                    box(0, y, z, 6.291, 0.128, 0.159, iron);
                    box(s * 3.04, y, z, 0.298, 0.217, 0.221, graphite);
                }
            for (const z of [-0.794, -0.233, 0.233, 0.794]) {
                box(s * (end - 0.067), 1.313, z, 0.192, 2.308, 0.044, zinc);
                for (const y of [0.421, 2.22]) box(s * (end + 0.031), y, z, 0.074, 0.101, 0.15, light);
            }
            for (const h of [0.429, 2.156])
                for (let i = 0; i < 4; i++) box(1.79 + i * 0.249, h, s * side, 0.153, 0.056, 0.052, 0xf8ce61);
            box(-2.273, 1.928, s * side, 1.027, 0.534, 0.09, 0xf0eae1);
            for (let i = 0; i < 3; i++) box(-2.557 + i * 0.203, 1.93, s * (side + 0.052), 0.14, 0.361 - i * 0.071, 0.044, 0x234559);
            if (!fine) for (let i = -5; i <= 5; i++) box(i * 0.506, 1.3, s * 1.375, 0.098, 2.23, 0.09, 0xd9392d);
        }
    } else if (id === 'coastal_rescue_patrol_boat') {
        deck(0, 2.917, -1.11, 2.159, 2.195);
        for (const i of pair) {
            box(i * 0.609, 3.453, -0.885, 0.086, 0.994, 0.089, zinc);
            box(i * 0.677, 3.993, -0.896, 0.261, 0.187, 0.234, 0xf44032);
            for (let k = 0; k < 3; k++) {
                const z = -1.848 + k * 0.589;
                box(i * 1.041, 2.029, z, 0.125, 0.732, 0.48, 0x255567);
                box(i * 1.121, 2.111, z, 0.052, 0.066, 0.39, 0xa0e7e3);
            }
            box(i * 0.454, 2.146, -2.079, 0.761, 0.506, 0.167, 0x316578);
        }
        box(0, 3.907, -0.902, 1.608, 0.107, 0.149, white);
    } else if (id === 'fishing_boat') {
        // The signal yard, trawl lights and deck are all on boat_motion.
        box(-1.38, 6.902, 0, 0.166, 0.157, 3.138, white);
        for (const s of pair) {
            box(-1.38, 6.916, s * 1.47, 3.153, 0.102, 0.158, brass);
            for (let j = 0; j < 4; j++) {
                const x = -2.75 + j * 0.927;
                box(x, 6.644, s * 1.47, 0.067, 0.592, 0.064, zinc);
                drum(x, 6.319, s * 1.47, 0.126, 0.117, amber, 0.72, 6);
                drum(x, 6.435, s * 1.47, 0.161, 0.087, graphite, 0.67, 6);
            }
            box(1.481, 2.057, s * 1.87, 1.223, 0.441, 0.186, 0xee773c);
        }
    } else if (id === 'skyscraper') {
        for (const [y, x, z, h] of [
            [17.979, 7.183, 5.83, 11.9],
            [36.711, 5.65, 4.604, 17.93],
            [56.413, 4.053, 3.458, 18.611],
        ]) {
            deck(0, y, 0, 2 * x + 0.25, 2 * z + 0.22);
            for (const s of pair)
                for (const t of pair) {
                    box(s * (x - 0.176), y - h * 0.5, t * (z - 0.186), 0.33, h, 0.373, 0x23778e);
                    box(s * (x - 0.144), y - h * 0.46, t * z, 0.182, h * 0.75, 0.104, 0x7ed7d1);
                }
        }
        for (const s of pair) {
            box(s * 2.283, 59.034, 0, 0.741, 3.07, 4.174, iron);
            box(s * 2.283, 60.573, 0, 0.803, 0.213, 4.24, edge);
        }
        spire(0.972, 58.413, -0.23, 2.882);
    } else if (id === 'seoul_tower') {
        gallery(0, 23.338, 0, 3.65, 0.838, 16);
        for (const [y, r] of [
            [26.879, 3.782],
            [29.465, 3.74],
            [31.735, 1.293],
            [36.317, 0.451],
            [40.92, 0.341],
        ]) {
            drum(0, y, 0, r, 0.229, lacquer);
            drum(0, y + 0.218, 0, r, 0.177, white, 0.96);
        }
        for (const s of pair) box(s * 0.963, 17.143, 0, 0.088, 10.39, 0.46, 0x6eaab0);
    } else if (id === 'wind_turbine') {
        drum(0, 0.267, 0, 1.37, 0.869, graphite, 0.75);
        drum(0, 1.102, 0, 1.016, 0.37, accent, 0.986);
        for (const h of [5.048, 11.815, 18.712, 25.561]) {
            const r = 0.941 - h * 0.0132;
            drum(0, h, 0, r, 0.129, iron);
            drum(0, h + 0.126, 0, r, 0.252, h < 10 ? accent : white);
        }
        gallery(0, 28.804, 0, 1.076, 0.656, 10);
    } else if (id === 'adobe_caravanserai') {
        for (const s of pair) {
            for (const x of pair) {
                const i = x * 8.02,
                    j = s * 5.613;
                box(i, 5.561, j, 1.822, 1.537, 1.876, 0xc8824a);
                box(i, 6.287, j, 2.121, 0.217, 2.108, 0xfac987);
                drum(i, 6.4, j, 1.13, 0.677, 0x30817b, 0.247, 6);
                drum(i, 7.006, j, 0.124, 0.683, brass, 0.187, 6);
            }
            for (let i = -3; i <= 3; i++) {
                const x = 2.123 * i;
                if (Math.abs(i) < 1.2) continue;
                box(x, 3.572, s * 6.508, 1.726, 0.133, 0.276, 0xa5613c);
                box(x, 3.767, s * 6.494, 1.707, 0.214, 0.271, 0x478787);
            }
        }
    } else if (id === 'polar_research_station') {
        // The station is a hollow shell. Mount the insulation and louvers
        // on the 14 x 7 m outside walls, including the coarser winter model.
        for (const s of pair) {
            box(s * 6.996, 3.217, -0.024, 0.314, 0.188, 6.779, 0xe34d20);
            for (const e of pair) {
                box(s * 6.876, 3.103, e * 3.394, 0.412, 3.613, 0.421, white);
                box(s * 6.868, 1.66, e * 3.382, 0.504, 0.433, 0.522, graphite);
                box(s * 6.819, 4.646, e * 3.47, 0.516, 0.28, 0.51, amber);
            }
            box(3.481, 2.456, s * 3.481, 1.422, 0.212, 0.711, white);
            for (let i = 0; i < 3; i++) box(3.174 + 0.34 * i, 2.237, s * 3.653, 0.19, 0.401, 0.181, graphite);
        }
    } else {
        // Temple roof ridge. Pairs of ceramic ornaments get progressively
        // smaller toward the outside corners. The finials curl outwards.
        const gate = id === 'hanok_gate',
            temple = id === 'temple_bell_pavilion';
        const x = gate ? 8.923 : temple ? 7.383 : 6.233,
            y = gate ? 10.98 : temple ? 9.83 : 10.013;
        box(0, y, 0, x * 1.966, 0.244, 0.416, 0xeee1ba);
        box(0, y + 0.164, 0, x * 1.968, 0.133, 0.38, tile);
        for (const s of pair) {
            for (let j = 0; j < (fine ? 6 : 3); j++) {
                const at = x * s * (0.45 + 0.085 * j),
                    lift = j * 0.042;
                box(at, y + 0.247 + lift, 0.014, 0.204, 0.462 + lift, 0.245, tile);
                box(at + s * 0.071, y + 0.457 + lift * 1.25, 0.014, 0.303, 0.184, 0.241, j % 2 ? tile : pine);
            }
            for (let k = 0; k < 4; k++) box(s * x * (0.926 + k * 0.028), y + 0.291 * k, 0, 0.478, 0.46, 0.541, k % 2 ? pine : tile);
            for (const z of pair) {
                const corner = gate ? 5.373 : temple ? 6.216 : 5.607;
                const y0 = gate ? 8.461 : temple ? 7.489 : 7.632;
                const xx = s * (gate ? 9.052 : temple ? 7.462 : 6.758);
                box(xx, y0 - 0.281, z * corner, 0.074, 0.913, 0.083, brass);
                drum(xx, y0 - 0.985, z * corner, 0.234, 0.491, teal, 0.72, 7);
                drum(xx, y0 - 1.057, z * corner, 0.281, 0.138, brass, 1, 7);
                box(xx, y0 - 1.238, z * corner, 0.143, 0.486, 0.081, amber);
            }
        }
    }
    return p;
}
