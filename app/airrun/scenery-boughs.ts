import * as T from 'three';
import { type Joinery } from './scenery-joinery';
import { Carving } from './voxel-carving';

// Upper leaf clusters in rest pose. The source trunk, roots, low shrubbery,
// animation channel and collision volume all remain in place.
type Species = 'beech' | 'aspen' | 'larch' | 'maple' | 'spruce' | 'cherry' | 'apple';
type Crown = readonly [number, number, number, number, Species];
const trees: Record<string, Crown[]> = {
    alpine_funicular_drive: [
        [4.9, 2.55, 2.41, 1.8, 'maple'],
        [-4.33, 2.81, -1.66, 1.98, 'spruce'],
    ],
    alpine_timber_lodge: [
        [-6.06, 2.39, -5.18, 1.71, 'maple'],
        [6.38, 3.03, 4.23, 2.18, 'larch'],
    ],
    forest_river_log_flume: [[-3.7, 3.16, 3.29, 2.25, 'beech']],
    forest_spillway_sluice: [
        [-4.67, 2.43, -4.32, 1.71, 'aspen'],
        [6.76, 3.06, 3.71, 2.15, 'spruce'],
    ],
    forest_tracking_dish: [
        [-3.45, 2.41, -3.23, 1.72, 'spruce'],
        [4.11, 3.06, 3.03, 2.16, 'larch'],
    ],
    hydro_turbine_gallery: [
        [-3.61, 2.41, -2.95, 1.72, 'beech'],
        [3.9, 3.06, 2.54, 2.16, 'maple'],
    ],
    lake_counterweight_bridge: [
        [-5.29, 2.41, -2.78, 1.72, 'aspen'],
        [5.54, 3.06, 2.39, 2.16, 'larch'],
    ],
    large_dam: [
        [-16.85, 21.31, 4.07, 2.95, 'larch'],
        [23.06, 21.31, 3.96, 2.95, 'spruce'],
    ],
    lakeside_boathouse: [
        [-5.62, 2.39, -4.81, 1.71, 'beech'],
        [5.88, 3.03, 3.74, 2.18, 'maple'],
    ],
    lakeside_dock: [
        [10.03, 5.95, 5.6, 2.95, 'spruce'],
        [-9.89, 6.04, 5.94, 2.86, 'aspen'],
    ],
    lakeside_stone_abbey: [[6.5, 2.22, -2.62, 1.46, 'maple']],
    mountain_forest_firewatch: [
        [-4.7, 2.54, 1.99, 1.8, 'spruce'],
        [5.39, 3.16, 2.92, 2.25, 'larch'],
    ],
    mountain_suspension_gondola: [
        [-3.24, 2.54, 2.24, 1.8, 'maple'],
        [3.74, 3.16, 0.88, 2.25, 'spruce'],
    ],
    narrow_bridge_arch: [
        [-12.85, 20.99, 1.07, 3.35, 'spruce'],
        [13.01, 20.99, 1.0, 3.35, 'beech'],
    ],
    rope_bridge: [
        [12.82, 7.17, -3.17, 2.95, 'beech'],
        [-12.85, 8.41, 2.68, 3.78, 'maple'],
    ],
    park_ranger_station: [
        [-6.85, 5.87, 3.07, 3.4, 'aspen'],
        [7.14, 7.11, 3.09, 4.23, 'larch'],
    ],
    ranger_rescue_hoist: [
        [-3.45, 2.41, -2.83, 1.72, 'spruce'],
        [4.07, 3.06, 2.66, 2.16, 'beech'],
    ],
    suspension_cable_tensioner: [
        [-3.61, 2.41, -2.95, 1.72, 'larch'],
        [3.9, 3.06, 2.54, 2.16, 'beech'],
    ],
    timber_sawmill_complex: [
        [-4.73, 2.41, -2.61, 1.72, 'maple'],
        [4.97, 3.06, 2.53, 2.16, 'spruce'],
    ],
    wooden_cabin: [
        [-5.92, 3.57, -4.03, 2.1, 'beech'],
        [6.07, 6.12, 3.88, 3.8, 'maple'],
        [-5.88, 7.35, 3.06, 4.65, 'spruce'],
    ],
    woodland_lookout_windstation: [[-1.78, 2.33, -1.63, 1.68, 'aspen']],
    woodland_piston_pump: [
        [-3.05, 2.41, -2.55, 1.72, 'beech'],
        [3.39, 3.06, 2.4, 2.16, 'larch'],
    ],
    farm_pivot_windmill: [[-2.57, 2.51, 1.19, 0.73, 'beech']],
    farm_windbreak_lane: [
        [-3.12, 2.54, 5.87, 1.8, 'maple'],
        [3.6, 2.54, 5.96, 1.8, 'beech'],
        [-3.03, 2.75, -4.63, 1.99, 'beech'],
        [-2.99, 2.75, 1.54, 1.99, 'aspen'],
        [3.41, 2.75, -4.57, 1.99, 'larch'],
        [3.46, 2.75, 1.32, 1.99, 'larch'],
    ],
    orchard_cherry_sorter: [[-3.33, 2.57, 2.14, 0.79, 'cherry']],
    apple_orchard_terraces: [
        [-5.74, 2.64, -3.7, 0.6, 'apple'],
        [-3.1, 2.64, -3.64, 0.6, 'apple'],
        [-0.53, 2.64, -3.66, 0.6, 'apple'],
        [2.06, 2.64, -3.72, 0.6, 'apple'],
        [4.58, 2.64, -3.67, 0.6, 'apple'],
        [-5.13, 3.25, -1.45, 0.6, 'apple'],
        [-2.46, 3.25, -1.35, 0.6, 'apple'],
        [0.02, 3.25, -1.4, 0.6, 'apple'],
        [2.69, 3.25, -1.37, 0.6, 'apple'],
        [5.33, 3.25, -1.38, 0.6, 'apple'],
        [-4.43, 3.93, 0.96, 0.6, 'apple'],
        [-1.84, 3.93, 0.97, 0.6, 'apple'],
        [0.74, 3.93, 0.94, 0.6, 'apple'],
        [3.34, 3.93, 0.9, 0.6, 'apple'],
        [-3.94, 4.54, 3.23, 0.6, 'apple'],
        [-1.23, 4.54, 3.25, 0.6, 'apple'],
        [1.26, 4.54, 3.24, 0.6, 'apple'],
        [3.88, 4.54, 3.2, 0.6, 'apple'],
    ],
    fortress_wall_gate: [
        [-13.88, 3.25, 4.08, 1.12, 'spruce'],
        [13.88, 3.25, 4.04, 1.12, 'spruce'],
    ],
    palace_wall_pavilion: [
        [-13.88, 3.25, 4.08, 1.12, 'maple'],
        [13.88, 3.25, 4.04, 1.12, 'cherry'],
    ],
    korean_mountain_pagoda_garden: [
        [-3.75, 2.54, 2.34, 1.8, 'maple'],
        [4.31, 2.92, 1.48, 0.85, 'cherry'],
    ],
    seoul_tower: [
        [-5.86, 7.23, -3.96, 1.07, 'spruce'],
        [-7.18, 8.06, 4.0, 1.39, 'beech'],
        [8.12, 8.84, 0.98, 1.65, 'aspen'],
    ],
    riverside_apartments: [
        [-17.85, 4.36, -5.95, 1.25, 'beech'],
        [-8.84, 4.36, -5.99, 1.25, 'cherry'],
        [-0.13, 4.36, -6.0, 1.25, 'cherry'],
        [8.85, 4.36, -6.02, 1.25, 'beech'],
        [18.12, 4.36, -5.9, 1.25, 'cherry'],
    ],
    traditional_pavilion: [
        [-8.79, 4.46, 1.07, 1.52, 'maple'],
        [9.12, 4.46, 1.12, 1.52, 'beech'],
    ],
};
const paint = {
    spruce: [0x133d39, 0x205948, 0x39835c, 0x70a957],
    cherry: [0x98425a, 0xdb7284, 0xf79397, 0xffd5cb],
    apple: [0x255430, 0x569236, 0x81ad47, 0xcfe264],
    maple: [0x7e2825, 0xb83a1a, 0xe56423, 0xffae36],
    beech: [0x204632, 0x317345, 0x6ca349, 0xa2cd50],
    aspen: [0x846223, 0xc78921, 0xeab343, 0xffda6a],
    larch: [0x223c39, 0x2a6550, 0x508e4d, 0x91b351],
};

