import { Carving } from './voxel-carving';
import { carbon, cedar, cream, copper, glass, honey, jade, lamp, nickel, scarlet, steel, tile } from './scenery-joinery';

// Origins sit between the feet of the sculpture. Negative Z is the street.
const bark = 0x603b32,
    branch = 0x875039,
    oak = 0xc68448,
    ochre = 0xd59961;
const grass = 0x668533,
    leaf = 0x98bd42,
    deep = 0x175741,
    mist = 0x92d8d1;
const amber = 0xeb8f25,
    tangerine = 0xef6734,
    coral = 0xe54b43,
    frost = 0xe6fafc;
const cache = new Map<string, Carving>();
function make(name: string, build: (volume: Carving) => void) {
    const existing = cache.get(name);
    if (existing) return existing;
    const piece = new Carving();
    build(piece);
    cache.set(name, piece);
    return piece;
}
export function tradeStall(trade: 'fish' | 'peach' | 'bread' | 'flowers' | 'orange' | 'mail' | 'tea' | 'silk', awning: number) {
    return make(trade + awning, (p) => {
        // 16 × 15 × 9 alternating canvas canopy over two display trays.
        p.block(-7, 0, -3, 14, 1, 6, bark).block(-7, 1, -3, 14, 4, 6, cedar).block(-8, 5, -4, 16, 1, 8, ochre);
        for (const x of [-7, 6]) {
            p.block(x, 0, 2, 1, 13, 1, bark).block(x, 0, -3, 1, 5, 1, oak);
            p.beam(x, 11, 2, x, 9, -1, bark).beam(x, 12, 2, x, 12, -4, bark);
            p.block(x, 10, -2, 1, 2, 1, honey);
        }
        for (let i = 0; i < 8; i++) {
            const x = -8 + 2 * i,
                colour = i % 2 ? cream : awning;
            p.block(x, 13, -1, 2, 1, 5, colour)
                .block(x, 12, -4, 2, 1, 3, colour)
                .block(x, 11, -5, 2, 1, 1, colour)
                .block(x, 10 - (i % 2), -5, 2, 1 + (i % 2), 1, colour);
        }
        p.block(-5, 2, -4, 10, 1, 1, oak);
        for (const [i, x] of [-6, 1].entries()) {
            p.block(x, 6, -3, 5, 1, 5, copper);
            switch (trade) {
                case 'fish':
                    p.block(x, 7, -3, 5, 1, 4, mist);
                    for (const j of [0, 2]) {
                        p.block(x, 8, -3 + j, 4, 1, 1, j === i ? steel : 0x478eaa)
                            .cube(x + 4, 9, -3 + j, carbon)
                            .cube(x, 8, -3 + j, cream);
                    }
                    break;
                case 'peach':
                case 'orange':
                case 'flowers': {
                    const dye =
                        trade === 'orange' ? [amber, tangerine] : trade === 'peach' ? [0xee7964, 0xffac80] : [0xff5887, 0xfbd05e];
                    p.block(x, 7, -3, 5, 1, 4, grass);
                    for (let j = 0; j < 5; j += 2) {
                        if (trade === 'flowers') p.block(x + j, 8, -1, 1, 3, 2, deep);
                        p.block(x + j, 8, -3, 1, 1, 1, dye[i]).block(x + j, trade === 'flowers' ? 10 : 9, -1, 2, 1, 2, dye[1 - i]);
                    }
                    break;
                }
                case 'tea':
                    p.block(x, 7, -3, 5, 1, 5, bark);
                    for (const j of [0, 3]) p.block(x + j, 8, -2, 2, 2, 2, cream).block(x + j, 10, -2, 2, 1, 2, jade);
                    break;
                case 'bread':
                    for (const j of [0, 2, 4]) p.block(x + j, 7, -3, 1, 1, 4, oak).block(x + j, 8, -2, 1, 1, 2, honey);
                    break;
                case 'silk':
                    for (let j = 0; j < 3; j++) p.block(x, 7 + j, -3, 5, 1, 4, [jade, cream, scarlet][(j + i) % 3]);
                    break;
                case 'mail':
                    p.block(x, 7, -3, 5, 2 + i, 4, cream).block(x + 2, 7, -3, 1, 3 + i, 4, scarlet);
            }
        }
    });
}

