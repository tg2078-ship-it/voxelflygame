import { dockGoods, windPine } from './voxel-crafts';
import { type Joinery, sides, carbon, cedar, copper, cream, glass, honey, jade, lamp, scarlet, steel, tile } from './scenery-joinery';

function tug(j: Joinery) {
    j.joint('tug_motion');
    j.box(0, 4.274, -1.224, 3.451, 0.193, 3.891, scarlet);
    j.box(0, 4.418, -1.224, 3.3, 0.146, 3.777, cream);
    // Attach the radar to the heaving wheelhouse. The scanner is a separate
    // pivot, so the stub stops just inside the rotating axle.
    j.drum(0, 4.44, -1, 0.216, 0.311, carbon, 0.625);
    j.drum(0, 4.681, -1, 0.088, 0.979, steel, 0.84);
    j.drum(0, 5.489, -1, 0.171, 0.14, cream);
    for (const s of sides) {
        j.box(s * 0.796, 3.587, -3.081, 1.356, 0.675, 0.119, carbon);
        j.box(s * 0.796, 3.576, -3.165, 1.235, 0.538, 0.061, glass);
        j.box(s * 0.796, 3.702, -3.201, 1.197, 0.073, 0.031, 0x79c7db);
        j.box(s * 0.818, 3.573, -3.232, 0.072, 0.6, 0.066, cream);
        j.box(s * 1.078, 4.541, -2.687, 0.226, 0.211, 0.212, carbon);
        j.drum(s * 1.078, 4.631, -2.687, 0.148, 0.249, s === 1 ? 0x43e68d : scarlet, 0.921, 6);
        j.strut(s * 1.194, 4.431, -1.18, 0, 5.3, -1.016, 0.062, steel);
        j.box(s * 1.717, 2.01, 3.391, 0.281, 0.333, 1.219, steel);
        for (const r of sides) j.drum(s * 1.717, 2.12, 3.391 + r * 0.376, 0.171, 0.368, carbon, 0.983, 6);
        if (j.fine) j.band(s * 1.607, 3.064, -0.602, 0.37, 0.124, 0xe25b21, true);
    }
    j.drum(0.91, 4.801, 0.381, 0.366, 0.36, scarlet);
    j.drum(0.91, 5.163, 0.381, 0.364, 0.265, cream);
    j.drum(0, 2.027, 3.339, 0.684, 0.484, steel, 0.938);
    j.drum(0, 2.493, 3.339, 0.738, 0.17, honey, 0.934);
    for (const s of sides) j.box(0.973 * s, 2.191, -4.19, 0.445, 0.317, 0.442, carbon);
}

function icebreaker(j: Joinery) {
    j.panes(0, 5.588, 5.401, 5.097, 1.166, 6, cream, glass);
    j.carve(dockGoods('drums', 0xfc6624), 0.023, 2.487, -3.337, 0.168);
    for (const s of sides) {
        j.box(s * 3.183, 1.945, 0.943, 0.291, 0.685, 12.518, scarlet);
        j.box(s * 3.164, 2.367, 0.971, 0.273, 0.242, 12.029, tile);
        j.box(s * 3.078, 1.989, -5.475, 0.281, 0.613, 2.725, scarlet, s * -0.189);
        j.rails(s * 2.693, 2.668, -4.077, s * 2.697, 6.187, 0.932, 11, tile);
    }
    j.box(0, 6.554, 2.384, 5.602, 0.23, 6.24, 0xe34918);
    j.box(0, 6.694, 2.384, 5.401, 0.154, 6.083, cream);
    j.drum(0, 6.7, 1.026, 0.246, 3.334, steel, 0.57);
    for (const s of sides) {
        j.strut(s * 1.179, 6.711, 1.018, 0, 8.568, 1.023, 0.081, scarlet);
        j.box(s * 0.894, 8.858, 1.021, 1.866, 0.147, 0.143, steel);
        j.drum(s * 1.613, 8.912, 1.019, 0.139, 0.261, s > 0 ? jade : scarlet, 0.856);
        j.box(s * 1.855, 6.969, 0.069, 0.614, 0.418, 0.427, carbon);
        j.box(s * 1.855, 6.987, -0.193, 0.521, 0.247, 0.158, lamp);
        j.rails(s * 2.531, 6.738, -0.174, s * 2.531, 5.071, 0.713, 6, steel);
        for (let i = 0; i < 4; i++) {
            const z = -3.864 + i * 2.724;
            j.box(s * 3.067, 1.236, z, 0.126, 0.737, 0.475, 0xf15a16);
            j.box(s * 3.128, 1.294, z, 0.104, 0.318, 0.495, cream);
        }
    }
    for (let i = -2; i <= 2; i++) {
        j.box(0.961 * i, 5.525, -0.78, 0.901, 0.909, 0.173, carbon);
        j.box(0.961 * i, 5.535, -0.888, 0.761, 0.688, 0.084, glass);
        j.box(0.961 * i, 5.715, -0.947, 0.726, 0.09, 0.043, 0xa1dbdd);
    }
    for (const s of sides) {
        j.box(s * 0.911, 2.772, -5.499, 0.655, 0.644, 1.03, steel);
        j.drum(s * 0.911, 2.985, -5.497, 0.339, 0.426, honey, 0.89);
    }
}

