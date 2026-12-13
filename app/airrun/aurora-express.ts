// The displayed gap is measured from the last carriage along the flight axis.
// The train runs on simulation time, independent of the render frame rate.
export const EXPRESS = { min:80, max:130, seconds:5, bonus:650 } as const;
export type ExpressHud = { gap:number; held:number; cue:'close'|'hold'|'slow'|'done' };
export class AuroraExpress {
    tail=168;
    held=0;
    gap=this.tail;
    get won() {return this.held>=EXPRESS.seconds;}
    step(dt:number,time:number,z:number,cruise:number,clean:boolean) {
        // A varying timetable makes a full-throttle pass too short. Outside
        // visual range the driver eases off or catches up for another attempt.
        const tempo=1.04+.12*Math.sin(time*.63)-.05*Math.sin(time*1.1);
        const pace=this.gap > 260 ? .78 : this.gap < 15 ? 1.48 : tempo;
        this.tail+=dt*cruise*pace;
        this.gap=this.tail-z;
        if(this.won) return false;
        const following=this.gap>=EXPRESS.min && this.gap<=EXPRESS.max;
        this.held=following && clean ? this.held+dt : 0;
        if(this.held+1e-8<EXPRESS.seconds) return false;
        this.held=EXPRESS.seconds;
        return true;
    }
    hud():ExpressHud {
        return {gap:Math.round(this.gap),held:this.held,
            cue:this.won?'done':this.gap>EXPRESS.max?'close':this.gap<EXPRESS.min?'slow':'hold'};
    }
}
