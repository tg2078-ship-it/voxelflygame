import { type Joinery, cedar, copper, cream, glass, honey, lamp, nickel, scarlet, sides, steel, tile } from './scenery-joinery';
import { dockGoods, marker, planter, seabird, shard, storeSign, windPine } from './voxel-crafts';
import { compressor, parcelBox, platformSeat, surveyArray } from './voxel-fixtures';
import { glacier, iris, mint, navy, orange } from './voxel-racing';
import { ice, pack, skiRack, sled, snow, stoat } from './voxel-alpine';
import { barley, clover, fruitCrate, rooster, sunflowerRow } from './voxel-harvest';
import {
    bracket,
    celadon,
    cinnabar,
    gilt,
    giwa,
    haetae,
    indigo,
    lacquer,
    lotusMedallion,
    malachite,
    stone,
    stoneLamp,
} from './voxel-palace';
import { fox, nest } from './voxel-woodland';
import { camel, mosaic, urns } from './voxel-canyon';
import { hoistMotor, switchbox } from './voxel-industry';
import { mailTray, postBike, postage, shingleRow, sunDisc } from './voxel-postal';

const pine = 0x145349,
    dark = 0x482822,
    tan = 0xe2b477,
    moss = 0x548657;

// A landfall beacon with two galleries. The lens assembly revolves on its
// spindle without a full-screen flare or a beam across the flying lane.
function lighthouse(k: Joinery) {
    for (let i = 0; i < 6; i++) {
        const w = 6 - 0.47 * i,
            h = 1.5 + i * 3;
        k.box(0, h + 0.123, 0, w + 0.219, 0.24, w + 0.213, i % 2 ? 0xad322c : 0xd8c7ad);
        for (const s of sides) {
            k.box(0, h + 1.426, s * (w * 0.5 + 0.092), 1.078, 1.623, 0.271, navy);
            k.box(0, h + 1.422, s * (w * 0.5 + 0.231), 0.702, 1.167, 0.108, i % 2 ? glass : lamp);
            k.box(0, h + 1.501, s * (w * 0.5 + 0.299), 0.115, 1.251, 0.105, cream);
            k.box(s * (w * 0.5 + 0.06), h + 1.472, 0, 0.26, 1.563, 1.027, navy);
            k.box(s * (w * 0.5 + 0.19), h + 1.471, 0, 0.09, 1.096, 0.638, i === 2 ? lamp : glass);
        }
    }
    for (const s of sides) {
        k.strut(1.909 * s, 17.262, 0, 2.816 * s, 19.703, 0, 0.457, tile);
        k.strut(0, 17.247, 1.913 * s, 0, 19.697, 2.787 * s, 0.448, tile);
        k.rails(-2.823, 19.86, 2.82 * s, 2.824, 2.82 * s, 1.047, 8, steel);
        k.rails(2.823 * s, 19.86, -2.822, 2.823 * s, 2.826, 1.043, 8, steel);
    }
    // The carriage clears both the square lantern and its four corner posts.
    k.drum(0, 20.235, 0, 2.798, 0.127, copper, 1, 24);
    k.drum(0, 22.079, 0, 2.783, 0.147, navy, 1, 24);
    k.motion('turntable', 0, 0, 1.884, () => {
        for (const s of sides) {
            k.box(s * 2.717, 21.214, 0, 0.167, 1.803, 1.416, copper);
            k.box(s * 2.809, 21.221, 0, 0.149, 1.238, 1.171, cream);
            for (let i = -2; i <= 2; i++) k.box(s * 2.898, 21.214 + i * 0.203, 0, 0.139, 0.152, 1.297 - Math.abs(i) * 0.156, lamp);
        }
    });
    k.motion('pulse', 0, 3.768, 2.284, () => k.box(0, 21.188, 0.014, 3.724, 1.619, 3.729, 0xffae41));
    k.box(0, 2.863, -3.137, 1.963, 2.991, 0.529, 0x733728);
    k.box(0, 2.71, -3.441, 1.402, 2.58, 0.214, navy);
    k.carve(storeSign('wave', iris), 0, 3.503, -3.648, 0.165);
    k.box(0.011, 1.017, -4.112, 2.79, 0.937, 1.211, steel);
    k.carve(dockGoods('trap'), 2.964, 1.424, -3.482, 0.181);
    k.carve(seabird(), -2.617, 19.827, 1.709, 0.167);
}

