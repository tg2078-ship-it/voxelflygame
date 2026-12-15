import { alpine } from './scenery-alpine';
import { fitNativeSupports } from './scenery-supports';
import { shapeBoughs } from './scenery-boughs';
import { canyon } from './scenery-canyon';
import { woodland } from './scenery-woodland';
import { farm } from './scenery-farm';
import { palace } from './scenery-palace';
import { aerodrome, clearArch } from './scenery-aerodrome';
import { modules } from './scenery-modules';
import { diorama } from './scenery-diorama';
import { postal } from './scenery-postal';
import { metro } from './scenery-city';
import { oldTown } from './scenery-village';
import { wharves } from './scenery-wharves';
import { publicSquares } from './scenery-squares';
import { marine } from './scenery-marine';
import * as T from 'three';
import surfaces from './workshop-seats.json';
import { exterior, type Crown, type Facade } from './scenery-designs';
import { drawFacade } from './scenery-facade';
import { drawCrown } from './scenery-crown';
import { retileWater } from './scenery-finish';
import { grove, shapePalms } from './scenery-oasis';
import { transport } from './scenery-traffic';
import { Joinery } from './scenery-joinery';
import { SceneryForm } from './scenery-form';
import { landmark } from './scenery-landmarks';
import { crags, sculptSummit } from './scenery-summit';
import { inks } from './scenery-palette';
import type { AssetMeta } from './types';

// Some artists augment the surveyed shell and let the surface pass finish
// it (return false). A complete hand-built silhouette owns its facade.
const artisans = [
    transport,
    grove,
    marine,
    publicSquares,
    wharves,
    oldTown,
    alpine,
    canyon,
    woodland,
    farm,
    palace,
    aerodrome,
    modules,
    diorama,
    postal,
    metro,
] as const;

type Seat = [string, number, number, number, number, number, number, ...number[]];
const anchors = surfaces as unknown as Record<string, Record<number, Seat[]>>;
const natural: ReadonlySet<Facade> = new Set([
    'ledge',
    'tide',
    'strata',
    'prism',
    'fern',
    'bough',
    'icicle',
    'fruit',
    'straw',
    'ivy',
]);
const groundProps: ReadonlySet<Crown> = new Set([
    'shore',
    'net',
    'cleats',
    'rope',
    'log',
    'parcel',
    'crates',
    'pottery',
    'fruit',
    'wheat',
    'ore',
    'garden',
    'stall',
    'heath',
    'palm',
    'frost',
    'spruce',
    'cactus',
    'crystal',
    'bloom',
    'orchard',
    'bucket',
    'coal',
    'tent',
]);
const up = new T.Vector3(0, 1, 0);
function resolveJoint(root: T.Object3D, path: string) {
    let joint = root;
    if (path)
        for (const piece of path.split('.')) {
            joint = joint.children[Number(piece)];
            if (!joint) return;
        }
    return joint;
}
function chooseCrown(kind: Crown, low: boolean, ordinal: number, country: string) {
    if ((!low && ordinal === 0) || groundProps.has(kind)) return kind;
    if (ordinal > 0 && !low) return;
    switch (country) {
        case 'village':
        case 'korean_landmarks':
            return 'pottery';
        case 'coastal':
            return kind === 'railing' ? 'cleats' : 'rope';
        case 'snow_ice':
            return 'frost';
        case 'farm':
            return 'wheat';
        case 'desert_canyon':
            return 'ore';
        case 'forest_mountain_lake':
            return 'log';
    }
    return;
}

/** Use the surveyed joint and surface normal instead of the bounding box.
 * Owners are resolved before parenting, so there is no name collision and
 * the original rig's child indices stay stable even for unnamed GLB nodes. */
