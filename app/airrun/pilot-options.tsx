import { ACTIONS,keyLabel,keyOptions,rebind,standardKeys } from './pilot-controls';
import type { Settings } from './types';

export function PilotOptions({value,change}:{value:Settings;change:(s:Partial<Settings>)=>void}){
    const ko=value.language==='ko';
    const labels=ko?['상승','하강','왼쪽','오른쪽','가속','감속','러시','곡예']:['Climb','Dive','Left','Right','Boost','Brake','Rush','Airshow'];
    return <>
        <label>{ko?'비행 시야각':'Flight FOV'}<input type="range" min="50" max="85" step="1" value={value.fov} onChange={e=>change({fov:+e.target.value})}/><span>{value.fov}°</span></label>
        <label>{ko?'카메라 반응':'Chase response'}<input type="range" min=".6" max="1.6" step=".05" value={value.cameraResponse} onChange={e=>change({cameraResponse:+e.target.value})}/><span>{value.cameraResponse.toFixed(2)}×</span></label>
        <label className="toggle">{ko?'상하 조작 반전':'Invert pitch'}<input type="checkbox" checked={value.invertPitch} onChange={e=>change({invertPitch:e.target.checked})}/></label>
        <details className="pilot-bindings">
            <summary>{ko?'키보드 배치 · 게임패드 조작':'Key bindings & controller'}</summary>
            <div>{ACTIONS.map((action,i)=><label key={action}>{labels[i]}<select value={value.keys[action]} onChange={e=>change({keys:rebind(value.keys,action,e.target.value)})}>
                {keyOptions.map(code=><option key={code} value={code}>{keyLabel(code)}</option>)}
            </select></label>)}</div>
            <p>{ko?'같은 키를 지정하면 서로 바뀝니다. 방향키도 항상 사용할 수 있습니다.':'Assigning an occupied key swaps the two actions. Arrow keys stay active.'}</p>
            <button type="button" onClick={()=>change({keys:{...standardKeys}})}>{ko?'기본 키 복원':'Reset bindings'}</button>
            <p>{ko?'표준 패드 · 왼쪽 스틱으로 조종, RT 가속, LT 감속, RB 러시, LB 곡예, A·B·X 개조 선택, 시작 버튼으로 일시 정지':'Standard pad · Left stick to steer, RT boost, LT brake, RB rush, LB airshow, A/B/X for upgrades, Start to pause'}</p>
        </details>
    </>;
}
