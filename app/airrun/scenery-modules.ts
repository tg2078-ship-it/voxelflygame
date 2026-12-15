import {
    type Joinery,
    blue,
    carbon,
    cedar,
    cream,
    glass,
    honey,
    jade,
    lamp,
    nickel,
    scarlet,
    sides,
    steel,
    tile,
} from './scenery-joinery';
import { marker, planter, bollard, dockGoods } from './voxel-crafts';
import { compressor, platformSeat, roadCone, toolCabinet } from './voxel-fixtures';
import { chevrons, glacier, iris, navy, orange, pitCart, runwayLamp, wingIcon } from './voxel-racing';
import { bracket, celadon, cinnabar, gilt, lantern, lotusMedallion, malachite } from './voxel-palace';
import { diverter, hoistMotor, landingSignal, pressureGauge, serviceReel, switchbox } from './voxel-industry';

function slidingDoors(k: Joinery, wide: boolean) {
    const z = wide ? -6.531 : -0.386;
    const half = wide ? 7.458 : 5.862;
    for (const s of sides) {
        k.joint((wide ? 'door_' : 'hangar_door_') + (s < 0 ? 'left' : 'right'));
        const cx = 0.503 * half * s;
        k.box(cx, 2.872, z, 0.984 * half, 0.692, 0.131, wide ? iris : tile);
        k.box(cx, 2.553, z - 0.061, 0.973 * half, 0.123, 0.09, wide ? glacier : honey);
        k.box(s * 0.311, 3.597, z, 0.172, 6.001, 0.209, steel);
        k.box(s * 0.311, 1.336, z - 0.107, 0.185, 0.739, 0.107, orange);
        for (let i = 0; i < 3; i++) {
            const x = s * (0.231 + 0.272 * i) * half;
            k.panes(x, 4.664, z, half * 0.218, 0.842, 2, steel, glass);
            k.box(x, 1.134, z, 0.971, 0.269, 0.128, navy);
            for (let j = -1; j <= 1; j++) k.box(x + j * 0.243, 1.151, z - 0.059, 0.092, 0.184, 0.072, nickel);
        }
        k.carve(chevrons, cx, 2.659, z - 0.114, 0.069, s > 0 ? Math.PI : 0);
        k.joint();
        const px = s * (half + 0.571);
        k.box(px, 3.581, z + 0.046, 0.654, 6.588, 0.734, navy);
        k.box(px, 3.612, z - 0.333, 0.219, 6.376, 0.141, wide ? orange : iris);
        k.carve(landingSignal, px, 6.721, z, 0.111);
        if (wide) {
            k.box(s * 8.413, 0.076, -5.746, 2.398, 0.278, 3.069, steel);
            k.carve(roadCone, s * 8.836, 0.184, -6.735, 0.17);
            k.carve(serviceReel, s * 8.496, 0.204, -5.311, 0.133);
        }
    }
    k.box(0, 7.396, z + 0.131, 2 * half + 2.112, 0.603, 0.366, tile);
    k.box(0, 7.173, z - 0.061, 2 * half - 0.263, 0.089, 0.164, lamp);
    k.carve(wingIcon, 0, 6.9, z - 0.206, wide ? 0.135 : 0.094);
}