// This tower keeps a thirteen-hour dial: the short hand crosses exactly
// one tick per revolution of the minute hand.
function clock(k: Joinery) {
    for (const s of sides) {
        k.box(0, 12.614, 3.232 * s, 3.946, 3.952, 0.549, dark);
        k.box(0, 12.611, 3.546 * s, 3.714, 3.723, 0.184, cream);
        k.band(0.013, 12.617, 3.679 * s, 1.779, 0.169, copper, false, 20);
        for (let j = 0; j < 13; j++) {
            const a = (j * Math.PI * 2) / 13;
            k.box(1.446 * Math.sin(a), 12.61 + 1.446 * Math.cos(a), 3.654 * s, 0.221, 0.219, 0.17, j === 0 ? scarlet : dark);
        }
        k.motion('wheel', 0, 12.61, -s * 0.628, () => k.strut(0, 12.61, s * 3.796, 0.459, 13.832, s * 3.796, 0.143, tile));
        k.motion('wheel', 0, 12.61, (-s * 0.628) / 13, () => k.strut(0, 12.61, s * 3.852, -0.938, 12.801, s * 3.852, 0.193, scarlet));
        k.box(0, 12.611, s * 3.931, 0.293, 0.291, 0.16, honey);
        for (let j = 0; j < 3; j++) {
            k.box(0, 3.137 + 2.582 * j, s * 3.044, 1.435, 1.958, 0.216, cedar);
            k.box(0, 3.142 + 2.582 * j, s * 3.176, 1.023, 1.579, 0.171, j === 1 ? lamp : glass);
            k.box(0, 3.141 + 2.582 * j, s * 3.271, 0.104, 1.653, 0.081, dark);
        }
        k.rails(3.67 * s, 10.68, -3.638, 3.67 * s, 3.638, 1.055, 8, cedar);
        for (const t of sides) {
            k.box(2.813 * s, 5.772, 2.802 * t, 0.715, 9.174, 0.706, cedar);
            k.box(2.846 * s, 2.272, 2.799 * t, 0.941, 2.268, 0.899, 0x82634c);
            k.strut(2.747 * s, 8.439, 2.74 * t, 3.629 * s, 10.42, 3.616 * t, 0.326, dark);
        }
    }
    for (let j = 0; j < 6; j++) {
        const w = 8 - j;
        k.box(0, 14.557 + j, 0.016, w + 0.309, 0.231, w + 0.311, pine);
        k.box(0, 14.421 + j, 0.022, w + 0.381, 0.094, w + 0.378, 0x478472);
    }
    k.box(0, 23.592, 0, 1.211, 0.342, 1.211, copper);
    k.carve(marker(honey), 0.01, 23.646, 0, 0.171);
    k.carve(platformSeat, 2.355, 1.118, -3.471, 0.174);
}

function terraces(k: Joinery) {
    for (let i = 0; i < 7; i++) {
        const sign = i % 2 ? -1 : 1,
            x = sign * 1.3,
            h = 2 + 4 * i;
        // A projecting garden alternates between the east and west sides.
        const u = x + 4.796 * sign;
        k.box(u, h + 2.235, 0.012, 1.437, 0.377, 8.824, 0x46534b);
        k.box(u, h + 2.457, 0, 1.268, 0.209, 8.617, moss);
        k.box(u + sign * 0.591, h + 2.334, 0.022, 0.218, 0.129, 8.721, mint);
        for (const t of [-1, 0, 1]) {
            const z = 2.863 * t;
            const pitch = 0.101 + ((i + t + 3) % 3) * 0.016;
            if (i === 6 || (i === 3 && t === 0)) k.carve(windPine(i === 6 ? 'cypress' : 'blossom'), u, h + 2.476, z, pitch);
            else {
                k.box(u, h + 2.756, z, 0.943, 0.594, 1.785, t === 0 ? clover : 0x397453);
                k.box(u, h + 3.036, z - 0.152, 0.831, 0.366, 1.301, t === 0 ? 0x8ab74c : 0x75a654);
            }
        }
        for (const s of sides) {
            k.box(x, h + 0.047, s * 4.05, 8.864, 2.838, 0.176, navy);
            k.panes(x, h + 0.001, s * 4.114, 8.415, 2.394, 6, steel, glass);
            k.motion('pulse', i * 0.58, 0.479, 0.804, () =>
                k.box(x, h + 1.507, s * 4.609, 10.973, 0.165, 0.178, i % 2 ? mint : glacier)
            );
            k.box(x, h + 1.57, s * 4.443, 11.188, 0.311, 0.407, tile);
        }
    }
    k.carve(surveyArray, -0.762, 29.948, -0.993, 0.245);
}

