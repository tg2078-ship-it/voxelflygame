import { Carving } from './voxel-carving';
import { blue, carbon, cedar, copper, cream, glass, honey, jade, lamp, nickel, scarlet, steel, tile } from './scenery-joinery';

const brass = 0xcb8746,
    mint = 0x72e2c5,
    pumpkin = 0xf38836;

export const platformSeat = new Carving()
    .block(-6, 3, -2, 12, 1, 4, cedar)
    .block(-6, 4, 1, 12, 3, 1, copper)
    .block(-6, 5, 1, 12, 1, 1, cedar);
for (const x of [-5, 4]) {
    platformSeat
        .block(x, 0, -2, 1, 3, 4, tile)
        .block(x, 2, 1, 1, 5, 1, steel)
        .block(x, 4, -2, 1, 1, 1, tile)
        .block(x, 5, -2, 1, 1, 4, tile);
}

function vendor(c: number, products: number[][]) {
    const p = new Carving()
        .block(-5, 0, -3, 10, 1, 6, tile)
        .block(-5, 1, -3, 10, 15, 6, c)
        .block(-4, 8, -4, 8, 7, 1, carbon)
        .block(-4, 2, -4, 8, 2, 1, tile)
        .block(-3, 2, -5, 6, 1, 1, steel)
        .block(1, 5, -4, 3, 2, 1, carbon)
        .cube(2, 6, -5, mint);
    for (const [j, row] of products.entries()) {
        for (let i = 0; i < row.length; i++) p.block(-4 + 2 * i, 9 + 3 * j, -5, 1, 2, 1, row[i]);
        p.block(-4, 8 + 3 * j, -5, 8, 1, 1, nickel);
    }
    return p;
}
export const popMachine = vendor(scarlet, [
    [cream, mint, honey, honey],
    [pumpkin, pumpkin, jade, cream],
]);
export const snackMachine = vendor(blue, [
    [scarlet, honey, cream, mint],
    [cream, pumpkin, scarlet, cream],
]);
export const ticketBooth = new Carving()
    .block(-4, 0, -3, 8, 1, 6, carbon)
    .block(-4, 1, -3, 8, 12, 6, nickel)
    .block(-4, 8, -3, 8, 5, 6, tile)
    .block(-3, 9, -4, 6, 3, 1, mint)
    .block(-3, 5, -4, 4, 2, 1, carbon)
    .block(-3, 5, -5, 3, 1, 1, cream)
    .block(2, 5, -4, 1, 1, 2, pumpkin)
    .block(-4, 13, -3, 8, 2, 6, blue)
    .block(-3, 13, -4, 4, 1, 1, cream);

export const parcelBox = new Carving()
    .block(-4, 0, -3, 8, 1, 6, steel)
    .block(-1, 1, -1, 2, 6, 2, tile)
    .block(-4, 7, -3, 8, 8, 6, scarlet)
    .block(-3, 15, -3, 6, 1, 6, scarlet)
    .block(-3, 12, -4, 6, 1, 1, carbon)
    .block(-4, 13, -4, 8, 1, 2, copper)
    .relief(-3, 8, -4, 1, [cream, honey], ['000000', '010010', '001100', '000000']);

export const surveyArray = new Carving()
    .block(-5, 0, -3, 10, 1, 6, tile)
    .block(-1, 1, -1, 2, 4, 2, nickel)
    .block(-2, 4, -1, 4, 2, 2, carbon)
    .relief(
        -6,
        4,
        -2,
        2,
        [nickel, cream, steel],
        [
            '...000000...',
            '.0011111100.',
            '001111111100',
            '011111111110',
            '011122221110',
            '.0112222110.',
            '..01111110..',
            '....0000....',
        ]
    )
    .beam(0, 8, -3, 0, 10, -6, steel)
    .block(-1, 10, -7, 2, 2, 2, pumpkin);
export const roadCone = new Carving()
    .block(-3, 0, -3, 6, 1, 6, carbon)
    .block(-2, 1, -2, 4, 2, 4, pumpkin)
    .block(-1, 3, -1, 2, 3, 2, cream)
    .block(-1, 6, -1, 2, 2, 2, pumpkin);

export const toolCabinet = new Carving().block(-5, 0, -3, 10, 7, 6, tile).block(-5, 7, -3, 10, 1, 6, nickel);
for (const y of [1, 3, 5]) toolCabinet.block(-4, y, -4, 8, 1, 1, scarlet).block(-2, y, -5, 4, 1, 1, steel);

export const compressor = new Carving()
    .block(-5, 0, -4, 10, 8, 8, steel)
    .block(-5, 7, -4, 10, 1, 8, nickel)
    .block(-4, 1, -5, 6, 6, 1, glass)
    .cube(3, 5, -5, lamp);
for (const y of [1, 3, 5]) compressor.block(-4, y, -6, 6, 1, 1, nickel);
compressor.block(1, 8, 1, 2, 2, 2, brass).block(2, 9, 1, 3, 1, 2, brass);

export const rollingCase = new Carving()
    .block(-4, 1, -2, 8, 6, 4, pumpkin)
    .block(-2, 7, 0, 4, 2, 1, tile)
    .block(-1, 7, 0, 2, 1, 1, -1);
for (const x of [-3, 2]) rollingCase.cube(x, 0, 0, carbon).block(x, 1, -2, 1, 6, 4, cedar);
