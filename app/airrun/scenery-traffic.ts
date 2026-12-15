import { type Joinery, sides, blue, carbon, copper, cream, glass, honey, lamp, nickel, scarlet, steel } from './scenery-joinery';

// A bus, the streetcar and the elevated commuter share their source body.
// Their hardware is mounted on the moving front and rear separately. Keep
// space clear around the articulated joint as well as the sliding door.
function transit(j: Joinery, kind: 'bus' | 'tram' | 'metro') {
    const metro = kind === 'metro',
        tram = kind === 'tram';
    const y = metro ? 3.01 : 0,
        paint = metro ? 0x1c5697 : tram ? 0x972e29 : 0x147c68;
    const crest = metro ? 0x68e6dd : tram ? 0xf0bc5a : 0xfec445;
    const half = j.fine ? 1.387 : 1.43;
    const x = half + 0.022;
    for (const rear of [false, true]) {
        j.joint(rear ? 'rear_articulation' : 'vehicle_drive');
        const z = rear ? 2.91 : -3.016,
            length = rear ? 5.43 : 5.293;
        j.box(0, y + 3.193, z, half * 2 + 0.06, 0.192, length, paint);
        for (const s of sides) {
            j.box(x * s, y + 3.087, z, 0.087, 0.082, length, crest);
            j.box(x * s, y + 1.205, rear ? 2.87 : -2.174, 0.091, 0.157, rear ? 5.317 : 3.47, crest);
            if (j.fine) {
                for (let m = 0; m < 4; m++) j.box(x * s, y + 3.153, z - 1.67 + m * 1.107, 0.131, 0.063, 0.159, m % 2 ? lamp : nickel);
            }
        }
        if (metro) {
            // Long skirts cover the rubber road-wheel profile. The bogies
            // remain visible through the cutouts between the copper strips.
            j.box(0, y + 0.841, z, 3.286, 0.408, length, paint);
            for (const s of sides) {
                j.box(s * 1.648, y + 0.847, z, 0.086, 0.144, length, cream);
                for (const t of sides) j.box(s * 1.671, y + 0.676, z + t * 1.82, 0.088, 0.16, 0.747, carbon);
            }
            j.box(0, y + 3.335, z, 2.234, 0.174, length - 0.347, nickel);
        } else if (tram) {
            for (const s of sides) {
                const edge = rear ? 5.588 : -5.612;
                j.box(s * 1.328, y + 2.108, edge, 0.124, 2.03, 0.137, copper);
                j.box(s * 0.948, y + 3.323, z, 0.073, 0.129, length - 0.178, cream);
            }
            j.box(0, y + 3.332, z, 1.79, 0.221, length - 0.49, paint);
            for (const s of sides) j.box(s * 0.864, y + 3.492, z, 0.11, 0.146, length - 0.65, copper);
        } else {
            j.box(0, y + 3.427, z, 2.035, 0.274, 2.18, steel);
            for (let k = 0; k < (j.fine ? 9 : 5); k++) {
                const t = k / (j.fine ? 8 : 4);
                j.box(0, y + 3.59, z + (t - 0.5) * 1.859, 1.84, 0.081, 0.086, k === 0 ? cream : carbon);
            }
            if (rear) j.box(0, y + 1.632, 5.494, 1.994, 0.614, 0.319, carbon);
            if (rear) for (let k = -2; k <= 2; k++) j.box(0, y + 1.638 + 0.116 * k, 5.664, 1.915, 0.062, 0.074, carbon);
        }
    }
    j.joint('vehicle_drive');
    if (metro) {
        j.box(0, y + 1.265, -5.876, 2.992, 0.777, 0.793, paint);
        j.box(0, y + 1.74, -5.738, 2.986, 0.353, 0.507, cream);
        j.box(0, y + 0.81, -5.97, 2.772, 0.211, 0.643, carbon);
        for (const s of sides) {
            j.box(s * 1.022, y + 1.356, -6.278, 0.738, 0.238, 0.109, carbon);
            j.box(s * 1.022, y + 1.38, -6.342, 0.591, 0.088, 0.069, crest);
            j.strut(s * 1.368, y + 1.643, -6.19, s * 1.193, y + 3.113, -5.633, 0.167, paint);
        }
        j.joint();
        for (const s of sides) {
            j.box(1.977 * s, 2.939, 0, 0.116, 0.284, 17.88, steel);
            j.box(1.995 * s, 3.14, 0, 0.104, 0.091, 17.88, honey);
            j.rails(s * 1.928, 3.137, -8.868, s * 1.928, 8.868, 0.625, 9, carbon);
        }
    } else if (tram) {
        j.box(0, 1.137, -5.708, 2.619, 0.762, 0.271, paint);
        for (const s of sides) j.box(0.889 * s, 1.17, -5.871, 0.417, 0.26, 0.103, lamp);
        j.box(0, 3.283, -5.677, 1.673, 0.45, 0.182, copper);
        j.box(0, 3.287, -5.785, 1.508, 0.329, 0.068, carbon);
        for (let k = -3; k <= 3; k++) j.box(k * 0.171, 3.288, -5.825, 0.103, 0.151 - (Math.abs(k) % 2) * 0.059, 0.031, lamp);
        for (const s of sides) j.strut(s * 1.223, 0.78, -5.808, 0, 0.58, -5.948, 0.112, copper);
        j.band(0, 1.387, -5.918, 0.243, 0.075, crest);
        j.box(0, 1.387, -5.856, 0.317, 0.317, 0.135, lamp);
    } else {
        j.box(0, 3.174, -5.646, 2.746, 0.234, 0.33, paint);
        j.box(0, 0.817, -5.615, 2.76, 0.241, 0.453, carbon);
        j.box(0, 1.146, -5.604, 1.289, 0.53, 0.258, carbon);
        for (const s of sides) {
            j.box(1.066 * s, 1.175, -5.717, 0.515, 0.287, 0.152, carbon);
            j.box(1.061 * s, 1.178, -5.817, 0.414, 0.128, 0.065, lamp);
        }
        for (let k = 0; k < 3; k++) j.box(0, 1.036 + k * 0.104, -5.765, 1.22, 0.05, 0.077, steel);
    }
}

