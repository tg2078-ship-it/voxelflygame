import type { Crown } from './scenery-designs';
import type { SceneryForm } from './scenery-form';

const pair = [-1, 1];
const wood = 0x864d30,
    honey = 0xd98c47,
    leaf = 0x387b50,
    bud = 0x99bf59,
    gold = 0xf7b83f;
const slate = 0x2f4257,
    lightbulb = 0xffefae,
    snow = 0xeffdff,
    rope = 0xb58b55;

export function drawCrown(p: SceneryForm, kind: Crown) {
    const [dark, iron, base, accent, light, edge] = p.inks;
    const { fine, variant: v } = p;
    const dir = v % 2 ? 1 : -1;
    const step = (ink = iron, w = 0.89, h = 0.8) => p.block(0, 0, w, h, -0.16, 0.16, ink);
    const mast = (height: number, ink = iron) => p.post(0, 0, 0.052, -0.16, height, ink, 0.68, 6);
    const lantern = (x: number, z: number) => {
        p.post(x, 0, 0.121, z, z + 0.09, dark, 1, 6);
        p.post(x, 0, 0.097, z + 0.073, z + 0.336, lightbulb, 0.95, 6);
        p.post(x, 0, 0.148, z + 0.325, z + 0.481, accent, 0.18, 6);
    };
    const tree = (x: number, y: number, h: number, frost = false) => {
        p.post(x, y, 0.057, -0.22, h * 0.65, wood, 0.68, 5);
        for (let i = 0; i < (fine ? 3 : 2); i++) {
            const scale = fine ? 1 : 1.33;
            const z = h * (0.16 + i * 0.215 * scale),
                r = 0.235 - i * 0.047 * scale;
            p.post(x, y, r, z, z + 0.418 * h * scale, i === 0 ? 0x295544 : leaf, 0.01, 6, 0.019, 0);
            if (frost) p.post(x + 0.009, y, r * 0.664, z + 0.165 * h * scale, z + 0.434 * h * scale, snow, 0, 6, 0.012, 0);
        }
    };
    const shrub = (x: number, y: number, h: number, tint: number) => {
        p.block(x, y, 0.268, 0.218, -0.143, h * 0.682, leaf, 0.29);
        p.block(x + dir * 0.038, y - 0.04, 0.178, 0.169, h * 0.42, h, tint, -0.14);
    };
    switch (kind) {
        case 'frost':
        case 'crystal':
        case 'obelisk':
        case 'ore': {
            const count = kind === 'frost' ? 3 : fine ? 6 : 4;
            const gem = kind === 'crystal' || kind === 'obelisk';
            for (let i = 0; i < count; i++) {
                const a = i * 2.412 + v,
                    r = i ? 0.236 : 0;
                const x = r * Math.cos(a),
                    y = 1.13 * r * Math.sin(a);
                const h = (i === 0 ? 1.07 : 0.61 + 0.226 * Math.sin(i + v)) * (gem ? 1.18 : 0.43);
                const color = kind === 'frost' ? snow : i % 2 ? base : edge;
                const size = (i === 0 ? 0.204 : 0.121) * (kind === 'frost' ? 1.4 : 1);
                const dx = x * 0.29,
                    dy = y * 0.34;
                if (kind === 'obelisk') {
                    p.block(x, y, size, size, -0.07, h, base);
                    p.block(x, y, size * 1.11, size * 1.11, h * 0.77, h * 0.86, light);
                    p.post(x, y, size * 0.748, h, h + 0.24, accent, 0, 4);
                } else {
                    p.post(x, y, size, -0.213, h * 0.83, color, gem ? 0.69 : 0.83, 5, dx, dy);
                    p.post(
                        x + dx,
                        y + dy,
                        size * (gem ? 0.69 : 0.83),
                        h * 0.83,
                        h * 1.18,
                        i % 3 === 0 ? light : color,
                        gem ? 0 : 0.42,
                        5,
                        dx * 0.38,
                        dy * 0.38
                    );
                }
            }
            break;
        }
        case 'spruce':
            tree(-0.12, 0.01, 1.09, base === 0x608c9b);
            if (fine) tree(0.206, -0.061, 0.683, base === 0x608c9b);
            break;
        case 'heath':
        case 'shore':
        case 'bloom':
        case 'garden':
        case 'orchard': {
            if (kind === 'garden') p.block(0, 0, 0.917, 0.574, -0.132, 0.26, iron);
            if (kind === 'shore' || kind === 'heath') {
                p.post(0, 0, 0.383, -0.2, 0.19, iron, 0.884, 7);
                p.post(-0.061, 0.012, 0.305, 0.17, 0.27, kind === 'heath' ? leaf : base, 0.81, 6);
            }
            const bloom = kind === 'bloom' || kind === 'orchard';
            for (let i = -1; i <= 1; i++) {
                const x = i * 0.237,
                    y = Math.sin(i + v) * 0.119;
                const h = 0.548 + (i ? 0 : 0.278) + 0.085 * Math.cos(i + v);
                if (kind === 'orchard') p.post(x, y, 0.046, -0.14, h * 0.59, wood, 0.76, 5);
                shrub(x, y, h, kind === 'bloom' ? 0xef949a : kind === 'shore' ? edge : bud);
                if (fine && bloom)
                    for (const s of pair)
                        p.post(x + s * 0.093, y - 0.079, 0.046, h * 0.54, h * 0.69, kind === 'bloom' ? 0xffedd7 : 0xc43728, 0.91, 5);
            }
            break;
        }
        case 'cactus':
            p.post(0, 0, 0.113, -0.12, 1.077, leaf, 0.824, 7, 0.022, 0);
            p.post(0.022, 0, 0.09, 1.06, 1.17, bud, 0.27, 7);
            for (const s of pair) {
                const z = 0.376 + s * 0.08;
                p.block(s * 0.143, 0, 0.263, 0.105, z, z + 0.124, leaf);
                p.post(s * 0.233, 0, 0.071, z, z + 0.426, bud, 0.73, 6);
                if (fine) p.post(s * 0.233, 0, 0.052, z + 0.416, z + 0.493, 0xe5843b, 0.32, 5);
            }
            break;
        case 'palm':
            p.post(0, 0, 0.081, -0.136, 0.906, wood, 0.48, 7, 0.077, 0);
            for (let i = 0; i < 7; i++) {
                const a = i * 0.897 + v;
                p.post(
                    0.069,
                    0,
                    0.087,
                    0.842,
                    1.09 + (i % 3) * 0.107,
                    i % 2 ? leaf : bud,
                    0.09,
                    4,
                    0.364 * Math.cos(a),
                    0.401 * Math.sin(a)
                );
            }
            break;
        case 'wheat':
        case 'coal':
        case 'forge':
        case 'log': {
            for (let i = -1; i <= 1; i++) {
                const z = i === 0 ? 0.32 : -0.157;
                const straw = kind === 'wheat',
                    burn = kind === 'coal' || kind === 'forge';
                const color = burn ? dark : straw ? 0xeaba4c : wood;
                p.block(0.161 * i, 0.049 * i, 0.302, 0.721, z, i === 0 ? 0.639 : 0.356, color, 0.04 * i);
                if (fine)
                    for (const s of pair)
                        p.block(
                            0.161 * i,
                            0.214 * s,
                            0.324,
                            0.062,
                            z + 0.026,
                            i === 0 ? 0.679 : 0.397,
                            burn ? iron : straw ? 0xc38b32 : honey
                        );
            }
            if (kind === 'forge')
                for (let i = -1; i <= 1; i++)
                    p.post(0.101 * i, 0, 0.107, 0.581, i === 0 ? 1.08 : 0.964, i ? 0xf95a2a : gold, 0, 5, 0.06 * i, 0.09);
            break;
        }
        case 'crates':
        case 'suitcase':
        case 'fruit':
        case 'bread':
        case 'parcel': {
            const packed = kind === 'suitcase' || kind === 'parcel';
            for (let i = 0; i < 3; i++) {
                const x = i === 2 ? -0.082 : (i - 0.5) * 0.414,
                    z = i === 2 ? 0.352 : -0.132;
                const c = packed ? [base, accent, light][i] : wood;
                p.block(x, 0, 0.384, 0.574, z, z + 0.51, c);
                if (fine || packed)
                    for (const s of pair)
                        p.block(x + s * 0.116, 0, 0.044, 0.587, z, z + 0.533, kind === 'parcel' ? accent : packed ? iron : honey);
                if (kind === 'suitcase') p.block(x, 0, 0.122, 0.084, z + 0.5, z + 0.593, light);
                if (kind === 'bread' || kind === 'fruit') {
                    for (let k = -1; k <= 1; k++) {
                        if (kind === 'bread') p.block(x, 0.157 * k, 0.307, 0.119, z + 0.5, z + 0.659, k ? honey : gold, 0.074);
                        else
                            for (const s of pair)
                                p.post(x + 0.068 * s, 0.156 * k, 0.064, z + 0.5, z + 0.664, k * s === 1 ? bud : 0xcd3922, 0.64, 5);
                    }
                }
            }
            break;
        }
        case 'pottery':
        case 'bucket': {
            for (const i of kind === 'pottery' ? [-1, 0, 1] : [0]) {
                const x = i * 0.254,
                    y = i === 0 ? -0.086 : 0.063,
                    r = i ? 0.115 : 0.172;
                const color = kind === 'pottery' ? (i ? 0x965336 : 0x775041) : wood;
                p.post(x, y, r * 0.72, -0.114, 0.331, color, 1.32, 8);
                p.post(x, y, r * 0.944, 0.327, 0.556, color, 0.747, 8);
                p.post(x, y, r * 0.79, 0.552, 0.617, accent, 1.04, 8);
                p.post(x, y, r * 0.62, 0.61, 0.621, dark, 0.98, 8);
            }
            break;
        }
        case 'fountain':
            p.post(0, 0, 0.372, -0.142, 0.16, base, 1.08, 9);
            p.post(0, 0, 0.334, 0.16, 0.193, edge, 1, 9);
            p.post(0, 0, 0.103, 0.182, 0.67, iron, 0.637, 7);
            p.post(0, 0, 0.169, 0.546, 0.657, light, 1.22, 9);
            p.post(0, 0, 0.093, 0.64, 0.997, edge, 0.07, 6);
            break;
        case 'tent':
        case 'pergola':
        case 'stall':
        case 'skylight':
        case 'tiles': {
            const tile = kind === 'tiles';
            const roof = tile || kind === 'tent';
            const glass = kind === 'skylight';
            const h = tile ? 0.21 : glass ? 0.39 : 0.76;
            for (const x of pair) for (const y of pair) p.block(x * 0.344, y * 0.286, 0.066, 0.076, -0.165, h, roof ? wood : iron);
            if (glass) p.block(0, 0, 0.748, 0.647, -0.068, h, base);
            if (roof) {
                const n = fine ? 4 : 3;
                for (let i = 0; i < n; i++) {
                    const width = 0.938 - i * 0.162,
                        at = h + 0.116 * i;
                    p.block(0, 0, width, 0.821, at - 0.049, at + 0.11, tile ? slate : i % 2 ? accent : light);
                    if (fine && tile) for (const s of pair) p.block(s * width * 0.47, 0, 0.043, 0.86, at, at + 0.129, iron);
                }
                p.block(0, 0, 0.144, 0.882, h + 0.116 * n - 0.034, h + 0.116 * n + 0.088, tile ? dark : light);
            } else {
                for (let i = -2; i <= 2; i++)
                    p.block(
                        0.164 * i,
                        0,
                        kind === 'pergola' ? 0.102 : glass ? 0.05 : 0.167,
                        0.789,
                        h - 0.058,
                        h + 0.057,
                        i % 2 ? light : accent
                    );
                for (const s of pair) p.block(0, s * 0.298, 0.907, 0.066, h - 0.083, h + 0.015, glass ? light : iron);
                if (kind === 'pergola') for (const s of pair) shrub(s * 0.27, 0.15, 0.577, bud);
            }
            break;
        }
        case 'chimney':
        case 'stack':
        case 'vent':
        case 'tank':
        case 'pipe': {
            if (kind === 'vent') {
                step(dark);
                for (const s of pair) {
                    p.post(0.218 * s, 0, 0.178, 0.096, 0.42, base, 0.894, 8);
                    p.post(0.218 * s, 0, 0.137, 0.415, 0.451, iron, 1, 8);
                    if (fine) for (let k = -1; k <= 1; k++) p.block(0.218 * s, k * 0.092, 0.234, 0.035, 0.44, 0.504, light);
                }
            } else if (kind === 'chimney') {
                p.block(0, 0, 0.433, 0.397, -0.139, 0.799, base);
                for (const z of [0.157, 0.58, 0.799]) p.block(0, 0, 0.505, 0.468, z - 0.048, z + 0.076, accent);
                p.block(0, 0, 0.331, 0.299, 0.872, 0.911, dark);
            } else if (kind === 'tank') {
                p.post(0, 0, 0.322, -0.117, 0.817, base, 1, 9);
                for (const z of [0.212, 0.672]) p.post(0, 0, 0.339, z, z + 0.057, light, 1, 9);
                p.post(0, 0, 0.338, 0.81, 0.977, iron, 0.423, 9);
            } else {
                for (const s of pair) {
                    const h = kind === 'stack' ? 1 + s * 0.191 : 0.649;
                    p.post(s * 0.21, 0, 0.155, -0.092, h, iron, 0.784, 8);
                    p.post(s * 0.21, 0, 0.165, h - 0.219, h - 0.09, accent, 0.986, 8);
                    p.post(s * 0.21, 0, 0.129, h - 0.084, h, light, 1, 8);
                    p.post(s * 0.21, 0, 0.094, h - 0.01, h + 0.018, dark, 1, 8);
                }
                if (kind === 'pipe') p.block(0, 0, 0.658, 0.208, 0.516, 0.672, base);
            }
            break;
        }

        case 'flag':
        case 'sail':
        case 'vane':
        case 'windsock':
        case 'aerial':
        case 'wire':
        case 'sign':
        case 'fin': {
            if (kind === 'fin') {
                p.block(0, -0.117, 0.059, 0.51, -0.163, 0.373, accent);
                p.block(0, -0.208, 0.059, 0.29, 0.336, 0.674, light);
                break;
            }
            if (kind === 'wire') {
                for (const s of pair) {
                    p.block(0, s * 0.266, 0.059, 0.073, -0.08, 0.477, iron);
                    p.block(0, s * 0.266, 0.543, 0.061, 0.435, 0.528, base);
                }
                for (const s of pair) p.block(s * 0.216, 0, 0.045, 0.684, 0.49, 0.561, dark);
                break;
            }
            mast(kind === 'aerial' ? 1.224 : 1.061);
            if (kind === 'vane') {
                p.block(0, 0, 0.784, 0.041, 0.722, 0.772, gold);
                p.block(-0.282, 0, 0.127, 0.062, 0.634, 0.863, accent);
                p.block(0.317, 0, 0.089, 0.085, 0.687, 0.821, light);
                p.post(0, 0, 0.077, 0.959, 1.141, gold, 0.224, 6);
            } else if (kind === 'aerial') {
                for (let i = 0; i < 3; i++)
                    p.block(0, 0, 0.763 - 0.148 * i, 0.052, 0.351 + i * 0.306, 0.427 + i * 0.306, i === 2 ? light : iron, i * 0.78);
                p.post(0, 0, 0.066, 1.181, 1.282, accent, 0.81, 6);
            } else if (kind === 'windsock') {
                for (let i = 0; i < 4; i++) {
                    const h = 0.101 - i * 0.011;
                    p.block(
                        dir * (i + 0.5) * 0.101,
                        0.021 * i,
                        0.109,
                        2 * h,
                        0.945 - i * 0.084 - h,
                        0.945 - i * 0.084 + h,
                        i % 2 ? light : accent
                    );
                }
            } else if (kind === 'sign') {
                p.block(0, 0, 0.899, 0.134, 0.347, 0.919, dark);
                for (const s of pair) p.block(0.236 * s, 0, 0.28, 0.167, 0.61, 0.719, s === 1 ? accent : edge);
                p.block(0, 0, 0.91, 0.153, 0.919, 0.992, light);
            } else {
                const n = kind === 'sail' ? 5 : 3;
                for (let i = 0; i < n; i++) {
                    const w = (1 - i / n) * 0.409;
                    p.block(
                        w * 0.501 * dir,
                        0.014 * i,
                        w + 0.04,
                        0.091,
                        0.981 - ((i + 1) * 0.707) / n,
                        0.987 - (i * 0.707) / n,
                        i === 1 ? accent : light
                    );
                }
            }
            break;
        }
        case 'lantern':
        case 'beacon':
        case 'siren':
        case 'lights':
        case 'horn':
        case 'whistle': {
            if (kind === 'lantern') {
                mast(0.55, wood);
                lantern(0, 0.54);
            } else if (kind === 'lights') {
                step(iron, 0.821, 0.313);
                for (let i = -1; i <= 1; i++) p.post(0.251 * i, 0, 0.097, 0.136, 0.412, i ? edge : accent, 0.79, 7);
            } else if (kind === 'horn' || kind === 'whistle') {
                step(base, 0.68, 0.415);
                for (const s of pair)
                    p.post(s * 0.166, 0, 0.058, 0.127, 0.551 + s * 0.096, light, kind === 'whistle' ? 0.57 : 2.11, 6);
            } else {
                const h = kind === 'beacon' ? 0.66 : 0.26;
                p.post(0, 0, 0.194, -0.127, h, iron, 0.793, 8);
                p.post(0, 0, 0.214, h - 0.071, h + 0.05, light, 1, 8);
                p.post(0, 0, 0.142, h + 0.047, h + 0.291, kind === 'beacon' ? lightbulb : 0xff5b31, 0.841, 8);
                p.post(0, 0, 0.188, h + 0.284, h + 0.408, accent, 0.29, 8);
                if (fine) for (const s of pair) p.block(s * 0.147, 0, 0.032, 0.035, h + 0.041, h + 0.332, dark);
            }
            break;
        }
        case 'crenel':
        case 'railing':
        case 'tie':
        case 'latch':
        case 'cleats':
        case 'bollard':
        case 'rope':
        case 'liferaft':
        case 'net': {
            if (kind === 'railing' || kind === 'crenel') {
                const stone = kind === 'crenel';
                p.block(0, 0, 0.946, stone ? 0.41 : 0.166, -0.118, 0.143, base);
                for (let i = -1; i <= 1; i++)
                    p.block(0.367 * i, 0, stone ? 0.197 : 0.047, stone ? 0.414 : 0.071, 0.064, stone ? 0.411 : 0.73, iron);
                if (!stone) for (const z of [0.37, 0.692]) p.block(0, 0, 0.893, 0.071, z, z + 0.061, light);
            } else if (kind === 'tie' || kind === 'latch') {
                step(iron, 0.732, 0.48);
                for (const s of pair) p.post(s * 0.227, 0, 0.078, 0.131, 0.271, light, 0.84, 6);
                p.block(0, 0, 0.16, 0.54, 0.116, 0.316, accent);
            } else if (kind === 'net' || kind === 'liferaft') {
                p.block(0, 0, 0.722, 0.634, -0.21, 0.36, kind === 'net' ? base : 0xe06930);
                for (let i = -1; i <= 1; i++) {
                    p.block(0, 0.201 * i, 0.747, 0.054, 0.037, 0.407, iron);
                    p.block(0.242 * i, 0, 0.042, 0.662, -0.04, 0.419, kind === 'net' ? rope : light);
                }
                if (kind === 'liferaft') p.block(0, 0, 0.53, 0.461, 0.33, 0.427, dark);
            } else if (kind === 'rope') {
                for (let i = 0; i < 4; i++)
                    p.post(0, 0, 0.27 + (i % 2) * 0.035, i * 0.149 - 0.117, i * 0.149 + 0.135, rope, 0.893, 8);
                p.post(0, 0, 0.163, 0.568, 0.613, dark, 0.93, 8);
            } else {
                for (const s of pair) {
                    p.post(0.222 * s, 0, 0.118, -0.132, 0.367, iron, 0.79, 7);
                    p.post(0.222 * s, 0, 0.151, 0.335, 0.428, kind === 'cleats' ? light : accent, 1, 7);
                }
                if (kind === 'cleats') p.block(0, 0, 0.863, 0.11, 0.382, 0.477, base);
            }
            break;
        }
        case 'hook':
        case 'pulley':
        case 'winch':
        case 'coil':
        case 'hopper': {
            step(iron, 0.768, 0.587);
            if (kind === 'hopper') {
                p.post(0, 0, 0.17, 0.111, 0.693, base, 2.41, 4);
                p.post(0, 0, 0.392, 0.685, 0.781, accent, 1.084, 4);
                p.post(0, 0, 0.36, 0.77, 0.846, dark, 0.91, 4);
            } else if (kind === 'hook') {
                for (const s of pair) p.block(s * 0.142, 0, 0.07, 0.106, 0.156, 0.852, accent);
                p.block(0, 0, 0.349, 0.133, 0.789, 0.925, light);
            } else {
                const n = fine ? 6 : 4;
                for (let i = 0; i < n; i++)
                    p.post(
                        0,
                        0,
                        i === 0 || i === n - 1 ? 0.302 : 0.238,
                        (i * 0.641) / n + 0.096,
                        ((i + 1) * 0.641) / n + 0.1,
                        i === 0 || i === n - 1 ? accent : kind === 'coil' ? honey : iron,
                        0.937,
                        7
                    );
                p.post(0, 0, 0.083, 0.034, 0.839, light, 0.821, 6);
                if (kind === 'pulley') p.line(-0.299, 0.211, 0.326, 0.236, 0.042, 0.582, dark, 0.469);
            }
            break;
        }
        case 'radar':
        case 'orbit':
        case 'solar': {
            mast(0.64);
            if (kind === 'solar') {
                for (let i = -1; i <= 1; i++) {
                    p.block(0, 0.222 * i, 0.917, 0.216, 0.439 + 0.117 * i, 0.586 + 0.117 * i, slate);
                    if (fine)
                        for (const s of pair) p.block(s * 0.137, 0.221 * i, 0.026, 0.22, 0.568 + 0.117 * i, 0.598 + 0.117 * i, edge);
                }
                for (const s of pair) p.block(s * 0.46, 0, 0.037, 0.718, 0.279, 0.726, light);
            } else if (kind === 'orbit') {
                p.post(0, 0, 0.283, 0.441, 0.54, gold, 0.84, 8);
                p.post(0, 0, 0.19, 0.524, 0.888, base, 0.41, 8);
                for (let i = 0; i < 3; i++) {
                    const x = 0.309 * Math.cos(i * 2.09),
                        y = 0.321 * Math.sin(i * 2.09);
                    p.line(0, 0, x, y, 0.036, 0.526, iron, 0.125);
                    p.post(x, y, 0.074, 0.449, 0.664, light, 0.688, 6);
                }
            } else {
                p.post(0, 0, 0.114, 0.519, 0.822, iron, 3.25, 10, 0.09, 0);
                p.post(0.091, 0, 0.324, 0.78, 0.839, edge, 0.95, 10);
                p.post(0.084, 0, 0.055, 0.806, 1.149, accent, 0.74, 6, 0.08, 0);
            }
            break;
        }
        case 'spire':
        case 'finial':
        case 'crown':
        case 'bell':
        case 'clock': {
            const korean = kind === 'finial' || kind === 'crown';
            if (korean) {
                const n = kind === 'crown' ? 4 : 2;
                for (let i = 0; i < n; i++) {
                    const z = i * 0.212,
                        r = 0.362 - i * 0.051;
                    p.post(0, 0, r, z - 0.065, z + 0.093, i % 2 ? base : slate, 0.583, 4);
                    p.post(0, 0, r * 0.47, z + 0.074, z + 0.184, accent, 1, 6);
                }
                p.post(0, 0, 0.088, n * 0.212 - 0.084, n * 0.212 + 0.351, gold, 0.065, 6);
            } else if (kind === 'spire') {
                p.post(0, 0, 0.263, -0.112, 0.322, base, 0.826, 6);
                p.post(0, 0, 0.347, 0.316, 1.159, dark, 0.091, 6);
                p.post(0, 0, 0.054, 1.119, 1.248, gold, 0.682, 6);
            } else {
                step(base, 0.636, 0.441);
                for (const s of pair) p.block(0.231 * s, 0, 0.055, 0.117, 0.134, 0.842, wood);
                p.post(0, 0, 0.169, 0.212, 0.572, kind === 'bell' ? gold : light, 0.56, 7);
                p.post(0, 0, 0.047, 0.568, 0.82, iron, 0.93, 5);
                p.post(0, 0, 0.442, 0.765, 1.052, accent, 0.204, 4);
            }
            break;
        }
        case 'plume':
            for (let i = -1; i <= 1; i++) p.block(0.128 * i, 0.073 * i, 0.125, 0.372, -0.083, 0.194, i ? base : iron, 0.19);
            break;
        default: {
            const unhandled: never = kind;
            throw new Error('Unknown crown ' + unhandled);
        }
    }
}
