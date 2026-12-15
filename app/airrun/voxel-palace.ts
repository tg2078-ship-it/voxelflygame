import { Carving } from './voxel-carving';
import { carbon, cedar, copper, cream, honey, lamp, nickel } from './scenery-joinery';

// Five-colour dancheong palette with blue-grey giwa and pale plaster.
export const cinnabar = 0xb72f27,
    lacquer = 0x742a27,
    malachite = 0x217566,
    celadon = 0x71c291;
export const indigo = 0x2d4f83,
    gilt = 0xe8ac45,
    paper = 0xffe9c2,
    stone = 0xada9a0,
    giwa = 0x263849;
const ink = 0x302d39,
    grey = 0x7d8286,
    rose = 0xf37883,
    darkGlaze = 0x442b2a;

export const lotusMedallion = new Carving()
    .relief(
        -5,
        0,
        -1,
        2,
        [indigo, malachite, celadon, paper, cinnabar, gilt],
        [
            '00112221100',
            '01412321410',
            '14231213241',
            '11341414311',
            '22145554122',
            '23215551232',
            '22145554122',
            '11341414311',
            '14231213241',
            '01412321410',
            '00112221100',
        ]
    )
    .block(-1, 4, -2, 3, 3, 4, gilt);

// Layered brackets step out under the eaves. The front and back share
// the same motif, avoiding an empty reverse face on a turning approach.
export const bracket = new Carving()
    .block(-2, 0, -2, 4, 3, 4, cinnabar)
    .block(-3, 3, -3, 6, 2, 6, malachite)
    .block(-4, 5, -2, 8, 2, 4, celadon)
    .block(-2, 5, -5, 4, 2, 10, celadon)
    .block(-5, 7, -4, 10, 1, 8, indigo)
    .block(-5, 8, -4, 10, 1, 8, cinnabar)
    .block(-6, 9, -5, 12, 1, 10, malachite)
    .block(-1, 5, -5, 2, 1, 10, gilt)
    .block(-5, 7, -4, 1, 2, 8, cream)
    .block(4, 7, -4, 1, 2, 8, cream);
export const lantern = new Carving()
    .block(-2, 0, -2, 4, 1, 4, giwa)
    .block(-1, 1, -1, 2, 13, 2, lacquer)
    .block(-1, 12, -1, 7, 1, 2, cedar)
    .beam(0, 9, 0, 3, 12, 0, copper)
    .block(3, 10, -2, 4, 2, 4, giwa)
    .block(3, 8, -2, 4, 2, 4, indigo)
    .block(3, 5, -2, 4, 3, 4, cinnabar)
    .block(4, 6, -2, 2, 3, 4, lamp)
    .block(4, 4, -1, 2, 1, 2, ink)
    .cube(5, 3, 0, gilt);
export const stoneLamp = new Carving()
    .block(-3, 0, -3, 6, 1, 6, grey)
    .block(-2, 1, -2, 4, 1, 4, stone)
    .block(-1, 2, -1, 2, 4, 2, nickel)
    .block(-3, 6, -3, 6, 1, 6, grey)
    .block(-2, 7, -2, 4, 4, 4, stone)
    .block(-1, 8, -2, 2, 2, 4, lamp)
    .block(-2, 8, -1, 4, 2, 2, lamp)
    .block(-4, 11, -4, 8, 1, 8, giwa)
    .block(-3, 12, -3, 6, 1, 6, grey)
    .block(-2, 13, -2, 4, 1, 4, stone)
    .block(-1, 14, -1, 2, 2, 2, grey);
export const onggi = new Carving().block(-7, 0, -3, 14, 1, 6, stone);
for (const [x, h] of [
    [-5, 5],
    [0, 7],
    [5, 4],
]) {
    onggi
        .block(x - 1, 1, -1, 2, h, 2, darkGlaze)
        .block(x - 2, 2, -2, 4, h - 2, 4, 0x633b2c)
        .block(x - 2, h - 1, -2, 4, 1, 4, cedar)
        .block(x - 2, h + 1, -2, 4, 1, 4, darkGlaze)
        .block(x - 1, h + 2, -1, 2, 1, 2, 0x714634)
        .cube(x - 1, h - 2, -2, copper);
}
export const haetae = new Carving()
    .block(-5, 0, -6, 10, 2, 12, grey)
    .block(-4, 2, -5, 8, 1, 10, stone)
    .block(-3, 3, -4, 6, 5, 8, 0x999891)
    .block(-3, 7, -5, 6, 5, 6, stone)
    .block(-2, 7, -6, 4, 2, 2, cream)
    .block(-1, 8, -7, 2, 1, 2, ink)
    .block(-1, 12, -4, 2, 2, 2, grey)
    .block(-2, 4, 4, 4, 2, 1, grey)
    .block(-1, 5, 4, 2, 4, 2, stone)
    .block(-2, 9, 4, 4, 2, 2, grey);
for (const x of [-3, 1]) {
    haetae
        .block(x, 3, -5, 2, 3, 2, nickel)
        .block(x, 6, -3, 2, 2, 1, grey)
        .block(x, 11, -5, 2, 2, 4, grey)
        .cube(x === 1 ? 1 : -2, 10, -5, carbon)
        .block(x === 1 ? 3 : -4, 8, -3, 1, 4, 3, grey)
        .cube(x === 1 ? 3 : -4, 9, -2, stone);
}
export const drumFace = new Carving().relief(
    -5,
    -5,
    -1,
    2,
    [ink, paper, indigo, cinnabar, gilt],
    [
        '...00000...',
        '.004111400.',
        '.011111110.',
        '04113331140',
        '01133333110',
        '01133322110',
        '01122222110',
        '04112221140',
        '.011111110.',
        '.004111400.',
        '...00000...',
    ]
);
export const lotusPond = new Carving()
    .block(-6, 0, -4, 12, 1, 8, malachite)
    .block(-5, 1, -3, 5, 1, 4, celadon)
    .block(1, 1, 0, 4, 1, 3, 0x53984e)
    .block(-4, 2, -2, 3, 1, 3, rose)
    .cube(-3, 3, -1, paper)
    .block(2, 2, 0, 2, 1, 2, rose)
    .cube(3, 3, 0, lamp);
const chevron = [lacquer, cinnabar, indigo, paper, gilt, malachite];
export const silkBanner = new Carving()
    .block(-1, 0, -1, 2, 22, 2, cedar)
    .block(-1, 21, -1, 10, 1, 2, lacquer)
    .block(-1, 22, -1, 2, 2, 2, honey)
    .relief(1, 7, 0, 1, chevron, [
        '1000001',
        '1222221',
        '1233321',
        '1234321',
        '1233321',
        '1222221',
        '1555551',
        '1544451',
        '1543451',
        '1544451',
        '1555551',
        '1111111',
        '1144411',
        '11...11',
    ]);