function commuter(j: Joinery) {
    for (const z of [-12.8, 0, 12.8]) {
        for (const s of sides) {
            j.box(1.576 * s, 1.213, z, 0.103, 0.105, 11.927, 0x21c4c5);
            j.box(s * 1.529, 2.812, z, 0.101, 0.12, 11.945, blue);
            for (const t of sides) {
                j.box(s * 1.576, 1.882, z + t * 3.334, 0.16, 1.846, 0.145, steel);
                j.box(s * 1.562, 1.868, z + t * 4.652, 0.15, 1.804, 0.15, steel);
            }
        }
        j.box(0, 3.204, z, 1.643, 0.504, 2.192, steel);
        j.box(0, 3.394, z, 1.695, 0.178, 2.217, carbon);
        for (const s of sides) {
            j.strut(s * 0.665, 3.497, z - 0.704, s * 0.665, 4.221, z + 0.292, 0.123, copper);
            j.strut(s * 0.665, 4.22, z + 0.292, s * 0.665, 4.637, z - 0.57, 0.093, carbon);
        }
        j.box(0, 4.618, z - 0.57, 2.243, 0.116, 0.131, nickel);
    }
    for (const s of sides) {
        j.box(0, 1.017, s * 18.797, 3.026, 0.776, 0.754, blue);
        j.box(0, 1.537, s * 18.758, 2.94, 0.261, 0.512, 0x2db8b7);
        j.box(0, 2.114, s * 18.802, 2.752, 0.901, 0.156, glass);
        j.box(0, 2.151, s * 18.91, 0.087, 0.976, 0.102, carbon);
        for (const t of sides) {
            j.box(1.025 * t, 1.154, s * 19.187, 0.471, 0.131, 0.122, lamp);
            j.strut(1.46 * t, 1.473, s * 19.019, 1.382 * t, 2.897, s * 18.719, 0.16, cream);
        }
    }
}

function coupe(j: Joinery) {
    for (const s of sides) {
        j.strut(s * 0.707, 1.392, -0.528, s * 0.752, 0.943, -1.065, 0.068, cream);
        j.strut(s * 0.709, 1.393, 0.935, s * 0.767, 0.901, 1.418, 0.081, cream);
        j.box(s * 0.79, 1.124, 0.14, 0.084, 0.408, 0.091, carbon);
        j.box(s * 0.917, 0.64, 0, 0.095, 0.097, 2.05, 0x41bfd5);
        j.box(s * 0.934, 1.157, -0.897, 0.201, 0.144, 0.217, 0x245d80);
        j.box(s * 0.328, 0.984, -1.615, 0.165, 0.042, 0.941, cream);
        j.box(s * 0.696, 1.013, 1.756, 0.108, 0.246, 0.135, carbon);
    }
    j.box(0, 1.151, 1.757, 1.855, 0.078, 0.237, 0x245d80);
    j.box(0, 0.43, -2.16, 1.867, 0.091, 0.315, carbon);
    j.box(0, 1.494, 0.234, 1.171, 0.049, 1.14, glass);
    for (const i of [11, 12, 13, 14]) {
        // These discs turn on the original rotating hub, including in replays.
        const s = i <= 12 ? -1 : 1,
            z = i % 2 ? -1.35 : 1.35;
        j.joint('wheel_' + i);
        j.box(0.99 * s, 0.4, z, 0.069, 0.278, 0.279, carbon);
        j.box(1.031 * s, 0.4, z, 0.053, 0.155, 0.148, honey);
    }
}

