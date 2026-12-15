import type { Facade } from './scenery-designs';
import type { SceneryForm } from './scenery-form';

const pair = [-1, 1];
const leaf = 0x51945e,
    bud = 0xb2c85b,
    copper = 0xd98e41,
    warm = 0xffd492;
const wood = 0x835437,
    brass = 0xe1a64c,
    cream = 0xfff0c9;

/** Local coordinates cover a single unobstructed patch of one joint. */
export function drawFacade(p: SceneryForm, kind: Facade) {
    const [dark, iron, base, accent, light, edge] = p.inks;
    const { fine, variant: v } = p;
    const offset = ((v % 3) - 1) * 0.038;
    const pad = (ink = iron, w = 0.95, h = 0.84) => p.block(0, 0, w, h, -0.06, 0.13, ink);
    const pin = (x: number, y: number, c = light, z = 0.39) => p.post(x, y, 0.026, z - 0.13, z, c, 0.95, 5);
    const rim = (x: number, r: number, ink: number) => {
        p.post(x, 0, r, -0.04, 0.28, ink, 1, 10);
        p.post(x, 0, r * 0.72, 0.27, 0.42, dark, 0.91, 10);
    };
    switch (kind) {
        case 'ribs':
        case 'rods':
        case 'shutter':
        case 'vents': {
            pad(dark);
            if (kind === 'vents' || kind === 'shutter') {
                const n = fine ? 5 : 3;
                for (let j = 0; j < n; j++)
                    p.block(0, ((j + 0.5) * 0.7) / n - 0.35, 0.83, 0.49 / n, 0.11, 0.37, j === n - 1 ? accent : base);
                if (kind === 'shutter') for (const s of pair) p.block(0.43 * s, 0, 0.053, 0.9, 0.1, 0.46, light);
            } else {
                const n = kind === 'rods' ? 2 : fine ? 6 : 4;
                for (let i = 0; i < n; i++)
                    p.block(0.75 * ((i + 0.5) / n - 0.5), 0, kind === 'rods' ? 0.045 : 0.39 / n, 0.75, 0.12, 0.4, base);
                for (const s of pair) p.block(0, s * 0.32, 0.89, 0.082, 0.35, 0.5, kind === 'rods' ? light : accent);
                if (kind === 'rods') p.block(0.14, -0.13, 0.16, 0.12, 0.2, 0.55, accent);
            }
            break;
        }
        case 'beam':
        case 'lattice':
        case 'cable': {
            const timber = kind === 'beam',
                open = kind === 'cable';
            if (timber) pad(iron);
            for (const s of pair) p.block(0, s * 0.36, 0.94, 0.105, -0.08, 0.31, timber ? wood : iron);
            for (let i = 0; i < 4; i++) {
                const x = -0.447 + i * 0.224,
                    y = i % 2 ? 0.33 : -0.33;
                p.line(x, y, x + 0.224, -y, open ? 0.025 : 0.075, 0.46, timber ? light : base, 0.21);
                if (fine) pin(x, y, accent, 0.56);
            }
            if (open) p.block(0, 0, 0.94, 0.047, -0.08, 0.57, accent);
            break;
        }
        case 'roller':
        case 'shaft':
        case 'piston': {
            pad(dark, 0.91, 0.67);
            if (kind === 'roller') {
                const n = fine ? 7 : 4;
                for (let i = 0; i < n; i++)
                    p.block(((i - (n - 1) / 2) * 0.82) / n, 0, 0.56 / n, 0.66, 0.09, 0.38, (v + i) % 3 ? base : accent);
                for (const s of pair) p.block(0, s * 0.33, 0.95, 0.069, 0.15, 0.48, light);
            } else {
                p.block(0, 0, 0.89, 0.13, 0.12, 0.38, light);
                p.block(-0.2, 0, 0.44, 0.31, 0.09, 0.44, base);
                for (const x of [-0.39, 0.018, 0.39]) p.block(x, 0, 0.052, 0.47, 0.09, 0.56, accent);
                if (kind === 'piston') p.line(-0.37, -0.28, 0.19, -0.2, 0.05, 0.5, iron, 0.26);
                else for (const s of pair) pin(0.37 * s, 0, light, 0.62);
            }
            break;
        }
        case 'gear':
        case 'pulley':
        case 'wheel':
        case 'fan': {
            const color = kind === 'wheel' ? copper : kind === 'gear' ? accent : base;
            const n = fine ? 8 : 5;
            rim(0, 0.184, iron);
            for (let j = 0; j < n; j++) {
                const a = ((j + v * 0.17) * Math.PI * 2) / n;
                const x = 0.103 * Math.cos(a),
                    y = 0.103 * p.aspect * Math.sin(a);
                p.block(
                    x,
                    y,
                    kind === 'gear' ? 0.211 : 0.134,
                    kind === 'fan' ? 0.088 : 0.052,
                    0.38,
                    0.49,
                    color,
                    a + (kind === 'fan' ? 0.48 : 0)
                );
            }
            p.post(0, 0, 0.055, 0.36, 0.65, light, 0.86, 6);
            if (kind === 'pulley') {
                for (const s of pair) p.block(0.27 * s, 0, 0.029, 0.88, -0.05, 0.42, dark);
                for (const s of pair) p.line(s * 0.27, 0.19, s * 0.116, 0.34, 0.045, 0.45, iron, 0.23);
            } else if (fine) for (const s of pair) p.line(0.15 * s, -0.22, 0.38 * s, -0.22, 0.071, 0.3, iron, 0.35);
            break;
        }
        case 'anvil':
            p.block(0, -0.32, 0.78, 0.15, -0.06, 0.28, wood);
            p.block(0.04, -0.15, 0.26, 0.38, -0.03, 0.52, dark);
            p.block(0, 0.09, 0.6, 0.17, -0.04, 0.57, iron);
            p.block(-0.082, 0.24, 0.73, 0.11, -0.04, 0.64, light);
            if (fine) for (let i = 0; i < 3; i++) pin(0.28 + 0.053 * i, 0.17 + i * 0.084, accent, 0.22);
            break;
        case 'meter':
        case 'clock':
        case 'sun':
        case 'rose': {
            const clock = kind === 'clock' || kind === 'meter';
            rim(0, 0.202, clock ? brass : base);
            const n = fine ? 12 : 6;
            for (let i = 0; i < n; i++) {
                const a = (i * Math.PI * 2) / n;
                const x = Math.cos(a),
                    y = Math.sin(a) * p.aspect;
                if (clock) p.block(x * 0.124, y * 0.124, 0.032, i % 3 ? 0.024 : 0.052, 0.4, 0.46, i % 3 ? light : accent, a);
                else p.post(x * 0.102, y * 0.102, 0.036, 0.38, 0.49, i % 2 ? light : accent, 0.76, 5);
            }
            if (clock) {
                p.line(0, 0, -0.079, 0.13, 0.039, 0.54, light, 0.17);
                p.line(0, 0, 0.094, 0.088 + offset, 0.029, 0.55, kind === 'meter' ? accent : light, 0.16);
            }
            p.post(0, 0, 0.037, 0.42, 0.67, brass, 0.8, 7);
            if (kind === 'sun')
                for (const s of pair)
                    for (let i = 0; i < 3; i++)
                        p.line(0.22 * s, -0.14 + i * 0.14, 0.39 * s, (-0.14 + i * 0.14) * 1.84, 0.034, 0.24, light, 0.29);
            break;
        }
        case 'ports':
        case 'bulbs':
        case 'lights':
        case 'reflector': {
            const lights = kind === 'lights' || kind === 'reflector';
            const n = lights ? 2 : 3;
            pad(dark, lights ? 0.91 : 0.94, lights ? 0.47 : 0.6);
            for (let i = 0; i < n; i++) {
                const x = (i - (n - 1) / 2) * (lights ? 0.63 : 0.303);
                const color = kind === 'ports' ? edge : i % 2 ? accent : light;
                if (lights) p.block(x, 0, 0.197, 0.31, 0.12, 0.44, color);
                else {
                    p.post(x, 0, 0.106, 0.12, 0.37, kind === 'ports' ? brass : iron, 0.91, 8);
                    p.post(x, 0, 0.077, 0.36, 0.45, color, 0.87, 8);
                    if (fine) p.block(x - 0.009, 0.055, 0.092, 0.038, 0.43, 0.49, cream, 0.22);
                }
            }
            if (lights) p.block(0, 0, 0.29, 0.107, 0.12, 0.35, base);
            else if (kind === 'bulbs') p.block(0, 0.31, 0.92, 0.071, 0.08, 0.52, base);
            break;
        }
        case 'lifering':
        case 'cleat':
        case 'rope': {
            if (kind === 'lifering') {
                rim(0, 0.197, 0xf05d31);
                for (let i = 0; i < 4; i++) {
                    const a = (i * Math.PI) / 2;
                    p.block(0.161 * Math.cos(a), 0.161 * p.aspect * Math.sin(a), 0.084, 0.095, 0.23, 0.37, cream, a);
                }
                for (const s of pair) p.line(s * 0.17, -0.23, s * 0.392, -0.06, 0.042, 0.3, wood, 0.34);
            } else if (kind === 'rope') {
                for (let i = 0; i < 4; i++)
                    p.block(0, (i - 1.5) * 0.14, 0.77, 0.072, -0.029, 0.33, i % 2 ? light : accent, 0.14 * (i % 2 ? 1 : -1));
            } else {
                for (const s of pair) {
                    p.block(0.22 * s, -0.13, 0.19, 0.25, -0.08, 0.46, iron);
                    p.block(0.28 * s, 0.04, 0.34, 0.146, -0.045, 0.55, base);
                    if (fine) pin(0.25 * s, -0.18, light, 0.51);
                }
                p.line(-0.29, 0.22, 0.29, 0.22, 0.05, 0.33, light, 0.37);
            }
            break;
        }
        case 'stripe':
        case 'finish':
        case 'caution':
        case 'neon': {
            pad(dark, 0.95, 0.64);
            if (kind === 'finish') {
                for (let x = 0; x < 6; x++)
                    for (let y = 0; y < 2; y++)
                        if ((x + y) % 2) p.block((x - 2.5) * 0.141, (y - 0.5) * 0.281, 0.14, 0.279, 0.12, 0.26, light);
            } else if (kind === 'caution') {
                for (let i = 0; i < 4; i++) p.block((i - 1.5) * 0.21, 0, 0.108, 0.56, 0.11, 0.25, 0xffb830, 0.305);
            } else {
                for (let i = -1; i <= 1; i++)
                    for (const s of pair)
                        p.line(
                            i * 0.25 - 0.078,
                            s * 0.207,
                            i * 0.25 + 0.079,
                            0,
                            0.066,
                            0.39,
                            i === 1 ? light : kind === 'neon' ? edge : accent,
                            0.29
                        );
                if (kind === 'neon') for (const s of pair) p.block(0, s * 0.317, 0.84, 0.048, 0.04, 0.28, accent);
            }
            break;
        }
        case 'balcony':
        case 'bay':
        case 'cabin':
        case 'glass':
        case 'changho': {
            const korean = kind === 'changho',
                railed = kind === 'balcony';
            pad(korean ? wood : dark, 0.96, 0.862);
            const cols = korean || kind === 'glass' ? 4 : kind === 'cabin' ? 2 : 3;
            for (let i = 0; i < cols; i++) {
                const x = ((i + 0.5) * 0.875) / cols - 0.4375;
                p.block(x, 0.022, 0.795 / cols, 0.66, 0.117, 0.24, korean ? cream : (i + v) % 4 === 0 ? warm : iron);
                if (fine && !korean) p.line(x - 0.32 / cols, -0.07, x + 0.14 / cols, 0.292, 0.029, 0.277, edge, 0.05);
                if (korean && fine) p.block(x, 0, 0.013, 0.73, 0.225, 0.29, wood);
            }
            if (korean) {
                for (const y of [-0.24, 0, 0.24]) p.block(0, y, 0.9, 0.027, 0.22, 0.29, wood);
                p.block(0, 0.395, 0.94, 0.085, 0.1, 0.406, base);
            }
            p.block(0, -0.374, 0.97, 0.083, 0.088, railed ? 0.91 : 0.41, railed ? light : accent);
            if (railed) {
                for (let i = -2; i <= 2; i++) p.block(i * 0.211, -0.157, 0.026, 0.411, 0.69, 0.765, base);
                p.block(0, 0.053, 0.92, 0.056, 0.68, 0.79, light);
            }
            break;
        }
        case 'awning':
        case 'planter': {
            if (kind === 'awning') {
                for (let i = -3; i <= 3; i++) {
                    const ink = i % 2 ? light : accent;
                    p.block(i * 0.129, 0.193, 0.13, 0.204, -0.063, 0.93, ink);
                    p.block(i * 0.129, 0.07, 0.13, i % 2 ? 0.18 : 0.238, 0.826, 0.93, ink);
                }
                for (const s of pair) p.block(0.42 * s, -0.084, 0.031, 0.597, -0.03, 0.22, wood);
            } else {
                p.block(0, -0.163, 0.933, 0.27, -0.067, 0.71, wood);
                p.block(0, -0.042, 0.957, 0.065, 0.17, 0.76, light);
                for (let i = -3; i <= 3; i++) {
                    p.block(0.12 * i, 0.043, 0.123, i % 2 ? 0.36 : 0.246, 0.05, 0.57, i % 2 ? leaf : bud, Math.sin(i + v) * 0.28);
                    if (fine) p.post(0.12 * i, 0.14 + (i % 3) * 0.04, 0.043, 0.534, 0.71, i % 2 ? accent : cream, 1, 5);
                }
            }
            break;
        }

        case 'arch':
        case 'masonry':
        case 'crest': {
            if (kind === 'masonry') {
                p.block(0, 0, 0.948, 0.747, -0.177, 0.081, dark);
                for (let j = -1; j <= 1; j++) {
                    const n = j ? 3 : 2;
                    for (let i = 0; i < n; i++) {
                        const tone = (i + v + j) % 3;
                        p.block(
                            ((i + 0.5) / n - 0.5) * 0.965,
                            j * 0.252,
                            0.93 / n,
                            0.23,
                            -0.099,
                            0.22 + tone * 0.047,
                            tone === 1 ? iron : base
                        );
                    }
                }
            } else if (kind === 'arch') {
                p.block(0, -0.14, 0.78, 0.52, -0.04, 0.15, dark);
                for (let j = 0; j < 7; j++) {
                    const a = (Math.PI * j) / 6;
                    p.block(
                        0.34 * Math.cos(a),
                        -0.04 + 0.35 * Math.sin(a),
                        0.16,
                        0.181,
                        -0.042,
                        j === 3 ? 0.56 : 0.37,
                        j === 3 ? accent : base,
                        a
                    );
                }
                for (const s of pair) p.block(s * 0.34, -0.259, 0.16, 0.29, -0.061, 0.36, base);
            } else {
                pad(iron, 0.63, 0.66);
                p.block(0, 0, 0.32, 0.32, 0.13, 0.47, accent, Math.PI / 4);
                p.post(0, 0, 0.085, 0.44, 0.67, light, 0.75, 7);
                for (const s of pair) p.line(s * 0.215, 0.237, s * 0.421, 0.364, 0.071, 0.34, light, 0.41);
            }
            break;
        }
        case 'knocker':
        case 'drum':
        case 'bell':
        case 'lantern': {
            if (kind === 'knocker') {
                for (const s of pair) {
                    rim(s * 0.213, 0.143, brass);
                    p.post(s * 0.213, 0.18, 0.044, 0.19, 0.61, light, 1, 6);
                    p.block(s * 0.213, -0.209, 0.161, 0.058, 0.295, 0.535, brass);
                }
            } else if (kind === 'drum') {
                p.post(0, 0, 0.192, -0.035, 0.539, accent, 1, 10);
                p.post(0, 0, 0.153, 0.532, 0.565, cream, 0.99, 10);
                for (const s of pair) p.post(0.05 * s, 0, 0.059, 0.561, 0.588, s === 1 ? 0x326389 : 0xbc3a34, 0.97, 8);
            } else {
                const bell = kind === 'bell';
                p.block(0, 0.333, 0.773, 0.112, -0.068, 0.65, wood);
                p.block(0, 0.135, 0.226, 0.312, 0.12, 0.65, bell ? brass : accent);
                p.block(0, -0.052, bell ? 0.274 : 0.356, 0.351, 0.065, 0.711, bell ? copper : light);
                p.block(0, -0.265, bell ? 0.349 : 0.281, 0.118, 0.064, 0.736, bell ? brass : accent);
                p.block(0, -0.363, 0.049, 0.121, 0.27, 0.51, dark);
                if (fine) for (const s of pair) p.block(s * 0.082, -0.042, 0.023, 0.379, 0.664, 0.728, bell ? brass : base);
            }
            break;
        }
        case 'scroll':
        case 'eaves':
        case 'carving': {
            const eaves = kind === 'eaves';
            p.block(0, 0.236, 0.976, 0.141, -0.07, 0.55, eaves ? dark : base);
            p.block(0, 0.102, 0.942, 0.108, -0.056, 0.492, eaves ? 0x386f63 : accent);
            p.block(0, -0.055, 0.89, 0.103, -0.06, 0.321, eaves ? 0xc54933 : iron);
            for (let i = -2; i <= 2; i++) {
                const x = i * 0.179;
                const color = kind === 'carving' ? base : i % 2 ? edge : light;
                if (eaves) p.post(x, 0.231, 0.071, 0.311, 0.706, i % 2 ? iron : 0x2f6453, 0.88, 7);
                p.block(x, -0.121, 0.117, 0.227, 0.106, 0.455, color, kind === 'scroll' ? 0.72 : 0);
                if (fine) p.post(x, -0.134, 0.032, 0.445, 0.535, i % 2 ? base : accent, 1, 6);
            }
            p.block(0, -0.246, 0.646, 0.078, -0.055, 0.412, eaves ? 0x2c7468 : base);
            break;
        }
        case 'sail': {
            for (let i = 0; i < 4; i++) {
                const a = Math.PI * (i * 0.5 + 0.18);
                p.line(0, 0, 0.357 * Math.cos(a), 0.418 * Math.sin(a), 0.073, 0.47, wood, 0.49);
                p.block(0.233 * Math.cos(a), 0.263 * Math.sin(a), 0.218, 0.109, 0.392, 0.512, light, a);
            }
            p.post(0, 0, 0.066, -0.04, 0.631, accent, 0.71, 6);
            break;
        }
        case 'tide':
        case 'ledge':
        case 'strata': {
            const n = fine ? 5 : 3;
            for (let i = 0; i < n; i++) {
                const h = Math.sin(i * 2.26 + v);
                const j = i % 3;
                const color = kind === 'tide' ? (j === 0 ? edge : j === 1 ? iron : light) : j === 2 ? accent : j === 1 ? base : iron;
                p.block(
                    0.106 * h,
                    ((i + 0.5) / n - 0.5) * 0.782,
                    0.49 + 0.21 * Math.cos(v + i),
                    0.67 / n,
                    -0.124,
                    0.53 + h * 0.31,
                    color,
                    kind === 'tide' ? 0.014 * h : 0.096 * h
                );
            }
            if (kind === 'ledge')
                for (let i = 0; i < 3; i++) p.post(0.15 * i - 0.22, 0.226, 0.061, -0.054, 0.55, edge, 0.17, 5, 0.06 * i, 0.114);
            break;
        }
        case 'prism':
        case 'icicle': {
            const n = fine ? 6 : 4;
            if (kind === 'icicle') p.block(0, 0.282, 0.891, 0.214, -0.52, 0.4, light);
            else p.block(0, -0.166, 0.902, 0.261, -0.68, 0.127, edge);
            for (let j = 0; j < n; j++) {
                const s = 0.62 + 0.36 * Math.cos(11 * j + v);
                p.post(
                    ((j + 0.5) * 0.848) / n - 0.424,
                    kind === 'icicle' ? 0.212 : -0.184,
                    0.38 / n,
                    -0.08,
                    0.588 + s * 0.385,
                    j % 3 === 1 ? light : j % 3 === 2 ? edge : base,
                    0.085,
                    5,
                    0.055 * Math.cos(j + v),
                    kind === 'icicle' ? -0.64 * s : 0.543 * s
                );
            }
            break;
        }
        case 'feather':
            for (let i = 0; i < 3; i++)
                p.block(0.157 * i - 0.16, 0.16 * i - 0.17, 0.371, 0.069, -0.11, 0.27, i === 0 ? light : iron, -0.16);
            break;
        case 'bough':
        case 'fern':
        case 'ivy':
        case 'fruit':
        case 'straw': {
            const straw = kind === 'straw',
                ivy = kind === 'ivy';
            const colors = straw ? [copper, base, light] : [leaf, edge, bud];
            const n = fine ? 8 : 5;
            if (straw) for (const s of pair) p.block(s * 0.23, 0, 0.042, 0.831, -0.086, 0.487, wood);
            else p.line(-0.343, -0.288, 0.337, 0.217, 0.054, 0.24, wood, 0.33);
            for (let i = 0; i < n; i++) {
                const x = ((i + 0.5) * 0.729) / n - 0.364;
                const y = 0.13 * Math.sin(v + i * 4.81);
                if (straw || ivy)
                    p.block(x, y, 0.063, (i % 3) * 0.1 + 0.339, -0.058, 0.293 + i * 0.024, colors[i % 3], 0.12 * Math.cos(i));
                else
                    p.post(
                        x,
                        y,
                        0.09,
                        -0.04,
                        0.5 + (i % 3) * 0.21,
                        colors[i % 3],
                        kind === 'fern' ? 0 : 0.61,
                        5,
                        (i % 2 ? 1 : -1) * 0.08,
                        0.18 - y * 0.43
                    );
                if (kind === 'fruit' && i % 2 === 1) p.post(x, y - 0.037, 0.048, 0.32, 0.673, accent, 0.85, 7);
            }
            break;
        }
        default: {
            const unhandled: never = kind;
            throw new Error('Unknown facade ' + unhandled);
        }
    }
}
