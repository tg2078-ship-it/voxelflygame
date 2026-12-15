/** Small, solid voxel sculptures. Coordinates are integers in the model's
 * X/right Y/up Z/aft frame. A precomputed list of rectangles is shared by
 * every occurrence, including medium detail and animated instances. */
export type VoxelFace = readonly [number, number, number, number, number, number, number, number];
const stride = [1, 256, 65536];
const key = (x: number, y: number, z: number) => x + 128 + (y + 128) * 256 + (z + 128) * 65536;
export class Carving {
    private cells = new Map<number, number>();
    private faces: VoxelFace[] | undefined;
    get volume() {
        return this.cells.size;
    }
    cube(x: number, y: number, z: number, colour: number) {
        if (
            !Number.isInteger(x) ||
            !Number.isInteger(y) ||
            !Number.isInteger(z) ||
            Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) > 124
        )
            throw Error('Voxel outside integer grid');
        this.faces = undefined;
        if (colour < 0) this.cells.delete(key(x, y, z));
        else this.cells.set(key(x, y, z), colour);
        return this;
    }
    block(x: number, y: number, z: number, w: number, h: number, d: number, colour: number) {
        for (let j = 0; j < h; j++) for (let k = 0; k < d; k++) for (let i = 0; i < w; i++) this.cube(x + i, y + j, z + k, colour);
        return this;
    }
    beam(x: number, y: number, z: number, a: number, b: number, c: number, colour: number) {
        const n = Math.max(1, Math.abs(a - x), Math.abs(b - y), Math.abs(c - z));
        for (let i = 0; i <= n; i++)
            this.cube(
                x + Math.round(((a - x) * i) / n),
                y + Math.round(((b - y) * i) / n),
                z + Math.round(((c - z) * i) / n),
                colour
            );
        return this;
    }
    /** A front elevation extruded into the grid. Bottom-left vertex given. */
    relief(x: number, y: number, z: number, depth: number, inks: number[], drawing: string[]) {
        drawing.forEach((row, j) => {
            for (let i = 0; i < row.length; i++)
                if (row[i] !== '.') {
                    const tint = inks[Number(row[i])];
                    if (tint === undefined) throw Error('Unknown voxel pigment: ' + row[i]);
                    this.block(x + i, y + drawing.length - 1 - j, z, 1, 1, depth, tint);
                }
        });
        return this;
    }
    surface(): readonly VoxelFace[] {
        if (this.faces) return this.faces;
        const cells = this.cells,
            faces: VoxelFace[] = [];
        const sorted = [...cells.keys()].sort((a, b) => a - b);
        // Face adjacency uses the original voxel volume. Neighbouring solid
        // cells occlude internal faces and shade exposed inside corners.
        for (let axis = 0; axis < 3; axis++)
            for (const side of [-1, 1]) {
                const offset = side * stride[axis],
                    along = stride[(axis + 1) % 3],
                    up = stride[(axis + 2) % 3];
                const sheet = new Map<number, number>();
                for (const index of sorted) {
                    const next = index + offset;
                    if (cells.has(next)) continue;
                    const shade =
                        Number(cells.has(next + along)) +
                        Number(cells.has(next - along)) +
                        Number(cells.has(next + up)) +
                        Number(cells.has(next - up));
                    sheet.set(index, cells.get(index)! + shade * 16777216);
                }
                for (const [index, code] of sheet) {
                    let w = 1,
                        h = 1;
                    while (sheet.get(index + w * along) === code) w++;
                    outer: while (true) {
                        for (let u = 0; u < w; u++) if (sheet.get(index + h * up + u * along) !== code) break outer;
                        h++;
                    }
                    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) sheet.delete(index + i * along + j * up);
                    const corner = index + (side > 0 ? stride[axis] : 0);
                    faces.push([(corner & 255) - 128, ((corner >> 8) & 255) - 128, (corner >> 16) - 128, axis, side, w, h, code]);
                }
            }
        this.faces = faces;
        return faces;
    }
}
