// Read-only validation for flight logs from editions 8–12.
export const SIGNAL_SECONDS = [4, 8, 12] as const;
export const SIGNAL_POINTS = [240, 600, 1100] as const;
export interface FormationLog {
    contacts: number;
    transmissions: [number, number, number];
    points: number;
}
export function validFormation(value: unknown, manualSeconds: number): value is FormationLog {
    if (!value || typeof value !== 'object') return false;
    const log = value as FormationLog;
    const count = (n: unknown) => typeof n === 'number' && Number.isSafeInteger(n) && n >= 0 && n < 1e9;
    if (!count(log.contacts) || !count(log.points) || !Array.isArray(log.transmissions) ||
        log.transmissions.length !== 3 || !log.transmissions.every(count)) return false;
    const lockSeconds = log.transmissions.reduce((sum, count, i) => sum + count * SIGNAL_SECONDS[i], 0);
    const minimumTime = log.contacts ? 3 + 22 * (log.contacts - 1) + lockSeconds : 0;
    return minimumTime <= manualSeconds + .001 &&
        log.transmissions.reduce((a, b) => a + b, 0) <= log.contacts &&
        log.transmissions.reduce((total, n, i) => total + n * SIGNAL_POINTS[i], 0) === log.points;
}