function doubleDoors(k: Joinery, large: boolean) {
    const x = large ? 1.204 : 1.067,
        y = large ? 2.748 : 2.073;
    for (const s of sides) {
        k.joint((large ? 'door_' : 'door_leaf_') + s);
        const z = large ? -0.437 : -0.449;
        k.box(x * s, y, z, 2 * x - 0.134, 0.546, 0.157, large ? tile : steel);
        k.box(x * s, y - 0.235, z - 0.085, 2 * x - 0.189, 0.092, 0.105, honey);
        k.carve(chevrons, x * s, y - 0.19, z - 0.137, 0.064, s > 0 ? Math.PI : 0);
        if (!large)
            for (const height of [0.661, 2.861]) {
                k.box(1.043 * s, height, -0.294, 1.891, 0.116, 0.302, navy);
            }
        k.box(0.182 * s, y, z - 0.084, 0.211, 1.012, 0.183, nickel);
        k.box(0.172 * s, y, z - 0.161, 0.166, 0.726, 0.126, carbon);
        for (const t of sides) {
            const px = s * (x * 2 - 0.327),
                py = y + t * (large ? 1.53 : 1.082);
            k.box(px, py, z + 0.072, 0.492, 0.317, 0.414, carbon);
            k.box(px, py, z - 0.14, 0.271, 0.218, 0.141, orange);
        }
        k.joint();
        k.box(s * (x * 2 + 0.523), y, -0.494, 0.257, 2 * y - 0.818, 0.163, steel);
        for (let j = 0; j < 3; j++)
            k.box(s * (x * 2 + 0.523), y + 0.371 * j, -0.609, 0.272, 0.171, 0.098, j === 0 ? scarlet : glacier);
    }
    k.carve(switchbox, large ? 3.319 : 2.971, 0.301, -1.184, large ? 0.128 : 0.108);
}

function leaf(k: Joinery, type: 'ramp' | 'dock' | 'bridge') {
    const [w, y, d, accent, inset] =
        type === 'ramp'
            ? [2.352, 1.094, 1.042, orange, 2.987]
            : type === 'dock'
              ? [1.806, 1.096, 1.369, jade, 2.369]
              : [2.635, 1.799, 1.659, iris, 3.491];
    k.joint('bridge_leaf_0');
    for (const s of sides) {
        k.box(0, y - 0.231, d * s, w * 1.986, 0.394, 0.205, tile);
        k.box(0.011, y - 0.187, d * 1.043 * s, w * 1.961, 0.137, 0.166, accent);
        k.box(0, y + 0.861, d * s, w * 1.993, 0.126, 0.155, accent);
        for (let i = -2; i <= 2; i++) {
            k.box(i * w * 0.468, y + 0.371, s * d, 0.114, 1.062, 0.132, steel);
            k.box(i * w * 0.468, y + 0.912, s * d, 0.122, 0.117, 0.152, cream);
        }
    }
    k.joint();
    for (const s of sides) {
        k.box(s * inset, 0.318, 0, 0.947, 0.269, 2 * d + 2.17, steel);
        k.carve(switchbox, inset * s, 0.423, -d - 0.636, 0.104);
        k.carve(landingSignal, inset * s, 0.415, d + 0.593, 0.121);
    }
}

function hoist(k: Joinery, wide: boolean) {
    const w = wide ? 4.033 : 1.932;
    k.joint('lift_carriage');
    for (const s of sides) {
        k.box(0, 1.068, 1.662 * s, 2.022 * w, 0.254, 0.266, steel);
        k.box(0, 1.084, 1.795 * s, 2.002 * w, 0.136, 0.174, honey);
        for (let i = -1; i <= 1; i++) k.box(0.675 * i * w, 1.082, 1.846 * s, 0.468, 0.187, 0.117, tile);
    }
    if (wide) {
        k.carve(toolCabinet, -2.851, 1.154, -0.239, 0.177);
        k.carve(hoistMotor, 2.978, 1.142, 0.437, 0.125);
    } else {
        k.carve(serviceReel, 0.993, 1.101, 0.552, 0.148);
        k.carve(diverter, -0.862, 1.101, -1.178, 0.147);
    }
    k.joint();
    for (const s of sides) {
        k.box(s * (w + 0.192), 7.925, -0.023, 0.916, 0.298, 4.258, tile);
        k.box(s * (w + 0.19), 7.979, -2.182, 0.819, 0.148, 0.234, orange);
        k.carve(landingSignal, s * (w + 0.226), 8.002, -1.606, 0.097);
        k.box(s * (w + 0.093), 4.423, -1.62, 0.194, 6.246, 0.226, steel);
    }
    k.carve(hoistMotor, -w * 0.765, 7.754, 0.411, wide ? 0.155 : 0.113);
    k.joint('hoist_drum');
    for (const s of sides) k.box(s * (wide ? 1.976 : 1.069), 8.113, 0.19, 0.201, 1.098, 1.046, scarlet);
    k.joint();
}

