import {
    type Joinery,
    sides,
    blue,
    cedar,
    copper,
    cream,
    glass,
    honey,
    jade,
    lamp,
    nickel,
    scarlet,
    steel,
    tile,
} from './scenery-joinery';
import { bollard, dockGoods, marker, planter, seabird, storeSign, streetLamp, tradeStall, watchHut, windPine } from './voxel-crafts';

const salt = 0xd7dfce,
    orange = 0xf37733,
    ocean = 0x287f8b,
    tar = 0x253340;
function breakwater(k: Joinery, x: number, y: number, z: number, width: number, depth: number, seed: number) {
    // A foundation that breaks into smaller stones at the water line. The
    // top remains level with the supplied keeper's path.
    k.box(x, y - 0.332, z, width * 0.94, 0.63, depth * 0.873, 0x5b6264);
    k.box(x, y - 0.064, z, width * 0.974, 0.159, depth * 0.91, 0xb7b08b);
    const n = 9;
    for (const s of sides)
        for (let i = 0; i < n; i++) {
            const u = (i + 0.5) / n - 0.5,
                v = Math.sin((i + seed) * 31 + s * 6.42);
            const cx = x + width * 0.96 * u,
                cz = z + s * depth * (0.45 + v * 0.026);
            k.box(cx, y - 0.189 + v * 0.132, cz, width / n, 0.688, depth * 0.106, i % 3 ? 0x69716b : 0x59646b, 0.081 * v);
            if (k.fine && (i + seed) % 3 !== 2)
                k.box(
                    cx - 0.141,
                    y + 0.121 + v * 0.134,
                    cz,
                    (width / n) * 0.744,
                    0.178,
                    depth * 0.071,
                    i % 2 ? 0x829547 : 0x95906d,
                    0.119 * v
                );
            if (i > 0 && i < n - 1)
                k.box(
                    x + s * width * 0.467,
                    y - 0.218 + v * 0.117,
                    z + depth * u,
                    width * 0.094,
                    0.656,
                    (depth / n) * 1.034,
                    i % 2 ? steel : 0x77796c
                );
        }
}

