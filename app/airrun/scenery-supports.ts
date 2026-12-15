import { type Joinery, carbon, cedar, copper, honey, jade, lamp, nickel, sides, steel, tile } from './scenery-joinery';

// Braces for native islands found in the posed model. Keep each bracket
// under the assembly it belongs to so that the moving clearances are real.
function loader(k: Joinery) {
    const trim = k.meta.id === 'hay_loader_forklift' ? jade : honey;
    k.joint('vehicle_drive');
    k.box(0, 2.857, -0.062, 1.883, 0.199, 1.316, steel);
    k.box(0, 3.919, -0.121, 1.263, 0.21, 0.881, tile);
    k.box(0, 3.802, -0.118, 1.311, 0.116, 0.911, trim);
    for (const s of sides) {
        k.strut(0.824 * s, 2.878, 0.413, 0.514 * s, 3.842, 0.194, 0.123, carbon);
        k.strut(0.821 * s, 2.879, -0.626, 0.514 * s, 3.846, -0.441, 0.122, carbon);
        k.box(0.357 * s, 3.834, -0.596, 0.397, 0.234, 0.166, carbon);
        k.box(0.349 * s, 3.861, -0.684, 0.285, 0.146, 0.092, lamp);
    }
    for (const z of [-0.026, 0.622]) {
        k.box(-1.304, 0.723, z, 0.201, 0.582, 0.119, steel);
        k.box(-1.146, 0.937, z, 0.518, 0.113, 0.116, nickel);
    }
    k.box(0, 1.623, -0.609, 0.087, 0.426, 0.091, carbon);
    k.box(0.974, 2.141, 0.387, 0.109, 1.458, 0.184, trim);
    if (k.meta.id === 'hay_loader_forklift') {
        k.joint('lifting_fork');
        for (const s of sides) k.box(0.732 * s, 0.748, -2.603, 0.229, 0.321, 0.597, trim);
    }
    k.joint();
}

function drumMount(k: Joinery) {
    k.joint();
    // Winches turn around X. Fixed cheek plates carry the journals with
    // a gap for the cable and the moving gate below.
    for (const s of sides) {
        k.box(0.986 * s, 5.801, 0.009, 0.199, 0.799, 0.631, steel);
        k.box(0.982 * s, 5.491, 0.006, 0.396, 0.166, 0.841, tile);
        k.strut(0.724 * s, 6.091, 0.009, 1.164 * s, 6.091, 0.009, 0.218, honey);
        k.box(1.106 * s, 6.059, 0.009, 0.115, 0.342, 0.354, carbon);
    }
}
function turntable(k: Joinery) {
    k.joint();
    const ore = k.meta.id === 'ore_sorting_turntable';
    if (ore)
        for (const s of sides)
            for (const t of sides) {
                k.box(1.623 * s, 0.342, 1.539 * t, 0.295, 0.511, 0.359, steel);
                k.box(1.623 * s, 0.264, 1.539 * t, 0.436, 0.188, 0.514, carbon);
            }
    k.drum(0, 0.157, 0, 0.814, 0.341, tile, 1.124, 12);
    k.drum(0, 0.441, 0, 0.746, 0.314, ore ? steel : carbon, 0.871, 12);
    k.drum(0, 0.581, 0, 0.741, 0.101, ore ? honey : nickel, 1.071, 12);
}

function tracker(k: Joinery) {
    const arctic = k.meta.id === 'polar_solar_tracker';
    const paint = arctic ? 0xf88b33 : jade;
    k.drum(0, 1.66, 0, 0.924, 0.286, tile, 1, 16);
    k.drum(0, 1.919, 0, 0.851, 0.266, nickel, 1, 16);
    k.joint('tracker_yaw');
    k.box(0, 2.145, 0, 2.446, 0.245, 0.574, steel);
    for (const s of sides) {
        k.box(1.184 * s, 2.331, 0, 0.384, 0.497, 0.443, carbon);
        k.box(1.184 * s, 2.329, 0.211, 0.411, 0.189, 0.103, paint);
        k.strut(0.482 * s, 2.141, 0, 1.17 * s, 3.067, 0, 0.167, nickel);
    }
    k.joint();
}

