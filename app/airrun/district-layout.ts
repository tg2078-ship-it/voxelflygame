import { hash } from './data';
import { harborAt, shorelineAt, terrainElevation, WATER_LEVEL } from './world-ground';
import type { ThemeId } from './types';

type Site = 'land' | 'water' | 'rail' | 'bank';
type Role = 'landmark' | 'workplace' | 'infrastructure' | 'landscape' | 'furnishing';
interface Piece {
    model: string;
    x: number;
    z: number;
    scale: number;
    role: Role;
    site: Site;
    yaw?: number;
}
const piece = (model: string, x: number, z: number, scale: number, role: Role, site: Site = 'land', yaw = 0): Piece =>
    ({ model, x, z, scale, role, site, yaw });

const coast = [piece('diorama_breakwater', -43, -32, 1.9, 'infrastructure', 'water', .30),
    piece('diorama_fishmarket', 36, 8, 1.85, 'workplace'), piece('modular_seawall', 27, 31, 1.2, 'infrastructure'),
    piece('cargo_warehouse', 60, 40, .87, 'workplace'), piece('buoy_markers', -32, 18, .8, 'furnishing', 'water')];
const village = [piece('diorama_mill', 42, -18, 1.9, 'landmark'), piece('stone_wall_segment', 36, 21, 1.25, 'infrastructure', 'land', Math.PI / 2),
    piece('apple_orchard_terraces', 70, 39, 1, 'landscape'), piece('covered_well', 31, 52, 1.0, 'furnishing')];
const city = [piece('diorama_canopy', 18, 0, 1.32, 'infrastructure', 'rail'),
    piece('art_deco_rail_station', 48, 0, .85, 'landmark'), piece('civic_colonnade_library', 60, 47, .83, 'workplace'),
    piece('decorative_tree', 36, 46, 1.15, 'landscape')];
const polar = [piece('diorama_observatory', 66, 0, 2.0, 'landmark'),
    piece('snowy_fir_cluster', 69, 43, 1.3, 'landscape'), piece('polar_research_station', 82, 17, .83, 'workplace')];
const desert = [piece('diorama_trestle', 59, 3, 2.15, 'infrastructure', 'land', .24),
    piece('desert_outpost', 75, -23, .95, 'workplace'), piece('sandstone_spire', 89, 29, 1.1, 'landscape')];
const korea = [
    [piece('diorama_river_steps', -52, -19, 1.55, 'infrastructure', 'bank', -Math.PI / 2), ...city],
    [piece('diorama_hanok', 39, -8, 1.55, 'infrastructure'), piece('palace_wall_pavilion', 47, 18, .9, 'landmark'),
        piece('pine_cluster', 57, 43, 1.15, 'landscape')],
    [piece('diorama_mill', 41, 0, 1.7, 'workplace'), piece('hanok_workshop', 56, 29, .9, 'landmark'),
        piece('orchard_windbreak', 61, 56, .9, 'landscape')],
    coast,
];
const districts: Record<ThemeId, readonly Piece[]> = {
    coast, village, city, ice: polar, desert, korea: korea[0], aurora: polar,
    forest: [piece('wooden_cabin', 66, -20, 1.15, 'workplace'), piece('large_dam', 91, 22, .85, 'landmark'), piece('pine_cluster', 72, 36, 1.3, 'landscape')],
    farm: [piece('red_barn', 43, -16, 1.25, 'landmark'), piece('grain_silo', 58, 10, 1.1, 'workplace'), piece('hay_bales', 48, 27, 1.3, 'furnishing')],
    river: [piece('diorama_river_steps', 54, 0, 1.6, 'infrastructure', 'bank', Math.PI / 2), piece('river_lock', 64, 27, 1, 'landmark'), piece('pine_cluster', 81, 58, 1, 'landscape')],
    landmark: [piece('diorama_hanok', 47, -18, 1.55, 'infrastructure'), piece('palace_wall_pavilion', 64, 14, 1.1, 'landmark'), piece('pagoda_five_story', 83, 43, 1.2, 'landmark')],
    volcano: [piece('diorama_trestle', 60, 0, 1.9, 'infrastructure'), piece('desert_observatory', 84, 37, 1, 'landmark'), piece('columnar_basalt_outcrop', 71, 48, 1.1, 'landscape')],
    waterfall: [piece('waterfall_cliff', 89, 0, 1.15, 'landmark'), piece('wooden_cabin', 73, 29, 1.12, 'workplace'), piece('pine_cluster', 77, 54, 1.2, 'landscape')],
};

/** District templates provide orientation and scale; the seed shifts the whole place together. */
export function districtLayout(theme: ThemeId, variant: number, seed: number, start: number, length: number) {
    const waterfront = theme === 'coast' || theme === 'korea' && variant === 3;
    const urban = theme === 'city' || theme === 'korea' && variant === 0;
    const pieces = theme === 'korea' ? korea[variant] ?? korea[0] : districts[theme];
    const side = waterfront || urban || hash(seed + start * 29) > .46 ? 1 : -1;
    const centre = start + Math.round(length * (.37 + hash(seed + start * 83) * .21));
    return pieces.map(entry => {
        const z = centre + entry.z;
        let x = entry.x * side;
        if (waterfront && entry.site === 'land' && !harborAt(z, seed)) x += shorelineAt(z, seed) - 23;
        for (let attempt = 0; entry.site === 'land' && terrainElevation(x, z, theme, seed, variant) < WATER_LEVEL && attempt < 4; attempt++) x += side * 7;
        return { ...entry, x, z, yaw: (entry.yaw ?? 0) * side + (side < 0 ? Math.PI : 0) };
    });
}

const signatures: Record<ThemeId, [string, number]> = {
    coast:['beacon',42], village:['clock',34], city:['terraces',57], ice:['relay',34],
    desert:['obelisk',37], forest:['lookout',38], farm:['grain',31], korea:['pagoda',31],
    river:['lock',32], landmark:['bell',30], aurora:['prism',42], volcano:['basalt',47], waterfall:['falls',44],
};
const outposts: Partial<Record<ThemeId,string>> = {coast:'mailport', forest:'mailpine', ice:'mailice'};

/** Alternate the bank, depth and approach angle. Leave quiet stretches between
 * major silhouettes instead of duplicating one building down a street. */
export function regionalSites(theme: ThemeId, seed:number, start:number, length:number, serial:number) {
    const salt = seed + start * 67;
    const [id, height] = signatures[theme];
    const post = outposts[theme];
    const makeLot = (id:string, height:number, fraction:number, sign:number) => {
        const lots = Array.from({length:20},(_,i) => {
            const side = i%3===2 ? -sign : sign;
            const x = side * (54 + i%4*15 + hash(salt+i*41)*13);
            const z = start + length * fraction + (hash(salt+i*59)-.5) * Math.min(length*.3,210);
            return { x, z, yaw: (hash(salt+i*7)-.5)*.42 - side*.35 };
        });
        return { model:'diorama_'+id, height, lots };
    };
    const near = hash(salt+77)<.5;
    const side = theme === 'coast' || hash(salt+39)>.5 ? 1 : -1;
    const sites = [];
    if (serial===1 || hash(salt+49)>.25)
        sites.push(makeLot(id,height * (.88+.24*hash(salt+98)),near ? .22 : .78,side));
    if (post && (serial===1 || !sites.length || hash(salt+257)>.48))
        sites.push(makeLot(post,18,near ? .78 : .22,-side));
    return sites;
}
