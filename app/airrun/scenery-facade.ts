import type { Facade } from './scenery-designs';
import type { SceneryForm } from './scenery-form';

const pair=[-1,1];
const leaf=0x51945e, bud=0xb2c85b, copper=0xd98e41, warm=0xffd492;
const wood=0x835437, brass=0xe1a64c, cream=0xfff0c9;

/** Local coordinates cover a single unobstructed patch of one joint. */
export function drawFacade(p:SceneryForm, kind:Facade) {
    const [dark,iron,base,accent,light,edge]=p.inks;
    const {fine,variant:v}=p;
    const offset=(v%3-1)*.038;
    const pad=(ink=iron,w=.95,h=.84)=>p.block(0,0,w,h,-.06,.13,ink);
    const pin=(x:number,y:number,c=light,z=.39)=>p.post(x,y,.026,z-.13,z,c,.95,5);
    const rim=(x:number,r:number,ink:number)=>{
        p.post(x,0,r,-.04,.28,ink,1,10);
        p.post(x,0,r*.72,.27,.42,dark,.91,10);
    };
    switch(kind){
        case 'ribs':
        case 'rods':
        case 'shutter':
        case 'vents': {
            pad(dark);
            if(kind==='vents'||kind==='shutter'){
                const n=fine?5:3;
                for(let j=0;j<n;j++)p.block(0,(j+.5)*.7/n-.35,.83,.49/n,.11,.37,j===n-1?accent:base);
                if(kind==='shutter')for(const s of pair)p.block(.43*s,0,.053,.9,.1,.46,light);
            }else{
                const n=kind==='rods'?2:fine?6:4;
                for(let i=0;i<n;i++)p.block(.75*((i+.5)/n-.5),0,kind==='rods'?.045:.39/n,.75,.12,.4,base);
                for(const s of pair)p.block(0,s*.32,.89,.082,.35,.5,kind==='rods'?light:accent);
                if(kind==='rods')p.block(.14,-.13,.16,.12,.2,.55,accent);
            }
            break;
        }
        case 'beam':
        case 'lattice':
        case 'cable': {
            const timber=kind==='beam', open=kind==='cable';
            if(timber)pad(iron);
            for(const s of pair)p.block(0,s*.36,.94,.105,-.08,.31,timber?wood:iron);
            for(let i=0;i<4;i++){
                const x=-.447+i*.224,y=i%2?.33:-.33;
                p.line(x,y,x+.224,-y,open?.025:.075,.46,timber?light:base,.21);
                if(fine)pin(x,y,accent,.56);
            }
            if(open)p.block(0,0,.94,.047,-.08,.57,accent);
            break;
        }
        case 'roller':
        case 'shaft':
        case 'piston': {
            pad(dark,.91,.67);
            if(kind==='roller') {
                const n=fine?7:4;
                for(let i=0;i<n;i++)p.block((i-(n-1)/2)*.82/n,0,.56/n,.66,.09,.38,(v+i)%3?base:accent);
                for(const s of pair)p.block(0,s*.33,.95,.069,.15,.48,light);
            }else{
                p.block(0,0,.89,.13,.12,.38,light);
                p.block(-.2,0,.44,.31,.09,.44,base);
                for(const x of [-.39,.018,.39])p.block(x,0,.052,.47,.09,.56,accent);
                if(kind==='piston')p.line(-.37,-.28,.19,-.2,.05,.5,iron,.26);
                else for(const s of pair)pin(.37*s,0,light,.62);
            }
            break;
        }
        case 'gear':
        case 'pulley':
        case 'wheel':
        case 'fan': {
            const color=kind==='wheel'?copper:kind==='gear'?accent:base;
            const n=fine?8:5;
            rim(0,.184,iron);
            for(let j=0;j<n;j++){
                const a=(j+v*.17)*Math.PI*2/n;
                const x=.103*Math.cos(a), y=.103*p.aspect*Math.sin(a);
                p.block(x,y,kind==='gear'?.211:.134,kind==='fan'?.088:.052,.38,.49,color,a+(kind==='fan'?.48:0));
            }
            p.post(0,0,.055,.36,.65,light,.86,6);
            if(kind==='pulley'){
                for(const s of pair)p.block(.27*s,0,.029,.88,-.05,.42,dark);
                for(const s of pair)p.line(s*.27,.19,s*.116,.34,.045,.45,iron,.23);
            }else if(fine)for(const s of pair) p.line(.15*s,-.22,.38*s,-.22,.071,.3,iron,.35);
            break;
        }
        case 'anvil':
            p.block(0,-.32,.78,.15,-.06,.28,wood);
            p.block(.04,-.15,.26,.38,-.03,.52,dark);
            p.block(0,.09,.6,.17,-.04,.57,iron);
            p.block(-.082,.24,.73,.11,-.04,.64,light);
            if(fine)for(let i=0;i<3;i++)pin(.28+.053*i,.17+i*.084,accent,.22);
            break;
        case 'meter':
        case 'clock':
        case 'sun':
        case 'rose': {
            const clock=kind==='clock'||kind==='meter';
            rim(0,.202,clock?brass:base);
            const n=fine?12:6;
            for(let i=0;i<n;i++){
                const a=i*Math.PI*2/n;
                const x=Math.cos(a),y=Math.sin(a)*p.aspect;
                if(clock)p.block(x*.124,y*.124,.032,i%3?.024:.052,.4,.46,i%3?light:accent,a);
                else p.post(x*.102,y*.102,.036,.38,.49,i%2?light:accent,.76,5);
            }
            if(clock) {
                p.line(0,0,-.079,.13,.039,.54,light,.17);
                p.line(0,0,.094,.088+offset,.029,.55,kind==='meter'?accent:light,.16);
            }
            p.post(0,0,.037,.42,.67,brass,.8,7);
            if(kind==='sun')for(const s of pair)for(let i=0;i<3;i++)p.line(.22*s,-.14+i*.14,.39*s,(-.14+i*.14)*1.84,.034,.24,light,.29);
            break;
        }
        case 'ports':
        case 'bulbs':
        case 'lights':
        case 'reflector': {
            const lights=kind==='lights'||kind==='reflector';
            const n=lights?2:3;
            pad(dark,lights?.91:.94,lights?.47:.60);
            for(let i=0;i<n;i++){
                const x=(i-(n-1)/2)*(lights?.63:.303);
                const color=kind==='ports'?edge:i%2?accent:light;
                if(lights)p.block(x,0,.197,.31,.12,.44,color);
                else {
                    p.post(x,0,.106,.12,.37,kind==='ports'?brass:iron,.91,8);
                    p.post(x,0,.077,.36,.45,color,.87,8);
                    if(fine)p.block(x-.009,.055,.092,.038,.43,.49,cream,.22);
                }
            }
            if(lights)p.block(0,0,.29,.107,.12,.35,base);
            else if(kind==='bulbs')p.block(0,.31,.92,.071,.08,.52,base);
            break;
        }
        case 'lifering':
        case 'cleat':
        case 'rope': {
            if(kind==='lifering'){
                rim(0,.197,0xf05d31);
                for(let i=0;i<4;i++){
                    const a=i*Math.PI/2;
                    p.block(.161*Math.cos(a),.161*p.aspect*Math.sin(a),.084,.095,.23,.37,cream,a);
                }
                for(const s of pair)p.line(s*.17,-.23,s*.392,-.06,.042,.3,wood,.34);
            } else if(kind==='rope'){
                for(let i=0;i<4;i++)p.block(0,(i-1.5)*.14,.77,.072,-.029,.33,i%2?light:accent,.14*(i%2?1:-1));
            } else {
                for(const s of pair){
                    p.block(.22*s,-.13,.19,.25,-.08,.46,iron);
                    p.block(.28*s,.04,.34,.146,-.045,.55,base);
                    if(fine)pin(.25*s,-.18,light,.51);
                }
                p.line(-.29,.22,.29,.22,.05,.33,light,.37);
            }
            break;
        }
        case 'stripe':
        case 'finish':
        case 'caution':
        case 'neon': {
            pad(dark,.95,.64);
            if(kind==='finish'){
                for(let x=0;x<6;x++)for(let y=0;y<2;y++)if((x+y)%2)p.block((x-2.5)*.141,(y-.5)*.281,.14,.279,.12,.26,light);
            } else if(kind==='caution'){
                for(let i=0;i<4;i++)p.block((i-1.5)*.21,0,.108,.56,.11,.25,0xffb830,.305);
            }else{
                for(let i=-1;i<=1;i++)for(const s of pair)
                    p.line(i*.25-.078,s*.207,i*.25+.079,0,.066,.39,i===1?light:kind==='neon'?edge:accent,.29);
                if(kind==='neon')for(const s of pair)p.block(0,s*.317,.84,.048,.04,.28,accent);
            }
            break;
        }
        case 'balcony':
        case 'bay':
        case 'cabin':
        case 'glass':
        case 'changho': {
            const korean=kind==='changho', railed=kind==='balcony';
            pad(korean?wood:dark,.96,.862);
            const cols=korean||kind==='glass'?4:kind==='cabin'?2:3;
            for(let i=0;i<cols;i++){
                const x=(i+.5)*.875/cols-.4375;
                p.block(x,.022,.795/cols,.66,.117,.24,korean?cream:(i+v)%4===0?warm:iron);
                if(fine && !korean)p.line(x-.32/cols,-.07,x+.14/cols,.292,.029,.277,edge,.05);
                if(korean && fine)p.block(x,0,.013,.73,.225,.29,wood);
            }
            if(korean){
                for(const y of [-.24,0,.24])p.block(0,y,.9,.027,.22,.29,wood);
                p.block(0,.395,.94,.085,.1,.406,base);
            }
            p.block(0,-.374,.97,.083,.088,railed?.91:.41,railed?light:accent);
            if(railed){
                for(let i=-2;i<=2;i++)p.block(i*.211,-.157,.026,.411,.69,.765,base);
                p.block(0,.053,.92,.056,.68,.79,light);
            }
            break;
        }
        case 'awning':
        case 'planter': {
            if(kind==='awning'){
                for(let i=-3;i<=3;i++){
                    const ink=i%2?light:accent;
                    p.block(i*.129,.193,.13,.204,-.063,.93,ink);
                    p.block(i*.129,.07,.13,i%2?.18:.238,.826,.93,ink);
                }
                for(const s of pair)p.block(.42*s,-.084,.031,.597,-.03,.22,wood);
            }else{
                p.block(0,-.163,.933,.27,-.067,.71,wood);
                p.block(0,-.042,.957,.065,.17,.76,light);
                for(let i=-3;i<=3;i++){
                    p.block(.12*i,.043,.123,i%2?.36:.246,.05,.57,i%2?leaf:bud,Math.sin(i+v)*.28);
                    if(fine)p.post(.12*i,.14+(i%3)*.04,.043,.534,.71,i%2?accent:cream,1,5);
                }
            }
            break;
        }

        case 'arch':
        case 'masonry':
        case 'crest': {
            if(kind==='masonry'){
                p.block(0,0,.948,.747,-.177,.081,dark);
                for(let j=-1;j<=1;j++){
                    const n=j?3:2;
                    for(let i=0;i<n;i++){
                        const tone=(i+v+j)%3;
                        p.block(((i+.5)/n-.5)*.965,j*.252,.93/n,.23,-.099,.22+tone*.047,tone===1?iron:base);
                    }
                }
            }else if(kind==='arch'){
                p.block(0,-.14,.78,.52,-.04,.15,dark);
                for(let j=0;j<7;j++){
                    const a=Math.PI*j/6;
                    p.block(.34*Math.cos(a),-.04+.35*Math.sin(a),.16,.181,-.042,j===3?.56:.37,j===3?accent:base,a);
                }
                for(const s of pair)p.block(s*.34,-.259,.16,.29,-.061,.36,base);
            }else{
                pad(iron,.63,.66);
                p.block(0,0,.32,.32,.13,.47,accent,Math.PI/4);
                p.post(0,0,.085,.44,.67,light,.75,7);
                for(const s of pair)p.line(s*.215,.237,s*.421,.364,.071,.34,light,.41);
            }
            break;
        }
        case 'knocker':
        case 'drum':
        case 'bell':
        case 'lantern': {
            if(kind==='knocker'){
                for(const s of pair){
                    rim(s*.213,.143,brass);
                    p.post(s*.213,.18,.044,.19,.61,light,1,6);
                    p.block(s*.213,-.209,.161,.058,.295,.535,brass);
                }
            }else if(kind==='drum'){
                p.post(0,0,.192,-.035,.539,accent,1,10);
                p.post(0,0,.153,.532,.565,cream,.99,10);
                for(const s of pair)p.post(.05*s,0,.059,.561,.588,s===1?0x326389:0xbc3a34,.97,8);
            }else{
                const bell=kind==='bell';
                p.block(0,.333,.773,.112,-.068,.65,wood);
                p.block(0,.135,.226,.312,.12,.65,bell?brass:accent);
                p.block(0,-.052,bell?.274:.356,.351,.065,.711,bell?copper:light);
                p.block(0,-.265,bell?.349:.281,.118,.064,.736,bell?brass:accent);
                p.block(0,-.363,.049,.121,.27,.51,dark);
                if(fine)for(const s of pair)p.block(s*.082,-.042,.023,.379,.664,.728,bell?brass:base);
            }
            break;
        }
        case 'scroll':
        case 'eaves':
        case 'carving': {
            const eaves=kind==='eaves';
            p.block(0,.236,.976,.141,-.07,.55,eaves?dark:base);
            p.block(0,.102,.942,.108,-.056,.492,eaves?0x386f63:accent);
            p.block(0,-.055,.89,.103,-.06,.321,eaves?0xc54933:iron);
            for(let i=-2;i<=2;i++){
                const x=i*.179;
                const color=kind==='carving'?base:i%2?edge:light;
                if(eaves)p.post(x,.231,.071,.311,.706,i%2?iron:0x2f6453,.88,7);
                p.block(x,-.121,.117,.227,.106,.455,color,kind==='scroll'?.72:0);
                if(fine)p.post(x,-.134,.032,.445,.535,i%2?base:accent,1,6);
            }
            p.block(0,-.246,.646,.078,-.055,.412,eaves?0x2c7468:base);
            break;
        }
        case 'sail': {
            for(let i=0;i<4;i++){
                const a=Math.PI*(i*.5+.18);
                p.line(0,0,.357*Math.cos(a),.418*Math.sin(a),.073,.47,wood,.49);
                p.block(.233*Math.cos(a),.263*Math.sin(a),.218,.109,.392,.512,light,a);
            }
            p.post(0,0,.066,-.04,.631,accent,.71,6);
            break;
        }
        case 'tide':
        case 'ledge':
        case 'strata': {
            const n=fine?5:3;
            for(let i=0;i<n;i++){
                const h=Math.sin(i*2.26+v);
                const j=i%3;
                const color=kind==='tide'?(j===0?edge:j===1?iron:light):j===2?accent:j===1?base:iron;
                p.block(.106*h,((i+.5)/n-.5)*.782,.49+.21*Math.cos(v+i),.67/n,-.124,.53+h*.31,color,kind==='tide'?.014*h:.096*h);
            }
            if(kind==='ledge')for(let i=0;i<3;i++)p.post(.15*i-.22,.226,.061,-.054,.55,edge,.17,5,.06*i,.114);
            break;
        }
        case 'prism':
        case 'icicle': {
            const n=fine?6:4;
            if(kind==='icicle')p.block(0,.282,.891,.214,-.52,.4,light);
            else p.block(0,-.166,.902,.261,-.68,.127,edge);
            for(let j=0;j<n;j++){
                const s=.62+.36*Math.cos(11*j+v);
                p.post((j+.5)*.848/n-.424,kind==='icicle'?.212:-.184,.38/n,-.08,.588+s*.385,
                    j%3===1?light:j%3===2?edge:base,.085,5,.055*Math.cos(j+v),kind==='icicle'?-.64*s:.543*s);
            }
            break;
        }
        case 'feather':
            for(let i=0;i<3;i++)p.block(.157*i-.16,.16*i-.17,.371,.069,-.11,.27,i===0?light:iron,-.16);
            break;
        case 'bough':
        case 'fern':
        case 'ivy':
        case 'fruit':
        case 'straw': {
            const straw=kind==='straw', ivy=kind==='ivy';
            const colors=straw?[copper,base,light]:[leaf,edge,bud];
            const n=fine?8:5;
            if(straw)for(const s of pair)p.block(s*.23,0,.042,.831,-.086,.487,wood);
            else p.line(-.343,-.288,.337,.217,.054,.24,wood,.33);
            for(let i=0;i<n;i++){
                const x=(i+.5)*.729/n-.364;
                const y=.13*Math.sin(v+i*4.81);
                if(straw || ivy)p.block(x,y,.063,(i%3)*.1+.339,-.058,.293+i*.024,colors[i%3],.12*Math.cos(i));
                else p.post(x,y,.09,-.04,.5+i%3*.21,colors[i%3],kind==='fern'?0:.61,5,(i%2?1:-1)*.08,.18-y*.43);
                if(kind==='fruit' && i%2===1)p.post(x,y-.037,.048,.32,.673,accent,.85,7);
            }
            break;
        }
        default: {
            const unhandled:never=kind;
            throw new Error('Unknown facade '+unhandled);
        }
    }
}
