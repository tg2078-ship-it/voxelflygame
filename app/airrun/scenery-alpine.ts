import { type Joinery, carbon, cedar, copper, cream, honey, lamp, nickel, scarlet, sides, steel, tile } from './scenery-joinery';
import { court, balcony, stoop } from './scenery-streets';
import { dockGoods, marker, shard, storeSign, streetLamp, watchHut, windPine } from './voxel-crafts';
import { platformSeat, surveyArray, ticketBooth, toolCabinet } from './voxel-fixtures';
import {
    beacon,
    coreTray,
    ice,
    medicBox,
    mountainTent,
    orange,
    pack,
    pine,
    shuttleStop,
    skiRack,
    sled,
    snow,
    stoat,
} from './voxel-alpine';

// Irregular steps cut across a blue face to form one striated crystal.
// Keep the centre of the arches at its original clearance.
function pinnacle(k: Joinery, x: number, y: number, z: number, h: number, r: number, slope: number) {
    const n = k.fine ? 7 : 5;
    for (let i = 0; i < n; i++) {
        const t = i / n,
            s = r * (1 - 0.81 * t);
        k.box(
            x + t * slope,
            y + (h * (i + 0.45)) / n,
            z + t * slope * 0.25,
            s * 1.81,
            (h * 1.22) / n,
            s * 1.41,
            i === n - 1 ? snow : t > 0.6 ? pack : t > 0.31 ? ice : 0x4894c2
        );
        if (k.fine)
            k.box(
                x + t * slope - s * 0.359,
                y + (h * (i + 0.53)) / n,
                z + t * slope * 0.25 - s * 0.63,
                s * 0.452,
                (h * 1.037) / n,
                s * 0.395,
                i === n - 1 ? snow : 0xb3eff2
            );
    }
}

