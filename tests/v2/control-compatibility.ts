import assert from 'node:assert/strict';
import { controls, createSim } from './fixtures';
import { readControls, validTrace } from '../../app/airrun/rematch';
import { validateResult } from '../../app/airrun/state';
import { COURSE_EDITION } from '../../app/airrun/data';
import { HAZARDS, LOADOUT } from '../../app/airrun/field-course';

const sim=createSim();
for(let i=0;i<100;i++) sim.step(1/60,controls());
sim.fail('종료','TEST',sim);
const result=sim.result();
const trace=result.trace!;
assert(validTrace(trace));
assert.equal(trace.edition,COURSE_EDITION);
assert(validTrace({...trace,edition:15}));
assert(validateResult({...result,courseEdition:15,trace:{...trace,edition:15}}));
const raw=atob(trace.inputStream);
for(const mask of [8,32,40]){
    const high=raw.charCodeAt(2) | raw.charCodeAt(3)<<8 | mask<<3;
    const inputStream=btoa(raw.slice(0,2)+String.fromCharCode(high&255,high>>>8)+raw.slice(4));
    const legacy={...trace,edition:14,inputStream};
    assert(validTrace(legacy));
    assert(!validTrace({...trace,inputStream}));
    assert.deepEqual([...readControls(inputStream)],[...readControls(trace.inputStream)]);
    const debrief={...result.debrief!,vault:{secured:result.debrief!.flowBonus,pending:18,peak:18,lost:0,banks:0}};
    assert(validateResult({...result,courseEdition:14,trace:legacy,debrief}));
    assert(!validateResult({...result,debrief}));
}
assert(!JSON.stringify([HAZARDS,LOADOUT]).match(/회피 롤|Roll cooldown|"roll"/));
console.log('Legacy edition 14 controls and totals remain readable, inactive and isolated');