const crowns = new Map<Species, Carving>();
function boughs(species: Species) {
    let tree = crowns.get(species);
    if (tree) return tree;
    const palette = paint[species],
        bark = species === 'aspen' ? 0xebdfbc : 0x59342c;
    tree = new Carving().block(-1, -10, -1, 2, 17, 2, bark);
    const whorls = species === 'spruce' || species === 'larch';
    if (species === 'apple') {
        tree.block(-7, -5, -6, 14, 5, 12, palette[0])
            .block(-8, -2, -7, 16, 6, 14, palette[1])
            .block(-6, 4, -6, 13, 3, 12, palette[2])
            .block(-3, 7, -4, 8, 2, 8, palette[3])
            .block(-5, 1, -8, 3, 3, 2, 0xda2f23)
            .block(3, -2, -8, 3, 3, 2, 0xfe7436)
            .block(4, 5, 3, 3, 3, 3, 0xce3321)
            .block(-6, 1, 6, 3, 3, 2, 0xef4325);
    } else if (whorls) {
        for (let i = 0; i < 5; i++) {
            const r = 7 - i,
                y = i * 4 - 9,
                low = species === 'spruce' ? -1 : 0;
            const dx = (i % 2) - 1,
                dz = (i % 3) - 1;
            tree.block(dx - r, y + low, dz - r + 2, 2 * r, 2, 2 * r - 4, palette[0]);
            tree.block(dx - r + 2, y, dz - r, 2 * r - 4, 2, 2 * r, palette[1]);
            tree.block(dx - r + 1, y + 1, dz - r + 1, 2 * r - 2, 2, 2 * r - 2, palette[2]);
            tree.block(dx - r + 2, y + 3, dz - r + 2, 2 * r - 4, 1, 2 * r - 4, palette[3]);
        }
    } else {
        const narrow = species === 'aspen';
        for (const [x, y, z, w] of [
            [-4, -5, 1, 4],
            [4, -4, -2, 4],
            [1, -1, 4, 4],
            [-2, 1, -3, 4],
            [1, 5, 0, 3],
        ]) {
            const u = narrow ? Math.trunc(x * 0.75) : x,
                v = narrow ? Math.trunc(z * 0.75) : z;
            tree.beam(0, y - 4, 0, u, y, v, bark)
                .block(u - w, y, v - w + 1, 2 * w, 2, 2 * w - 2, palette[0])
                .block(u - w, y + 1, v - w, 2 * w, 3, 2 * w, palette[1])
                .block(u - w + 1, y + 3, v - w, 2 * w - 1, 2, 2 * w - 1, palette[2])
                .block(u - w + 1, y + 5, v - w + 1, 2 * w - 2, 1, 2 * w - 2, palette[3]);
        }
    }
    crowns.set(species, tree);
    return tree;
}

