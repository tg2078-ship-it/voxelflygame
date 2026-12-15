import { type Joinery, cedar, copper, glass, lamp, nickel, scarlet, sides, steel, tile } from './scenery-joinery';
import { balcony, court, sand } from './scenery-streets';
import { bollard, dockGoods, marker, planter, storeSign, tradeStall, windPine } from './voxel-crafts';
import { compressor, platformSeat, surveyArray, ticketBooth } from './voxel-fixtures';
import {
    bracket,
    celadon,
    cinnabar,
    drumFace,
    gilt,
    giwa,
    haetae,
    indigo,
    lacquer,
    lantern,
    lotusMedallion,
    lotusPond,
    malachite,
    onggi,
    silkBanner,
    stone,
    stoneLamp,
} from './voxel-palace';

const greyStone = 0x737d86;

function dancheong(k: Joinery, x: number, y: number, z: number, w: number, n: number, scale = 1) {
    k.box(x, y, z, w, scale * 0.447, scale * 0.503, malachite);
    k.box(x, y + 0.225 * scale, z, w * 1.008, scale * 0.171, scale * 0.536, cinnabar);
    k.box(x, y - 0.146 * scale, z, w * 0.998, scale * 0.134, scale * 0.547, celadon);
    const per = w / n;
    for (let i = 0; i < n; i++) {
        const dx = x + (i - (n - 1) * 0.5) * per;
        k.box(dx, y + 0.028 * scale, z, per * 0.73, 0.173 * scale, 0.563 * scale, i % 2 ? indigo : lacquer);
        if (k.fine) k.box(dx, y + 0.039 * scale, z, 0.186 * scale, 0.192 * scale, 0.623 * scale, gilt);
    }
    for (const s of sides) k.carve(bracket, x + s * w * 0.407, y - 0.899 * scale, z, 0.094 * scale);
}

// Underside elevations are surveyed at the two inner posts. The posts must
// reach both native detail levels without puncturing the tiled roof.
function ties(k: Joinery, y: number, x: number, z: number, h: number, soffit: number) {
    const w = Math.min(0.617, 0.11 * x);
    for (const s of sides) {
        k.box(0, y, z * s, 2 * x + w * 1.5, w, w, malachite);
        k.box(0, y - 0.48 * w, z * s, 2 * x + w * 0.9, w * 0.275, w * 1.043, cinnabar);
        k.box(s * x, y, 0, w, w * 0.938, 2 * z + w * 1.62, malachite);
        k.box(s * x, (y + soffit) / 2, 0, 0.734 * w, soffit - y, 0.726 * w, lacquer);
        k.box(s * x, soffit - w * 0.376, 0, 1.041 * w, w * 0.741, z * 1.96, malachite);
        for (const t of sides) {
            k.box(s * x, y - 0.24 * h, t * z, w * 0.847, h * 1.44, w * 0.847, lacquer);
            k.carve(bracket, s * x, y - 0.692 * w, t * z, w * 0.142);
        }
    }
}

function palaceDoor(k: Joinery, kind: 'lattice' | 'drum' | 'palace') {
    const low = kind === 'palace';
    const w = low ? 2.368 : kind === 'drum' ? 3.217 : 2.572;
    for (const s of sides) {
        k.joint((low ? 'door_leaf_' : 'door_') + s);
        const x = s * w * 0.514,
            y = low ? 1.827 : 2.623;
        k.box(x, y, -0.371, w * 0.973, 0.196, 0.19, lacquer);
        k.box(x, y + 0.076, -0.47, w * 0.897, 0.052, 0.133, gilt);
        for (const top of sides) {
            const dy = y + top * (low ? 0.874 : 1.564);
            k.box(x, dy, -0.351, w * 0.943, 0.213, 0.21, kind === 'lattice' ? cedar : cinnabar);
            for (let j = 0; j < 4; j++) k.box(s * w * (j + 0.59) * 0.245, dy, -0.458, 0.117, 0.116, 0.087, gilt);
        }
        k.box(s * 0.257, y, -0.463, 0.303, 0.471, 0.171, indigo);
        k.band(0.266 * s, y - 0.007, -0.577, 0.123, 0.057, gilt, false, 8);
        if (kind === 'drum') k.carve(drumFace, x, y, -0.483, 0.161);
        else k.carve(lotusMedallion, x, y + 0.119, -0.457, low ? 0.073 : 0.098);
        k.joint();
        if (low) {
            k.box(2.724 * s, 2.315, 0, 0.427, 4.324, 0.613, lacquer);
            k.box(2.719 * s, 4.037, 0, 0.481, 0.543, 4.755, malachite);
            k.box(2.72 * s, 4.117, 0, 0.526, 0.134, 4.777, cinnabar);
            k.box(s * 1.556, 0.592, -2.217, 0.731, 0.499, 0.312, stone);
            k.box(s * 1.553, 0.318, -2.218, 0.885, 0.291, 0.489, giwa);
        }
        k.carve(lantern, (w + 0.904) * s, low ? 0.362 : 0.242, -1.77, 0.137, s === 1 ? Math.PI : 0);
    }
    dancheong(k, 0, low ? 3.796 : 5.527, low ? -0.655 : -0.784, w * 2.48, 9, 0.79);
}

