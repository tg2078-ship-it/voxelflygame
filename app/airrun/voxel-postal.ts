import { Carving } from './voxel-carving';
import { carbon, cedar, copper, cream, honey, lamp, nickel, scarlet, steel, tile } from './scenery-joinery';

export const postage = new Carving().relief(
    -7,
    0,
    -1,
    2,
    [tile, cream, scarlet, copper],
    [
        '.333333333333.',
        '30000000000003',
        '30111111111103',
        '30121111112103',
        '30112111121103',
        '30111222211103',
        '30112111121103',
        '30121111112103',
        '30111111111103',
        '30000000000003',
        '.333333333333.',
    ]
);

export const sunDisc = new Carving()
    .relief(
        -7,
        -7,
        -1,
        2,
        [tile, copper, honey, lamp, scarlet],
        [
            '.....1111.....',
            '...11022011...',
            '..1021221201..',
            '.101102201101.',
            '.021223322120.',
            '11023344332011',
            '12223433432221',
            '12223433432221',
            '11023344332011',
            '.021223322120.',
            '.101102201101.',
            '..1021221201..',
            '...11022011...',
            '.....1111.....',
        ]
    )
    .block(-1, -1, -2, 2, 2, 4, cream);

export const postBike = new Carving();
for (const x of [-6, 6])
    postBike
        .block(x - 3, 1, -1, 6, 4, 2, carbon)
        .block(x - 2, 0, -1, 4, 6, 2, carbon)
        .block(x - 2, 2, -1, 4, 2, 2, nickel)
        .block(x - 1, 1, -1, 2, 4, 2, nickel)
        .block(x - 1, 2, -1, 2, 2, 2, copper);
postBike
    .beam(-6, 3, 0, -3, 6, 0, steel)
    .beam(-3, 6, 0, 1, 3, 0, steel)
    .block(-7, 5, -2, 6, 2, 4, scarlet)
    .block(-8, 7, -3, 6, 5, 6, scarlet)
    .block(-8, 9, -3, 6, 1, 6, cream)
    .block(-2, 3, -2, 5, 3, 4, scarlet)
    .block(-2, 6, -2, 4, 1, 4, carbon)
    .block(1, 5, -1, 4, 1, 2, scarlet)
    .beam(3, 9, 0, 6, 3, 0, steel)
    .block(4, 6, -1, 2, 2, 2, lamp)
    .block(2, 9, -3, 2, 1, 6, carbon)
    .block(1, 10, -3, 1, 1, 1, nickel);

export const mailTray = new Carving()
    .block(-5, 0, -3, 10, 2, 6, cedar)
    .block(-5, 2, -3, 10, 1, 6, copper)
    .block(-4, 3, -2, 4, 3, 4, cream)
    .block(-3, 3, -2, 1, 3, 4, scarlet)
    .block(1, 3, -2, 3, 6, 4, honey)
    .block(1, 6, -2, 3, 1, 4, cream);

export const stationBell = new Carving()
    .block(-4, 0, -4, 8, 2, 8, 0x985320)
    .block(-3, 2, -3, 6, 5, 6, copper)
    .block(-2, 7, -2, 4, 1, 4, honey)
    .block(-1, 8, -1, 2, 2, 2, tile)
    .block(-4, 1, -4, 8, 1, 8, honey)
    .block(-3, 4, -3, 6, 1, 6, 0xa76124);

const courses = new Map<string, Carving>();
/** A lap joint, shadow gap and a baked highlight along the tile lip. */
export function shingleRow(count: number, tiles: readonly number[], row: number) {
    const key = [count, ...tiles, row % 3].join();
    let run = courses.get(key);
    if (run) return run;
    run = new Carving();
    for (let i = 0; i < count; i++) {
        const x = i * 4 - count * 2;
        const colour = tiles[(i * 7 + row * 3 + (i % 3) * row) % tiles.length];
        run.block(x, 0, -1, 4, 1, 3, tiles[0]).block(x, 1, -1, 4, 1, 3, colour).block(x, 2, -1, 1, 1, 3, tiles[1]);
        if ((i + row) % 4 === 0) run.block(x + 1, 1, -1, 3, 1, 1, tiles[2]);
    }
    courses.set(key, run);
    return run;
}
