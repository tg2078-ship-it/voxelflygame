import { Carving } from './voxel-carving';
import { carbon, cedar, copper, cream, glass, honey, nickel, scarlet, steel, tile } from './scenery-joinery';

export const snow = 0xeafaff,
    pack = 0xbddeeb,
    ice = 0x70c6dc,
    orange = 0xff682c,
    pine = 0x174559;
const amber = 0xe28b38,
    aqua = 0x159ca6,
    soot = 0x241d30;

// Splayed skis, curved tips and bindings on a timber trestle.
export const skiRack = new Carving()
    .block(-6, 0, -2, 12, 1, 4, cedar)
    .block(-6, 0, 0, 1, 8, 1, copper)
    .block(5, 0, 0, 1, 8, 1, copper)
    .block(-6, 6, 0, 12, 1, 1, cedar)
    .block(-6, 7, 0, 12, 1, 1, snow);
[scarlet, scarlet, aqua, aqua, honey].forEach((c, i) => {
    const x = -4 + i * 2,
        h = i === 4 ? 9 : 12;
    skiRack
        .block(x, 1, -1, 1, h, 1, c)
        .cube(x, h, -2, c)
        .cube(x, h - 2, -1, cream)
        .cube(x, 5, -2, tile)
        .cube(x, 3, -2, tile)
        .cube(x, 4, -2, nickel);
});

// Runners, lashings, blanket and an insulated sample case.
export const sled = new Carving()
    .block(-6, 2, -3, 12, 1, 6, cedar)
    .block(-5, 3, -3, 5, 3, 6, orange)
    .block(-5, 6, -3, 5, 1, 6, honey)
    .block(-4, 3, -3, 1, 4, 6, carbon)
    .block(-2, 3, -3, 1, 4, 6, carbon)
    .block(1, 3, -2, 4, 2, 4, aqua)
    .block(2, 5, -2, 2, 1, 4, snow);
for (const z of [-3, 2]) {
    sled.block(-6, 0, z, 13, 1, 1, steel)
        .beam(6, 0, z, 8, 2, z, steel)
        .cube(8, 3, z, copper)
        .cube(4, 1, z, scarlet)
        .block(-5, 1, z, 1, 3, 1, scarlet)
        .beam(-5, 3, z, -7, 7, z, scarlet);
}
sled.block(-7, 7, -3, 1, 1, 6, soot);

// A stoat watching the pilot from a shelf. Opposite ears and a dark tail tip
// keep the outline legible when the animal is seen against the snow.
export const stoat = new Carving()
    .block(-3, 0, -2, 5, 2, 4, pack)
    .block(-3, 1, -2, 5, 3, 4, snow)
    .block(-1, 2, -2, 3, 5, 4, cream)
    .block(-1, 6, -2, 5, 3, 4, snow)
    .block(4, 6, -1, 1, 1, 2, soot)
    .cube(-1, 9, -2, steel)
    .cube(-1, 9, 1, steel)
    .cube(2, 7, -2, soot)
    .cube(2, 7, 1, soot)
    .block(-6, 0, -1, 4, 2, 2, cream)
    .block(-8, 1, -1, 2, 2, 2, soot)
    .block(1, 2, -2, 2, 1, 1, pack)
    .block(1, 2, 1, 2, 1, 1, pack);

export const beacon = new Carving()
    .block(-1, 0, -1, 2, 12, 2, scarlet)
    .block(-1, 2, -1, 2, 2, 2, cream)
    .block(-1, 6, -1, 2, 2, 2, cream)
    .block(-2, 12, -2, 4, 1, 4, tile)
    .block(-1, 13, -1, 2, 3, 2, honey)
    .block(-2, 16, -2, 4, 1, 4, pine)
    .block(-1, 17, -1, 2, 1, 2, snow);

export const coreTray = new Carving()
    .block(-5, 0, -3, 10, 5, 6, pine)
    .block(-5, 0, -3, 10, 1, 6, tile)
    .block(-5, 3, -3, 10, 1, 6, orange);
for (let x = -4; x < 4; x += 3)
    for (const z of [-2, 1]) {
        coreTray.block(x, 5, z, 2, 3, 2, ice).block(x, 7, z, 2, 1, 2, z === 1 ? pack : snow);
    }

export const mountainTent = new Carving();
for (let y = 0; y < 8; y++) {
    const r = 8 - y;
    mountainTent.block(-r, y, -5, r * 2, 1, 10, y === 0 ? pine : orange);
    if (y < 6) mountainTent.block(y - 6, y, -5, 12 - y * 2, 1, 1, amber);
    if (y < 5) mountainTent.block(y - 5, y, -5, 10 - y * 2, 1, 1, glass);
    for (const z of [-4, 3]) mountainTent.block(-r, y, z, r * 2, 1, 1, tile);
}
mountainTent.block(-1, 8, -5, 2, 1, 10, snow).block(-1, 8, 4, 1, 4, 1, cedar).block(0, 10, 4, 4, 2, 1, scarlet);

export const medicBox = new Carving()
    .block(-4, 0, -3, 8, 7, 6, scarlet)
    .block(-4, 0, -3, 8, 1, 6, steel)
    .block(-4, 7, -3, 8, 1, 6, nickel)
    .block(-2, 8, -1, 4, 1, 2, carbon)
    .block(-3, 3, -3, 6, 2, 6, snow)
    .block(-1, 1, -3, 2, 6, 6, snow);

export const shuttleStop = new Carving()
    .block(-1, 0, -1, 2, 12, 2, tile)
    .block(-6, 8, -1, 12, 10, 2, orange)
    .relief(
        -5,
        9,
        -1,
        2,
        [pine, cream, ice],
        ['0000000000', '0110011100', '0000100100', '0000010000', '0000010000', '0011111110', '0200000000', '0022222220']
    )
    .block(-6, 18, -1, 12, 1, 2, snow);
