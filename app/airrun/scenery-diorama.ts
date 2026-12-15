import {
    type Joinery,
    blue,
    carbon,
    cedar,
    copper,
    cream,
    honey,
    lamp,
    nickel,
    scarlet,
    sides,
    steel,
    tile,
} from './scenery-joinery';
import { bollard, dockGoods, marker, planter, seabird, storeSign, streetLamp } from './voxel-crafts';
import { compressor, platformSeat, popMachine, rollingCase, surveyArray, ticketBooth } from './voxel-fixtures';
import {
    bracket,
    celadon,
    cinnabar,
    gilt,
    giwa,
    lacquer,
    lantern,
    lotusMedallion,
    malachite,
    stone,
    stoneLamp,
} from './voxel-palace';
import { pack, skiRack, snow, stoat } from './voxel-alpine';
import { chevrons, glacier, navy, orange } from './voxel-racing';
import { shingleRow, stationBell } from './voxel-postal';

const pine = 0x1b5149,
    rope = 0xc29459,
    chalk = 0xf5d9ae;

function mill(k: Joinery) {
    // A continuous dark drum hides the four original square cross pieces.
    // The axle stays fixed, the paddles, iron hoops and spokes turn together.
    const x = 3.304,
        y = 1.877;
    for (const s of sides) {
        const z = s < 0 ? 0.536 : 1.351;
        k.box(x, y, z, 0.263, 0.263, 0.891, copper);
        k.band(x, y, z, 1.494, 0.489, 0x754127, false, 16);
        k.band(x, y, z, 0.975, 0.682, 0x4b3128, false, 12);
        k.box(x, y, z, 1.424, 1.434, 0.176, 0x392622);
        k.motion('wheel', x, y, 0.937, () => {
            const face = z + 0.292 * s;
            for (let i = 0; i < 12; i++) {
                const a = (i * Math.PI) / 6,
                    u = Math.cos(a),
                    v = Math.sin(a);
                k.strut(x, y, face, x + u * 1.541, y + v * 1.541, face, 0.131, i % 3 ? rope : chalk, 0.168);
                k.strut(x + u * 1.587, y + v * 1.587, face, x + u * 1.587, y + v * 1.587, face - s * 0.711, 0.264, cedar, 0.305);
                k.box(x + u * 1.452, y + v * 1.452, face + s * 0.092, 0.152, 0.152, 0.099, nickel);
            }
            k.band(x, y, face, 1.379, 0.146, tile, false, 16);
            k.box(x, y, face, 0.543, 0.539, 0.267, copper);
            k.box(x, y, face + s * 0.132, 0.259, 0.263, 0.166, steel);
        });
    }
    for (const s of sides) {
        for (let j = 0; j < 7; j++) {
            const roof = shingleRow(16, [0x863927, 0xca6641, 0xea9357, 0xb24a2c], j);
            k.carve(roof, -1.1, 3.56 + j * 0.26, 0.3 + (2.718 - j * 0.344) * s, 0.113, s < 0 ? 0 : Math.PI);
            if (j === 0 || j === 6) k.box(-1.1, 3.546 + j * 0.26, 0.3 + (2.757 - j * 0.339) * s, 7.222, 0.121, 0.134, 0x693227);
        }
        k.box(-3.146, 2.587, 0.263 + 2.301 * s, 0.142, 1.967, 0.197, cedar);
        for (const t of sides) k.box(-1.092 + 3.238 * t, 1.327, 0.293 + 2.366 * s, 0.372, 0.469, 0.334, 0x968578);
    }
    k.box(-2.959, 5.466, 0.791, 0.839, 0.796, 0.836, 0x944836);
    k.box(-2.956, 5.857, 0.791, 1.003, 0.147, 0.993, cedar);
    k.box(-2.958, 5.962, 0.79, 0.639, 0.173, 0.616, carbon);
    // The flume is outside the timber house.
    k.box(-1.116, 3.427, -2.212, 6.739, 0.211, 0.287, cedar);
    k.box(-1.073, 3.467, -2.378, 6.761, 0.073, 0.139, cream);
    for (const side of sides) {
        k.box(-1.102 + 2.752 * side, 2.234, -2.053, 0.183, 2.631, 0.286, 0x5c3d2d);
        k.box(-1.132, 3.591, side * 2.61 + 0.3, 7.172, 0.219, 0.344, 0x6a382a);
    }
    k.box(-2.953, 4.621, 0.793, 0.578, 1.743, 0.636, 0xa35636);
    k.box(-2.953, 5.483, 0.794, 0.75, 0.233, 0.821, 0x78472c);
    k.carve(storeSign('mill', pine), 0.986, 2.133, -2.103, 0.109);
    k.carve(planter(cedar, scarlet), -2.654, 1.266, -2.193, 0.122);
    k.box(-0.354, 0.556, -2.25, 1.627, 1.079, 0.644, 0x776359);
    for (let i = 0; i < 3; i++) k.box(-0.359, 0.731 - 0.257 * i, -2.681 - i * 0.338, 1.626, 1.322 - 0.452 * i, 0.411, 0x9a8874);
    k.box(3.372, 0.263, -2.384, 3.267, 0.136, 4.357, 0x35969d);
    for (let i = 0; i < 9; i++) {
        const u = (i % 3) * 0.877;
        k.motion('glint', i * 1.871, 3.11, 1.31, () => k.box(2.436 + u, 0.357, -0.841 - i * 0.407, 0.244, 0.078, 0.74, 0x8edbda));
    }
}