function arch(k: Joinery, kind: 'canopy' | 'atrium' | 'tunnel') {
    const [x, z, base, y, c] =
        kind === 'canopy'
            ? [2.706, 2.571, 0.287, 4.157, jade]
            : kind === 'atrium'
              ? [3.064, 3.38, 0.081, 5.473, iris]
              : [2.691, 2.539, 0.284, 4.03, steel];
    for (const s of sides) {
        k.box(x * s, base + 0.183, 0, 0.482, 0.472, 2 * z + 0.241, c);
        k.box(x * s, base + 0.426, 0, 0.487, 0.084, 2 * z + 0.238, nickel);
        k.box(x * s, base + 1.316, 0, 0.238, 0.217, 2 * z + 0.164, c);
        for (const t of sides) {
            k.box(x * s, base + 0.948, z * t, 0.456, 1.921, 0.451, tile);
            k.box(x * s, base + 1.596, z * t, 0.495, 0.253, 0.501, kind === 'tunnel' ? orange : glacier);
            k.box(x * s, base + 1.138, z * t, 0.493, 0.143, 0.48, cream);
        }
    }
    k.box(0, y, 0, 0.748, 0.206, 2 * z + 0.143, c);
    for (let i = -1; i <= 1; i++) k.box(0, y - 0.116, i * z * 0.674, 0.319, 0.143, 1.359, lamp);
    if (kind === 'atrium') {
        k.carve(platformSeat, 2.558, 0.093, -0.047, 0.142, Math.PI / 2);
        for (const s of sides) k.carve(planter(steel, s > 0 ? orange : scarlet), -2.37, 0.083, s * 2.179, 0.133);
    } else if (kind === 'canopy') {
        k.carve(planter(jade, cream), 3.214, 0.284, 0.426, 0.143);
        k.carve(planter(blue, scarlet), -3.191, 0.273, -0.417, 0.139);
    } else {
        // Masonry fills the haunches between the barrel and the upper road.
        for (const s of sides) {
            for (let j = 0; j < 5; j++) {
                const x = 0.49 + j * 0.49,
                    h = 0.238 + 0.096 * j * j;
                k.box(x * s, 4.519 - h * 0.5, -0.142, 0.531, h, 4.949, j % 2 ? 0x686d72 : 0x88867e);
            }
            k.box(s * 2.537, 4.602, 0.011, 0.519, 0.381, 5.632, tile);
            k.box(s * 2.542, 4.676, 0.011, 0.34, 0.249, 5.638, honey);
            k.rails(s * 2.548, 4.755, -2.681, s * 2.548, 2.681, 0.594, 6, steel);
            for (const t of sides) k.box(s * 2.513, 3.167, t * 2.444, 0.473, 2.648, 0.424, steel);
        }
        k.box(0, 4.658, 0, 4.616, 0.121, 5.596, 0x414751);
        for (let j = -2; j <= 2; j++) k.box(0, 4.738, 1.084 * j, 0.156, 0.043, 0.721, cream);
        for (let i = -1; i <= 1; i++) k.box(0, 3.82, i * 1.797, 0.423, 0.324, 0.236, steel);
        k.carve(switchbox, 3.365, 0.281, -1.626, 0.104);
        k.carve(serviceReel, -3.334, 0.274, 1.466, 0.117);
    }
}

