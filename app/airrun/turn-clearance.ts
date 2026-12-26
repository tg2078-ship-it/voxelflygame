import type { Vec } from './types';

/** Distance to fly straight at each end of a leg. Save the long hold for
 * gentle arcs. A full reversal needs room for the roll-in and rollout. */
export function gateHold(a: Vec, b: Vec) {
    const distance = Math.max(0, b.z - a.z);
    const change = Math.max(Math.abs(b.x - a.x), Math.abs(b.y - a.y) * 1.5);
    return Math.min(60, distance * .32, Math.max(23, (distance - change * 4.5) * .5));
}