function canopy(k: Joinery) {
    for (const s of sides) {
        k.box(3.114 * s, 4.188, 0.031, 0.327, 0.296, 14.241, navy);
        k.box(3.146 * s, 4.081, 0.024, 0.359, 0.074, 14.259, glacier);
        k.box(3.495 * s, 0.561, 0.011, 0.134, 0.084, 13.858, honey);
        for (const z of [-5.55, 0, 5.55]) {
            k.box(2.146 * s, 0.87, z, 0.94, 0.801, 0.939, steel);
            k.box(2.143 * s, 1.35, z, 0.892, 0.178, 0.893, orange);
            k.strut(2.144 * s, 3.448, z, 3.157 * s, 4.329, z, 0.184, navy);
            k.box(1.052 * s, 4.271, z * 1.041, 0.067, 1.066, 0.068, steel);
        }
    }
    for (const z of [-5.807, 0.012, 5.792]) {
        k.box(0, 3.883, z, 2.793, 0.609, 0.273, navy);
        k.carve(chevrons, 0.007, 3.647, z - 0.178, 0.071);
        k.motion('pulse', z, 0.923, 0.777, () => k.box(0, 4.267, z, 2.657, 0.121, 0.209, lamp));
    }
    for (const z of [-4, -1.4, 1.2, 4]) {
        k.box(2.833, 0.911, z, 0.697, 0.208, 1.194, cedar);
        k.box(2.841, 0.724, z, 0.343, 0.53, 0.873, tile);
        k.box(2.511, 1.223, z, 0.124, 0.647, 1.272, cedar);
    }
    k.carve(ticketBooth, -2.116, 0.467, 2.683, 0.144, 0.5 * Math.PI);
    k.carve(popMachine, -2.217, 0.479, -1.776, 0.139);
    k.carve(rollingCase, 1.838, 0.462, -3.214, 0.127);
}

function gate(k: Joinery) {
    for (const s of sides) {
        k.box(4.217 * s, 1.972, -0.428, 4.238, 0.122, 0.169, cedar);
        k.box(4.228 * s, 2.267, -0.017, 4.403, 0.153, 1.492, malachite);
        k.box(1.851 * s, 1.343, 0, 0.886, 2.134, 1.803, lacquer);
        k.box(1.848 * s, 0.431, 0.012, 1.036, 0.598, 1.871, 0x857468);
        k.box(1.85 * s, 3.148, 0, 0.912, 0.382, 2.117, malachite);
        k.box(1.847 * s, 3.391, 0.009, 1.111, 0.153, 2.162, gilt);
        k.carve(bracket, 1.829 * s, 3.192, -1.044, 0.096);
        k.carve(lantern, s * 2.926, 0.021, -0.948, 0.109, s > 0 ? Math.PI : 0);
        k.box(2.941 * s, 0.106, -0.811, 0.672, 0.247, 0.957, stone);
        k.box(0, 3.872, s * 1.024, 5.243, 0.398, 0.381, malachite);
        k.box(0, 3.958, s * 1.113, 5.217, 0.089, 0.337, celadon);
        k.box(0, 3.781, s * 1.165, 5.261, 0.108, 0.212, cinnabar);
        for (let i = -5; i <= 5; i++) k.box(0.427 * i, 4.193, s * 2.209, 0.183, 0.202, 0.331, giwa);
    }
    for (const s of sides) {
        for (let j = 0; j < 7; j++)
            k.carve(
                shingleRow(14, [0x172735, 0x485764, 0x596976, giwa], j),
                0,
                4.051 + j * 0.22,
                (2.222 - 0.282 * j) * s,
                (5.657 - 0.171 * j) / 56,
                s < 0 ? 0 : Math.PI
            );
        k.carve(lotusMedallion, 1.812 * s, 2.629, -1.058, 0.091);
        k.box(0, 3.54, s * 1.054, 3.834, 0.264, 0.224, lacquer);
        k.box(0, 3.509, s * 1.162, 3.372, 0.079, 0.172, gilt);
    }
    k.box(0, 5.363, 0.012, 4.821, 0.243, 0.469, giwa);
    k.motion('pulse', 0.092, 0.903, 0.524, () => k.carve(lotusMedallion, 0.011, 3.509, -1.314, 0.091));
}

