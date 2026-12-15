import * as T from 'three';
import { type Joinery, carbon, cream, glass, honey, lamp, nickel, scarlet, sides, steel, tile } from './scenery-joinery';
import { marker, planter } from './voxel-crafts';
import {
    compressor,
    parcelBox,
    platformSeat,
    popMachine,
    roadCone,
    rollingCase,
    snackMachine,
    surveyArray,
    toolCabinet,
} from './voxel-fixtures';
import {
    arrowHousing,
    chevrons,
    fuelPump,
    glacier,
    iris,
    luggageCart,
    mint,
    navy,
    orange,
    pitCart,
    raceFlag,
    runway,
    runwayLamp,
    scanner,
    wingIcon,
} from './voxel-racing';

// Both rotating channels were exported with bearing caps at the axis of
// rotation. No axle exists in the native collider. Drop only isolated
// triangles inside the hollow, retaining all vertices and animation pivots.
export function clearArch(root: T.Group) {
    const point = new T.Vector3();
    for (const key of ['kinetic_marker_ring', 'counter_marker_ring']) {
        root.getObjectByName(key)?.traverse((node) => {
            if (!(node instanceof T.Mesh)) return;
            const g = node.geometry as T.BufferGeometry;
            if (!g.index || g.groups.length) return;
            const position = g.attributes.position;
            const centre = new Uint8Array(position.count);
            for (let i = 0; i < position.count; i++) {
                point.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld);
                centre[i] = Number(point.x ** 2 + (point.y - 4) ** 2 < 1);
            }
            const indices = g.index.array,
                keep: number[] = [];
            for (let j = 0; j < indices.length; j += 3) {
                const a = indices[j],
                    b = indices[j + 1],
                    c = indices[j + 2];
                if (!centre[a] || !centre[b] || !centre[c]) keep.push(a, b, c);
            }
            if (keep.length && keep.length < indices.length) g.setIndex(keep);
        });
    }
}

// Markers are distributed in the local XY plane. The visible lights and
// their square metal sockets turn with the inner and outer races.
function markers(k: Joinery, r: number, y: number, z: number, n: number, w: number, ink: number, phase = 0) {
    for (let i = 0; i < n; i++) {
        const a = phase + (2 * Math.PI * i) / n,
            x = r * Math.cos(a),
            h = y + r * Math.sin(a);
        k.box(x, h, z, w * 1.37, w * 1.36, w * 1.29, navy);
        k.box(x, h, z, w, w, w * 1.52, i % 4 ? ink : cream);
        if (k.fine && i % 4 === 0) k.box(x, h, z, w * 0.573, w * 0.587, w * 1.67, orange);
    }
}

function splitRing(k: Joinery) {
    k.joint('kinetic_marker_ring');
    markers(k, 2.703, 4, -0.399, 16, 0.178, glacier);
    k.joint('counter_marker_ring');
    markers(k, 2.203, 4, 0.275, 8, 0.158, honey, Math.PI / 8);
    k.joint();
    // Captive rollers behind the race. The gap in the middle stays clear.
    for (const s of sides) {
        k.box(2.976 * s, 4, -0.218, 0.312, 0.699, 0.502, steel);
        k.box(2.892 * s, 4, -0.424, 0.344, 0.504, 0.194, navy);
        k.box(2.945 * s, 4, -0.516, 0.189, 0.341, 0.081, glacier);
        k.box(2.984 * s, 1.136, 0.031, 0.386, 1.784, 0.365, navy);
        k.box(3.04 * s, 1.297, -0.189, 0.581, 0.214, 0.343, steel);
        k.box(3.025 * s, 1.321, -0.349, 0.575, 0.097, 0.168, orange);
        k.carve(runwayLamp, 3.039 * s, 0.488, -0.536, 0.065);
    }
    k.box(0, 6.583, 0.438, 0.504, 0.863, 0.395, steel);
    k.box(0, 6.398, 0.351, 0.322, 0.357, 0.416, navy);
    k.box(0, 6.964, 0.127, 0.527, 0.176, 1.149, nickel);
}

