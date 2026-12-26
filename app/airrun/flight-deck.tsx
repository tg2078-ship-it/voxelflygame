import { LINK_RANGE } from './precision-link';
import { DispatchCue } from './post-office';
import { timed } from './dispatch-run';
import { FieldReadout, LoadoutSelector, UpgradeReceipt } from './field-panel';
import type { ReactNode, CSSProperties } from 'react';
import { CockpitCoach } from './cockpit-coach';
import { useState } from 'react';
import { Gift, Mail, Pause, Plane, Coins, Wind, CloudRain, ShieldCheck, Zap, Target, Check, Timer, Flag, Flame, ScanLine } from 'lucide-react';
import { FLIGHT } from './tuning';
import { THEMES, distance, fmt, clamp } from './data';
import type { HUD } from './types';
import { ContractHUD } from './mastery-ui';
import { FlightGuidance } from './flight-guidance';
import { JourneyRibbon, RushControl } from './ace-ui';
import { SORTIE_STAGES } from './sortie';

const dialTicks = Array.from({ length: 21 }, (_, i) =>
    <path key={i} d={i % 5 ? 'M0 -23v2' : 'M0 -24v5'} transform={'rotate(' + (i * 12 - 120) + ')'} />);

function AirspeedDial({ percent }: { percent: number }) {
    return <svg className="airspeed-dial" viewBox="-27 -27 54 50" aria-hidden="true">
        <g stroke="#cbd2dc" strokeWidth="1.45">{dialTicks}</g>
        <g fill="none" strokeWidth="3" transform="rotate(150)">
            <circle r="16" stroke="#475468" pathLength="150" strokeDasharray="100 50"/>
            <circle r="16" stroke="currentColor" pathLength="150" strokeDasharray={percent + ' 150'}/>
        </g>
        <path className="needle" d="M-1.75 4 0-22 1.75 4Z" fill="#fff" style={{transform: 'rotate(' + (2.4 * percent - 120) + 'deg)'}}/>
        <circle r="3" fill="currentColor"/>
    </svg>;
}

