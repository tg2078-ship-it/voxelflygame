import { FESTIVALS } from './sky-events';
import { lazy, Suspense, useState } from 'react';
import { ArrowUpRight, Flag, Gift, Mail, Medal, Snowflake, Telescope, Timer } from 'lucide-react';
import { assetUrl } from './asset-url';
import { inSeason, SEASONS, timed, type Special } from './dispatch-run';
import { EXPRESS } from './aurora-express';
import { COURSE_EDITION, THEMES } from './data';
import { SECRETS, postalWeek, weeklyStops, WEEKLY_REWARD, type Secret } from './air-post';
import type { HUD, RunResult, Save, ThemeId } from './types';

const SleighPreview=lazy(()=>import('./sleigh-preview'));

const letters: Record<ThemeId,[string,string]> = {
    coast:['등대를 껐는데도 바다에 불빛이 하나 더 있었어. 7호기였을까?', 'I put out the lighthouse. One light kept moving on the water. Was it Seven?'],
    village:['자정에 시계가 열세 번 울렸어. 마지막 소리는 엔진 소리였지.', 'Thirteen chimes at midnight. The last one sounded like an engine.'],
    city:['옥상 정원에 빨간 장갑 한 짝이 떨어졌어. 조종사 이름이 수놓여 있어.', 'A red glove landed on our roof garden. The pilot’s name was stitched inside.'],
    ice:['레이더에 점이 열세 개야. 편지를 받을 집마다 하나씩.', 'Thirteen dots on the radar. One for every house on the route.'],
    desert:['모래에 적힌 좌표가 아침마다 달라져. 바람을 따라 읽어 봐.', 'Every dawn the coordinates in the sand change. Read them downwind.'],
    forest:['망루 위에서 종이학을 접었어. 날개 밑에 집으로 가는 길을 그려 뒀어.', 'I folded a crane on the watchtower. The way home is drawn under its wings.'],
    farm:['밀밭을 반만 베어 뒀어. 위에서 보면 커다란 화살표가 보일 거야.', 'We left half the wheat standing. From above it makes an arrow.'],
    korea:['누각 아래서 조종 일지를 찾았어. 마지막 줄은 “아직 한 집이 남았다.”', 'The log under the eaves ends with “One more house to go.”'],
    river:['수문이 열리자 유리병이 떠내려왔어. 속에 든 편지는 아직 말라 있어.', 'The lock opened and a bottle drifted out. The letter inside is still dry.'],
    landmark:['종이 세 번 울리면 북쪽을 봐. 불빛이 답장을 보낼 거야.', 'When the bell rings three times, look north. A light will answer.'],
    aurora:['오로라 밑으로 날아간 건 별이 아니었어. 낡은 7호 우편기였지.', 'That was no star under the aurora. It was old Post Seven.'],
    volcano:['재 속에서 주운 마지막 우표에 우리 등대가 찍혀 있네.', 'The last stamp I picked out of the ash shows our lighthouse.'],
    waterfall:['폭포 뒤 동굴에 활주로가 있어. 밤마다 누군가 돌아올 길을 밝히고 있어.', 'There’s an airstrip behind the falls. Someone lights it every night.'],
};
const secrets: Record<Secret,[string,string,string,string]>={
    crane:['종이학','Paper crane','두 번 연달아 특급으로','Deliver two express letters in a row'],
    loop:['바늘귀 우표','Needle stamp','봉투 중심에서 1m 이내로 통과','Pass within 1 m of the envelope centre'],
    midnight:['별자리','Constellation','특급 배송 직후 세 개의 링을 이어서','Chain three rings just after express delivery'],
};
const steps=[['선물 찾기','Find the parcel'],['눈보라 통과','Cross the squall'],['작업장 찾기','Find the workshop'],['가속 배송','Boost delivery']];
const modes=[
    ['post',Mail,'우편 탐험','Adventure'],['trial',Timer,'타임어택','Time trial'],['race',Flag,'기록 경주','Ghost race'],
    ['free',Telescope,'자유 비행','Free flight'],['winter',Snowflake,'별빛 배송','Starlight'],
] as const;
type Page=typeof modes[number][0];

