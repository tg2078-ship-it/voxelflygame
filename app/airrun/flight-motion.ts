// Presentation only. A spring is integrated in closed form so a 30 Hz display
// and a 120 Hz display give the same response to a held input.
class Spring {
    value = 0;
    private velocity = 0;
    approach(target: number, frequency: number, dt: number) {
        const error = this.value - target;
        const slope = this.velocity + error * frequency;
        const decay = Math.exp(-frequency * dt);
        this.value = target + (error + slope * dt) * decay;
        this.velocity = (this.velocity - slope * frequency * dt) * decay;
        return this.value;
    }
    clear() { this.value = this.velocity = 0; }
}

function ease(t: number) {
    const u = Math.min(1, Math.max(0,t));
    return u*u*u*(10 + u*(6*u-15));
}

export class FlightMotion {
    private bank = new Spring();
    private thrust = new Spring();
    private elevator = new Spring();
    private drag = new Spring();
    private rudder = new Spring();
    private aileron = new Spring();
    private impactAt = -Infinity;
    private surgeAt = -Infinity;
    private stop = 0;
    private intensity = 0;
    private lastBoost = false;

    cue(kind: string, time: number, reduced: boolean) {
        if (reduced) return;
        if (kind === 'damage' || kind === 'rescue') {
            this.impactAt = time;
            this.intensity = kind === 'rescue' ? 1 : kind === 'damage' ? .74 : .38;
            this.stop = .065 * this.intensity;
        }
        if (kind==='precision-link'||kind==='sky-core'||kind==='sky-relay'||kind==='sky-relic'||kind === 'gift' || kind==='lap-split' || kind==='mail-express' || kind==='festival-clear'
            || kind === 'corner-exit' || kind === 'apex-exit' || kind === 'rush') this.surgeAt = time;
    }
    get holding() { return this.stop > 0; }
    // Consume wall time only, never skip a recorded input or a simulation step.
    advance(dt: number, reduced: boolean) {
        if (reduced) this.stop = 0;
        const held = Math.min(dt, this.stop);
        this.stop -= held;
        return dt - held;
    }
    sample(dt:number, time:number, roll:number, x:number, y:number, boosting:boolean, reduced:boolean, braking = false) {
        const aileron = this.aileron.approach(x,32,dt);
        const elevator = this.elevator.approach(y,27,dt);
        if (reduced) {
            this.bank.clear(); this.thrust.clear(); this.drag.clear(); this.rudder.clear();
            this.impactAt = this.surgeAt = -Infinity;
        }
        if (boosting && !this.lastBoost && !reduced) this.surgeAt = time;
        this.lastBoost = boosting;
        const bank = this.bank.approach(reduced ? 0 : roll,13,dt);
        const thrust = this.thrust.approach(boosting && !reduced ? 1 : 0,10,dt);
        // The tail follows the change in roll input, then straightens. Nose
        // and chase rig settle at different rates as the airbrake deploys.
        const yaw = this.rudder.approach(reduced ? 0 : x, 10, dt);
        const brake = this.drag.approach(braking && !reduced ? 1 : 0, 16, dt);
        const hit = time - this.impactAt, launch = time - this.surgeAt;
        const recoil = hit >= 0 && hit < .68 ? this.intensity * Math.exp(-7*hit) * Math.cos(hit*21) : 0;
        const surge = launch >= 0 && launch < .85 ? ease(launch/.12) * (1-ease((launch-.12)/.73)) : 0;
        const flex = reduced ? 0 : roll - bank;
        return { aileron, elevator, pitch: .022*surge-.064*recoil-.008*thrust+.031*brake,
            yaw: reduced ? 0 : -.034*(aileron-yaw), lift: .34*brake-.18*surge,
            wing: .12*flex+.055*recoil, cameraBank: .076*bank-.03*recoil,
            lateral: bank*(.85+.32*brake), pull: .95*surge-.64*recoil-.72*brake,
            fov: 2.2*surge-2*recoil-2.6*brake };
    }
}
