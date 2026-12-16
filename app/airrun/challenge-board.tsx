'use client';
import { useState } from 'react';
import { Check, Coins, Crosshair, Flag, Medal, RotateCcw, Route, Target } from 'lucide-react';
import { CAREER, ACHIEVEMENTS, QUESTS, QUEST_FAMILIES, QUEST_REWARDS, rerollCandidates } from './progression';
import { useAirrun } from './state';
import { FestivalCard } from './festival-card';
import type { Save } from './types';
import { fmt } from './data';
import { LINK_RANGE } from './precision-link';

function entries(save: Save) {
    return save.quests.map(quest => {
        const spec = QUESTS.find(item => item.id === quest.id)!;
        return { quest, spec, ready: quest.progress >= spec.target };
    });
}

export function ChallengeTabs({ save, ko, tab, select }: {
    save: Save; ko: boolean; tab: string; select: (id: string) => void;
}) {
    const ready = entries(save).filter(item => item.ready).length;
    const tabs = [
        { id: 'active', title: ko ? '진행 중' : 'Active', icon: Target, stat: ready ? ready + (ko ? '개 수령' : ' ready') : String(save.quests.length) },
        { id: 'career', title: ko ? '진로 미션' : 'Career', icon: Flag, stat: save.career + '/' + CAREER.length },
        { id: 'achievements', title: ko ? '업적' : 'Medals', icon: Medal, stat: save.achievements.length + '/' + ACHIEVEMENTS.length },
        { id: 'catalog', title: ko ? '도전 목록' : 'Catalogue', icon: Route, stat: String(QUESTS.length) }
    ];
    return <nav className="challenge-tabs" aria-label={ko ? '도전 분류' : 'Challenge sections'}>
        {tabs.map(({ id, title, icon: Icon, stat }) => <button key={id} aria-pressed={tab === id} onClick={() => select(id)}>
            <Icon size={16} aria-hidden="true"/>{title}<b>{stat}</b>
        </button>)}
    </nav>;
}

export function ChallengeBoard({ save, tracked, ko }: {save: Save; tracked: string; ko: boolean}) {
    const t = (kr: string, en: string) => ko ? kr : en;
    const lang = ko ? 0 : 1;
    const { claimQuest, reroll } = useAirrun.getState();
    const list = entries(save).sort((a, b) => Number(b.ready) - Number(a.ready));
    return <>
        <div className="challenge-notes">
        <div className="link-brief">
            <Crosshair size={21}/>
            <div>
                <b>{t('정밀 연계', 'PRECISION LINK')}</b>
                <p>{t('무한 비행에서 링이나 관문 중앙을 지난 뒤 ' + LINK_RANGE + 'm 안에 다음 장애물에 근접하거나 좁은 통로를 통과하세요.',
                    'In Endless, centre a ring or gate, then skim an obstacle or take a narrow gap within ' + LINK_RANGE + ' m.')}</p>
            </div>
            <strong>+350 <small>{t('고속 +500', 'Fast +500')}</small></strong>
        </div>
        <FestivalCard save={save} ko={ko}/>
        </div>
        <details className="change-help">
            <summary>{t('목표 변경', 'Mission changes')} · {save.tickets}/3</summary>
            <p>{t('한 비행에서 500m 또는 30초를 채우면 변경권을 1장 받습니다. 변경 시 같은 분류와 등급의 다른 과제로 바뀌며 기존 진척은 초기화됩니다.',
                'Earn one change for flying 500 m or 30 seconds. A change resets progress and gives another goal in the same category and tier.')}</p>
        </details>
        <div className="skill-cards">
            {list.map(({quest, spec, ready}) => {
                const active = tracked === quest.uid;
                const swappable = !ready && rerollCandidates(save, quest).length > 0;
                const name = ko ? spec.label : spec.en;
                return <article key={quest.uid} className={ready ? 'ready' : active ? 'tracking' : ''}>
                    <header>
                        <span>{QUEST_FAMILIES[spec.family][lang]} · {'ⅠⅡⅢⅣ'[spec.tier - 1]}</span>
                        <b><Coins size={14}/>{QUEST_REWARDS[spec.tier - 1]}</b>
                    </header>
                    <h3>{name}</h3>
                    <div className="skill-meter">
                        <progress aria-label={name} value={quest.progress} max={spec.target}/>
                        <small>{fmt(Math.floor(quest.progress))} / {fmt(spec.target)}</small>
                    </div>
                    <footer>
                        {ready ? <button className="primary compact" onClick={() => claimQuest(quest.uid)}>
                            <Check size={16}/>{t('보상 수령', 'Claim reward')}
                        </button> : <button className="secondary compact" aria-pressed={active}
                            onClick={() => useAirrun.setState({tracked: active ? '' : quest.uid})}>
                            <Target size={15}/>{active ? t('추적 해제', 'Untrack') : t('비행 중 표시', 'Track in flight')}
                        </button>}
                        {swappable && <button className="icon-button" disabled={!save.tickets}
                            title={t('변경권 1장 사용 · 진행률 초기화', 'Use one change · reset progress')}
                            aria-label={t('목표 변경 · ', 'Change goal · ') + name} onClick={() => reroll(quest.uid)}>
                            <RotateCcw size={15}/>
                        </button>}
                    </footer>
                </article>;
            })}
        </div>
    </>;
}

export function ChallengeCatalogue({ko}: {ko: boolean}) {
    const [family, select] = useState('all');
    return <>
        <div className="filter-row">
            {['all', ...Object.keys(QUEST_FAMILIES)].map(f =>
                <button key={f} className={family === f ? 'active' : ''} aria-pressed={family === f} onClick={() => select(f)}>
                    {f === 'all' ? (ko ? '전체 ' : 'All ') + QUESTS.length : QUEST_FAMILIES[f][ko ? 0 : 1]}
                </button>)}
        </div>
        <div className="quest-catalog">{QUESTS.filter(q => family === 'all' || q.family === family).map(q =>
            <div key={q.id}><span>{q.id}</span><b>{ko ? q.label : q.en}</b><span>{'ⅠⅡⅢⅣ'[q.tier - 1]}</span>
                <span><Coins size={13}/>{QUEST_REWARDS[q.tier - 1]}</span></div>)}</div>
    </>;
}
