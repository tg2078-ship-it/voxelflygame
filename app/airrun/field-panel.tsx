import { Check, Flag, TriangleAlert, Wrench } from 'lucide-react';
import { FEATURES, HAZARDS, LOADOUT } from './field-course';
import { CourseCallout } from './flight-guidance';
import { FIELD } from './tuning';
import { input } from './state';
import type { HUD, Input } from './types';

const counters = {rise:['상승','climb'],sink:['하강','descend'],brake:['감속','brake'],boost:['부스트','boost'],roll:['회피 롤','roll']} as const;
export function FieldReadout({hud,ko}:{hud:HUD;ko:boolean}) {
    const locale=ko?0:1;
    if (hud.stormStrike) return <CourseCallout hud={hud} ko={ko}/>;
    if (hud.signal) {
        const signal=hud.signal, spec=HAZARDS[signal.kind], left=signal.side>0;
        return <div className="field-readout hazard"><TriangleAlert aria-hidden="true"/><div>
            <strong>{spec[locale]}</strong><small>{left?(ko?'왼쪽 이탈':'Exit left'):(ko?'오른쪽 이탈':'Exit right')} {ko?'또는':'or'} {counters[spec[2]][locale]}</small>
        </div><b>{Math.ceil(signal.distance)}<small>m</small></b></div>;
    }
    if (hud.fieldEvent) {
        const e=hud.fieldEvent, spec=FEATURES[e.id];
        return <div className={'field-readout feature'+(e.won?' won':'')}>{e.won?<Check/>:<Flag/>}<div>
            <strong>{spec[locale]}</strong><small>{e.won?(ko?'완주 · 테마 사전에 기록':'Cleared · atlas stamp'):spec[locale+2]}</small>
            <div className="field-splits">{Array.from({length:FIELD.featurePasses},(_,i)=><i key={i} className={i<e.passes?'clear':''}/>)}</div>
        </div><b>{e.paceDelta!==undefined && !e.won ? (e.paceDelta>=0?'+':'')+Math.round(e.paceDelta) : Math.ceil(e.distance)}<small>{e.paceDelta!==undefined && !e.won?(ko?'m 격차':'m delta'):'m'}</small></b></div>;
    }
    return <div className="field-nav"><CourseCallout hud={hud} ko={ko}/>
        {!!hud.flightLine?.length && <ol aria-label={ko?'다음 통로':'Upcoming passages'}>{hud.flightLine.map((p,i)=>{
            const turn=Math.abs(p.climb)>Math.abs(p.side) && Math.abs(p.climb)>4
                ? p.climb>0?['↗','상승','climb']:['↘','하강','descend']
                : Math.abs(p.side)<4?['↑','직진','ahead']:p.side<0?['↰','좌선회','left']:['↱','우선회','right'];
            return <li key={i}><span aria-hidden="true">{turn[0]}</span>{turn[ko?1:2]}</li>;
        })}</ol>}
    </div>;
}
export function LoadoutSelector({draft,ko}:{draft:NonNullable<HUD['draft']>;ko:boolean}) {
    return <section className="field-draft" aria-label={ko?'비행 중 개조 선택':'Choose a flight upgrade'}>
        <header><Wrench size={15}/><strong>{ko?'기체 개조':'Field upgrade'}</strong><small>{ko?'자동 선택까지':'Auto-pick in'} {draft.seconds.toFixed(1)} s</small></header>
        <div>{draft.choices.map((id,i)=><button key={id} type="button" onClick={()=>{input.perk=(i+1) as Input['perk'];}}>
            <kbd>{i+1}</kbd><span><b>{LOADOUT[id][ko?0:1]}</b><small>{LOADOUT[id][ko?2:3]}</small></span>
        </button>)}</div>
    </section>;
}