// The sliding gate and the instrument both fit under this pavilion. The
// instrument is free to turn, the eaves attach only to the corner posts.
function pavilion(k: Joinery, roof = 4.271) {
    for (const s of sides) {
        dancheong(k, 0, roof, s * 2.296, 6.784, 7, 0.76);
        k.box(s * 2.58, 3.246, -2.573, 0.074, 1.812, 0.073, cedar);
        k.box(s * 2.446, 3.854, -0.021, 0.252, 1.526, 0.289, lacquer);
        k.box(s * 2.436, 4.181, 0, 0.312, 0.296, 4.857, malachite);
        k.carve(stoneLamp, 3.345 * s, 0.366, -2.797, 0.094);
    }
}

function fortress(k: Joinery, steps: boolean) {
    ties(k, 12.157, 6.678, 2.258, 2.061, 12.774);
    for (const s of sides) {
        dancheong(k, 0, 11.361, s * 3.286, 15.45, 13, 1.085);
        k.carve(silkBanner, 10.697 * s, 8.022, -2.655, 0.214, s === 1 ? 0 : Math.PI);
        k.carve(stoneLamp, s * 12.668, 7.921, 1.863, 0.201);
        for (let i = 0; i < 4; i++) {
            const x = s * (7.673 + i * 1.971);
            k.box(x, 7.882, -2.814, 1.976, 0.437, 0.928, giwa);
            k.box(x, 8.169, -2.852, 1.312, 0.625, 0.861, stone);
            k.box(x, 8.44, -2.857, 1.378, 0.211, 0.984, giwa);
        }
        if (steps) {
            // The threshold meets the abutments outside the five-metre flight lane.
            k.box(s * 3.688, 0.167, -3.341, 0.687, 0.397, 1.341, stone);
            k.box(s * 3.689, 0.415, -3.373, 0.761, 0.167, 1.283, greyStone);
            k.carve(haetae, s * 3.391, 2.231, -8.252, 0.168);
            for (const t of sides) {
                const end = t < 0 ? -12.123 : -3.976;
                k.strut(s * 3.801, 2.193, -8.425, s * 3.801, 0.323, end, 0.393, stone, 0.421);
                k.strut(s * 3.801, 2.372, -8.425, s * 3.801, 0.516, end, 0.139, nickel, 0.492);
            }
        }
    }
}

