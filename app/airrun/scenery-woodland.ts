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
import { court } from './scenery-streets';
import { bollard, dockGoods, marker, planter, storeSign, streetLamp, watchHut, windPine } from './voxel-crafts';
import { platformSeat, surveyArray, toolCabinet } from './voxel-fixtures';
import { medicBox } from './voxel-alpine';
import { canoe, fox, mushroomBank, nest, packs, teaTable, trailhead } from './voxel-woodland';

const moss = 0x779842,
    shade = 0x274a42,
    sun = 0xe79f48,
    clay = 0xaf6b3d,
    water = 0x408b97;

// Vertically fractured basalt and small shelves of moss below the tree line.
function column(k: Joinery, x: number, y: number, z: number, h: number, w: number, snow = false) {
    const bands = [0x37414a, 0x505762, 0x475661, 0x657078];
    for (let i = 0; i < 4; i++) {
        const r = w * (1 - 0.104 * i);
        k.box(x + 0.101 * i * w, y + h * (i + 0.49) * 0.25, z, r, h * 0.261, r * 0.822, bands[i]);
    }
    k.box(x + 0.241 * w, y + h, z, 0.834 * w, h * 0.053, w * 0.656, snow ? 0xe0eff4 : shade);
    k.box(x + 0.224 * w, y + h * 1.035, z + 0.061 * w, 0.729 * w, h * 0.057, w * 0.573, snow ? 0xf3fdff : moss);
}

function footbridge(k: Joinery) {
    for (const s of sides) {
        const x = 11.468 * s;
        k.carve(trailhead, x, 5.656, -1.882, 0.199);
        k.carve(streetLamp('lantern'), s * 10.469, 5.647, 1.984, 0.189);
        k.box(x, 5.599, 0.078, 3.985, 0.647, 5.361, clay);
        k.box(x, 5.284, 0.073, 4.427, 0.819, 5.878, 0x697650);
        const a = 10 * s;
        for (const t of sides) k.box(a, 6.022, 1.281 * t, 0.511, 2.245, 0.518, cedar);
        k.carve(windPine(s === 1 ? 'maple' : 'fir'), s * 12.41, 5.638, 0.812, 0.253);
    }
    // Fastenings follow the sag of each side of the footway.
    for (const s of sides)
        for (let i = -5; i < 5; i++) {
            const x = i * 1.976,
                u = x + 1.976;
            const y = 4.434 + 0.025 * x * x,
                v = 4.434 + 0.025 * u * u;
            k.strut(x, y, s * 1.216, u, v, s * 1.216, 0.127, copper);
            if (i % 2 === 0) k.box(x, y - 0.142, s * 1.216, 0.163, 0.409, 0.186, sun);
        }
}

