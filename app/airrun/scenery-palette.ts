import * as T from 'three';
import type { PaletteName } from './scenery-designs';

// Six related inks, from the recesses of a panel to its sunlit rim. Colours
// are specified in sRGB and converted once, before writing vertex colours.
const swatches: Record<PaletteName, string> = {
    marine:   '142d40 345569 479ea9 ed6e48 f5edcf 9edfcc',
    port:     '232e3b 455a6b a83833 ffad39 f5ede1 8fb4bb',
    rescue:   '162938 495d69 e23e31 fab235 fff4d9 86cfda',
    resort:   '183947 387d8d 6dbab7 f37456 fff1cf 98c65e',
    reef:     '233945 416376 68918e dfad76 e2debf 88b253',
    chalk:    '34414c 61747d b3ac99 ba5f40 f8eed4 799e87',
    brick:    '30202c 6b413d b24c3a e3a15c ffedc6 649489',
    honey:    '382a32 835134 cca367 b53c36 fff1cc 96b876',
    oak:      '332635 664235 986543 dc893b f7dc97 5c9068',
    slate:    '263340 4b606a 869599 c77a40 f1dcc0 8cbcb9',
    brass:    '2e2834 66513b b37b3d f5c15a fff0ad 478f8d',
    blossom:  '3a2d36 5e4744 d67e8a f5ba90 ffe5d9 78914b',
    transit:  '102841 395066 388c91 ec8a36 f7f0d7 8fefe0',
    cyan:     '102636 256078 4298a9 f2b95d dcfcff 8ce6cf',
    neon:     '191835 40386d 7373cf f24584 ffe786 68ffea',
    sky:      '162740 304b6b 397bb3 f08c41 e6f4ef 8ae7ff',
    iron:     '1c2937 465567 8897a1 d38636 d7e4dc 63acac',
    amber:    '212d38 424950 cf7624 fbb532 fff2c6 83bcba',
    research: '192b47 466781 e76130 ffac39 f0fcfd 7fe5ee',
    fjord:    '1c3045 375970 608c9b c64c2c f0fdff 9fdef4',
    glacier:  '203e6b 487caa 67b6d8 a6ebea f4ffff b3d3ff',
    mesa:     '592f34 924531 bd573b e4a15b f7cf84 b5a465',
    adobe:    '5c3832 986342 da9560 428b8d fce4ae 9dc1a6',
    copper:   '322d32 7c4834 ba6232 f0ae57 e5d2aa 66908c',
    oasis:    '283c3b 637644 7eaa62 db8741 f0d990 56b8ad',
    cedar:    '21342f 3c563c 4a7f4c c47b42 f0db98 a3bc67',
    basalt:   '212e3e 3c495d 6d7886 82ab85 d1d8c5 75a055',
    orchard:  '303b2b 586736 86a548 c94532 f1cb78 98c964',
    barn:     '362528 794039 c33f30 dfab56 ffeccd 82a878',
    wheat:    '42332a 8f6032 cc8b31 edb651 ffe6a0 8c9e54',
    sage:     '1c362d 446147 729146 e7af49 f2ecd0 b4d28a',
    jade:     '1a3439 335355 228a74 c35640 f2da9c 85cfb3',
    temple:   '272c37 493b38 327b65 bb4434 f9cc68 78b7b4',
    lacquer:  '302431 693732 ae322a 2b886e ffc960 61b3a3',
    race:     '14253c 274b74 e53537 fcb33f fff6de 6ed7e4',
};
export type Inks = readonly [number,number,number,number,number,number];
const palettes = new Map<PaletteName,Inks>();
export function inks(key: PaletteName) {
    let colors=palettes.get(key);
    if (!colors) {
        const [a,b,c,d,e,f]=swatches[key].split(' ').map(hex=>Number.parseInt(hex,16));
        colors=[a,b,c,d,e,f];
        palettes.set(key,colors);
    }
    return colors;
}
const bytes = new Map<number,number[]>();
export function rgb(ink:number) {
    let value=bytes.get(ink);
    if(!value){
        value=new T.Color(ink).toArray().map(v=>Math.round(v*255));
        bytes.set(ink,value);
    }
    return value;
}