export function dockGoods(kind: 'trap' | 'drums' | 'cod' | 'parcels' | 'corks' | 'timber' | 'pump' | 'ice' | 'straw', tint = honey) {
    return make(kind + tint, (p) => {
        for (const z of [-4, 2]) p.block(-6, 0, z, 12, 1, 2, bark);
        p.block(-6, 1, -4, 12, 1, 8, ochre);
        if (kind === 'drums' || kind === 'corks') {
            for (const [i, x] of [-5, 0].entries()) {
                const c = kind === 'corks' ? (i ? cream : tangerine) : i ? tint : tile;
                p.block(x, 2, -2, 5, 7, 4, c).block(x + 1, 2, -3, 3, 7, 6, c);
                for (const y of [3, 7]) p.block(x, y, -2, 5, 1, 4, steel).block(x + 1, y, -3, 3, 1, 6, steel);
                p.cube(x + 2, 9, -1, carbon);
            }
        } else if (kind === 'trap' || kind === 'cod') {
            p.block(-6, 2, -4, 12, 4, 8, bark).block(-5, 3, -3, 10, 3, 6, mist);
            for (const z of [-3, 0, 2]) p.block(-4, 6, z, 7, 1, 1, 0x3c798f).cube(3, 6, z, cream).cube(-5, 7, z, steel);
            for (const y of [3, 5]) p.block(-6, y, -4, 12, 1, 1, oak).block(-6, y, 3, 12, 1, 1, oak);
            if (kind === 'trap')
                for (const x of [-5, -2, 1, 4])
                    p.block(x, 2, -4, 1, 6, 1, tint).block(x, 7, -4, 1, 1, 8, tint).block(x, 2, 3, 1, 6, 1, tint);
        } else if (kind === 'pump') {
            p.block(-5, 2, -3, 10, 6, 6, tint).block(-4, 3, -4, 5, 4, 1, carbon).block(-5, 8, -2, 10, 1, 4, nickel);
            for (const y of [3, 5]) p.block(-4, y, -5, 5, 1, 1, steel);
            p.block(2, 4, -4, 2, 2, 1, lamp).block(2, 9, 0, 1, 3, 1, steel).block(1, 12, 0, 2, 1, 1, carbon);
        } else if (kind === 'timber') {
            for (let i = 0; i < 3; i++)
                for (let j = 0; j <= 2 - i; j++) {
                    const x = i * 2 + j * 4 - 6;
                    p.block(x, 2 + 3 * i, -4, 4, 3, 8, branch).block(x + 1, 2 + 3 * i, -5, 2, 3, 1, ochre);
                }
        } else {
            const a = kind === 'straw' ? 0xd39339 : kind === 'ice' ? 0x94cced : oak;
            const b = kind === 'straw' ? 0xe8be5c : kind === 'ice' ? frost : ochre;
            p.block(-6, 2, -4, 6, 5, 8, a).block(0, 2, -4, 6, 5, 8, b).block(-4, 7, -3, 7, 4, 6, b);
            for (const x of [-5, -2, 1, 4]) {
                p.block(x, 2, -4, 1, 5, 1, tint).block(x, 6, -4, 1, 1, 8, tint).block(x, 2, 3, 1, 5, 1, tint);
            }
            p.block(-2, 7, -3, 1, 5, 6, tint);
        }
    });
}

export function marker(colour = scarlet, double = false) {
    return make('signal' + colour + double, (p) => {
        p.block(-2, 0, -2, 4, 2, 4, carbon).block(-1, 2, -1, 2, 7, 2, steel);
        p.block(-2, 8, -2, 4, 1, 4, carbon).block(-2, 9, -2, 4, 3, 4, colour).block(-2, 12, -2, 4, 1, 4, carbon);
        if (double) p.block(-2, 13, -2, 4, 3, 4, jade).block(-2, 16, -2, 4, 1, 4, tile);
        for (const y of double ? [10, 14] : [10]) p.block(-1, y, -3, 2, 1, 1, lamp).block(-1, y, 2, 2, 1, 1, lamp);
    });
}
export function bollard(ink = amber) {
    return make('post' + ink, (p) => {
        p.block(-3, 0, -3, 6, 1, 6, carbon).block(-2, 1, -2, 4, 6, 4, ink);
        p.block(-2, 3, -2, 4, 1, 4, carbon).block(-3, 6, -2, 6, 1, 4, steel).block(-2, 7, -2, 4, 1, 4, nickel);
    });
}

export function streetLamp(style: 'harbor' | 'gas' | 'lantern' | 'glacier' = 'gas') {
    return make(style, (p) => {
        const frame = style === 'lantern' ? cedar : style === 'glacier' ? steel : carbon;
        p.block(-2, 0, -2, 4, 2, 4, frame).block(-1, 2, -1, 2, 11, 2, frame);
        p.block(-2, 4, -2, 4, 1, 4, copper);
        p.block(-2, 12, -2, 4, 1, 4, frame).block(
            -2,
            13,
            -2,
            4,
            4,
            4,
            style === 'glacier' ? mist : style === 'lantern' ? coral : lamp
        );
        p.block(-1, 13, -3, 2, 4, 1, cream).block(-1, 13, 2, 2, 4, 1, cream);
        p.block(-3, 17, -3, 6, 1, 6, frame).block(-2, 18, -2, 4, 1, 4, style === 'harbor' ? scarlet : frame);
        p.block(-1, 19, -1, 2, 1, 2, copper);
    });
}

