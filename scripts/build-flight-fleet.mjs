// Build purpose-specific equipment and surface-following paint for each playable
// aircraft. All dimensions are in metres in the native skeleton's rest space.
import * as T from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { gzipSync } from 'node:zlib';
import { addWingCrest } from './airframe-crests.mjs';
import { fitShell } from './airframe-surface.mjs';
import { airframeProfile } from './airframe-profiles.mjs';
import { makeRotor } from './airframe-blades.mjs';

const catalog=JSON.parse(await readFile('public/models/catalog.json','utf8')).assets;
const designs=[
    ['cessna_skyhawk','#f1eee4','#be2938','#29394d','club','01',.09,['wheel spats', 'landing lights', 'steps']],
    // Hull paint, squadron colour, keyline, pattern, number, half-beam fitting limit, equipment.
    ['dhc2_beaver','#eee5c9','#ad392d','#312e2d','expedition','27',.092,['canoe', 'saddle', 'mooring']],
    ['stearman_model_75','#f7bf39','#204e77','#fbebc7','heritage','75',.105,['radial', 'bracing', 'exhaust stacks']],
    ['pitts_s2c','#b62739','#fdf1d9','#283947','checker','26',.13,['cowling', 'bracing', 'wheel spats']],
    ['extra_330lx','#f3eee1','#245d9c','#eb6734','flash','33',.13,['sighting frame', 'louvers', 'wheel spats']],
    ['p51d_mustang','#bac9cd','#b52e29','#213349','sprint','51',.11,['heat exchanger', 'dorsal fillet', 'exhaust stacks']],
    ['l39_albatros','#235b8e','#f3f2dc','#ff7230','trainer','39',.135,['side inlets', 'mirror', 'single exhaust']],
    ['f16_fighting_falcon','#173756','#efb535','#ffefc6','arrow','16',.123,['shoulders', 'mirror', 'single exhaust']],
    ['bush_stol_tundra','#e4dfb8','#346653','#c67433','expedition','08',.105,['tyres', 'work lights', 'cargo tray']],
    ['amphibious_twin_float','#e5e7dc','#247d89','#e69a53','tide','42',.082,['pontoon', 'mooring', 'roof']],
    ['canard_pusher_scout','#faf1d9','#276877','#dd7143','flash','09',.092,['camera', 'nose', 'wing fence']],
    ['twin_boom_cargo_scout','#bac2a9','#466455','#eca246','freight','24',.103,['container', 'support frame', 'cargo locks']],
    ['twin_engine_commuter','#e9e7da','#355b80','#be7850','tide','62',.088,['stairs', 'windows', 'nacelles']],
    ['firefighting_flying_boat','#f3c346','#b9382e','#333c45','rescue','28',.079,['outriggers', 'float supports', 'scoop']],
    ['delta_interceptor_jet','#234350','#79dad3','#ffb23e','kite','07',.115,['twin exhaust', 'intake', 'fin']],
    ['forward_swept_test_jet','#f1eee4','#ca2f47','#283a58','comet','29',.127,['twin exhaust', 'strakes', 'mirror']],
    ['autogyro_patrol','#f3cb60','#38545b','#c65635','expedition','12',.13,['camera', 'hoop', 'spats']],
    ['coaxial_utility_helicopter','#e3e4d1','#366b7b','#e2a342','freight','48',.112,['winch', 'intakes', 'rails']],
    ['rescue_helicopter','#e56635','#ece8ce','#314c5b','rescue','06',.093,['searchlight', 'winch', 'rescue basket']],
    ['sailplane','#f2f1e8','#247f86','#d7573b','sweep','73',.054,['raised tips', 'canopy', 'probe']],
    ['heavy_transport','#b3baab','#52665b','#dfa853','freight','84',.076,['nacelle collars', 'access panels', 'sponsons']],
    ['tiltrotor_rescue_vtol','#ece6cb','#c35236','#415865','rescue','52',.089,['searchlight', 'sponsons', 'centre section']],
];
const glyphs=['111101101101111','010110010010111','111001111100111','111001111001111','101101111001001','111100111001111','111100111101111','111001010010010','111101111101111','111101111001111'];
const vector=(x,y,z)=>new T.Vector3(x,y,z);
globalThis.FileReader=class { readAsArrayBuffer(blob){blob.arrayBuffer().then(data=>{this.result=data;this.onloadend?.()});} };