function relay(k: Joinery) {
    for (const s of sides) {
        for (let j = 0; j < 3; j++) k.box(s * 3.486, 3.047 + 2.371 * j, 0.008, 2.638, 0.504, 5.361, navy);
        k.box(s * 3.478, 5.996, -2.529, 1.077, 7.999, 0.385, iris);
        k.box(s * 3.478, 6.566, -2.739, 0.312, 5.43, 0.164, ice);
        k.box(0, 13.169, 3.936 * s, 13.948, 0.503, 0.229, pack);
        k.panes(0, 11.698, 3.623 * s, 11.969, 1.693, 9, navy, glass);
        k.rails(6.576 * s, 13.412, -3.712, 6.576 * s, 3.707, 1.004, 6, steel);
        k.box(s * 4.462, 1.936, 0.024, 3.53, 0.183, 6.911, snow);
    }
    k.drum(0, 13.319, 0, 3.971, 0.87, steel, 0.968, 16);
    k.drum(0, 14.131, 0, 3.925, 0.421, orange, 0.93, 16);
    // Track sits on the narrow lower step, inside the flagmast's radius.
    k.drum(0, 15.069, 0, 4.541, 0.213, navy, 1, 24);
    k.drum(0, 16.238, 0, 4.513, 0.206, steel, 1, 24);
    k.motion('turntable', 0, 0, 0.615, () => {
        for (const s of sides) {
            k.box(0, 15.755, 4.393 * s, 1.266, 1.022, 0.191, iris);
            k.box(0, 15.756, 4.552 * s, 1.062, 0.569, 0.212, glacier);
            for (let i = 1; i < 6; i++) {
                const a = i * 0.221;
                k.box(
                    Math.sin(a) * s * 4.398,
                    15.762,
                    Math.cos(a) * s * 4.398,
                    0.858,
                    0.715 - i * 0.091,
                    0.211,
                    i < 3 ? mint : iris,
                    a
                );
            }
        }
    });
    k.motion('pulse', 0.4, 3.678, 1.704, () => k.box(0.012, 22.475, 0.031, 0.76, 0.791, 0.711, scarlet));
    k.carve(sled, 4.034, 1.997, -1.018, 0.175);
    k.carve(skiRack, -5.163, 1.981, -1.792, 0.176);
    k.carve(compressor, 5.291, 13.443, 1.044, 0.192);
}

function obelisk(k: Joinery) {
    for (let i = 0; i < 7; i++) {
        const w = 19 - i * 2,
            d = 16 - 1.65 * i,
            h = 1.278 + 1.3 * i;
        k.box(0, h, 0.01, w + 0.125, 0.24, d + 0.157, i % 2 ? 0x993c29 : 0xe8974e);
        k.box(0, h - 0.161, 0.012, w + 0.079, 0.114, d + 0.141, i % 2 ? 0xffce76 : 0x804127);
        for (const s of sides) {
            for (const t of sides) k.box((w * 0.5 - 0.619) * s, h - 0.751, (d * 0.5 - 0.726) * t, 1.486, 1.376, 1.607, 0xb55436);
            k.box(s * 1.583, h - 0.537, -d * 0.5 + 0.181, 0.291, 1.369, 1.811, tan);
            k.box(s * 1.593, h + 0.151, -d * 0.5 - 0.379, 0.38, 0.239, 0.791, cream);
        }
        for (const j of [0, 1]) {
            k.box(0, h - 0.764 + j * 0.649, -d * 0.5 - 0.321 + 0.417 * j, 2.839, 0.561, 0.935, 0xcb7851);
            k.box(0, h - 0.481 + j * 0.65, -d * 0.5 - 0.32 + 0.417 * j, 2.876, 0.161, 0.954, 0xf2aa62);
        }
    }
    k.box(0, 19.637, 0.019, 2.794, 0.167, 2.732, 0xffab38);
    for (const s of sides) {
        k.carve(mosaic, 0, 9.801, s * 1.842, 0.234);
        for (let i = 0; i < 4; i++) {
            k.box(0.018, 13.116 + i * 1.739, s * (1.713 - 0.189 * i), 0.571, 1.667, 0.226, 0x663127);
            k.box(0.018, 13.125 + i * 1.739, s * (1.813 - 0.189 * i), 0.182, 1.138, 0.151, honey);
        }
        k.motion('wheel', 0, 21.525, s * 0.329, () => k.carve(sunDisc, 0, 21.526, 1.107 * s, 0.182));
    }
    k.box(0, 21.617, 0, 1.42, 1.678, 2.12, 0xae5c2c);
    k.carve(urns, 4.017, 2.614, -5.647, 0.177);
    k.carve(camel, -5.988, 1.306, -6.812, 0.183);
}

