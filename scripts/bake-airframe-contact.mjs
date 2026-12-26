// Bake the same fixed voxel shells used by the equipment jig. Coordinates are
// centred on the in-flight pivot, not the landing gear. No GLB reads in physics.
import { readFile, writeFile } from 'node:fs/promises';
import { fitShell } from './airframe-surface.mjs';
const catalog = JSON.parse(await readFile('public/models/catalog.json','utf8')).assets;
const fleet = JSON.parse(await readFile('app/airrun/fleet-manifest.json','utf8'));
const lines=[];
for(const id of Object.keys(fleet)){
    const meta = catalog.find(m=>m.id===id);
    const {min,max,size,top,belly,hubs} = await fitShell(meta,.12,true);
    const origin = (min[1]+max[1])/2;
    const parts = [];
    const hull = Math.min(size[0]*.1,size[2]*.125);
    // Partition the fuselage along its length and both wings along their
    // spans. A separate chord is kept for a tailplane, canard or second wing.
    const cells = new Map();
    for(let i=0;i<224;i++) for(let j=0;j<224;j++){
        const x=min[0]+size[0]*i/223, z=min[2]+size[2]*j/223;
        const y=top.sample(x,z), under=belly.sample(x,z);
        if(y===undefined || under===undefined) continue;
        const key = Math.abs(x)<hull ? 'body'+Math.floor(j*7/224)
            : Math.sign(x)*Math.ceil((Math.abs(x)-hull)/(size[0]*.1))+':'+Math.floor(j*3/224);
        if(!cells.has(key))cells.set(key,[]);
        const cell = cells.get(key);
        cell.push([x,y-origin,z],[x,-under-origin,z]);
    }
    for(const [key,points] of cells) {
        if(points.length<6)continue;
        points.sort((a,b)=>a[1]-b[1]);
        const sections=[[]];
        for(const p of points) {
            const row=sections.at(-1);
            if(!key.startsWith('body') && row.length && p[1]-row.at(-1)[1]>.72) sections.push([]);
            sections.at(-1).push(p);
        }
        for(const section of sections){
            if(section.length<3)continue;
            const lo=[Infinity,Infinity,Infinity], hi=[-Infinity,-Infinity,-Infinity];
            for(const point of section) for(let a=0;a<3;a++){
                lo[a]=Math.min(lo[a],point[a]);
                hi[a]=Math.max(hi[a],point[a]);
            }
            const center=lo.map((v,i)=>(hi[i]+v)/2);
            const radii=lo.map((v,i)=>Math.max(.1,(hi[i]-v)*.49+size[i]/446));
            parts.push([...center,...radii].map(n=>+n.toFixed(3)));
        }
    }
    // Rotor discs describe the swept path of the spinning blades. This also
    // handles twin tractor props whose centres are outboard of the fuselage.
    for(const hub of hubs){
        const [x,y,z]=hub.position, r=hub.radius*.97;
        if(r<=.35) continue;
        // Chords keep the empty corners of the propeller disk clear. A
        // single bounding square clips posts even beyond the blade tips.
        const slices = r > 2 ? 9 : 5;
        const half = r / slices;
        for(let i=0; i<slices; i++){
            const offset = (i * 2 + 1 - slices) * half;
            const chord = Math.sqrt(r*r - offset*offset);
            const part=hub.axis==='y' ? [x+offset,y+hub.centre-origin,z,half,.11,chord]
                : hub.axis==='z' ? [x+offset,y-origin,z+hub.centre,half,chord,.11]
                : [x+hub.centre,y+offset-origin,z,.11,half,chord];
            parts.push(part.map(n=>+n.toFixed(3)));
        }
    }
    if(!parts.length) throw Error('Missing shell '+id);
    lines.push('  '+JSON.stringify(id)+': '+JSON.stringify(parts));
}
await writeFile('app/airrun/airframe-contact.json','{\n'+lines.join(',\n')+'\n}\n');