export function planter(pot = cedar, colour = coral) {
    return make('planter' + pot + ':' + colour, (p) => {
        p.block(-6, 0, -2, 12, 3, 4, pot).block(-6, 1, -2, 12, 1, 4, bark).block(-6, 3, -2, 12, 1, 4, deep);
        for (let x = -5; x <= 4; x += 3) {
            const y = x === -2 ? 6 : 5;
            p.block(x - 1, 4, -1, 3, y - 3, 3, grass)
                .cube(x, y, -2, leaf)
                .block(x, y + 1, 0, 2, 1, 1, colour);
            p.cube(x - 1, y - 1, -2, x === 1 ? cream : colour);
        }
    });
}

export function windPine(kind: 'island' | 'snow' | 'blossom' | 'maple' | 'cypress' | 'orchard' | 'elm' | 'fir') {
    return make('tree' + kind, (p) => {
        const leaves =
            kind === 'blossom'
                ? [0xab4167, 0xec7a92, 0xffbac0]
                : kind === 'maple'
                  ? [0x9c3322, 0xe2532b, 0xff9d23]
                  : kind === 'snow'
                    ? [0x265350, 0x609595, 0xe2f8ff]
                    : kind === 'elm'
                      ? [0x2e6647, 0x659438, 0xb6c954]
                      : kind === 'orchard'
                        ? [deep, grass, leaf]
                        : kind === 'island'
                          ? [0x184644, 0x26705a, 0x72a53c]
                          : [0x154944, 0x206452, 0x4c9761];
        p.block(-1, 0, -1, 2, 8, 2, bark).block(-2, 0, -1, 4, 2, 2, branch).block(-1, 0, -2, 2, 1, 4, branch);
        if (kind === 'fir' || kind === 'cypress' || kind === 'snow') {
            p.block(-1, 6, -1, 2, 11, 2, bark);
            for (const [y, r] of [
                [5, 5],
                [9, 4],
                [13, 3],
                [17, 1],
            ]) {
                const w = kind === 'cypress' ? Math.min(2, r) : r;
                p.block(-w, y, 1 - w, 2 * w, 2, 2 * w - 1, leaves[0]);
                p.block(1 - w, y + 1, -w, 2 * w - 1, 2, 2 * w, leaves[1]);
                p.block(-w, y + 2, 1 - w, 2 * w, 1, 2 * w - 1, leaves[2]);
                p.block(-w + 1, y + 3, -w + 1, Math.max(1, 2 * w - 2), 1, Math.max(1, 2 * w - 2), leaves[2]);
            }
            return;
        }
        const swept = kind === 'island';
        p.block(0, 6, -1, 2, 5, 2, branch).block(1, 10, -1, 2, 3, 2, branch);
        for (const [x, y, z, w, h, d] of [
            [-4, 7, 0, 6, 2, 5],
            [3, 8, -2, 6, 2, 4],
            [4, 10, 1, 5, 2, 4],
            [0, 12, 0, 7, 2, 6],
        ]) {
            const u = (swept ? 2 : 0) + x;
            p.beam(0, y - 3, 0, u, y, z, bark).beam(1, y - 3, 0, u, y + 1, z, branch);
            const a = u - (w >> 1),
                b = z - (d >> 1),
                t = swept ? h : h + 2;
            p.block(a, y, b + 1, w, 1, d - 1, leaves[0])
                .block(a, y + 1, b, w, t, d, leaves[1])
                .block(a + 1, y + t + 1, b + 1, w - 1, 1, d - 1, leaves[2])
                .block(a, y + t, b, Math.floor(w / 2), 1, 2, leaves[2]);
            if (kind === 'orchard') {
                p.cube(a + 2, y + 1, b - 1, scarlet)
                    .cube(a + 4, y + 2, b - 1, amber)
                    .cube(a + w, y + 2, b + 1, scarlet);
            }
        }
    });
}
export function seabird(body = cream) {
    return make('gull' + body, (p) => {
        p.cube(-1, 0, 0, amber).cube(1, 0, 0, amber);
        p.block(-1, 1, -1, 3, 2, 4, body).block(-1, 2, 3, 3, 1, 2, carbon);
        p.block(-2, 2, 0, 5, 1, 3, steel).block(-1, 3, -2, 3, 2, 2, body);
        p.cube(-1, 4, -2, carbon).cube(1, 4, -2, carbon).block(0, 3, -4, 1, 1, 2, honey);
    });
}

