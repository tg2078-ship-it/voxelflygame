import { type Joinery, blue, carbon, cedar, copper, cream, honey, jade, lamp, scarlet, sides, steel, tile } from './scenery-joinery';
import { balcony, bunting, court, sand, stoop } from './scenery-streets';
import { cactus, dockGoods, marker, storeSign, tradeStall, watchHut } from './voxel-crafts';
import { roadCone, surveyArray, toolCabinet } from './voxel-fixtures';
import {
    adobe,
    banner,
    camel,
    kiln,
    limewash,
    mineralBin,
    mosaic,
    turquoise,
    urns,
    windcatcher,
    yardFloodlight,
} from './voxel-canyon';

// Layers get thinner with altitude. Each ledge has a square shadow line,
// a sunlit lip and a different horizontal shear.
function hoodoo(k: Joinery, x: number, y: number, z: number, r: number, h: number, lean: number, plant = false) {
    const banks = [kiln, 0xbe643d, 0xa95b43, 0xcd7142, adobe, 0xefab6c, 0xdd8a50, 0xffc889];
    for (let i = 0; i < 8; i++) {
        const t = i / 8,
            w = r * (1 - 0.436 * t - 0.08 * Math.sin(i * 1.543));
        k.box(x + lean * t, y + h * (t + 0.058), z + lean * t * 0.191, w * 1.894, h * 0.145, w * 1.454, banks[i]);
        if (k.fine && i % 3 === 1)
            k.box(x + lean * t, y + h * (t + 0.107), z + lean * t * 0.191, w * 1.966, h * 0.028, w * 1.556, i > 3 ? limewash : adobe);
    }
    if (plant) k.carve(cactus(), x + lean * 0.857, y + h * 0.989, z + lean * 0.167, Math.min(0.199, r * 0.11));
}

function oilfield(k: Joinery) {
    k.joint('walking_beam');
    for (const s of sides) {
        k.box(0.058, 6.834, s * 0.314, 5.98, 0.147, 0.165, honey);
        k.box(0.03, 6.663, s * 0.311, 5.988, 0.234, 0.177, blue);
    }
    k.joint();
    k.carve(watchHut(blue, steel), 5.876, 0.269, -4.478, 0.274);
    k.carve(dockGoods('drums', blue), -5.326, 0.261, -4.19, 0.261);
    k.carve(dockGoods('drums', scarlet), -6.585, 0.264, -1.729, 0.179);
    for (const s of sides) {
        const x = s * 6.273;
        k.drum(x, 0.276, 4.057, 1.315, 2.091, steel);
        k.drum(x, 1.62, 4.057, 1.343, 0.293, honey);
        k.drum(x, 2.306, 4.057, 1.349, 0.271, blue, 0.835);
        k.box(x, 2.711, 4.057, 0.718, 0.317, 0.667, carbon);
        k.box(x, 0.739, 1.983, 0.291, 0.291, 2.681, tile);
        k.box(x * 0.79, 0.741, 0.653, 2.976, 0.311, 0.318, tile);
        k.carve(yardFloodlight, s * 7.764, 0.263, -4.575, 0.165);
    }
    k.box(0, 0.722, 0.677, 8.275, 0.273, 0.268, steel);
}