export function shapeBoughs(root: T.Group, k: Joinery) {
    const stands = trees[k.meta.id];
    if (!stands) return;
    const point = new T.Vector3(),
        inverse = new T.Matrix4();
    const found = new Set<Crown>();
    root.traverse((node) => {
        if (!(node instanceof T.Mesh) || !node.name.startsWith('E12_foliage_wind_static_shell')) return;
        const g = node.geometry as T.BufferGeometry;
        const { position } = g.attributes;
        const points = new Float32Array(position.count * 3);
        inverse.copy(node.matrixWorld).invert();
        for (let i = 0; i < position.count; i++) {
            point.fromBufferAttribute(position, i).applyMatrix4(node.matrixWorld);
            for (const stand of stands) {
                const [x, y, z, r] = stand;
                if (point.y < y - r * 1.12 || (point.x - x) ** 2 + (point.z - z) ** 2 > r * r * 2.33) continue;
                // Fold just the original low-poly crown into the heart of the new one.
                point.set(x + (point.x - x) * 0.28, y + (point.y - y) * 0.36, z + (point.z - z) * 0.28);
                found.add(stand);
                break;
            }
            point.applyMatrix4(inverse).toArray(points, i * 3);
        }
        g.setAttribute('position', new T.BufferAttribute(points, 3));
        g.computeBoundingBox();
        g.computeBoundingSphere();
    });
    if (!found.size) return;
    k.joint('E12_foliage_wind_static_shell');
    for (const [x, y, z, r, species] of found) {
        k.carve(boughs(species), x, y, z, r * 0.105, x > 0 ? 0 : Math.PI * 0.5);
    }
    k.joint();
}
