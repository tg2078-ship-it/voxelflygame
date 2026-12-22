// A voluntary parked-aircraft demonstration. Only drive the presentation rig,
// never the flight input buffer, saved controls, wheels or collision pose.
export const CHECK_SECONDS = 5.6;
const smooth = (n: number) => n <= 0 ? 0 : n >= 1 ? 1 : n*n*(3-2*n);
function travel(t: number, start: number, end: number) {
    const u = (t-start)/(end-start);
    return smooth(u*4) - 2*smooth((u-.32)/.36) + smooth((u-.75)*4);
}

export function controlCheck(t: number, reduced: boolean) {
    const spool = smooth(t/1.1) * (1-smooth((t-4.25)/1.35));
    return {
        x: travel(t, .65, 3.10),
        y: travel(t, 2.85, 5.25),
        brake: smooth((t-3)/.55) * (1-smooth((t-4.1)/.85)),
        spool: spool * (reduced ? .35 : 1),
    };
}