function aerial(j: Joinery) {
    if (j.meta.id === 'cargo_drone') {
        j.joint('airframe_hover');
        for (const side of sides)
            for (const dir of sides) {
                const x = side * 3.19,
                    z = dir * 2.684;
                j.strut(0.703 * side, 7.24, dir * 0.594, x, 7.952, z, 0.159, steel);
                j.strut(0.906 * side, 7.74, dir * 0.631, x, 7.821, z, 0.188, honey);
                j.drum(x, 7.829, z, 0.416, 0.23, carbon, 0.94);
                j.drum(x, 8.013, z, 0.331, 0.137, side < 0 ? scarlet : 0x3de2a7, 0.953);
            }
        j.joint('cargo_pendulum');
        for (const s of sides) {
            j.box(s * 1.603, 2.175, 0, 0.252, 2.903, 3.091, 0xe28322);
            j.box(s * 1.603, 3.664, 0, 0.304, 0.18, 3.114, carbon);
            for (const t of sides) {
                j.box(s * 2.32, 2.173, t * 1.496, 0.176, 2.897, 0.17, steel);
                j.box(s * 2.32, 3.565, t * 1.496, 0.261, 0.197, 0.258, honey);
            }
        }
        return;
    }
    // Civilian banner tug. The pennant and empennage keep their own pivots.
    for (const s of sides) {
        const tip = s * 5.287;
        j.box(tip, 1.105, -0.687, 0.172, 0.2, 1.28, scarlet);
        j.box(tip, 1.285, -0.365, 0.092, 0.283, 0.642, scarlet);
        j.box(tip, 1.449, -0.354, 0.12, 0.087, 0.631, cream);
        j.box(tip, 1.279, -0.723, 0.121, 0.141, 0.166, s > 0 ? 0x61f1ba : scarlet);
        j.strut(s * 0.596, -0.186, -0.684, s * 3.147, 1.02, -0.867, 0.082, nickel);
        for (let k = 0; k < 3; k++) j.box(s * (4.147 + k * 0.233), 1.117, -0.838, 0.147, 0.068, 0.718, k === 2 ? copper : scarlet);
    }
}

// A red postman's scarf marks the lead bird. The other six each have
// their own pose and wingbeat in the native export.
function courier(j: Joinery) {
    j.box(0, 0.102, -2.717, 0.381, 0.096, 0.281, scarlet);
    j.box(-0.164, 0.101, -2.765, 0.125, 0.129, 0.118, honey);
    j.motion('pennant', -0.144, -0.449, 2.1, () => {
        for (let i = 0; i < 6; i++) {
            j.box(-0.178 - 0.075 * i, 0.127 - 0.018 * i, -2.624 + 0.058 * i, 0.081, 0.087, 0.112, i === 4 ? cream : scarlet);
        }
    });
}

function trackside(j: Joinery) {
    for (const s of sides) {
        const z = s * 2.64,
            x = s * 1.471;
        j.box(x, 0.161, z, 0.247, 0.193, 0.728, carbon);
        j.box(x, 0.271, z, 0.259, 0.073, 0.712, honey);
        for (let l = -1; l <= 1; l++) j.box(x, 0.301, z + l * 0.239, 0.189, 0.033, 0.134, l === 0 ? scarlet : cream);
        for (const t of sides) j.box(x, 0.191, z + 0.417 * t, 0.162, 0.101, 0.143, copper);
        j.box(0.896 * s, 0.215, 0, 0.148, 0.153, 0.473, steel);
        for (const t of sides) j.box(0.896 * s + 0.076 * s, 0.213, t * 0.137, 0.066, 0.071, 0.059, nickel);
    }
}

export function transport(j: Joinery) {
    switch (j.meta.id) {
        case 'urban_street_tram':
            transit(j, 'tram');
            break;
        case 'articulated_city_bus':
            transit(j, 'bus');
            break;
        case 'elevated_commuter_train':
            transit(j, 'metro');
            break;
        case 'bird_flock':
            courier(j);
            break;
        case 'rail_track':
            trackside(j);
            break;
        case 'road_car':
            coupe(j);
            break;
        case 'city_train':
            commuter(j);
            break;
        case 'vista_banner_plane':
        case 'cargo_drone':
            aerial(j);
            break;
        default:
            return false;
    }
    return true;
}