function lookout(k: Joinery) {
    for (const s of sides) {
        for (let j = 0; j < 4; j++) {
            const h = 0.414 + 4 * j;
            k.box(0.015, h, 3.291 * s, 6.976, 0.217, 0.59, dark);
            k.box(0.015, h + 0.173, 3.324 * s, 7.047, 0.162, 0.63, tan);
            k.strut(3.015 * s, h + 0.034, -3.082, 3.014 * s, h + 3.883, 3.083, 0.23, cedar);
            k.strut(3.026 * s, h + 0.036, 3.081, 3.014 * s, h + 3.881, -3.064, 0.213, cedar);
            for (const t of sides) k.box(3.04 * s, h + 0.231, 3.056 * t, 0.922, 0.46, 0.925, steel);
        }
        k.panes(0, 18.315, 4.004 * s, 7.808, 1.402, 6, cedar, glass);
        k.rails(-4.718, 16.21, s * 4.702, 4.727, s * 4.702, 1.201, 8, cedar);
        k.rails(s * 4.711, 16.228, -4.755, s * 4.716, 4.738, 1.198, 8, cedar);
        k.box(0, 19.792, s * 4.859, 10.166, 0.243, 0.443, 0x245945);
        k.box(0, 19.658, s * 4.888, 10.171, 0.143, 0.393, cream);
        k.box(s * 3.281, 20.386, -0.721, 1.638, 0.37, 4.265, pine);
    }
    k.box(0, 20.54, 0, 8.99, 0.522, 8.753, pine);
    k.box(0, 20.932, 0, 7.719, 0.521, 7.359, 0x277362);
    k.box(0, 21.278, 0, 6.14, 0.293, 5.922, moss);
    k.carve(nest, 1.918, 21.313, -1.351, 0.21);
    k.carve(fox, -1.847, 0.374, -1.742, 0.223);
    k.carve(windPine('fir'), 4.155, 0.078, 2.151, 0.341);
    k.box(3.863, 0.159, 2.152, 2.317, 0.417, 2.999, 0x714929);
    k.motion('turntable', -1.417, -0.508, 1.571, () => k.carve(surveyArray, -1.418, 21.359, -0.514, 0.195));
}

function grain(k: Joinery) {
    for (const x of [-5, 0, 5]) {
        k.box(x, 1.067, 0.014, 4.773, 1.846, 6.217, 0x8b4724);
        for (const h of [2.25, 8.535, 11.435]) {
            k.box(x, h, 0.011, 4.792, 0.341, 6.514, 0x7e3725);
            k.box(x, h + 0.146, 0.018, 4.852, 0.114, 6.532, tan);
        }
        for (const s of sides) {
            k.box(x + s * 1.765, 6.131, -3.189, 0.221, 10.965, 0.247, 0xc89047);
        }
        k.box(x, 3.73, -3.16, 2.854, 3.793, 0.442, dark);
        k.box(x, 3.671, -3.331, 2.397, 3.431, 0.317, cedar);
        for (const s of sides) k.strut(x - s * 0.981, 2.12, -3.561, x + s * 0.983, 5.093, -3.56, 0.199, tan);
        k.carve(storeSign('seed', clover), x, 6.173, -3.391, 0.264);
        k.box(x, 7.075, -3.144, 2.519, 2.322, 0.352, 0xaf5d33);
        k.box(x, 13.646, 0, 3.815, 0.427, 4.663, scarlet);
        k.box(x, 13.953, 0.01, 2.118, 0.37, 3.219, 0xb32e27);
    }
    for (const s of sides) {
        k.strut(5.163 * s, 13.362, 0.066, 1.853 * s, 17.917, 1.733, 0.554, steel);
        k.strut(5.117 * s, 13.596, 0.109, 1.835 * s, 18.125, 1.72, 0.178, nickel);
    }
    k.panes(0, 16.678, 0.867, 4.367, 1.462, 4, cedar, glass);
    k.box(0.014, 19.245, 1.014, 1.762, 1.328, 0.41, cedar);
    k.motion('wheel', 0.004, 19.265, 3.151, () => {
        for (let i = 0; i < 6; i++) {
            const a = (i * Math.PI) / 3;
            k.strut(0, 19.262, 0.779, 0.609 * Math.cos(a), 19.264 + 0.609 * Math.sin(a), 0.777, 0.183, cream);
        }
        k.box(0.003, 19.26, 0.7, 0.291, 0.273, 0.196, barley);
    });
    k.carve(fruitCrate, 2.326, 12.624, -2.51, 0.137);
    k.carve(rooster, 1.823, 20.212, 3.433, 0.174);
    k.carve(sunflowerRow, -3.264, 0.051, -3.173, 0.146);
}