export function FlightDeck({ bindings,rushKey,hud, ko, hyper, onPause, onRush, onCloseCoach, trackedObjective, detailReadouts }: { bindings?:import('./pilot-controls').Bindings; rushKey?:string; detailReadouts?:ReactNode; trackedObjective?:ReactNode; onCloseCoach?:()=>void; hud: HUD; ko: boolean; hyper: ReactNode; onPause: () => void; onRush?: () => void; }) {
    const [details, setDetails] = useState(false);
    const theme = THEMES.find(theme => theme.id === hud.theme)!;
    const sky=hud.dispatch?.sky;
    const integrity = sky ? (sky.flown%5>sky.cleared ? .5 : 1) : clamp(hud.hp / Math.max(1, hud.maxHp), 0, 1), adventure = hud.adventure;
    const operation = adventure?.operation, flow = adventure?.flow, sortie = hud.sortie;
    const speedPercent = clamp(Math.round(hud.speed / (FLIGHT.burstLimit * 3.6) * 100), 0, 100);
    const thrustMode = hud.braking ? 'braking' : hud.eRemaining > 0 ? 'hyper' : hud.boost > .1 ? 'boosting' : 'cruise';
    const regionClock = hud.regionCruiseTime ?? hud.time;
    const period = hud.regionSeconds ?? 180;
    const leftInRegion = period - Math.floor(regionClock % period);
    const remaining = Math.ceil(sortie?.remaining ?? 0), sortieClock = `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`;
    const t = (a: string, b: string) => ko ? a : b;
    const flowLabel = !flow || flow.tier === 0 ? t('연속 통과', 'Pass chain') : flow.tier >= 3 ? t('3단계', 'Tier 3') : flow.tier === 2 ? t('2단계', 'Tier 2') : t('1단계', 'Tier 1');

    // Simulation timers expire the candidates. A higher priority card can interrupt
    // a lower one; it returns only while the underlying event is still live.
    const events = [
        hud.recentUpgrade && 'upgrade',
        hud.relay && !hud.coach && hud.eRemaining <= 0 && (hud.relay.chain || hud.relay.reveal) && 'rally',
        hud.ringPass && 'ring',
        hud.journey && (hud.journey.arrival || details) && 'journey',
    ].filter(Boolean).slice(0, details ? 2 : 1);
    const marked=!!sky||timed(hud.dispatch?.kind)||hud.dispatch?.kind==='winter';
    const postCue=!!hud.mail||!!hud.skyEvent||marked||hud.dispatch?.kind==='free';
    return <div data-special={hud.dispatch?.kind} className={'flight-deck flightdeck-six safe-cockpit ' + (details ? 'deck-detail ' : 'deck-clean ') + (hud.eRemaining > 0 ? 'hyper-active ' : '') + (sortie ? 'sortie-active ' : '') + (hud.rush?.remaining ? 'rush-active' : '')} style={{ '--sector-color': theme.color, '--engine': hud.boost, '--integrity': integrity } as CSSProperties}>
        {hud.dispatch?.kind!=='free' && <FlightGuidance hud={hud} ko={ko}/>}
        {hud.postSight?.visible && <div className={'post-sight '+(hud.mail?.step==='collect'?'mint':'')}
            style={{left:hud.postSight.x+'%',top:hud.postSight.y+'%'}} aria-hidden="true">
            {hud.dispatch?.kind==='winter'?<Gift size={14}/>:marked?<Flag size={14}/>:<Mail size={14}/>}</div>}
        {hud.ringSight && <div className={'gate-sight '+(hud.ringSight.edge ? 'edge ' : '')+(hud.ringSight.speedGate ? 'speed' : '')}
            style={{left:hud.ringSight.x+'%',top:hud.ringSight.y+'%', '--bearing':hud.ringSight.angle+'deg'} as CSSProperties}>
            <i aria-hidden="true"/>
        </div>}
        <header className="f6-topbar">
            <div className="f6-brand"><button type="button" onClick={onPause} aria-label={t('일시정지', 'Pause')}><Pause size={16}/></button><Plane size={22}/><span className="field-odometer">{distance(hud.distance)}<small>{sky?(sky.orbit?t('유성 지대','Frontier'):t('하늘 왕국','Sky kingdom')):ko?theme.name:theme.en}</small></span>
            </div>
            <div className="f6-actions"><span><Coins size={15}/>{fmt(hud.coins)}</span>{!marked && <div className="f6-hyper">{hyper}<span>{hud.eRemaining > 0 ? t('무적 비행', 'HYPER ACTIVE') : hud.eUsed ? t('하이퍼 사용 완료', 'HYPER EXPENDED') : 'HYPER TRICK'}<small>{hud.eRemaining > 0 ? hud.eRemaining.toFixed(1) + ' SEC' : hud.eUsed ? '01 / 01' : t('한 판 1회', 'ONCE PER FLIGHT')}</small></span></div>}</div>
        </header>
        <div className="hud-tools">
        <button className="deck-detail-toggle" type="button" aria-pressed={details} onClick={() => setDetails(!details)}>{details ? t('간단히', 'LESS') : t('상세 계기판', 'DETAILS')}</button>
        {hud.dispatch?.kind!=='free' && hud.rush && <RushControl hotkey={rushKey} rush={hud.rush} ko={ko} disabled={hud.eRemaining > 0} onActivate={onRush}/>}
        </div>
        <div className="hud-course"><FieldReadout hud={hud} ko={ko}/></div>
        {hud.draft && <LoadoutSelector draft={hud.draft} ko={ko}/>}
        <div className="hud-mission">
            {postCue && <DispatchCue ko={ko} hud={hud}/>}
            {sortie ? <section className={'sortie-flight-progress stage-' + sortie.stage.id + (hud.eRemaining > 0 ? ' clock-held' : '')} aria-label={t('출격 진행', 'Sortie progress')}>
                <header><span>{String(sortie.stage.index + 1).padStart(2, '0')} / 05 · {ko ? sortie.stage.label : sortie.stage.en}</span><b><Timer size={12}/>{sortieClock}</b></header>
                <div className="sortie-stage-meter" role="progressbar" aria-label={t('출격 완주', 'Sortie completion')} aria-valuenow={Math.floor(sortie.elapsed)} aria-valuemin={0} aria-valuemax={sortie.duration}>{SORTIE_STAGES.map(stage => <i key={stage.id} className={sortie.elapsed >= stage.end ? 'cleared' : stage.id === sortie.stage.id ? 'current' : ''} style={{ flex: stage.end - stage.start }}><b style={{ width: `${clamp((sortie.elapsed - stage.start) / (stage.end - stage.start), 0, 1) * 100}%` }}/></i>)}</div>
                <small>{hud.eRemaining > 0 ? t('곡예 비행 중 · 출격 시계 멈춤', 'HYPER ACTIVE · SORTIE CLOCK HELD') : sortie.stage.id === 'extraction' ? t('마지막 구간 · 완주까지 집중하세요', 'FINAL STAGE · BRING IT HOME') : theme.en + ' · ' + t('완주 보너스 +1,200', 'FINISH BONUS +1,200')}</small>
            </section> : marked ? null : <div key={hud.theme+'-'+hud.variant} className={'f6-sector '+(hud.regionEntry?'region-entry':'')}><span>{ko ? theme.name : theme.en}</span><div><i style={{ width: regionClock % period / period * 100 + '%' }}/></div><small>{hud.regionEntry?t('지역 진입','ENTERING REGION'):t('다음 지역', 'NEXT REGION')} · {Math.floor(leftInRegion / 60)}:{String(leftInRegion % 60).padStart(2, '0')}</small></div>}
        {hud.coach && onCloseCoach && <CockpitCoach bindings={bindings} coach={hud.coach} ko={ko} onClose={onCloseCoach}/>}
        {hud.contract && !hud.coach && <ContractHUD contract={hud.contract} ko={ko}/>}
        {!postCue && !hud.coach && !hud.contract && trackedObjective}
        {!postCue && operation && !trackedObjective && !hud.coach && !hud.contract && <section className={'f6-operation ' + operation.status} aria-label={t('현재 비행 작전', 'Current flight operation')}>
            <header><span><Target size={13}/>{t('비행 작전', 'FLIGHT OPERATION')} <i>{operation.id.replace('OP-', '').padStart(2, '0')}</i></span><b><Timer size={11}/>{Math.max(0, Math.ceil(operation.remaining))}s</b></header>
            <h2>{ko ? operation.title : operation.titleEn}</h2><p>{ko ? operation.instruction : operation.instructionEn}</p>
            <div className="f6-operation-progress" role="progressbar" aria-valuemin={0} aria-valuemax={operation.target} aria-valuenow={Math.min(operation.target, operation.progress)} aria-label={ko ? operation.title : operation.titleEn}><i style={{ width: clamp(operation.progress / Math.max(1, operation.target), 0, 1) * 100 + '%' }}/></div>
            <footer><span>{operation.status === 'completed' ? <><Check size={12}/>{t('작전 성공', 'OPERATION COMPLETE')}</> : operation.status === 'expired' ? t('다음 기회를 향해', 'NEXT OPPORTUNITY') : `${fmt(Math.floor(operation.progress))} / ${fmt(operation.target)}${operation.unit === 'm' ? ' m' : ''}`}</span><b>+{fmt(operation.reward)} PTS</b></footer>
        </section>}
        </div>
        <div className="hud-events">
        {events.includes('upgrade') && hud.recentUpgrade && <UpgradeReceipt choice={hud.recentUpgrade} ko={ko}/>}
        {events.includes('rally') && hud.relay && !hud.coach && hud.eRemaining <= 0 && <RallyClock relay={hud.relay} ko={ko}/>}
        {events.includes('ring') && hud.ringPass && <aside className="dispatch-ring-pass" role="status">
            <b>{hud.ringPass.streak ? t('정중앙 통과', 'BULLSEYE') : t('링 통과', 'RING CLEAR')}</b>
            <span>{t('중심 오차', 'OFF CENTRE')} {hud.ringPass.offset.toFixed(1)} m</span>
            {!!hud.ringPass.speedBonus && <strong>{t('가속 통과','BOOST PASS')} +{hud.ringPass.speedBonus} PTS</strong>}
            {hud.ringPass.streak > 0 && <strong>{hud.ringPass.award ? '+' + hud.ringPass.award + ' PTS' : t('3연속 보너스', 'TRIPLE BONUS') + ' · ' + (hud.ringPass.streak % 3) + '/3'}</strong>}
        </aside>}
        {events.includes('journey') && hud.journey && <JourneyRibbon journey={hud.journey} ko={ko}/>}
        </div>
        <div className="hud-records">
        {details && detailReadouts}
        <section className="f6-distance" aria-label={t('비행 기록', 'Flight record')}><span>{sortie ? t('완주를 향한 비행', 'FLY IT HOME') : t('비행 거리', 'Distance')}</span><strong>{distance(hud.distance)}</strong><div><b>{fmt(hud.score)}</b><small>PTS</small>{adventure && adventure.completed > 0 && <em><Check size={11}/>{adventure.completed} {t('작전 성공', 'OPS COMPLETE')}</em>}</div>{hud.recordLine !== undefined && hud.recordLine > hud.distance && hud.recordLine - hud.distance < Math.max(320, hud.speed / 3.6 * 10) &&
                <small className="record-distance">{t('개인 기록까지', 'RECORD AHEAD')} {Math.ceil(hud.recordLine - hud.distance)} m</small>}{hud.ghost && <small className={'mastery-ghost '+(hud.ghost.delta<0?'behind':'ahead')}>{t('내 최고 비행','PERSONAL GHOST')} · {hud.ghost.delta>=0?'+':'−'}{Math.round(Math.abs(hud.ghost.delta))}m {hud.ghost.delta>=0?t('앞섬','AHEAD'):t('뒤처짐','BEHIND')}</small>}</section>
        {!details && !timed(hud.dispatch?.kind) && hud.dispatch?.kind!=='free' &&
            <div className="instant-score">
                <div><span>PTS</span><b>{fmt(hud.score)}</b></div>
                {flow && flow.chain > 1 && !hud.eRemaining &&
                    <div className="instant-chain" key={flow.tier}><span>{flow.chain} {t('연속','CHAIN')}</span>
                        <b>×{flow.multiplier.toFixed(2).replace(/0$/, '')}</b>
                        <i style={{transform:'scaleX('+clamp(flow.remaining/8,0,1)+')'}}/>
                    </div>}
            </div>}
        {hud.precisionLink && !hud.eRemaining && <div className={'link-cue' + (hud.precisionLink.points ? ' won' : '')}
            key={hud.precisionLink.sequence + '-' + hud.precisionLink.points}>
            <Target aria-hidden="true" size={15}/>
            <span>{hud.precisionLink.points ? t('정밀 연계', 'LINK') : t('근접 / 좁은 통로', 'SKIM / GAP')}</span>
            <strong>{hud.precisionLink.points ? '+' + hud.precisionLink.points : Math.ceil(hud.precisionLink.remaining) + 'm'}</strong>
            <i style={{transform:'scaleX(' + (hud.precisionLink.points ? 1 : hud.precisionLink.remaining/LINK_RANGE) + ')'}}/>
        </div>}
        {flow && !hud.eRemaining && details && hud.dispatch?.kind!=='free' &&
            <section className={'f6-flow tier-' + flow.tier + (!flow.chain ? ' flow-idle' : '')}>
                <header><Flame size={15}/><span>{flowLabel}</span></header>
                <div><b>{flow.chain}<small>{t('연속','CHAIN')}</small></b><strong>×{flow.multiplier.toFixed(2).replace(/0$/, '')}</strong></div>
                <div className="f6-flow-track"><i style={{width: clamp(flow.remaining / 8,0,1)*100+'%'}}/></div>
                <p>{t('링·협문·근접을 섞으면 배율이 빨리 올라갑니다.', 'Mix rings, narrow gaps and close calls to build your multiplier.')}</p>
            </section>}
        </div>
        <div className="hud-instruments">
        <section className={'f6-instruments ' + thrustMode}>{hud.attitude && <div className="bank-instrument"><div className="bank-dial" aria-hidden="true"><i style={{transform:`rotate(${-hud.attitude.bank}rad) translateY(${clamp(hud.attitude.pitch*16,-8,8)}px)`}}/><b/></div><div><span>{t('승강률','VERTICAL SPEED')}</span><strong>{hud.attitude.climb>0?'+':''}{hud.attitude.climb.toFixed(1)}<small>M/S</small></strong></div></div>}<AirspeedDial percent={speedPercent}/><div className="speed-window">
            <span key={thrustMode}>{thrustMode === 'braking' ? t('감속', 'BRAKE') : thrustMode === 'hyper' ? 'HYPER' : thrustMode === 'boosting' ? t('부스트', 'BOOST') : 'AIRSPEED'}</span>
            <strong>{Math.round(hud.speed)}<small>KM/H</small></strong>
            <i className="speed-tape" aria-hidden="true"><b style={{transform: 'scaleX(' + speedPercent / 100 + ')'}}/></i>
        </div><i/><div><span>{sky?t('중계소','RELAYS'):t('지면 고도', 'TERRAIN ALT')}</span><strong>{sky?hud.dispatch?.stage:Math.max(0, Math.round(hud.altitude))}<small>{sky?'/ 4':'M AGL'}</small></strong></div><i/><div className="f6-throttle"><span>{hud.boost > .1 && !hud.braking ? <><Zap size={10}/>HYPER BOOST</> : hud.braking ? t('감속', 'BRAKE') : t('순항', 'CRUISE')}</span><strong>{speedPercent}<small>% MAX</small></strong><div><b style={{ width: speedPercent + '%' }}/></div></div></section>
        {hud.handling && (hud.handling.warning || hud.handling.rescue || hud.handling.corner || !!hud.handling.protectedFor) && <div className={'maneuver-strip '+(hud.handling.warning?'warning':'')} aria-label={t('기동 상태','Manoeuvres')}>
            {hud.handling.corner && !(hud.handling.rescue || hud.handling.warning || hud.handling.protectedFor) && <strong className="apex-indicator">{hud.handling.corner === 'ready' ? (t('감속 해제 → 재가속', 'RELEASE BRAKE')) : t('코너 탈출 가속', 'CORNER EXIT BOOST')}</strong>}
            {hud.handling.protectedFor ? <strong className="impact-recovery">
                {hud.handling.rescue ? t('비상 복구','RECOVERY') : t('보호막 소진','SHIELD HIT')} · {t('무적','SAFE')} {(Math.ceil(hud.handling.protectedFor * 10) / 10).toFixed(1)}s
            </strong> : (hud.handling.rescue || hud.handling.warning) && <strong>{hud.handling.rescue?t('비상 복구 · 회피','RECOVERY · PULL CLEAR'):t('충돌 접근 · 회피','TERRAIN · PULL CLEAR')}</strong>}
        </div>}
        <section className={'f6-airframe ' + (integrity < .3 ? 'critical' : '')}><header><ShieldCheck size={14}/><span>{sky?t('남은 기회','CHANCES'):t('기체 상태', 'AIRFRAME')}</span><b>{sky?integrity*2:Math.ceil(integrity * 100)}<small>{sky?'/ 2':'%'}</small></b></header>{hud.effects.some(e => e.kind === 'shield') && <b className="shield-ready">{t('실드', 'Shield')}</b>}<div className="f6-hp">{Array.from({ length: 20 }, (_, i) => <i key={i} className={i / 20 < integrity ? 'full' : ''}/>)}</div><p>{hud.weather.rain > .1 ? <CloudRain size={11}/> : <Wind size={11}/>}<span>{t('바람', 'WIND')} {Math.round(hud.weather.wind * 100)}%</span>{hud.collection && <span><ScanLine size={11}/>{hud.collection.found}/{hud.collection.total}</span>}</p>{hud.module && <div className={'onboard-module '+(hud.module.active?'fired':'')}><Zap size={12}/><b>{ko?hud.module.name:hud.module.en}</b><small>{hud.module.active?t('발동','ACTIVE'):hud.module.id==='repair'?(hud.module.progress?'1/2':'0/2'):t('대기','ARMED')}</small></div>}</section>
        </div>
    </div>;
}