function river(k: Joinery) {
    for (const s of sides) {
        for (let i = 0; i < 7; i++) {
            const y = (i + 1) * 0.36;
            k.box(s * 3.332, y + 0.017, -3.463 + i, 2.659, 0.068, 0.143, 0x806c5b);
            k.box(4.958 * s, y + 0.103, -3 + i, 0.437, 0.243, 1.101, giwa);
            k.box(4.012 * s, y + 0.025, -3.095 + i, 1.561, 0.076, 0.547, cedar);
            if (i % 2 === 0)
                k.motion('pulse', i * 0.623, 1.217, 0.667, () => k.box(4.956 * s, y + 0.216, -3 + i, 0.461, 0.177, 0.366, lamp));
        }
        k.carve(stoneLamp, s * 4.697, 2.568, 2.984, 0.119);
        k.carve(planter(cedar, s > 0 ? scarlet : honey), s * 2.029, 2.483, 2.908, 0.132);
    }
    k.carve(seabird(), 0.544, 1.416, 0.047, 0.163);
    k.carve(seabird(), -0.986, 1.076, -1.124, 0.109, Math.PI * 0.576);
    k.carve(platformSeat, 0.012, 2.474, 2.834, 0.14);
}

function observatory(k: Joinery) {
    for (const s of sides) {
        k.box(2.141 * s, 2.074, -2.193, 3.054, 0.216, 0.517, navy);
        k.box(2.157 * s, 2.096, -2.496, 3.114, 0.089, 0.112, orange);
        for (const t of sides) k.box(2.673 * s, 0.284, 1.737 * t, 1.267, 0.481, 1.244, blue);
        k.box(1.986 * s, 3.711, 0.147, 3.316, 0.149, 4.203, pack);
    }
    for (const s of sides) {
        k.box(0, 3.679, 0.141 + 1.956 * s, 6.939, 0.217, 0.269, snow);
        k.rails(3.123 * s, 3.693, -1.598, 3.123 * s, 1.649, 0.521, 6, orange);
        k.box(2.569 * s, 1.588, -2.021, 2.1, 0.321, 0.288, 0x254877);
        k.box(2.561 * s, 1.626, -2.17, 1.671, 0.081, 0.133, lamp);
    }
    k.box(0, 2.077, -2.116, 1.124, 1.422, 0.379, navy);
    k.box(0, 2.241, -2.32, 0.763, 0.574, 0.117, glacier);
    k.box(0.011, 1.502, -2.445, 1.813, 0.119, 0.952, steel);
    k.carve(compressor, 1.763, 3.728, 0.737, 0.142);
    k.carve(skiRack, -2.039, 0.011, -2.318, 0.141);
    k.box(-2.052, 0.088, -2.017, 2.072, 0.197, 1.131, steel);
    k.motion('turntable', -0.602, 0.892, 0.802, () => k.carve(surveyArray, -0.599, 4.669, 0.894, 0.151));
    k.carve(stoat, 2.843, 3.684, -1.172, 0.104);
}

function trestle(k: Joinery) {
    for (const x of [-8.4, -4.9, 0, 4.9, 8.4]) {
        for (const s of sides) {
            k.box(x, 1.038, 1.311 * s, 1.28, 0.442, 1.079, 0x766059);
            for (const y of [2.436, 5.073, 6.938]) {
                k.box(x, y, 1.713 * s, 0.812, 0.612, 0.137, steel);
                k.box(x, y, 1.814 * s, 0.261, 0.264, 0.124, 0x473832);
            }
        }
    }
    for (const s of sides) {
        k.box(0, 8.045, s * 1.823, 18.074, 0.431, 0.182, 0x733826);
        k.box(0, 7.841, s * 1.852, 18.124, 0.117, 0.213, honey);
        k.rails(-8.719, 8.318, s * 1.624, 8.725, s * 1.631, 0.942, 15, steel);
        k.motion('pulse', s * 1.331, 3.611, 1.468, () => k.carve(marker(scarlet), s * 8.573, 8.279, -1.529, 0.125));
        for (const u of [-6.628, -2.456, 2.456, 6.628]) k.box(u, 5.091, s * 1.608, 0.523, 0.516, 0.201, steel);
    }
}