function sail(j: Joinery) {
    j.strut(0, 7.787, -0.75, 0, 1.252, -4.267, 0.051, carbon);
    j.strut(0, 7.823, -0.75, 0, 1.14, 4.659, 0.052, steel);
    j.box(0, 7.971, -0.28, 0.056, 0.376, 1.058, scarlet);
    for (const s of sides) {
        j.rails(0.909 * s, 1.173, -3.492, 0.954 * s, 3.79, 0.481, 7, steel);
        j.box(s * 0.988, 0.962, 0.209, 0.16, 0.145, 7.013, 0x258eaa);
        for (let i = 0; i < 3; i++) {
            const z = 1.395 + i * 0.724;
            j.drum(1.097 * s, 0.737, z, 0.126, 0.586, cream, 0.88, 7);
            j.drum(1.097 * s, 1.087, z, 0.131, 0.097, 0x2880b4, 0.925, 7);
        }
    }
    j.joint('sail_and_boom');
    j.box(0, 2.561, -0.609, 0.208, 0.622, 0.257, cream);
    j.strut(0, 1.532, 3.181, 0, 7.585, -0.717, 0.066, copper);
    for (const s of sides) {
        j.box(s * 0.092, 2.431, 0.944, 0.047, 0.341, 2.967, 0x1995a5);
        j.box(s * 0.096, 2.753, 0.834, 0.056, 0.118, 2.632, honey);
    }
}

function ferry(j: Joinery) {
    for (const s of sides) {
        for (const z of [-2.68, 0.032, 2.66]) {
            j.box(s * 0.921, 2.298, z, 0.154, 2.719, 0.153, cedar);
            j.box(s * 0.918, 3.457, z, 0.261, 0.247, 0.26, jade);
        }
        j.box(s * 0.858, 3.658, 0, 0.159, 0.164, 6.813, jade);
        j.box(s * 1.093, 1.919, 0.113, 0.153, 0.163, 6.893, copper);
        for (const z of [-2.637, -0.86, 0.86, 2.637]) {
            j.box(s * 1.329, 3.188, z, 0.049, 0.808, 0.045, cedar);
            j.drum(s * 1.329, 2.658, z, 0.169, 0.403, scarlet, 1.03, 7);
            j.drum(s * 1.329, 2.894, z, 0.182, 0.068, honey, 0.92, 7);
            j.drum(s * 1.329, 2.561, z, 0.139, 0.12, copper, 0.95, 6);
            j.box(s * 1.329, 2.476, z, 0.042, 0.21, 0.05, scarlet);
        }
    }
}

function ceremonial(j: Joinery) {
    j.joint('static_shell');
    j.box(0, 3.498, -0.157, 1.51, 0.179, 8.167, tile);
    j.box(0, 3.609, -0.143, 0.278, 0.064, 8.397, copper);
    for (const s of sides) {
        j.box(1.968 * s, 1.617, 0.286, 0.184, 0.196, 9.184, 0xa44026);
        j.box(1.983 * s, 1.779, 0.287, 0.086, 0.074, 9.104, honey);
        for (let i = -4; i <= 4; i++) {
            const z = i * 0.966;
            j.strut(0.55 * s, 3.588, z, 1.839 * s, 2.181, z, 0.098, copper, 0.079);
            if (j.fine) j.box(1.869 * s, 2.196, z, 0.141, 0.187, 0.413, 0x2f5e58);
        }
        j.box(0.293 * s, 2.957, -6.109, 0.205, 0.153, 0.199, carbon);
        j.box(0.301 * s, 3.137, -6.145, 0.32, 0.082, 0.394, 0x91311c);
        j.strut(0.137 * s, 3.084, -5.98, 0.393 * s, 3.517, -5.702, 0.108, honey);
    }
    j.drum(0, 3.547, 2.717, 0.064, 0.977, copper, 0.65, 7);
    j.box(0, 4.24, 3.199, 0.062, 0.458, 0.994, scarlet);
    j.box(0.001, 4.237, 3.412, 0.079, 0.102, 0.588, honey);
}

