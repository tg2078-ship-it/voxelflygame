import { Carving } from './voxel-carving';
import { carbon, cream, honey, lamp, nickel, scarlet, steel, tile } from './scenery-joinery';

export const runway = 0x424e62,
    glacier = 0x86f9fb,
    iris = 0x326bc9,
    navy = 0x172b48,
    orange = 0xff641f,
    mint = 0x39c5b2;
export const wingIcon = new Carving().relief(
    -8,
    0,
    -1,
    2,
    [navy, cream, orange, glacier],
    [
        '0000000000000000',
        '0000000110000000',
        '0000000110000000',
        '0000001111000000',
        '0000111111110000',
        '0011111111111100',
        '0011000110001100',
        '0000000110000000',
        '0000000110000000',
        '0000002222000000',
        '0000033333300000',
        '0000000000000000',
    ]
);
export const chevrons = new Carving().relief(
    -5,
    0,
    -1,
    2,
    [navy, cream, mint],
    ['1100022000', '0110002200', '0011000220', '0001100022', '0011000220', '0110002200', '1100022000']
);

export const raceFlag = new Carving()
    .block(-1, 0, -1, 2, 2, 2, carbon)
    .block(0, 1, 0, 1, 17, 1, nickel)
    .block(0, 17, 0, 1, 2, 1, orange);
for (let y = 0; y < 4; y++)
    for (let x = 0; x < 6; x++) {
        const fold = Number(x === 2 || x === 3);
        raceFlag.block(1 + 2 * x, 9 + 2 * y + fold, fold, 2, 2, 1, (x + y) % 2 ? cream : carbon);
    }

export const pitCart = new Carving()
    .block(-6, 1, -3, 12, 1, 6, steel)
    .block(-5, 2, -3, 10, 4, 6, iris)
    .block(-5, 5, -3, 10, 1, 6, glacier)
    .block(-5, 6, -3, 10, 1, 6, navy)
    .block(-3, 7, -2, 6, 1, 4, nickel)
    .block(-4, 3, -3, 3, 1, 6, cream)
    .block(0, 3, -3, 4, 1, 6, honey);
for (const x of [-5, 3]) for (const z of [-3, 2]) pitCart.block(x, 0, z, 2, 2, 1, carbon);
for (const z of [-3, 2]) pitCart.block(5, 2, z, 1, 5, 1, steel);
pitCart.block(5, 6, -3, 1, 1, 6, steel);

export const runwayLamp = new Carving()
    .block(-3, 0, -3, 6, 1, 6, tile)
    .block(-2, 1, -2, 4, 2, 4, honey)
    .block(-3, 3, -3, 6, 1, 6, steel)
    .block(-2, 4, -2, 4, 2, 4, glacier)
    .block(-1, 6, -1, 2, 1, 2, lamp);

export const scanner = new Carving()
    .block(-4, 0, -3, 8, 1, 6, steel)
    .block(-3, 1, -2, 6, 7, 4, cream)
    .block(-3, 5, -2, 6, 1, 4, orange)
    .block(-4, 8, -3, 8, 5, 6, navy)
    .block(-3, 9, -3, 6, 3, 1, iris)
    .block(-3, 11, -3, 5, 1, 1, glacier)
    .block(-3, 2, -2, 3, 1, 1, navy)
    .block(2, 9, -3, 1, 2, 1, scarlet);

export const fuelPump = new Carving()
    .block(-4, 0, -3, 8, 1, 6, carbon)
    .block(-3, 1, -2, 6, 12, 4, orange)
    .block(-3, 6, -2, 6, 1, 4, cream)
    .block(-2, 8, -2, 4, 4, 1, navy)
    .block(-1, 10, -2, 3, 1, 1, glacier)
    .block(-4, 13, -3, 8, 1, 6, cream)
    .block(-4, 14, -3, 8, 1, 6, navy)
    .block(3, 11, -1, 3, 1, 1, carbon)
    .block(5, 3, -1, 1, 9, 1, carbon)
    .block(3, 3, -1, 3, 1, 1, carbon)
    .block(3, 5, -1, 1, 4, 1, steel);

export const luggageCart = new Carving()
    .block(-6, 1, -3, 12, 1, 6, steel)
    .block(-6, 2, -3, 1, 6, 6, navy)
    .block(5, 2, -3, 1, 6, 6, navy)
    .block(-6, 8, -3, 12, 1, 6, cream)
    .block(-5, 2, -2, 4, 5, 4, orange)
    .block(-4, 2, -2, 1, 5, 4, honey)
    .block(0, 2, -2, 4, 3, 4, iris)
    .block(1, 5, -2, 3, 2, 4, scarlet);
for (const x of [-5, 3]) for (const z of [-3, 2]) luggageCart.block(x, 0, z, 2, 2, 1, carbon);

export const arrowHousing = new Carving();
// A twelve-step backing follows the pitch of the existing guide lights.
for (let y = -12; y <= 12; y++) {
    const x = -Math.abs(y);
    arrowHousing
        .block(x - 3, y, 0, 6, 1, 2, navy)
        .block(x - 2, y, 2, 4, 1, 1, mint)
        .block(x - 1, y, 3, 2, 1, 1, glacier);
}
for (const y of [-10, 0, 10]) arrowHousing.block(-Math.abs(y) - 1, y, -2, 2, 1, 2, cream);