export function fitScenery(root: T.Group, meta: AssetMeta, lod: number, clips: readonly T.AnimationClip[] = []) {
    const spec = exterior(meta.id);
    const row = anchors[meta.id]?.[lod];
    if (!spec || !row?.length) return 0;
    if (meta.id === 'kinetic_waypoint_arch') clearArch(root);
    retileWater(root, meta.id);
    if (lod < 2) shapePalms(root, meta.id);
    const [palette, front, side, crown] = spec,
        tones = inks(palette);
    const cliff = crags.has(meta.id);
    const stone = cliff || natural.has(front) || (front === 'masonry' && side === 'ivy');
    const { size, min } = meta.bounds;
    const scale = Math.max(...size);
    const hero = lod === 0 || (lod === 1 && (!meta.exports.lod0 || meta.id.startsWith('diorama_')));
    const budget = lod > 1 ? 160 : hero ? (stone ? 2750 : 1800) : stone ? 985 : 620;
    const groups = new Map<T.Object3D, SceneryForm>();
    const animated = new Set<string>();
    for (const clip of clips)
        for (const track of clip.tracks) {
            const key = T.PropertyBinding.parseTrackName(track.name);
            if (key.nodeName && !key.objectName && key.propertyName !== 'morphTargetInfluences') animated.add(key.nodeName);
        }
    // A shell with no animation of its own shares the nearest animated
    // ancestor. The original leaves stay available for native batching.
    function controller(node: T.Object3D) {
        for (let parent: T.Object3D | null = node; parent && parent !== root; parent = parent.parent)
            if (parent instanceof T.Bone || animated.has(parent.name)) return parent;
        return root;
    }
    const hull = meta.id === 'fishing_boat' ? (root.getObjectByName('boat_motion') ?? root) : root;
    const profile = lod < 2 ? landmark(meta.id, tones, hull, hero) : undefined;
    if (profile) groups.set(hull, profile);
    const kit = new Joinery(root, groups, tones, meta, lod, hero);
    if (lod < 2) shapeBoughs(root, kit);
    const custom = lod < 2 && artisans.some((build) => build(kit));
    if (lod < 2) fitNativeSupports(kit);
    const baseId = Array.from(meta.id).reduce((hash, c) => (Math.imul(hash, 31) + c.charCodeAt(0)) >>> 0, 17);
    const normal = new T.Vector3(),
        across = new T.Vector3(),
        vertical = new T.Vector3();
    const frame = new T.Matrix4(),
        inverse = new T.Matrix4();
    const walls = row.filter((seat) => seat[1] !== 2).sort((a, b) => b[5] - a[5]);
    const roofs = row.filter((seat) => seat[1] === 2).sort((a, b) => b[3] + b[5] - a[3] - a[5]);
    const seats: Seat[] = [];
    for (let i = 0; i < Math.max(walls.length, roofs.length); i++) {
        if (walls[i] && (!cliff || !roofs.length)) seats.push(walls[i]);
        if (roofs[i]) seats.push(roofs[i]);
    }
    let used = Number(custom),
        triangles = 0,
        wallIndex = 0,
        roofIndex = 0;
    for (const [path, axis, x, y, z, w, h, nx, ny, nz] of seats) {
        if (custom || triangles >= budget) break;
        if (w <= 0 || h <= 0 || (used >= 2 && w < Math.min(scale * 0.021, 0.19))) continue;
        const joint = resolveJoint(root, path);
        if (!joint) continue;
        // Static companions can share a draw across the entire model.
        const owner = controller(joint);
        const level = (y - min[1]) / size[1];
        const roof = axis === 2;
        if (profile && meta.id === 'cargo_container') continue;
        if ((profile || used) && roof && meta.id === 'rocky_headland_lighthouse' && level > 0.32) continue;
        if ((profile || used) && roof && meta.id === 'lighthouse' && level > 0.57) continue;
        const type = chooseCrown(crown, level < 0.32, roofIndex, meta.category);
        if (roof && !type && used > 0) continue;
        if (roof && !stone && roofIndex > 1) continue;
        if (!roof && !stone && wallIndex >= 4) continue;
        normal.set(0, 0, 0);
        if (axis === 0) normal.set(nx, ny, nz).normalize();
        else normal.setComponent(Math.abs(axis) - 1, Math.sign(axis));
        if (Math.abs(normal.y) > 0.99) across.set(1, 0, 0);
        else across.crossVectors(up, normal).normalize();
        vertical.crossVectors(normal, across).normalize();
        across.crossVectors(vertical, normal).normalize();
        frame.makeBasis(across, vertical, normal).setPosition(x, y, z);
        frame.premultiply(inverse.copy(owner.matrixWorld).invert());
        // Roof forms sit on upward-facing triangles. Limit the rise and
        // depth in metres, including on machinery with moving hit surfaces.
        const factor = stone ? 1.02 : lod > 1 ? 0.66 : 0.95;
        const width = w * factor,
            height = h * factor;
        const relief = cliff
            ? Math.min(width * 0.82, scale * 0.134, 3.1)
            : roof
              ? Math.min(width * 0.56, scale * 0.081, meta.moving ? 0.48 : 1.26)
              : Math.min(width * (stone ? 0.35 : 0.132), scale * 0.054, meta.moving ? 0.127 : stone ? 0.427 : 0.266);
        const pen = groups.get(owner) ?? new SceneryForm(tones);
        const before = pen.triangles;
        pen.begin(frame, width, height, relief, hero && w > 0.33 && triangles < budget * 0.74, (baseId % 37) + used * 7);
        if (roof) {
            if (cliff) sculptSummit(pen, meta.id, roofIndex);
            else drawCrown(pen, type ?? 'latch');
            roofIndex++;
        } else {
            const primary = wallIndex === 0 || (wallIndex > 1 && Math.abs(axis) === Math.abs(walls[0][1]));
            drawFacade(pen, primary ? front : side);
            wallIndex++;
        }
        if (pen.added) {
            groups.set(owner, pen);
            triangles += pen.triangles - before;
            used++;
        }
    }
    if (!used && !profile) return 0;
    const material = new T.MeshStandardMaterial({
        name: 'Atelier fittings',
        vertexColors: true,
        roughness: stone ? 0.87 : 0.58,
        metalness: stone ? 0.025 : 0.18,
    });
    for (const [owner, pen] of groups) {
        const mesh = pen.mesh(material, meta.id);
        owner.add(mesh);
        mesh.updateMatrixWorld(true);
    }
    return used + Number(!!profile);
}