export function PostOffice({save,ko,busy,launch,hangar}:{save:Save;ko:boolean;busy:boolean;launch:(id:ThemeId,kind?:Special)=>void;hangar:()=>void}) {
    const t=(a:string,b:string)=>ko?a:b;
    const album=save.postAlbum;
    const [page,select]=useState<Page>('post');
    const [region,choose]=useState<ThemeId>(()=>THEMES.find(v=>!album?.letters.includes(v.id))?.id??'coast');
    const [sleigh,equip]=useState(false);
    const winter=page==='winter', unlocked=save.logbook?.winter===4;
    const id=winter ? SEASONS.winter.region : region;
    const i=THEMES.findIndex(v=>v.id===id), theme=THEMES[i];
    const placed=album?.letters.includes(id), gold=album?.gold.includes(id);
    const lap=save.logbook?.laps[id];
    const record=lap?.edition===COURSE_EDITION?lap:undefined;
    const open=inSeason(), owned=save.owned.includes(save.selected);
    const qualified=page!=='race'||!!record;
    const kind=page==='post' ? (sleigh?'sleigh':undefined) : !qualified?'trial':page;
    const story=letters[id];
    const week=postalWeek(),weekly=save.weeklyPost;
    const receipt=album?.letters.length===THEMES.length;
    return <div className="post-office">
        <div className="post-tabs">{modes.map(([value,Icon,a,b])=><button key={value} aria-pressed={page===value} onClick={()=>select(value)}><Icon size={17}/>{t(a,b)}</button>)}</div>
        <div className="post-grid">
            <article className="travel-print" key={id+page}>
                <div className={'post-scene'+(winter?' polar-night':'')} style={winter?undefined:{backgroundImage:'url('+assetUrl('/dispatch/post/'+id+'.svg')+')'}}>
                    {winter && <Suspense fallback={null}><SleighPreview reduced={save.settings.reducedMotion} ko={ko}/></Suspense>}
                    <b>{winter?'NORTH POLE  •  12/25':'AIR MAIL  /  '+String(i+1).padStart(2,'0')}</b>
                    {(winter?unlocked:placed) && <strong className={'postmark '+(gold||winter?'gilt':'')}>{winter?'SLEIGH':gold?'EXPRESS':'AIRRUN'}<span>✦</span>{winter?'UNLOCKED':'RECEIVED'}</strong>}
                </div>
                <div className="print-copy">
                    <small>{winter?'SEASONAL  /  DEC 01 – JAN 06 UTC':theme.en+'   /   '+String(i+1).padStart(2,'0')+' OF 13'}</small>
                    <h2>{winter?SEASONS.winter.title:t(theme.name,theme.en)}</h2>
                    <p>{winter?t('드래그로 썰매를 돌려 보세요. 잃어버린 마지막 선물이 오로라 아래 눈 덮인 마을에 있습니다.','Drag to turn the sleigh. The last parcel is lost in the snow village under the aurora.'):placed?t(story[0],story[1]):t(theme.description,theme.descriptionEn)}</p>
                </div>
            </article>
            <section className="post-itinerary">
                <header><span>{winter?t('산타의 썰매','Santa’s Sleigh'):t('출발지 선택','Departure')}</span>
                    <em>{winter?(save.logbook?.winter??0)+' / 4':(album?.letters.length??0)+' / 13 ✉'}</em></header>
                {!winter && <select className="post-compact" aria-label={t('출발 지역','Departure region')} value={id} onChange={e=>choose(e.target.value as ThemeId)}>
                    {THEMES.map(v=><option key={v.id} value={v.id}>{t(v.name,v.en)} {album?.gold.includes(v.id)?'★':album?.letters.includes(v.id)?'✓':''}</option>)}</select>}
                {winter ? <ol className="north-list">{steps.map(([a,b],n)=><li key={a} className={n<(save.logbook?.winter??0)?'delivered':''}><Gift size={16}/>{t(a,b)}<span>{n<(save.logbook?.winter??0)?'✓':String(n+1).padStart(2,'0')}</span></li>)}</ol>
                    : <div className="post-regions">{THEMES.map((v,n)=><button key={v.id} aria-pressed={id===v.id} onClick={()=>choose(v.id)}>
                        <i style={{background:v.color}}/>{t(v.name,v.en)}<span>{album?.gold.includes(v.id)?'★':album?.letters.includes(v.id)?'✓':String(n+1).padStart(2,'0')}</span></button>)}</div>}
                <div className="post-instructions">
                {page==='post' && <>{t('민트색 봉투 아래를 통과해 편지를 여세요. 다음 금색 표식을 가속하며 통과하면 특급 우표를 받습니다.','Fly through the mint brackets under a letter. Boost through the next gold mark to stamp it express.')}
                    {unlocked && <button className="choose-sleigh" aria-pressed={sleigh} onClick={()=>equip(!sleigh)}><Snowflake size={15}/>{t('산타의 썰매 · 가속 중 코인 자석','Santa’s Sleigh · boost magnet')} {sleigh?'✓':'+'}</button>}</>}
                {page==='free' && t('일시정지에서 충돌 피해와 날씨를 선택하고 사진을 찍으세요. 기록과 보상은 저장되지 않습니다.','Pause for optional impacts, weather and photos. No records or rewards.')}
                {timed(kind) && <>{t('스카이호크 Lv.1 · 보통 · 수동 비행','Skyhawk Lv.1 · Standard · Manual')}<br/>
                    {page==='trial'?t('49초 안에 체크 깃발 아래 표식 4개를 통과하세요. 놓치면 다음 표식에서 만회할 수 있습니다.','Hit four marked checkpoints in 49 seconds. A missed gate can be made up at the next flag.'):record?t('내 최고 기록과 경주합니다. 구간마다 시간 차이를 확인하고 먼저 4개를 통과하세요.','Beat your fastest flight. Watch the split delta and reach four flags first.'):t('이 지역에서 타임어택을 완주하면 내 기록과 경주할 수 있습니다.','Qualify in a time trial here to race your own ghost.')}
                    {record&&<strong>{t('개인 최고','Personal best')} · {record.splits[3].toFixed(2)} s</strong>}</>}
                {winter && (open?t('선물 아래로 통과하고 마지막은 가속하세요. 열차 뒤 80~130m에서 5초간 비행하면 특별 승차권을 받습니다.','Pass under the gifts, boost through the last. Fly 80–130 m behind the train for 5s to earn a ticket.'):t('12월 1일부터 1월 6일까지 열립니다. 해금한 썰매는 우편 탐험에서 계속 이용할 수 있습니다.','Open Dec 1 – Jan 6 UTC. Keep flying your unlocked sleigh in Adventure.'))}
                {winter && save.logbook?.conductor && <strong>{t('✦ 오로라 특급 승차권','✦ Aurora Express ticket')}</strong>}
                {winter && unlocked && <strong>{t('해금 완료 · 우편 탐험에서 장착','Unlocked · Equip in Adventure')}</strong>}
                </div>
                <button className="post-launch" disabled={busy} onClick={()=>!owned?hangar():winter&&!open?select('post'):launch(id,kind)}>
                    {!owned?t('보유 기체 선택','Select an owned aircraft'):winter&&!open?t('우편 탐험으로','Go to Adventure'):!qualified?t('타임어택으로 예선 시작','Qualify in time trial'):t('이 항로로 출발','Launch flight')}<ArrowUpRight size={21}/>
                </button>
            </section>
        </div>
        {page==='post' && <section className="stamp-book"><h3>{t('7호기의 행방','The missing Seven')} · {album?.gold.length??0}/13 ★</h3>
            <p>{receipt?t('열세 집의 불빛이 이어지자 활주로가 나타났다. “관제탑, 여기는 7호기. 이제 집이 보여요.”','Thirteen lights made a runway. “Tower, this is Seven. I can see home.”'):t('실종된 7호 우편기의 편지를 모으세요. 열세 번째 편지가 도착하면 마지막 교신이 열립니다.','Collect the lost mail from Flight Seven. The thirteenth letter opens the final radio call.')}</p>
            <div className="weekly-post"><b>{t('이번 주 특급 배송','Weekly express')} · +{WEEKLY_REWARD} {t('코인','coins')}</b>
                {weeklyStops(week).map(stop=>{
                    const v=THEMES.find(r=>r.id===stop)!;
                    const done=weekly?.week===week && weekly.delivered.includes(stop);
                    return <button key={stop} aria-pressed={id===stop} onClick={e=>{
                        choose(stop);
                        e.currentTarget.closest('.airport-panel')?.scrollTo({top:0,behavior:save.settings.reducedMotion?'instant':'smooth'});
                    }}>{done?'★ ':'☆ '}{t(v.name,v.en)}</button>;
                })}
                <span>{t('주간 훈장','Medals')} ×{weekly?.medals??0}</span>
            </div>
            <div>{SECRETS.map(key=><span key={key}><Medal size={18}/>{album?.secrets.includes(key)?'★ '+secrets[key][ko?0:1]:secrets[key][ko?2:3]}</span>)}</div>
        </section>}
    </div>;
}

