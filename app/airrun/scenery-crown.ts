import type { Crown } from './scenery-designs';
import type { SceneryForm } from './scenery-form';

const pair=[-1,1];
const wood=0x864d30, honey=0xd98c47, leaf=0x387b50, bud=0x99bf59, gold=0xf7b83f;
const slate=0x2f4257, lightbulb=0xffefae, snow=0xeffdff, rope=0xb58b55;

export function drawCrown(p:SceneryForm, kind:Crown){
    const [dark,iron,base,accent,light,edge]=p.inks;
    const {fine,variant:v}=p;
    const dir=v%2?1:-1;
    const step=(ink=iron,w=.89,h=.8)=>p.block(0,0,w,h,-.16,.16,ink);
    const mast=(height:number,ink=iron)=>p.post(0,0,.052,-.16,height,ink,.68,6);
    const lantern=(x:number,z:number)=>{
        p.post(x,0,.121,z,z+.09,dark,1,6);
        p.post(x,0,.097,z+.073,z+.336,lightbulb,.95,6);
        p.post(x,0,.148,z+.325,z+.481,accent,.18,6);
    };
    const tree=(x:number,y:number,h:number,frost=false)=>{
        p.post(x,y,.057,-.22,h*.65,wood,.68,5);
        for(let i=0;i<(fine?3:2);i++){
            const scale=fine?1:1.33;
            const z=h*(.16+i*.215*scale), r=.235-i*.047*scale;
            p.post(x,y,r,z,z+.418*h*scale,i===0?0x295544:leaf,.01,6,.019,0);
            if(frost)p.post(x+.009,y,r*.664,z+.165*h*scale,z+.434*h*scale,snow,0,6,.012,0);
        }
    };
    const shrub=(x:number,y:number,h:number,tint:number)=>{
        p.block(x,y,.268,.218,-.143,h*.682,leaf,.29);
        p.block(x+dir*.038,y-.04,.178,.169,h*.42,h,tint,-.14);
    };
    switch(kind) {
        case 'frost':
        case 'crystal':
        case 'obelisk':
        case 'ore': {
            const count=kind==='frost'?3:fine?6:4;
            const gem=kind==='crystal'||kind==='obelisk';
            for(let i=0;i<count;i++){
                const a=i*2.412+v,r=i?.236:0;
                const x=r*Math.cos(a),y=1.13*r*Math.sin(a);
                const h=(i===0?1.07:.61+.226*Math.sin(i+v))*(gem?1.18:.43);
                const color=kind==='frost'?snow:i%2?base:edge;
                const size=(i===0?.204:.121)*(kind==='frost'?1.4:1);
                const dx=x*.29,dy=y*.34;
                if(kind==='obelisk'){
                    p.block(x,y,size,size,-.07,h,base);
                    p.block(x,y,size*1.11,size*1.11,h*.77,h*.86,light);
                    p.post(x,y,size*.748,h,h+.24,accent,0,4);
                }else{
                    p.post(x,y,size,-.213,h*.83,color,gem?.69:.83,5,dx,dy);
                    p.post(x+dx,y+dy,size*(gem?.69:.83),h*.83,h*1.18,i%3===0?light:color,gem?0:.42,5,dx*.38,dy*.38);
                }
            }
            break;
        }
        case 'spruce':tree(-.12,.01,1.09,base===0x608c9b);if(fine)tree(.206,-.061,.683,base===0x608c9b);break;
        case 'heath':
        case 'shore':
        case 'bloom':
        case 'garden':
        case 'orchard': {
            if(kind==='garden')p.block(0,0,.917,.574,-.132,.26,iron);
            if(kind==='shore'||kind==='heath'){
                p.post(0,0,.383,-.2,.19,iron,.884,7);
                p.post(-.061,.012,.305,.17,.27,kind==='heath'?leaf:base,.81,6);
            }
            const bloom=kind==='bloom'||kind==='orchard';
            for(let i=-1;i<=1;i++){
                const x=i*.237,y=Math.sin(i+v)*.119;
                const h=.548+(i?0:.278)+.085*Math.cos(i+v);
                if(kind==='orchard')p.post(x,y,.046,-.14,h*.59,wood,.76,5);
                shrub(x,y,h,kind==='bloom'?0xef949a:kind==='shore'?edge:bud);
                if(fine&&bloom)for(const s of pair)p.post(x+s*.093,y-.079,.046,h*.54,h*.69,kind==='bloom'?0xffedd7:0xc43728,.91,5);
            }
            break;
        }
        case 'cactus':
            p.post(0,0,.113,-.12,1.077,leaf,.824,7,.022,0);
            p.post(.022,0,.09,1.06,1.17,bud,.27,7);
            for(const s of pair) {
                const z=.376+s*.08;
                p.block(s*.143,0,.263,.105,z,z+.124,leaf);
                p.post(s*.233,0,.071,z,z+.426,bud,.73,6);
                if(fine)p.post(s*.233,0,.052,z+.416,z+.493,0xe5843b,.32,5);
            }
            break;
        case 'palm':
            p.post(0,0,.081,-.136,.906,wood,.48,7,.077,0);
            for(let i=0;i<7;i++) {
                const a=i*.897+v;
                p.post(.069,0,.087,.842,1.09+(i%3)*.107,i%2?leaf:bud,.09,4,.364*Math.cos(a),.401*Math.sin(a));
            }
            break;
        case 'wheat':
        case 'coal':
        case 'forge':
        case 'log': {
            for(let i=-1;i<=1;i++){
                const z=i===0?.32:-.157;
                const straw=kind==='wheat', burn=kind==='coal'||kind==='forge';
                const color=burn?dark:straw?0xeaba4c:wood;
                p.block(.161*i,.049*i,.302,.721,z,i===0?.639:.356,color,.04*i);
                if(fine)for(const s of pair)p.block(.161*i,.214*s,.324,.062,z+.026,i===0?.679:.397,burn?iron:straw?0xc38b32:honey);
            }
            if(kind==='forge')for(let i=-1;i<=1;i++)p.post(.101*i,0,.107,.581,i===0?1.08:.964,i?0xf95a2a:gold,0,5,.06*i,.09);
            break;
        }
        case 'crates':
        case 'suitcase':
        case 'fruit':
        case 'bread':
        case 'parcel': {
            const packed=kind==='suitcase'||kind==='parcel';
            for(let i=0;i<3;i++){
                const x=i===2?-.082:(i-.5)*.414,z=i===2?.352:-.132;
                const c=packed?[base,accent,light][i]:wood;
                p.block(x,0,.384,.574,z,z+.51,c);
                if(fine||packed) for(const s of pair)p.block(x+s*.116,0,.044,.587,z,z+.533,kind==='parcel'?accent:packed?iron:honey);
                if(kind==='suitcase')p.block(x,0,.122,.084,z+.5,z+.593,light);
                if(kind==='bread'||kind==='fruit'){
                    for(let k=-1;k<=1;k++){
                        if(kind==='bread')p.block(x,.157*k,.307,.119,z+.5,z+.659,k?honey:gold,.074);
                        else for(const s of pair)p.post(x+.068*s,.156*k,.064,z+.5,z+.664,k*s===1?bud:0xcd3922,.64,5);
                    }
                }
            }
            break;
        }
        case 'pottery':
        case 'bucket': {
            for(const i of kind==='pottery'?[-1,0,1]:[0]){
                const x=i*.254,y=i===0?-.086:.063,r=i?.115:.172;
                const color=kind==='pottery'?i?0x965336:0x775041:wood;
                p.post(x,y,r*.72,-.114,.331,color,1.32,8);
                p.post(x,y,r*.944,.327,.556,color,.747,8);
                p.post(x,y,r*.79,.552,.617,accent,1.04,8);
                p.post(x,y,r*.62,.61,.621,dark,.98,8);
            }
            break;
        }
        case 'fountain':
            p.post(0,0,.372,-.142,.16,base,1.08,9);
            p.post(0,0,.334,.16,.193,edge,1,9);
            p.post(0,0,.103,.182,.67,iron,.637,7);
            p.post(0,0,.169,.546,.657,light,1.22,9);
            p.post(0,0,.093,.64,.997,edge,.07,6);
            break;
        case 'tent':
        case 'pergola':
        case 'stall':
        case 'skylight':
        case 'tiles': {
            const tile=kind==='tiles';
            const roof=tile||kind==='tent';
            const glass=kind==='skylight';
            const h=tile?.21:glass?.39:.76;
            for(const x of pair)for(const y of pair)p.block(x*.344,y*.286,.066,.076,-.165,h,roof?wood:iron);
            if(glass)p.block(0,0,.748,.647,-.068,h,base);
            if(roof){
                const n=fine?4:3;
                for(let i=0;i<n;i++){
                    const width=.938-i*.162,at=h+.116*i;
                    p.block(0,0,width,.821,at-.049,at+.11,tile?slate:i%2?accent:light);
                    if(fine && tile)for(const s of pair)p.block(s*width*.47,0,.043,.86,at,at+.129,iron);
                }
                p.block(0,0,.144,.882,h+.116*n-.034,h+.116*n+.088,tile?dark:light);
            }else{
                for(let i=-2;i<=2;i++)
                    p.block(.164*i,0,kind==='pergola'?.102:glass?.05:.167,.789,h-.058,h+.057,i%2?light:accent);
                for(const s of pair)p.block(0,s*.298,.907,.066,h-.083,h+.015,glass?light:iron);
                if(kind==='pergola')for(const s of pair)shrub(s*.27,.15,.577,bud);
            }
            break;
        }
        case 'chimney':
        case 'stack':
        case 'vent':
        case 'tank':
        case 'pipe': {
            if(kind==='vent'){
                step(dark);
                for(const s of pair){
                    p.post(.218*s,0,.178,.096,.42,base,.894,8);
                    p.post(.218*s,0,.137,.415,.451,iron,1,8);
                    if(fine)for(let k=-1;k<=1;k++)p.block(.218*s,k*.092,.234,.035,.44,.504,light);
                }
            }else if(kind==='chimney'){
                p.block(0,0,.433,.397,-.139,.799,base);
                for(const z of [.157,.58,.799])p.block(0,0,.505,.468,z-.048,z+.076,accent);
                p.block(0,0,.331,.299,.872,.911,dark);
            }else if(kind==='tank'){
                p.post(0,0,.322,-.117,.817,base,1,9);
                for(const z of [.212,.672])p.post(0,0,.339,z,z+.057,light,1,9);
                p.post(0,0,.338,.81,.977,iron,.423,9);
            }else {
                for(const s of pair){
                    const h=kind==='stack'?(1+s*.191):.649;
                    p.post(s*.21,0,.155,-.092,h,iron,.784,8);
                    p.post(s*.21,0,.165,h-.219,h-.09,accent,.986,8);
                    p.post(s*.21,0,.129,h-.084,h,light,1,8);
                    p.post(s*.21,0,.094,h-.01,h+.018,dark,1,8);
                }
                if(kind==='pipe')p.block(0,0,.658,.208,.516,.672,base);
            }
            break;
        }

        case 'flag':
        case 'sail':
        case 'vane':
        case 'windsock':
        case 'aerial':
        case 'wire':
        case 'sign':
        case 'fin': {
            if(kind==='fin'){
                p.block(0,-.117,.059,.51,-.163,.373,accent);
                p.block(0,-.208,.059,.29,.336,.674,light);
                break;
            }
            if(kind==='wire'){
                for(const s of pair){
                    p.block(0,s*.266,.059,.073,-.08,.477,iron);
                    p.block(0,s*.266,.543,.061,.435,.528,base);
                }
                for(const s of pair)p.block(s*.216,0,.045,.684,.49,.561,dark);
                break;
            }
            mast(kind==='aerial'?1.224:1.061);
            if(kind==='vane'){
                p.block(0,0,.784,.041,.722,.772,gold);
                p.block(-.282,0,.127,.062,.634,.863,accent);
                p.block(.317,0,.089,.085,.687,.821,light);
                p.post(0,0,.077,.959,1.141,gold,.224,6);
            }else if(kind==='aerial'){
                for(let i=0;i<3;i++)p.block(0,0,.763-.148*i,.052,.351+i*.306,.427+i*.306,i===2?light:iron,i*.78);
                p.post(0,0,.066,1.181,1.282,accent,.81,6);
            }else if(kind==='windsock'){
                for(let i=0;i<4;i++){
                    const h=.101-i*.011;
                    p.block(dir*(i+.5)*.101,.021*i,.109,2*h,.945-i*.084-h,.945-i*.084+h,i%2?light:accent);
                }
            }else if(kind==='sign'){
                p.block(0,0,.899,.134,.347,.919,dark);
                for(const s of pair)p.block(.236*s,0,.28,.167,.61,.719,s===1?accent:edge);
                p.block(0,0,.91,.153,.919,.992,light);
            }else{
                const n=kind==='sail'?5:3;
                for(let i=0;i<n;i++) {
                    const w=(1-i/n)*.409;
                    p.block(w*.501*dir,.014*i,w+.04,.091,.981-(i+1)*.707/n,.987-i*.707/n,i===1?accent:light);
                }
            }
            break;
        }
        case 'lantern':
        case 'beacon':
        case 'siren':
        case 'lights':
        case 'horn':
        case 'whistle': {
            if(kind==='lantern'){
                mast(.55,wood);
                lantern(0,.54);
            }else if(kind==='lights'){
                step(iron,.821,.313);
                for(let i=-1;i<=1;i++)p.post(.251*i,0,.097,.136,.412,i?edge:accent,.79,7);
            }else if(kind==='horn'||kind==='whistle'){
                step(base,.68,.415);
                for(const s of pair)p.post(s*.166,0,.058,.127,.551+s*.096,light,kind==='whistle'?.57:2.11,6);
            }else{
                const h=kind==='beacon'?.66:.26;
                p.post(0,0,.194,-.127,h,iron,.793,8);
                p.post(0,0,.214,h-.071,h+.05,light,1,8);
                p.post(0,0,.142,h+.047,h+.291,kind==='beacon'?lightbulb:0xff5b31,.841,8);
                p.post(0,0,.188,h+.284,h+.408,accent,.29,8);
                if(fine)for(const s of pair)p.block(s*.147,0,.032,.035,h+.041,h+.332,dark);
            }
            break;
        }
        case 'crenel':
        case 'railing':
        case 'tie':
        case 'latch':
        case 'cleats':
        case 'bollard':
        case 'rope':
        case 'liferaft':
        case 'net': {
            if(kind==='railing'||kind==='crenel'){
                const stone=kind==='crenel';
                p.block(0,0,.946,stone?.41:.166,-.118,.143,base);
                for(let i=-1;i<=1;i++)p.block(.367*i,0,stone?.197:.047,stone?.414:.071,.064,stone?.411:.73,iron);
                if(!stone)for(const z of [.37,.692])p.block(0,0,.893,.071,z,z+.061,light);
            }else if(kind==='tie'||kind==='latch'){
                step(iron,.732,.48);
                for(const s of pair)p.post(s*.227,0,.078,.131,.271,light,.84,6);
                p.block(0,0,.16,.54,.116,.316,accent);
            }else if(kind==='net'||kind==='liferaft'){
                p.block(0,0,.722,.634,-.21,.36,kind==='net'?base:0xe06930);
                for(let i=-1;i<=1;i++){
                    p.block(0,.201*i,.747,.054,.037,.407,iron);
                    p.block(.242*i,0,.042,.662,-.04,.419,kind==='net'?rope:light);
                }
                if(kind==='liferaft')p.block(0,0,.53,.461,.33,.427,dark);
            }else if(kind==='rope'){
                for(let i=0;i<4;i++)p.post(0,0,.27+i%2*.035,i*.149-.117,i*.149+.135,rope,.893,8);
                p.post(0,0,.163,.568,.613,dark,.93,8);
            }else{
                for(const s of pair){
                    p.post(.222*s,0,.118,-.132,.367,iron,.79,7);
                    p.post(.222*s,0,.151,.335,.428,kind==='cleats'?light:accent,1,7);
                }
                if(kind==='cleats')p.block(0,0,.863,.11,.382,.477,base);
            }
            break;
        }
        case 'hook':
        case 'pulley':
        case 'winch':
        case 'coil':
        case 'hopper': {
            step(iron,.768,.587);
            if(kind==='hopper'){
                p.post(0,0,.17,.111,.693,base,2.41,4);
                p.post(0,0,.392,.685,.781,accent,1.084,4);
                p.post(0,0,.36,.77,.846,dark,.91,4);
            } else if(kind==='hook'){
                for(const s of pair)p.block(s*.142,0,.07,.106,.156,.852,accent);
                p.block(0,0,.349,.133,.789,.925,light);
            } else{
                const n=fine?6:4;
                for(let i=0;i<n;i++)p.post(0,0,i===0||i===n-1?.302:.238,i*.641/n+.096,(i+1)*.641/n+.1,
                    i===0||i===n-1?accent:kind==='coil'?honey:iron,.937,7);
                p.post(0,0,.083,.034,.839,light,.821,6);
                if(kind==='pulley')p.line(-.299,.211,.326,.236,.042,.582,dark,.469);
            }
            break;
        }
        case 'radar':
        case 'orbit':
        case 'solar': {
            mast(.64);
            if(kind==='solar'){
                for(let i=-1;i<=1;i++){
                    p.block(0,.222*i,.917,.216,.439+.117*i,.586+.117*i,slate);
                    if(fine)for(const s of pair)p.block(s*.137,.221*i,.026,.22,.568+.117*i,.598+.117*i,edge);
                }
                for(const s of pair)p.block(s*.46,0,.037,.718,.279,.726,light);
            }else if(kind==='orbit'){
                p.post(0,0,.283,.441,.54,gold,.84,8);
                p.post(0,0,.19,.524,.888,base,.41,8);
                for(let i=0;i<3;i++){
                    const x=.309*Math.cos(i*2.09),y=.321*Math.sin(i*2.09);
                    p.line(0,0,x,y,.036,.526,iron,.125);
                    p.post(x,y,.074,.449,.664,light,.688,6);
                }
            }else{
                p.post(0,0,.114,.519,.822,iron,3.25,10,.09,0);
                p.post(.091,0,.324,.78,.839,edge,.95,10);
                p.post(.084,0,.055,.806,1.149,accent,.74,6,.08,0);
            }
            break;
        }
        case 'spire':
        case 'finial':
        case 'crown':
        case 'bell':
        case 'clock': {
            const korean=kind==='finial'||kind==='crown';
            if(korean){
                const n=kind==='crown'?4:2;
                for(let i=0;i<n;i++){
                    const z=i*.212,r=.362-i*.051;
                    p.post(0,0,r,z-.065,z+.093,i%2?base:slate,.583,4);
                    p.post(0,0,r*.47,z+.074,z+.184,accent,1,6);
                }
                p.post(0,0,.088,n*.212-.084,n*.212+.351,gold,.065,6);
            } else if(kind==='spire'){
                p.post(0,0,.263,-.112,.322,base,.826,6);
                p.post(0,0,.347,.316,1.159,dark,.091,6);
                p.post(0,0,.054,1.119,1.248,gold,.682,6);
            }else {
                step(base,.636,.441);
                for(const s of pair)p.block(.231*s,0,.055,.117,.134,.842,wood);
                p.post(0,0,.169,.212,.572,kind==='bell'?gold:light,.56,7);
                p.post(0,0,.047,.568,.82,iron,.93,5);
                p.post(0,0,.442,.765,1.052,accent,.204,4);
            }
            break;
        }
        case 'plume':
            for(let i=-1;i<=1;i++)p.block(.128*i,.073*i,.125,.372,-.083,.194,i?base:iron,.19);
            break;
        default:{
            const unhandled:never=kind;
            throw new Error('Unknown crown '+unhandled);
        }
    }
}
