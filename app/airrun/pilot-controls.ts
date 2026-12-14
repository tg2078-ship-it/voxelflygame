import type { Settings, Input } from './types';

export const ACTIONS=['KeyW','KeyS','KeyA','KeyD','ShiftLeft','Space','KeyQ','KeyE'] as const;
export type Action=typeof ACTIONS[number];
export type Bindings=Record<Action,string>;
export const standardKeys=Object.fromEntries(ACTIONS.map(k=>[k,k])) as Bindings;
export const keyOptions=[...Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',c=>'Key'+c),'ShiftLeft','Space'];
export function validControls(s:Settings){
    const keys=s.keys;
    return typeof s.invertPitch==='boolean' && Number.isInteger(s.fov) && s.fov>=50 && s.fov<=85
        && Number.isFinite(s.cameraResponse) && s.cameraResponse>=.6 && s.cameraResponse<=1.6
        && keys && typeof keys==='object' && !Array.isArray(keys) && Object.keys(keys).length===ACTIONS.length
        && ACTIONS.every(action=>keyOptions.includes(keys[action])) && new Set(Object.values(keys)).size===ACTIONS.length;
}

export function rebind(bindings:Bindings,action:Action,key:string):Bindings{
    const swap=ACTIONS.find(k=>bindings[k]===key);
    return {...bindings,...(swap?{[swap]:bindings[action]}:{}),[action]:key};
}
export function flightKey(keys:Bindings,code:string){
    // Arrows and the right Shift key always work as a second set.
    const action=ACTIONS.find(k=>keys[k]===code);
    return action ?? (ACTIONS.some(k=>k===code)?'':code);
}
export function keyLabel(code:string){return code.replace(/^Key/,'').replace('ShiftLeft','Shift');}

// Keep controller state out of the keyboard/touch singleton. Digital actions
// must survive a frame with no physics tick, analog values must not stick.
export class PadControls {
    private prior=0;
    private x=0;
    private y=0;
    private boost=false;
    private brake=false;
    private axes:Input={x:0,y:0,boost:false,brake:false};
    read(pad?:Gamepad|null){
        const held=(index:number)=>pad?.buttons[index]?.pressed??false;
        const axis=(index:number)=>{
            const n=pad?.axes[index]??0;
            return Number.isFinite(n) && Math.abs(n)>.12?Math.min(1,Math.max(-1,n)):0;
        };
        this.x=Number(held(15))-Number(held(14)) || axis(0);
        this.y=Number(held(12))-Number(held(13)) || -axis(1);
        this.boost=(pad?.buttons[7]?.value??0)>.25;
        this.brake=(pad?.buttons[6]?.value??0)>.25;
        let buttons=0;
        for(const i of [0,1,2,3,4,5,9]) if(held(i)) buttons|=1<<i;
        const edge=buttons & ~this.prior;
        this.prior=buttons;
        return edge;
    }
    mix(input:Input,invert:boolean) {
        const out=this.axes;
        out.x=input.x||this.x;
        out.y=(input.y||this.y)*(invert?-1:1)||0;
        out.boost=input.boost||this.boost;
        out.brake=input.brake||this.brake;
        out.perk=input.perk;
        out.rush=input.rush;
        return out;
    }
}

export function connectedPad(){
    try {
        if(typeof navigator!=='undefined' && navigator.getGamepads)
            return navigator.getGamepads().find(p=>p?.connected && p.mapping==='standard');
    } catch { /* A parent frame may disable gamepad access. Keyboard and touch stay active. */ }
}