export function DispatchCue({hud,ko}:{hud:HUD;ko:boolean}) {
    const d=hud.dispatch,m=hud.mail;
    const t=(a:string,b:string)=>ko?a:b;
    if(m) return <div className={'delivery-cue '+m.step} key={m.step}><Mail size={16}/><b>{
        m.step==='collect'?t('편지 회수','Collect letter'):m.step==='express'?t('가속 통과','Boost through'):
        m.secret?secrets[m.secret][ko?0:1]:m.step==='sealed'?t('특급 우표','Express'):t('편지 획득','Letter found')}</b>
        <strong>{m.distance!==undefined?m.distance+' m':m.points?'+'+m.points:'★'}</strong></div>;
    if(hud.skyEvent) {
        const {id,stage,hits,seconds}=hud.skyEvent,f=FESTIVALS[id];
        return <div className="delivery-cue"><b>{t(f.ko,f.en)}</b>
            <strong>{stage==='telegraph'?t('예고','SOON'):stage==='resolution'?(hits===2?'+'+f.prize:t('종료','END')):Math.ceil(seconds)+'s'}</strong>
            <small>{t(f.action,f.how)} · {hits}/2</small></div>;
    }
    if(!d || d.kind==='sleigh') return null;
    if(d.kind==='free') return <div className="delivery-cue"><Telescope size={15}/>{d.contact?t('자유 비행 · 충돌 주의','Free flight · Impacts on'):t('자유 비행 · 일시정지로 촬영','Free flight · Pause for camera')}</div>;
    const winter=d.kind==='winter', train=d.train;
    return <div className={'delivery-cue express '+(d.missed?'missed':'')} key={d.stage}>
        <b>{d.missed?t('다음 표식으로','Next mark'):winter?steps[Math.min(3,d.stage)][ko?0:1]:(d.kind==='race'?t('경주','RACE'):t('남은 시간','TIME'))+' '+d.remaining.toFixed(1)+'s'}</b>
        <strong>{d.stage}/4</strong>
        <small>{d.distance!==undefined?'▸ '+d.distance+' m':t('다음 표식 대기','Next checkpoint')}{d.delta!==undefined?'  ·  '+(d.delta>0?'+':'')+d.delta.toFixed(2)+'s':''}</small>
        {train && <div className={'express-pace '+train.cue}>
            {train.cue==='done'?<b>{t('✦ 오로라 특급 승차권','✦ Express ticket')} +{EXPRESS.bonus}</b>
                : <><span>{t('열차','Train')} {train.gap}m · {train.cue==='close'?t('가속','Boost'):train.cue==='slow'?t('감속','Brake'):t('유지','Hold')}</span>
                    <b>{(Math.floor(train.held*10)/10).toFixed(1)} / {EXPRESS.seconds}s</b>
                    <progress max={EXPRESS.seconds} value={train.held} aria-label={t('열차 동행','Train pursuit')}/></>}
        </div>}
    </div>;
}

