import { type Joinery, carbon, cedar, copper, cream, glass, honey, nickel, sides, steel, tile } from './scenery-joinery';

export const sand = 0xc6ad81,
    slate = 0x626d79,
    warmStone = 0xbda890,
    basalt = 0x505461;
export function court(k: Joinery, top: number, tint = warmStone, curb = 0x817465, inset = 0.1) {
    const { min, size } = k.meta.lodBounds?.[k.level === 1 ? 'lod1' : 'lod0'] ?? k.meta.bounds;
    const cx = min[0] + size[0] * 0.5,
        cz = min[2] + size[2] * 0.5,
        w = size[0] - inset,
        d = size[2] - inset;
    const h = Math.min(0.37, Math.max(0.079, top - min[1]));
    k.box(cx, top - h * 0.55, cz, w, h * 0.93, d, curb);
    k.box(cx, top - 0.043, cz, w - 0.088, 0.085, d - 0.088, tint);
    for (const s of sides) {
        k.box(cx + s * (w * 0.5 - 0.23), top, cz, 0.134, 0.034, d - 0.372, curb);
        k.box(cx, top, cz + s * (d * 0.5 - 0.23), w - 0.332, 0.035, 0.137, curb);
    }
    return top - 0.029;
}
export function bunting(k: Joinery, x0: number, x1: number, y: number, z: number, sag: number, count: number, colours: number[]) {
    const step = (x1 - x0) / count;
    const drop = (i: number) => (4 * sag * i * (count - i)) / (count * count);
    const dy = Math.min(0.57, step * 0.761);
    for (let i = 0; i < count; i++) {
        const x = x0 + i * step,
            cy = y - drop(i + 0.5);
        k.strut(x, y - drop(i), z, x + step, y - drop(i + 1), z, 0.039, carbon);
        const c = colours[i % colours.length];
        k.box(x + step * 0.5, cy - dy * 0.182, z, 0.683 * step, dy * 0.474, 0.068, c);
        k.box(x + step * 0.5, cy - dy * 0.569, z, 0.433 * step, dy * 0.347, 0.068, c);
        k.box(x + step * 0.5, cy - dy * 0.821, z, 0.201 * step, dy * 0.197, 0.068, c);
    }
}
export function stoop(k: Joinery, x: number, y: number, z: number, width: number, height: number, wall = tile, trim = cream) {
    const w = width,
        h = height;
    k.box(x, y + h * 0.49, z, w, h, 0.301, wall);
    for (const s of sides) {
        k.box(x + w * 0.446 * s, y + h * 0.51, z - 0.159, 0.126, h, 0.156, trim);
        k.box(x + w * 0.19 * s, y + h * 0.617, z - 0.167, w * 0.29, h * 0.44, 0.109, glass);
        k.box(x + w * 0.089 * s, y + h * 0.332, z - 0.225, 0.052, 0.191, 0.107, honey);
    }
    k.box(x, y + h, z - 0.123, w * 1.117, 0.125, 0.284, trim);
    k.box(x, y + h + 0.135, z - 0.359, w * 1.198, 0.239, 0.954, wall);
    k.box(x, y + 0.078, z - 0.403, w * 1.187, 0.212, 0.986, trim);
}
export function chimney(k: Joinery, x: number, y: number, z: number, w: number, h: number, body = cedar, trim = copper) {
    k.box(x, y + h * 0.33, z, w, h * 1.34, w, body);
    k.box(x, y + h * 0.813, z, w * 1.14, h * 0.106, w * 1.14, trim);
    k.box(x, y + h, z, w * 1.257, h * 0.154, w * 1.257, trim);
    k.box(x, y + h * 1.078, z, w * 0.797, 0.032, w * 0.797, carbon);
    if (k.fine)
        for (const i of [1, 2, 3])
            k.box(x + w * 0.157 * (i % 2 ? 1 : -1), y + h * 0.205 * i, z - w * 0.506, w * 0.366, h * 0.074, 0.051, trim);
}
export function balcony(k: Joinery, x: number, y: number, z: number, w: number, trim = steel) {
    k.box(x, y, z, w, 0.191, 0.771, trim);
    k.rails(x - w * 0.461, y + 0.079, z - 0.279, x + w * 0.461, z - 0.279, 0.772, Math.max(3, Math.round(w / 0.68)), nickel);
    for (const s of sides) k.strut(x + s * w * 0.411, y - 0.473, z + 0.369, x + s * w * 0.411, y - 0.041, z - 0.227, 0.098, trim);
}
