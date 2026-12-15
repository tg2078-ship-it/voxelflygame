import { type Joinery, blue, carbon, cedar, copper, cream, glass, honey, jade, scarlet, sides, steel, tile } from './scenery-joinery';
import { bunting, chimney, court, sand, slate, stoop } from './scenery-streets';
import { dockGoods, marker, planter, seabird, storeSign, streetLamp, tradeStall, windPine } from './voxel-crafts';

const umber = 0x633729,
    rose = 0xdc4765,
    apricot = 0xff9a30,
    grape = 0x703756;
function gardenCascade(k: Joinery) {
    // Gravity-fed tiers. Every spill starts inside a lip and disappears
    // inside the pool beneath it. Only the white flecks travel.
    k.drum(0, 3.651, 0, 0.712, 0.752, slate, 1.098, 16);
    k.drum(0, 3.888, 0, 0.829, 0.212, copper, 1.032, 16);
    k.drum(0, 4.113, 0, 0.817, 0.249, slate, 1.441, 16);
    for (const [top, base, count, radius] of [
        [4.793, 2.878, 6, 1.608],
        [2.875, 1.534, 8, 2.576],
    ]) {
        for (let i = 0; i < count; i++) {
            const a = ((i + 0.5) * Math.PI * 2) / count;
            const x = Math.sin(a),
                z = Math.cos(a),
                mid = (top + base) * 0.5;
            k.box(x * radius, mid, z * radius, 0.259, top - base + 0.083, 0.227, 0x60d9dc, a);
            k.box(x * radius, top - 0.056, z * radius, 0.288, 0.228, 0.435, 0xa4efec, a);
            k.box(x * radius, base + 0.039, z * radius, 0.512, 0.191, 0.487, 0xb6f5f6, a);
            k.motion('stream', i * 0.094, top - base - 0.113, 2.82, () => {
                k.box(x * (radius + 0.116), top - 0.102, z * (radius + 0.116), 0.155, 0.293, 0.061, 0xe4fdff, a);
            });
        }
    }
    for (const s of sides) {
        const x = 5.823 * s;
        for (const z of [-1.323, 1.324]) {
            k.box(x, 0.537, z, 0.703, 0.683, 0.211, cedar);
            k.box(x, 0.349, z, 0.802, 0.171, 0.286, steel);
        }
        k.box(x, 0.703, 0, 0.371, 0.195, 3.137, umber);
    }
}

function millSails(k: Joinery, style: 'workshop' | 'miller' | 'windmill') {
    const pair = style === 'windmill',
        old = style === 'workshop';
    const y = pair ? 11.8 : old ? 8.4 : 4.4,
        z = pair ? -2.5 : old ? -2.7 : -2.05;
    k.joint(pair ? 'windmill_rotor' : old ? 'wind_rotor' : 'windmill_sails');
    const count = pair ? 2 : 4;
    for (let i = 0; i < count; i++) {
        const theta = (old ? Math.PI / 8 : 0) + (i * 2 * Math.PI) / count;
        const a = Math.sin(theta),
            b = Math.cos(theta);
        const beam = (r: number, offset: number, t: number, width: number, depth: number, paint: number, dz = 0) => {
            const x = a * r + b * offset,
                dy = b * r - a * offset;
            k.strut(
                x - 0.5 * t * a,
                y + dy - 0.5 * t * b,
                z + dz,
                x + 0.5 * t * a,
                y + dy + 0.5 * t * b,
                z + dz,
                depth,
                paint,
                width
            );
        };
        if (pair) {
            // A narrow twisted rotor on this particular mill. Follow its
            // measured chord and put contrasting battens along the sweep.
            for (let j = 0; j < 9; j++) {
                const r = 1.605 + j * 0.849,
                    mid = -0.068 * j,
                    w = 1.743 + 0.41 * Math.sin(j * 0.521) - 0.061 * j;
                const face = -0.567 + j * 0.047;
                beam(r, mid, 0.896, w, 0.164, j === 8 || j === 5 ? scarlet : cream, face);
                beam(r, mid - w * 0.49, 0.883, 0.123, 0.167, cedar, face - 0.04);
                beam(r, mid + w * 0.49, 0.883, 0.116, 0.166, cedar, face - 0.039);
                beam(r + 0.373, mid, 0.104, w + 0.062, 0.104, umber, face - 0.101);
                if (k.fine) beam(r, mid, 0.878, 0.101, 0.126, copper, face - 0.086);
            }
        } else {
            const width = old ? 1.048 : 0.715,
                step = old ? 0.611 : 0.366;
            for (let j = 0; j < 7; j++) {
                const r = (old ? 1.334 : 1.031) + step * j;
                beam(r, 0, step + 0.016, width, 0.06, j === 6 || j === 1 ? (old ? jade : scarlet) : cream, -0.1);
                beam(r + step * 0.417, 0, 0.063, width + 0.071, 0.057, cedar, -0.153);
            }
            beam(old ? 2.85 : 1.85, 0, old ? 5.012 : 3.46, 0.126, 0.096, copper, -0.139);
        }
    }
    k.box(0, y, z - 0.275, pair ? 0.944 : 0.491, pair ? 0.944 : 0.491, 0.344, umber);
    k.box(0, y, z - 0.477, pair ? 0.568 : 0.351, pair ? 0.568 : 0.351, 0.155, honey);
    k.joint();
}