export function modules(k: Joinery) {
    const id = k.meta.id;
    const dial = (x: number, y: number, z: number, d = 0.087) => k.carve(pressureGauge, x, y, z, d);
    const panel = (x: number, y: number, z: number, d = 0.111) => k.carve(switchbox, x, y, z, d);
    const reel = (x: number, y: number, z: number, d = 0.131) => k.carve(serviceReel, x, y, z, d);
    const motor = (x: number, y: number, z: number, d = 0.122) => k.carve(hoistMotor, x, y, z, d);
    switch (id) {
        case 'articulated_access_ramp':
            leaf(k, 'ramp');
            break;
        case 'dock_leveler_module':
            leaf(k, 'dock');
            break;
        case 'glass_canopy_portal':
            arch(k, 'canopy');
            break;
        case 'hangar_door_module':
        case 'hero_airfield_hangar':
            slidingDoors(k, id === 'hero_airfield_hangar');
            break;
        case 'hinged_bulkhead_airlock':
        case 'modular_two_leaf_pressure_door':
            doubleDoors(k, id === 'hinged_bulkhead_airlock');
            break;
        case 'hydraulic_scissor_lift':
            k.joint('lift_platform');
            k.box(0, 1.867, -1.272, 4.512, 0.22, 0.211, tile);
            k.box(0, 1.92, -1.359, 4.402, 0.079, 0.166, orange);
            k.carve(toolCabinet, 1.274, 2.017, 0.157, 0.115);
            k.carve(landingSignal, 1.759, 2.883, 0.231, 0.078);
            k.joint();
            k.carve(compressor, -2.63, 0.327, -1.391, 0.117);
            panel(-2.641, 0.288, 1.286, 0.102);
            for (const s of sides) k.box(0, 0.767, s * 0.812, 3.953, 0.207, 0.281, steel);
            break;
        case 'industrial_chain_hoist':
        case 'modular_lift_platform_cage':
            hoist(k, id === 'modular_lift_platform_cage');
            break;
        case 'industrial_service_balcony':
            for (const s of sides) {
                k.box(0, 3.324, 2.033 * s, 5.972, 0.321, 0.274, tile);
                k.box(0, 3.367, 2.159 * s, 5.967, 0.089, 0.184, honey);
                k.box(s * 2.829, 1.817, 1.871, 0.392, 3.127, 0.394, steel);
                k.strut(s * 2.836, 2.023, 1.858, s * 2.832, 3.326, 0.566, 0.194, steel);
            }
            reel(-2.118, 3.489, 0.923, 0.129);
            k.carve(toolCabinet, -0.621, 3.497, 0.883, 0.143);
            motor(-1.835, 0.298, -1.214, 0.162);
            k.carve(roadCone, 1.97, 0.293, -2.86, 0.143);
            break;
        case 'modular_arched_viaduct_span':
            k.box(0, 5.407, 0.003, 10.143, 0.697, 3.384, 0x806e59);
            k.box(0, 5.678, 0, 10.168, 0.213, 3.487, 0x505361);
            for (const s of sides) {
                k.box(0, 5.431, 1.636 * s, 10.167, 0.587, 0.371, 0xb39575);
                k.box(0, 5.713, 1.718 * s, 10.171, 0.109, 0.381, 0x705441);
                k.box(0, 1.869, s * 1.726, 8.611, 0.192, 0.223, tile);
                for (let j = -1; j <= 1; j++) {
                    k.box(j * 2.187, 1.865, s * 1.729, 0.663, 0.24, 0.269, steel);
                    k.box(j * 2.187, 1.841, s * 1.846, 0.331, 0.134, 0.067, honey);
                }
                for (let j = 0; j < 5; j++) {
                    const x = (1.377 + 0.582 * j) * s;
                    const h = 0.148 + 0.109 * j * j;
                    k.box(x, 5.088 - h * 0.5, 0.015, 0.622, h, 3.189, j % 2 ? 0xaf9072 : 0xc3a481);
                }
                k.box(0, 4.897, s * 1.739, 10.132, 0.292, 0.406, 0x756456);
                k.box(0, 5.039, s * 1.736, 10.138, 0.134, 0.441, 0xb99f7c);
                k.box(0, 5.924, s * 0.683, 10.139, 0.133, 0.137, steel);
                k.box(s * 4.224, 1.271, 0, 1.438, 0.398, 3.448, steel);
                k.box(s * 4.226, 0.537, 0, 1.693, 0.831, 3.671, 0x706972);
                for (const t of sides) {
                    k.box(4.197 * s, 1.949, 1.659 * t, 0.884, 1.157, 0.226, 0xb39673);
                    k.box(s * 4.197, 2.486, t * 1.715, 1.049, 0.311, 0.366, 0x7b6755);
                }
            }
            for (let i = -7; i <= 7; i++) k.box(0.68 * i, 5.812, 0, 0.221, 0.141, 2.148, cedar);
            break;
        case 'modular_curved_stone_retaining_wall':
            for (let i = -4; i <= 4; i++) {
                const x = i * 0.936,
                    z = 0.911 - 0.076 * x * x;
                // A masonry chair recedes into the curved coping, so the
                // perpendicular stone blocks always meet the wall behind.
                k.box(x, 1.541, z + 0.245, 0.992, 3.014, 0.597, 0x897a70);
                k.box(x, 0.124, z, 1.184, 0.557, 1.141, 0x625c5c);
                k.box(x, 3.116, z, 1.165, 0.287, 1.137, 0x786258);
                k.box(x, 3.245, z + 0.023, 1.098, 0.151, 1.106, 0xc8af8b);
                if (i % 2 === 0) {
                    k.box(x, 1.554, z - 0.146, 0.634, 2.843, 0.762, 0x917968);
                    for (const y of [1.192, 2.193]) k.box(x, y, z - 0.145, 0.681, 0.123, 0.799, 0xcdb18b);
                    k.box(x, 2.853, z - 0.359, 0.756, 0.246, 0.791, 0xc6b199);
                    k.box(x, 0.607, z - 0.333, 0.848, 0.61, 0.82, 0x746053);
                }
            }
            break;
        case 'modular_glass_atrium_segment':
            arch(k, 'atrium');
            break;
        case 'modular_korean_tiled_corner':
            for (const s of sides) {
                k.box(0, 2.538, 2.238 * s, 4.968, 0.31, 0.301, malachite);
                k.box(0, 2.409, 2.238 * s, 4.951, 0.108, 0.338, cinnabar);
                k.box(0, 2.597, 2.238 * s, 4.958, 0.065, 0.343, celadon);
                for (const t of sides) k.carve(bracket, 1.714 * t, 2.023, 2.244 * s, 0.073);
                k.carve(lantern, 1.831 * s, 0.37, -2.269, 0.112, s > 0 ? Math.PI : 0);
            }
            k.box(0, 2.373, -2.342, 1.449, 0.762, 0.193, malachite);
            k.box(0, 2.017, -2.35, 1.525, 0.121, 0.237, gilt);
            k.carve(lotusMedallion, 0, 2.085, -2.514, 0.066);
            break;
        case 'modular_pier_pile_cap':
            for (const s of sides) {
                k.box(0, 3.184, 2.237 * s, 6.126, 0.37, 0.348, cedar);
                k.box(0, 3.274, 2.411 * s, 6.124, 0.111, 0.091, nickel);
                for (const t of sides) {
                    k.box(s * 2.494, 2.989, t * 2.153, 0.48, 0.921, 0.685, carbon);
                    k.box(s * 2.492, 3.129, t * 2.178, 0.493, 0.136, 0.708, honey);
                }
                k.carve(bollard(orange), 2.614 * s, 3.417, -1.626, 0.133);
            }
            k.carve(dockGoods('corks'), -1.307, 3.426, 0.932, 0.118);
            break;
        case 'modular_roller_bridge_deck':
            k.joint('roller_deck_load');
            for (const s of sides) {
                k.box(s * 0.766, 1.679, -2.388, 0.107, 0.673, 1.871, navy);
                k.box(s * 0.766, 2.028, -2.391, 0.108, 0.092, 1.843, honey);
            }
            k.box(0, 1.641, -3.331, 0.738, 0.351, 0.101, cream);
            k.box(0.088, 1.657, -3.406, 0.443, 0.143, 0.053, steel);
            k.joint();
            for (const s of sides) k.box(s * 1.576, 1.12, 0, 0.179, 0.174, 8.611, orange);
            motor(1.729, 0.461, 2.176, 0.099);
            break;
        case 'modular_service_hydraulic_jack':
            k.joint('hydraulic_piston');
            k.box(0, 2.261, 0.011, 1.918, 0.206, 1.767, steel);
            for (const s of sides) k.box(0, 2.321, 0.943 * s, 1.967, 0.117, 0.188, carbon);
            k.joint();
            for (const s of sides) for (const t of sides) k.box(s * 1.494, 0.369, t * 1.39, 0.299, 0.268, 0.289, steel);
            k.drum(0, 0.323, 0, 0.967, 0.211, tile, 1, 12);
            k.drum(0, 0.497, 0, 0.902, 0.131, scarlet, 1, 12);
            panel(-1.395, 0.289, -1.014, 0.102);
            reel(1.303, 0.308, 0.933, 0.099);
            break;
        case 'modular_telescopic_loading_arm':
            k.drum(0, 0.427, 0, 0.991, 0.345, steel, 0.89, 12);
            panel(2.093, 0.481, 1.322);
            motor(-1.831, 0.424, -1.144);
            k.joint('loading_arm_yaw');
            k.box(0, 2.264, -0.443, 1.034, 0.529, 0.658, tile);
            k.box(0, 2.313, -0.461, 1.046, 0.161, 0.711, orange);
            k.joint('loading_arm_extension');
            k.box(0.011, 2.203, -3.471, 0.731, 0.592, 0.462, steel);
            k.box(0.013, 2.177, -3.612, 0.746, 0.625, 0.147, tile);
            k.joint('loading_arm_tip');
            k.box(0, 1.159, -4.889, 0.481, 0.366, 0.409, honey);
            k.box(0, 1.159, -4.901, 0.494, 0.15, 0.43, carbon);
            k.joint();
            break;
        case 'pipe_elbow_module':
            k.band(2.851, 2, -3.421, 0.957, 0.184, navy, false, 16);
            k.band(-3.473, 2, 2.857, 0.957, 0.183, navy, true, 16);
            for (const s of sides) {
                k.box(s * 2.513, 1.391, -s * 2.466, 0.946, 0.634, 0.941, steel);
                k.box(s * 2.517, 1.168, -s * 2.464, 1.208, 0.261, 1.212, tile);
            }
            k.box(2.097, 2.816, 1.964, 0.52, 0.361, 0.717, blue);
            dial(2.091, 3.078, 1.946, 0.069);
            break;
        case 'pipe_manifold_assembly':
            for (const x of [-2, 0, 2]) {
                k.box(x, 0.674, -1.834, 1.268, 0.776, 0.478, steel);
                k.box(x, 0.573, -1.836, 1.352, 0.117, 0.51, orange);
                dial(x, 1.857, -1.684, 0.074);
                k.box(x, 1.643, -1.697, 0.231, 0.691, 0.237, jade);
            }
            k.box(0, 1.307, 0.417, 0.318, 1.982, 0.421, steel);
            panel(3.29, 0.314, -2.267, 0.116);
            motor(-0.094, 0.314, 2.662);
            break;
        case 'retractable_road_barrier':
            for (let i = 0; i < 7; i++) {
                const x = ((i - 3) * 3.4) / 3;
                k.box(x, 0.318, 0, 0.751, 0.244, 0.762, steel);
                k.joint('retractable_post_' + i);
                k.box(x, 1.572, 0, 0.461, 0.12, 0.472, orange);
                k.box(x, 1.718, 0, 0.312, 0.09, 0.305, lamp);
                k.joint();
            }
            for (const s of sides) {
                k.box(0, 0.209, 1.984 * s, 7.711, 0.249, 0.311, steel);
                k.box(0, 0.329, 1.985 * s, 7.657, 0.044, 0.134, cream);
                panel(4.146 * s, 0.256, -1.291 * s, 0.099);
            }
            break;
        case 'riveted_tunnel_segment':
            arch(k, 'tunnel');
            break;
        case 'rotating_pipe_valve':
            k.joint('valve_handwheel');
            k.box(0.012, 2.749, 1.591, 0.331, 0.287, 0.343, scarlet);
            for (const s of sides) {
                k.box(0.659 * s, 2.769, 1.604, 0.238, 0.185, 0.324, orange);
                k.box(0.004, 2.759, 1.601 + 0.662 * s, 0.322, 0.156, 0.244, orange);
            }
            k.joint();
            k.box(0.016, 2.122, 1.618, 0.274, 1.254, 0.265, steel);
            k.box(0, 1.782, 1.118, 0.238, 0.312, 1.299, navy);
            k.box(0, 1.926, -0.356, 0.454, 1.596, 1.442, steel);
            dial(0.016, 3.041, -1.134, 0.091);
            k.box(0, 2.713, -1.119, 0.354, 0.431, 0.442, jade);
            panel(2.942, 0.286, -2.319);
            reel(-2.794, 0.288, 2.261);
            break;
        case 'service_stair_module':
            k.box(0, 3.612, -2.861, 4.335, 0.257, 3.847, tile);
            for (const s of sides) {
                k.box(2.043 * s, 3.743, -2.875, 0.207, 0.283, 3.743, honey);
                k.box(1.469 * s, 1.994, -3.882, 0.259, 3.828, 0.251, steel);
                k.strut(1.479 * s, 1.881, -3.819, 1.494 * s, 3.661, -2.238, 0.169, steel);
                k.carve(landingSignal, s * 1.884, 3.819, -4.379, 0.097);
            }
            k.carve(pitCart, 1.166, 3.833, -2.635, 0.128);
            break;
        case 'storm_drain_module':
            for (const s of sides) {
                k.box(4.359 * s, 1.221, -2.202, 1.261, 2.066, 0.734, steel);
                k.box(4.366 * s, 1.621, -2.541, 0.866, 0.907, 0.214, navy);
                for (let i = -1; i <= 1; i++) k.box(s * 4.366, 1.614 + i * 0.221, -2.668, 0.613, 0.077, 0.102, glacier);
                k.box(4.229 * s, 2.353, -0.031, 1.754, 0.151, 4.916, 0x8a8884);
                k.carve(diverter, s * 4.442, 2.419, -0.875, 0.086);
            }
            break;
        case 'structural_truss_corner':
            for (const s of sides) {
                k.box(s * 1.873, 0.544, 0, 0.679, 0.481, 4.193, steel);
                k.box(s * 1.881, 0.684, -1.841, 0.732, 0.269, 0.733, honey);
                k.box(s * 1.48, 4.772, 0, 0.183, 0.233, 2.762, scarlet);
                k.carve(marker(scarlet), s * 1.204, 5.775, -0.878, 0.082);
            }
            motor(2.801, 0.346, 1.413, 0.129);
            reel(-2.641, 0.355, -1.236);
            break;
        case 'telescopic_bridge_module':
            leaf(k, 'bridge');
            break;
        case 'turntable_floor_module':
            k.drum(0, 0.224, 0, 2.144, 0.481, tile, 1, 16);
            k.drum(0, 0.539, 0, 2.337, 0.163, steel, 1, 16);
            k.drum(0, 0.648, 0, 1.741, 0.447, carbon, 1, 16);
            k.joint('carousel_drive');
            k.drum(0, 1.291, 0, 0.647, 0.406, navy, 0.81, 12);
            k.drum(0, 1.656, 0, 0.412, 0.132, orange, 1, 12);
            for (let i = 0; i < 8; i++) {
                const a = (i * Math.PI) / 4;
                k.box(1.98 * Math.sin(a), 1.237, 1.98 * Math.cos(a), 0.49, 0.184, 0.467, i % 2 ? orange : cream, a);
            }
            k.joint();
            for (const s of sides) {
                k.carve(runwayLamp, 3.812 * s, 0.278, -2.828, 0.118);
                k.box(0, 0.304, s * 2.931, 6.744, 0.091, 0.112, honey);
            }
            panel(-3.707, 0.287, 0.437, 0.122);
            break;
        default:
            return false;
    }
    return true;
}