export function alpine(k: Joinery) {
    const id = k.meta.id;
    const fir = (x: number, y: number, z: number, pitch: number) => k.carve(windPine('snow'), x, y, z, pitch);
    const mast = (x: number, z: number, h = 0.125, y = 0.263) => k.carve(beacon, x, y, z, h);
    const snowfield = (height = 0.303) => court(k, height, snow, pack);
    const light = (x: number, y: number, z: number, pitch = 0.156) => k.carve(streetLamp('glacier'), x, y, z, pitch);
    switch (id) {
        case 'alpine_rotating_snow_fan':
            snowfield(0.274);
            k.carve(toolCabinet, 2.08, 0.253, 0.147, 0.107);
            k.joint('snow_blower_fan');
            k.box(0.066, 3.217, -0.647, 0.478, 0.47, 0.211, orange);
            k.box(0.072, 3.221, -0.771, 0.197, 0.197, 0.096, tile);
            k.joint();
            mast(2.327, -2.346, 0.079, 0.259);
            return true;
        case 'aurora_science_habitat':
            snowfield(0.272);
            k.carve(mountainTent, 5.694, 0.242, 4.487, 0.207);
            k.carve(coreTray, 6.496, 0.245, -3.344, 0.114);
            k.carve(sled, -3.743, 0.249, -4.126, 0.175, 0.473);
            k.carve(surveyArray, 5.916, 0.241, 0.762, 0.243);
            for (const x of [-3.649, 0, 3.638]) {
                k.box(x, 0.31, -4.116, 1.576, 0.135, 3.625, steel);
                for (let i = 0; i < 5; i++) k.box(x, 0.393, -5.685 + i * 0.746, 1.5, 0.059, 0.093, honey);
                mast(x + 0.881, -5.643, 0.099, 0.247);
            }
            return true;
        case 'blue_ice_cathedral':
            for (const s of sides) {
                pinnacle(k, s * 4.13, 4.84, -2.885, s === 1 ? 3.57 : 4.105, 0.779, 0.516 * s);
                pinnacle(k, s * 4.986, 4.04, -2.371, 3.966, 0.871, 0.79 * s);
                pinnacle(k, s * 3.825, 3.809, 2.815, 4.224, 1.08, 0.47 * s);
            }
            break;
        case 'cable_car_station':
            for (const s of sides) {
                fir(8.228 * s, 0.226, 4.859, 0.325);
                k.carve(skiRack, 5.853 * s, 0.214, -4.93, 0.209);
                k.carve(ticketBooth, 7.782 * s, 0.212, -4.023, 0.228);
                k.box(0, 8.285, s * 4.994, 16.121, 0.431, 0.752, pine);
                k.box(0, 8.182, s * 5.341, 16.125, 0.146, 0.199, orange);
                k.box(s * 4.048, 5.932, 0, 0.572, 0.549, 6.895, steel);
                for (const t of sides) k.strut(s * 3.89, 4.962, t * 2.92, s * 6.67, 8.239, t * 4.81, 0.285, pine);
                k.box(0, 0.271, s * 5.168, 8.576, 0.109, 0.293, orange);
            }
            k.carve(storeSign('ice', pine), 0, 7.575, -5.449, 0.207);
            return true;
        case 'chairlift_bullwheel_station':
            snowfield();
            for (const s of sides) {
                k.carve(shuttleStop, s * 4.484, 0.258, -2.586, 0.118);
                k.rails(s * 4.941, 0.262, -2.01, s * 4.941, 3.187, 1.14, 6, orange);
                k.box(s * 2.508, 0.318, 0.279, 0.215, 0.112, 7.49, pine);
            }
            k.carve(skiRack, -3.625, 0.266, 3.185, 0.169);
            k.carve(platformSeat, 3.664, 0.274, 3.328, 0.159);
            break;
        case 'frozen_bridge':
            for (const s of sides) {
                k.box(0, 13.332, 3.614 * s, 36.78, 0.831, 0.629, pine);
                k.box(0, 13.251, 3.921 * s, 36.609, 0.114, 0.117, ice);
                for (const x of [-16.482, -5.47, 5.49, 16.51]) {
                    k.box(x, 13.21, 3.601 * s, 1.652, 1.685, 0.831, steel);
                    k.box(x, 13.398, 4.074 * s, 1.263, 0.247, 0.191, orange);
                    if (s === 1) mast(x, 2.821, 0.154, 14.254);
                }
            }
            return true;
        case 'frozen_lake':
            k.carve(mountainTent, 4.729, 0.493, 1.15, 0.354, 0.325);
            k.carve(sled, 0.47, 0.538, -2.04, 0.178, -0.43);
            k.carve(stoat, -6.041, 0.519, -3.86, 0.129);
            for (let i = 0; i < 5; i++) {
                const x = -2.042 + i * 2.367;
                k.box(x, 0.576, 3.481 + 0.4 * Math.cos(i), 0.194, 0.226, 0.831, 0x8bb6d0, 0.876 - i * 0.182);
            }
            break;
        case 'frozen_waterfall_gorge':
            for (let i = 0; i < 7; i++) {
                const x = (i - 3) * 0.211,
                    y = 2.673 + 0.427 * Math.sin(i * 2.87);
                k.box(x, y, -2.836, 0.238, 2 * y, 0.317, i % 2 ? 0x74c8d9 : 0x8de6fc);
                k.motion('glint', i * 1.971, 1.384, 1.138, () => {
                    for (let j = 0; j < 3; j++) k.box(x, y * (0.411 + 0.644 * j), -2.992, 0.092, 0.397 + 0.081 * i, 0.094, 0xb2f9ff);
                });
            }
            pinnacle(k, 3.116, 2.728, -1.956, 3.732, 0.631, 0.37);
            pinnacle(k, 4.213, 2.01, -1.176, 3.337, 0.85, 0.29);
            fir(-3.469, 4.272, -0.841, 0.138);
            break;
        case 'glacier_cliff':
            pinnacle(k, -6.152, 12.414, 1.518, 7.43, 1.917, -1.176);
            pinnacle(k, -8.719, 9.341, 1.146, 8.523, 1.706, -1.667);
            pinnacle(k, 7.148, 11.733, 0.562, 7.927, 1.455, 0.741);
            break;
        case 'glacier_core_drill':
            snowfield();
            k.carve(coreTray, -3.537, 0.263, -1.08, 0.164);
            k.carve(coreTray, -3.55, 0.265, 0.426, 0.164);
            k.carve(toolCabinet, 3.562, 0.263, 0.173, 0.225);
            for (const s of sides) {
                k.strut(s * 3.046, 0.231, 1.876, s * 1.133, 4.556, 0.063, 0.182, pine);
                mast(4.117 * s, -2.923, 0.107);
                k.box(s * 1.339, 0.471, 0, 0.496, 0.452, 4.239, pine);
            }
            break;
        case 'glacier_observation_deck':
            snowfield();
            fir(-3.766, 0.27, 2.726, 0.213);
            k.carve(platformSeat, 1.941, 0.269, -2.855, 0.183);
            k.carve(shuttleStop, -1.201, 0.272, -3.193, 0.136);
            k.carve(stoat, 3.631, 0.25, 2.457, 0.137);
            k.carve(surveyArray, -1.803, 3.011, 0.871, 0.156);
            break;
        case 'glacier_portcullis':
            snowfield();
            k.joint('moving_gate');
            for (const s of sides) {
                k.box(0, 0.637, s * 0.226, 6.045, 0.382, 0.203, pine);
                for (let i = 0; i < 6; i++) k.box(-2.445 + i * 0.978, 0.601, s * 0.317, 0.625, 0.211, 0.116, orange);
            }
            k.joint();
            mast(4.25, 0, 0.184);
            mast(-4.25, 0, 0.184);
            return true;
        case 'glacier_wall_segment':
            for (let i = 0; i < 4; i++)
                pinnacle(k, -3.845 + i * 2.281, 6.561, 0.627 - i * 0.312, [4.43, 3.561, 5.587, 4.994][i], 0.852, 0.458 - i * 0.249);
            break;
        case 'ice_arch':
            for (const s of sides) {
                pinnacle(k, s * 10.154, 10.612, -0.198, s < 0 ? 9.423 : 6.964, 1.481, s * 2.042);
                pinnacle(k, s * 8.391, 11.281, 0.65, 6.793, 1.121, s * 1.17);
                pinnacle(k, s * 11.487, 8.74, 1.118, 7.431, 1.211, s * 1.732);
            }
            break;
        case 'ice_canyon_needle_pair':
            pinnacle(k, -3.677, 0.533, -1.772, 4.942, 0.616, -1.241);
            pinnacle(k, 3.411, 0.324, 1.067, 5.386, 0.654, 1.82);
            pinnacle(k, 0.457, 1.96, -1.349, 5.119, 0.623, 0.713);
            break;
        case 'ice_harbor_rolling_crane':
            snowfield(0.258);
            k.carve(dockGoods('ice', orange), -5.585, 0.22, -4.975, 0.24);
            k.carve(watchHut(pine, orange), 4.721, 0.23, -5.028, 0.261);
            k.joint('lift_carriage');
            for (const s of sides) {
                k.box(s * 3.413, 1.212, 0.087, 0.486, 0.66, 3.327, pine);
                k.box(s * 3.417, 1.331, 0.092, 0.497, 0.188, 3.361, orange);
            }
            k.joint();
            return true;
        case 'ice_sample_carousel':
            snowfield();
            k.carve(toolCabinet, -4.248, 0.26, -0.786, 0.147);
            k.carve(coreTray, 3.775, 0.269, -2.962, 0.183);
            k.carve(sled, 3.748, 0.259, 0.436, 0.151, 1.739);
            k.joint('carousel_drive');
            k.drum(0, 1.004, 0, 0.438, 0.693, pine, 0.821, 8);
            k.drum(0, 1.665, 0, 0.425, 0.115, lamp, 1, 8);
            k.joint();
            return true;
        case 'ice_shelf_tunnel':
            for (const s of sides) {
                k.carve(shard(true), s * 4.292, 4.383, -1.485, 0.259);
                k.box(s * 4.514, 0.253, -2.943, 1.658, 0.659, 1.439, ice);
                k.carve(beacon, s * 4.514, 0.55, -3.477, 0.084);
            }
            break;
        case 'icy_cave_gate':
            for (const s of sides) {
                pinnacle(k, 9.971 * s, 11.211, -5.152, 7.486, 1.963, s * 1.431);
                pinnacle(k, 11.356 * s, 7.821, -6.74, 7.54, 1.361, s * 0.731);
                fir(s * 7.025, 16.957, 1.933, 0.421);
            }
            break;
        case 'jagged_ice_spire':
            pinnacle(k, -5.741, 2.257, 1.231, 17.423, 1.813, -3.425);
            pinnacle(k, -3.814, 6.536, -2.411, 17.112, 1.868, -2.736);
            pinnacle(k, 4.118, 1.049, -3.959, 15.581, 1.717, 5.261);
            pinnacle(k, 4.684, 4.57, -1.715, 20.878, 1.592, 2.331);
            break;
        case 'polar_geodesic_dome':
            snowfield();
            k.carve(surveyArray, -3.725, 0.275, 3.126, 0.195);
            k.carve(sled, -3.668, 0.251, -3.198, 0.158);
            k.carve(medicBox, 3.795, 0.268, -3.457, 0.139);
            for (const s of sides) mast(s * 4.271, 0.117, 0.164);
            break;
        case 'polar_lighthouse':
            pinnacle(k, -4.395, 0.775, -0.225, 6.882, 1.195, -1.171);
            pinnacle(k, -6.443, 0.558, 0.053, 4.026, 0.969, -0.664);
            fir(3.538, 1.05, -2.738, 0.243);
            k.carve(stoat, -2.437, 2.462, -3.142, 0.168);
            break;
        case 'polar_observatory_shutter':
            snowfield(0.254);
            k.carve(coreTray, -1.427, 0.225, -3.754, 0.167);
            k.carve(surveyArray, 3.373, 0.221, -2.397, 0.219);
            for (const s of sides) {
                k.box(3.019, 0.262, s * 0.67, 2.53, 0.117, 0.122, pine);
                mast(3.657, s * 1.273, 0.084, 0.224);
            }
            break;
        case 'polar_rescue_winch':
            snowfield();
            k.carve(medicBox, -3.415, 0.259, -2.83, 0.221);
            k.carve(sled, 2.412, 0.257, -2.741, 0.201);
            k.carve(skiRack, -3.71, 0.276, 0.652, 0.168, Math.PI * 0.5);
            k.carve(storeSign('ice', scarlet), 0, 3.551, -0.601, 0.154);
            k.box(0, 4.283, -0.367, 5.094, 0.246, 0.733, pine);
            break;
        case 'polar_research_station':
            k.carve(sled, 5.029, 0.223, -5.312, 0.241);
            k.carve(surveyArray, -8.235, 0.217, -3.42, 0.253);
            k.carve(medicBox, 8.585, 0.216, -3.33, 0.227);
            k.carve(coreTray, -5.222, 0.212, -5.07, 0.223);
            for (const s of sides) mast(s * 8.206, 4.709, 0.158, 0.175);
            return true;
        case 'polar_solar_tracker':
            snowfield();
            k.carve(toolCabinet, -3.683, 0.264, -2.628, 0.146);
            k.carve(medicBox, 3.726, 0.272, -2.533, 0.111);
            k.box(0, 0.31, 2.281, 8.472, 0.159, 0.288, orange);
            k.joint('tracker_tilt');
            for (const s of sides) k.box(0, 4.007, 1.855 * s, 5.681, 0.227, 0.146, pine);
            k.joint();
            return true;
        case 'polar_tracked_science_rover':
            k.joint('vehicle_drive');
            for (const s of sides) {
                k.box(1.321 * s, 1.181, -0.106, 0.978, 0.278, 5.077, pine);
                k.box(1.658 * s, 1.223, -0.142, 0.327, 0.111, 4.964, orange);
                k.box(0.743 * s, 1.844, -2.553, 0.514, 0.39, 0.223, tile);
                k.box(0.741 * s, 1.866, -2.665, 0.404, 0.257, 0.091, lamp);
                k.box(0.923 * s, 3.875, 0.174, 0.194, 0.284, 3.712, steel);
            }
            k.box(0, 1.651, -2.518, 2.151, 0.235, 0.223, carbon);
            k.carve(medicBox, -0.512, 3.823, 1.329, 0.112);
            k.carve(marker(honey, true), 0.656, 3.833, -1.052, 0.097);
            k.joint();
            return true;
        case 'polar_tracking_array':
            snowfield();
            k.carve(surveyArray, -3.628, 0.268, -2.417, 0.161);
            k.carve(watchHut(orange, steel), 3.311, 0.267, 2.687, 0.193);
            k.rails(-4.14, 0.275, 3.691, 1.747, 3.691, 0.769, 6, pine);
            k.box(0.147, 0.317, 2.652, 6.697, 0.116, 0.342, pine);
            mast(-3.87, 2.581);
            break;
        case 'rotary_snow_plow':
            k.joint('vehicle_drive');
            k.box(-0.103, 3.068, -0.335, 1.653, 0.193, 0.57, pine);
            for (const s of sides) {
                k.box(1.364 * s, 1.227, -0.012, 0.799, 0.244, 4.307, pine);
                k.box(1.449 * s, 1.251, 0.018, 0.697, 0.119, 4.033, honey);
                k.box(s * 1.32, 1.64, -2.86, 0.572, 0.271, 0.487, carbon);
                k.box(s * 1.316, 1.69, -3.074, 0.355, 0.187, 0.163, lamp);
                k.carve(marker(honey), s * 0.461, 3.038, -0.335, 0.073);
            }
            k.joint();
            break;
        case 'ski_jump_service_lift':
            snowfield();
            k.joint('lift_carriage');
            for (const s of sides) {
                k.box(0, 1.344, s * 1.779, 4.181, 0.469, 0.254, pine);
                k.box(0, 1.497, s * 1.923, 4.155, 0.097, 0.125, honey);
            }
            k.joint();
            k.carve(skiRack, 3.3, 0.249, -2.771, 0.143);
            k.carve(shuttleStop, -3.291, 0.254, -2.687, 0.123);
            return true;
        case 'ski_resort_cable_gondola':
            // Two landings on opposite sides of the open cable run.
            for (const s of sides) {
                k.carve(skiRack, 3.068 * s, 0.23, 5.949 * s, 0.18);
                fir(-3.633 * s, 0.218, 5.709 * s, 0.236);
                k.box(0, 0.262, 5.163 * s, 7.861, 0.109, 0.197, orange);
            }
            k.joint('gondola_carrier');
            for (const s of sides) {
                k.box(0, 1.595, -4 + s * 1.131, 2.238, 0.349, 0.23, scarlet);
                k.box(0, 1.831, -4 + s * 1.131, 2.278, 0.148, 0.233, cream);
            }
            k.joint();
            return true;
        case 'ski_resort_chalet':
            snowfield(0.256);
            for (const s of sides) {
                fir(s * 6.495, 0.226, 3.323, s === 1 ? 0.263 : 0.363);
                k.carve(skiRack, s * 3.845, 0.231, -4.832, 0.174);
                k.carve(platformSeat, 6.578 * s, 0.224, -1.262, 0.181, Math.PI * 0.5);
                k.box(s * 5.222, 3.424, -3.571, 0.577, 6.482, 0.692, cedar);
                k.box(s * 5.215, 3.339, -3.693, 0.629, 0.323, 0.733, orange);
            }
            k.carve(sled, -6.397, 0.219, -4.762, 0.179, -0.269);
            k.box(0, 4.448, -3.997, 5.491, 0.213, 0.921, cedar);
            k.carve(storeSign('ice', pine), 0, 4.253, -4.443, 0.177);
            break;
        case 'snow_cabin':
            k.carve(sled, -3.771, 0.334, -6.486, 0.215, -0.356);
            k.carve(skiRack, 3.819, 0.334, -5.593, 0.22);
            k.carve(stoat, 6.226, 0.235, -5.846, 0.124);
            k.carve(dockGoods('timber'), -3.155, 0.329, 5.413, 0.238);
            light(-1.71, 0.364, -6.593);
            break;
        case 'snow_lodge_and_sauna':
            snowfield(0.296);
            k.carve(dockGoods('timber'), 6.547, 0.276, 0.697, 0.195, 1.57);
            k.carve(skiRack, 1.437, 0.272, -4.096, 0.148);
            k.carve(sled, -4.658, 0.265, -5.427, 0.158);
            light(6.284, 0.246, -5.354, 0.125);
            fir(6.092, 0.257, 3.427, 0.231);
            break;
        case 'snow_monastery_courtyard':
            snowfield(0.314);
            for (const s of sides) {
                k.carve(streetLamp('lantern'), 5.068 * s, 0.251, -7.389, 0.231);
                fir(s * 9.619, 0.266, -3.692, 0.355);
                fir(s * 9.614, 0.267, 5.32, 0.293);
                k.box(s * 2.222, 0.346, -6.511, 0.278, 0.125, 4.369, copper);
            }
            stoop(k, 0, 0.351, -6.471, 4.188, 4.871, cedar, scarlet);
            balcony(k, 0, 4.555, 5.73, 9.212, cedar);
            break;
        case 'snowcat':
            for (const s of sides) {
                k.box(s * 2.275, 2.378, 0.117, 0.819, 0.263, 4.923, pine);
                k.box(s * 2.681, 2.377, 0.03, 0.171, 0.127, 4.33, orange);
                k.box(s * 0.768, 1.881, -2.679, 0.731, 0.73, 0.825, steel);
                k.box(s * 0.765, 2.095, -3.021, 0.679, 0.48, 0.297, tile);
                k.box(s * 0.771, 2.154, -3.174, 0.511, 0.268, 0.112, lamp);
                k.carve(marker(honey), s * 1.494, 4.063, -1.963, 0.068);
                k.box(s * 1.338, 4.147, -0.937, 0.163, 0.235, 2.372, nickel);
            }
            k.carve(medicBox, -1.078, 2.35, 1.801, 0.179);
            k.carve(coreTray, 0.899, 2.347, 1.729, 0.166);
            return true;
        case 'snowy_fir_cluster':
            fir(-3.482, 1.325, 4.981, 0.312);
            fir(4.289, 1.013, -4.015, 0.317);
            k.carve(stoat, 0.474, 1.734, -3.031, 0.205);
            break;
    }
    return false;
}
