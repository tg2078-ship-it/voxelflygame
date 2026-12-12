import { input } from './state';

/** Pointer ownership lives in the touch surface; simulation input lives here. */
export function setTouchSpeed(kind: 'boost' | 'brake', down: boolean) {
    input[kind] = down;
}
