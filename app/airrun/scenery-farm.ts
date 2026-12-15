import {
    type Joinery,
    carbon,
    cedar,
    copper,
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
import { balcony, bunting, court, sand } from './scenery-streets';
import { dockGoods, marker, planter, storeSign, tradeStall, watchHut, windPine } from './voxel-crafts';
import { teaTable } from './voxel-woodland';
import { compressor, parcelBox, toolCabinet } from './voxel-fixtures';
import {
    barrow,
    barley,
    calf,
    clover,
    fruitCrate,
    grapevine,
    leaf,
    milkCans,
    oat,
    pasture,
    rice,
    rooster,
    rye,
    scarecrow,
    sunflowerRow,
} from './voxel-harvest';

const spruce = 0x164e43,
    red = 0xb43d2f,
    sky = 0x389293;

// Most of the tractor and baler bodies share a rig. The front of the cab
// carries a visor, two step plates and wing mirrors. Rear equipment is
// specific to the operation, leaving driven wheels and reels free.
function tow(k: Joinery, seeder: boolean) {
    const accent = seeder ? rye : scarlet;
    k.joint('vehicle_drive');
    k.box(0, 2.685, -1.112, 2.227, 0.178, 0.452, spruce);
    k.box(0, 2.691, -1.331, 2.257, 0.085, 0.097, accent);
    k.box(0, 1.073, -1.651, 1.601, 0.562, 0.441, carbon);
    k.box(0, 1.197, -1.882, 1.498, 0.092, 0.132, nickel);
    for (const s of sides) {
        k.box(s * 0.64, 1.321, -1.759, 0.396, 0.301, 0.31, steel);
        k.box(s * 0.646, 1.345, -1.924, 0.294, 0.161, 0.085, lamp);
        k.box(s * 1.131, 0.817, -0.064, 0.405, 0.15, 1.247, steel);
        k.box(s * 1.122, 1.197, -0.074, 0.349, 0.118, 1.595, accent);
        k.box(s * 1.262, 2.366, -1.109, 0.16, 0.462, 0.233, carbon);
        k.strut(0.836 * s, 2.495, -0.942, 1.248 * s, 2.474, -1.083, 0.087, tile);
    }
    if (seeder) {
        k.box(0, 0.963, 3.968, 5.797, 0.229, 0.285, spruce);
        for (let i = 0; i < 6; i++) {
            const x = i * 0.934 - 2.335;
            k.box(x, 1.045, 3.951, 0.219, 0.472, 0.281, barley);
            k.box(x, 1.296, 3.968, 0.393, 0.07, 0.376, rye);
        }
        k.carve(marker(honey), 0.722, 2.678, 0.872, 0.079);
    } else {
        k.box(0, 1.177, 4.921, 2.847, 0.296, 0.431, spruce);
        for (const s of sides) {
            k.box(s * 1.125, 1.178, 5.151, 0.442, 0.199, 0.137, scarlet);
            k.box(s * 0.967, 1.927, 4.056, 0.229, 0.222, 2.176, rye);
        }
        k.carve(marker(scarlet, true), -0.672, 2.681, 0.817, 0.079);
    }
    k.joint();
}

function combine(k: Joinery, big: boolean) {
    const y = big ? 1.8 : 1,
        z = big ? -3.8 : -2.8,
        dx = big ? 2.702 : 2.668;
    k.joint('header_reel');
    for (const s of sides) {
        // Spokes stay on the rotating axle, including during scrubbing.
        const r = big ? 0.792 : 0.559;
        k.box(s * dx, y, z, 0.297, 0.524, 0.526, carbon);
        k.box(s * (dx + 0.181), y, z, 0.124, 0.273, 0.274, honey);
        for (let i = 0; i < 5; i++) {
            const a = i * 0.4 * Math.PI;
            k.strut(
                s * (dx + 0.074),
                y,
                z,
                s * (dx + 0.074),
                y + Math.sin(a) * r,
                z + Math.cos(a) * r,
                0.116,
                big ? spruce : scarlet
            );
        }
    }
    k.joint();
    if (big) {
        k.joint('unload_auger');
        k.box(5.249, 3.761, 0.973, 0.75, 0.369, 0.644, rye);
        k.box(5.253, 3.498, 0.978, 0.788, 0.214, 0.704, carbon);
        k.joint();
        // Two hinges and a raised air intake carry the auger and roof grille.
        k.box(1.844, 3.187, 1.016, 0.776, 0.502, 0.674, spruce);
        k.box(2.141, 3.216, 1.011, 0.327, 0.369, 0.797, rye);
        k.box(0, 4.963, -1.234, 0.949, 0.967, 0.803, steel);
        k.box(0, 5.234, -1.231, 1.133, 0.146, 1.019, spruce);
        k.box(0, 4.827, -2.642, 3.491, 0.233, 0.573, spruce);
        k.box(0, 4.864, -2.909, 3.371, 0.09, 0.084, rye);
        for (const s of sides) {
            k.box(s * 1.544, 3.341, -2.636, 0.603, 0.281, 0.413, tile);
            k.box(s * 1.552, 3.371, -2.831, 0.456, 0.127, 0.141, lamp);
            k.box(s * 1.683, 3.793, 0.462, 0.271, 0.521, 3.906, spruce);
            k.box(s * 1.784, 3.713, 0.456, 0.215, 0.21, 3.911, rye);
        }
    } else {
        k.box(0, 2.659, -1.049, 2.181, 0.21, 0.421, spruce);
        k.box(0, 2.713, -1.293, 2.221, 0.094, 0.152, rye);
        for (const s of sides) {
            k.box(s * 1.392, 1.685, -0.481, 0.513, 0.198, 2.526, barley);
            k.box(s * 1.139, 1.773, -1.328, 0.391, 0.252, 0.417, carbon);
            k.box(s * 1.127, 1.782, -1.555, 0.303, 0.139, 0.123, lamp);
        }
    }
}

function sectional(k: Joinery, water: boolean) {
    k.joint('moving_gate');
    for (const s of sides) {
        k.box(0, 2.67, s * 0.283, 4.498, 0.483, 0.224, water ? sky : red);
        k.box(0, 2.669, s * 0.393, 4.418, 0.124, 0.164, cream);
        k.box(s * 1.986, 2.682, 0, 0.274, 4.728, 0.689, water ? spruce : cedar);
    }
    k.joint();
    if (water) {
        k.box(0, 0.161, -0.06, 4.138, 0.302, 9.926, sky);
        k.box(0, 0.187, -1.655, 3.221, 0.297, 0.55, 0x86d5ca);
        k.box(0, 0.219, 1.223, 2.832, 0.23, 0.34, 0x68bfb9);
        k.carve(dockGoods('pump', clover), 5.352, 0.187, -2.77, 0.165);
        k.box(4.429, 0.168, -1.063, 4.069, 0.25, 6.631, sand);
    } else {
        court(k, 0.141, sand);
        k.carve(rooster, 3.483, 0.107, -1.38, 0.148);
        k.carve(dockGoods('straw'), -3.317, 0.101, 1.383, 0.161);
        k.carve(storeSign('barn', red), 0.053, 5.175, -0.749, 0.143);
        k.box(0, 5.658, -0.538, 4.956, 0.279, 0.807, cedar);
    }
}

export function farm(k: Joinery) {
    const id = k.meta.id;
    const soil = (y = 0.197, c = 0xaea169) => court(k, y, c, 0x736344);
    const bale = (x: number, y: number, z: number, pitch = 0.177) => k.carve(dockGoods('straw'), x, y, z, pitch);
    const seeds = (x: number, y: number, z: number, pitch = 0.176) => k.carve(fruitCrate, x, y, z, pitch);
    const flowers = (x: number, y: number, z: number, pitch = 0.151, angle = 0) => k.carve(sunflowerRow, x, y, z, pitch, angle);
    const tree = (x: number, y: number, z: number, pitch = 0.256) => k.carve(windPine('orchard'), x, y, z, pitch);
    const milk = (x: number, y: number, z: number, pitch = 0.146) => k.carve(milkCans, x, y, z, pitch);
    switch (id) {
        case 'apple_orchard_terraces':
            k.box(1.127, 0.089, -1.311, 15.286, 0.206, 11.828, pasture);
            k.box(0.087, 0.21, -5.717, 11.678, 0.094, 1.847, sand);
            k.carve(barrow, -2.855, 0.243, -5.607, 0.166);
            seeds(3.338, 0.218, -5.824);
            seeds(1.371, 0.219, -5.719, 0.151);
            k.carve(scarecrow, -5.118, 0.196, -5.571, 0.149);
            break;
        case 'barn_sectional_door':
        case 'irrigation_lock_pump_house':
            sectional(k, id.startsWith('irrigation'));
            return true;
        case 'center_pivot_irrigator':
            soil(0.154, pasture);
            k.joint('carousel_drive');
            for (const s of sides) {
                k.box(s * 4.235, 1.942, 0, 7.923, 0.155, 0.29, sky);
                for (let i = 0; i < 6; i++) {
                    const x = (1.013 + i * 1.221) * s;
                    k.box(x, 1.723, 0, 0.131, 0.557, 0.159, steel);
                    k.box(x, 1.429, 0, 0.265, 0.114, 0.273, honey);
                }
            }
            k.joint();
            for (const s of sides) {
                k.carve(rice, 3.868 * s, 0.136, -2.677, 0.296);
                k.carve(rice, -3.646 * s, 0.136, 2.748, 0.286);
            }
            return true;
        case 'combine_harvester':
        case 'working_crop_harvester':
            combine(k, id === 'combine_harvester');
            return true;
        case 'dairy_feed_mixer':
            soil(0.258);
            milk(3.476, 0.234, -2.858);
            k.carve(calf, 0.953, 0.211, -2.778, 0.143, 0.413);
            flowers(-1.347, 0.229, -3.427, 0.122);
            k.rails(3.679, 0.218, 0.112, 3.675, 3.817, 0.803, 5, cedar);
            break;
        case 'farm_pivot_windmill':
            soil(0.215, pasture);
            k.joint('windmill_sails');
            for (const s of sides) {
                k.box(s * 2.687, 4.392, -2.101, 1.287, 0.498, 0.181, cream);
                k.box(s * 3.037, 4.395, -2.128, 0.317, 0.512, 0.214, red);
                k.box(0, 4.391 + s * 2.677, -2.101, 0.497, 1.297, 0.182, cream);
                k.box(0, 4.397 + s * 3.038, -2.129, 0.538, 0.312, 0.217, red);
            }
            k.box(0, 4.391, -2.353, 0.68, 0.67, 0.306, cedar);
            k.box(0, 4.394, -2.569, 0.353, 0.363, 0.168, rye);
            k.joint();
            k.drum(0, 0.143, 0, 1.411, 0.598, 0x817066, 0.888, 10);
            k.box(0, 4.403, -1.011, 0.319, 0.304, 2.143, cedar);
            flowers(3.502, 0.18, -3.26);
            bale(-2.389, 0.184, 2.637, 0.155);
            k.carve(rooster, 1.053, 0.191, -3.438, 0.131);
            return true;
        case 'farm_water_tower':
            k.drum(0, 11.574, 0, 3.066, 0.713, clover, 1, 16);
            k.drum(0, 12.237, 0, 3.071, 0.163, cream, 1, 16);
            k.drum(0, 11.387, 0, 3.078, 0.209, copper, 1, 16);
            k.carve(storeSign('seed', spruce), 0, 10.58, -3.009, 0.213);
            tree(4.189, 0.359, 3.775, 0.219);
            flowers(1.722, 0.232, -4.443, 0.21);
            k.carve(dockGoods('pump', clover), -3.586, 0.354, -4.292, 0.206);
            k.rails(-5.334, 0.369, 5.47, 5.346, 5.47, 1.148, 9, cedar);
            break;
        case 'farm_windbreak_lane':
            soil(0.182, pasture);
            k.box(0, 0.18, 0, 3.946, 0.079, 16.785, sand);
            for (const s of sides) {
                k.box(1.136 * s, 0.218, 0, 0.517, 0.043, 16.627, 0x94704c);
                flowers(5.016 * s, 0.158, -1.881, 0.209, 1.571);
                k.rails(5.581 * s, 0.153, -7.748, 5.581 * s, 7.939, 0.761, 11, cedar);
                k.carve(rooster, s * 3.289, 0.147, -7.227, 0.128, s === 1 ? Math.PI : 0);
            }
            return true;
        case 'farmhouse':
            tree(-6.894, 0.367, -4.517, 0.237);
            k.carve(teaTable, 5.852, 0.341, -6.537, 0.194);
            k.carve(parcelBox, -5.733, 0.358, -6.859, 0.187);
            k.carve(rooster, -3.431, 0.371, -6.39, 0.141);
            flowers(3.415, 0.366, -6.597, 0.211);
            k.rails(-8.241, 0.35, 6.937, 8.208, 6.937, 0.996, 14, cedar);
            break;
        case 'field_fence':
            for (const s of sides) {
                k.box(0, 1.135, s * 0.093, 8.042, 0.185, 0.141, cedar);
                k.box(0, 0.438, s * 0.094, 8.02, 0.159, 0.144, cedar);
                k.box(s * 3.956, 1.334, 0, 0.311, 0.244, 0.334, red);
                k.box(s * 3.955, 1.481, 0, 0.351, 0.106, 0.371, oat);
                k.box(s * 2.127, 0.847, -0.156, 0.692, 0.538, 0.124, clover);
                k.box(s * 2.122, 0.851, -0.238, 0.173, 0.343, 0.115, honey);
            }
            return true;
        case 'grain_bucket_elevator':
            soil(0.238);
            k.joint('lift_carriage');
            for (const s of sides) {
                k.box(0.01, 1.224, s * 1.716, 7.26, 0.464, 0.319, spruce);
                k.box(0.01, 1.307, s * 1.876, 7.224, 0.186, 0.117, rye);
            }
            k.joint();
            bale(4.749, 0.219, -1.565, 0.137);
            k.carve(toolCabinet, -4.75, 0.197, -1.714, 0.129);
            return true;
        case 'grain_silo':
            for (const s of sides) {
                k.box(s * 8.619, 3.116, 0.511, 0.476, 5.779, 0.669, cedar);
                k.box(s * 8.622, 5.857, 0.501, 0.582, 0.449, 7.074, red);
                k.box(s * 6.237, 5.844, 0.506, 5.216, 0.415, 7.012, red);
                k.rails(s * 9.667, 0.423, -6.716, s * 9.667, 6.016, 1.05, 10, steel);
                k.carve(marker(honey), s * 8.416, 5.989, -2.545, 0.113);
            }
            k.carve(watchHut(red, cedar), -7.876, 0.397, -5.813, 0.226);
            bale(6.142, 0.384, -5.913, 0.219);
            bale(2.964, 0.4, -5.919, 0.224);
            k.carve(barrow, -1.783, 0.383, -5.991, 0.177);
            break;
        case 'greenhouse':
            for (const s of sides) {
                k.box(0, 2.059, s * 5.642, 15.607, 0.213, 0.313, spruce);
                k.box(0, 3.748, s * 5.628, 15.632, 0.178, 0.331, clover);
                for (let i = 0; i < 5; i++) k.box(i * 3.838 - 7.692, 2.302, 5.619 * s, 0.214, 3.809, 0.275, clover);
                flowers(8.347 * s, 0.212, -0.553, 0.211, 1.57);
                seeds(s * 4.156, 0.225, -6.016, 0.137);
            }
            k.carve(storeSign('seed', spruce), 0, 3.091, -5.823, 0.169);
            break;
        case 'hay_bales':
            for (const s of sides) {
                for (let i = 0; i < 3; i++) {
                    k.box(-2.24 + i * 1.747, 1.31, s * 2.503 + 0.381, 0.192, 2.669, 0.494, barley);
                }
                k.box(s * 1.145, 4.627, 0.396, 0.167, 0.242, 4.832, copper);
                k.box(s * 1.144, 4.701, 0.413, 0.175, 0.146, 4.841, oat);
            }
            k.carve(rooster, 0.061, 4.527, -1.066, 0.149);
            break;
        case 'hay_loader_forklift':
            k.joint('vehicle_drive');
            k.box(0, 2.691, -0.211, 2.171, 0.231, 2.093, spruce);
            k.box(0, 2.709, -1.31, 2.109, 0.132, 0.221, rye);
            for (const s of sides) {
                k.box(s * 0.788, 2.496, -1.22, 0.391, 0.278, 0.278, tile);
                k.box(s * 0.791, 2.501, -1.366, 0.242, 0.134, 0.098, lamp);
                k.box(s * 1.097, 1.229, 0.091, 0.467, 0.188, 3.837, clover);
            }
            k.joint();
            break;
        case 'hilltop_stone_silo_farm':
            soil(0.273, pasture);
            k.carve(calf, 5.227, 0.253, -3.137, 0.188, Math.PI);
            bale(2.821, 0.254, -3.951, 0.195);
            k.carve(barrow, -4.281, 0.242, -5.177, 0.159);
            milk(1.733, 0.247, -4.371);
            k.rails(7.367, 0.235, -5.148, 7.367, 4.713, 0.81, 8, cedar);
            break;
        case 'irrigation_pump':
            for (const s of sides) {
                k.box(0, 0.304, s * 2.812, 10.18, 0.122, 0.264, sky);
                k.box(4.811 * s, 0.469, 0, 0.811, 0.582, 5.364, steel);
                k.drum(4.852 * s, 0.681, 0.172, 0.647, 1.034, clover);
                k.drum(4.852 * s, 1.434, 0.172, 0.683, 0.277, honey);
                k.drum(4.852 * s, 1.704, 0.172, 0.476, 0.142, tile);
            }
            flowers(-2.181, 0.278, -3.392);
            k.carve(toolCabinet, 3.425, 0.266, -3.243, 0.134);
            break;
        case 'orchard_cherry_sorter':
            soil(0.145);
            seeds(-3.358, 0.127, -2.329);
            seeds(-1.389, 0.126, -2.389, 0.165);
            k.carve(barrow, 4.631, 0.122, -2.248, 0.155);
            k.box(0, 1.284, -1.114, 8.336, 0.219, 0.414, red);
            k.carve(storeSign('seed', red), 1.037, 2.258, 1.245, 0.138);
            k.box(1.012, 2.732, 1.419, 3.776, 0.391, 0.871, cedar);
            break;
        case 'orchard_packing_shed':
            for (const s of sides) {
                seeds(s * 6.891, 0.767, -4.881, 0.187);
                seeds(s * 4.429, 0.696, -4.844, 0.195);
                k.box(s * 4.989, 4.598, -4.394, 6.041, 0.313, 1.223, spruce);
                for (let i = -2; i <= 2; i++) k.box(4.969 * s + i * 1.161, 4.533, -4.961, 0.546, 0.32, 0.26, cream);
            }
            k.carve(storeSign('seed', clover), 0, 4.165, -4.405, 0.203);
            k.box(0, 4.325, -4.216, 3.844, 0.448, 0.716, cedar);
            break;
        case 'orchard_sorting_line':
            soil(0.136);
            seeds(4.777, 0.104, -0.925, 0.188);
            seeds(4.791, 0.107, 1.267, 0.188);
            k.carve(barrow, -3.069, 0.111, -1.948, 0.173);
            flowers(-2.292, 0.109, 1.915);
            k.box(0, 1.316, -1.218, 8.326, 0.176, 0.391, rye);
            break;
        case 'orchard_windbreak':
            tree(-1.436, 0.759, -1.416, 0.268);
            k.carve(rooster, 0.358, 0.316, -2.661, 0.163);
            tree(3.189, 0.326, 1.141, 0.231);
            break;
        case 'power_pylon':
            for (const s of sides) {
                k.box(0, 6.743, 2.478 * s, 5.614, 0.462, 0.545, tile);
                k.box(0, 6.852, 2.828 * s, 5.665, 0.189, 0.215, honey);
                k.box(2.457 * s, 6.744, 0, 0.539, 0.457, 5.613, tile);
                k.box(0, 13.981, 1.864 * s, 4.156, 0.327, 0.457, steel);
                k.box(1.875 * s, 13.994, 0, 0.457, 0.332, 4.188, steel);
                k.carve(compressor, 4.374 * s, 0.356, -3.902, 0.254);
                k.rails(5.673 * s, 0.356, -5.391, 5.673 * s, 5.41, 0.931, 8, steel);
            }
            break;
        case 'red_barn_courtyard':
            soil(0.289, pasture);
            k.carve(calf, 4.559, 0.266, -3.934, 0.186, Math.PI);
            milk(-4.922, 0.254, -3.778, 0.176);
            bale(-2.691, 0.257, -4.096);
            k.carve(rooster, 0.115, 0.254, -4.424, 0.161);
            k.box(-1.21, 0.227, -5.217, 9.618, 0.232, 1.94, sand);
            k.rails(-5.874, 0.257, -5.936, 3.335, -5.936, 0.912, 7, cedar);
            flowers(-3.378, 0.239, -5.963);
            break;
        case 'rotary_milking_parlor':
            soil(0.156, pasture);
            k.drum(0, 0.093, 0, 2.638, 0.376, steel, 1, 16);
            k.drum(0, 0.437, 0, 2.094, 0.313, clover, 1, 16);
            k.drum(0, 0.535, 0, 0.28, 1.495, steel, 1, 8);
            k.drum(0, 1.981, 0, 0.448, 0.217, cream, 0.824, 8);
            milk(-3.959, 0.129, -1.793);
            milk(-3.976, 0.131, -0.387, 0.148);
            k.carve(calf, 3.955, 0.12, 1.261, 0.148, -1.571);
            k.rails(-4.635, 0.119, 3.177, 4.434, 3.177, 0.803, 8, cedar);
            break;
        case 'seed_planter_tractor':
        case 'working_hay_baler':
            tow(k, id === 'seed_planter_tractor');
            return true;
        case 'seedling_glasshouse':
            k.box(0, 0.563, -4.763, 16.627, 0.457, 2.192, sand);
            k.box(-7.831, 0.566, 1.01, 1.737, 0.455, 7.231, leaf);
            for (const s of sides) {
                flowers(6.082 * s, 0.784, -5.211, 0.196);
                k.carve(planter(cedar, scarlet), 3.313 * s, 0.764, -5.341, 0.14);
                k.box(4.29 * s, 3.896, -4.189, 6.461, 0.303, 0.588, clover);
                k.box(4.268 * s, 4.045, -4.362, 6.406, 0.146, 0.364, oat);
            }
            k.carve(barrow, -7.883, 0.739, 2.763, 0.138, 1.576);
            break;
        case 'silo_pipe':
            for (const s of sides) {
                k.box(-0.918, 5.131, s * 0.321, 6.311, 0.254, 0.157, clover);
                for (let i = 0; i < 6; i++) k.box(-3.481 + i * 1.061, 5.147, s * 0.326, 0.183, 0.491, 0.176, honey);
            }
            break;
        case 'stone_farm_estate':
            k.box(-4.687, 0.378, -5.814, 6.431, 0.489, 2.221, sand);
            k.carve(tradeStall('peach', leaf), -5.488, 0.593, -5.516, 0.173);
            tree(7.556, 0.69, -5.016, 0.217);
            k.box(4.735, 0.404, -5.827, 6.692, 0.516, 2.222, 0x806552);
            k.box(4.738, 0.619, -5.836, 6.584, 0.152, 2.11, leaf);
            flowers(4.617, 0.611, -5.933, 0.167);
            seeds(-2.729, 0.605, -6.137, 0.157);
            k.box(0, 4.242, -4.89, 5.339, 0.437, 1.161, spruce);
            k.carve(storeSign('sun', clover), 0, 3.914, -5.478, 0.177);
            break;
        case 'terraced_rice_farm':
            // Each seed row sits on a different contour. Keep the flat
            // flooded centre of each paddy visible between the banks.
            for (let i = 0; i < 4; i++) {
                const z = -3.501 + i * 2.337,
                    y = 0.494 + i * 0.631;
                k.box(-0.534 + i * 0.364, y, z, 10.858, 0.194, 0.691, leaf);
                for (let j = -1; j <= 1; j++) k.carve(rice, -0.513 + i * 0.366 + j * 3.592, y + 0.047, z, 0.219);
            }
            k.box(0.553, 0.103, -5.893, 13.624, 0.294, 2.481, leaf);
            k.box(0.568, 0.259, -5.966, 11.436, 0.108, 1.484, sand);
            k.box(-0.334, 0.293, -5.184, 8.043, 0.133, 0.348, pasture);
            k.carve(scarecrow, 2.121, 0.306, -5.213, 0.165);
            break;
        case 'terraced_vineyard_gateway':
            soil(0.164);
            for (const s of sides) {
                k.carve(grapevine, s * 3.264, 0.115, -1.839, 0.184);
                k.carve(grapevine, s * 3.561, 0.129, 2.129, 0.196, Math.PI * 0.5);
                k.box(3.197 * s, 4.424, 0, 1.231, 0.314, 1.851, clover);
            }
            bunting(k, -3.311, 3.331, 6.362, -0.833, 0.732, 9, [clover, 0x6c4058, rye]);
            break;
        case 'tile_roof_granary':
            tree(4.951, 0.729, 3.293, 0.204);
            bale(-3.212, 0.735, -4.317, 0.204);
            k.carve(barrow, 3.606, 0.748, -4.376, 0.176);
            k.carve(rooster, 1.83, 0.719, -4.669, 0.146);
            for (const s of sides) {
                k.box(s * 4.983, 0.329, -4.146, 0.98, 0.631, 1.675, steel);
                k.box(s * 4.988, 3.43, -3.783, 0.642, 0.425, 2.151, cedar);
                k.box(s * 4.993, 3.303, -4.452, 0.774, 0.163, 0.832, copper);
            }
            k.box(0, 0.431, -4.363, 3.653, 0.386, 2.47, 0x81736a);
            balcony(k, 0, 3.784, -3.763, 4.881, cedar);
            break;
        case 'tool_shed':
            k.carve(toolCabinet, 4.518, 0.282, -5.687, 0.224);
            k.carve(barrow, -3.741, 0.287, -5.536, 0.202);
            k.carve(dockGoods('timber'), -5.731, 0.273, 0.573, 0.244, 1.566);
            k.box(5.223, 3.807, 0.968, 0.589, 0.383, 5.768, cedar);
            k.panes(0, 2.804, 6.069, 6.778, 1.518, 6, cedar, glass);
            break;
        case 'tractor':
            k.joint('tractor_drive');
            k.box(0, 1.339, -2.406, 1.179, 0.712, 0.256, spruce);
            for (let i = -2; i <= 2; i++) k.box(i * 0.178, 1.345, -2.54, 0.086, 0.579, 0.086, nickel);
            for (const s of sides) {
                k.box(s * 0.688, 1.836, -2.238, 0.376, 0.312, 0.411, tile);
                k.box(s * 0.686, 1.865, -2.442, 0.287, 0.198, 0.113, lamp);
                k.box(s * 1.081, 2.247, 1.152, 0.548, 0.249, 2.387, spruce);
                k.box(s * 1.302, 2.188, 1.147, 0.176, 0.116, 2.35, rye);
                k.strut(s * 0.757, 3.615, -0.143, s * 0.906, 3.252, -0.995, 0.129, carbon);
                k.box(s * 0.906, 3.178, -0.988, 0.193, 0.297, 0.386, steel);
            }
            for (const s of sides) {
                for (const rear of [true, false]) {
                    k.joint('wheel_' + s + '_' + (rear ? '116' : '-156'));
                    k.box(1.242 * s, rear ? 0.984 : 0.656, rear ? 1.16 : -1.56, 0.287, 0.279, 0.281, steel);
                    k.box(1.394 * s, rear ? 0.984 : 0.656, rear ? 1.16 : -1.56, 0.108, 0.163, 0.161, rye);
                }
            }
            k.joint('tractor_drive');
            k.carve(marker(honey), -0.711, 3.664, 1.214, 0.069);
            k.joint();
            return true;
        case 'wind_turbine':
            k.joint('wind_rotor');
            for (let i = 0; i < 3; i++) {
                const a = (i * Math.PI * 2) / 3,
                    x = Math.sin(a),
                    y = Math.cos(a);
                k.strut(9.971 * x, 31 + 9.971 * y, -2.689, 11.064 * x, 31 + 11.064 * y, -2.689, 0.378, scarlet, 0.661);
            }
            k.box(0, 31, -3.652, 0.843, 0.863, 0.356, scarlet);
            k.joint();
            k.carve(watchHut(clover, steel), -3.346, 0.407, -3.668, 0.234);
            flowers(2.221, 0.397, -4.221, 0.24);
            return true;
        case 'windpump_piston_tower':
            soil(0.159, pasture);
            for (const s of sides) {
                k.box(0, 4.262, s * 1.184, 2.678, 0.474, 0.476, spruce);
                k.box(0, 4.366, s * 1.378, 2.722, 0.156, 0.184, rye);
                k.box(s * 1.196, 4.269, 0, 0.488, 0.472, 2.682, spruce);
            }
            flowers(2.944, 0.128, 0.375, 0.15, 1.57);
            k.carve(dockGoods('pump', jade), -2.698, 0.125, 0.771, 0.124);
            break;
    }
    return false;
}