export function canyon(k: Joinery) {
    const id = k.meta.id;
    const agave = (x: number, y: number, z: number, pitch: number) => k.carve(cactus(), x, y, z, pitch);
    const flood = (x: number, y: number, z: number, pitch = 0.148) => k.carve(yardFloodlight, x, y, z, pitch);
    const flag = (x: number, y: number, z: number, pitch = 0.179, s = 1) => k.carve(banner, x, y, z, pitch, s === 1 ? 0 : Math.PI);
    const desert = (y = 0.245) => court(k, y, 0xe5bd84, sand);
    switch (id) {
        case 'adobe_caravanserai':
            k.carve(urns, 5.126, 0.253, -7.354, 0.216);
            k.carve(camel, -5.169, 0.247, -7.369, 0.181);
            k.carve(mosaic, 0, 3.047, -6.669, 0.186);
            for (const s of sides) flag(2.193 * s, 0.261, -7.412, 0.142, s);
            return true;
        case 'ancient_stone_aqueduct':
            for (const s of sides) {
                k.box(0, 6.417, s * 2.296, 19.039, 0.286, 0.37, adobe);
                k.box(0, 6.327, s * 2.389, 19.236, 0.127, 0.338, turquoise);
                k.box(0, 6.886, s * 2.247, 19.267, 0.216, 0.454, limewash);
                for (let i = -2; i <= 2; i++) {
                    const x = i * 4.455;
                    k.box(x, 5.627, s * 2.3, 1.378, 0.774, 0.739, kiln);
                    k.carve(mosaic, x, 5.505, s * 2.654, 0.098);
                }
            }
            break;
        case 'bucket_wheel_excavator':
            k.joint('vehicle_drive');
            for (const s of sides) {
                k.box(s * 1.392, 1.226, 0.039, 0.719, 0.274, 4.447, carbon);
                k.box(s * 1.417, 1.257, 0.063, 0.767, 0.115, 4.401, honey);
                k.box(s * 1.336, 1.296, -2.014, 0.291, 0.297, 0.586, lamp);
            }
            k.joint('bucket_wheel');
            for (const s of sides) {
                k.box(0.664 + 0.522 * s, 4.281, -5.192, 0.297, 0.846, 0.857, steel);
                k.box(0.664 + 0.696 * s, 4.281, -5.192, 0.127, 0.384, 0.397, honey);
            }
            k.joint();
            return true;
        case 'canyon_bascule_crossing':
        case 'sandstone_lifting_drawbridge': {
            const old = id.startsWith('sandstone');
            k.joint('bridge_leaf_0');
            for (const s of sides) {
                k.box(-0.606, 1.807, s * 2.549, 17.296, 0.483, 0.42, old ? kiln : steel);
                k.box(-0.623, 1.941, s * 2.755, 17.271, 0.163, 0.148, old ? turquoise : honey);
                for (let i = 0; i < 6; i++) k.box(-7.547 + 2.722 * i, 1.731, s * 2.735, 0.614, 0.182, 0.23, lamp);
            }
            k.joint();
            for (const s of sides) {
                if (old) flag(8.356, 0.193, s * 3.3, 0.133);
                else k.carve(marker(honey), -7.786, 2.294, s * 2.966, 0.121);
            }
            return true;
        }
        case 'canyon_bridge':
        case 'railroad_trestle': {
            const rail = id.startsWith('rail');
            for (const s of sides) {
                const t = rail ? 1.479 : 2.514;
                k.box(0, 13.823, s * t, 33.302, 0.686, 0.592, rail ? cedar : tile);
                k.box(0, 13.667, s * (t + 0.21), 33.661, 0.166, 0.243, rail ? copper : honey);
                for (let i = -2; i <= 2; i++) {
                    const x = i * 6.638;
                    k.box(x, 13.747, t * s, 1.273, 1.27, 0.758, rail ? kiln : steel);
                    k.box(x, 13.786, (t + 0.364) * s, 0.674, 0.327, 0.238, rail ? limewash : 0xff7233);
                }
                if (rail) {
                    flood(18.578 * s, 14.12, 2.09, 0.186);
                    k.carve(mineralBin, 20.466 * s, 14.036, -1.952, 0.211);
                } else {
                    agave(20.746 * s, 14.252, 1.941, 0.184);
                    flag(18.694 * s, 14.117, -1.986, 0.148, s);
                }
            }
            return true;
        }
        case 'canyon_gate':
            for (const s of sides) {
                k.box(s * 10.059, 17.965, 0, 5.019, 0.379, 4.744, limewash);
                flag(s * 10.676, 18.066, 0.68, 0.183, s);
                k.box(s * 9.955, 15.487, -2.374, 1.932, 4.691, 0.624, kiln);
                k.carve(mosaic, s * 9.936, 15.191, -2.76, 0.169);
                k.box(s * 9.954, 13.89, -2.681, 1.997, 0.329, 0.216, turquoise);
            }
            break;
        case 'canyon_rail_mine_cart':
            k.joint('mine_cart_travel');
            k.carve(mineralBin, 0.02, 1.575, 0, 0.171, Math.PI * 0.5);
            for (const s of sides) {
                k.box(0, 1.077, s * 1.643, 1.942, 0.338, 0.287, honey);
                k.box(0, 1.109, s * 1.769, 1.211, 0.174, 0.111, carbon);
            }
            k.joint();
            flood(2.79, 0.093, 5.132, 0.113);
            k.box(2.353, 0.127, 4.474, 1.568, 0.321, 2.932, sand);
            return true;
        case 'canyon_suspension_pylon':
            for (const z of [-2.559, 1.511]) {
                k.box(-3.382, 0.328, z, 1.036, 0.673, 0.533, steel);
                k.box(-2.734, 0.326, z, 1.987, 0.349, 0.434, tile);
                k.box(-3.197, 0.433, z, 1.861, 0.115, 0.46, honey);
            }
            k.box(3.987, 0.168, 3.576, 1.029, 0.463, 1.271, steel);
            k.strut(2.007, 0.392, 2.244, 4.003, 0.231, 3.555, 0.305, carbon);
            for (const s of sides) {
                k.box(0, 5.092, 1.579 * s, 3.663, 0.714, 0.532, honey);
                k.box(0, 5.257, 1.836 * s, 3.716, 0.137, 0.166, carbon);
                k.box(1.636 * s, 5.081, 0, 0.542, 0.697, 3.614, honey);
                k.carve(marker(scarlet), 0.736 * s, 10.214, 0.151, 0.107);
                k.box(s * 1.924, 0.433, 0, 1.064, 0.798, 4.957, steel);
            }
            break;
        case 'canyon_switchback_trestle':
            for (const s of sides) {
                k.box(0, 1.687, s * 1.428, 13.891, 0.279, 0.27, cedar);
                for (let i = -2; i <= 2; i++) {
                    k.box(i * 2.782, 1.849, s * 1.46, 0.526, 0.693, 0.321, copper);
                    k.box(i * 2.782, 1.895, s * 1.598, 0.5, 0.225, 0.159, turquoise);
                }
            }
            break;
        case 'deep_well_crank_pump':
            desert(0.126);
            k.carve(urns, -2.455, 0.084, -1.756, 0.142);
            k.drum(1.982, 0.101, -1.506, 0.889, 0.886, adobe);
            k.drum(1.982, 0.876, -1.506, 0.932, 0.239, limewash);
            k.drum(1.982, 1.11, -1.506, 0.718, 0.031, turquoise);
            k.strut(0.53, 1.362, -0.61, 2.129, 1.925, -1.403, 0.202, steel);
            k.box(2.088, 1.7, -1.41, 0.229, 0.512, 0.216, steel);
            break;
        case 'desert_excavation_crane':
        case 'desert_ore_hoist': {
            const tall = id.startsWith('desert_excavation');
            desert(0.135);
            k.joint('lift_carriage');
            for (const s of sides) {
                k.box(0, 1.255, s * 1.731, 5.655, 0.397, 0.236, tile);
                for (let i = 0; i < 7; i++) k.box(i * 0.844 - 2.549, 1.258, s * 1.853, 0.395, 0.293, 0.137, honey);
            }
            k.joint();
            if (tall) {
                k.carve(dockGoods('drums', scarlet), 4.803, 0.094, -4.682, 0.237);
                k.carve(mineralBin, 1.17, 0.096, -5.188, 0.211);
                k.carve(watchHut(honey, steel), 5.273, 0.101, 2.071, 0.273);
                flood(-4.769, 0.09, -5.197, 0.191);
            } else {
                k.carve(mineralBin, 4.067, 0.091, -2.773, 0.157);
                flood(-3.584, 0.081, -2.91);
            }
            return true;
        }
        case 'desert_observatory':
            k.drum(0, 5.236, 0, 0.621, 0.521, steel, 0.818, 12);
            k.drum(0, 5.642, 0, 0.377, 0.948, copper, 0.764, 12);
            k.drum(0, 6.474, 0, 0.474, 0.492, steel, 0.811, 12);
            k.drum(0, 3.798, 0, 4.865, 0.192, turquoise, 1, 20);
            k.drum(0, 3.957, 0, 4.893, 0.111, limewash, 1, 20);
            k.drum(0, 1.014, 0, 4.746, 0.234, adobe, 1, 20);
            for (const s of sides) {
                k.carve(windcatcher, s * 6.479, 0.257, 3.585, 0.321);
                agave(s * 6.397, 0.256, -3.585, 0.163);
                k.box(s * 1.424, 0.31, -5.729, 0.207, 0.136, 3.173, turquoise);
            }
            k.carve(surveyArray, 6.883, 0.268, 0.032, 0.237);
            k.carve(urns, -3.179, 0.26, -5.553, 0.198);
            break;
        case 'desert_outpost':
            k.box(-0.426, 1.751, -5.926, 4.961, 0.381, 2.07, cedar);
            k.box(-0.452, 1.552, -5.934, 4.99, 0.132, 2.124, turquoise);
            for (const s of sides) {
                const x = -0.476 + 2.019 * s;
                for (const z of [-6.649, -5.253]) {
                    k.box(x, 0.827, z, 0.313, 1.944, 0.308, cedar);
                    k.box(x, 0.231, z, 0.562, 0.53, 0.57, kiln);
                }
                k.strut(x, 1.705, -5.273, x * 0.811, 0.191, -3.113, 0.271, cedar);
            }
            k.box(-4.033, 1.57, 2.986, 1.591, 0.468, 1.412, kiln);
            k.box(-4.052, 0.904, 2.991, 0.938, 1.541, 0.935, adobe);
            k.rails(-3.514, 13.74, -3.526, 3.517, -3.526, 1.26, 9, copper);
            for (const s of sides) {
                k.box(0, 13.688, 3.608 * s, 7.353, 0.441, 0.475, kiln);
                k.box(0, 13.753, 3.877 * s, 7.387, 0.144, 0.157, turquoise);
                k.box(3.604 * s, 13.667, 0, 0.451, 0.486, 7.339, kiln);
            }
            k.carve(storeSign('sun', kiln), 0, 13.431, -3.969, 0.237);
            break;
        case 'desert_rotary_kiln':
            desert(0.145);
            k.carve(mineralBin, 3.174, 0.111, -2.479, 0.191);
            k.carve(dockGoods('drums', steel), -2.877, 0.101, 2.48, 0.179);
            k.joint('rotary_tool');
            for (const s of sides) k.box(1.613 * s, 2.81, 0, 0.13, 1.959, 1.929, carbon);
            k.joint();
            break;
        case 'desert_solar_tracking_field':
            for (const s of sides) {
                k.carve(dockGoods('drums', blue), s * 6.493, 0.214, 5.919, 0.211);
                k.box(s * 4.522, 0.259, 0.861, 0.346, 0.095, 10.318, honey);
                k.rails(7.634 * s, 0.221, 0.129, 7.634 * s, 6.592, 0.975, 6, steel);
            }
            k.carve(toolCabinet, 1.022, 0.219, 6.314, 0.22);
            break;
        case 'desert_stepwell_courtyard':
            for (const s of sides) {
                k.box(0, 2.154, s * 6.322, 12.635, 0.317, 0.405, turquoise);
                k.box(0, 2.293, s * 6.322, 12.841, 0.118, 0.482, limewash);
                k.box(s * 5.048, 3.337, 0, 2.859, 1.942, 3.985, adobe);
                k.carve(mosaic, s * 5.018, 2.751, -2.024, 0.126);
                k.carve(windcatcher, s * 5.377, 4.168, 0.11, 0.198);
                k.carve(urns, s * 3.642, 2.072, -5.671, 0.143);
            }
            bunting(k, -4.981, 4.977, 4.147, -1.941, 0.83, 13, [turquoise, scarlet, honey, cream]);
            return true;
        case 'dune_caravan_outpost':
            desert(0.261);
            k.carve(camel, -3.081, 0.234, -3.565, 0.198, 0.44);
            k.carve(urns, 2.976, 0.235, -5.764, 0.154);
            k.carve(tradeStall('silk', kiln), -5.957, 0.223, 0.871, 0.197, -1.573);
            k.carve(windcatcher, 4.263, 0.23, 4.768, 0.271);
            flag(-6.849, 0.237, -4.979, 0.17);
            break;
        case 'layered_rocks':
            hoodoo(k, -7.222, 0.321, -1.856, 2.275, 9.213, -1.518, true);
            hoodoo(k, 6.524, 0.213, -2.017, 2.242, 7.476, 1.474);
            hoodoo(k, 3.828, 6.109, 2.424, 1.684, 7.969, 1.883, true);
            break;
        case 'mesa_cliff':
            hoodoo(k, -8.238, 7.024, -2.265, 2.725, 10.257, -1.572, true);
            hoodoo(k, -3.047, 12.771, -1.311, 2.88, 6.75, 0.713);
            hoodoo(k, 9.142, 4.231, -1.949, 2.42, 9.687, 0.762, true);
            break;
        case 'mining_conveyor':
            k.carve(mineralBin, -5.557, 0.262, -2.871, 0.263);
            k.carve(mineralBin, -5.691, 0.251, -4.963, 0.278);
            k.carve(toolCabinet, 6.492, 0.246, -4.828, 0.241);
            k.carve(dockGoods('drums', honey), 6.52, 0.241, 3.74, 0.221);
            for (const s of sides) {
                k.rails(8.467 * s, 0.263, -5.19, 8.467 * s, 5.221, 1.095, 9, steel);
                flood(7.476 * s, 0.246, -5.428, 0.215);
                k.box(5.051 * s, 0.332, 0, 0.316, 0.112, 12.141, honey);
            }
            break;
        case 'mobile_sand_screener':
            k.carve(mineralBin, -2.275, 0.177, -2.094, 0.153);
            k.carve(toolCabinet, 3.476, 0.168, -2.392, 0.136);
            k.carve(roadCone, 0.964, 0.112, 1.359, 0.123);
            k.box(0, 0.22, -1.56, 8.199, 0.091, 0.214, scarlet);
            break;
        case 'natural_arch':
            for (const s of sides) {
                hoodoo(k, 11.781 * s, 0.446, -2.182, 2.381, s === 1 ? 12.286 : 9.742, 1.786 * s, true);
                hoodoo(k, 10.334 * s, 9.181, 0.155, 1.785, s === 1 ? 10.024 : 7.119, 0.633 * s);
            }
            break;
        case 'oil_pumpjack':
            oilfield(k);
            return true;
        case 'ore_sorting_turntable':
            k.carve(mineralBin, 3.43, 0.174, 2.772, 0.21);
            k.carve(mineralBin, 3.41, 0.171, -2.744, 0.218);
            k.carve(toolCabinet, -3.841, 0.187, 1.871, 0.161);
            k.rails(-2.476, 0.178, 3.694, 1.932, 3.694, 0.757, 4, tile);
            flood(-3.562, 0.174, -2.976, 0.123);
            break;
        case 'ore_transfer_loader':
            k.joint('vehicle_drive');
            for (const s of sides) {
                k.box(s * 1.124, 1.35, 0.102, 0.468, 0.198, 3.793, honey);
                k.box(s * 0.847, 1.565, -1.732, 0.407, 0.261, 0.413, tile);
                k.box(s * 0.857, 1.566, -1.929, 0.279, 0.178, 0.089, lamp);
                k.box(s * 0.877, 1.155, 1.837, 0.349, 0.204, 0.284, scarlet);
            }
            k.box(0, 1.429, 1.892, 1.648, 0.313, 0.192, tile);
            k.joint();
            break;
        case 'red_mesa_sky_arch':
            hoodoo(k, -4.476, 0.118, -1.593, 1.133, 5.772, -0.443, true);
            hoodoo(k, 4.386, 0.15, 1.041, 0.973, 4.715, 0.327);
            k.carve(banner, 0.131, 6.138, 1.411, 0.115);
            break;
        case 'sandstone_spire':
            hoodoo(k, -4.619, 3.758, -2.221, 1.683, 13.541, -2.169, true);
            hoodoo(k, 1.614, 2.666, -2.938, 1.53, 12.209, 2.443);
            hoodoo(k, -0.143, 7.328, 2.781, 1.296, 13.997, 1.811);
            break;
        case 'sandstone_wall_segment':
            hoodoo(k, -3.743, 6.181, -1.051, 1.669, 5.367, -1.066, true);
            hoodoo(k, 3.092, 5.073, -1.126, 1.433, 5.594, 0.862);
            break;
        case 'sandstone_watchtower':
            for (const s of sides) {
                k.box(0, 8.678, s * 3.496, 7.642, 0.521, 0.936, kiln);
                k.box(0, 8.721, s * 3.989, 7.729, 0.164, 0.261, turquoise);
                k.box(3.56 * s, 8.668, 0, 0.896, 0.529, 7.528, kiln);
                k.box(3.971 * s, 8.719, 0, 0.213, 0.165, 7.722, turquoise);
                k.box(0, 10.16, 3.655 * s, 7.831, 0.397, 0.729, limewash);
                for (let i = -3; i < 4; i++) k.box(i * 1.132, 9.057, s * 3.852, 0.341, 0.497, 0.736, cedar);
                k.carve(windcatcher, 2.429 * s, 10.063, 2.294 * s, 0.238);
                agave(6.393 * s, 0.256, -3.14, 0.195);
            }
            stoop(k, 0, 0.305, -3.859, 2.763, 3.421, cedar, limewash);
            k.carve(tradeStall('orange', turquoise), 5.76, 0.253, -4.891, 0.219);
            k.carve(camel, -5.696, 0.268, -4.379, 0.181);
            k.carve(urns, -2.627, 0.254, -5.216, 0.184);
            return true;
        case 'stirling_solar_dish':
            desert(0.138);
            k.carve(dockGoods('drums', honey), 3.463, 0.093, 2.632, 0.165);
            k.carve(toolCabinet, -3.074, 0.097, -2.192, 0.157);
            for (const s of sides) k.box(s * 2.151, 0.16, 0.032, 0.251, 0.121, 6.955, honey);
            flood(3.757, 0.09, -3.376, 0.104);
            break;
        case 'striped_slot_canyon':
            hoodoo(k, -3.411, 3.142, -2.803, 1.039, 4.813, 0.217, true);
            hoodoo(k, 3.206, 2.818, -3.451, 1.179, 4.661, -0.232);
            hoodoo(k, 3.283, 2.832, 2.331, 0.869, 5.009, 0.106, true);
            break;
        case 'wind_carved_canyon_citadel':
            desert(0.246);
            for (const s of sides) {
                k.carve(tradeStall(s === 1 ? 'orange' : 'silk', s === 1 ? turquoise : kiln), s * 4.543, 0.22, -3.994, 0.204);
                flag(s * 6.859, 0.212, -5.266, 0.174, -s);
                k.box(s * 2.976, 3.423, -1.54, 3.797, 0.261, 0.713, limewash);
            }
            k.carve(urns, 1.951, 0.216, -3.384, 0.177);
            balcony(k, 0, 3.299, -1.788, 3.516, jade);
            bunting(k, -6.816, 6.816, 3.285, -5.269, 0.691, 16, [cream, turquoise, honey, kiln]);
            break;
    }
    return false;
}
