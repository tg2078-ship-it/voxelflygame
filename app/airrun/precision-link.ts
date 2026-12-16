// After a centred marker, ask for a different physical manoeuvre. Count
// distance along the route so throttle changes the available reaction time.
export const LINK_RANGE = 380;
const separation = 32;
export type LinkCue = { remaining: number; points: number; sequence: number };

export class PrecisionLink {
    private start = -Infinity;
    private finish = -Infinity;
    private lockedUntil = -Infinity;
    private award = 0;
    private sequence = 0;

    arm(z: number, time: number) {
        if (z < this.lockedUntil || time - this.finish < 1.2) return;
        this.start = z;
    }
    cross(z: number, time: number, fast: boolean) {
        const travelled = z - this.start;
        if (travelled < separation || travelled > LINK_RANGE) return 0;
        this.start = -Infinity;
        this.finish = time;
        this.lockedUntil = z + separation;
        this.sequence++;
        this.award = fast ? 500 : 350;
        return this.award;
    }
    interrupt(z: number) {
        this.start = this.finish = -Infinity;
        this.lockedUntil = z + separation;
    }
    cue(z: number, time: number): LinkCue | undefined {
        if (time - this.finish < 1.2) return {remaining: 0, points: this.award, sequence: this.sequence};
        const remaining = LINK_RANGE - (z - this.start);
        if (remaining > 0 && remaining <= LINK_RANGE) return {remaining, points: 0, sequence: this.sequence};
    }
    get finishedAt() { return this.finish; }
}