function buildParts(design,surface,fine,stations){
    const [id,,accent,keyline,,number,,equipment]=design;
    const {min,max,size}=surface, [span,height,length]=size;
    const u=Math.min(1.55,Math.max(.65,length/10)), root=new T.Group();
    const groups={enamel:[],metal:[],glass:[],ink:[]};
    const hardware='#58656a', alloy='#b7c0bb', rubber='#28343a';
    const mat=(name,props)=>new T.MeshStandardMaterial({name,vertexColors:true,...props});
    const materials={enamel:mat('Equipment enamel',{roughness:.52,metalness:.14}),metal:mat('Machined fittings',{roughness:.43,metalness:.52}),
        glass:mat('Optical lens',{roughness:.15,metalness:.45}),ink:mat('Aircraft registration',{roughness:.56,metalness:.12,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,side:T.DoubleSide})};
    function add(geometry,color,group,position,rotation){
        const g=geometry.index?geometry.toNonIndexed():geometry;
        if(rotation)g.applyQuaternion(rotation);
        if(position)g.translate(position.x,position.y,position.z);
        const p=g.getAttribute('position'), rgb=new T.Color(color), values=new Uint8Array(p.count*3);
        for(let i=0;i<p.count;i++){
            // All fittings stay within the certified exterior envelope.
            p.setXYZ(i,T.MathUtils.clamp(p.getX(i),min[0]+.002,max[0]-.002),T.MathUtils.clamp(p.getY(i),min[1]+.002,max[1]-.002),T.MathUtils.clamp(p.getZ(i),min[2]+.002,max[2]-.002));
            values.set([Math.round(rgb.r*255),Math.round(rgb.g*255),Math.round(rgb.b*255)],i*3);
        }
        g.deleteAttribute('uv');g.setAttribute('color',new T.Uint8BufferAttribute(values,3,true));groups[group].push(g);
    }
    function box(p,w,h,d,col,group='metal'){add(new T.BoxGeometry(w*u,h*u,d*u),col,group,p);}
    function rod(a,b,r,col=alloy,group='metal',r2=r){
        const axis=b.clone().sub(a);
        add(new T.CylinderGeometry(r2*u,r*u,axis.length(),fine?10:6),col,group,a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(vector(0,1,0),axis.normalize()));
    }
    const shift=(p,x,y,z)=>vector(p.x+x*u,p.y+y*u,p.z+z*u);
    function mount(t,frac,sign){
        const h=surface.hull(t), y=T.MathUtils.lerp(h.bottom,h.top,frac);
        const x=surface.side.sample(h.z,y) ?? h.width;
        return vector(sign*x,y,h.z);
    }
    function gills(t,sign,count){
        const p=mount(t,.56,sign);
        box(shift(p,sign*.025,0,0),.11,.29,.60,rubber);
        for(let i=0;i<count;i++){
            const a=shift(p,sign*.09,-.105,(i/(count-1)-.5)*.48);
            rod(a,shift(a,0,.21,.047),.019,alloy);
        }
    }
    function light(sign){
        const p=mount(.275,.18,sign), tip=shift(p,sign*.23,-.29,-.12),r=.14;
        rod(shift(p,-sign*.09,.08,0),tip,.054,hardware);
        rod(shift(tip,0,0,.11),shift(tip,0,-.045,-.13),r,hardware,'metal',r*.86);
        rod(shift(tip,0,-.045,-.13),shift(tip,0,-.052,-.156),r*.78,'#75b4bf','glass');
        if(fine)rod(shift(tip,0,-.052,-.156),shift(tip,0,-.054,-.168),r*.37,'#dbf2eb','glass');
    }
    function crown(t){
        const h=surface.hull(t);return vector(0,surface.top.sample(0,h.z) ?? h.top,h.z);
    }
    function exhaust(sign){
        const count=6;
        for(let i=0;i<count;i++){
            const p=mount(.215+i*.012,.54,sign), end=shift(p,sign*.17,-.048,.08);
            rod(shift(p,-sign*.055,0,0),end,.068,'#8c6f59');rod(end,shift(end,sign*.012,-.005,.01),.044,rubber);
        }
    }
    function tailCone(twin){
        let h;
        for(let t=.97;t>.63;t-=.012){
            h=surface.hull(t,true);
            if(h && h.width>span*.025)break;
        }
        if(!h)throw Error('Missing exhaust station on '+id);
        const y=(h.top+h.bottom)*.5;
        for(const sign of twin?[-1,1]:[0]){
            const r=Math.min(height*.1,h.width*(twin?.42:.81)), x=sign*r*.9, end=Math.min(max[2]-.09,h.z+.36*u);
            const center=vector(x,y,end);
            if(fine) {
                stations.nozzles??=[];
                stations.nozzles.push([x,y,end,r].map(v=>+v.toFixed(4)));
                // Concentric stepped ceramic liner, dark throat and six amber
                // igniter blocks. Keep the centre free for the running plume.
                for(let i=0;i<24;i++){
                    const a=i*Math.PI/12,c=Math.cos(a),s=Math.sin(a);
                    const tile=(rho,w,z,col)=>box(shift(center,c*r*rho/u,s*r*rho/u,z),w*r/u,w*r/u,.032,col);
                    tile(.84,.208,.014,i%3?'#687685':'#b5c6c8');
                    tile(.62,.144,.029,i%4?'#394554':'#ffa555');
                }
                rod(shift(center,0,0,.019),shift(center,0,0,.061),r/u*.31,hardware,'metal',r/u*.13);
            }
            rod(vector(x,y,h.z-.45*u),center,r/u*1.05,hardware,'metal',r/u);
            rod(center,shift(center,0,0,.018),r/u*.75,rubber);
            const n=fine?16:8;
            for(let i=0;i<n;i++){
                const a=i*Math.PI*2/n,p=vector(x+Math.cos(a)*r,y+Math.sin(a)*r,end);
                rod(vector(x+Math.cos(a)*r*1.08,y+Math.sin(a)*r*1.08,h.z-.20*u),p,.018,alloy);
            }
        }
    }
    function hoist(){
        const pc=mount(.44,.73,1), tip=shift(pc,.34,.015,.08);
        rod(shift(pc,-.08,0,-.22),tip,.05);rod(shift(pc,-.08,0,.26),tip,.05);
        rod(shift(tip,0,0,-.17),shift(tip,0,0,.17),.145,accent,'enamel');
        for(const z of [-.17,.17])rod(shift(tip,0,0,z-.02),shift(tip,0,0,z+.02),.17,hardware);
        rod(tip,shift(tip,0,-.31,0),.016);box(shift(tip,0,-.32,0),.07,.085,.05,alloy);
    }
    function brace(sign){
        const chord=wingLine(.55);
        if(!chord)return;
        const top=vector(sign*span*.275,chord.y-.07*u,chord.z), foot=shift(mount(.46,.37,sign),0,-.1,.05);
        rod(foot,top,.019,hardware);
        if(fine)rod(shift(foot,0,0,.34),shift(top,0,0,-.26),.012,alloy);
    }
    function wingLine(fraction){
        const x=span*fraction*.5;
        let best=[],line=[];
        for(let i=8;i<=82;i++){
            const z=min[2]+length*i/100,y=surface.top.sample(x,z);
            if(y!==undefined)line.push({z,y});else{if(line.length>best.length)best=line;line=[];}
        }
        if(line.length>best.length)best=line;
        if(best.length<4)return null;
        const mid=best[Math.floor(best.length*.48)];
        return {x,...mid,chord:best.at(-1).z-best[0].z};
    }
    if(fine && equipment.includes('twin exhaust')){
        const tip=wingLine(.96)??wingLine(.91);
        if(!tip)throw Error('Missing wing station on '+id);
        stations.wingtip=[tip.x,tip.y,tip.z].map(v=>+v.toFixed(4));
    }
    function cockpitWindows() {
        const eye=surface.eye;
        if(!eye)return;
        const cabinWidth=surface.hull(.26).width;
        const sample=(x,y)=>{
            const depth=surface.front.sample(x,y);
            return depth===undefined ? null : vector(x,y,-depth-.038*u);
        };
        const low=eye.y-.27*u, high=eye.y+.17*u;
        for(const sign of [-1,1]){
            const pane=(s,t)=>{
                const width=cabinWidth*(.73-.14*t),x=sign*(.035*u+width*s);
                return sample(x,low+(high-low)*t+s*.065*u);
            };
            const pts=[], cols=fine?8:4, rows=fine?5:3;
            for(let ix=0;ix<cols;ix++)for(let iy=0;iy<rows;iy++){
                const a=pane(ix/cols,iy/rows), b=pane(ix/cols,(iy+1)/rows);
                const c=pane((ix+1)/cols,(iy+1)/rows), d=pane((ix+1)/cols,iy/rows);
                if(!a||!b||!c||!d || Math.max(a.z,b.z,c.z,d.z)-Math.min(a.z,b.z,c.z,d.z)>.6*u)continue;
                for(const v of sign>0?[a,b,c,a,c,d]:[a,c,b,a,d,c])pts.push(...v.toArray());
            }
            if(!pts.length)continue;
            const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pts,3));g.computeVertexNormals();
            add(g,'#284e61','glass');
            // The rubber seals and wiper follow the same fitted shell as the glass.
            for(let edge=0;edge<4;edge++)for(let k=0;k<6;k++){
                const at=f=>edge<2?pane(edge,f):pane(f,edge-2);
                const a=at(k/6),b=at((k+1)/6);
                if(a&&b&&a.distanceTo(b)<.65*u)rod(a,b,.022,hardware);
            }
            if(fine){const a=pane(.70,.10),b=pane(.24,.48);if(a&&b)rod(shift(a,0,0,-.025),shift(b,0,0,-.025),.016,rubber);}
        }
    }
    if(['rescue_helicopter','coaxial_utility_helicopter','heavy_transport','tiltrotor_rescue_vtol','firefighting_flying_boat','twin_engine_commuter'].includes(id))cockpitWindows();
    // Only use projected hull stations on aircraft with an uninterrupted
    // centre section. Float, pontoon and wing hardware has measured anchors.
    if(equipment.includes('mirror')){
        const p=crown(.30);
        for(const s of [-1,1])rod(shift(p,s*.10,0,0),shift(p,s*.065,.085,0),.017,hardware);
        box(shift(p,0,.085,0),.17,.052,.04,alloy);
    }
    if(equipment.includes('winch'))hoist();
    if(equipment.includes('twin exhaust'))tailCone(true);
    if(equipment.includes('single exhaust'))tailCone(false);
    if(id==='autogyro_patrol')light(-1);
    for(const side of [-1,1]){
        if(id==='extra_330lx')gills(.26,side,fine?7:3);
        if(id==='pitts_s2c')brace(side);
        if(id==='p51d_mustang'||id==='stearman_model_75')exhaust(side);
    }
    airframeProfile({design,surface,fine,add,wingLine});

    // Race numerals are individually projected onto the voxel steps. They stay
    // on the wing when viewed from the pilot's chase camera.
    if(!['autogyro_patrol','coaxial_utility_helicopter','rescue_helicopter'].includes(id)){
        const line=wingLine(.58);
        if(line){
            addWingCrest(id,line,surface.top,add,accent,keyline);
            const cell=Math.min(line.chord*.128,span*.020), vertices=[];
            for(let digit=0;digit<2;digit++)for(let j=0;j<15;j++){
                if(glyphs[Number(number[digit])][j]!=='1')continue;
                const x=-line.x+(digit*4+j%3-3.5)*cell,z=line.z+(Math.floor(j/3)-2.5)*cell;
                const corners=[[x,z],[x,z+cell],[x+cell,z+cell],[x+cell,z]].map(([xx,zz])=>[xx,surface.top.sample(xx,zz),zz]);
                if(corners.some(p=>p[1]===undefined)||Math.max(...corners.map(p=>p[1]))-Math.min(...corners.map(p=>p[1]))>cell*.8)continue;
                for(const index of [0,1,2,0,2,3]){const [xx,yy,zz]=corners[index];vertices.push(xx,yy+.011*u,zz);}
            }
            if(vertices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.computeVertexNormals();add(g,keyline,'ink');}
        }
    }
    for(const [name,parts] of Object.entries(groups)){
        if(!parts.length)continue;
        const geometry=mergeGeometries(parts,false), mesh=new T.Mesh(geometry,materials[name]);
        mesh.name=id+'_'+name;root.add(mesh);
    }
    for(const hub of surface.hubs)root.add(makeRotor(hub,id,accent,fine));
    return root;
}

const directory='public/flight-fleet';await mkdir(directory,{recursive:true});const manifest={};
for(const spec of designs){
    const [id,body,accent,trim,pattern,number,beam,kits]=spec;
    const meta=catalog.find(m=>m.id===id), surface=await fitShell(meta,beam);
    const stations={};
    for(const fine of [true,false]){
        const scene=buildParts(spec,surface,fine,stations);
        const glb=await new GLTFExporter().parseAsync(scene,{binary:true});
        await writeFile(directory+'/'+id+(fine?'':'-far')+'.glb.gz',gzipSync(Buffer.from(glb),{level:9}));
    }
    manifest[id]={body,accent,trim,pattern,number,kits,...stations};
    console.log(id,kits.join(', '));
}
await writeFile('app/airrun/fleet-manifest.json',JSON.stringify(manifest,null,2)+'\n');