function pagoda(k: Joinery) {
    for (let level = 0; level < 3; level++) {
        const w = 9 - 2 * level,
            y = 2 + 5 * level;
        for (const s of sides) {
            k.box(0.013, y + 2.614, s * (w * 0.5 + 1.445), w + 3.167, 0.428, 0.391, malachite);
            k.box(0.019, y + 2.513, s * (w * 0.5 + 1.607), w + 3.206, 0.127, 0.18, celadon);
            k.box(0.008, y + 2.802, s * (w * 0.5 + 1.49), w + 3.188, 0.134, 0.393, cinnabar);
            k.box(0.014, y + 1.322, s * (w * 0.5 + 0.074), w * 0.836, 2.014, 0.391, lacquer);
            k.panes(0, y + 1.252, s * (w * 0.5 + 0.283), w * 0.774, 1.766, 5, cinnabar, 0x914323);
            k.carve(lotusMedallion, 0, y + 0.803, s * (w * 0.5 + 0.483), 0.091);
            for (const t of sides) {
                k.carve(bracket, t * (w * 0.5 - 0.086), y + 1.729, s * (w * 0.5 + 1.316), 0.147);
                const x = t * (w * 0.5 + 1.794),
                    z = s * (w * 0.5 + 1.824);
                k.box(x, y + 3.611, z, 1.113, 0.67, 1.185, giwa);
                k.box(x + t * 0.277, y + 4.033, z + s * 0.285, 0.863, 0.386, 0.828, giwa);
                k.box(x + t * 0.429, y + 4.309, z + s * 0.417, 0.443, 0.381, 0.458, gilt);
                k.motion('pendulum', x, y + 3.411, 0.147, () => {
                    k.box(x, y + 2.983, z, 0.092, 0.94, 0.099, gilt);
                    k.box(x, y + 2.412, z, 0.516, 0.654, 0.516, cinnabar);
                    k.box(x, y + 2.416, z, 0.537, 0.183, 0.528, lamp);
                });
            }
        }
    }
    for (let i = 0; i < 4; i++) k.drum(0, 16.613 + i * 0.866, 0, 1.492 - 0.225 * i, 0.437, gilt, 0.718, 8);
    for (const s of sides) k.carve(haetae, 3.764 * s, 1.964, -5.202, 0.248);
}

function lock(k: Joinery) {
    for (const s of sides) {
        const x = 4.979 * s;
        for (let j = 0; j < 4; j++) {
            k.box(x, 1.936 + 2.298 * j, 0, 4.117, 0.224, 7.283, tile);
            k.box(x, 2.018 + 2.298 * j, -3.688, 2.319, 0.136, 0.137, j === 2 ? honey : nickel);
        }
        k.box(x, 10.714, -3.693, 4.084, 0.994, 0.296, navy);
        k.panes(x, 10.739, -3.828, 3.581, 0.747, 5, nickel, glass);
        k.rails(x - 1.983, 11.383, -3.243, x + 1.975, -3.241, 1.178, 5, steel);
        k.carve(hoistMotor, x, 11.293, 2.033, 0.214);
        k.carve(switchbox, x + 1.374 * s, 11.262, -1.603, 0.129);
        k.box(1.812 * s, 14, 0, 0.343, 8.761, 0.331, navy);
        k.box(x, 15.151, -0.022, 1.173, 7.715, 1.144, 0x43516a);
        k.motion('wheel', x, 18.743, s * 1.968, () => {
            k.band(x, 18.743, -1.205, 0.918, 0.209, tile, false, 12);
            k.box(x, 18.743, -1.193, 1.873, 0.222, 0.327, orange);
            k.box(x, 18.743, -1.197, 0.232, 1.882, 0.326, orange);
            k.box(x, 18.743, -1.157, 0.489, 0.493, 0.646, nickel);
        });
        k.box(2.704 * s, 4.815, 0.011, 0.369, 9.596, 1.867, steel);
    }
    k.box(0, 18.711, -1.041, 7.245, 0.49, 0.311, tile);
    for (let j = 0; j < 8; j++) k.box(0, 1.02 + j * 1.204, -0.748, 5.71, 0.212, 0.282, 0x639293);
}