export function DispatchReceipt({result,ko}:{result:RunResult;ko:boolean}) {
    const {dispatch:d,postAlbum:found}=result;
    if(!d && !found) return null;
    const t=(a:string,b:string)=>ko?a:b;
    const winter=d?.kind==='winter',count=d?d.splits.length+d.start:0;
    return <div className="dispatch-receipt">
        {found&&<><b>{t('수집한 편지','Letters')} {found.letters.map(id=>{const r=THEMES.find(v=>v.id===id)!;return t(r.name,r.en)}).join(' · ')}</b>
            <span>{t('특급 우표','Express')} ×{found.gold.length} {found.secrets.map(k=>'✦ '+secrets[k][ko?0:1])}</span></>}
        {d?.conductor && <b>{t('✦ 오로라 특급 승차권','✦ Aurora Express ticket')} · +{EXPRESS.bonus} PTS</b>}
        {winter && (count===4 ? <div className="sleigh-unlock"><Snowflake size={38}/><strong>Santa’s Sleigh</strong><span>{t('배송 성공 · 우편 탐험에서 썰매를 선택하세요','Delivered · Equip your sleigh in Adventure')}</span></div>:<b>{t('별빛 배송','Starlight')} · {count}/4</b>)}
        {d && timed(d.kind) && <><b>{t('구간 통과 시각','Split times')} · {count}/4 {d.rival?' / '+t('상대','Rival')+' '+d.rival.toFixed(2)+'s':''}</b><span>{d.splits.map((v,i)=><i key={i}>{i+1} · {v.toFixed(2)}s </i>)}</span></>}
        {d?.kind==='free' && <b>{t('자유 비행 · 기록 및 보상 제외','Free flight · No records or rewards')}</b>}
        {d?.kind==='sleigh' && <b>Santa’s Sleigh</b>}
    </div>;
}

