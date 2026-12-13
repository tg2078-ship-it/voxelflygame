import type { CSSProperties } from 'react';
import type { HUD } from './types';
import { LIGHTNING } from './tuning';
export function FlightGuidance({ hud, ko = true }: { hud: HUD; ko?: boolean }) {
    const next = hud.navigation, screen = next?.screen;
    const choice = hud.choice;
    if (choice && hud.eRemaining <= 0 && choice.safe.screen?.visible && choice.risk.screen?.visible) return <>
        {(['safe', 'risk'] as const).map(kind => {
            const lane = choice[kind], marker = lane.screen!;
            const aligned = Math.hypot(lane.dx / lane.radiusX, lane.dy / lane.radiusY) <= 1;

            return <div key={kind} className={`flight-guidance choice-guidance choice-${kind} ${aligned ? 'aligned' : ''}`} style={{ left: marker.x + '%', top: marker.y + '%' }} aria-hidden="true">
                {kind === 'safe' ? <svg viewBox="0 0 60 40"><path d="M14 2H3v10M46 2h11v10M3 28v10h11M57 28v10H46"/><path className="guidance-centre" d="M23 20h5m4 0h5M30 16v8"/></svg>
                    : <svg viewBox="0 0 40 40"><path d="M20 2 38 20 20 38 2 20Z"/><path className="guidance-centre" d="M15 20h10M20 15v10"/></svg>}
            </div>;
        })}
    </>;
    if (!next || !screen || hud.eRemaining > 0) return null;
    if (!screen.visible) {
        const x = screen.x - 50, y = screen.y - 50;
        const edge = Math.max(Math.abs(x) / 37, Math.abs(y) / 26);
        if (next.distance < 45 || next.distance > 200 || !Number.isFinite(edge) || edge <= 1) return null;
        return <div className="flight-guidance passage-bearing" style={{ left: 50 + x / edge + '%', top: 50 + y / edge + '%',
            '--passage-angle': Math.atan2(y, x) + 'rad' } as CSSProperties} aria-hidden="true">
            <i/><span>{ko ? '다음 통과' : 'Next passage'} <b>{Math.ceil(next.distance)} m</b></span>
        </div>;
    }
    if (hud.ringSight && !hud.ringSight.edge && Math.abs(hud.ringSight.distance-next.distance)<2) return null;
    const aligned = Math.abs(next.dx) < 4 && Math.abs(next.dy) < 3;
    return <div className={'flight-guidance ' + (aligned ? 'aligned' : '')} style={{ left: screen.x + '%', top: screen.y + '%' }} aria-hidden="true">
        <svg viewBox="0 0 60 40"><path d="M14 2H3v10M46 2h11v10M3 28v10h11M57 28v10H46"/><path className="guidance-centre" d="M23 20h5m4 0h5M30 16v8"/></svg>
    </div>;
}
export function imminentCrossing(hud: HUD) {
    const next = hud.navigation;
    // HUD speed is km/h. Look ahead four seconds, with a 210 m minimum at low speed.
    return hud.eRemaining <= 0 && next?.crossing && next.distance < Math.max(210,hud.speed/3.6*4) ? next : undefined;
}
export function CourseCallout({hud, ko}: {hud: HUD; ko: boolean}) {
    const t = (k: string, e: string) => ko ? k : e;
    if (hud.stormStrike) {
        const { seconds, evading } = hud.stormStrike;
        return <div className="course-callout storm-callout" data-evading={evading}>
            <div>{t('낙뢰까지', 'Lightning in')} <b>{seconds.toFixed(1)} s</b></div>
            <small>{evading ? t('그대로 선회 유지', 'Hold your turn')
                : t(`좌우로 초속 ${LIGHTNING.lateralEscapeSpeed}m 이상 이동`, `Move sideways at ${LIGHTNING.lateralEscapeSpeed} m/s or faster`)}</small>
        </div>;
    }
    const next = hud.navigation, ring = hud.ringSight;
    let label = ko ? hud.route : hud.routeEn, metres = next?.distance;
    if (hud.choice) {
        label = t('사각 표식 · 기본 / 마름모 · 정밀', 'Square · main / diamond · precision');
        metres = hud.choice.distance;
    } else if (ring && (!next || ring.distance <= next.distance)) {
        label = ring.speedGate ? t('가속 링', 'Boost ring') : t('링', 'Ring');
        metres = ring.distance;
    } else if (next) {
        const rally = hud.relay && !hud.coach && next.role !== 'orientation';
        label = rally ? (ko ? ['랠리 출발','중간 계측','랠리 결승'] : ['RALLY START','SPLIT','RALLY FINISH'])[hud.relay!.chain]
            : t('다음 경로','NEXT PASSAGE');
    }
    const crossing = imminentCrossing(hud);
    const approach = crossing && [
        crossing.role === 'bridge' || crossing.role === 'under' ? t('교량 아래','Under bridge') : t('아치 안쪽','Through arch'),
        Math.abs(crossing.dy) > 3 ? (crossing.dy > 0 ? '↑ ' : '↓ ') + Math.round(Math.abs(crossing.dy)) + ' m' : t('고도 유지','Hold level'),
    ].join(' · ');
    const message = approach || (hud.time < hud.messageUntil ? (ko ? hud.message : hud.messageEn) : '');
    return <div className="course-callout">
        <div>{label}{metres !== undefined && <b>{Math.ceil(metres)} m</b>}</div>
        {message && <small role="status">{message}</small>}
    </div>;
}