function bell(k: Joinery) {
    for (const s of sides) {
        k.box(0, 12.687, s * 4.257, 11.917, 0.812, 0.526, malachite);
        k.box(0.015, 12.376, s * 4.372, 12.013, 0.237, 0.541, celadon);
        for (let j = -5; j <= 5; j++) k.box(j * 0.964, 12.74, 4.582 * s, 0.621, 0.427, 0.272, j % 2 ? indigo : cinnabar);
        for (const t of sides) {
            k.box(4 * t, 2.227, 2.8 * s, 1.841, 1.537, 1.873, stone);
            k.box(4 * t, 3.191, 2.8 * s, 1.438, 0.481, 1.46, gilt);
            k.box(4 * t, 10.698, 2.8 * s, 1.329, 0.401, 1.345, gilt);
            k.carve(bracket, 4.173 * t, 10.637, 4.276 * s, 0.312);
        }
        k.carve(stoneLamp, 5.632 * s, 1.446, -4.294, 0.247);
        k.rails(5.901 * s, 1.468, -3.683, 5.903 * s, 3.71, 1.428, 6, cedar);
    }
    for (let i = 0; i < 3; i++) {
        const y = 4.43 + i * 1.106,
            w = 5.8 - 0.573 * i;
        k.box(0, y, 0, w + 0.481, 0.292, w + 0.479, 0x885022);
        k.box(0, y + 0.132, 0, w + 0.543, 0.127, w + 0.538, gilt);
    }
    k.motion('pendulum', 0, 6, 0.294, () => {
        k.box(0, 4.171, 0, 0.263, 2.249, 0.263, cedar);
        k.box(0, 3.133, 0, 0.941, 0.884, 0.941, 0x884323);
        k.box(0, 2.814, 0, 0.816, 0.331, 0.819, gilt);
    });
    k.carve(lotusMedallion, 0, 6.548, -2.358, 0.189);
    k.box(0.01, 18.893, 0, 5.561, 0.471, 1.883, giwa);
    k.box(0.012, 19.216, 0, 4.578, 0.276, 1.172, gilt);
}