export function SpecialDebrief({result,ko,save,retry,office,home,busy}:{
    result:RunResult;ko:boolean;save:Save;retry:()=>void;office:()=>void;home:()=>void;busy:boolean;
}) {
    const t=(a:string,b:string)=>ko?a:b;
    const d=result.dispatch,id=result.mailRoute!,theme=THEMES.find(v=>v.id===id)!;
    const winter=d?.kind==='winter',clock=timed(d?.kind),completed=d?.splits.length===4;
    const title=winter ? SEASONS.winter.title : d?.kind==='sleigh' ? 'Santa’s Sleigh' :
        t(theme.name,theme.en);
    const reason=result.interrupted?t('비행을 종료했습니다.','Flight ended'):t(result.reason,result.reasonEn??'Flight ended');
    const lap=save.logbook?.laps[id];
    const metric=clock&&completed ? d.splits[3].toFixed(2)+' s' : (result.distance/1000).toFixed(2)+' km';
    return <section className="results-wrap post-report">
        <div className="post-slip">
            <div className={'post-scene'+(winter?' polar-night':'')} style={winter?undefined:{backgroundImage:'url('+assetUrl('/dispatch/post/'+id+'.svg')+')'}}>
                {winter && <Suspense fallback={null}><SleighPreview reduced={save.settings.reducedMotion} ko={ko}/></Suspense>}
                <b>AIRRUN / {winter?'STARLIGHT':clock?'CIRCUIT':d?.kind==='free'?'EXPLORER':'AIR MAIL'}</b>
            </div>
            <div className="slip-copy">
                <small>{title} {result.newBest?' · PERSONAL BEST':''}</small>
                <h1>{metric}</h1>
                <p>{reason}</p>
                <DispatchReceipt result={result} ko={ko}/>
                {clock && lap?.edition===COURSE_EDITION && <p>{t('최고 기록','Best time')} · {lap.splits[3].toFixed(2)} s</p>}
                {d?.kind!=='free' && <footer><span>{result.score.toLocaleString()} PTS</span><strong>+{result.reward} {t('코인','coins')}</strong></footer>}
            </div>
            <div className="slip-controls">
                {(!winter||inSeason()) && <button data-rematch disabled={busy} onClick={retry}>R · {t('다시 비행','Retry')}</button>}
                <button onClick={office}>{t('하늘 우편국','Air Post')} ↗</button>
                <button onClick={home}>{t('격납고','Hangar')}</button>
            </div>
        </div>
    </section>;
}
