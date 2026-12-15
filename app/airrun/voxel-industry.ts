import { Carving } from './voxel-carving';
import { carbon, cream, glass, honey, jade, lamp, nickel, scarlet, steel, tile } from './scenery-joinery';

// Coarse enamel pixels read as a dial even when it is only 15px wide.
export const pressureGauge = new Carving()
    .relief(
        -5,
        1,
        -1,
        3,
        [tile, cream, jade, scarlet, steel],
        [
            '...0000...',
            '.00222200.',
            '.02111130.',
            '0211111130',
            '0211110010',
            '0211001110',
            '0111001110',
            '.01111110.',
            '.00111100.',
            '...0000...',
        ]
    )
    .block(-1, -3, 0, 2, 4, 2, steel)
    .block(-2, -2, -1, 4, 1, 4, honey);

export const switchbox = new Carving()
    .block(-4, 0, -4, 8, 1, 8, carbon)
    .block(-2, 1, -2, 4, 8, 4, steel)
    .block(-2, 6, -2, 4, 2, 4, honey)
    .block(-4, 8, -3, 8, 9, 6, tile)
    .block(-3, 9, -3, 6, 7, 1, nickel)
    .block(-2, 12, -4, 4, 3, 2, glass)
    .block(-1, 13, -4, 3, 1, 1, 0x53f9d9)
    .block(-2, 10, -4, 2, 1, 2, jade)
    .block(1, 10, -4, 1, 1, 2, scarlet)
    .block(-4, 16, -4, 8, 1, 7, honey);

export const serviceReel = new Carving().block(-5, 0, -4, 10, 1, 8, carbon).block(-4, 2, -3, 8, 6, 6, scarlet);
for (const s of [-5, 4]) serviceReel.block(s, 1, -3, 1, 8, 6, steel).block(s, 2, -4, 1, 6, 8, steel).block(s, 4, -1, 1, 2, 2, honey);
for (const x of [-3, 0, 2]) serviceReel.block(x, 1, -3, 1, 7, 7, 0xc22d2a);
serviceReel.block(-6, 4, -1, 12, 2, 2, carbon);

export const hoistMotor = new Carving()
    .block(-6, 0, -4, 12, 2, 8, tile)
    .block(-5, 2, -3, 10, 5, 6, jade)
    .block(-4, 7, -3, 8, 1, 6, nickel)
    .block(5, 3, -2, 2, 3, 4, carbon)
    .block(-7, 1, -3, 2, 7, 6, steel)
    .block(-7, 2, -4, 2, 5, 8, steel);
for (let x = -4; x <= 3; x += 2) hoistMotor.block(x, 2, -4, 1, 5, 8, 0x195b5c);
hoistMotor.block(-3, 7, -2, 4, 2, 4, tile).block(-2, 8, -2, 2, 1, 4, honey);

export const diverter = new Carving()
    .block(-6, 0, -2, 12, 2, 4, carbon)
    .block(-6, 2, -2, 12, 7, 4, steel)
    .block(-6, 8, -2, 12, 1, 4, honey);
for (let y = 0; y < 4; y++) for (let x = 0; x < 12; x++) diverter.block(x - 6, y + 3, -2, 1, 1, 4, (x + y) % 6 < 3 ? honey : carbon);

export const landingSignal = new Carving()
    .block(-3, 0, -3, 6, 1, 6, steel)
    .block(-2, 1, -2, 4, 2, 4, carbon)
    .block(-2, 3, -2, 4, 3, 4, scarlet)
    .block(-1, 4, -2, 2, 1, 1, lamp)
    .block(-2, 6, -2, 4, 1, 4, carbon);