export function oldTown(k: Joinery) {
    const { id } = k.meta;
    const tree = (x: number, y: number, z: number, size: number, kind: Parameters<typeof windPine>[0] = 'elm') =>
        k.carve(windPine(kind), x, y, z, size);
    const box = (x: number, y: number, z: number, scale: number, kind: Parameters<typeof dockGoods>[0] = 'parcels', tint = copper) =>
        k.carve(dockGoods(kind, tint), x, y, z, scale);
    const lamp = (x: number, y: number, z: number, scale = 0.135) => k.carve(streetLamp('gas'), x, y, z, scale);
    const flowers = (x: number, y: number, z: number, scale: number, c = rose) => k.carve(planter(cedar, c), x, y, z, scale);
    const pots = (x: number, y: number, z: number, h: number, glaze: number) => {
        for (let i = -1; i <= 1; i++) {
            const a = x + i * 0.669,
                b = i ? 0.77 * h : h;
            k.drum(a, y, z, 0.201, b * 0.473, umber, 1.434, 8);
            k.drum(a, y + b * 0.464, z, 0.281, b * 0.379, glaze, 0.626, 8);
            k.drum(a, y + b * 0.821, z, 0.176, b * 0.196, glaze, 1.066, 8);
            k.drum(a, y + b, z, 0.146, 0.048, carbon, 0.977, 8);
        }
    };
    switch (id) {
        case 'windmill':
            millSails(k, 'windmill');
            tree(-6.95, 0.195, -3.616, 0.206, 'orchard');
            k.rails(-5.491, 0.164, 5.786, 5.326, 5.786, 0.968, 9, cedar);
            box(5.662, 0.164, -3.247, 0.231, 'straw', umber);
            box(5.443, 0.164, -0.907, 0.196, 'timber');
            k.carve(storeSign('mill', scarlet), 0, 8.443, -3.254, 0.209);
            for (const s of sides) {
                k.box(s * 2.217, 7.116, 0, 0.341, 1.757, 1.108, umber);
                k.box(s * 2.388, 7.194, 0, 0.14, 1.37, 0.882, glass);
                k.box(s * 2.454, 7.23, 0, 0.082, 0.106, 0.949, cream);
            }
            return true;
        case 'hero_workshop_windmill':
            millSails(k, 'workshop');
            k.carve(storeSign('seed', jade), 0.514, 1.171, -2.179, 0.126);
            k.box(0.574, 1.778, -1.944, 1.083, 1.298, 0.557, cedar);
            return true;
        case 'village_windmill_miller':
            millSails(k, 'miller');
            chimney(k, 4.079, 4.34, 1.786, 0.562, 1.291);
            k.carve(storeSign('mill', scarlet), 3.849, 2.065, -1.604, 0.073);
            k.box(3.848, 2.442, -1.41, 1.03, 0.818, 0.476, umber);
            k.box(3.871, 0.161, -2.366, 3.641, 0.18, 1.773, 0x937d5e);
            box(4.523, 0.201, -2.472, 0.117, 'straw', cedar);
            return true;
        case 'bell_tower':
            for (const y of [1.276, 8.949, 16.83, 21.914]) {
                k.box(0, y, 0, 5.042, 0.292, 5.058, 0x8e6551);
                k.box(0, y + 0.201, 0, 5.266, 0.137, 5.279, 0xcd9967);
            }
            for (const s of sides)
                for (const t of sides) {
                    k.box(s * 2.293, 9.122, t * 2.313, 0.324, 15.77, 0.327, 0x987459);
                    k.carve(marker(honey), s * 2.234, 22.081, t * 2.234, 0.072);
                }
            stoop(k, 0, 0.309, -2.377, 1.96, 3.417, umber);
            k.carve(storeSign('bell', tile), 0, 11.774, -2.457, 0.214);
            return false;
        case 'blacksmith_trip_hammer':
            court(k, 0.335, slate, tile);
            box(2.627, 0.311, 2.434, 0.137, 'timber');
            box(-2.577, 0.308, -2.048, 0.133, 'drums', umber);
            chimney(k, -1.293, 4.091, 1.517, 0.552, 1.369, slate);
            return false;
        case 'clockwork_gazebo':
            k.box(0, 0.391, 0.041, 2.408, 0.502, 2.027, slate);
            k.box(0, 0.579, 0.036, 2.503, 0.177, 2.129, copper);
            k.box(0, 3.938, 0.014, 2.194, 0.292, 2.107, cedar);
            for (const side of sides) {
                k.box(side * 0.961, 2.25, -0.906, 0.171, 3.299, 0.293, cedar);
                k.box(side * 0.963, 2.25, -1.064, 0.063, 3.09, 0.059, honey);
            }
            for (const s of sides) {
                k.rails(-3.036, 0.204, s * 3.746, 3.036, s * 3.746, 0.866, 5, cedar);
                tree(5.787 * s, 0.201, 3.588, 0.201, 'blossom');
                lamp(5.778 * s, 0.163, -3.779, 0.141);
            }
            for (const s of sides) k.box(s * 4.012, 2.781, -4.148, 0.13, 5.291, 0.157, cedar);
            bunting(k, -4.012, 4.012, 5.046, -4.148, 0.674, 12, [scarlet, honey, jade, cream]);
            return false;
        case 'clockwork_toy_railway':
            tree(-4.134, 0.308, -2.783, 0.092, 'fir');
            tree(-3.256, 0.305, -2.948, 0.067, 'snow');
            k.carve(tradeStall('mail', jade), 3.48, 0.327, -2.966, 0.115);
            k.rails(-2.154, 0.286, -3.61, 1.909, -3.61, 0.455, 6, cedar);
            return false;
        case 'cobbled_market_square':
            court(k, 0.287);
            k.carve(tradeStall('peach', scarlet), -3.914, 0.264, -4.994, 0.147);
            k.carve(tradeStall('flowers', jade), 2.261, 0.261, -4.977, 0.148);
            lamp(6.945, 0.253, -4.143);
            tree(6.744, 0.263, 3.422, 0.133, 'elm');
            bunting(k, -4.675, 4.842, 2.976, -3.326, 0.285, 15, [scarlet, honey, jade]);
            return false;
        case 'covered_market_arcade':
            court(k, 0.312);
            k.carve(tradeStall('silk', grape), -5.342, 0.284, -4.832, 0.172);
            k.carve(tradeStall('tea', jade), 5.25, 0.281, -4.789, 0.174);
            for (const s of sides) k.panes(4.142 * s, 2.935, 3.432, 6.361, 1.462, 5, umber);
            flowers(0, 0.27, 5.047, 0.193);
            return false;
        case 'covered_well':
            tree(-4.432, 0.198, 1.307, 0.266, 'maple');
            lamp(3.687, 0.191, -2.132);
            flowers(-3.587, 0.19, -2.936, 0.215, apricot);
            flowers(2.966, 0.19, 3.436, 0.246);
            pots(2.498, 0.173, -0.022, 1.021, blue);
            k.rails(-6.288, 0.205, 4.841, 6.186, 4.841, 0.94, 9, cedar);
            return false;
        case 'decorative_tree':
            tree(-1.123, -0.167, -4.483, 0.251, 'maple');
            tree(5.595, -0.198, 2.853, 0.191, 'fir');
            return false;
        case 'folding_market_gate':
            court(k, 0.315, sand);
            flowers(-3.985, 0.303, -1.929, 0.123);
            pots(3.923, 0.324, -1.627, 0.872, jade);
            return false;
        case 'half_timber_townhall':
            court(k, 0.312);
            for (const s of sides) {
                flowers(s * 3.859, 0.283, -5.319, 0.201);
                k.panes(s * 2.954, 4.254, 4.59, 4.875, 1.36, 5, umber);
            }
            k.carve(storeSign('bell', grape), 0, 6.792, -4.929, 0.153);
            return false;
        case 'hillside_coaching_inn':
            court(k, 0.298);
            k.carve(tradeStall('bread', umber), 3.796, 0.27, -4.971, 0.144);
            pots(-3.715, 0.262, -5.284, 1.092, blue);
            chimney(k, -3.729, 7.279, 1.297, 0.857, 2.034);
            return false;
        case 'horological_clock_tower':
            court(k, 0.344, 0x8f827d);
            flowers(-2.934, 0.332, -2.544, 0.135);
            lamp(2.98, 0.311, -2.815, 0.118);
            k.carve(storeSign('bell', umber), 0, 4.628, -1.929, 0.144);
            return false;
        case 'market_hall':
            k.carve(tradeStall('peach', rose), -4.658, 0.449, -5.698, 0.15);
            k.carve(tradeStall('tea', jade), 3.718, 0.449, -5.696, 0.156);
            k.panes(0, 4.844, 5.794, 15.71, 2.028, 12, cedar);
            chimney(k, 5.886, 8.662, 2.024, 0.706, 1.659, umber);
            return false;
        case 'medieval_stone_barracks':
            court(k, 0.314, 0x9b9384);
            box(5.947, 0.273, -5.362, 0.193, 'timber');
            k.carve(storeSign('sun', tile), 0.876, 4.536, -4.434, 0.193);
            k.panes(0, 5.669, 4.108, 12.146, 1.376, 11, tile);
            return false;
        case 'plaza_fountain':
            gardenCascade(k);
            for (const s of sides) {
                tree(s * 6.539, 0.261, 5.46, 0.19, 'cypress');
                flowers(s * 4.363, 0.269, -5.898, 0.212, s < 0 ? apricot : rose);
            }
            k.carve(seabird(), 1, 0.257, -5.541, 0.137, 0.84);
            return false;
        case 'pottery_wheel_workshop':
            // Hold the roof at its eaves without obstructing the turntable.
            for (const s of sides) {
                k.box(3.01 * s, 2.881, 2.051, 0.296, 0.246, 3.733, cedar);
                for (const z of [0.384, 3.671]) {
                    k.box(3.013 * s, 1.548, z, 0.217, 2.851, 0.217, cedar);
                    k.box(3.013 * s, 0.487, z, 0.444, 0.516, 0.431, slate);
                    k.strut(3.016 * s, 2.121, z, 2.479 * s, 2.936, z, 0.109, copper);
                }
            }
            court(k, 0.346);
            pots(-2.945, 0.321, -2.809, 0.929, jade);
            pots(2.841, 0.318, -2.836, 0.713, apricot);
            return false;

        case 'roof_bridge':
            for (const s of sides) {
                k.box(0, 13.696, 3.099 * s, 30.841, 0.339, 0.742, umber);
                k.box(0, 13.268, 3.208 * s, 30.163, 0.122, 0.262, honey);
                for (const x of [-12.706, -0.027, 12.704]) {
                    k.box(x, 13.101, s * 3.22, 0.713, 0.968, 0.453, cedar);
                    k.box(x, 13.087, s * 3.484, 0.487, 0.552, 0.122, apricot);
                }
            }
            return false;
        case 'smithy_dual_bellows':
            court(k, 0.235, slate);
            box(3.211, 0.225, 2.988, 0.173, 'timber');
            pots(-1.039, 0.214, -1.462, 0.654, copper);
            return false;
        case 'stone_arch_gate':
            for (const s of sides) {
                k.box(s * 10.875, 13.978, 0, 4.487, 0.368, 5.63, slate);
                for (const t of sides) {
                    k.box(s * 10.918, 12.418, t * 2.728, 3.245, 1.514, 0.311, blue);
                    k.box(s * 10.918, 12.414, t * 2.913, 2.143, 0.262, 0.133, honey);
                }
            }
            return false;
        case 'stone_chapel_courtyard':
            court(k, 0.289);
            tree(6.227, 0.274, -3.521, 0.174, 'cypress');
            tree(-4.998, 0.274, -4.76, 0.142, 'blossom');
            lamp(4.438, 0.23, -5.401, 0.117);
            k.rails(-3.026, 0.271, -5.537, 0.592, -5.537, 0.737, 6, cedar);
            flowers(-1.926, 0.271, -5.006, 0.165);
            return false;
        case 'stone_wall_segment':
            for (let i = -3; i <= 3; i++) {
                k.box(1.057 * i, 4.488, 0, 0.634, 0.432, 1.754, 0x999d87);
                k.box(1.057 * i, 4.727, 0, 0.711, 0.117, 1.86, 0xc3c9ad);
            }
            k.box(0, 4.279, 0, 7.968, 0.198, 1.818, slate);
            return true;
        case 'timber_fence':
            for (const x of [-3.908, -1.315, 1.311, 3.916]) k.box(x, 1.661, 0, 0.314, 0.181, 0.329, copper);
            k.strut(-3.871, 0.393, 0, -1.383, 1.51, 0, 0.105, cedar);
            k.strut(3.856, 0.393, 0, 1.351, 1.51, 0, 0.107, cedar);
            return true;
        case 'timber_saw_waterwheel':
            for (const x of [2.014, 3.014]) {
                k.strut(x, 1.682, -1.412, x, 1.682, -0.423, 0.125, copper);
                k.box(x, 1.707, -0.525, 0.408, 0.415, 0.238, steel);
                k.box(x, 1.046, -0.526, 0.213, 1.549, 0.214, cedar);
                k.box(x, 0.403, -0.516, 0.42, 0.32, 0.563, slate);
            }
            k.box(2.49, 1.67, -0.509, 1.253, 0.147, 0.197, steel);
            court(k, 0.328, slate);
            box(-2.816, 0.291, 1.024, 0.215, 'timber', copper);
            k.box(0, 1.581, 0.407, 0.614, 2.597, 0.484, umber);
            k.strut(0.041, 2.497, 0.669, 2.878, 0.341, 0.663, 0.24, cedar);
            k.strut(-0.041, 2.497, 0.669, -2.878, 0.341, 0.663, 0.24, cedar);
            k.joint('working_rotor');
            for (const s of sides)
                for (let i = 0; i < 6; i++) {
                    const x = s * (i - 0.6) * 0.036;
                    k.box(x, 2.746 + s * (0.591 + i * 0.337), -0.138, 0.427, 0.279, 0.137, i % 2 ? copper : cream);
                }
            return true;
        case 'vaulted_masonry_bridge':
            for (const s of sides) {
                k.box(0, 3.126, s * 1.931, 12.361, 0.422, 0.644, 0xb37849);
                for (const x of [-5.72, 5.72]) lamp(x, 3.324, s * 1.98, 0.083);
            }
            return false;
        case 'village_bakery':
            for (const s of sides) {
                flowers(s * 4.699, 0.19, -3.71, 0.144, s < 0 ? rose : honey);
                lamp(5.914 * s, 0.187, -4.777, 0.126);
            }
            k.carve(storeSign('baker', umber), 3.187, 3.911, -3.77, 0.118);
            k.box(3.113, 4.532, -3.011, 1.027, 1.223, 1.891, cedar);
            chimney(k, -2.701, 7.037, 1.192, 0.747, 1.505);
            return false;
        case 'village_bakery_clockwork':
            court(k, 0.285, sand);
            k.carve(tradeStall('bread', scarlet), -0.789, 0.246, -2.847, 0.137);
            pots(3.35, 0.231, 2.83, 0.618, grape);
            return false;
        case 'village_canal_millhouse':
            court(k, 0.289);
            k.box(4.835, 0.291, 0, 1.469, 0.094, 10.611, 0x238497);
            for (const s of sides) k.box(4.835 + s * 0.819, 0.37, 0, 0.189, 0.24, 10.691, 0x917961);
            for (let i = 0; i < 8; i++) k.box(4.835, 0.602, -3.712 + i * 0.271, 2.469, 0.18, 0.244, cedar);
            tree(6.786, 0.263, 2.734, 0.122, 'maple');
            box(1.542, 0.26, -4.815, 0.176, 'straw', cedar);
            return false;
        case 'village_church':
            for (const s of sides) {
                for (const z of [-5.105, -1.596]) {
                    k.box(-4.332 + 1.754 * s, 11.426, z, 0.424, 1.763, 0.438, cedar);
                    k.box(-4.332 + 1.754 * s, 11.227, z, 0.595, 0.256, 0.576, slate);
                }
                k.box(-4.333, 11.233, -3.345 + 1.981 * s, 4.284, 0.586, 0.456, cedar);
                k.box(-4.333 + 1.981 * s, 11.233, -3.345, 0.456, 0.586, 4.284, cedar);
                k.box(-4.333, 10.992, -3.345 + 2.093 * s, 4.523, 0.162, 0.408, copper);
                k.box(-4.333 + 2.093 * s, 10.992, -3.345, 0.407, 0.162, 4.523, copper);
                for (let j = -2; j <= 2; j++) {
                    k.box(-4.335 + j * 0.531, 10.017, -3.345 + s * 1.955, 0.222, 1.274, 0.412, slate);
                    k.box(-4.333 + s * 1.956, 10.017, -3.342 + j * 0.531, 0.401, 1.272, 0.216, slate);
                }
            }
            k.box(-4.328, 15.098, -3.358, 0.571, 0.844, 0.578, slate);
            k.drum(-4.33, 15.412, -3.35, 0.321, 0.414, copper, 0.49, 8);
            tree(5.911, 0.261, -5.837, 0.216, 'cypress');
            tree(-5.617, 0.262, -5.94, 0.239, 'blossom');
            lamp(-3.584, 0.246, -6.992, 0.141);
            for (const s of sides) flowers(4.581 * s, 0.251, 5.934, 0.201, 0xfdebc0);
            return false;
        case 'village_grain_mill':
            court(k, 0.361, sand);
            box(3.315, 0.339, -2.749, 0.155, 'straw', cedar);
            box(-3.301, 0.342, 1.872, 0.18, 'straw', copper);
            return false;
        case 'village_hand_crank_pump':
            k.box(1.819, 2.241, -0.808, 0.438, 0.383, 1.121, steel);
            k.strut(1.819, 2.274, -0.421, 1.819, 0.378, -0.453, 0.219, copper);
            k.box(1.817, 0.482, -0.471, 0.528, 0.461, 0.518, slate);
            court(k, 0.326, 0xa9a789);
            k.box(1.116, 0.534, -1.742, 2.638, 0.477, 1.078, 0x8b6a49);
            k.box(1.116, 0.786, -1.742, 2.386, 0.071, 0.83, 0x35859c);
            pots(-2.172, 0.309, -1.603, 0.685, tealGlaze);
            return false;
        case 'village_hill_terrace_houses':
            court(k, 0.298);
            for (const s of sides) {
                tree(s * 5.496, 0.263, -4.807, 0.178, s < 0 ? 'orchard' : 'cypress');
                k.rails(1.943 * s, 0.276, -5.992, 4.134 * s, -5.992, 0.792, 4, umber);
            }
            flowers(0.698, 0.264, -4.726, 0.209);
            lamp(-2.748, 0.262, -4.513, 0.132);
            return false;
        case 'village_houses':
            k.carve(tradeStall('flowers', grape), 6.992, 0.224, -4.92, 0.224);
            tree(-9.325, 0.217, 2.536, 0.191, 'maple');
            box(-2.198, 0.229, -4.921, 0.226, 'parcels', copper);
            flowers(1.997, 0.23, -4.476, 0.222, honey);
            return false;
        case 'village_merry_go_round':
            court(k, 0.346);
            for (const s of sides) lamp(3.722 * s, 0.314, -2.675, 0.111);
            k.joint('carousel_drive');
            for (let i = 0; i < 16; i++) {
                const a = (i * Math.PI) / 8;
                k.box(Math.sin(a) * 2.274, 3.405, Math.cos(a) * 2.274, 0.277, 0.182, 0.261, i % 2 ? honey : cream);
            }
            return false;
        case 'village_old_stone_drawbridge':
            for (const s of sides) lamp(s * 6.241, 0.288, -2.996, 0.094);
            k.rails(-4.379, 0.278, 3.627, 4.431, 3.627, 0.819, 8, steel);
            return false;
        case 'village_pottery_drying_carousel':
            court(k, 0.243);
            pots(3.272, 0.215, 2.499, 0.937, tealGlaze);
            pots(2.689, 0.218, -2.126, 0.686, grape);
            return false;
        case 'village_timber_covered_bridge':
            for (const s of sides) {
                k.box(0, 4.169, s * 1.944, 12.527, 0.243, 0.637, umber);
                bunting(k, -5.395, 5.395, 4.074, 2.136 * s, 0.573, 13, [rose, apricot, honey, tealGlaze]);
            }
            return false;
        case 'watermill':
            tree(-5.723, 0.171, 3.931, 0.205, 'maple');
            k.rails(-5.162, 0.189, -4.642, 0.921, -4.642, 0.849, 6, cedar);
            flowers(-2.903, 0.17, -5.171, 0.226, apricot);
            lamp(2.221, 0.157, -4.68, 0.119);
            chimney(k, -3.222, 7.573, 1.746, 0.628, 1.162, umber);
            return false;
    }
    return false;
}
const tealGlaze = 0x278d8a;