export function diorama(k: Joinery) {
    switch (k.meta.id) {
        case 'diorama_breakwater':
            for (const s of sides) {
                k.box(0.934, 1.532, 2.239 * s, 9.108, 0.165, 0.172, 0x62737a);
                for (let j = 0; j < 4; j++) k.box(5.451, 0.274 + j * 0.492, 0, 0.187, 0.213, 4.477, j % 2 ? 0x809093 : 0xb9baaf);
            }
            k.box(5.52, 1.03, -0.874, 0.138, 2.011, 0.831, cedar);
            for (let i = 0; i < 7; i++) k.box(5.641, 0.164 + i * 0.287, -0.869, 0.152, 0.097, 0.846, nickel);
            k.box(4.108, 2.39, 0.149, 1.378, 0.731, 1.381, tile);
            k.drum(4.111, 4.545, 0.145, 0.491, 0.199, navy, 0.331, 8);
            k.rails(-3.544, 2.012, 1.991, 5.279, 2.015, 0.824, 9, steel);
            for (const x of [-3, -1, 1, 3]) k.carve(bollard(honey), x, 2.017, -1.793, 0.107);
            for (const s of sides) {
                k.box(4.113, 3.953, 0.117 + s * 0.556, 1.482, 0.141, 0.259, tile);
                k.box(4.11, 2.417, 0.16 + s * 0.453, 1.111, 0.273, 0.221, scarlet);
            }
            k.motion('pulse', 0, 2.376, 1.711, () => k.box(4.099, 4.469, 0.145, 0.771, 0.304, 0.773, lamp));
            k.carve(dockGoods('trap'), -2.088, 2.007, 0.577, 0.169);
            k.carve(dockGoods('corks'), -0.144, 2.01, 0.137, 0.127);
            k.carve(seabird(), 1.404, 2.011, 0.131, 0.127);
            k.carve(streetLamp('harbor'), 3.96, 2.019, 1.521, 0.107);
            break;
        case 'diorama_fishmarket':
            for (const s of sides) {
                for (let j = 0; j < 6; j++)
                    k.carve(
                        shingleRow(18, [0x18414b, 0x348782, 0x5aaaa0, 0x215852], j),
                        -0.35,
                        4.196 + j * 0.27,
                        (3.031 - j * 0.45) * s,
                        (10.444 - 0.15 * j) / 72,
                        s < 0 ? 0 : Math.PI
                    );
                k.box(-0.35, 3.958, 2.91 * s, 10.295, 0.412, 0.394, 0x743b2a);
                for (let j = 0; j < 16; j++) {
                    const dx = -5.121 + 0.631 * j;
                    k.box(dx, 3.693, 2.982 * s, 0.623, 0.49, 0.155, j % 2 ? cream : 0x2d6674);
                }
            }
            for (const x of [-4.5, 0, 4.5])
                for (const s of sides) {
                    k.box(x, 1.109, s * 2.702, 0.857, 0.193, 0.854, tile);
                    k.box(x, 0.911, s * 2.703, 0.863, 0.107, 0.859, rope);
                }
            k.carve(storeSign('port', navy), -0.372, 3.157, -3.081, 0.128);
            for (const x of [-3.164, -0.412, 2.433, 4.236]) {
                k.box(x, 1.682, -1.149, 1.559, 0.323, 0.939, cedar);
                k.box(x, 2.104, -1.594, 1.579, 0.256, 0.131, 0x9c643d);
            }
            for (const z of [-2.149, 2.168]) {
                k.box(-0.335, 4.003, z, 10.275, 0.23, 0.443, pine);
                for (const x of [-4.55, -0.585, 3.873]) k.box(x, 3.91, z, 0.997, 0.447, 0.494, 0xb76839);
            }
            k.carve(dockGoods('cod'), -3.119, 2.113, -1.162, 0.105);
            k.carve(dockGoods('corks'), -0.367, 2.137, -1.169, 0.105);
            k.carve(dockGoods('ice'), 2.363, 2.132, -1.141, 0.101);
            k.carve(dockGoods('trap'), 4.146, 1.517, -2.374, 0.121);
            k.carve(storeSign('wave', navy), -1.911, 3.007, -2.171, 0.117);
            k.motion('pendulum', 1.883, 3.922, 0.185, () => k.carve(stationBell, 1.884, 3.042, -2.161, 0.091));
            break;
        case 'diorama_mill':
            mill(k);
            break;
        case 'diorama_canopy':
            canopy(k);
            break;
        case 'diorama_hanok':
            gate(k);
            break;
        case 'diorama_river_steps':
            river(k);
            break;
        case 'diorama_observatory':
            observatory(k);
            break;
        case 'diorama_trestle':
            trestle(k);
            break;
        default:
            return false;
    }
    return true;
}
