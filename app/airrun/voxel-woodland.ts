import { Carving } from './voxel-carving';
import { carbon, cedar, copper, cream, honey, jade, nickel, scarlet, steel, tile } from './scenery-joinery';

const bark = 0x4b342d,
    fern = 0x668641,
    mint = 0x8ec8a0,
    ochre = 0xe4a964,
    orange = 0xd55728;
export const canoe = new Carving()
    .block(-8, 0, -2, 16, 1, 4, cedar)
    .block(-8, 1, -3, 16, 2, 1, orange)
    .block(-8, 1, 2, 16, 2, 1, orange)
    .block(-8, 3, -3, 16, 1, 1, ochre)
    .block(-8, 3, 2, 16, 1, 1, ochre);
for (const s of [-1, 1]) {
    canoe
        .block(s * 8 - 1, 1, -2, 2, 3, 4, orange)
        .block(s * 9 - 1, 3, -1, 2, 2, 2, scarlet)
        .block(s * 4 - 1, 2, -2, 2, 1, 4, copper);
}
canoe.beam(-6, 3, -3, 6, 4, 3, bark).block(5, 4, 2, 3, 1, 2, ochre);

export const trailhead = new Carving()
    .block(-1, 0, -1, 2, 16, 2, bark)
    .block(-2, 0, -2, 4, 2, 4, steel)
    .block(-7, 9, -2, 9, 3, 1, jade)
    .cube(-8, 10, -2, jade)
    .block(-1, 12, -2, 8, 3, 1, orange)
    .cube(7, 13, -2, orange)
    .block(1, 13, -2, 5, 1, 1, cream)
    .block(-6, 10, -2, 4, 1, 1, mint)
    .block(-1, 16, -1, 2, 1, 2, ochre);
export const teaTable = new Carving()
    .block(-6, 5, -3, 12, 1, 6, copper)
    .block(-2, 6, -1, 2, 2, 2, cream)
    .block(1, 6, -1, 2, 1, 2, honey);
for (const s of [-1, 1]) {
    teaTable.block(-6, 3, s * 4 - 1, 12, 1, 2, ochre).block(s * 4 - 1, 1, -5, 2, 1, 10, cedar);
    for (const t of [-1, 1]) teaTable.beam(s * 4, 0, t * 4, s * 4, 4, -t * 2, bark).cube(s * 4, 2, t * 4, cedar);
}

export const mushroomBank = new Carving()
    .block(-4, 0, -3, 9, 1, 5, fern)
    .block(-4, 1, -2, 6, 1, 3, 0x87aa4c)
    .block(0, 1, -1, 2, 4, 2, cream)
    .block(-1, 4, -2, 4, 1, 4, orange)
    .block(0, 5, -1, 2, 1, 2, scarlet)
    .cube(1, 5, 0, cream)
    .block(-3, 2, 0, 1, 2, 1, cream)
    .block(-4, 3, -1, 3, 1, 3, honey)
    .cube(-3, 4, 0, orange);

export const fox = new Carving()
    .block(-3, 2, -2, 7, 4, 4, orange)
    .block(-3, 2, -2, 7, 1, 4, cream)
    .block(2, 4, -2, 4, 4, 4, orange)
    .block(4, 4, -2, 2, 2, 4, cream)
    .block(6, 4, -1, 1, 1, 2, carbon)
    .block(2, 8, -2, 1, 2, 1, bark)
    .block(2, 8, 1, 1, 2, 1, bark)
    .cube(4, 6, -2, carbon)
    .cube(4, 6, 1, carbon)
    .block(-6, 2, -1, 4, 2, 2, copper)
    .block(-9, 1, -1, 4, 3, 2, orange)
    .block(-10, 1, -1, 2, 2, 2, cream);
for (const z of [-2, 1]) for (const x of [-2, 2]) fox.block(x, 0, z, 1, 2, 1, bark);

export const packs = new Carving()
    .block(-4, 0, -2, 8, 2, 4, bark)
    .block(-4, 2, -2, 8, 6, 4, jade)
    .block(-5, 8, -2, 10, 2, 4, ochre)
    .block(-2, 2, -3, 4, 3, 1, fern)
    .cube(-1, 4, -3, nickel)
    .block(-3, 2, -2, 1, 8, 4, carbon)
    .block(2, 2, -2, 1, 8, 4, carbon);
export const nest = new Carving()
    .block(-3, 0, -3, 6, 1, 6, cedar)
    .block(-3, 1, -3, 6, 6, 6, copper)
    .block(-2, 1, -3, 4, 5, 1, ochre)
    .block(-1, 3, -3, 2, 2, 1, carbon)
    .block(0, 2, -5, 1, 1, 3, bark)
    .block(-4, 6, -4, 8, 1, 8, tile)
    .block(-3, 7, -4, 6, 1, 8, jade)
    .block(-2, 8, -4, 4, 1, 8, jade)
    .block(-1, 9, -4, 2, 1, 8, mint);
