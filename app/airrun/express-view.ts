import { Blocks } from './voxel-batch';
import { parcel } from './starlight-carriage';
import type { FlightSimulation } from './simulation';

const cream = 0xffefb7,
    red = 0xbb213d,
    coal = 0x24384a,
    snow = 0xe8faff,
    gold = 0xe5a542;
const jade = 0x126061,
    ink = 0x152638,
    mint = 0x65ded9,
    brass = 0xffc958,
    flame = 0xe87636;
const sides = [-1, 1];
const axles = [-7, -3.34, 3.34, 7];
const cars = [jade, red, 0x264878, red];

/** Cast-iron bogies. The rod connects two pins with the same crank angle.
 * Wheel phase comes from distance, keeping the motion in sync on replays. */
function wheels(b: Blocks, x: number, rail: number, z: number, angle: number, engine: boolean, detail: boolean) {
    const cy = rail + 1.56;
    for (const s of sides) {
        b.box(x + s * 2.63, cy + 0.61, z, 0.92, 1.13, 17.6, ink);
        const a = angle + (s < 0 ? Math.PI * 0.5 : 0),
            dy = Math.cos(a) * 0.67,
            dz = Math.sin(a) * 0.67;
        for (const offset of axles) {
            const wz = z + offset;
            b.box(x + s * 2.75, cy, wz, 1.49, 2.56, 1.49, coal);
            b.box(x + s * 2.77, cy, wz, 1.47, 1.49, 2.56, coal);
            if (!detail && !engine) continue;
            b.box(x + s * 3.44, cy, wz, 0.27, 1.81, 1.81, ink, 0, 0, Math.PI / 4);
            b.box(x + s * 3.6, cy, wz, 0.18, 1.58, 1.58, engine ? red : jade, 0, 0, a);
            b.box(x + s * 3.71, cy, wz, 0.09, 1.96, 0.21, brass, 0, 0, a);
            b.box(x + s * 3.71, cy, wz, 0.09, 0.22, 1.96, brass, 0, 0, a);
            b.box(x + s * 3.79, cy, wz, 0.19, 0.65, 0.65, gold, 0, 0, a);
            if (engine) b.box(x + s * 4.04, cy + dy, wz + dz, 0.32, 0.42, 0.43, cream, 0, 0, a);
        }
        if (engine) {
            b.box(x + s * 3.93, cy + dy, z + dz, 0.18, 0.23, 14.12, gold);
            b.beam(x + s * 3.93, cy + dy, z - 3.34 + dz, x + s * 3.98, cy + 0.56, z - 8.6 + dz * 0.85, 0.26, snow);
        }
    }
}

