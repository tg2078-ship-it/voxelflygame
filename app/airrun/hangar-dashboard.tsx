'use client';
import { ECONOMY } from './tuning';
import { useEffect, useState } from 'react';
import { ArrowRight, ArrowUpRight, Check, ChevronLeft, ChevronRight, Coins, Compass, Gauge, Lock, Move, Plane, RotateCcw, Shield, Sparkles, Target, Trophy, Wrench, Zap, Keyboard, Timer, Flag } from 'lucide-react';
import Image from './model-image';
import { assetUrl } from './asset-url';
import { useAirrun } from './state';
import { systemSpec } from './airframe-systems';
import { DIFFICULTIES } from './encounter-director';
import { AIRCRAFT, AIRFRAME_REVISION, cruiseSpeed, clamp, distance, fmt, stats, upgradeCost } from './data';
import { CAREER, CHAPTERS, QUESTS } from './progression';
import { dailyBest, dailyRoute } from './daily-route';
import { PilotBriefing } from './interface';
import { JourneyBriefing } from './ace-ui';
import { ContractSelector } from './mastery-ui';
import { SORTIE_STAGES, SORTIE_DURATION, SORTIE_COMPLETION_BONUS } from './sortie';
import type { Panel } from './types';

type State = ReturnType<typeof useAirrun.getState>;
type View = 'front' | 'side' | 'rear' | 'top' | 'reset';
function AircraftPhoto({ id, name }: { id: string; name: string }) {
    const image = useAirrun(s => s.previewImages['aircraft:' + id]);
    return <Image className="aircraft-photo" unoptimized width={480} height={270} src={image ?? assetUrl('/dispatch/fleet/' + id + '.jpg') + (id === 'skyhawk' ? '' : '?v=' + AIRFRAME_REVISION)} alt={name}/>;
}
export function HangarDashboard({ state, ko, launching, onLaunch, onPanel, onView, onZoom }: {
    state: State; ko: boolean; launching: boolean; onLaunch: () => void;
    onPanel: (panel: Panel) => void; onView: (view: View) => void; onZoom: (amount: number) => void;
}) {
    const t = (a: string, b: string) => ko ? a : b;
    const [fleetFilter, setFleetFilter] = useState('all'), [daily, setDaily] = useState(() => dailyRoute()), [consoleTab, setConsoleTab] = useState<'flight' | 'airframe'>('flight'), [briefingOpen, setBriefingOpen] = useState(false);
    useEffect(() => { const timer = setInterval(() => setDaily(dailyRoute()), 30000); return () => clearInterval(timer); }, []);
    const plane = AIRCRAFT.find(item => item.id === state.save.selected)!;
    const level = state.save.levels[plane.id] ?? 1, owned = state.save.owned.includes(plane.id);
    const [fleetOpen, setFleetOpen] = useState(false);
    const cap = ECONOMY.levelCap[plane.grade];
    const current = stats(plane, level), next = stats(plane, Math.min(cap, level + 1));
    const mission = CAREER[state.save.career], chapter = Math.min(CHAPTERS.length - 1, Math.floor(state.save.career / 5));
    const ready = state.save.quests.filter(quest => quest.progress >= (QUESTS.find(item => item.id === quest.id)?.target ?? Infinity)).length;
    const careerProgress = mission ? clamp(state.save.careerProgress / mission.target, 0, 1) : 1;
    const mode = state.flightMode, record = dailyBest(state.save, daily.key);
    const flightDifficulty = mode === 'daily' ? 'standard' : state.save.settings.difficulty ?? 'standard';
    const gradeModule=systemSpec(plane), profile=DIFFICULTIES[flightDifficulty];
    const departureSpeed = (factor: number) => Math.round(cruiseSpeed(0, factor * profile.speedMultiplier) * 3.6);
    const stock = stats(AIRCRAFT[0], 1);
    const speedDifference = departureSpeed(current.speed) - departureSpeed(stock.speed);
    const hullDifference = current.hp - stock.hp;
    const startLesson=()=>{state.setFlightMode('endless');state.settings({flightCoach:'on'});onLaunch();};
    const sortieRecord = state.save.bests[`sortie:${state.save.settings.difficulty ?? 'standard'}:normal`];
    const filtered = AIRCRAFT.filter(item => fleetFilter === 'all' || (fleetFilter === 'owned' ? state.save.owned.includes(item.id) : item.grade === fleetFilter));
    const selectedIndex = AIRCRAFT.indexOf(plane);
    const selectPlane = (id: string) => { setFleetOpen(false); state.select(id); if (!state.save.owned.includes(id)) setConsoleTab('airframe'); };
    const filterIndex = filtered.indexOf(plane);
    const singlePreview = filtered.length === 1 && filterIndex === 0;
    const changePlane = (direction: number) => {
        if (!filtered.length || singlePreview) return;
        const nextIndex = filterIndex < 0 ? (direction > 0 ? 0 : filtered.length - 1)
            : (filterIndex + direction + filtered.length) % filtered.length;
        selectPlane(filtered[nextIndex].id);
    };
    const maintenanceCost = owned ? level < cap ? upgradeCost(plane, level) : 0 : plane.price;
    const shortfall = Math.max(0, maintenanceCost - state.save.coins);
    const values = [
        { label: t('출발 순항 속도', 'DEPARTURE CRUISE'), value: departureSpeed(current.speed), delta: departureSpeed(next.speed)-departureSpeed(current.speed), max: 350, icon: Gauge, unit: 'km/h' },
        { label: t('가속 반응', 'ENGINE RESPONSE'), value: current.accel, delta: next.accel - current.accel, max: 2.8, icon: Zap, unit: '×' },
        { label: t('조종성', 'HANDLING'), value: current.handling, delta: next.handling - current.handling, max: 2.8, icon: Compass, unit: '×' },
        { label: t('부스트 응답', 'BOOST RESPONSE'), value: current.boostResponse, delta: next.boostResponse-current.boostResponse, max: 1.6, icon: Timer, unit: '×' },
        { label: t('내구도', 'AIRFRAME'), value: current.hp, delta: next.hp - current.hp, max: 320, icon: Shield, unit: 'HP' },
    ];
    return <><div className={'ops-dashboard classic-hangar' + (fleetOpen ? ' compact-fleet-open' : '')}>
        <div className="ops-showcase"><div className="ops-showcase-heading"><div><span className="ops-kicker"><i/> AIRCRAFT COLLECTION / {String(selectedIndex + 1).padStart(2, '0')}</span><h1>{plane.name}</h1><p>{ko ? plane.kind : plane.kindEn}<span> / </span>{ko ? plane.role : plane.roleEn}</p></div><span className={'ops-grade grade-' + plane.grade}>{plane.grade}<small>{t('등급', 'CLASS')}</small></span></div>
        <div className="ops-model-stage hangar-stage" data-hangar-stage aria-label={t('실제 기체 모델. 드래그해 회전하고 휠 또는 두 손가락으로 확대합니다.', 'Actual aircraft model. Drag to orbit, scroll or pinch to zoom.')}>
            <div className="ops-bay-label"><span>BAY 01</span><small><i className={state.modelError ? 'error' : state.modelBusy ? 'pending' : ''}/>{state.modelBusy ? t('기체 준비 중', 'PREPARING AIRFRAME') : state.modelError ? t('기체 점검 필요', 'INSPECTION REQUIRED') : owned ? t('비행 준비 완료', 'CLEARED FOR DEPARTURE') : t('기체 해금 가능', 'AVAILABLE TO UNLOCK')}</small></div>
            <div className="ops-model-actions"><button aria-label={t('이전 기체', 'Previous aircraft')} disabled={singlePreview} onClick={() => changePlane(-1)}><ChevronLeft size={22}/></button><button aria-label={t('다음 기체', 'Next aircraft')} disabled={singlePreview} onClick={() => changePlane(1)}><ChevronRight size={22}/></button></div>
            <div className="ops-stage-footer"><span><Move size={14}/>{t('드래그해 둘러보기', 'DRAG TO EXPLORE')}</span><div className="inspection-controls">{(['front', 'side', 'rear', 'top'] as const).map((view, i) => <button key={view} onClick={() => onView(view)}>{t(['정면', '측면', '후면', '윗면'][i], view.toUpperCase())}</button>)}<button aria-label={t('기체 확대', 'Zoom in')} onClick={() => onZoom(-.08)}>＋</button><button aria-label={t('기체 축소', 'Zoom out')} onClick={() => onZoom(.08)}>−</button><button aria-label={t('시점 초기화', 'Reset aircraft view')} onClick={() => onView('reset')}><RotateCcw size={14}/></button></div></div>
        </div>
        </div><div className="ops-right-stack"><div className="ops-console-tabs" aria-label={t('운항 콘솔', 'Operations console')}><button className={consoleTab === 'flight' ? 'selected' : ''} aria-pressed={consoleTab === 'flight'} onClick={() => setConsoleTab('flight')}><Compass size={15}/>{t('출격 계획', 'FLIGHT PLAN')}</button><button className={consoleTab === 'airframe' ? 'selected' : ''} aria-pressed={consoleTab === 'airframe'} onClick={() => setConsoleTab('airframe')}><Wrench size={15}/>{t('기체 정비', 'AIRFRAME')}<small>LV. {level}</small></button></div><aside hidden={consoleTab !== 'airframe'} className="ops-flight-console">
            <section className="ops-airframe-card aircraft-spec"><div className="ops-console-heading"><span className="ops-kicker">AIRFRAME PERFORMANCE</span><span>{owned ? 'LV. ' + level : t('미해금', 'LOCKED')}<small> / {cap}</small></span></div>
                <div className="service-sheet"><div className="service-columns"><span>{t('기체 성능', 'Performance')}</span><span>{t('현재', 'Current')}</span>
                    {owned && level < cap && <span>{t('다음 강화', 'Upgrade')} · Lv.{level + 1}</span>}</div>
                    <dl className="service-stats">{values.map(item => {
                        const digits = item.unit === '×' ? 2 : 0;
                        const compare = owned && level < cap;
                        const percent = (value: number) => clamp(value / item.max * 100, 0, 100) + '%';
                        return <div className="service-row" key={item.label}>
                            <dt><item.icon size={15} aria-hidden="true"/>{item.label}</dt>
                            <dd className="service-value">{item.value.toFixed(digits)}<small>{item.unit}</small></dd>
                            {compare && <dd className="service-projection">{(item.value + item.delta).toFixed(digits)}<small>{item.unit}</small></dd>}
                            <dd className="service-track" aria-hidden="true"><i style={{width:percent(compare ? item.value + item.delta : item.value)}}/><b style={{width:percent(item.value)}}/></dd>
                        </div>;
                    })}</dl></div>
                {gradeModule && <div className="hangar-module"><Zap size={18}/><div><b>{plane.grade} · {ko?gradeModule.name:gradeModule.en}</b><small>{ko?gradeModule.ko:gradeModule.description}</small></div></div>}
                {!owned && <div className="purchase-compare"><Gauge size={15}/><span>{t('기본 Skyhawk와 비교','Compared with stock Skyhawk')}<b>{speedDifference>=0?'+':''}{speedDifference} km/h · {hullDifference>=0?'+':''}{hullDifference} HP</b></span></div>}
                <p className="ops-performance-explainer">{t('가속·조종성이 높을수록 속도·방향 변화에 빠르게 반응합니다. 큰 날개는 더 넓은 통과 공간이 필요합니다.', 'Higher response and handling react faster to speed and direction changes. Wider wings need more room through a passage.')}</p><div className="ops-airframe-footnote"><span>{t('날개폭', 'SPAN')} <b>{plane.span.toFixed(1)} M</b></span><span>{t('길이', 'LENGTH')} <b>{plane.length.toFixed(1)} M</b></span></div>
                {owned ? <button className="ops-maintenance" disabled={level >= cap || state.save.coins < upgradeCost(plane, level)} onClick={() => state.upgrade()}><Wrench size={17}/><span>{level >= cap ? t('최고 레벨 달성', 'FULLY UPGRADED') : t('기체 업그레이드', 'UPGRADE AIRFRAME')}</span>{level < cap && <b><Coins size={14}/>{fmt(upgradeCost(plane, level))}</b>}</button> : <button className="ops-maintenance purchase" disabled={state.save.coins < plane.price} onClick={() => state.purchase()}><Lock size={16}/><span>{t('이 기체 해금하기', 'UNLOCK AIRCRAFT')}</span><b><Coins size={14}/>{fmt(plane.price)}</b></button>}
                {maintenanceCost > 0 && <div className={'ops-cost-summary ' + (shortfall > 0 ? 'shortfall' : '')} aria-live="polite"><span>{t('보유 코인', 'YOUR COINS')}<b>{fmt(state.save.coins)}</b></span><span>{shortfall > 0 ? t('추가로 필요해요', 'STILL NEEDED') : t(owned ? '강화 후 잔액' : '해금 후 잔액', owned ? 'BALANCE AFTER UPGRADE' : 'BALANCE AFTER UNLOCK')}<b>{fmt(shortfall > 0 ? shortfall : state.save.coins - maintenanceCost)}</b></span></div>}
            </section>
            <button className="ops-next-goal" onClick={() => onPanel('challenges')}><div className="ops-goal-ring"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="20"/><circle cx="24" cy="24" r="20" strokeDasharray={126} strokeDashoffset={126 * (1 - careerProgress)}/></svg><Target size={19}/></div><div><span>{t('다음 조종사 목표', 'YOUR NEXT MILESTONE')}</span><strong>{mission ? ko ? mission.label : mission.en : t('진로 미션 완주', 'CAREER COMPLETE')}</strong><small>{CHAPTERS[chapter][ko ? 0 : 1]}{mission && ' · ' + fmt(Math.min(state.save.careerProgress, mission.target)) + ' / ' + fmt(mission.target)}</small></div><ArrowUpRight size={18}/></button>
        </aside>

        <section hidden={consoleTab !== 'flight'} className="ops-departure-board" aria-label={t('비행 모드와 출격 브리핑', 'Flight mode and departure briefing')}>
            <div className="ops-departure-title"><span className="ops-kicker">FLIGHT OPERATIONS</span><h2>{t('출격 설정', 'Flight plan')}</h2></div>
            <div className="ops-sortie-objective"><div><Target size={17}/><span>{t('첫 작전', 'OPENING OPERATION')}<b>{t('안내 경로 두 개를 통과하세요.', 'Cross two marked passages.')}</b></span></div><button type="button" onClick={() => setBriefingOpen(true)}><Keyboard size={16}/>{t('비행 안내', 'BRIEFING')}</button></div>
            <div className="ops-mode-selector" aria-label={t('비행 모드 선택', 'Select flight mode')}><button className={mode === 'endless' ? 'selected endless' : 'endless'} aria-pressed={mode === 'endless'} onClick={() => state.setFlightMode('endless')}><Compass size={20}/><span><b>{t('무한 비행 · 메인', 'ENDLESS · MAIN')}</b><small>{t('13개 테마 · 지역마다 약 3분', '13 THEMES · ABOUT 3 MIN PER REGION')}</small></span>{mode === 'endless' && <Check size={16}/>}</button><details className="ops-other-modes" open={mode !== 'endless'}><summary>{t('다른 비행 모드', 'OTHER FLIGHTS')}</summary><button className={mode === 'sortie' ? 'selected sortie' : 'sortie'} aria-pressed={mode === 'sortie'} onClick={() => state.setFlightMode('sortie')}><Timer size={21}/><span><b>{t('3분 출격', 'THREE-MINUTE SORTIE')}<em>03:00</em></b><small>{t('다섯 단계의 항로 · 완주에 도전', 'FIVE STAGES · REACH THE FINISH')}</small></span>{mode === 'sortie' && <Check size={16}/>}</button><button className={mode === 'daily' ? 'selected daily' : 'daily'} aria-pressed={mode === 'daily'} onClick={() => state.setFlightMode('daily')}><FlagIcon/><span><b>{t('오늘의 항로', 'DAILY ROUTE')}</b><small>{t('매일 새 항로 · 나의 최고 기록', 'ONE DAILY ROUTE · YOUR PERSONAL BEST')}</small></span>{mode === 'daily' && <Check size={16}/>}</button></details></div>
            {mode === 'sortie' && <div className="sortie-briefing" aria-label={t('3분 출격 계획', 'Three-minute sortie plan')}>
                <JourneyBriefing ko={ko}/><ContractSelector selected={state.contractId ?? 'precision'} onSelect={state.setContractId} ko={ko}/><div className="sortie-briefing-head"><Flag size={16}/><span>{t('끝까지 날아, 출격을 완수하세요.', 'Fly the full route. Bring it home.')}<small>{t('완주 보너스', 'COMPLETION BONUS')} <b>+{fmt(SORTIE_COMPLETION_BONUS)} PTS</b></small></span></div>
                <ol className="sortie-stage-plan">{SORTIE_STAGES.map(stage => <li key={stage.id}><i/><span>{ko ? stage.label : stage.en}</span></li>)}</ol>
                <p>{t(`수동 비행 ${SORTIE_DURATION}초를 채우면 자동 정산합니다. E 연출·일시정지 중에는 출격 시간이 멈춥니다.`, `${SORTIE_DURATION} seconds of manual flight, then automatic settlement. Hyper Trick and pause stop the sortie clock.`)}</p>
            </div>}
            <div className="ops-difficulty"><div><span>{t('비행 난이도', 'FLIGHT DIFFICULTY')}</span><small>{mode === 'daily' ? t('오늘의 항로는 보통 고정', 'DAILY ROUTE IS FIXED TO STANDARD') : flightDifficulty==='standard'||flightDifficulty==='expert' ? t('통로 3연속 +450점 · 모두 정중앙이면 +750점', '3 passages +450 · 3 bullseyes +750') : t('출격 후에는 변경되지 않습니다.', 'LOCKED WHEN YOU TAKE OFF')}</small></div><div className="ops-difficulty-selector" aria-label={t('비행 난이도 선택', 'Select flight difficulty')}>{([['relaxed', '여유', 'RELAXED'], ['rookie','초보자','ROOKIE'], ['standard', '보통', 'NORMAL'], ['expert', '숙련', 'EXPERT']] as const).map(([id, a, b]) => <button key={id} aria-pressed={flightDifficulty === id} disabled={mode === 'daily'} className={flightDifficulty === id ? 'selected' : ''} onClick={() => state.settings({ difficulty: id })}>{t(a, b)}<small>{t(id === 'relaxed' ? '여유로운 항로' : id === 'expert' ? '고속 정밀 항로' : id === 'rookie' ? '기존 표준 속도' : '고속 · 항로 릴레이', id === 'relaxed' ? 'ROOM TO EXPLORE' : id === 'expert' ? 'FAST & PRECISE' : id === 'rookie' ? 'ORIGINAL CRUISE' : 'FAST ROUTE RELAYS')}</small></button>)}</div></div>
            <div className="ops-route-briefing"><div className="ops-route-map" aria-hidden="true"><svg viewBox="0 0 160 50"><path className="route-grid" d="M0 12h160M0 25h160M0 38h160M25 0v50M55 0v50M85 0v50M115 0v50M145 0v50"/><path className="route-path" d={mode === 'daily' ? 'M8 35 33 35 53 16 77 16 96 33 120 33 149 10' : 'M8 36 32 36 56 15 80 15 101 32 125 32 149 10'}/><circle cx="8" cy="36" r="3"/><circle cx="149" cy="10" r="3"/></svg></div><div><b>{mode === 'daily' ? daily.code : mode === 'sortie' ? t('매번 새롭게 생성되는 완주 항로', 'A FRESH PROCEDURAL SORTIE') : t('13개 테마를 잇는 무한 항로', 'AN ENDLESS JOURNEY · 13 THEMES')}</b><p>{mode === 'daily' ? t('같은 날에는 같은 생성 시드로 비행합니다. 기록은 이 기기에 저장됩니다.', 'The same generation seed all day. Records stay on this device.') : mode === 'sortie' ? t('작전과 정밀 통과로 점수를 쌓고, 마지막 구간까지 살아남으세요. 기록은 난이도별로 저장됩니다.', 'Build your score through operations and precision, then survive the last stage. Records are saved per difficulty.') : t('해안·마을·도시에서 시작해 설원·사막·숲·농장·한국·강·랜드마크·오로라·화산·폭포로 이어집니다.', 'Coast, village and city lead to ice, desert, forest, farm, Korea, river, landmarks, aurora, volcano and waterfalls.')}</p></div>{mode === 'endless' && <p className="ops-formation-tip">{t('선도기가 나타나면 두 비행운 사이로 들어가세요. R 또는 송신 버튼으로 편대 보상을 확보합니다.', 'When the courier arrives, fly between its trails. Press R or tap Send to secure formation points.')}</p>}<div className="ops-briefing-record"><Trophy size={15}/><span>{mode === 'daily' ? t('오늘 최고 · 일반', 'DAILY BEST · NORMAL') : mode === 'sortie' ? t('출격 최고 · 일반', 'SORTIE BEST · NORMAL') : t('개인 최고', 'PERSONAL BEST')}<b>{mode === 'sortie' ? `${fmt(sortieRecord?.score ?? 0)} PTS` : distance(mode === 'daily' ? record?.distance ?? 0 : state.save.bests.all?.distance ?? 0)}</b></span></div></div>
            <div className="classic-secondary"><button className="lesson-launch" disabled={!owned || launching || state.modelBusy} onClick={startLesson}><Compass size={15}/>{t('비행 튜토리얼','Flight tutorial')}</button>{!state.save.settings.reducedMotion && <button onClick={state.openHangar}><RotateCcw size={15}/>{t('격납고 입장 다시 보기','Replay hangar entry')}</button>}</div>
            <button className="ops-inline-milestone" onClick={() => onPanel('challenges')}><Target size={14}/><span>{mission ? ko ? mission.label : mission.en : t('진로 미션 완주', 'CAREER COMPLETE')}</span><ArrowUpRight size={14}/></button>
            {mode === 'daily' && <div className="ops-daily-detail"><span>{daily.key}</span><span>{state.save.dailyRecords?.[daily.key]?.attempts ?? 0} {t('회 출격', 'ATTEMPTS')}</span><span>{t('뉴욕 자정 갱신', 'RESETS AT NEW YORK MIDNIGHT')}</span></div>}
        </section>
        </div><section id="hangar-fleet" className="ops-fleet-dock"><div className="ops-fleet-heading"><div><span className="ops-kicker">YOUR FLEET</span><h2>{t('기체 선택', 'Aircraft selection')}</h2></div><div className="ops-fleet-filters" aria-label={t('기체 필터', 'Filter aircraft')}>{[['all', t('전체', 'ALL')], ['owned', t('보유', 'OWNED')], ['C', 'C'], ['B', 'B'], ['A', 'A'], ['S', 'S']].map(([id, label]) => <button key={id} aria-pressed={fleetFilter === id} className={fleetFilter === id ? 'selected' : ''} onClick={() => setFleetFilter(id)}>{label}</button>)}</div><span className="ops-fleet-count">{state.save.owned.length}<small> / {AIRCRAFT.length} {t('보유', 'OWNED')}</small></span></div>
            <div className="aircraft-selector">{filtered.map(item => <button key={item.id} data-aircraft-id={item.id} className={item.id === plane.id ? 'selected' : ''} aria-pressed={item.id === plane.id} onClick={() => selectPlane(item.id)}><AircraftPhoto id={item.id} name={item.name}/><div className="fleet-card-copy"><span><i className={'grade-text grade-' + item.grade}>{item.grade}</i>{ko ? item.kind : item.kindEn}</span><b>{item.name.replace('Cessna ', '').replace('Fighting Falcon', 'Falcon').replace('Model ', '')}</b><small>{state.save.owned.includes(item.id) ? <><Check size={11}/>Lv. {state.save.levels[item.id] ?? 1}</> : <><Lock size={10}/>{fmt(item.price)}</>}</small></div></button>)}</div>
        </section>
        <footer className="ops-launch-dock"><button className="compact-fleet-button" aria-controls="hangar-fleet" aria-expanded={fleetOpen} onClick={() => setFleetOpen(!fleetOpen)}><Plane size={16}/>{fleetOpen ? t('목록 닫기', 'Close fleet') : t('기체 목록', 'Aircraft')}</button><button className="ops-challenge-shortcut" onClick={() => onPanel('challenges')}><Target size={21}/><span><b>{t('도전 센터', 'FLIGHT CHALLENGES')}</b><small>{ready ? t(ready + '개 보상이 기다립니다.', ready + ' REWARDS READY TO CLAIM') : t('새 목표를 고르고, 더 멀리.', 'NEW GOALS. BIGGER HORIZONS.')}</small></span>{ready > 0 && <i>{ready}</i>}<ArrowRight size={17}/></button><div className="ops-departure-status"><i/><span>{owned ? t('출격 승인', 'CLEARED FOR TAKEOFF') : t('기체 해금이 필요합니다.', 'UNLOCK THIS AIRCRAFT TO FLY')}<small>{mode === 'daily' ? daily.code : mode === 'sortie' ? '03:00 / SORTIE' : 'ENDLESS EXPLORATION'} / {plane.name}</small></span></div><button className="primary launch ops-launch" disabled={!owned || launching || state.modelBusy || state.phase === 'opening'} onClick={onLaunch}><span className="ops-launch-number">{launching || state.modelBusy ? <span className="ops-small-spinner"/> : <Plane size={24}/>}</span><span>{launching ? t('출격 준비 중', 'PREPARING DEPARTURE') : state.modelBusy ? t('기체 준비 중', 'PREPARING AIRCRAFT') : mode === 'daily' ? t('오늘의 항로 출격', 'FLY THE DAILY ROUTE') : mode === 'sortie' ? t('3분 출격 시작', 'START YOUR SORTIE') : t('무한 비행 출격', 'TAKE FLIGHT')}</span><ArrowUpRight size={26}/></button></footer>
    </div>{briefingOpen && <PilotBriefing ko={ko} control={state.save.settings.control} launchDisabled={!owned || launching || state.modelBusy || state.phase === 'opening'} onClose={() => setBriefingOpen(false)} onControls={() => { setBriefingOpen(false); onPanel('controls'); }} onLaunch={() => { setBriefingOpen(false); onLaunch(); }}/>}</>;
}
function FlagIcon() { return <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M5 21V4m0 0c4-4 8 4 14 0v10c-6 4-10-4-14 0"/></svg>; }

export function ProgressionOverview({ state, ko, onSelect }: { state: State; ko: boolean; onSelect: (tab: string) => void }) {
    const mission = CAREER[state.save.career], chapter = Math.min(3, Math.floor(state.save.career / 5));
    const ready = state.save.quests.filter(quest => quest.progress >= (QUESTS.find(item => item.id === quest.id)?.target ?? Infinity)).length;
    const discovered = new Set(Object.keys(state.save.discoveries).map(key => key.split(':')[0])).size;
    return <div className="ops-progression-overview"><div className="ops-progression-intro"><span className="ops-kicker">YOUR PILOT JOURNEY</span><h2>{ko ? '비행마다, 더 나은 조종사로.' : 'Every flight takes you further.'}</h2><p>{ko ? '회피를 연결하고, 새로운 풍경을 발견하고, 당신만의 기체를 완성하세요.' : 'Link bold lines, find new worlds, and build an aircraft that feels like yours.'}</p></div><div className="ops-progress-cards"><button onClick={() => onSelect('career')}><span><FlagIcon/>{ko ? '진로 미션' : 'CAREER JOURNEY'}</span><b>{state.save.career}<small> / {CAREER.length}</small></b><strong>{CHAPTERS[chapter][ko ? 0 : 1]}</strong><div className="ops-progress-line"><i style={{ width: state.save.career / CAREER.length * 100 + '%' }}/></div><small>{mission ? ko ? mission.label : mission.en : ko ? '모든 진로 완주' : 'All chapters complete'}</small><ArrowUpRight size={18}/></button><button onClick={() => onSelect('active')}><span><Target size={19}/>{ko ? '활성 도전' : 'ACTIVE CONTRACTS'}</span><b>{ready}<small> {ko ? '보상 대기' : 'READY'}</small></b><strong>{ko ? '당신의 다음 목표' : 'Your next objective'}</strong><div className="ops-progress-line"><i style={{ width: ready / Math.max(1, state.save.quests.length) * 100 + '%' }}/></div><small>{state.save.quests.length} {ko ? '개 미션 추적 가능' : 'CONTRACTS AVAILABLE TO TRACK'}</small><ArrowUpRight size={18}/></button><button onClick={() => onSelect('achievements')}><span><Sparkles size={19}/>{ko ? '조종사 업적' : 'PILOT HONOURS'}</span><b>{state.save.achievements.length}<small> / 40</small></b><strong>{discovered} / 13 {ko ? '세계 발견' : 'WORLDS DISCOVERED'}</strong><div className="ops-progress-line"><i style={{ width: state.save.achievements.length / 40 * 100 + '%' }}/></div><small>{ko ? '이 기록은 오직 당신의 것.' : 'A journey that belongs to you.'}</small><ArrowUpRight size={18}/></button></div></div>;
}
