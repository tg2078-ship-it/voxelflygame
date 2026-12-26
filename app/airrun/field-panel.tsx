import {
    ArrowDown, ArrowUp, ArrowUpLeft, ArrowUpRight, BatteryCharging, Check,
    CircleDot, Compass, Diamond, Flag, Magnet, RotateCw, ScanLine, ShieldCheck,
    TriangleAlert, Wind, Wrench,
} from 'lucide-react';
import { FEATURES, HAZARDS, LOADOUT } from './field-course';
import { CourseCallout, imminentCrossing } from './flight-guidance';
import { FIELD } from './tuning';
import { input } from './state';
import type { HUD, Input } from './types';

const counters = {rise:['상승','climb'],sink:['하강','descend'],brake:['감속','brake'],boost:['부스트','boost']} as const;
function CourseStatus({hud,ko}:{hud:HUD;ko:boolean}) {
    const locale=ko?0:1;
    if (hud.stormStrike || imminentCrossing(hud)) return <CourseCallout hud={hud} ko={ko}/>;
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
    return <CourseCallout hud={hud} ko={ko}/>;
}

const symbols = {
    rudder:Compass, bearing:RotateCw, intake:Wind, magnet:Magnet, lens:ScanLine,
    prism:Diamond, gyro:CircleDot, patch:Wrench, shield:ShieldCheck, cell:BatteryCharging,
};

export function FieldReadout({hud, ko}: {hud:HUD; ko:boolean}) {
    return <div className="field-nav">
        <CourseStatus hud={hud} ko={ko}/>
        {!!hud.flightLine?.length && <ol aria-label={ko?'다음 통로':'Upcoming passages'}>
            {hud.flightLine.map((p,i)=>{
                const vertical = Math.abs(p.climb)>Math.max(Math.abs(p.side),4);
                const [Icon, label, en] = vertical
                    ? p.climb>0 ? [ArrowUp,'상승','Climb'] as const : [ArrowDown,'하강','Descend'] as const
                    : Math.abs(p.side)<4 ? [CircleDot,'직진','Ahead'] as const
                    : p.side<0 ? [ArrowUpLeft,'좌선회','Left'] as const : [ArrowUpRight,'우선회','Right'] as const;
                return <li key={i + en}><Icon size={14} aria-hidden="true"/>{ko?label:en}</li>;
            })}
        </ol>}
    </div>;
}

export function UpgradeReceipt({choice,ko}:{choice:NonNullable<HUD['recentUpgrade']>;ko:boolean}) {
    const { id, automatic } = choice, Icon = symbols[id];
    return <aside className="upgrade-receipt" role="status">
        <Icon size={22} aria-hidden="true"/>
        <div><small>{automatic ? (ko?'자동 선택':'AUTO PICK') : (ko?'개조 적용':'APPLIED')}</small>
            <b>{LOADOUT[id][ko?0:1]}</b><span>{LOADOUT[id][ko?2:3]}</span></div>
    </aside>;
}

export function InstalledUpgrades({items,ko}:{items:HUD['installedUpgrades'];ko:boolean}) {
    if (!items?.length) return null;
    return <section className="installed-upgrades"><h2>{ko?'이번 비행의 개조':'Flight upgrades'}</h2>
        <ul>{items.map(id=>{
            const Icon=symbols[id];
            return <li key={id}><Icon size={16}/><b>{LOADOUT[id][ko?0:1]}</b><span>{LOADOUT[id][ko?2:3]}</span></li>;
        })}</ul>
    </section>;
}

export function LoadoutSelector({draft,ko}:{draft:NonNullable<HUD['draft']>;ko:boolean}) {
    const seconds = Math.min(FIELD.draftSeconds,draft.seconds);
    return <section className="field-draft" aria-label={ko?'비행 중 개조 선택':'Choose a flight upgrade'}>
        <header><Wrench size={15}/><strong>{ko?'기체 개조':'Field upgrade'}</strong>
            <small>{ko?'1번 자동 선택까지':'Auto-pick 1 in'} {seconds.toFixed(1)} s</small></header>
        <div>{draft.choices.map((id,i)=>{
            const Icon=symbols[id];
            return <button key={id} type="button" onClick={()=>{input.perk=(i+1) as Input['perk'];}}>
                <kbd>{i+1}</kbd><Icon size={19} aria-hidden="true"/>
                <span><b>{LOADOUT[id][ko?0:1]}</b><small>{LOADOUT[id][ko?2:3]}</small></span>
            </button>;
        })}</div>
        <span className="draft-timer" aria-hidden="true"><i style={{transform:'scaleX('+seconds/FIELD.draftSeconds+')'}}/></span>
    </section>;
}
