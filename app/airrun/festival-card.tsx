'use client';
import { useEffect, useState, type CSSProperties } from 'react';
import { earned, festivalAt, festivalFor, flightFestival, schedule, type Festival } from './festivals';
import type { RunResult, Save } from './types';

const emblems = {
    dawn: '....a.... ...awa... ..aawaa.. .aaawaaa. awwwgwwwa .gggwggg. ..ggwgg.. ...gwg... ....g....',
    bloom: '.aa...aa. awwa.awwa awawawawa .awgggwa. ..agwga.. .awgggwa. awawawawa awwa.awwa .aa...aa.',
    surf: '...aaww.. ..aaggww. .aagg..ww aaag..w.. gaagg..aa .gaaaaaag w.gggggg. .ww..ww.. ..aagg...',
    lunar: '......w.. ..aa...g. .aaaaga.. .aagggawg .aggaawg. .gawwwa.. g.aaaa... .....w... ....www..',
    hollow: '....gg... ...gg.... .aaa.aaa. aaaagaaaa a..aga..a awwagawwa aa..g..aa .aa...aa. ..aaaaa..',
    polar: '....w.... .g..w..g. ..aawaa.. ..awwwa.. wwwwgwwww ..awwwa.. ..aawaa.. .g..w..g. ....w....',
};

export function FestivalBadge({ id }: { id: Festival['id'] }) {
    const event = festivalFor(id)!;
    const pixels = emblems[id].replaceAll(' ', '');
    return (
        <svg viewBox="0 0 9 9" aria-hidden="true" className="festival-badge" shapeRendering="crispEdges">
            {['a', 'g', 'w'].map((key, i) => (
                <path
                    key={key}
                    fill={[event.accent, '#ef9351', '#fff9e6'][i]}
                    d={Array.from(pixels, (v, n) => (v === key ? 'M' + (n % 9) + ' ' + Math.floor(n / 9) + 'h1v1h-1z' : '')).join('')}
                />
            ))}
        </svg>
    );
}

export function FestivalCard({ save, ko, result }: { save: Save; ko: boolean; result?: RunResult }) {
    const [today, setToday] = useState(() => new Date());
    useEffect(() => {
        if (result) return;
        const now = new Date();
        const next = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
        const id = window.setTimeout(() => setToday(new Date()), Math.max(1000, next - now.getTime() + 100));
        return () => window.clearTimeout(id);
    }, [today, result]);
    const f = result ? flightFestival(result) : festivalAt(today);
    if (!f) return null;
    const n = save.festivalAlbum?.[f.id] ?? 0;
    const gained = result ? earned(f, result.metrics, result.debrief?.perfectPasses ?? 0) : 0;
    if (result && (!gained || n === f.goal)) return null;
    return (
        <aside
            className={'festival-entry' + (result ? ' on-receipt' : '')}
            style={{ '--paper': f.color, '--foil': f.accent } as CSSProperties}
        >
            <FestivalBadge id={f.id} />
            <div>
                <strong>{ko ? f.title : f.titleEn}</strong>
                <small>{result ? (ko ? '이번 비행 +' : 'This flight +') + gained : schedule(f)}</small>
                <p>
                    {ko ? '무한 비행' : 'Endless'} · {ko ? f.objective : f.objectiveEn}
                </p>
            </div>
            <div className="festival-award">
                <b>{ko ? f.name : f.en}</b>
                <span>
                    {n === f.goal
                        ? ko
                            ? '도장 해금 완료'
                            : 'Livery unlocked'
                        : n.toLocaleString() + ' / ' + f.goal.toLocaleString()}
                </span>
                <progress value={n} max={f.goal} aria-label={ko ? f.title : f.titleEn} />
            </div>
        </aside>
    );
}
