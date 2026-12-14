import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Camera, Grid3X3, RotateCcw, X } from 'lucide-react';
import { clamp } from './data';
import type { AirrunRenderer } from './renderer';
import type { SkyPreset, SunPreset } from './weather';

const lighting = [
    ['auto','자동','Auto'],['dawn','일출','Dawn'],['day','낮','Day'],['sunset','노을','Sunset'],['night','밤','Night']
] as const;
const skies = [
    ['auto','자동','Auto'],['clear','맑음','Clear'],['cloudy','구름','Cloudy'],['fog','안개','Fog'],
    ['rain','비','Rain'],['storm','폭풍','Storm'],['snow','눈','Snow']
] as const;
const initial={yaw:24,elevation:16,fov:51};

export function ScenicStudio({engine,ko,close}:{engine:AirrunRenderer;ko:boolean;close:()=>void}) {
    const sim=engine.sim!;
    const [sun,setSun]=useState<SunPreset>(sim.sunPreset);
    const [sky,setSky]=useState<SkyPreset>(sim.skyPreset);
    const [frame,setFrame]=useState(initial);
    const [grid,setGrid]=useState(false);
    const [error,setError]=useState(false);
    const drag=useRef<{id:number;x:number;y:number}|null>(null);
    const exit=useRef<HTMLButtonElement>(null);
    const t=(a:string,b:string)=>ko?a:b;
    useEffect(()=>{
        exit.current?.focus();
        return ()=>{
            engine.restorePhoto();
            if(engine.sim===sim){
                sim.setScenery('auto','auto');
                engine.refreshScenery();
            }
        };
    },[engine,sim]);
    useLayoutEffect(()=>{
        engine.framePhoto(frame.yaw,frame.elevation,frame.fov);
    },[engine,frame]);
    useLayoutEffect(()=>{
        sim.setScenery(sun,sky);
        engine.refreshScenery();
    },[engine,sim,sky,sun]);
    function shoot(){
        setError(false);
        try {
            const url=engine.photoPNG();
            if(!url?.startsWith('data:image/png')) throw new Error('No frame');
            const download=document.createElement('a');
            download.href=url;
            download.download='AIRRUN-'+sim.theme+'-'+Math.floor(sim.z)+'m.png';
            download.click();
        } catch { setError(true); }
    }
    return <div className="scenic-studio">
        <div className={'studio-view'+(grid?' thirds':'')} aria-hidden="true"
            onPointerDown={e=>{
                if (!e.isPrimary) return;
                e.currentTarget.setPointerCapture(e.pointerId);
                drag.current={id:e.pointerId,x:e.clientX,y:e.clientY};
            }}
            onPointerMove={e=>{
                const p=drag.current;
                if(!p || p.id!==e.pointerId) return;
                const dx=e.clientX-p.x, dy=e.clientY-p.y;
                p.x=e.clientX; p.y=e.clientY;
                setFrame(f=>({...f,yaw:clamp(f.yaw-dx*.35,-105,105),elevation:clamp(f.elevation+dy*.18,3,58)}));
            }}
            onLostPointerCapture={()=>{drag.current=null;}}/>
        <header><h1 id="pause-title"><Camera size={18}/>{t('비행 사진실','Flight camera')}</h1>
            <button type="button" aria-pressed={grid} onClick={()=>setGrid(!grid)}><Grid3X3 size={17}/>{t('격자','Grid')}</button>
            <button ref={exit} type="button" onClick={close}><X size={17}/>{t('닫기','Close')}</button>
        </header>
        <section>
            <label>{t('시간대','Light')}<select value={sun} onChange={e=>setSun(e.target.value as SunPreset)}>
                {lighting.map(([id,k,en])=><option key={id} value={id}>{t(k,en)}</option>)}</select></label>
            <label>{t('날씨','Weather')}<select value={sky} onChange={e=>setSky(e.target.value as SkyPreset)}>
                {skies.map(([id,k,en])=><option key={id} value={id}>{t(k,en)}</option>)}</select></label>
            {([['yaw',-105,105,t('회전','Orbit')],['elevation',3,58,t('높이','Height')],['fov',32,83,t('화각','FOV')]] as const)
                .map(([key,min,max,label])=><label key={key}>{label} · {Math.round(frame[key])}°
                    <input type="range" min={min} max={max} value={frame[key]}
                        onChange={e=>setFrame({...frame,[key]:Number(e.target.value)})}/></label>)}
            <button onClick={()=>{setFrame(initial);setSky('auto');setSun('auto');}} aria-label={t('초기화','Reset')}><RotateCcw size={18}/></button>
            <button className="shutter" type="button" onClick={shoot}><Camera size={17}/>{t('사진 저장','Save PNG')}</button>
            {error && <p role="alert">{t('사진을 만들 수 없습니다. 화면을 다시 구성해 주세요.','Could not capture this frame. Try again.')}</p>}
        </section>
    </div>;
}