function mailCar(b: Blocks, x: number, y: number, z: number, rear: boolean, detail: boolean, lit: boolean) {
    const paint = rear ? jade : cars[2];
    b.box(x, y + 3.62, z, 6.82, 5.18, 19, paint);
    b.box(x, y + 2.29, z, 7.11, 0.39, 19.4, gold);
    b.box(x, y + 5.61, z, 7.26, 0.37, 19.36, brass);
    b.box(x, y + 6.26, z, 7.77, 0.9, 19.83, coal);
    b.box(x, y + 6.78, z, 7.81, 0.51, 19.91, snow);
    b.box(x, y + 7.11, z, 6.11, 0.4, 18.7, snow);
    if (!rear) {
        b.box(x, y + 7.67, z, 3.18, 1.06, 14.76, cream);
        b.box(x, y + 8.32, z, 3.8, 0.52, 15.6, snow);
        for (let j = -2; j <= 2; j++) b.box(x, y + 7.66, z + j * 2.88, 3.38, 1.08, 0.23, coal);
    }
    for (let j = -2; j <= 2; j++) {
        const wz = z + j * 3.55;
        b.box(x, y + 4.12, wz, 7.04, 2.32, 2.49, cream);
        if (detail) {
            b.box(x, y + 4.12, wz, 7.23, 2.38, 0.17, paint);
            b.box(x, y + 4.77, wz, 7.17, 0.14, 2.58, paint);
            b.box(x, y + 2.91, wz, 7.37, 0.21, 2.93, brass);
            b.box(x, y + 2.62, wz, 7.35, 0.28, 0.91, red);
        }
        b.box(x, y + 5.89, wz, 7.65, 0.51, 0.47, j % 2 ? flame : mint);
    }
    b.box(x, y + 3.61, z + 9.67, 2.74, 5.17, 0.52, coal);
    b.box(x, y + 4.65, z + 9.96, 1.87, 1.76, 0.36, cream);
    if (!rear) return;
    // The tail lamp doubles as the engineer's pacing cue.
    for (const side of sides) {
        b.box(x + side * 2.46, y + 4.15, z + 9.55, 1.32, 2, 0.22, cream);
        b.box(x + side * 2.58, y + 1.94, z + 9.93, 1.33, 1.4, 0.64, coal);
        b.box(x + side * 2.58, y + 1.97, z + 10.29, 0.95, 0.99, 0.35, lit ? mint : 0xff5748);
        b.box(x + side * 2.58, y + 2.01, z + 10.47, 0.47, 0.47, 0.14, cream);
    }
    b.box(x, y + 5.59, z + 9.94, 6.97, 0.39, 0.37, gold);
    b.box(x, y + 7.65, z + 9.39, 0.29, 3.63, 0.31, gold);
    for (let j = 0; j < 4; j++) b.box(x, y + 8.53, z + 9.65, 0.6, j % 2 ? 3.28 : 4.57, 0.58, lit ? mint : brass, (j * Math.PI) / 4);
    b.box(x, y + 8.53, z + 10.04, 1.04, 1.04, 0.4, cream, 0.785);
}

function flatbed(b: Blocks, x: number, y: number, z: number, detail: boolean) {
    b.box(x, y + 1.42, z, 6.94, 0.89, 19.49, red);
    for (const s of sides) {
        b.box(x + s * 3.37, y + 2.85, z, 0.38, 2.19, 19.4, jade);
        b.box(x + s * 3.38, y + 4.06, z, 0.48, 0.28, 19.62, gold);
        for (let j = -2; j <= 2; j++) b.box(x + s * 3.59, y + 2.96, z + j * 4.59, 0.34, 2.47, 0.53, red);
    }
    for (let j = -1; j <= 1; j++) {
        parcel(b, x - 0.52, y + 1.88, z + j * 6, 4.89, j === 0 ? 4.99 : 5.88, 5.46, j + 1);
        if (detail || j === 0) parcel(b, x + 0.31, y + (j === 0 ? 6.98 : 7.84), z + j * 6 + 0.24, 3.67, 2.78 + j * 0.52, 3.54, 4 - j);
    }
}

