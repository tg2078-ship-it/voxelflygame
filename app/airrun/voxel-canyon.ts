import { Carving } from './voxel-carving';
import { carbon, cedar, cream, copper, honey, jade, lamp, nickel, scarlet, steel, tile } from './scenery-joinery';

export const kiln = 0xa74c2b,
    adobe = 0xd58856,
    limewash = 0xffdda2,
    turquoise = 0x209d9a,
    oreBlue = 0x3994bf;
const saddle = 0x572e30,
    amber = 0xe9ab63,
    sky = 0x9ee5dd;

// A laden dromedary at rest, with a woven saddle cloth and two water skins.
export const camel = new Carving()
    .relief(
        -9,
        4,
        -2,
        4,
        [adobe, amber, saddle, cream],
        [
            '..........1111.....',
            '.........111111....',
            '.........110011111.',
            '.........1101111110',
            '........111..000...',
            '....111.111........',
            '..111111111........',
            '.1111111111........',
            '11111111111........',
            '1111111111.........',
            '000000000..........',
        ]
    )
    .block(-7, 8, -2, 6, 2, 4, saddle)
    .block(-6, 10, -2, 4, 1, 4, kiln)
    .block(0, 12, -2, 3, 1, 4, scarlet)
    .cube(2, 15, -2, saddle)
    .cube(2, 15, 1, saddle)
    .cube(3, 12, -2, saddle)
    .cube(3, 12, 1, saddle)
    .block(-10, 4, -1, 1, 5, 1, copper)
    .block(-10, 3, -1, 1, 2, 1, saddle);
for (const x of [-8, -1])
    for (const z of [-2, 1]) {
        const dx = z === 1 ? 0 : 1;
        camel.block(x + dx, 0, z, 1, 5, 1, copper).cube(x + dx, 0, z, saddle);
    }
for (const z of [-3, 2]) {
    camel
        .block(-7, 6, z, 6, 4, 1, turquoise)
        .block(-7, 8, z, 6, 1, 1, cream)
        .block(-6, 5, z, 4, 3, 1, saddle)
        .block(-6, 6, z, 4, 1, 1, honey);
}

export const urns = new Carving().block(-6, 0, -3, 12, 1, 6, cedar);
for (const [x, h, tint] of [
    [-4, 5, kiln],
    [0, 7, jade],
    [4, 4, copper],
]) {
    urns.block(x - 1, 1, -1, 2, h, 2, tint)
        .block(x - 2, 2, -2, 4, h - 2, 4, tint)
        .block(x - 2, h - 2, -2, 4, 1, 4, cream)
        .block(x - 2, h + 1, -2, 4, 1, 4, tint)
        .block(x - 1, h + 1, -1, 2, 1, 2, saddle);
}
export const windcatcher = new Carving()
    .block(-4, 0, -4, 8, 1, 8, kiln)
    .block(-3, 1, -3, 6, 11, 6, adobe)
    .block(-3, 5, -3, 6, 5, 6, saddle)
    .block(-4, 4, -4, 8, 1, 8, limewash)
    .block(-4, 10, -4, 8, 2, 8, limewash)
    .block(-3, 12, -3, 6, 1, 6, turquoise);
for (const x of [-3, 0, 2]) for (const z of [-3, 0, 2]) windcatcher.block(x, 5, z, 1, 5, 1, adobe);

export const banner = new Carving()
    .block(-2, 0, -2, 4, 1, 4, kiln)
    .block(-1, 0, -1, 2, 23, 2, saddle)
    .block(-1, 23, -1, 2, 2, 2, honey)
    .block(1, 14, 0, 5, 8, 1, turquoise)
    .block(6, 13, 1, 5, 8, 1, turquoise)
    .block(10, 14, 0, 4, 7, 1, jade)
    .block(5, 13, 1, 1, 8, 1, turquoise)
    .block(2, 17, 0, 3, 2, 1, cream)
    .block(3, 16, 0, 1, 4, 1, cream)
    .block(9, 13, 1, 2, 1, 1, honey);
export const mosaic = new Carving().relief(
    -5,
    0,
    -1,
    2,
    [tile, cream, turquoise, honey, sky],
    [
        '1111111111',
        '1000220001',
        '1002442001',
        '1024114201',
        '1241331421',
        '1241331421',
        '1024114201',
        '1002442001',
        '1000220001',
        '1111111111',
    ]
);
export const mineralBin = new Carving()
    .block(-5, 0, -3, 10, 4, 6, steel)
    .block(-5, 0, -3, 10, 1, 6, carbon)
    .block(-5, 3, -3, 10, 1, 6, honey)
    .block(-4, 3, -2, 8, 2, 4, kiln)
    .block(-4, 5, -1, 4, 1, 3, copper)
    .block(1, 5, -2, 3, 2, 3, oreBlue)
    .block(-2, 6, -1, 2, 2, 2, turquoise)
    .block(2, 7, -1, 2, 1, 2, sky)
    .cube(0, 5, 1, amber);

export const yardFloodlight = new Carving()
    .block(-2, 0, -2, 4, 3, 4, steel)
    .block(-1, 3, -1, 2, 14, 2, tile)
    .block(-1, 6, -1, 2, 2, 2, honey)
    .block(-5, 16, -1, 10, 5, 2, carbon)
    .block(-4, 17, -2, 3, 3, 1, lamp)
    .block(1, 17, -2, 3, 3, 1, lamp)
    .block(-5, 21, -2, 10, 1, 3, nickel);
