// Secondary airframe forms, drawn in the local metre grid of each supplied
// hull. +Z points aft. Keep equipment off moving surfaces and leave the
// native rig, collision shape and parking points in charge of the aircraft.
import * as T from 'three';
const V=(x,y,z)=>new T.Vector3(x,y,z);
const sides=[-1,1];
const coal='#1c2a39',zinc='#72848b',rim='#d3dcca',leather='#884926',copper='#d08743',orange='#ef6732';
const lamp='#dbfcff',ocean='#286778';
export function airframeProfile({design,surface,fine,add,wingLine}){
    const [id,base,paint,trim,,number]=design;
    const {min,max,size,side,top}=surface;
    const box=(x,y,z,w,h,d,c=base,m='enamel')=>add(new T.BoxGeometry(w,h,d),c,m,V(x,y,z));
    function strut(a,b,r,c=zinc,r2=r,m='metal'){
        const axis=b.clone().sub(a);
        if(axis.lengthSq()<1e-8)return;
        const g=new T.CylinderGeometry(r2,r,axis.length(),fine?8:5);
        add(g,c,m,a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(V(0,1,0),axis.normalize()));
    }
    function path(list,r,c=trim){
        for(let i=1;i<list.length;i++)strut(V(...list[i-1]),V(...list[i]),r,c);
    }
    // Each station is [z,y,half-width,half-height,optional centre offset,band colour].
    // A chamfered section has a defined chine and a flat upper surface in silhouette.
    function loft(x,stations,tint,m='enamel') {
        const section=[[1,.44],[.64,1],[-.64,1],[-1,.44],[-1,-.44],[-.64,-1],[.64,-1],[1,-.44]];
        const rings=stations.map(([z,y,w,h,dx=0])=>section.map(([s,t])=>[x+w*s+dx,y+h*t,z]));
        const coords=new Map();
        function face(color,a,b,c) {
            const arr=coords.get(color)??[];
            arr.push(...a,...b,...c);coords.set(color,arr);
        }
        for(let k=1;k<rings.length;k++){
            const a=rings[k-1], b=rings[k], col=stations[k][5]??tint;
            for(let j=0;j<8;j++){
                const n=(j+1)%8;
                face(col,a[j],a[n],b[j]);face(col,b[j],a[n],b[n]);
            }
        }
        for(let i=1;i<7;i++){
            face(stations[1][5]??tint,rings[0][0],rings[0][i+1],rings[0][i]);
            face(tint,rings.at(-1)[0],rings.at(-1)[i],rings.at(-1)[i+1]);
        }
        for(const [color,arr] of coords) {
            const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(arr,3));
            g.computeVertexNormals();add(g,color,m);
        }
    }
    function pad(sign,y,z,d,w,c) {
        const x=side.sample(z,y);
        if(x===undefined)return;
        box(sign*x,y,z,w,.095,d,c);
        if(fine)for(const end of sides)box(sign*(x+w*.45),y+.05,z+end*d*.31,.024,.024,.066,rim,'metal');
    }
    function hatch(sign,z,y,w,h,col=paint) {
        const bezel=side.sample(z,y);if(bezel===undefined)return;
        const x=sign*bezel;
        box(x,y,z,.115,h,w,coal,'metal');
        box(x+sign*.061,y,z,.025,h*.81,w*.94,col);
        box(x+sign*.082,y+h*.21,z,.026,h*.18,w*.82,trim);
        if(fine){
            box(x+sign*.095,y-.03,z+w*.31,.025,.036,w*.18,rim,'metal');
            for(const f of sides)for(const t of sides)
                box(x+sign*.066,y+f*h*.34,z+t*w*.4,.025,.035,.042,zinc,'metal');
        }
    }
    // The pilot and wing centre are in different vertical planes on several
    // floatplanes. Bridge the actual centre section rather than extending a
    // strut to a projected box that could be the landing gear.
    function shoulder(z0,z1,h,beam,upper,racing=false){
        const length=z1-z0,y=h+(upper-h)*.5;
        loft(0,[[z0-.26,h,.27,.065],[z0+.06,y,.51,(upper-h)*.5+.07,0,paint],
            [z1-.08,y,.52,(upper-h)*.5+.04],[z1+.34,h,.3,.07]],base);
        loft(0,[[z0-.13,upper-.08,beam*.75,.06],[z0+.15,upper-.075,beam,.118,0,paint],
            [z1-.23,upper-.11,beam,.105],[z1+.08,upper-.12,beam*.81,.035]],base);
        for(const s of sides){
            box(s*.38,upper+.025,z0+length*.37,.078,.045,length*.65,racing?trim:paint);
            if(fine)for(let k=0;k<4;k++)
                box(s*.525,y,z0+length*(.47+k*.075),.032,(upper-h)*.42,.07,coal);
        }
    }
    function fence(fraction,rise,chordScale,slant,colour=paint) {
        const wing=wingLine(fraction);if(!wing)return;
        const d=wing.chord*chordScale;
        for(const s of sides){
            const x=s*wing.x,y=wing.y-.055,z=wing.z;
            const p=[[0,y,z-d*.54],[0,y,z+d*.54],[slant,y+rise,z+d*.61],[slant,y+rise,z+d*.37],[slant*.45,y+rise*.35,z]];
            const points=[];
            const at=(j,face)=>V(x+s*p[j][0]+face*.026,p[j][1],p[j][2]);
            const tri=(a,b,c)=>points.push(...a.toArray(),...b.toArray(),...c.toArray());
            for(let j=1;j<4;j++)for(const face of sides){
                const order=face>0?[j+1,j]:[j,j+1];
                tri(at(0,face),at(order[0],face),at(order[1],face));
            }
            for(let j=0;j<5;j++) {
                const n=(j+1)%5;
                tri(at(j,-1),at(n,1),at(j,1));tri(at(j,-1),at(n,-1),at(n,1));
            }
            const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals();
            add(g,colour,'ink');
            strut(at(2,1),at(3,1),.036,trim);
            if(fine)strut(at(4,-1),at(3,-1),.022,rim);
        }
    }
    function tipShell(fraction,scale,colour) {
        const wing=wingLine(fraction);if(!wing)return;
        for(const s of sides) {
            const z=wing.z,y=wing.y-.09;
            loft(s*wing.x,[[-1.09,.031],[-.79,.13],[-.62,.16],[-.48,.16],[.34,.134],[.83,.085],[1.14,.012]]
                .map(([dz,w],i)=>[z+dz*scale,y+dz*.014,w*scale,w*.82*scale,0,i===3?trim:i===5?base:colour]),colour);
        }
    }
    function hoop(x,y,z,r,tube,color,axis='z'){
        const g=new T.TorusGeometry(r,tube,fine?6:4,fine?16:10);
        if(axis==='x')g.rotateY(Math.PI/2);
        if(axis==='y')g.rotateX(Math.PI/2);
        add(g,color,'metal',V(x,y,z));
    }
    function light(x,y,z,r) {
        strut(V(x,y,z+.09),V(x,y,z),r,coal,r*.95);
        strut(V(x,y,z),V(x,y,z-.021),r*.84,lamp,r*.68,'glass');
        if(fine)hoop(x,y,z,r*.91,r*.084,rim);
    }
    function cylinder(x,y,z,r,length,c,tint) {
        const steps=[[-.51,.67],[-.44,.96],[-.38,1],[-.32,1],[.17,1],[.37,.78],[.5,.20]];
        loft(x,steps.map(([k,a],i)=>[z+k*length,y,r*a,r*a,0,i===2?tint:i===4?c:i===5?zinc:c]),c);
        if(fine)for(const s of sides)for(let j=0;j<3;j++)
            box(x+s*r*.985,y,z+length*(.035+j*.053),.038,r*.55,length*.025,coal);
    }
    function baggage(s,x,y,z,size=1) {
        const w=.40*size,d=1.22*size,h=.33*size;
        box(s*x,y-h*.5,z,w+.07,.06,d+.11,zinc,'metal');
        box(s*x,y,z,w,h,d,leather);
        box(s*x,y+h*.44,z,w+.016,h*.25,d+.02,copper);
        for(const e of sides) {
            const k=z+e*d*.31;
            box(s*x,y,k,w+.036,h+.039,.083,coal);
            if(fine){
                box(s*(x+w*.5+.027),y,k,.039,.14,.105,rim,'metal');
                box(s*(x+w*.5+.048),y,k,.014,.071,.066,leather);
            }
        }
        strut(V(s*(x-w*.47),y-h*.5,z-d*.42),V(0,y,z-d*.42),.044);
        strut(V(s*(x-w*.47),y-h*.5,z+d*.42),V(0,y,z+d*.42),.044);
    }
    function hatchRoof(t,d,w,height,colour) {
        const z=min[2]+size[2]*t,y=top.sample(0,z);
        if(y===undefined)return;
        loft(0,[[z-d*.63,y-.04,w*.4,.055],[z-d*.37,y,w,height],[z+d*.32,y,w,height*.86],[z+d*.58,y-.06,w*.51,.092]],colour);
        if(fine) for(const s of sides)box(s*w*.59,y+height*.94,z,.045,.03,d*.58,trim);
    }
    function rescuePod(x,y,z,d,r){
        loft(x,[[z-d*.54,y+.05,.062,.069],[z-d*.40,y,r*.94,r,0,paint],[z-d*.24,y,r,r,0,base],
            [z+d*.25,y,r,r,0,paint],[z+d*.40,y,r*.84,r*.8,0,base],[z+d*.52,y+.04,.03,.04,0,paint]],paint);
        for(const s of sides) {
            const at=z+s*d*.25;
            hoop(x,y,at,r*.98,.034,coal);
            strut(V(x,y+r,at),V(0,y+r+.36,at),.044,rim);
        }
    }
    function ropeRack(x,y,z,length) {
        const side=Math.sign(x);
        for(const up of [0,.195]) strut(V(x,y+up,z-length/2),V(x,y+up,z+length/2),.031,trim);
        for(const end of sides)strut(V(x,y-.05,z+length*end*.5),V(x,y+.20,z+length*end*.5),.031,rim);
        hoop(x+side*.055,y+.069,z,.21,.056,orange,'x');
        for(const i of sides)box(x+side*.053,y+.07+i*.21,z,.12,.11,.081,rim);
    }
    function gate(s,x,y,z,length) {
        const foot=x*s;
        for(const v of sides){
            const k=z+v*length*.44;
            path([[foot,y+.27,k],[foot+s*.08,y,k],[foot+s*.28,y-.19,k],[foot+s*.65,y-.19,k]],.045,zinc);
            strut(V(0,y+.26,k),V(foot,y+.26,k),.044,rim);
        }
        for(const q of [.29,.45,.60])box(foot+s*q,y-.18,z,.097,.052,length,coal,'metal');
        box(foot+s*.66,y-.2,z,.047,.071,length,paint);
    }
    function rescueBasket(s,x,y,z,d,load){
        gate(s,x,y,z,d);
        const w=.545;
        for(const t of sides) {
            const k=s*(x+w*.19+.27+t*w*.49);
            for(let i=0;i<3;i++)box(k,y-.137+i*.21,z,.041,.047,d,t===1?orange:zinc);
            for(let i=0;i<7;i++)box(k,y+.067,z+d*(i/6-.5),.032,.46,.038,t===1?rim:coal);
        }
        for(const t of sides)box(s*(x+w*.19+.27),y+.279,z+t*d*.5,w,.048,.043,orange);
        if(load)for(const t of sides){
            box(s*(x+.36),y+.025,z+t*d*.23,w*.84,.33,d*.43,t===1?paint:base);
            box(s*(x+.36),y+.035,z+t*d*.23,w*.89,.35,.058,coal);
        }
    }
    function fenders(x,y,z,r,d,col){
        for(const s of x===0?[1]:sides){
            loft(s*x,[[z-d*.58,y-.04,r*.12,.06],[z-d*.4,y,r,.14],[z-.04,y+.045,r*1.09,.22],
                [z+d*.18,y+.025,r*.97,.175],[z+d*.6,y-.025,r*.16,.048]],col);
            if(fine)strut(V(s*x,y+.244,z-.12),V(s*x,y+.176,z+d*.21),.025,paint);
        }
    }
    function stitching(x,y,z,t){
        for(const s of sides) {
            path([[s*x,y,z],[s*x*.85,y+.16,z+.14],[s*x*.83,y+.22,z+t-.15],[s*x,y,z+t]],.025,rim);
            if(fine)for(let i=0;i<=6;i++)box(s*x,y,z+i*t/6,.047,.026,.027,coal);
        }
    }
    function cowl(z,y,r,tint,depth=.36){
        hoop(0,y,z,r,.062,tint);
        hoop(0,y,z+depth,r,.042,zinc);
        const count=fine?16:9;
        for(let i=0;i<count;i++){
            const a=i/count*2*Math.PI,x=r*Math.cos(a),h=y+r*Math.sin(a);
            strut(V(x,h,z),V(x,h,z+depth),.028,trim);
            if(fine)strut(V(x,h,z),V(x,h,z-.067),.026,rim);
        }
    }
    // Each outline is designed around the measured centre section, wheel
    // centres, float deck, fairing and tail position of this specific hull.
    switch(id) {
        case 'cessna_skyhawk': {
            // White wheel spats with split crimson cuffs and leading lamps.
            fenders(1.04,-.983,-.08,.196,.95,base);
            fenders(0,-1.045,-2.52,.163,.78,base);
            for(const s of sides){
                const line=wingLine(.73);
                if(line) {
                    box(s*line.x,1.017,-1.238,.53,.152,.17,trim);
                    for(const dx of [-.106,.106])light(s*line.x+dx,1.017,-1.334,.058);
                }
                // Folded step, door pull, cowl gills and lower stripe.
                path([[s*.49,-.24,-1.25],[s*.75,-.49,-1.25],[s*.75,-.49,-.48],[s*.49,-.25,-.48]],.036,zinc);
                box(s*.754,-.475,-.87,.183,.055,.80,coal);
                pad(s,.126,-.69,.238,.064,trim);
                for(let k=0;k<4;k++)pad(s,.184,-3.06+k*.102,.063,.054,coal);
                path([[s*.564,.18,-2.65],[s*.543,.26,-3.035],[s*.36,.27,-3.45]],.017,paint);
            }
            hatchRoof(.662,.33,.099,.12,rim);
            break;
        }
        case 'dhc2_beaver':
            // A ribbed cedar canoe in padded saddles on the left pontoon.
            loft(-1.44,[[-3.02,-.99,.022,.048],[-2.57,-1.11,.216,.139],[-1.8,-1.14,.29,.166],[-.6,-1.14,.29,.166],
                [.25,-1.09,.186,.147],[.74,-.96,.022,.046]],leather);
            for(const s of sides) {
                path([[-1.44,-.944,-3.02],[-1.44+s*.294,-.993,-1.8],[-1.44+s*.294,-.993,-.6],[-1.44,-.91,.74]],.043,copper);
                const z=-1.24+s*.69;
                box(-1.44,-1.322,z,.68,.12,.14,coal);
                box(-1.44,-1.128,z,.603,.328,.058,trim);
                for(const t of sides)strut(V(-1.44+t*.24,-1.35,z),V(-1.44+t*.24,-1.64,z),.042,zinc);
            }
            baggage(1,1.38,-1.232,-1.19,1.13);
            ropeRack(1.41,-1.433,-2.37,.80);
            cowl(-3.39,.034,.609,paint,.28);
            break;
        case 'stearman_model_75':
            cowl(-3.06,.075,.671,paint,.37);
            for (const s of sides) {
                for(const end of sides){
                    const a=V(s*.48,.21,-.79+end*.34),b=V(s*3.52,1.8,-.79-end*.48);
                    strut(a,b,.014,coal);
                    strut(V(s*3.49,-.26,-.79+end*.5),V(s*.92,1.76,-.79-end*.48),.017,rim);
                }
                strut(V(s*.39,-.35,-1.21),V(s*1.02,-.9,-1.08),.056,paint);
                hoop(s*1.108,-1.09,-1.08,.166,.032,copper,'x');
            }
            for(const z of [-.47,.61]){
                hoop(0,.514,z,.325,.044,leather,'y');
                path([[-.27,.51,z-.21],[-.17,.78,z-.29],[.17,.78,z-.29],[.27,.51,z-.21]],.028,trim);
            }
            break;
        case 'pitts_s2c':
            cowl(-2.112,.062,.493,coal,.24);
            fenders(.78,-.778,-.83,.177,.91,base);
            for(const s of sides){
                for(const x of [1.96,2.05])strut(V(s*x,-.198,-.38),V(s*x,1.31,-.76),.034,coal);
                path([[s*.45,.12,-1.33],[s*.86,1.25,-.75],[s*.42,.38,-.13]],.042,paint);
                pad(s,.08,.59,.37,.083,trim);
            }
            fence(.902,.225,.976,.075,base);
            break;
        case 'extra_330lx':
            fenders(.89,-.845,-1.14,.197,.91,base);
            fence(.931,.36,1.06,.091,trim);
            for(const s of sides){
                // Aerobatic sighting frame on the outer wing.
                const f=wingLine(.78);if(!f)continue;
                const x=s*f.x,y=f.y,z=f.z;
                path([[x,y,z-.21],[x,y+.215,z-.04],[x,y,z+.205]],.021,paint);
                strut(V(x-.13,y+.17,z-.04),V(x+.13,y+.17,z-.04),.019,trim);
                pad(s,.138,-2.13,.42,.042,paint);
            }
            break;
        case 'p51d_mustang':
            // Heat exchanger below the belly and a low racing dorsal fillet.
            loft(0,[[-.31,-.62,.26,.22],[-.16,-.731,.386,.34,0,paint],[.8,-.69,.38,.331],
                [1.52,-.535,.282,.22],[2.02,-.21,.13,.129]],base);
            box(0,-.819,-.232,.54,.28,.132,coal);
            if(fine)for(let j=-3;j<=3;j++)box(j*.069,-.817,-.303,.014,.232,.014,zinc);
            loft(0,[[1.29,.4,.19,.17],[2.25,.426,.14,.173],[3.86,.624,.084,.42]],base);
            for(const s of sides)hatch(s,1.98,.271,.57,.28,trim);
            break;
        case 'l39_albatros':
            tipShell(.942,1.29,paint);
            for(const s of sides){
                loft(s*.691,[[-1.92,.19,.17,.32],[-1.75,.19,.249,.348,0,paint],
                    [-.05,.16,.22,.36],[.81,.068,.09,.23]],base);
                box(s*.744,.194,-1.933,.208,.39,.069,coal);
                if(fine)for(const dz of [0,.14,.28,.42])box(s*.915,.32,-1.19+dz,.062,.157,.058,trim);
            }
            hatchRoof(.639,.93,.163,.15,trim);
            break;
        case 'f16_fighting_falcon':
            // Demonstration team: wraparound blue shoulders, ivory
            // dorsal saddle and high visibility outside wing vanes.
            for(const s of sides){
                loft(s*.67,[[-3.26,.08,.091,.09],[-1.87,.23,.32,.258,0,paint],
                    [1.19,.192,.38,.30],[2.94,.16,.17,.198,0,trim],[4.52,.021,.091,.09]],paint);
                for(let i=0;i<3;i++)pad(s,.298,2.51+i*.154,.084,.099,trim);
            }
            hatchRoof(.59,2.28,.268,.217,base);
            fence(.849,.53,.81,.13,paint);
            break;
        case 'bush_stol_tundra':
            shoulder(-2.08,-.28,2.25,.93,2.91);
            for(const s of sides){
                // Distinctive tundra tyres, overwing work lamps, fire-orange hubs.
                hoop(s*1.314,.535,-.80,.342,.059,trim,'x');
                strut(V(s*1.166,.535,-.8),V(s*1.366,.535,-.8),.225,coal,.19);
                strut(V(s*1.36,.535,-.8),V(s*1.397,.535,-.8),.131,copper);
                light(s*1.24,2.804,-2.12,.109);
                path([[s*.49,2.39,-.38],[s*1.43,2.83,-1.31],[s*.46,2.31,-1.99]],.044,rim);
                hatch(s,.66,1.77,.626,.49,paint);
            }
            baggage(-1,.706,1.62,.80,.92);
            gate(1,.63,1.092,-1.72,1.10);
            break;
        case 'amphibious_twin_float':
            shoulder(-2.03,.16,2.282,.98,2.904);
            for(const s of sides){
                cylinder(s*3.2,2.75,-2.28,.463,2.19,base,paint);
                ropeRack(s*1.54,.732,.745,1.56);
                for(const z of [-2.16,.03,1.37])
                    strut(V(s*1.55,.46,z),V(s*.58,1.46,z+.118),.056,trim);
                for(let i=0;i<4;i++)box(s*1.407,.772,-3.057+.199*i,.57,.061,.056,coal);
            }
            tipShell(.937,.83,paint);
            break;
        case 'canard_pusher_scout':
            fence(.916,.537,1.24,.15,paint);
            for(const s of sides){
                loft(s*2.19,[[.368,1.9,.25,.165],[.92,1.896,.174,.18,0,trim],
                    [2.87,1.866,.129,.14],[3.875,1.82,.14,.17]],paint);
                strut(V(s*.59,1.6,-.219),V(s*2.2,1.89,.926),.068,coal);
            }
            // A suspended three-axis survey camera and sun hood.
            strut(V(0,1.47,-3.22),V(0,1.046,-3.22),.176,trim,.211);
            box(0,1.094,-3.219,.523,.385,.454,coal);
            light(0,1.076,-3.504,.152);
            break;
        case 'twin_boom_cargo_scout':
            // A corrugated, detachable express freight container.
            loft(0,[[-.21,1.68,.646,.57],[.21,1.708,.869,.679,0,trim],
                [1.622,1.746,.83,.636],[2.166,1.9,.618,.451,0,paint]],base);
            for(const s of sides) {
                for(let i=0;i<7;i++)box(s*.855,1.53,.24+i*.203,.071,.808,.044,paint);
                box(s*.856,1.184,.91,.098,.093,1.63,trim,'metal');
                for(const z of [.28,1.51]) {
                    box(s*.922,1.211,z,.056,.163,.119,coal,'metal');
                    box(s*.955,1.22,z,.026,.086,.058,copper,'metal');
                }
                cylinder(s*2.2,1.95,.016,.397,2.209,base,trim);
                loft(s*2.2,[[.92,2.02,.27,.19],[2,1.97,.17,.16],
                    [4.96,1.88,.136,.145],[5.66,1.807,.102,.127]],paint);
            }
            break;
        case 'twin_engine_commuter':
            for(const s of sides) {
                cylinder(s*3.2,1.619,-3.36,.48,2.36,base,trim);
                hatch(s,.893,1.603,.759,1.035,paint);
                for(let i=0;i<4;i++)pad(s,1.322,2.119+i*.434,.27,.066,paint);
            }
            hatchRoof(.566,1.561,.26,.152,base);
            fence(.947,.527,.894,.24,paint);
            break;
        case 'firefighting_flying_boat':
            shoulder(-2.21,.177,2.501,1.11,2.93,true);
            for(const s of sides) {
                cylinder(s*3.2,2.75,-2.38,.475,2.07,base,paint);
                // Outrigger float supports, two reinforced diagonals per side.
                for(const z of [-1.746,-.789]){
                    strut(V(s*7.76,.591,z),V(s*7.738,3.009,-1.264),.066,paint);
                    strut(V(s*7.76,.591,z),V(s*6.931,2.994,-1.354),.048,zinc);
                }
                rescuePod(s*1.064,.862,.244,3.095,.297);
                pad(s,1.387,-3.734,1.038,.128,paint);
            }
            break;
        case 'delta_interceptor_jet':
            for(const s of sides){
                loft(s*.883,[[-2.825,1.828,.183,.184],[-1.792,1.836,.395,.355,0,trim],
                    [1.818,1.716,.523,.402],[4.045,1.717,.459,.331],[5.118,1.806,.106,.188]],base);
                for(let i=0;i<5;i++)box(s*1.071,2.106,-1.041+i*.19,.325,.068,.078,coal);
                path([[s*.952,2.059,-2.24],[s*1.276,2.076,.88],[s*.933,2.056,3.26]],.041,paint);
            }
            fence(.92,.693,.935,.16,paint);
            break;
        case 'forward_swept_test_jet':
            fence(.92,.584,.951,-.119,paint);
            for(const s of sides){
                loft(s*.793,[[-2.351,1.819,.166,.161],[-1.004,1.777,.294,.321,0,base],
                    [1.84,1.793,.396,.311,0,trim],[4.171,1.832,.162,.177]],paint);
                // Shoulder strakes sweep opposite the main foil.
                loft(s*.913,[[-2.808,1.76,.072,.058],[-1.144,1.83,.615,.108,0,paint],
                    [.459,1.747,.926,.112],[1.403,1.668,.16,.11]],base);
            }
            break;
        case 'autogyro_patrol':
            fenders(.9,.443,.481,.175,.866,paint);
            fenders(0,.438,-1.93,.134,.685,base);
            for(const s of sides){
                path([[s*.497,1.957,.377],[s*.305,3.074,.229],[0,3.813,.017]],.068,paint);
                path([[s*.39,1.4,-1.563],[s*.661,1.204,-1.117],[s*.69,1.205,-.239],[s*.543,1.547,-.066]],.043,zinc);
            }
            hoop(0,1.75,1.204,1.126,.049,base);
            for(const s of sides)strut(V(s*.575,1.50,.076),V(s*1.118,1.75,1.204),.039,paint);
            break;
        case 'coaxial_utility_helicopter':
            for(const s of sides) {
                cylinder(s*.634,2.72,-.38,.351,2.12,base,trim);
                rescuePod(s*1.216,.566,-.236,3.77,.184);
                path([[s*.976,2.119,-.797],[s*1.176,2.306,-1.327],[s*1.274,1.189,-1.376]],.035,zinc);
            }
            rescueBasket(-1,1.062,.719,-.358,1.774,true);
            break;
        case 'rescue_helicopter':
            rescueBasket(1,1.118,.774,-.101,2.246,false);
            baggage(-1,1.214,1.314,-.17,1.186);
            for(const s of sides) {
                rescuePod(s*1.462,.551,-.516,4.023,.162);
                cylinder(s*.634,3.005,.436,.326,2.081,base,paint);
                path([[s*1.05,1.68,-1.29],[s*1.261,1.45,-1.95],[s*.722,1.213,-2.432]],.053,trim);
            }
            strut(V(0,1.223,-2.614),V(0,.823,-2.614),.111,zinc);
            cylinder(0,.851,-2.628,.244,.488,trim,paint);
            light(0,.845,-2.922,.18);
            break;
        case 'sailplane':
            for(const s of sides) {
                // Feathered raised tips taper through three chords.
                loft(s*10.77,[[-.43,1.53,.094,.055],[-.159,1.689,.162,.234,0,trim],[.07,1.834,.10,.373],[.262,1.977,.035,.061]],paint);
                strut(V(s*10.74,1.591,-.39),V(s*10.756,2.16,.046),.03,trim);
                pad(s,1.23,-2.041,.441,.063,trim);
            }
            stitching(.182,1.732,-3.268,.681);
            break;
        case 'heavy_transport':
            // Four nacelles with individual thermal bands. Two cargo fairings
            // use different access panels and leave the rear ramp unobstructed.
            for(const s of sides){
                for(const x of [4.60,8.80]){
                    cylinder(s*x,3.45,-3.427,.824,4.365,paint,trim);
                    light(s*x,3.257,-5.714,.173);
                    for(let j=0;j<4;j++)box(s*x,4.263,-3.72+j*.317,.579,.124,.13,coal);
                }
                loft(s*1.808,[[-4.71,2,.14,.228],[-3.699,2,.575,.537,0,trim],
                    [.619,2,.595,.546],[2.812,2.01,.117,.086]],paint);
                for(let i=0;i<7;i++)box(s*2.393,1.928,-3.34+i*.573,.052,.49,.067,zinc);
                hatch(s,3.993,2.416,1.086,1.564,s===1?base:paint);
            }
            hatchRoof(.544,2.89,.648,.326,paint);
            break;
        case 'tiltrotor_rescue_vtol':
            shoulder(-.881,1.231,2.338,1.371,3.012,true);
            for(const s of sides) {
                loft(s*1.13,[[-3.09,1.364,.147,.146],[-2.029,1.286,.546,.418,0,paint],
                    [.921,1.275,.592,.425],[2.518,1.39,.145,.15,0,paint]],base);
                // Tie the forward brace to the leading edge and to the
                // cabin roof. The stock grey bar ended short at both ends.
                loft(s*1.676,[[-1.467,2.895,.135,.069],[-1.188,2.862,.641,.123,0,paint],
                    [-.778,2.89,.928,.137],[-.495,2.913,.867,.109]],base);
                strut(V(s*.72,2.337,-1.774),V(s*1.243,2.884,-1.379),.071,trim);
                for(const x of [2.751,4.733]){
                    const y=top.sample(s*x,-.021)??3;
                    box(s*x,y,-.021,.381,.113,.925,trim);
                    for(let k=0;k<4;k++)box(s*x,y+.062,-.25+.157*k,.308,.054,.075,coal);
                }
                light(s*1.013,1.309,-3.18,.155);
                path([[s*1.061,1.302,-3.094],[s*.684,1.28,-3.752],[s*.573,1.489,-4.443]],.041,zinc);
            }
            break;
        default:throw Error('No airframe drawing for '+id);
    }
    // Flush service covers with quarter-turn catches on a measured portion of
    // the port and starboard wing, never on a rotor or empty bounding box.
    if(!/helicopter|autogyro/.test(id))for(const s of sides) {
        const edge=wingLine(.412);
        if(!edge)continue;
        const x=s*edge.x;
        const z=edge.z-.108*edge.chord,y=top.sample(x,z);
        if(y===undefined)continue;
        const radius=Math.min(.147,edge.chord*.164);
        const cap=(h,r,tint)=>add(new T.CylinderGeometry(r,r*.97,.018,8),tint,'metal',V(x,y+h,z));
        cap(.009,radius,zinc);if(!fine)continue;
        cap(.022,radius*.69,trim);
        box(x,y+.037,z,radius*.95,.016,.026,coal);
    }
    // A small crew-applied tally on the port side of appropriate fuselages.
    // Tally spacing follows the registration rather than the deployed LOD.
    if(fine && !/helicopter|autogyro|float|beaver/.test(id)) {
        const z=min[2]+size[2]*.622,section=surface.hull(.622,true);
        if(section)for(let k=0;k<2+Number(number[1])%3;k++) {
            const at=z+k*.058, y=section.bottom+(section.top-section.bottom)*.66;
            const x=side.sample(at,y);
            if(x!=null && x<size[0]*.089)box(-x-.006,y,at,.019,.096,.031,trim);
        }
    }
}