function gantry(k: Joinery, finish: boolean) {
    for (const s of sides) {
        k.box(3.269 * s, 0.241, 0, 0.832, 0.435, 1.017, runway);
        k.box(3.268 * s, 0.483, 0, 0.791, 0.167, 0.913, finish ? orange : mint);
        k.box(3.296 * s, 2.611, -0.161, 0.254, 4.661, 0.312, navy);
        for (let j = 0; j < 3; j++) k.box(3.297 * s, 1.327 + j * 0.293, -0.307, 0.267, 0.122, 0.093, j % 2 ? cream : glacier);
        k.box(s * 3.273, 4.617, -0.246, 0.539, 0.557, 0.349, steel);
        k.box(s * 3.274, 4.617, -0.425, 0.308, 0.312, 0.118, honey);
        k.carve(runwayLamp, 3.267 * s, 6.31, 0.047, 0.077);
    }
    k.joint('kinetic_crossbar');
    k.box(-0.016, 4.626, 0.209, 6.748, 0.122, 0.127, finish ? orange : mint);
    for (let i = -3; i <= 3; i++) k.box(i * 0.861, 4.612, -0.298, 0.321, 0.139, 0.117, finish ? lamp : glacier);
    k.joint();
    if (!finish) {
        k.box(0, 6.066, -0.143, 6.397, 0.432, 0.321, navy);
        for (const s of sides) k.carve(chevrons, 2.524 * s, 5.859, -0.314, 0.058, s > 0 ? Math.PI : 0);
        k.carve(wingIcon, 0, 5.707, -0.331, 0.069);
    }
}

function airship(k: Joinery, large: boolean) {
    if (large) {
        k.joint('airship_motion');
        k.box(0, 3.588, 0, 4.984, 1.117, 1.972, iris);
        k.box(0, 3.061, 0, 4.513, 0.443, 1.811, navy);
        for (const s of sides) {
            k.panes(0, 3.634, 1.016 * s, 4.347, 0.512, 7, cream, glass);
            k.box(0.027, 3.147, 1.012 * s, 4.622, 0.142, 0.201, honey);
            k.strut(1.662 * s, 3.738, 0, 3.211 * s, 4.629, 0, 0.31, steel);
            k.box(-0.767, 3.386, 1.362 * s, 0.389, 0.403, 1.336, navy);
            k.box(10.348, 7.938, s * 2.783, 3.837, 0.262, 2.977, iris);
            k.box(10.904, 7.954, s * 3.923, 1.794, 0.307, 0.718, honey);
            k.box(11.861, 8 + s * 1.521, 0, 2.133, 1.342, 0.512, navy);
        }
        k.carve(marker(scarlet), 0.052, 12.665, 0, 0.085);
    } else {
        k.box(0, 1.82, 0, 1.516, 0.758, 3.158, navy);
        k.box(0.012, 1.858, -1.65, 1.39, 0.481, 0.234, glass);
        k.box(0, 2.103, -1.611, 1.445, 0.163, 0.379, cream);
        for (const s of sides) {
            k.box(s * 0.763, 1.881, 0.159, 0.139, 0.346, 2.551, cream);
            for (let i = 0; i < 4; i++) k.box(0.842 * s, 1.888, -0.733 + i * 0.566, 0.093, 0.233, 0.439, glass);
            k.box(1.079 * s, 1.686, -0.325, 0.776, 0.236, 0.327, steel);
            k.box(s * 1.411, 1.686, -0.297, 0.323, 0.356, 0.594, orange);
            k.box(s * 1.332, 3.971, 4.137, 0.997, 0.247, 1.021, navy);
            k.box(s * 1.846, 3.967, 4.103, 0.146, 0.396, 1.078, orange);
            k.box(s * 1.793, 3.93, -0.08, 0.133, 1.238, 3.25, navy);
            k.carve(chevrons, s * 1.882, 3.385, -0.249, 0.159, (s * Math.PI) / 2);
        }
        k.carve(wingIcon, 0, 3.024, -4.967, 0.139);
        k.joint('airship_rudder');
        k.box(0.012, 5.444, 4.678, 0.322, 0.216, 1.138, honey);
    }
    k.joint();
}