function bearings(k: Joinery) {
    k.joint();
    for (const s of sides) {
        const kiln = k.meta.id === 'desert_rotary_kiln';
        const x = kiln ? s * 1.687 : s * 1.95;
        if (kiln) {
            k.box(x, 0.423, 0, 0.676, 0.517, 2.833, 0xc78148);
            for (const d of sides) {
                k.box(x, 0.922, d * 0.748, 0.437, 1.077, 0.683, tile);
                k.strut(x, 0.591, d * 1.166, x, 1.728, d * 0.815, 0.332, steel);
                k.strut(x - 0.329, 1.619, d * 0.693, x + 0.329, 1.619, d * 0.693, 0.351, copper);
            }
        } else {
            k.box(x, 0.598, 2.378, 0.892, 0.318, 0.574, steel);
            k.box(s * 2.749, 1.606, 1.241, 0.244, 0.748, 0.292, steel);
            k.box(s * 2.303, 1.896, 1.233, 1.127, 0.251, 0.281, carbon);
            k.box(s * 2.742, 1.601, 1.238, 0.288, 0.152, 0.31, honey);
        }
    }
}

function entrance(k: Joinery) {
    const timber = k.meta.id === 'alpine_timber_lodge';
    const color = timber ? cedar : 0x8b4233;
    k.box(0.014, 0.344, -5.443, 2.836, 0.541, 1.122, color);
    k.box(0.013, 0.426, -4.996, 2.919, 0.533, 0.831, steel);
    k.box(0.009, 0.152, -6.267, 3.351, 0.321, 0.671, tile);
    k.box(0.017, 0.313, -6.073, 3.212, 0.242, 0.641, color);
    for (const s of sides) {
        k.box(s * 1.379, 0.639, -5.622, 0.149, 0.923, 0.149, steel);
        k.box(s * 1.379, 1.087, -5.622, 0.187, 0.203, 0.188, lamp);
        k.strut(s * 1.38, 0.569, -6.317, s * 1.38, 1.163, -5.401, 0.107, color);
    }
}

export function fitNativeSupports(k: Joinery) {
    k.joint();
    switch (k.meta.id) {
        case 'rooftop_solar_array':
        case 'polar_solar_tracker':
            tracker(k);
            break;
        case 'desert_rotary_kiln':
        case 'snowcat':
            bearings(k);
            break;
        case 'alpine_timber_lodge':
        case 'orchard_packing_shed':
            entrance(k);
            break;
        case 'polar_observatory_shutter':
            k.drum(0, 0.218, 0, 0.507, 1.109, tile, 0.579, 10);
            k.drum(0, 1.189, 0, 0.363, 0.329, copper, 1, 10);
            break;
        case 'glacier_core_drill':
            k.drum(0, 0.236, 0, 0.771, 0.414, steel, 0.993, 12);
            k.box(0, 5.245, 0, 1.991, 0.481, 0.656, steel);
            k.box(0, 5.467, 0, 1.367, 0.303, 0.811, honey);
            k.drum(0, 4.836, 0, 0.509, 0.351, tile, 1, 10);
            break;
        case 'recycling_jaw_crusher':
            for (const z of [-2.767, -1.622]) k.box(3.62, 0.537, z, 0.629, 0.728, 0.28, tile);
            k.box(3.675, 0.313, -2.178, 0.94, 0.27, 1.806, steel);
            break;
        case 'container_straddle_carrier':
            k.joint('vehicle_drive');
            for (const s of sides) {
                k.box(3.046 * s, 1.776, 1.301, 0.186, 0.713, 0.286, steel);
                k.box(3.043 * s, 1.518, 1.283, 0.374, 0.228, 0.354, carbon);
            }
            k.joint();
            break;
        case 'drydock_sliding_floodgate':
        case 'forest_spillway_sluice':
        case 'glacier_portcullis':
            drumMount(k);
            break;
        case 'village_merry_go_round':
        case 'pottery_wheel_workshop':
        case 'ice_sample_carousel':
        case 'ore_sorting_turntable':
            turntable(k);
            break;
        case 'hay_loader_forklift':
        case 'ore_transfer_loader':
            loader(k);
            break;
    }
}