function dam(j: Joinery) {
    // Stepped sandstone retaining wall follows the reservoir edge. The
    // cantilevered water surface is supported all the way down to the bed.
    const n = j.fine ? 17 : 11;
    for (let k = 0; k < n; k++) {
        const a = ((k + 0.5) * Math.PI) / n,
            x = 0.1 - 20.704 * Math.cos(a),
            z = 11.183 + 8.313 * Math.sin(a);
        const w = 2.32 + (61 * Math.sin(a)) / n;
        j.box(x, 8.968, z, w, 18.23, 3.16, k % 3 === 1 ? 0x576972 : 0x536069);
        j.box(x, 17.752, z, w + 0.123, 0.421, 3.26, 0x809095);
        j.box(x, 18.404, z, w + 0.186, 0.989, 3.34, 0x6a7861);
        // Buttresses taper inwards on the downstream face. The broad,
        // dark drainage slots are still readable on a fast pass at dusk.
        j.box(x, 2.458, z + 0.095, w + 0.197, 5.194, 3.77, 0x434e61);
        j.box(x, 9.073, z + 0.119, w + 0.169, 0.683, 3.495, 0x8b9893);
        j.box(x, 14.986, z + 0.042, w + 0.212, 0.371, 3.381, 0x33465a);
        if (k % 2 === 0) {
            j.box(x, 8.94, z + 1.585, 1.023, 17.853, 1.556, 0x78878c);
            j.box(x, 3.663, z + 2.11, 1.413, 7.61, 1.694, 0x68767b);
            j.box(x, 14.1, z + 2.385, 0.591, 2.77, 0.171, 0x344a51);
            j.box(x, 16.174, z + 2.391, 0.747, 0.405, 0.221, honey);
        }
        if (k % 3 === 0) j.carve(windPine(k % 2 ? 'fir' : 'maple'), x, 18.735, z, 0.169 + 0.035 * Math.sin(a * 27), a);
    }
    for (const s of sides) {
        j.box(s * 20.94, 9, 7.49, 3.59, 18.532, 9.993, 0x617174);
        j.box(s * 20.94, 18.376, 7.49, 3.674, 0.921, 10.087, 0x708152);
        for (let i = 0; i < 3; i++) {
            j.box(s * 22.221, 8.862, 4.59 + i * 3.455, 2.291, 17.933, 0.862, 0x75848c);
            j.box(s * 22.9, 3.716, 4.59 + i * 3.455, 2.525, 7.65, 1.137, 0x546068);
        }
        j.box(s * 15.389, 18.865, 1.94, 5.022, 0.312, 5.331, steel);
        j.rails(s * 12.878, 18.914, -0.711, s * 17.812, -0.711, 1.011, 5, honey);
        j.post(s * 15.917, 18.893, 1.827, 2.537, steel);
    }
    j.box(0, 18.581, 0.03, 36.298, 0.389, 1.628, steel);
    j.rails(-17.852, 18.757, -0.674, 17.852, -0.674, 0.942, 15, carbon);
    for (let k = -3; k <= 3; k++) {
        j.box(k * 4.448, 17.773, -0.497, 1.146, 2.287, 1.267, steel);
        j.box(k * 4.448, 18.125, -1.155, 0.811, 0.365, 0.218, honey);
        j.box(k * 4.448, 18.596, -1.192, 0.682, 0.259, 0.226, lamp);
    }
}

export function marine(j: Joinery) {
    switch (j.meta.id) {
        case 'rescue_tug':
            tug(j);
            break;
        case 'icebreaker_bow':
            icebreaker(j);
            break;
        case 'lake_research_sailboat':
            sail(j);
            break;
        case 'korean_river_ferryboat':
            ferry(j);
            break;
        case 'turtle_ship_rudder_rig':
            ceremonial(j);
            break;
        case 'large_dam':
            dam(j);
            break;
        default:
            return false;
    }
    return true;
}