export function woodland(k: Joinery) {
    const id = k.meta.id;
    const fir = (x: number, y: number, z: number, pitch: number) => k.carve(windPine('fir'), x, y, z, pitch);
    const sign = (x: number, y: number, z: number, pitch = 0.165) => k.carve(trailhead, x, y, z, pitch);
    const porch = (x: number, y: number, z: number, pitch = 0.173) => k.carve(streetLamp('lantern'), x, y, z, pitch);
    const log = (x: number, y: number, z: number, pitch = 0.159, angle = 0) => k.carve(dockGoods('timber'), x, y, z, pitch, angle);
    const base = (y = 0.197) => court(k, y, 0x937a5f, 0x605448);
    switch (id) {
        case 'alpine_funicular_drive':
            for (const s of sides) {
                const upper = s === 1;
                k.joint(upper ? 'funicular_car_1' : 'funicular_car_0');
                const x = 1.681 * s,
                    y = upper ? 4.835 : 2.161,
                    z = upper ? 4.228 : -4.57;
                k.box(x, y, z, 2.547, 0.392, 3.392, upper ? jade : scarlet);
                k.box(x, y + 0.196, z, 2.566, 0.092, 3.407, cream);
                for (const t of sides) k.box(x + t * 0.861, y, z - 1.706, 0.312, 0.226, 0.111, lamp);
                k.joint();
                k.box(x * 2.25, upper ? 4.416 : 0.518, 6.137 * s, 2.367, 0.816, 3.431, cedar);
                k.box(x * 2.25, upper ? 4.837 : 0.937, 6.144 * s, 2.466, 0.16, 3.462, clay);
                sign(x * 2.283, upper ? 4.823 : 0.92, 6.752 * s, 0.123);
            }
            return true;
        case 'alpine_timber_lodge':
            k.carve(teaTable, 5.117, 0.739, -4.397, 0.171);
            k.carve(packs, 2.391, 0.621, -4.719, 0.123);
            log(-5.647, 0.761, 2.461, 0.194, 1.571);
            k.carve(storeSign('bird', shade), -0.486, 3.431, -3.905, 0.178);
            k.box(0, 3.811, -3.62, 7.861, 0.291, 0.831, cedar);
            k.carve(planter(cedar, honey), -3.312, 0.753, -4.253, 0.196);
            break;
        case 'alpine_waterfall_traverse':
            // A footbridge supported by cliff anchors. Keep the rock on
            // either bank, leaving open water directly under the deck.
            for (const s of sides) {
                const x = 4.339 * s;
                k.box(x, 0.688, -3.968, 0.583, 1.647, 0.682, shade);
                k.strut(x, 0.249, -2.114, x, 1.439, -4.232, 0.255, cedar);
                k.box(x, 1.212, -3.947, 0.778, 0.219, 1.276, steel);
                k.box(x, 2.561, -4.258, 0.188, 0.394, 0.183, shade);
                k.box(x, 2.693, -4.259, 0.136, 0.121, 0.257, lamp);
                for (const t of sides) k.strut(x - 0.663 * t, 1.274, -4.006, x, 0.714, -4.009, 0.153, copper);
            }
            for (let i = 0; i < 8; i++) {
                const x = (i - 3.5) * 0.291;
                const z = -0.351 - (i % 3) * 0.079,
                    y = 6.374 + Math.sin(i * 1.731) * 0.163;
                k.box(x, (y + 0.473) * 0.5, z, 0.313, y - 0.378, 0.872, [0x46bbca, 0x329bb3, 0x37b9cf, 0x8bdcdf][i % 4]);
                k.box(x, y - 0.094, z + 0.057, 0.315, 0.354, 1.415, 0xacf4ef);
                for (let m = 0; m < 2; m++) {
                    k.motion('stream', i * 0.134 + m * 0.641, y - 0.926, 3.841 + i * 0.167, () => {
                        k.box(x, y - 0.257, z - 0.438, 0.158, 0.691, 0.096, 0xd7fcff);
                        k.box(x - 0.041, y + 0.059, z - 0.456, 0.068, 0.358, 0.114, 0xb4f3ed);
                    });
                }
                k.box(x, 0.561 + (i % 3) * 0.082, -0.836, 0.396, 0.647, 0.836, i % 2 ? 0xdaf8ec : 0x99e2e7);
            }
            column(k, -3.937, 0.279, -2.024, 4.83, 2.06);
            column(k, 4.162, 0.18, -1.385, 4.154, 1.602);
            fir(-3.842, 4.872, -2.133, 0.131);
            k.carve(mushroomBank, 4.594, 4.456, -1.473, 0.133);
            break;
        case 'cedar_canopy_arch':
            k.carve(nest, -1.765, 1.839, -1.161, 0.121);
            fir(2.172, 0.536, 1.593, 0.227);
            k.carve(mushroomBank, -1.99, 0.08, -0.391, 0.147);
            break;
        case 'columnar_basalt_outcrop':
            column(k, -2.182, 0.051, -1.466, 2.647, 1.522);
            column(k, -0.972, 0.075, -1.883, 1.721, 1.355);
            column(k, 1.661, 0.066, -1.763, 3.037, 1.343);
            k.carve(mushroomBank, -2.123, 2.741, -1.441, 0.143);
            break;
        case 'fern_basalt_grotto':
            for (const s of sides) {
                column(k, s * 3.244, 0.069, -1.515, 3.773, 1.74);
                fir(s * 3.254, 3.894, -1.566, s === 1 ? 0.097 : 0.077);
            }
            break;
        case 'forest_log_loader':
            // The source contains a hollow black loading yard frame. Fill
            // the soil to just below the track contacts, with two wheel ruts.
            k.box(0, 0.041, 0, 8.094, 0.134, 16.179, 0x836449);
            for (const s of sides) {
                k.box(s * 1.278, 0.116, 0, 0.927, 0.029, 15.745, 0x604939);
                k.box(s * 3.392, 0.09, 0.01, 1.112, 0.163, 15.937, 0x74804b);
                log(s * 3.118, 0.147, s * 4.922, 0.181, Math.PI * 0.5);
                fir(s * 3.224, 0.128, -s * 6.673, 0.159);
                for (let i = 0; i < 7; i++) k.box(s * 1.273, 0.142, -7.313 + 2.39 * i, 0.868, 0.029, 0.153, 0x533d36);
            }
            k.joint('loader_fork');
            log(0.061, 0.702, -2.77, 0.173);
            k.joint('vehicle_drive');
            for (const s of sides) {
                k.box(s * 1.229, 1.277, -0.082, 0.816, 0.176, 4.103, shade);
                k.box(s * 1.328, 1.281, -0.082, 0.716, 0.085, 4.166, honey);
                k.box(s * 1.318, 1.714, -1.393, 0.407, 0.267, 0.471, carbon);
                k.box(s * 1.324, 1.712, -1.655, 0.268, 0.178, 0.111, lamp);
            }
            k.joint();
            return true;
        case 'forest_river_log_flume':
            base(0.252);
            log(-4.293, 0.207, -2.443, 0.224);
            log(-1.561, 0.207, -2.44, 0.221);
            sign(4.671, 0.206, -2.703);
            k.carve(teaTable, 4.996, 0.213, 4.367, 0.182);
            for (const s of sides) k.box(0, 1.307, s * 1.096, 12.897, 0.229, 0.218, copper);
            break;
        case 'forest_spillway_sluice':
            k.joint('moving_gate');
            for (const s of sides) {
                k.box(s * 1.969, 2.614, 0, 0.414, 4.772, 0.653, jade);
                for (let i = 0; i < 4; i++) k.box(s * 1.981, 0.944 + i * 1.061, 0, 0.441, 0.257, 0.693, honey);
            }
            k.joint();
            k.box(-4.516, 0.235, 1.871, 2.48, 0.31, 6.215, clay);
            k.box(4.541, 0.249, -1.779, 2.428, 0.358, 6.512, clay);
            k.carve(medicBox, -4.526, 0.375, 4.068, 0.171);
            k.rails(3.973, 0.398, -4.845, 3.973, 1.146, 0.872, 7, cedar);
            return true;
        case 'forest_tracking_dish':
            base();
            k.carve(surveyArray, -3.087, 0.152, 2.956, 0.195);
            k.carve(packs, 3.54, 0.151, -2.985, 0.156);
            k.box(0, 0.225, 2.759, 7.138, 0.111, 0.233, sun);
            k.rails(4.589, 0.161, -3.659, 4.589, 0.819, 0.857, 5, shade);
            break;
        case 'hydro_turbine_gallery':
            base();
            k.carve(toolCabinet, -3.571, 0.16, 2.056, 0.159);
            k.carve(watchHut(jade, cedar), 3.716, 0.154, -2.77, 0.173);
            for (const s of sides) {
                k.rails(s * 1.981, 0.16, -2.469, s * 1.981, 2.49, 0.771, 5, copper);
                k.box(s * 2.27, 0.255, 0, 0.35, 0.243, 5.822, honey);
            }
            break;
        case 'lake_counterweight_bridge':
            k.joint('bridge_leaf_0');
            for (const s of sides) {
                k.box(-0.624, 1.211, s * 1.478, 10.427, 0.327, 0.342, shade);
                k.box(-0.622, 1.262, s * 1.659, 10.338, 0.114, 0.173, sun);
                for (let i = 0; i < 4; i++) k.box(i * 2.825 - 4.73, 1.278, s * 1.776, 0.576, 0.124, 0.12, lamp);
            }
            k.joint();
            k.carve(bollard(), 5.657, 0.18, -2.261, 0.138);
            k.carve(bollard(), -5.768, 0.15, 2.124, 0.142);
            return true;
        case 'lakeside_boathouse':
            k.carve(canoe, -1.108, 0.817, -4.844, 0.159, 0.056);
            k.carve(dockGoods('corks', scarlet), 3.881, 0.762, -4.861, 0.168);
            k.carve(storeSign('wave', jade), 0, 2.929, -3.809, 0.171);
            k.box(0, 3.322, -3.476, 7.599, 0.271, 1.124, cedar);
            sign(6.157, 0.77, -2.983, 0.134);
            k.carve(teaTable, -5.691, 0.744, 3.474, 0.154);
            break;
        case 'lakeside_dock':
            k.carve(canoe, -2.156, -0.042, -8.291, 0.334);
            k.carve(canoe, 5.312, -0.066, -8.52, 0.287, -0.113);
            for (const s of sides) {
                k.carve(bollard(), s * 7.416, 1.879, -4.196, 0.195);
                porch(s * 7.772, 1.852, 0.537, 0.241);
                k.box(s * 7.045, 1.854, -1.901, 3.261, 0.594, 6.879, cedar);
                k.box(s * 7.041, 2.122, -1.855, 3.443, 0.124, 6.867, clay);
                k.strut(s * 6.913, 2.215, -4.537, s * 5.767, 0.527, -8.016, 0.083, cream);
            }
            k.carve(teaTable, 1.774, 1.671, -2.151, 0.281);
            break;
        case 'lakeside_stone_abbey':
            base(0.298);
            for (const s of sides) {
                k.carve(planter(steel, s === 1 ? scarlet : honey), s * 3.412, 0.267, -5.027, 0.202);
                porch(s * 1.931, 0.271, -5.12, 0.147);
                k.box(1.02 * s, 0.315, -4.471, 0.161, 0.103, 3.847, sun);
            }
            fir(-5.429, 0.255, -4.695, 0.18);
            break;
        case 'lookout_tower':
            for (const s of sides) {
                k.box(0, 13.619, s * 3.587, 7.271, 0.613, 0.482, shade);
                k.box(0, 13.682, s * 3.864, 7.277, 0.138, 0.141, sun);
                k.box(s * 3.579, 13.606, 0, 0.451, 0.633, 7.314, shade);
                k.strut(s * 2.311, 8.567, -2.307, 3.493 * s, 13.604, -3.509, 0.291, cedar);
                k.box(s * 2.451, 9.244, 0, 0.418, 0.384, 5.181, copper);
                k.carve(marker(honey), s * 3.364, 13.798, -3.159, 0.128);
            }
            k.panes(0, 15.01, -2.684, 5.325, 1.841, 5, cedar, glass);
            break;
        case 'misty_lake_rock_islets':
            column(k, -2.294, -0.056, -1.413, 2.518, 1.661);
            k.box(-2.47, 1.251, -1.964, 2.419, 2.318, 1.455, 0x5a6e71);
            fir(-1.976, 2.396, -1.261, 0.189);
            column(k, 4.948, 0.021, -0.717, 3.437, 2.052);
            column(k, -4.687, 0.017, -1.654, 2.531, 1.633);
            k.carve(fox, 4.987, 3.538, -0.658, 0.152, Math.PI);
            break;
        case 'mountain_cable_car':
            k.joint('cable_cabin');
            for (const s of sides) {
                k.box(-9.122, 6.679, -0.146 + 1.485 * s, 3.643, 0.573, 0.249, scarlet);
                k.box(-9.127, 6.858, -0.143 + 1.588 * s, 3.547, 0.157, 0.191, cream);
                k.panes(-9.123, 7.534, -0.145 + 1.463 * s, 3.339, 1.117, 4, tile);
            }
            k.joint();
            for (const s of sides) {
                k.box(s * 11.96, 11.679, 0, 3.221, 0.368, 3.062, shade);
                k.box(s * 11.96, 11.882, 0, 3.332, 0.151, 3.13, sun);
                k.carve(marker(scarlet), s * 12.726, 11.91, -1.041, 0.113);
                sign(s * 13.388, 3.512, -1.75);
            }
            return true;
        case 'mountain_forest_firewatch':
            for (const s of sides) {
                k.box(0, 6.456, s * 2.571, 5.74, 0.384, 0.488, shade);
                k.strut(1.79 * s, 2.986, -1.764, 2.653 * s, 6.421, -2.58, 0.278, copper);
                k.strut(-1.78 * s, 1.221, s * 1.77, s * 1.754, 4.831, 1.774 * s, 0.169, cedar);
                k.box(0, 2.527, 1.801 * s, 3.924, 0.322, 0.342, cedar);
                k.carve(marker(s === -1 ? honey : scarlet), s * 2.44, 6.565, -2.478, 0.089);
            }
            k.carve(watchHut(jade, cedar), -4.313, 0.062, -2.882, 0.261);
            sign(2.98, 0.048, -3.191);
            break;
        case 'mountain_peak':
            column(k, -7.326, 2.023, 0.753, 11.254, 3.51);
            column(k, -4.462, 7.341, 1.166, 10.289, 3.32, true);
            column(k, 5.315, 5.751, -1.559, 12.425, 3.97, true);
            fir(-7.363, 13.581, 0.545, 0.319);
            fir(-7.775, 13.517, 1.517, 0.213);
            break;
        case 'mountain_rail_viaduct':
            for (const s of sides) {
                k.box(0, 6.78, s * 2.33, 19.185, 0.462, 0.565, shade);
                k.box(0, 6.901, s * 2.621, 19.189, 0.158, 0.163, sun);
                for (let i = 0; i < 5; i++) {
                    k.box((i - 2) * 4.502, 6.657, s * 2.37, 0.873, 0.747, 0.841, steel);
                    k.box((i - 2) * 4.502, 6.674, s * 2.797, 0.471, 0.253, 0.13, lamp);
                }
            }
            break;
        case 'mountain_suspension_gondola':
            k.joint('gondola_carrier');
            for (const s of sides) {
                k.box(s * 1.151, 1.913, -4.012, 0.237, 0.533, 2.243, shade);
                k.box(s * 1.244, 2.104, -4.012, 0.158, 0.112, 2.242, sun);
                k.box(s * 0.679, 2.014, -5.134, 0.264, 0.186, 0.189, lamp);
            }
            k.joint();
            k.carve(platformSeat, 3.451, 0.217, -5.36, 0.157);
            k.carve(packs, 2.517, 0.206, -5.256, 0.131);
            sign(-3.479, 0.211, 5.694, 0.132);
            k.box(0, 0.27, -5.475, 9.433, 0.105, 0.267, sun);
            return true;
        case 'narrow_bridge_arch':
            for (const s of sides) {
                k.box(0, 16.121, s * 2.337, 24.069, 0.431, 0.631, shade);
                k.box(0, 16.182, s * 2.681, 24.108, 0.122, 0.121, copper);
                for (let i = 0; i < 5; i++) k.box(-9.956 + i * 4.985, 16.184, s * 2.727, 0.807, 0.282, 0.117, lamp);
                porch(9.413 * s, 16.903, -1.959, 0.24);
            }
            break;
        case 'park_ranger_station':
            k.strut(7.199, 0.359, 3.084, 7.132, 7.513, 3.09, 0.461, cedar);
            k.strut(7.16, 5.597, 3.098, 7.593, 6.121, 3.094, 0.196, cedar);
            k.carve(teaTable, -6.788, 0.681, -5.219, 0.275);
            k.carve(trailhead, 3.739, 0.652, -6.884, 0.193);
            k.carve(medicBox, -1.938, 1.837, -4.483, 0.155);
            k.carve(packs, 2.248, 1.79, -4.627, 0.159);
            k.carve(storeSign('bird', shade), 0, 4.96, -4.388, 0.23);
            k.box(0, 5.357, -4.109, 3.796, 0.392, 0.775, shade);
            for (const s of sides) k.box(s * 2.013, 0.382, -5.946, 0.728, 0.948, 4.025, cedar);
            break;
        case 'pine_cluster':
            fir(-2.975, 1.628, -5.687, 0.429);
            fir(5.989, 1.553, 4.831, 0.375);
            k.carve(fox, 0.461, 2.214, -5.619, 0.221, -0.432);
            k.carve(mushroomBank, -1.581, 2.118, -5.821, 0.199);
            break;
        case 'pine_tree_single':
            k.carve(nest, 0.089, 1.64, -0.414, 0.096);
            k.carve(mushroomBank, 0.446, 0.065, 0.251, 0.141);
            break;
        case 'ranger_rescue_hoist':
            base();
            k.joint('lift_carriage');
            k.box(0, 1.118, -1.725, 4.886, 0.585, 0.281, scarlet);
            k.box(0, 1.123, -1.889, 1.011, 0.129, 0.089, cream);
            k.box(0, 1.126, -1.887, 0.19, 0.507, 0.093, cream);
            k.carve(medicBox, 1.626, 1.155, -0.119, 0.159);
            k.joint();
            sign(3.548, 0.151, -2.443);
            k.carve(packs, -3.817, 0.161, 1.385, 0.15);
            return true;
        case 'river_lock':
            for (const s of sides) {
                k.joint(s === -1 ? 'lock_gate_left' : 'lock_gate_right');
                k.box(2.63 * s, 2.441, -0.396, 5.204, 0.566, 0.364, shade);
                for (let i = 0; i < 6; i++) k.box((0.397 + i * 0.883) * s, 2.498, -0.601, 0.547, 0.255, 0.132, sun);
                k.joint();
                k.carve(watchHut(jade, cedar), 7.248 * s, 3.662, 5.38 * s, 0.273);
                k.carve(bollard(), s * 6.688, 3.632, -6.132 * s, 0.193);
                k.rails(8.389 * s, 3.647, -7.897, 8.389 * s, 7.912, 1.083, 12, steel);
                k.box(s * 5.733, 3.751, 0.215, 0.279, 0.16, 16.81, honey);
            }
            return true;
        case 'rocky_ridge':
            column(k, 5.728, 5.448, 0.153, 11.252, 3.043);
            column(k, -6.046, 2.561, -0.09, 10.47, 3.55);
            column(k, -3.575, 6.291, 0.812, 11.443, 2.758);
            fir(-2.975, 18.025, 0.763, 0.277);
            break;
        case 'rope_bridge':
            footbridge(k);
            return true;
        case 'suspension_cable_tensioner':
            base();
            k.carve(toolCabinet, -3.896, 0.176, 2.834, 0.134);
            k.carve(marker(honey), 4.027, 0.148, -2.528, 0.139);
            for (const s of sides) {
                k.box(0, 0.203, s * 1.961, 8.379, 0.152, 0.176, clay);
                k.rails(-2.759, 0.159, 2.216 * s, 2.892, 2.216 * s, 0.842, 6, sun);
            }
            break;
        case 'timber_sawmill_complex':
            base();
            log(4.308, 0.164, -2.456, 0.225);
            log(-3.187, 0.162, 2.766, 0.187);
            k.carve(toolCabinet, 4.803, 0.158, -0.192, 0.161);
            k.carve(storeSign('mill', shade), 0.911, 4.876, -1.971, 0.173);
            k.box(0.206, 5.148, -1.751, 6.525, 0.298, 0.712, cedar);
            k.box(0, 0.233, -2.191, 6.625, 0.144, 0.191, sun);
            break;
        case 'waterfall_cliff':
            for (let i = 0; i < 10; i++) {
                const x = (i - 4.5) * 0.373,
                    z = -9.952 - 0.037 * (i % 4),
                    h = 18.933 + 0.137 * Math.cos(i * 1.289);
                k.box(x, h / 2, z, 0.408, h, 0.299, [0x3698bb, 0x48becb, 0x59d2d3, 0x56cdd9][i % 4]);
                k.box(x, h - 0.091, z + 0.174, 0.437, 0.536, 0.831, 0xd4fbf3);
                const speed = 5.337 + 0.877 * (i % 5);
                for (let n = 0; n < 3; n++)
                    k.motion('stream', i * 0.372 + (n * (h - 0.863)) / (3 * speed), h - 0.863, speed, () => {
                        k.box(x, h - 0.345, z - 0.171, 0.162, 1.238, 0.082, 0xc9f4ec);
                        k.box(x + 0.112, h - 0.736, z - 0.172, 0.087, 0.458, 0.073, 0xf6fbed);
                    });
                k.box(x, 0.617 + 0.211 * Math.sin(i * 1.67), z - 0.142, 0.584, 1.04, 0.914, 0xb6e8eb);
            }
            for (const s of sides) {
                column(k, 6.286 * s, 0.26, -4.725, 9.815, 3.337);
                column(k, 8.721 * s, 1.671, -2.244, 13.828, 3.284);
                fir(8.986 * s, 15.797, -2.133, 0.33);
                fir(s * 6.053, 10.459, -4.841, 0.261);
            }
            for (let i = -3; i <= 3; i++) {
                const z = -9.18 - 1.313 * Math.cos(i * 0.941);
                k.box(i * 1.045, 0.256, z, 1.183, 0.433, 2.154, 0x88cddd);
                k.box(i * 1.062, 0.438, z - 0.861, 0.835, 0.311, 1.177, i % 2 ? 0xd9f4ec : nickel);
            }
            break;
        case 'wooden_cabin':
            k.strut(-5.891, 0.347, 3.003, -5.88, 7.446, 3.087, 0.492, cedar);
            k.strut(-5.88, 6.103, 3.088, -5.579, 6.541, 3.354, 0.196, cedar);
            k.carve(canoe, -4.812, 0.817, -6.193, 0.263, 0.352);
            k.carve(fox, 6.437, 0.513, -3.982, 0.192, Math.PI);
            log(5.156, 0.424, 1.445, 0.279, 1.57);
            k.carve(planter(cedar, sun), 1.671, 1.715, -4.751, 0.238);
            k.carve(planter(cedar, scarlet), -1.754, 1.697, -4.763, 0.238);
            break;
        case 'woodland_lookout_windstation':
            base(0.268);
            k.carve(packs, -2.585, 0.237, 1.983, 0.141);
            k.carve(teaTable, 2.864, 0.221, -1.68, 0.133);
            sign(2.707, 0.214, 1.965, 0.119);
            k.box(0, 0.292, -1.752, 3.643, 0.118, 0.217, shade);
            break;
        case 'woodland_piston_pump':
            base();
            k.carve(dockGoods('pump', jade), -2.849, 0.156, 2.532, 0.17);
            k.carve(dockGoods('drums', shade), 2.68, 0.153, -2.556, 0.124);
            k.box(2.587, 0.309, -0.88, 1.329, 0.437, 2.021, cedar);
            k.box(2.573, 0.544, -0.856, 1.057, 0.073, 1.754, water);
            k.strut(0.835, 1.242, -0.537, 2.478, 1.237, -0.629, 0.184, steel);
            k.box(2.497, 0.973, -0.633, 0.204, 0.697, 0.216, steel);
            break;
    }
    return false;
}
