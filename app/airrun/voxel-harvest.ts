import { Carving } from './voxel-carving';
import { carbon, cedar, copper, cream, honey, jade, nickel, scarlet, steel, tile } from './scenery-joinery';

export const rye = 0xf6c151,
    barley = 0xbf7823,
    oat = 0xffe49a,
    leaf = 0x6d9932,
    pasture = 0x8eaa49,
    clover = 0x307451;
const beak = 0xff8b11,
    cherry = 0xba302a,
    red = 0xc5342b,
    shell = 0xfff4d8,
    terracotta = 0xd37939;

export const rooster = new Carving()
    .block(-1, 0, -1, 2, 1, 2, beak)
    .block(0, 1, -1, 1, 2, 2, beak)
    .block(-3, 2, -2, 5, 3, 4, terracotta)
    .block(-2, 3, -2, 5, 3, 4, cherry)
    .block(1, 5, -2, 3, 3, 4, shell)
    .block(2, 8, -1, 2, 1, 2, scarlet)
    .block(4, 5, -1, 2, 1, 2, beak)
    .block(4, 4, -1, 1, 1, 2, red)
    .block(-4, 4, -1, 2, 3, 2, clover)
    .block(-5, 6, -1, 2, 2, 2, tile)
    .cube(3, 6, -2, carbon)
    .cube(3, 6, 1, carbon)
    .block(-2, 3, -3, 3, 2, 1, beak)
    .block(-2, 3, 2, 3, 2, 1, beak);
export const calf = new Carving()
    .block(-5, 3, -3, 10, 5, 6, shell)
    .block(-4, 4, -3, 4, 4, 6, tile)
    .block(-6, 5, -1, 2, 2, 2, carbon)
    .block(-7, 2, -1, 1, 4, 1, cream)
    .cube(-7, 1, -1, tile)
    .block(2, 5, -3, 2, 4, 6, scarlet)
    .block(4, 5, -3, 4, 4, 6, shell)
    .block(7, 4, -2, 2, 2, 4, 0xffab92)
    .block(4, 8, -4, 2, 1, 8, tile)
    .block(3, 4, -1, 1, 2, 2, honey)
    .cube(6, 7, -3, tile)
    .cube(6, 7, 2, tile)
    .block(6, 5, -3, 1, 2, 1, carbon);
for (const x of [-4, 2]) for (const z of [-3, 1]) calf.block(x, 1, z, 2, 3, 2, cream).block(x, 0, z, 2, 1, 2, carbon);

export const milkCans = new Carving().block(-6, 0, -3, 12, 1, 6, cedar);
for (const x of [-3, 3]) {
    milkCans
        .block(x - 2, 1, -2, 4, 6, 4, nickel)
        .block(x - 2, 4, -2, 4, 1, 4, steel)
        .block(x - 1, 7, -1, 2, 1, 2, carbon)
        .block(x - 2, 8, -2, 4, 1, 4, cream)
        .block(x - 1, 9, -1, 2, 1, 2, jade);
}
export const fruitCrate = new Carving()
    .block(-5, 0, -3, 10, 4, 6, copper)
    .block(-5, 1, -3, 10, 1, 6, cedar)
    .block(-4, 4, -2, 8, 1, 4, leaf);
for (const x of [-4, -1, 2])
    for (const z of [-2, 0]) {
        fruitCrate.block(x, 4, z, 2, 2, 2, x === -1 && z === 0 ? rye : z === -2 ? red : scarlet).cube(x + 1, 6, z, clover);
    }
export const scarecrow = new Carving()
    .block(-1, 0, -1, 2, 13, 2, cedar)
    .block(-8, 10, -1, 16, 2, 2, barley)
    .block(-6, 10, -1, 12, 2, 2, jade)
    .block(-3, 5, -2, 6, 7, 4, clover)
    .block(-3, 7, -2, 6, 1, 4, copper)
    .block(-1, 10, -2, 2, 2, 1, scarlet)
    .block(-2, 12, -2, 4, 4, 4, oat)
    .cube(-2, 13, -2, carbon)
    .cube(1, 13, -2, carbon)
    .block(0, 12, -4, 1, 1, 2, beak)
    .block(-4, 15, -3, 8, 1, 6, rye)
    .block(-2, 16, -2, 4, 2, 4, barley);
export const sunflowerRow = new Carving().block(-9, 0, -2, 18, 1, 4, leaf);
for (const x of [-7, -2, 4, 7]) {
    const y = x === -2 ? 12 : x === 7 ? 7 : 9;
    sunflowerRow
        .block(x, 1, 0, 1, y, 1, clover)
        .block(x - 2, 4, 0, 2, 1, 2, leaf)
        .block(x, 6, -1, 2, 1, 2, pasture)
        .block(x - 2, y - 1, -1, 5, 3, 2, honey)
        .block(x - 1, y - 2, -1, 3, 5, 2, rye)
        .block(x - 1, y - 1, -2, 3, 3, 1, cedar)
        .cube(x, y, -2, barley);
}
export const rice = new Carving().block(-8, 0, -2, 16, 1, 4, clover);
for (let i = -8; i < 8; i += 2) {
    const z = i % 4 ? 0 : -2;
    rice.block(i, 1, z, 2, 3, 2, i % 4 ? pasture : leaf)
        .block(i, 4, z, 1, 2, 1, i % 6 ? rye : oat)
        .cube(i + 1, 5, z, barley);
}

export const grapevine = new Carving()
    .block(-6, 0, -1, 1, 11, 2, cedar)
    .block(5, 0, -1, 1, 11, 2, cedar)
    .block(-7, 8, -1, 14, 1, 2, copper)
    .block(-7, 9, -2, 14, 2, 4, leaf)
    .block(-3, 11, -1, 7, 1, 3, pasture);
for (const x of [-5, -1, 3]) {
    grapevine
        .block(x, 8, -3, 3, 2, 2, clover)
        .block(x, 6, -3, 3, 2, 2, 0x63316d)
        .cube(x + 1, 5, -3, 0x984f91);
}
export const barrow = new Carving()
    .block(-5, 3, -3, 9, 2, 6, scarlet)
    .block(-6, 5, -3, 11, 1, 6, cherry)
    .block(-3, 6, -2, 6, 1, 4, barley)
    .block(-5, 0, -1, 3, 3, 2, tile)
    .block(-4, 1, -1, 1, 1, 2, nickel);
for (const z of [-3, 2]) barrow.block(3, 4, z, 4, 1, 1, copper).block(2, 0, z, 1, 4, 1, steel);