export function palace(k: Joinery) {
    const id = k.meta.id;
    const light = (x: number, y: number, z: number, h = 0.15) => k.carve(stoneLamp, x, y, z, h);
    const blossom = (x: number, y: number, z: number, h = 0.252) => k.carve(windPine('blossom'), x, y, z, h);
    const jars = (x: number, y: number, z: number, h = 0.149) => k.carve(onggi, x, y, z, h);
    const standard = (x: number, y: number, z: number, h: number) => k.carve(silkBanner, x, y, z, h, x < 0 ? 0 : Math.PI);
    const lampPost = (x: number, y: number, z: number, h = 0.134) => k.carve(lantern, x, y, z, h, x > 0 ? Math.PI : 0);
    const guard = (x: number, y: number, z: number, h = 0.149) => k.carve(haetae, x, y, z, h);
    switch (id) {
        case 'bronze_celestial_orrery':
            court(k, 0.152, stone);
            k.drum(0, 0.087, 0, 2.31, 0.361, giwa, 1, 12);
            k.drum(0, 0.396, 0, 2.269, 0.157, gilt, 1, 12);
            for (let j = 0; j < 12; j++) {
                const a = (j * Math.PI) / 6;
                k.box(Math.sin(a) * 2.011, 0.577, Math.cos(a) * 2.013, 0.142, 0.124, 0.316, j % 3 ? indigo : cinnabar, a);
            }
            k.box(0, 2.091, 0, 0.121, 2.136, 0.135, gilt);
            k.box(0, 3.007, 0, 4.316, 0.091, 0.124, gilt);
            k.joint('celestial_globe');
            k.band(0, 3.003, 0, 0.681, 0.058, gilt, true);
            k.joint();
            for (const s of sides) light(3.058 * s, 0.136, 2.968, 0.105);
            return true;
        case 'cliffside_castle':
            for (let i = 0; i < 6; i++) {
                k.box(-7.56 + i * 1.494, 16.224 + i * 1.106, -6.423, 2.303, 2.654, 2.728, 0x616467);
                k.box(-7.452 + i * 1.497, 17.555 + i * 1.107, -6.536, 2.302, 0.371, 2.725, stone);
            }
            for (const s of sides) {
                k.box(0, 24.893, s * 5.937, 24.68, 1.284, 1.779, 0x606f6f);
                k.box(0, 25.416, s * 6.381, 24.931, 0.398, 1.356, stone);
                for (let i = -5; i <= 5; i++) {
                    k.box(i * 2.188, 25.996, s * 6.673, 1.736, 0.913, 0.929, stone);
                    k.box(i * 2.188, 26.521, s * 6.654, 1.822, 0.274, 1.091, giwa);
                }
                standard(10.711 * s, 25.519, -6.11, 0.25);
                k.carve(windPine(s === 1 ? 'maple' : 'fir'), s * 13.219, 22.673, 2.225, 0.417);
                dancheong(k, 0, 31.226, s * 4.104, 15.814, 11, 1.216);
            }
            break;
        case 'curved_roof_segment':
            for (const s of sides) {
                k.box(0, 0.485, s * 3.412, 9.827, 0.215, 0.382, giwa);
                k.box(0, 0.574, s * 3.637, 9.816, 0.176, 0.108, stone);
                for (let i = -6; i <= 6; i++) k.box(i * 0.755, 0.459, s * 3.706, 0.316, 0.224, 0.168, i % 2 ? nickel : steel);
                k.carve(lotusMedallion, 4.38 * s, 0.445, -3.795, 0.063);
            }
            break;
        case 'fortress_lifting_portcullis':
            k.joint('moving_gate');
            for (const s of sides) {
                k.box(0, 1.088, 0.266 * s, 5.997, 0.365, 0.197, lacquer);
                for (let i = 0; i < 7; i++) k.box((i - 3) * 0.827, 1.093, 0.362 * s, 0.166, 0.184, 0.158, gilt);
            }
            k.joint();
            dancheong(k, 0, 5.492, -0.723, 9.264, 11, 0.839);
            for (const s of sides) guard(s * 4.103, 0.145, -1.792, 0.137);
            return true;
        case 'fortress_wall_gate':
        case 'palace_wall_pavilion':
            fortress(k, id === 'fortress_wall_gate');
            break;
        case 'gwangan_bridge':
            for (const s of sides) {
                k.box(0, 8.181, s * 4.356, 73.71, 0.718, 0.734, indigo);
                k.box(0, 8.287, s * 4.718, 73.516, 0.167, 0.191, 0x3cd5dc);
                for (let i = -9; i <= 9; i++) {
                    k.box(3.802 * i, 8.236, 4.791 * s, 0.606, 0.29, 0.198, i % 2 ? lamp : 0x85edee);
                }
                for (const t of sides) {
                    k.box(20.048 * t, 13.087, s * 4.374, 2.416, 1.317, 1.619, tile);
                    k.box(20.042 * t, 13.162, s * 5.165, 2.323, 0.559, 0.337, indigo);
                    k.box(20.034 * t, 13.182, s * 5.326, 1.962, 0.22, 0.174, 0x4cb9e5);
                    k.carve(marker(scarlet), 20.043 * t, 27.485, s * 4.191, 0.159);
                }
            }
            return true;
        case 'hanok_bridge_pavilion':
            for (const s of sides) {
                dancheong(k, 0, 6.308, s * 2.091, 11.762, 9, 0.938);
                k.box(0, 3.229, s * 2.216, 12.028, 0.291, 0.378, cinnabar);
                k.rails(-5.776, 3.377, s * 2.261, 5.79, s * 2.261, 0.893, 11, lacquer);
                lampPost(5.132 * s, 3.32, -1.482, 0.112);
            }
            break;
        case 'hanok_courtyard_rotating_grain_mill':
            pavilion(k);
            jars(-2.698, 0.352, -1.261, 0.117);
            k.carve(dockGoods('straw'), 2.723, 0.35, 1.447, 0.124);
            break;
        case 'hanok_gate':
            ties(k, 6.803, 6.406, 3.221, 2.229, 8.986);
            for (const s of sides) {
                k.box(4.628 * s, 6.192, -3.133, 0.097, 1.188, 0.097, gilt);
                guard(4.564 * s, 0.251, -5.827, 0.207);
                standard(7.983 * s, 0.154, -5.378, 0.184);
                blossom(10.624 * s, 0.252, 4.876, 0.274);
                k.box(s * 3.017, 0.314, -5.993, 0.266, 0.13, 4.436, giwa);
            }
            k.carve(lotusMedallion, 0, 5.773, -3.15, 0.178);
            k.box(0, 6.413, -2.813, 4.137, 1.92, 0.723, malachite);
            return true;
        case 'hanok_lattice_shutter_house':
            palaceDoor(k, 'lattice');
            return true;
        case 'hanok_workshop':
            ties(k, 7.071, 6.018, 3.629, 2.572, 7.642);
            for (const s of sides) {
                dancheong(k, 0, 6.331, 4.143 * s, 14.086, 13, 1.053);
                lampPost(8.111 * s, 0.211, -5.53, 0.16);
                light(s * 4.532, 1.344, -4.971, 0.146);
            }
            for (const s of sides) k.box(s * 4.116, 5.95, -3.575, 0.103, 2.796, 0.113, cedar);
            jars(-5.712, 1.396, -3.93, 0.169);
            k.carve(tradeStall('silk', indigo), 5.011, 1.282, -3.107, 0.164);
            break;
        case 'harbor_structure':
            for (const s of sides) {
                k.box(0, 4.077, 3.014 + s * 2.04, 34.241, 0.425, 0.536, indigo);
                k.box(0, 4.207, 3.014 + s * 2.281, 34.296, 0.132, 0.18, celadon);
                k.carve(ticketBooth, s * 15.537, 0.604, -2.946, 0.219);
                k.carve(dockGoods('cod'), s * 11.348, 0.603, -2.434, 0.225);
                k.carve(bollard(), 14.646 * s, 0.616, -8.894, 0.234);
                k.carve(platformSeat, s * 4.768, 0.604, -2.276, 0.259);
            }
            break;
        case 'hwangnyong_roof_gateway':
            dancheong(k, 0, 5.345, -3.662, 13.474, 13, 1.04);
            for (const s of sides) {
                lampPost(5.98 * s, 0.781, -4.648);
                guard(3.763 * s, 0.767, -4.611);
            }
            break;
        case 'korean_astronomical_waterclock':
            pavilion(k);
            k.box(0.126, 0.626, -0.047, 5.156, 0.665, 2.455, giwa);
            k.box(0.089, 0.966, -0.022, 5.187, 0.142, 2.51, gilt);
            for (let i = 0; i < 3; i++) {
                const x = (i - 1) * 1.453;
                k.box(x, 1.217 + 0.243 * i, 0.121, 1.096, 0.859 + 0.463 * i, 1.041, lacquer);
                k.drum(x, 1.339 + 0.483 * i, 0.114, 0.664, 0.24, malachite, 1.125);
                k.drum(x, 1.561 + 0.483 * i, 0.109, 0.537, 0.057, 0x65bcbf);
            }
            k.box(0, 1.168, -1.139, 0.466, 1.221, 0.472, malachite);
            k.box(0, 2.109, -1.107, 0.165, 2.623, 0.298, gilt);
            return true;
        case 'korean_cliff_observation_tower':
            for (const s of sides) {
                dancheong(k, 0, 9.038, s * 4.113, 9.066, 9, 0.933);
                dancheong(k, 0, 15.159, s * 4.146, 9.184, 9, 0.941);
                balcony(k, 0, 5.763, s * 4.18, 7.683, lacquer);
                light(s * 4.577, 0.367, -4.493, 0.153);
            }
            break;
        case 'korean_fortress_arch_gate':
            for (const s of sides) {
                guard(s * 4.289, 0.374, -4.601, 0.166);
                standard(s * 6.973, 0.359, -3.86, 0.146);
                k.box(s * 4.675, 5.891, -2.63, 3.845, 0.392, 0.567, giwa);
                k.box(s * 4.651, 5.474, -2.627, 3.767, 0.184, 0.376, stone);
            }
            dancheong(k, 0, 7.022, -2.328, 8.618, 9, 0.747);
            break;
        case 'korean_hanok_courtyard_estate':
            jars(-5.089, 0.361, -5.794, 0.209);
            k.carve(planter(cedar, 0xff8992), 4.019, 0.372, -5.129, 0.197);
            blossom(6.761, 0.349, -5.043, 0.235);
            for (const s of sides) {
                lampPost(s * 1.766, 0.361, -5.545, 0.124);
                k.box(s * 1.146, 0.416, -4.767, 0.139, 0.116, 5.033, stone);
            }
            break;
        case 'korean_market_stall':
            ties(k, 5.419, 4.479, 2.214, 1.923, 5.728);
            k.box(0, 4.648, -2.175, 9.584, 0.317, 0.44, lacquer);
            k.carve(tradeStall('silk', cinnabar), -6.248, 0.274, -3.916, 0.221);
            k.carve(tradeStall('tea', malachite), 6.624, 0.274, -3.753, 0.212);
            jars(4.132, 0.278, -5.421, 0.149);
            standard(-8.618, 0.243, -4.343, 0.167);
            standard(8.662, 0.245, -4.871, 0.155);
            k.carve(dockGoods('parcels', gilt), -2.398, 0.277, -4.382, 0.16);
            k.carve(storeSign('seed', indigo), 0.057, 4.047, -2.384, 0.135);
            break;
        case 'korean_mountain_pagoda_garden':
            k.box(0, 2.193, 0.988, 0.792, 4.516, 0.772, greyStone);
            k.box(0, 3.151, 0.982, 1.584, 0.271, 1.592, stone);
            k.drum(0, 6.657, 0.986, 0.291, 0.68, gilt, 0.395, 6);
            k.carve(lotusPond, 1.457, 0.324, -3.447, 0.178);
            k.carve(lotusPond, -0.867, 0.343, -3.917, 0.115);
            k.carve(windPine('fir'), 7.14, 0.353, 5.155, 0.308);
            k.carve(windPine('maple'), -6.957, 0.369, 4.686, 0.277);
            for (const s of sides) {
                light(s * 4.163, 0.351, -3.33, 0.137);
                k.carve(platformSeat, s * 3.946, 0.353, -5.44, 0.169);
            }
            break;
        case 'korean_palace_double_door':
            palaceDoor(k, 'palace');
            return true;
        case 'korean_palace_throne_hall':
            for (const s of sides) {
                standard(7.523 * s, 0.351, -4.107, 0.21);
                guard(4.52 * s, 0.361, -5.855, 0.173);
                k.box(1.467 * s, 0.468, -5.843, 0.119, 0.176, 2.652, gilt);
            }
            dancheong(k, 0, 5.137, -3.581, 12.588, 13, 1.104);
            k.carve(lotusMedallion, 0, 4.283, -3.938, 0.139);
            break;
        case 'korean_river_seowon_academy':
            blossom(-6.654, 0.366, -5.23, 0.241);
            jars(5.352, 0.337, -5.338, 0.127);
            for (const s of sides) {
                light(2.426 * s, 0.356, -6.041, 0.113);
                k.box(s * 1.052, 0.408, -5.472, 0.151, 0.099, 3.982, stone);
            }
            k.carve(planter(cedar, 0xefd475), 3.824, 0.37, -5.744, 0.145);
            break;
        case 'korean_temple_bell_and_striker':
            pavilion(k);
            k.box(0, 4.246, 0, 5.218, 0.395, 0.419, lacquer);
            k.box(0, 3.961, 0, 0.289, 1.113, 0.278, gilt);
            k.joint('temple_bell');
            k.drum(0, 1.327, 0, 1.053, 0.215, gilt, 0.844, 12);
            k.box(0, 1.339, 0, 2.061, 0.121, 0.131, gilt);
            k.drum(0, 1.406, 0, 0.611, 0.761, 0x846738, 0.843, 12);
            k.drum(0, 2.893, 0, 0.792, 0.117, malachite, 0.949, 12);
            k.joint('bell_log_striker');
            k.box(1.417, 2.236, -1.117, 0.121, 0.467, 0.479, lacquer);
            k.joint();
            return true;
        case 'korean_water_pounding_mill':
            k.joint('pounding_mill_waterwheel');
            k.box(-3.839, 2.147, 0.592, 0.619, 0.614, 1.664, lacquer);
            k.box(-3.836, 2.145, -0.261, 0.341, 0.334, 0.144, gilt);
            k.joint();
            for (const x of [-4.736, 1.892]) k.box(x, 1.121, -2.09, 0.256, 2.213, 0.273, cedar);
            k.box(-3.137, 0.218, 2.616, 5.436, 0.369, 3.821, 0x5da7ad);
            k.box(-3.117, 0.374, 4.303, 5.524, 0.276, 0.416, stone);
            jars(2.502, 0.298, -1.793, 0.114);
            break;
        case 'mountain_temple_main_hall':
            for (const s of sides) {
                dancheong(k, 0, 6.037, s * 5.177, 15.491, 13, 1.036);
                standard(s * 6.511, 0.767, -5.931, 0.141);
                light(s * 3.536, 0.737, -5.893, 0.158);
            }
            k.carve(lotusMedallion, 0, 5.412, -5.527, 0.141);
            break;
        case 'pagoda_five_story':
            k.box(0, 7.053, 0, 1.337, 12.881, 1.379, greyStone);
            for (let i = 0; i < 5; i++) {
                const y = 2.853 + i * 2.157,
                    w = 6.236 - 0.591 * i;
                k.box(0, y, 0, w, 0.347, w, greyStone);
                k.box(0, y + 0.176, 0, w + 0.208, 0.137, w + 0.23, stone);
                k.box(0, y - 0.394, 0, w * 0.479, 1.231, w * 0.487, stone);
                if (k.fine) for (const s of sides) k.box(s * w * 0.494, y - 0.078, -w * 0.479, 0.245, 0.486, 0.239, gilt);
            }
            for (const s of sides) {
                light(4.686 * s, 0.26, -3.889, 0.173);
                blossom(s * 6.819, 0.268, 3.137, 0.269);
            }
            break;
        case 'palace_drum_gateway':
            palaceDoor(k, 'drum');
            return true;
        case 'palace_wall_segment':
            for (const s of sides) {
                k.box(0, 5.81, s * 0.798, 8.341, 0.476, 0.471, giwa);
                k.box(0, 5.577, s * 0.813, 8.298, 0.137, 0.453, stone);
                for (let i = 0; i < 5; i++) {
                    k.box(-3.153 + i * 1.567, 4.396, s * 0.945, 0.537, 0.866, 0.451, greyStone);
                    k.box(-3.144 + i * 1.567, 4.417, s * 1.158, 0.222, 0.644, 0.132, tile);
                }
            }
            break;
        case 'riverside_apartments':
            for (const [x, h, d] of [
                [-13, 32.97, 0],
                [-4, 39.96, 1],
                [6, 44.1, 0],
                [15, 37.1, 2],
            ]) {
                k.box(x, 1.388, 2.448 + d, 8.484, 1.843, 9.616, giwa);
                for (let i = 0; i < 5; i++) {
                    const y = h * (i + 1) * 0.173;
                    k.box(x, y, d - 1.637, 7.514, 0.617, 1.164, i === 4 ? indigo : steel);
                    k.box(x, y - 0.073, d - 2.219, 7.393, 0.131, 0.131, celadon);
                    if (k.fine) k.panes(x, y - 1.124, d - 1.837, 6.786, 1.554, 5, stone, glass);
                }
                k.box(x, 1.837, d - 2.54, 5.615, 0.396, 2.787, indigo);
            }
            for (const s of sides) k.carve(platformSeat, s * 4.549, 0.617, -6.438, 0.269);
            k.box(0, 0.645, -8.153, 38.576, 0.363, 0.674, 0x7faca2);
            break;
        case 'riverside_ferry_gangway':
            k.joint('bridge_leaf_0');
            for (const s of sides) {
                dancheong(k, 0, 5.166, s * 1.89, 11.974, 11, 0.682);
                k.box(0.016, 1.557, 1.653 * s, 12.932, 0.413, 0.312, indigo);
                k.box(0.018, 1.634, 1.794 * s, 12.907, 0.134, 0.246, celadon);
            }
            k.joint();
            return true;
        case 'royal_ancestral_hall':
            for (const s of sides) {
                dancheong(k, 0, 5.719, 4.658 * s, 18.447, 17, 1.08);
                guard(7.756 * s, 0.75, -5.336, 0.134);
                lampPost(4.602 * s, 0.741, -5.677, 0.127);
            }
            break;
        case 'seoul_tower':
            k.carve(surveyArray, 0.247, 29.291, 1.915, 0.187);
            k.drum(0, 25.941, 0, 3.787, 0.191, 0x48c3cd, 1, 20);
            for (const s of sides) {
                k.box(s * 4.978, 4.213, 1.762, 7.925, 0.778, 5.602, greyStone);
                k.box(s * 4.979, 4.655, 1.761, 8.132, 0.236, 5.721, stone);
                k.carve(platformSeat, s * 4.949, 4.73, 1.531, 0.23);
                k.carve(compressor, 3.468 * s, 4.686, 3.172, 0.182);
            }
            return true;
        case 'temple_bell_pavilion':
            ties(k, 5.915, 5.916, 3.477, 2.839, 7.771);
            k.box(0, 6.288, 0, 12.386, 0.449, 0.651, lacquer);
            k.box(0, 6.195, 0, 0.491, 3.657, 0.467, gilt);
            k.drum(0, 3.475, 0, 1.551, 0.396, 0xa67c40, 0.748, 12);
            for (const s of sides) {
                standard(7.738 * s, 0.246, -5.472, 0.192);
                light(s * 4.241, 1.366, -4.261, 0.125);
            }
            return true;
        case 'temple_drum_carriage':
            court(k, 0.415, stone);
            for (const s of sides) {
                lampPost(2.707 * s, 0.376, 1.742, 0.111);
                k.box(s * 1.831, 1.287, 0, 0.327, 1.976, 0.583, lacquer);
                k.box(s * 1.831, 2.176, 0, 0.442, 0.274, 1.651, malachite);
            }
            k.box(0, 2.212, 0, 3.713, 0.18, 0.181, gilt);
            break;
        case 'traditional_pavilion':
            ties(k, 6.066, 4.551, 3.523, 2.402, 8.028);
            for (const s of sides) {
                k.carve(lotusPond, s * 5.308, 0.074, -5.519, 0.217);
                light(s * 5.417, 0.172, -3.729, 0.122);
            }
            return true;
        case 'traditional_rice_huller':
            court(k, 0.163, sand);
            k.box(1.173, 0.736, -0.767, 0.446, 1.216, 2.811, cedar);
            k.box(1.263, 1.554, -0.822, 0.439, 0.413, 2.873, copper);
            jars(-2.34, 0.116, -1.855, 0.113);
            k.carve(dockGoods('straw'), 2.528, 0.122, 2.731, 0.146);
            break;
    }
    return false;
}