function RallyClock({ relay, ko }: { relay: NonNullable<HUD['relay']>; ko: boolean }) {
    const {chain, split, reveal} = relay;
    const delta = split ? split.elapsedMs - split.targetMs : 0;
    const labels = ko ? ['출발선', '중간 게이트', '결승선'] : ['START', 'SPLIT', 'FINISH'];
    return <section className={'sector-relay rally-clock ' + (reveal ? 'won' : '')} aria-label={ko ? '에어 랠리 계측' : 'Air rally timing'}>
        <Flag size={16} aria-hidden="true"/>
        <div className="rally-readout"><span>{ko ? '에어 랠리' : 'AIR RALLY'} <b>{reveal ? (ko ? '완주' : 'CLEAR') : labels[chain]}</b></span>
            <div className="rally-line">{[0,1,2].map(i => <i key={i} className={reveal || i < chain ? 'lit' : ''}/>)}</div>
        </div>
        <div className="rally-split">{split ? <><b>{(split.elapsedMs / 1000).toFixed(1)} s</b><small data-ahead={delta <= 0}>{delta > 0 ? '+' : '−'}{(Math.abs(delta) / 1000).toFixed(2)} s</small></> : <b>{chain}/3</b>}</div>
        {reveal && <strong>+{relay.lastAward}</strong>}
    </section>;
}