// These columns are encountered from both directions. The two faces use
// different seams and support ledges to keep low passes visually readable.
function formation(k: Joinery, kind: 'basalt' | 'prism' | 'falls') {
    const frozen = kind === 'prism',
        water = kind === 'falls';
    const heights = frozen ? [8, 16, 23, 12, 6] : water ? [22, 18, 19, 18, 25] : [8, 14, 23, 17, 11];
    const width = frozen ? 2.5 : 3;
    const darkStone = water ? 0x325563 : frozen ? 0x325088 : 0x302335;
    const middle = water ? 0x506e6c : frozen ? 0x3677ac : 0x453350;
    const light = water ? 0x70917c : frozen ? 0x89ddfb : 0x694254;
    for (let i = 0; i < 5; i++) {
        const x = (i - 2) * width,
            h = heights[i],
            d = frozen ? 2 + 0.5 * (i % 2) : 3;
        for (const s of sides) {
            if (water && i > 0 && i < 4) {
                const z = s < 0 ? -3.346 : 3.599;
                k.box(x, h * 0.5, z, 3.042, h + 0.021, 1.163, 0x14849b);
                for (let j = 0; j < 5; j++) {
                    const u = x + (j - 2) * 0.589,
                        reach = h + Math.sin(i * 7 + j) * 0.45;
                    const depth = z + s * (0.571 + ((i + j) % 3) * 0.123);
                    k.box(u, reach * 0.51, depth, 0.617, reach, 0.584, [0x30ccdf, 0x5be7d8, 0x2598d4][(3 * i + j) % 3]);
                    k.box(u, reach - 0.091, depth + 0.049 * s, 0.659, 0.482, 0.593, pack);
                    const speed = 4.1 + ((i * 7 + j * 11) % 5);
                    for (let t = 0; t < 2; t++) {
                        k.motion('stream', 0.416 + i * 0.63 + j * 0.381 + t * ((reach * 0.49) / speed), reach - 2.048, speed, () => {
                            k.box(u, reach - 0.371, depth + 0.266 * s, 0.261, 1.012, 0.218, 0xd2fffa);
                            k.box(u + 0.091, reach + 0.068, depth + 0.274 * s, 0.341, 0.464, 0.277, 0x95ffff);
                        });
                    }
                    k.box(u, 1.11 + (j % 3) * 0.216, z + s * 0.974, 0.927, 1.571, 1.38, j % 2 ? 0x97dfed : 0xdffcff);
                }
                k.box(x, 0.474, z + 0.888 * s, 3.386, 0.995, 3.791, 0x56c1c6);
                continue;
            }
            for (let j = 0; j < 4; j++) {
                const u = x + (j - 1.5) * width * 0.244;
                const step = (i * 7 + j * 3 + (s + 1) * 2) % 5;
                const top = h * (0.18 + 0.117 * step),
                    y = top * 0.5;
                const c = step % 2 ? middle : darkStone;
                k.box(u, y, s * (d + 0.178), 0.771, top, 0.837 + 0.217 * step, c);
                k.box(u, top + 0.171, s * (d + 0.17), 0.801, 0.478, 1.01 + 0.238 * step, light);
                if (step > 2)
                    k.box(
                        u,
                        top * 0.76,
                        s * (d + 0.472),
                        0.818,
                        0.178,
                        0.571 + 0.284 * step,
                        frozen ? pack : water ? moss : 0x8c4756
                    );
                if (frozen) {
                    const z = s * (d + 0.379);
                    k.box(u, top * 0.5, z, 0.253, top * 0.842, 1.016, 0x588fce);
                    k.motion('glint', i + j, 0.895, 1.17, () =>
                        k.box(u, top * 0.513, z + 0.561 * s, 0.119, top * 0.823, 0.196, glacier)
                    );
                }
            }
            if (frozen) {
                k.box(x - 0.695, h * 0.557, s * (d + 0.108), 0.447, h * 0.734, 0.491, 0x83d9fc);
                k.motion('glint', i * 1.575, 1.651, 1.635, () =>
                    k.box(x - 0.724, h * 0.544, 2.567 * s, 0.211, h * 0.711, 0.211, 0xbfecff)
                );
                k.box(x - 0.703, h * 0.545, 2.179 * s, 0.364, h * 0.727, 0.813, 0x6ac0ee);
                for (let j = 0; j < 4; j++) k.box(x - 0.714, h * (0.413 + 0.146 * j), s * (d + 0.009), 1.626, 0.198, 0.243, ice);
            } else if (!water) {
                // Lava splits around three cooling crusts and rejoins lower down.
                for (let j = 0; j < 4; j++) {
                    const y = h * (0.196 + j * 0.219),
                        u = x + Math.sin(i * 2 + j * 1.521) * 0.518,
                        z = s * (3.996 + 0.198 * Math.sin(j * 1.21));
                    k.box(u, y, z * 0.882, 0.899, h * 0.24, 1.889, darkStone);
                    k.motion('pulse', i + j * 1.11, 1.739, 1.93, () => {
                        k.box(u, y, z + s * 0.493, 0.481, h * 0.231, 0.561, 0xff5a12);
                        k.box(u, y, z + s * 0.781, 0.197, h * 0.23, 0.13, 0xffaa24);
                        k.box(x, y + h * 0.109, z + s * 0.404, 1.362, 0.253, 0.542, 0xff6014);
                    });
                }
            } else {
                k.box(x, h - 0.461, 3.051 * s, 3.244, 1.952, 1.711, moss);
                k.box(x, h + 0.387, 3.067 * s, 3.131, 0.526, 1.611, 0x80bc61);
                k.carve(windPine(i === 0 ? 'elm' : 'island'), x, h + 0.483, 3.236 * s, i === 0 ? 0.226 : 0.185);
            }
        }
        if (frozen) {
            k.carve(shard(true), x + 0.561, h + 0.311, 0.214, 0.189 + i * 0.024);
            k.box(x, h - 0.055, 0.017, 2.734, 0.461, 2 * d + 0.157, pack);
            k.box(x, h + 1.131, 0.018, 2.049, 0.472, 3.417, ice);
        } else if (water) {
            if (i === 0 || i === 4) {
                k.carve(windPine(i === 0 ? 'cypress' : 'fir'), x, h + 0.826, 0, 0.223);
                k.carve(planter(pine, cream), x + 0.037, h + 0.864, 1.109, 0.192);
            }
        } else {
            k.box(x, h + 0.793, 0.053, 2.91, 0.518, 5.867, 0x842f37);
            k.motion('pulse', 0.81 * i, 1.6, 1.87, () => k.box(x, h + 1.061, 0, 2.648, 0.187, 5.47, 0xff6016));
            for (const s of sides) {
                k.box(x + 1.21 * s, h + 0.884, 0.007, 0.712, 1.46, 6.154, darkStone);
                k.box(x + 0.983 * s, h + 1.673, 1.326 * s, 0.967, 0.894, 1.731, middle);
                k.carve(shard(false), x + 0.918 * s, h + 1.462, 1.333 * s, 0.221);
            }
        }
    }
}