function balloon(k: Joinery) {
    k.joint('balloon_drift');
    k.box(0, 3.936, 0, 2.576, 0.192, 2.286, navy);
    k.box(0, 2.837, 0, 2.409, 0.293, 2.157, navy);
    k.box(0, 5.017, 0, 1.173, 0.297, 1.082, steel);
    k.drum(0, 5.077, 0, 0.415, 0.797, orange, 0.72, 8);
    k.drum(0, 5.736, 0, 0.288, 0.637, lamp, 0.21, 6);
    k.box(0, 7.558, 0, 4.171, 0.367, 4.143, iris);
    for (const s of sides) {
        for (const t of sides) {
            k.box(s * 0.998, 3.478, t * 1.013, 0.224, 1.344, 0.166, 0xaa6839);
            k.strut(1.061 * s, 3.951, t * 0.968, 2.981 * s, 9.317, 2.449 * t, 0.119, cream);
            k.box(1.212 * s, 3.348, t * 0.594, 0.419, 0.646, 0.428, 0xe7b175);
            k.box(1.214 * s, 3.638, t * 0.591, 0.301, 0.328, 0.316, 0x85452a);
        }
        k.box(0, 3.622, 1.11 * s, 1.811, 0.15, 0.117, honey);
    }
    // A blue compass rose follows the curved crown of the envelope.
    for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        k.strut(
            Math.cos(a) * 0.74,
            27.721,
            Math.sin(a) * 0.74,
            Math.cos(a) * 2.133,
            27.052,
            Math.sin(a) * 2.133,
            0.327,
            i % 2 ? cream : iris
        );
    }
    k.drum(0, 27.658, 0, 1.037, 0.427, navy, 0.779, 12);
    k.joint();
}

function runwayBoard(k: Joinery, wide: boolean) {
    const x = wide ? 3.398 : 1.197,
        h = wide ? 3.362 : 2.003,
        w = wide ? 7.65 : 3.928;
    for (const s of sides) {
        k.box(x * s, h * 0.5, 0.027, 0.207, h + 0.168, 0.267, steel);
        k.box(x * s, 0.091, 0.018, 0.581, 0.442, 0.856, runway);
        k.box(x * s, 0.325, 0.015, 0.484, 0.14, 0.726, honey);
        k.box(x * s, h - 0.088, -0.137, 0.439, 0.261, 0.693, navy);
        k.carve(runwayLamp, x * s, h - 0.083, -0.472, 0.065);
    }
    k.box(0, h - 0.091, 0, w, 0.19, 0.816, navy);
    k.box(0, h - 0.034, -0.398, w * 0.972, 0.074, 0.14, glacier);
}

function billboard(k: Joinery, gantry: boolean) {
    const x = gantry ? 13.149 : 8.373;
    for (const s of sides) {
        k.box(x * s, 0.451, 0, 3.679, 0.532, 4.723, steel);
        k.box(x * s, 0.787, 0, 3.454, 0.204, 4.422, runway);
        k.box(x * s, 1.241, 0, 2.119, 0.244, 2.673, gantry ? orange : honey);
        k.box(x * s, 1.126, 0, 1.943, 1.276, 2.226, navy);
        k.carve(runwayLamp, s * x, 0.851, -1.798, 0.157);
        k.carve(roadCone, s * (x + 0.946), 0.638, -1.544, 0.152);
        k.carve(roadCone, s * (x - 0.911), 0.643, -1.537, 0.152);
        k.carve(marker(scarlet), s * (gantry ? 12.695 : 10.7), 15.656, -0.273, 0.159);
    }
    if (gantry) {
        k.box(0, 7.342, -0.912, 25.841, 0.412, 1.834, navy);
        k.box(0, 7.261, -1.844, 25.827, 0.119, 0.173, glacier);
        k.box(0, 11.892, -0.736, 24.231, 8.854, 0.173, navy);
        for (const s of sides) k.box(s * 12.066, 6.792, -1.345, 0.625, 0.911, 1.132, navy);
    } else {
        k.box(0, 4.067, -1.079, 26.963, 0.493, 1.248, navy);
        k.rails(-13.271, 4.286, -1.598, 13.247, -1.598, 1.043, 18, steel);
        k.carve(fuelPump, -4.411, 0.317, -0.543, 0.226);
        k.carve(fuelPump, 4.47, 0.327, -0.518, 0.224);
    }
}