function locomotive(b: Blocks, x: number, y: number, z: number, t: number, detail: boolean) {
    b.box(x, y + 3.88, z + 5.33, 6.98, 5.61, 8, red);
    b.box(x, y + 5.19, z + 5.36, 7.11, 1.92, 6.88, cream);
    b.box(x, y + 4.94, z + 5.36, 7.18, 0.24, 7.1, gold);
    for (let k = 0; k < 3; k++) b.box(x, y + 5.17, z + 3.15 + k * 2.22, 7.31, 2.38, 0.26, red);
    b.box(x, y + 6.53, z + 5, 8.34, 0.47, 9.81, gold);
    b.box(x, y + 7.11, z + 5, 8.54, 0.76, 10, snow);
    b.box(x, y + 7.65, z + 5, 6.53, 0.48, 9.82, snow);
    for (let j = 0; j < 4; j++) b.box(x, y + 3.65, z - 4, 5.69, 5.69, 11, jade, (j * Math.PI) / 8);
    for (const off of [-9.24, -4.81, -0.38, 1.07]) {
        for (let j = 0; j < 2; j++) b.box(x, y + 3.65, z + off, 6.14, 6.14, 0.34, gold, (j * Math.PI) / 4);
    }
    for (const s of sides) {
        b.box(x + s * 3.11, y + 3.91, z - 4.2, 0.34, 0.362, 10.37, brass);
        b.box(x + s * 3.34, y + 2.37, z - 4.2, 0.46, 0.55, 10.37, coal);
        b.box(x + s * 2.16, y + 2.86, z + 9.34, 1, 1.04, 0.37, gold);
    }
    b.box(x, y + 3.57, z - 9.61, 4.27, 4.38, 0.61, coal, 0.785);
    b.box(x, y + 3.87, z - 9.98, 2.34, 2.42, 0.49, brass, 0.785);
    b.box(x, y + 3.87, z - 10.31, 1.64, 1.63, 0.27, cream, 0.785);
    b.box(x, y + 6.54, z - 2.34, 2.04, 1.67, 2.24, gold);
    b.box(x, y + 7.58, z - 2.34, 1.53, 0.54, 1.66, brass);
    b.box(x, y + 7.57, z - 6.95, 2.39, 5.17, 2.39, coal);
    for (let j = 0; j < 3; j++) b.box(x, y + 8.85 + 0.63 * j, z - 6.95, 3 + j * 0.71, 0.68, 3 + j * 0.71, j === 1 ? red : gold);
    b.box(x, y + 10.47, z - 6.95, 3.12, 0.18, 3.12, ink);
    const count = detail ? 14 : 7;
    for (let i = 0; i < count; i++) {
        const f = (i / count + t * 0.43) % 1;
        const size = 1.6 + Math.sin(f * Math.PI) * 2.74 - f * 1.26;
        b.box(
            x + Math.sin(i + f) * 1.61 * f,
            y + 11.22 + 10 * f,
            z - 6.95 + 28 * f,
            size,
            size,
            size,
            i % 2 ? 0xacd4e6 : 0xdeeeff,
            f,
            i
        );
    }
}

export function expressCar(
    b: Blocks,
    car: number,
    x: number,
    rail: number,
    z: number,
    tail: number,
    t: number,
    detail: boolean,
    lit: boolean
) {
    const engine = car === 3;
    const y = rail + 2.01 + 0.064 * Math.sin(t * 4 - car * 0.95);
    b.box(x, y, z, 7, 1.45, 19.8, coal);
    b.box(x, y + 0.82, z, 7.2, 0.5, 20, gold);
    b.box(x, y, z + 10, 2, 0.7, 2.5, coal);
    wheels(b, x, rail, z, t === 0 ? 0 : -tail / 1.28, engine, detail);
    if (engine) locomotive(b, x, y, z, t, detail);
    else if (car === 1) flatbed(b, x, y, z, detail);
    else mailCar(b, x, y, z, car === 0, detail, lit);
}

/** The aurora rail stays above the village outside the flight corridor.
 * The pacing judge and all four carriages share a single rear coupler. */
export class ExpressView {
    readonly batch = new Blocks(640).shaded();
    draw(s: FlightSimulation, t: number, detail: boolean) {
        const train = s.dispatch?.train,
            b = this.batch;
        b.mesh.count = 0;
        if (!train) {
            b.commit();
            return;
        }
        const x = -45,
            rail = 55,
            tail = s.z - train.tail;
        const index = Math.floor(s.z / 10);
        for (const side of sides) {
            b.box(x + side * 2.72, rail, -210, 0.65, 0.56, 540, mint);
            b.box(x + side * 2.72, rail - 0.5, -210, 0.31, 0.55, 540, 0x2770a5);
        }
        for (let i = -5; i < 48; i++) {
            const z = s.z - (index + i) * 10;
            b.box(x, rail - 0.48, z, 7.81, 0.65, 0.85, 0x428cb0);
            if ((index + i) % 2 === 0) b.box(x + 3.73, rail - 0.48, z, 0.78, 0.78, 0.78, cream, 0.785);
            if ((index + i) % 6 === 0) {
                for (const side of sides) b.beam(x, rail - 3.38, z, x + side * 3.89, rail - 0.51, z, 0.42, mint);
                b.box(x, rail - 3.97, z, 1.83, 1.83, 1.92, gold, 0.785);
                b.box(x, rail - 5.51, z, 0.421, 2.44, 0.37, cream);
            }
        }
        const lit = train.held > 0;
        for (let car = 0; car < 4; car++) expressCar(b, car, x, rail, tail - 10 - car * 21, train.tail, t, detail, lit);
        b.commit();
    }
}