function post(k: Joinery, winter: boolean, forest: boolean) {
    const tint = winter ? scarlet : forest ? pine : iris;
    const shade = winter ? 0x9f2726 : forest ? 0x164639 : 0x22527c;
    const tiles = [shade, tint, winter ? snow : forest ? 0x449a6a : 0x6bb4c4, tint];
    for (const s of sides) {
        const z = 3.72 * s;
        for (let i = 0; i < 5; i++) {
            k.carve(shingleRow(16, tiles, i), 0, 6.516 + i * 0.701, s * (4.416 - 0.848 * i), 0.188, s < 0 ? 0 : Math.PI);
            k.box(0, 6.328 + i * 0.704, s * (4.487 - 0.847 * i), 12.073, 0.24, 0.231, winter ? snow : shade);
        }
        k.box(0.031, 1.305, z, 10.404, 0.626, 0.34, shade);
        k.box(0.01, 5.454, z, 10.526, 0.223, 0.443, shade);
        k.box(0, 3.012, 3.756 * s, 1.658, 3.73, 0.251, cedar);
        k.box(0, 3.631, 3.881 * s, 1.238, 1.526, 0.136, glass);
        k.box(0.547, 2.614, 3.967 * s, 0.193, 0.421, 0.111, honey);
        k.box(0.016, 4.96, s * 3.894, 2.663, 1.656, 0.417, shade);
        k.carve(postage, 0, 4.218, 4.233 * s, 0.159);
        for (const t of sides) {
            k.box(4.887 * t, 3.561, 3.386 * s, 0.486, 5.508, 0.513, cedar);
            k.box(3.262 * t, 2.441, s * 3.771, 2.343, 0.274, 0.619, cream);
            k.box(3.213 * t, 3.779, s * 3.822, 2.246, 0.139, 0.171, cedar);
            k.box(3.213 * t, 3.734, s * 3.828, 0.164, 2.489, 0.163, cedar);
            k.motion('pulse', t * 1.21, 0.439, 0.506, () => k.box(3.201 * t, 3.673, 3.731 * s, 1.959, 2.11, 0.13, lamp));
        }
        k.carve(parcelBox, 4.913 * s, 0.962, -3.601, 0.173);
        k.box(4.876 * s, 1.037, -3.638, 1.489, 0.193, 1.416, steel);
    }
    k.box(2.798, 8.686, 0.371, 1.076, 3.933, 0.982, 0x974631);
    k.box(2.786, 10.758, 0.356, 1.349, 0.343, 1.277, cream);
    k.box(2.788, 11.042, 0.369, 0.981, 0.294, 0.983, tile);
    k.box(-3.002, 10.342, 0.015, 0.484, 1.587, 0.516, navy);
    k.box(-2.998, 12.178, 0.014, 0.246, 4.308, 0.255, cedar);
    k.box(-2.996, 14.324, 0.006, 0.381, 0.373, 0.394, honey);
    // The short postal pennant follows the pole at its hoist. Adjacent
    // seams share the same deformation, even when the wind reverses.
    k.motion('pennant', -3, 3.144, winter ? 1.14 : forest ? 4.07 : 0, () => {
        for (let i = 0; i < 11; i++) {
            const width = 0.284,
                x = -3 + (i + 0.5) * width;
            const ink = i === 2 || i === 7 ? cream : i > 7 ? shade : tint;
            if (i < 9) k.box(x, 12.365, 0.011, width, 0.627, 0.131, ink);
            else for (const s of sides) k.box(x, 12.365 + 0.236 * s, 0.011, width, 0.155, 0.131, ink);
        }
    });
    if (winter) {
        k.carve(sled, -2.021, 0.978, -4.173, 0.172);
        k.carve(stoat, 2.436, 0.982, -3.81, 0.165);
        k.carve(windPine('snow'), -5.232, 0.963, 1.65, 0.217);
        for (let j = -6; j <= 6; j++) k.box(0.869 * j, 6.142, -4.392, 0.257, 1.536 - 0.127 * (j % 4), 0.274, ice);
    } else if (forest) {
        k.carve(windPine('fir'), 5.117, 0.976, 1.172, 0.302);
        k.carve(fox, -2.657, 0.956, -3.982, 0.144);
        k.carve(mailTray, 2.064, 0.949, -4.217, 0.155);
        k.carve(nest, -4.241, 9.822, 0.386, 0.14);
    } else {
        k.carve(postBike, 2.531, 0.975, -4.169, 0.151);
        k.carve(mailTray, -2.546, 0.957, -3.982, 0.148);
        k.carve(seabird(), 4.31, 9.856, -0.17, 0.214);
    }
}

export function postal(k: Joinery) {
    switch (k.meta.id) {
        case 'diorama_beacon':
            lighthouse(k);
            break;
        case 'diorama_clock':
            clock(k);
            break;
        case 'diorama_terraces':
            terraces(k);
            break;
        case 'diorama_relay':
            relay(k);
            break;
        case 'diorama_obelisk':
            obelisk(k);
            break;
        case 'diorama_lookout':
            lookout(k);
            break;
        case 'diorama_grain':
            grain(k);
            break;
        case 'diorama_pagoda':
            pagoda(k);
            break;
        case 'diorama_lock':
            lock(k);
            break;
        case 'diorama_bell':
            bell(k);
            break;
        case 'diorama_prism':
            formation(k, 'prism');
            break;
        case 'diorama_basalt':
            formation(k, 'basalt');
            break;
        case 'diorama_falls':
            formation(k, 'falls');
            break;
        case 'diorama_mailport':
            post(k, false, false);
            break;
        case 'diorama_mailpine':
            post(k, false, true);
            break;
        case 'diorama_mailice':
            post(k, true, false);
            break;
        default:
            return false;
    }
    return true;
}