export function wharves(k: Joinery) {
    const { id } = k.meta,
        f = k.fine;
    const pier = f ? 0.371 : 0.426;
    const goods = (type: Parameters<typeof dockGoods>[0], x: number, z: number, pitch: number, y = pier, yaw = 0, tint = honey) =>
        k.carve(dockGoods(type, tint), x, y, z, pitch, yaw);
    switch (id) {
        case 'buoy_markers':
            for (const [i, name] of ['buoy_red', 'buoy_yellow', 'buoy_green'].entries()) {
                const x = (i - 1) * 4;
                k.joint(name);
                const tint = [scarlet, honey, jade][i];
                k.box(x, 3.927, 0, 0.7, 0.16, 0.676, tar);
                k.box(x, 4.111, 0, 0.532, 0.203, 0.524, lamp);
                for (const s of sides) {
                    k.box(x, 0.981, s * 1.023, 1.269, 0.228, 0.147, salt);
                    k.box(x + s * 1.022, 0.981, 0, 0.148, 0.228, 1.286, salt);
                    k.box(x + s * 0.667, 1.373, 0, 0.452, 0.205, 0.517, tint);
                }
                if (i === 1 && f) k.carve(seabird(), x + 0.618, 1.44, -0.34, 0.088, 0.31);
            }
            return true;
        case 'cargo_container':
            k.carve(storeSign('port', tile), 0.614, 0.689, -1.457, 0.111);
            for (const s of sides) k.box(-0.712, 1.183, s * 1.353, 1.36, 0.204, 0.122, cream);
            return true;
        case 'cargo_warehouse':
            for (const s of sides) {
                k.box(s * 9.012, 4.98, 0, 0.474, 0.331, 12.286, cream);
                for (let j = 0; j < 4; j++) {
                    k.box(s * 9.026, 3.609, -4.406 + j * 2.811, 0.182, 1.833, 2.282, glass);
                    k.box(s * 9.148, 3.67, -4.406 + j * 2.811, 0.082, 0.147, 2.28, nickel);
                }
            }
            k.panes(0, 4.712, 5.978, 16, 2.009, 11, steel);
            k.carve(storeSign('port', ocean), -4.43, 4.081, -5.831, 0.273);
            k.box(-4.71, 3.945, -5.676, 5.711, 0.291, 1.28, tar);
            k.box(-4.43, 5.142, -5.374, 2.4, 2.444, 1.874, tile);
            goods('drums', 5.477, -7.06, 0.155, 0.457, -0.109, orange);
            goods('parcels', 1.05, -7.016, 0.148, 0.451, 0.052, jade);
            return false;
        case 'clifftop_coastal_villa':
            k.carve(planter(cream, coral), 3.04, 0.282, -5.594, 0.216);
            k.carve(planter(cream, honey), -3.633, 0.283, -5.588, 0.221);
            k.panes(0, 5.528, 4.289, 9.223, 1.566, 8, tile);
            k.panes(0, 2.117, 4.289, 8.319, 1.5, 6, tile);
            if (f) k.carve(seabird(), -2.203, 9.42, -1.71, 0.105, 0.92);
            return true;
        case 'coastal_bridge':
            for (const s of sides) {
                for (const x of [-16.375, 16.375]) k.carve(streetLamp('harbor'), x, 13.044, 3.375 * s, 0.186);
                for (const x of [-5.45, 5.45]) k.carve(bollard(ocean), x, 13.075, 3.373 * s, 0.166);
                k.box(0, 12.31, 4.087 * s, 35.82, 0.106, 0.145, 0x548b86);
            }
            return true;
        case 'coastal_fishing_hamlet':
            k.carve(tradeStall('fish', blue), 2.89, 0.222, -3.722, 0.193, 0.133);
            k.carve(tradeStall('flowers', orange), -4.117, 0.217, -3.378, 0.177, -0.15);
            k.carve(windPine('island'), -6.873, 0.219, 1.125, 0.184, Math.PI);
            k.carve(streetLamp('gas'), 6.832, 0.21, -4.855, 0.131);
            goods('trap', -0.611, -5.172, 0.136, 0.231, 0.204, ocean);
            k.rails(-6.91, 0.22, -5.955, -1.4, -5.955, 0.717, 6, cedar);
            return false;
        case 'coastal_rescue_patrol_boat':
            goods('corks', 0, 3.577, 0.086, 0.693, 0.08, orange);
            for (const s of sides) {
                k.box(s * 1.134, 1.044, 0.637, 0.159, 0.214, 5.302, cream);
                k.box(s * 1.215, 1.018, 1.753, 0.057, 0.381, 0.093, scarlet);
                if (f) k.band(s * 1.167, 1.438, 2.665, 0.291, 0.091, orange, true);
            }
            return true;
        case 'container_straddle_carrier':
            k.joint('vehicle_drive');
            for (const s of sides) {
                k.carve(marker(honey), s * 2.771, 6.96, -1.284, 0.082);
                k.box(s * 2.749, 6.879, -1.231, 0.532, 0.332, 2.68, steel);
                k.box(s * 2.826, 3.981, -2.696, 0.628, 0.761, 0.233, tar);
                for (const n of [-1, 0, 1]) k.box(s * 2.826, 3.988 + n * 0.196, -2.833, 0.534, 0.097, 0.092, honey);
            }
            for (const s of sides) {
                k.box(0, 6.826, 0.478 * s, 5.713, 0.246, 0.184, steel);
                k.box(0, 7.153, 0.398 * s, 1.354, 0.319, 0.156, tar);
                k.box(0, 7.212, 0.396 * s, 0.811, 0.133, 0.173, honey);
                k.strut(1.019 * s, 6.944, 0.246, 2.699 * s, 6.419, 0.264, 0.114, tar);
            }
            k.box(-2.824, 3.987, -2.316, 0.529, 0.562, 0.894, tar);
            k.box(2.824, 3.987, -2.316, 0.529, 0.562, 0.894, tar);
            k.joint('container_spreader');
            k.box(0, 1.491, -1.963, 4.429, 0.244, 0.092, salt);
            k.carve(storeSign('wave', blue), 0, 0.79, -2.036, 0.112);
            return true;
        case 'dock_folding_gangway':
            goods('trap', -3.327, -2.092, 0.117, pier, 0.22, jade);
            k.carve(marker(honey, true), 4.23, pier, -1.939, 0.095);
            k.rails(-3.709, pier, 2.423, 3.637, 2.423, 0.718, 6, tile);
            return false;
        case 'drydock_service_crane':
            k.carve(watchHut(honey, steel), -6.911, 0.268, -4.877, 0.242);
            goods('pump', 4.937, -4.796, 0.226, 0.272, 0.04, honey);
            for (const x of [-3.178, -0.065, 3.231]) k.carve(bollard(), x, 0.275, 5.669, 0.132);
            return false;
        case 'drydock_sliding_floodgate':
            k.carve(marker(scarlet, true), 3.663, pier, -1.823, 0.132);
            goods('pump', -3.141, -1.797, 0.133, pier, 0.135, scarlet);
            for (const s of sides) k.box(s * 2.861, 3.312, -0.593, 0.272, 5.988, 0.315, steel);
            return false;
        case 'fishing_boat':
            k.joint('boat_motion');
            goods('cod', 3.004, 0.577, 0.136, 1.721, -0.103, blue);
            goods('trap', 1.279, -0.81, 0.115, 1.735, 0.169, ocean);
            if (f) k.carve(seabird(), -2.412, 4.494, 0.716, 0.103);
            return true;
        case 'fishmarket_jetty':
            k.carve(tradeStall('fish', ocean), -4.434, 0.294, -5.479, 0.156);
            k.carve(tradeStall('fish', scarlet), 0.388, 0.301, -5.38, 0.154);
            goods('ice', 5.467, -5.158, 0.19, 0.293, -0.175, blue);
            k.panes(0, 2.388, 3.769, 12.068, 1.502, 9, ocean);
            if (f) k.carve(seabird(), 2.297, 4.631, 1.737, 0.142);
            return true;
        case 'harbor_boat_lift':
            k.carve(watchHut(scarlet), -4.621, pier, -1.774, 0.146);
            goods('corks', 4.396, -2.134, 0.158);
            for (const s of sides) k.carve(bollard(), s * 4.91, pier, 2.06, 0.112);
            return false;
        case 'harbor_breakwater_portal':
            for (const s of sides) {
                k.carve(marker(s > 0 ? jade : scarlet), s * 3.127, 4.692, 0, 0.101);
                k.carve(bollard(tile), s * 3.51, pier, -2.516, 0.134);
                k.box(s * 3.101, 2.124, -0.964, 0.85, 2.989, 0.259, 0x548b96);
            }
            return false;
        case 'harbor_crane':
            k.carve(watchHut(blue, steel), 5.78, 0.591, -4.636, 0.327, -0.132);
            goods('drums', -5.42, -5.023, 0.263, 0.583, 0.133, orange);
            goods('parcels', -2.211, -5.284, 0.164, 0.59, 0.017, blue);
            for (const s of sides) k.carve(marker(honey), s * 7.794, 0.591, 5.979, 0.136);
            k.rails(-6.764, 0.613, 6.311, 6.751, 6.311, 1.006, 10, steel);
            return false;
        case 'harbor_double_bascule':
            for (const s of sides) {
                k.carve(marker(scarlet, true), s * 6.923, pier, -3.745, 0.12);
                k.rails(-4.951, pier, 3.919 * s, 4.926, 3.919 * s, 0.771, 7, tile);
            }
            return false;
        case 'harbor_swing_bridge':
            k.joint('swing_deck');
            for (const s of sides) {
                k.carve(marker(s < 0 ? scarlet : jade), s * 7.374, 2.615, -1.778, 0.108);
                k.box(0, 2.514, s * 2.192, 16.241, 0.176, 0.273, teal);
            }
            return true;
        case 'harbor_working_container_crane':
            k.joint('lift_carriage');
            k.box(0, 2.391, 0, 5.911, 0.18, 1.782, steel);
            for (const s of sides) {
                k.strut(0, 3.02, 0, s * 2.559, 2.479, 0, 0.098, tar);
                k.box(s * 2.721, 2.329, 0, 0.311, 0.356, 2.477, honey);
                k.box(s * 2.732, 1.905, -1.238, 0.235, 0.831, 0.212, honey);
            }
            k.joint();
            k.carve(watchHut(tile, steel), -6.257, pier, -4.964, 0.286);
            goods('parcels', 1.017, -5.027, 0.168, pier, 0.09, ocean);
            goods('pump', 5.423, -5.196, 0.237, pier, -0.151, scarlet);
            k.rails(-5.065, pier, 4.027, 5.006, 4.027, 0.915, 8, honey);
            return false;

        case 'hero_clifftop_lighthouse':
            // An inset keeper's door below the gallery. No free-floating
            // portholes on the rock or the rotating Fresnel lens.
            k.box(0, 1.317, -1.912, 1.121, 2.117, 0.224, tile);
            k.box(0, 1.321, -2.026, 0.829, 1.917, 0.14, ocean);
            k.box(0.235, 1.153, -2.101, 0.127, 0.12, 0.112, honey);
            k.box(0, 2.425, -2.075, 1.504, 0.236, 0.474, cream);
            for (const s of sides) k.box(s * 0.414, 1.932, -2.113, 0.057, 0.949, 0.074, copper);
            return true;
        case 'lifeguard_tower':
            goods('corks', 3.191, 1.962, 0.18, 0.181, 0.12);
            k.carve(streetLamp('harbor'), 3.532, 0.188, -3.003, 0.151);
            // Three rescue boards stacked on a rack.
            for (const s of sides) k.box(s * 1.037, 0.922, -4.961, 0.185, 1.452, 0.263, cedar);
            for (let i = 0; i < 3; i++) {
                const y = 0.629 + i * 0.373;
                k.box(0, y, -5.291, 3.929, 0.196, 0.571, [scarlet, honey, ocean][i]);
                k.box(0, y + 0.115, -5.291, 3.54, 0.083, 0.188, salt);
            }
            return false;
        case 'lighthouse':
            // Keep crag lamps off the native boulders. The banded lookout
            // and small dark window frames follow the taper instead.
            for (const [i, y] of [7.291, 11.767, 16.827, 21.108].entries()) {
                const r = 2.076 - y * 0.014,
                    s = i % 2 ? 1 : -1;
                k.box(0, y, s * r, 0.67, 0.932, 0.216, tar);
                k.box(0, y, s * (r + 0.116), 0.449, 0.783, 0.088, 0xffd477);
                k.box(0, y, s * (r + 0.167), 0.046, 0.79, 0.049, copper);
                k.box(0, y - 0.49, s * r, 0.812, 0.12, 0.378, salt);
            }
            if (f) k.carve(seabird(), 1.402, 23.973, 1.393, 0.096, 0.619);
            return true;
        case 'lighthouse_keeper_estate':
            k.carve(windPine('island'), -6.469, 0.309, -3.78, 0.201, Math.PI);
            k.carve(planter(cream, coral), 2.951, 0.314, -5.633, 0.197);
            k.carve(streetLamp('gas'), -1.679, 0.313, -5.919, 0.139);
            k.box(0, 0.371, -5.539, 1.839, 0.211, 2.751, 0xbbad8d);
            k.panes(-1.62, 2.01, 4.218, 5.386, 1.218, 4, tile);
            return false;
        case 'marina_fuel_station':
            goods('drums', 4.627, -3.609, 0.209, 1.242, 0.028, ocean);
            k.carve(marker(honey, true), -4.13, 1.228, 3.588, 0.154);
            for (const s of sides) k.carve(bollard(jade), s * 5.39, 1.249, -0.388, 0.195);
            return false;
        case 'marina_pontoon_drawbridge':
            goods('corks', -5.8, -3.489, 0.132);
            goods('pump', 6.529, 3.475, 0.119, pier, 0, ocean);
            for (const s of sides) k.carve(bollard(orange), s * 6.97, pier, -3.622, 0.126);
            return false;
        case 'modular_pier_deck':
            // This is also a foundation underneath larger buildings. Keep
            // details along the rim, below its supporting surface.
            for (const s of sides) {
                k.box(0, 2.845, s * 4.01, 7.99, 0.249, 0.209, 0x774432);
                for (const x of [-2.693, -1.061, 0.732, 2.503]) k.box(x, 2.894, s * 4.1, 0.154, 0.345, 0.133, steel);
            }
            k.box(3.883, 2.818, 0, 0.196, 0.29, 8.126, cedar);
            return true;
        case 'modular_seawall':
            for (const s of sides) {
                k.box(0, 3.89, s * 1.151, 7.788, 0.344, 0.471, steel);
                for (const x of [-2.796, -0.934, 1.19, 2.882]) k.box(x, 1.982, 1.238 * s, 0.272, 3.347, 0.384, 0x7b826e);
            }
            k.carve(bollard(tile), 2.874, 4.272, 0, 0.139);
            if (f) k.carve(seabird(), -1.831, 4.259, -0.19, 0.079, -0.58);
            return true;
        case 'offshore_navigation_beacon':
            k.joint('beacon_optic');
            k.motion('pulse', 0.266, 3.339, 2.146, () => k.box(0, 7.171, -0.527, 0.457, 0.383, 0.157, 0xff4d27));
            k.joint();
            k.rails(-0.834, 6.518, -0.628, 0.834, -0.628, 0.52, 4, nickel);
            k.rails(-0.834, 6.518, 0.628, 0.834, 0.628, 0.52, 4, nickel);
            for (let j = 0; j < 12; j++) k.box(0, 0.449 + j * 0.502, -0.74, 0.741, 0.107, 0.122, cream);
            k.box(0, 0.299, -0.476, 1.95, 0.141, 1.081, steel);
            k.box(0, 3.501, -0.47, 1.662, 0.13, 0.856, tar);
            for (const s of sides) {
                k.box(s * 0.351, 3.461, -0.74, 0.097, 6.198, 0.096, steel);
                k.strut(s * 0.91, 0.29, -0.474, 0, 3.52, 0.792, 0.108, scarlet);
                k.strut(0, 3.52, 0.791, s * 0.636, 6.452, -0.392, 0.107, scarlet);
            }
            return true;
        case 'offshore_service_hoist':
            goods('drums', 4.777, 2.415, 0.172, pier, 0.128, honey);
            goods('trap', -5.119, -2.523, 0.18, pier, -0.167, jade);
            k.carve(marker(jade), 5.079, pier, -2.697, 0.136);
            return false;
        case 'pier_section':
            goods('cod', -5.22, -3.726, 0.27, 3.195, 0.09, cream);
            goods('trap', -1.941, -3.562, 0.209, 3.198, -0.119, blue);
            k.carve(streetLamp('harbor'), 6.717, 3.2, 3.747, 0.143);
            if (f) k.carve(seabird(), 2.604, 3.218, -4.554, 0.083, 1.22);
            return true;
        case 'rocky_headland_lighthouse':
            breakwater(k, 1.02, 0.229, 0, 13.494, 12.718, 4);
            k.carve(windPine('island'), -4.079, 0.216, 3.71, 0.172, 3.31);
            k.carve(streetLamp('harbor'), 3.033, 0.187, -3.51, 0.121);
            k.carve(bollard(), -0.972, 0.202, -5.016, 0.135);
            k.box(1.041, 0.255, -3.636, 1.398, 0.101, 3.23, 0xe5cd9d);
            return true;
        case 'seaside_raised_boardwalk':
            k.carve(streetLamp('gas'), -5.748, 2.068, -0.657, 0.124);
            k.carve(streetLamp('gas'), 5.698, 2.068, -0.657, 0.124);
            k.carve(planter(ocean, cream), 2.564, 2.083, -0.917, 0.141);
            return false;
        case 'seaside_swing_lock_gate':
            goods('pump', -4.243, -3.577, 0.181, pier, 0.079, teal);
            k.carve(marker(scarlet, true), 6.532, pier, -3.849, 0.135);
            return false;
        case 'ship_boarding_bridge':
            goods('parcels', -4.024, -2.131, 0.163, pier, -0.078, jade);
            k.carve(marker(orange, true), 4.613, pier, -2.201, 0.115);
            k.rails(-4.02, pier, 2.761, 4.036, 2.761, 0.646, 7, steel);
            return false;
        case 'shipyard_propeller_test_rig':
            goods('pump', -2.849, -2.132, 0.169, pier, 0.053, orange);
            k.carve(bollard(tile), 3.293, pier, -2.431, 0.123);
            k.rails(-3.538, pier, 2.738, 3.138, 2.738, 0.668, 7, honey);
            return false;
        case 'working_capstan_berth':
            goods('trap', -2.511, -2.269, 0.14, pier, 0.169, honey);
            k.carve(marker(scarlet), 3.263, pier, 2.397, 0.124);
            k.carve(bollard(jade), 2.927, pier, -2.459, 0.122);
            return false;
    }
    return false;
}
const coral = 0xe94344,
    teal = 0x309288;