export function aerodrome(k: Joinery) {
    const id = k.meta.id;
    const taxi = (x: number, y: number, z: number, d = 0.114) => k.carve(runwayLamp, x, y, z, d);
    const flag = (x: number, y: number, z: number, d = 0.113) => k.carve(raceFlag, x, y, z, d, x < 0 ? 0 : Math.PI);
    const luggage = (x: number, y: number, z: number, d = 0.134) => k.carve(luggageCart, x, y, z, d);
    const fuel = (x: number, y: number, z: number, d = 0.14) => k.carve(fuelPump, x, y, z, d);
    const gate = (x: number, y: number, z: number, d = 0.134) => k.carve(scanner, x, y, z, d);
    const bench = (x: number, y: number, z: number, d = 0.143) => k.carve(platformSeat, x, y, z, d);
    const tools = (x: number, y: number, z: number, d = 0.135) => k.carve(pitCart, x, y, z, d);
    switch (id) {
        case 'advertising_rotor_airship':
        case 'skyline_blimp':
            airship(k, id === 'skyline_blimp');
            break;
        case 'aeroway_gantry':
        case 'skyfuel_billboard':
            billboard(k, id === 'aeroway_gantry');
            break;
        case 'air_race_motorized_finish_gate':
        case 'folding_approach_gantry':
            gantry(k, id === 'air_race_motorized_finish_gate');
            break;
        case 'airport_billboard_service_house':
            for (const s of sides) {
                k.box(3.548 * s, 0.633, -0.238, 2.433, 0.613, 1.219, runway);
                k.box(4.636 * s, 1.046, -0.251, 0.318, 0.647, 0.282, steel);
                k.box(2.04 * s, 1.691, -0.657, 0.347, 1.428, 0.287, navy);
            }
            tools(-3.512, 0.911, -0.313, 0.134);
            k.carve(rollingCase, 3.452, 0.915, -0.396, 0.156);
            k.carve(wingIcon, 0, 2.404, -1.099, 0.097);
            k.box(0, 2.739, -1.098, 4.189, 0.291, 0.977, iris);
            k.box(0, 0.263, -1.931, 8.171, 0.231, 2.29, steel);
            k.box(0, 0.356, -2.947, 8.361, 0.103, 0.232, runway);
            bench(2.572, 0.333, -2.339);
            gate(-1.938, 0.32, -2.38);
            break;
        case 'airport_carousel_information_kiosk':
            k.box(0, 2.137, 0, 0.211, 3.669, 0.21, steel);
            k.box(0, 3.858, 0, 4.846, 0.181, 4.817, navy);
            for (const s of sides) {
                k.box(0, 3.865, s * 2.424, 4.896, 0.107, 0.168, mint);
                k.box(2.168 * s, 3.898, 0, 0.337, 0.563, 4.201, steel);
            }
            k.carve(wingIcon, 0.023, 3.531, -2.589, 0.082);
            gate(2.833, 0.48, -1.906, 0.125);
            k.carve(rollingCase, -2.671, 0.464, -1.815, 0.136);
            k.carve(parcelBox, -3.094, 0.461, 1.649, 0.108);
            break;
        case 'airport_flipdot_arrivals':
            k.box(0, 1.945, 0.021, 6.932, 0.186, 0.549, navy);
            k.box(0, 1.958, -0.262, 6.677, 0.067, 0.094, honey);
            bench(0, 0.457, -0.151, 0.139);
            k.carve(rollingCase, 1.618, 0.466, -0.533, 0.118);
            k.carve(rollingCase, 2.409, 0.463, -1.279, 0.114);
            gate(-3.219, 0.45, -1.271, 0.107);
            break;
        case 'airport_service_tug':
            k.joint('vehicle_drive');
            k.box(0, 1.284, -1.866, 2.31, 0.334, 0.317, navy);
            k.box(0, 1.352, -2.032, 2.023, 0.123, 0.079, orange);
            k.box(0, 1.747, -0.641, 0.591, 0.501, 0.356, steel);
            k.box(0, 1.493, 2.327, 1.886, 0.231, 1.981, runway);
            k.box(0, 1.635, 3.161, 1.895, 0.263, 0.276, orange);
            for (const s of sides) {
                k.box(0.792 * s, 1.16, -1.948, 0.437, 0.342, 0.287, navy);
                k.box(0.794 * s, 1.186, -2.108, 0.339, 0.244, 0.097, lamp);
                k.box(0.987 * s, 2.157, 0.372, 0.157, 1.264, 0.196, nickel);
                k.box(0.971 * s, 2.723, -0.251, 0.238, 0.139, 1.494, iris);
                k.box(0.774 * s, 1.81, 2.563, 0.12, 0.388, 1.122, orange);
            }
            k.carve(rollingCase, 0.247, 1.568, 2.582, 0.113);
            k.joint();
            break;
        case 'airport_windsock_gimbal':
            k.box(0.206, 0.225, -0.627, 0.487, 0.122, 1.781, runway);
            k.box(0, 0.432, 0, 0.759, 0.47, 0.743, navy);
            k.box(0, 0.784, 0, 0.504, 0.254, 0.502, orange);
            k.box(0, 3.764, 0, 0.138, 6.544, 0.141, nickel);
            for (let j = 0; j < 4; j++) k.box(0, 0.986 + 1.491 * j, 0, 0.238, 0.363, 0.242, scarlet);
            k.joint('windsock_gimbal');
            k.band(0, 7, 0.103, 0.486, 0.092, navy, false, 12);
            for (const s of sides) k.strut(0.449 * s, 7, 0.121, 0.144 * s, 7, 2.755, 0.062, orange);
            k.box(0, 7, 0.448, 0.187, 0.115, 1.671, steel);
            k.joint();
            break;
        case 'airrun_waypoint_ring':
            markers(k, 8.378, 10, -0.845, 24, 0.502, glacier);
            for (const s of sides) {
                k.box(s * 8.113, 1.079, -0.018, 2.655, 0.463, 2.789, iris);
                k.box(s * 8.121, 1.264, -0.021, 2.616, 0.165, 2.81, glacier);
                k.box(s * 8.145, 3.898, -0.993, 0.556, 5.277, 0.233, navy);
                for (let j = 0; j < 3; j++)
                    k.box(s * 8.151, 2.131 + 0.671 * j, -1.161, 0.574, 0.278, 0.199, j === 0 ? cream : orange);
                taxi(7.349 * s, 1.297, -0.855, 0.161);
            }
            break;
        case 'airshow_rotating_neon_monument':
            for (const i of [0, 1]) {
                k.joint('neon_kinetic_ring_' + i);
                k.band(0, 4, i ? 0.167 : -0.121, i ? 2.086 : 2.694, 0.112, i ? iris : navy, false, k.fine ? 32 : 20);
                markers(k, i ? 2.086 : 2.694, 4, i ? 0.096 : -0.195, 12, 0.152, i ? glacier : orange);
            }
            k.joint();
            k.drum(0, 0.38, 0.017, 1.833, 0.33, navy, 0.84, 12);
            k.drum(0, 0.678, 0.017, 1.502, 0.142, mint, 0.915, 12);
            for (const s of sides) taxi(3.033 * s, 0.432, -2.598, 0.101);
            break;
        case 'cloudpeak_balloon':
            balloon(k);
            break;
        case 'coastal_skyport_fuel_pylon':
            k.box(0, 3.906, 0.011, 7.747, 0.426, 4.989, mint);
            k.box(0, 3.971, -2.498, 7.774, 0.109, 0.197, glacier);
            for (const s of sides) {
                fuel(s * 1.482, 0.303, -1.681, 0.152);
                k.box(s * 1.508, 0.382, -1.674, 2.239, 0.181, 1.252, steel);
                k.box(s * 3.409, 0.238, -1.728, 1.444, 0.216, 2.609, runway);
                taxi(s * 3.665, 0.316, -2.632, 0.099);
            }
            k.carve(compressor, 3.187, 0.307, 1.114, 0.179);
            k.carve(toolCabinet, -3.213, 0.31, 1.486, 0.175);
            break;
        case 'danger_gate':
            for (const s of sides) {
                k.box(9.186 * s, 1.459, 0, 3.584, 0.355, 3.19, navy);
                k.box(9.172 * s, 1.625, 0, 3.626, 0.192, 3.167, honey);
                k.box(9.272 * s, 5.369, -1.021, 1.278, 5.684, 0.384, navy);
                for (let i = 0; i < 4; i++) {
                    const y = 3.38 + 1.239 * i;
                    k.strut(s * 9.732, y - 0.328, -1.264, s * 9.259, y + 0.089, -1.267, 0.281, honey);
                    k.strut(s * 9.259, y + 0.089, -1.267, s * 8.802, y - 0.328, -1.264, 0.281, honey);
                }
                k.carve(marker(scarlet, true), 9.183 * s, 11.924, 0, 0.171);
            }
            break;
        case 'directional_sign_tower':
            k.box(0, 0.381, 0, 8.741, 0.492, 5.668, runway);
            k.box(0, 0.537, -2.729, 8.527, 0.232, 0.377, honey);
            for (const s of sides) taxi(s * 3.616, 0.562, -1.994);
            k.carve(chevrons, 2.83, 1.24, -0.442, 0.199);
            k.box(2.835, 1.711, 0, 2.336, 2.482, 0.764, navy);
            k.carve(roadCone, -2.598, 0.573, -0.629, 0.174);
            break;
        case 'hangar_segment':
            for (const s of sides) {
                k.box(9.889 * s, 4.535, -8.714, 0.697, 8.582, 0.618, navy);
                for (let i = 0; i < 3; i++) k.box(s * 9.892, 1.42 + 0.513 * i, -9.021, 0.711, 0.183, 0.129, honey);
                k.carve(roadCone, s * 10.873, 0.277, -7.605, 0.206);
                k.carve(chevrons, s * 7.944, 8.753, -8.842, 0.167, s === 1 ? Math.PI : 0);
                k.box(7.433 * s, 9.399, -8.511, 3.672, 1.468, 0.635, navy);
            }
            k.carve(toolCabinet, 8.489, 0.286, 2.172, 0.272);
            k.carve(compressor, -8.673, 0.263, 1.21, 0.268);
            tools(-6.119, 0.252, 3.453, 0.23);
            luggage(3.379, 0.272, 4.372, 0.217);
            break;
        case 'kinetic_brand_pylon':
            runwayBoard(k, false);
            k.box(0.345, 8.31, 0.051, 5.347, 0.911, 0.292, navy);
            k.box(0.334, 7.947, 0.047, 5.382, 0.137, 0.383, orange);
            break;
        case 'kinetic_waypoint_arch':
            splitRing(k);
            break;
        case 'landing_pad_marker_kit':
            for (const s of sides)
                for (const t of sides) {
                    k.box(3.053 * s, 0.267, 3.966 * t, 1.958, 0.162, 0.254, runway);
                    k.box(3.962 * s, 0.265, 3.085 * t, 0.242, 0.164, 1.874, runway);
                    taxi(s * 3.677, 0.283, t * 3.662, 0.067);
                    k.box(s * 2.987, 0.366, t * 3.939, 0.941, 0.078, 0.223, orange);
                    k.box(s * 3.934, 0.362, t * 2.985, 0.239, 0.081, 0.929, cream);
                }
            k.box(-2.967, 0.311, -2.691, 1.494, 0.311, 0.887, navy);
            k.box(-2.964, 0.437, -2.687, 1.156, 0.16, 0.805, mint);
            break;
        case 'mountain_airrace_checkpoint_arch':
            k.box(0.014, 5.748, 0.069, 4.232, 0.881, 0.396, navy);
            for (const s of sides) {
                k.strut(1.778 * s, 5.866, 0.037, 2.368 * s, 6.454, 0.045, 0.178, navy);
                k.box(s * 3.574, 0.509, -0.133, 1.195, 0.472, 1.253, runway);
                k.box(s * 3.573, 0.739, -0.134, 1.198, 0.165, 1.263, cream);
                k.box(s * 3.801, 0.207, -1.461, 2.334, 0.264, 2.686, steel);
                k.box(s * 3.806, 0.321, -2.726, 2.351, 0.114, 0.276, navy);
                k.box(s * 4.582, 0.823, -0.088, 0.222, 1.057, 0.261, runway);
                flag(4.657 * s, 0.274, -1.936, 0.136);
                taxi(3.116 * s, 0.298, -2.123, 0.128);
            }
            break;
        case 'premium_airport_fuel_station':
            k.box(0, 0.569, -4.878, 13.816, 0.329, 2.452, runway);
            k.box(0, 0.694, -5.973, 13.614, 0.137, 0.154, honey);
            for (const s of sides) {
                fuel(4.682 * s, 0.693, -4.777, 0.155);
                k.carve(roadCone, s * 3.417, 0.689, -5.147, 0.136);
                k.box(s * 4.247, 3.519, -4.542, 4.866, 0.248, 1.239, iris);
                k.box(s * 4.261, 3.525, -5.144, 4.898, 0.127, 0.139, glacier);
            }
            k.carve(compressor, 4.36, 5.591, 0.719, 0.229);
            k.carve(compressor, 4.347, 5.589, -1.461, 0.227);
            break;
        case 'radar_station':
            k.box(-5.884, 0.391, 2.012, 7.634, 0.413, 5.386, runway);
            k.box(-6.817, 1.513, 1.936, 4.468, 1.985, 3.941, steel);
            k.box(-6.812, 2.553, 1.927, 4.709, 0.238, 4.118, cream);
            k.panes(-6.812, 1.769, -0.094, 3.266, 0.728, 4, navy, glass);
            k.carve(surveyArray, -7.229, 2.611, 1.643, 0.168);
            k.carve(compressor, -4.041, 0.549, 2.512, 0.19);
            k.box(0, 0.279, -5.339, 20.79, 0.195, 2.278, runway);
            for (const s of sides) {
                taxi(s * 8.166, 0.308, -5.998, 0.146);
                k.box(s * 5.129, 0.368, -5.369, 7.284, 0.049, 0.189, honey);
            }
            break;
        case 'retro_airfield_neon_hangar_sign':
            k.box(0.031, 2.74, -1.771, 6.984, 0.306, 1.279, navy);
            k.box(0, 2.717, -2.371, 6.964, 0.119, 0.168, 0xff7995);
            k.carve(popMachine, -3.574, 0.666, -2.117, 0.125);
            k.carve(snackMachine, -2.479, 0.665, -2.113, 0.119);
            bench(2.615, 0.688, -2.049, 0.139);
            break;
        case 'retro_aviation_sign_pylon':
            k.box(0, 7.258, -0.077, 2.924, 0.928, 0.245, navy);
            k.box(0, 6.832, -0.049, 2.942, 0.227, 0.303, orange);
            k.box(0, 1.071, 0, 1.653, 1.238, 1.698, navy);
            k.box(0, 1.629, 0, 1.746, 0.23, 1.735, orange);
            for (const s of sides) {
                taxi(2.534 * s, 0.397, -0.754, 0.108);
                k.carve(planter(iris, orange), 1.834 * s, 0.413, 0.37, 0.129);
            }
            break;
        case 'runway_approach_array':
            for (const s of sides) {
                k.box(9.98 * s, 0.231, 0, 0.549, 0.127, 28.332, cream);
                for (let i = 0; i < 5; i++) {
                    const z = -12.373 + i * 6.179;
                    taxi(10.012 * s, 0.261, z, 0.146);
                    k.box(9.946 * s, 0.298, z + 1.347, 0.59, 0.127, 0.214, i < 2 ? orange : glacier);
                }
            }
            k.carve(toolCabinet, 6.674, 0.193, 12.654, 0.181);
            break;
        case 'runway_light_tower':
            k.box(0.016, 11.864, 0.024, 4.918, 0.362, 2.426, steel);
            k.rails(-2.366, 11.987, 1.166, 2.367, 1.166, 0.897, 6, navy);
            k.box(0, 14.221, 0, 0.226, 2.957, 0.228, steel);
            k.box(0, 11.913, -1.197, 4.984, 0.151, 0.133, honey);
            for (const s of sides) {
                k.strut(1.035 * s, 10.17, 0, 2.213 * s, 11.877, 0, 0.212, scarlet);
                k.box(s * 1.763, 0.631, -0.027, 0.534, 0.473, 2.337, runway);
                k.carve(marker(scarlet), s * 2.114, 14.417, 0.127, 0.101);
            }
            k.carve(compressor, 1.734, 0.47, -1.673, 0.137);
            break;
        case 'runway_retractable_bollards':
            k.box(0, 0.351, 0, 7.467, 0.296, 0.731, runway);
            for (let i = 0; i < 7; i++) {
                const x = ((i - 3) * 3.4) / 3;
                k.box(x, 0.533, 0, 0.697, 0.149, 0.714, steel);
                k.joint('retractable_post_' + i);
                k.box(x, 1.678, 0, 0.448, 0.166, 0.436, navy);
                k.box(x, 1.761, 0, 0.291, 0.084, 0.296, i % 2 ? lamp : glacier);
                k.joint();
            }
            break;
        case 'runway_segmented_lighting_gate':
            for (let i = 0; i < 10; i++) {
                k.joint('segmented_light_' + i);
                const x = (i - 4.5) * 0.7;
                k.box(x, 5.466, -0.219, 0.582, 0.361, 0.11, navy);
                k.box(x, 5.45, -0.292, 0.458, 0.212, 0.092, i === 0 || i === 9 ? orange : glacier);
                k.box(x, 5.419, 0.311, 0.397, 0.151, 0.106, lamp);
            }
            k.joint();
            for (const s of sides) {
                k.box(s * 3.614, 0.445, 0, 0.675, 0.479, 0.73, navy);
                k.box(s * 3.618, 0.704, 0, 0.663, 0.142, 0.713, mint);
                k.box(s * 3.617, 2.993, 0, 0.171, 4.662, 0.284, steel);
            }
            break;
        case 'sky_race_finish_arch':
            for (const s of sides) {
                k.box(s * 3.39, 0.452, -0.623, 0.972, 0.792, 0.835, navy);
                k.box(s * 3.388, 0.872, -0.621, 0.998, 0.227, 0.876, orange);
                k.box(s * 3.399, 5.118, -0.862, 0.594, 0.818, 0.256, iris);
                for (let j = 0; j < 3; j++) k.box(s * 3.402, 4.927 + j * 0.219, -0.997, 0.426, 0.114, 0.129, glacier);
                flag(3.766 * s, 7.181, 0.017, 0.085);
            }
            for (let j = 0; j < 16; j++) k.box((j - 7.5) * 0.388, 5.96, -0.687, 0.389, 0.379, 0.297, j % 2 ? navy : cream);
            break;
        case 'split_flap_departure_board':
            runwayBoard(k, true);
            for (const y of [3.93, 4.96, 5.983]) k.box(0, y, 0.034, 7.741, 0.053, 0.123, steel);
            k.carve(wingIcon, 0, 2.44, -0.375, 0.072);
            break;
        case 'terminal_departure_portal':
            k.box(4.018, 6.398, 1.227, 0.544, 4.022, 0.586, steel);
            k.box(4.025, 8.106, 1.236, 1.934, 0.586, 1.742, steel);
            k.box(4.023, 8.385, 1.239, 1.985, 0.108, 1.772, navy);
            k.box(0, 0.624, -4.913, 17.239, 0.432, 2.446, steel);
            k.box(0, 0.774, -6.029, 16.831, 0.217, 0.251, runway);
            for (const s of sides) {
                k.box(4.392 * s, 3.567, -4.682, 7.527, 0.324, 1.791, navy);
                k.box(4.39 * s, 3.544, -5.564, 7.553, 0.179, 0.196, glacier);
                k.box(7.705 * s, 2.091, -5.318, 0.231, 2.862, 0.242, steel);
                k.box(s * 8.786, 0.98, -0.195, 0.571, 1.186, 0.62, steel);
                gate(2.012 * s, 0.787, -4.974, 0.142);
                k.carve(chevrons, 5.711 * s, 3.197, -5.696, 0.116, s > 0 ? Math.PI : 0);
            }
            luggage(4.884, 0.81, -5.029, 0.183);
            bench(-5.169, 0.782, -4.957, 0.194);
            k.carve(wingIcon, 0, 4.426, -4.251, 0.181);
            break;
        case 'terminal_wayfinding_totem_set':
            for (let i = -1; i <= 1; i++) {
                k.box(2.931 * i, 0.52, 0.048, 1.273, 0.438, 1.114, navy);
                k.box(2.932 * i, 0.712, 0.045, 1.324, 0.124, 1.122, [orange, glacier, mint][i + 1]);
            }
            bench(0.143, 0.307, -1.591);
            luggage(3.063, 0.306, -1.747, 0.139);
            gate(-3.411, 0.313, -1.496, 0.12);
            break;
        case 'tri_vision_billboard':
            runwayBoard(k, true);
            for (const s of sides) k.box(2.343 * s, 3.092, 0, 1.314, 0.318, 0.377, iris);
            break;
        case 'warning_bollard':
            k.box(0, 0.616, 0, 1.435, 0.172, 1.421, steel);
            for (const s of sides) {
                k.box(0.413 * s, 0.734, -0.661, 0.321, 0.139, 0.113, orange);
                k.box(0.396 * s, 2.147, 0, 0.104, 2.872, 0.14, navy);
            }
            k.box(0, 3.55, 0, 0.796, 0.224, 0.779, navy);
            k.box(0, 3.731, 0, 0.607, 0.219, 0.604, orange);
            k.box(0, 3.856, 0, 0.419, 0.09, 0.412, lamp);
            break;
        case 'waypoint_chevron':
            for (let j = 0; j < 3; j++) k.carve(arrowHousing, -1.078 + j * 2.018, 1.848, 0.024, 0.169);
            break;
        default:
            return false;
    }
    return true;
}