export function watchHut(roof = jade, wood = cedar) {
    return make('lookout' + roof + ':' + wood, (p) => {
        p.block(-6, 0, -4, 12, 1, 8, tile).block(-5, 1, -4, 10, 5, 8, wood).block(-5, 6, -4, 10, 3, 8, glass);
        for (const x of [-5, 4]) for (const z of [-4, 3]) p.block(x, 1, z, 1, 8, 1, cream);
        p.block(-4, 1, -5, 3, 7, 1, carbon).block(-4, 5, -6, 3, 2, 1, mist).cube(-2, 3, -6, honey);
        p.block(1, 6, -5, 1, 3, 1, cream).block(0, 4, -5, 5, 1, 1, cream);
        p.block(-6, 9, -5, 12, 1, 10, roof).block(-5, 10, -4, 10, 1, 8, roof);
        p.block(2, 11, 1, 1, 3, 1, carbon).cube(2, 14, 1, scarlet);
    });
}

export function storeSign(
    kind: 'wave' | 'baker' | 'mill' | 'port' | 'bell' | 'coffee' | 'ice' | 'barn' | 'bird' | 'seed' | 'sun',
    bg: number,
    ink = cream
) {
    return make('sign' + kind + bg + ':' + ink, (p) => {
        const marks = {
            wave: ['.......', '....22.', '...23.2', '..233..', '2233322', '3333333', '2222222'],
            baker: ['.22222.', '2232322', '2232322', '.22222.', '.23332.', '.22222.', '.......'],
            mill: ['22...22', '.22.22.', '..232..', '...3...', '..232..', '.22.22.', '22...22'],
            port: ['..222..', '..232..', '...2...', '.22222.', '2..2..2', '22.2.22', '.22222.'],
            bell: ['...2...', '..222..', '.22222.', '.22222.', '.22222.', '2222222', '...3...'],
            coffee: ['..2.2..', '.2.2...', '222222.', '2333322', '2333322', '.2222..', '2222222'],
            ice: ['2..2..2', '.22222.', '..222..', '2223222', '..222..', '.22222.', '2..2..2'],
            barn: ['...2...', '..222..', '.22.22.', '2222222', '.23.32.', '.2.3.2.', '.23.32.'],
            bird: ['.......', '22...22', '.22.22.', '..232..', '...2...', '.......', '.......'],
            seed: ['.2...2.', '.22.22.', '..232..', '.2.3.2.', '.22322.', '..232..', '...3...'],
            sun: ['...2...', '.2...2.', '..333..', '2.333.2', '..333..', '.2...2.', '...2...'],
        };
        p.block(-5, 0, 0, 10, 10, 1, carbon).block(-4, 1, -1, 8, 8, 3, bg);
        p.relief(-4, 2, -2, 1, [carbon, bg, ink, honey], marks[kind]);
        p.relief(-4, 2, 2, 1, [carbon, bg, ink, honey], marks[kind]);
    });
}

export function cactus(flower = 0xf45357) {
    return make('cactus' + flower, (p) => {
        p.block(-1, 0, -1, 3, 13, 3, 0x457146).block(-1, 0, -1, 2, 13, 1, 0x6b993c).block(-1, 13, 0, 3, 1, 1, 0x96b958);
        p.block(-4, 4, 0, 4, 2, 2, 0x46743b).block(-5, 5, 0, 2, 5, 2, 0x659338);
        p.block(1, 7, -1, 4, 2, 2, 0x53843a).block(4, 7, -1, 2, 5, 2, 0x88ab4a);
        p.block(-5, 10, 0, 2, 1, 1, flower).cube(0, 14, 0, flower).cube(1, 14, 0, honey);
    });
}
export function shard(ice: boolean) {
    return make('spire' + ice, (p) => {
        const light = ice ? 0xddffff : 0xffd782,
            mid = ice ? 0x6fc9ee : 0xd68233,
            dark = ice ? 0x3381ab : 0x915238;
        for (const [x, h, z] of [
            [-4, 6, 1],
            [-1, 12, -1],
            [2, 8, 0],
        ]) {
            p.block(x, 0, z, 3, h, 3, dark)
                .block(x, 1, z, 2, h, 1, mid)
                .block(x, h - 2, z, 2, 3, 2, light)
                .cube(x + 1, h + 1, z, light);
        }
    });
}
