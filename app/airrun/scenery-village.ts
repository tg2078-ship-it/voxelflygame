import { type Joinery, blue, carbon, cedar, copper, cream, glass, honey, jade, scarlet, sides, steel, tile } from './scenery-joinery';
import { bunting, chimney, court, sand, slate, stoop } from './scenery-streets';
import { dockGoods, marker, planter, seabird, storeSign, streetLamp, tradeStall, windPine } from './voxel-crafts';

const umber=0x633729, rose=0xdc4765, apricot=0xff9a30, grape=0x703756;
function millSails(k:Joinery,style:'workshop'|'miller'|'windmill') {
    const pair=style==='windmill',old=style==='workshop';
    const y=pair?11.8:old?8.4:4.4,z=pair?-2.5:old?-2.7:-2.05;
    k.joint(pair?'windmill_rotor':old?'wind_rotor':'windmill_sails');
    const count=pair?2:4;
    for(let i=0;i<count;i++){
        const theta=(old?Math.PI/8:0)+i*2*Math.PI/count;
        const a=Math.sin(theta),b=Math.cos(theta);
        const beam=(r:number,offset:number,t:number,width:number,depth:number,paint:number,dz=0)=>{
            const x=a*r+b*offset,dy=b*r-a*offset;
            k.strut(x-.5*t*a,y+dy-.5*t*b,z+dz,x+.5*t*a,y+dy+.5*t*b,z+dz,depth,paint,width);
        };
        if(pair) {
            // A narrow twisted rotor on this particular mill. Follow its
            // measured chord and put contrasting battens along the sweep.
            for(let j=0;j<9;j++){
                const r=1.605+j*.849,mid=-.068*j,w=1.743+.41*Math.sin(j*.521)-.061*j;
                const face=-.567+j*.047;
                beam(r,mid,.896,w,.164,j===8||j===5?scarlet:cream,face);
                beam(r,mid-w*.49,.883,.123,.167,cedar,face-.04);
                beam(r,mid+w*.49,.883,.116,.166,cedar,face-.039);
                beam(r+.373,mid,.104,w+.062,.104,umber,face-.101);
                if(k.fine)beam(r,mid,.878,.101,.126,copper,face-.086);
            }
        }else{
            const width=old?1.048:.715, step=old?.611:.366;
            for(let j=0;j<7;j++){
                const r=(old?1.334:1.031)+step*j;
                beam(r,0,step+.016,width,.06,j===6||j===1?(old?jade:scarlet):cream,-.1);
                beam(r+step*.417,0,.063,width+.071,.057,cedar,-.153);
            }
            beam(old?2.85:1.85,0,old?5.012:3.46,.126,.096,copper,-.139);
        }
    }
    k.box(0,y,z-.275,pair?.944:.491,pair?.944:.491,.344,umber);
    k.box(0,y,z-.477,pair?.568:.351,pair?.568:.351,.155,honey);
    k.joint();
}


export function oldTown(k:Joinery){
    const {id}=k.meta;
    const tree=(x:number,y:number,z:number,size:number,kind:Parameters<typeof windPine>[0]='elm')=>k.carve(windPine(kind),x,y,z,size);
    const box=(x:number,y:number,z:number,scale:number,kind:Parameters<typeof dockGoods>[0]='parcels',tint=copper)=>k.carve(dockGoods(kind,tint),x,y,z,scale);
    const lamp=(x:number,y:number,z:number,scale=.135)=>k.carve(streetLamp('gas'),x,y,z,scale);
    const flowers=(x:number,y:number,z:number,scale:number,c=rose)=>k.carve(planter(cedar,c),x,y,z,scale);
    const pots=(x:number,y:number,z:number,h:number,glaze:number)=>{
        for(let i=-1;i<=1;i++){
            const a=x+i*.669,b=i?0.77*h:h;
            k.drum(a,y,z,.201,b*.473,umber,1.434,8);
            k.drum(a,y+b*.464,z,.281,b*.379,glaze,.626,8);
            k.drum(a,y+b*.821,z,.176,b*.196,glaze,1.066,8);
            k.drum(a,y+b,z,.146,.048,carbon,.977,8);
        }
    };
    switch(id){
        case 'windmill':
            millSails(k,'windmill');
            tree(-6.95,.195,-3.616,.206,'orchard');
            k.rails(-5.491,.164,5.786,5.326,5.786,.968,9,cedar);
            box(5.662,.164,-3.247,.231,'straw',umber);
            box(5.443,.164,-.907,.196,'timber');
            k.carve(storeSign('mill',scarlet),0,8.443,-3.254,.209);
            for(const s of sides){
                k.box(s*2.217,7.116,0,.341,1.757,1.108,umber);
                k.box(s*2.388,7.194,0,.14,1.37,.882,glass);
                k.box(s*2.454,7.23,0,.082,.106,.949,cream);
            }
            return true;
        case 'hero_workshop_windmill':
            millSails(k,'workshop');
            k.carve(storeSign('seed',jade),.514,1.171,-2.179,.126);
            k.box(.574,1.778,-1.944,1.083,1.298,.557,cedar);
            return true;
        case 'village_windmill_miller':
            millSails(k,'miller');
            chimney(k,4.079,4.34,1.786,.562,1.291);
            k.carve(storeSign('mill',scarlet),3.849,2.065,-1.604,.073);
            k.box(3.848,2.442,-1.41,1.03,.818,.476,umber);
            k.box(3.871,.161,-2.366,3.641,.18,1.773,0x937d5e);
            box(4.523,.201,-2.472,.117,'straw',cedar);
            return true;
        case 'bell_tower':
            for(const y of [1.276,8.949,16.83,21.914]){
                k.box(0,y,0,5.042,.292,5.058,0x8e6551);
                k.box(0,y+.201,0,5.266,.137,5.279,0xcd9967);
            }
            for(const s of sides)for(const t of sides){
                k.box(s*2.293,9.122,t*2.313,.324,15.77,.327,0x987459);
                k.carve(marker(honey),s*2.234,22.081,t*2.234,.072);
            }
            stoop(k,0,.309,-2.377,1.96,3.417,umber);
            k.carve(storeSign('bell',tile),0,11.774,-2.457,.214);
            return false;
        case 'blacksmith_trip_hammer':
            court(k,.335,slate,tile);
            box(2.627,.311,2.434,.137,'timber');
            box(-2.577,.308,-2.048,.133,'drums',umber);
            chimney(k,-1.293,4.091,1.517,.552,1.369,slate);
            return false;
        case 'clockwork_gazebo':
            for(const s of sides) {
                k.rails(-3.036,.204,s*3.746,3.036,s*3.746,.866,5,cedar);
                tree(5.787*s,.201,3.588,.201,'blossom');
                lamp(5.778*s,.163,-3.779,.141);
            }
            for(const s of sides)k.box(s*4.012,2.781,-4.148,.13,5.291,.157,cedar);
            bunting(k,-4.012,4.012,5.046,-4.148,.674,12,[scarlet,honey,jade,cream]);
            return false;
        case 'clockwork_toy_railway':
            tree(-4.134,.308,-2.783,.092,'fir');
            tree(-3.256,.305,-2.948,.067,'snow');
            k.carve(tradeStall('mail',jade),3.48,.327,-2.966,.115);
            k.rails(-2.154,.286,-3.61,1.909,-3.61,.455,6,cedar);
            return false;
        case 'cobbled_market_square':
            court(k,.287);
            k.carve(tradeStall('peach',scarlet),-3.914,.264,-4.994,.147);
            k.carve(tradeStall('flowers',jade),2.261,.261,-4.977,.148);
            lamp(6.945,.253,-4.143);
            tree(6.744,.263,3.422,.133,'elm');
            bunting(k,-4.675,4.842,2.976,-3.326,.285,15,[scarlet,honey,jade]);
            return false;
        case 'covered_market_arcade':
            court(k,.312);
            k.carve(tradeStall('silk',grape),-5.342,.284,-4.832,.172);
            k.carve(tradeStall('tea',jade),5.25,.281,-4.789,.174);
            for(const s of sides)k.panes(4.142*s,2.935,3.432,6.361,1.462,5,umber);
            flowers(0,.27,5.047,.193);
            return false;
        case 'covered_well':
            tree(-4.432,.198,1.307,.266,'maple');
            lamp(3.687,.191,-2.132);
            flowers(-3.587,.19,-2.936,.215,apricot);
            flowers(2.966,.19,3.436,.246);
            pots(2.498,.173,-.022,1.021,blue);
            k.rails(-6.288,.205,4.841,6.186,4.841,.94,9,cedar);
            return false;
        case 'decorative_tree':
            tree(-1.123,-.167,-4.483,.251,'maple');
            tree(5.595,-.198,2.853,.191,'fir');
            return false;
        case 'folding_market_gate':
            court(k,.315,sand);
            flowers(-3.985,.303,-1.929,.123);
            pots(3.923,.324,-1.627,.872,jade);
            return false;
        case 'half_timber_townhall':
            court(k,.312);
            for(const s of sides){
                flowers(s*3.859,.283,-5.319,.201);
                k.panes(s*2.954,4.254,4.59,4.875,1.36,5,umber);
            }
            k.carve(storeSign('bell',grape),0,6.792,-4.929,.153);
            return false;
        case 'hillside_coaching_inn':
            court(k,.298);
            k.carve(tradeStall('bread',umber),3.796,.27,-4.971,.144);
            pots(-3.715,.262,-5.284,1.092,blue);
            chimney(k,-3.729,7.279,1.297,.857,2.034);
            return false;
        case 'horological_clock_tower':
            court(k,.344,0x8f827d);
            flowers(-2.934,.332,-2.544,.135);
            lamp(2.98,.311,-2.815,.118);
            k.carve(storeSign('bell',umber),0,4.628,-1.929,.144);
            return false;
        case 'market_hall':
            k.carve(tradeStall('peach',rose),-4.658,.449,-5.698,.15);
            k.carve(tradeStall('tea',jade),3.718,.449,-5.696,.156);
            k.panes(0,4.844,5.794,15.71,2.028,12,cedar);
            chimney(k,5.886,8.662,2.024,.706,1.659,umber);
            return false;
        case 'medieval_stone_barracks':
            court(k,.314,0x9b9384);
            box(5.947,.273,-5.362,.193,'timber');
            k.carve(storeSign('sun',tile),.876,4.536,-4.434,.193);
            k.panes(0,5.669,4.108,12.146,1.376,11,tile);
            return false;
        case 'plaza_fountain':
            for(const s of sides){
                tree(s*6.539,.261,5.46,.19,'cypress');
                flowers(s*4.363,.269,-5.898,.212,s<0?apricot:rose);
            }
            k.carve(seabird(),1,.257,-5.541,.137,.84);
            return false;
        case 'pottery_wheel_workshop':
            court(k,.346);
            pots(-2.945,.321,-2.809,.929,jade);
            pots(2.841,.318,-2.836,.713,apricot);
            return false;

        case 'roof_bridge':
            for(const s of sides){
                k.box(0,13.696,3.099*s,30.841,.339,.742,umber);
                k.box(0,13.268,3.208*s,30.163,.122,.262,honey);
                for(const x of [-12.706,-.027,12.704]){
                    k.box(x,13.101,s*3.22,.713,.968,.453,cedar);
                    k.box(x,13.087,s*3.484,.487,.552,.122,apricot);
                }
            }
            return false;
        case 'smithy_dual_bellows':
            court(k,.235,slate);
            box(3.211,.225,2.988,.173,'timber');
            pots(-1.039,.214,-1.462,.654,copper);
            return false;
        case 'stone_arch_gate':
            for(const s of sides){
                k.box(s*10.875,13.978,0,4.487,.368,5.63,slate);
                for(const t of sides){
                    k.box(s*10.918,12.418,t*2.728,3.245,1.514,.311,blue);
                    k.box(s*10.918,12.414,t*2.913,2.143,.262,.133,honey);
                }
            }
            return false;
        case 'stone_chapel_courtyard':
            court(k,.289);
            tree(6.227,.274,-3.521,.174,'cypress');
            tree(-4.998,.274,-4.76,.142,'blossom');
            lamp(4.438,.23,-5.401,.117);
            k.rails(-3.026,.271,-5.537,.592,-5.537,.737,6,cedar);
            flowers(-1.926,.271,-5.006,.165);
            return false;
        case 'stone_wall_segment':
            for(let i=-3;i<=3;i++){
                k.box(1.057*i,4.488,0,.634,.432,1.754,0x999d87);
                k.box(1.057*i,4.727,0,.711,.117,1.86,0xc3c9ad);
            }
            k.box(0,4.279,0,7.968,.198,1.818,slate);
            return true;
        case 'timber_fence':
            for(const x of [-3.908,-1.315,1.311,3.916])k.box(x,1.661,0,.314,.181,.329,copper);
            k.strut(-3.871,.393,0,-1.383,1.51,0,.105,cedar);
            k.strut(3.856,.393,0,1.351,1.51,0,.107,cedar);
            return true;
        case 'timber_saw_waterwheel':
            court(k,.328,slate);
            box(-2.816,.291,1.024,.215,'timber',copper);
            k.box(0,1.581,.407,.614,2.597,.484,umber);
            k.strut(.041,2.497,.669,2.878,.341,.663,.24,cedar);
            k.strut(-.041,2.497,.669,-2.878,.341,.663,.24,cedar);
            k.joint('working_rotor');
            for(const s of sides)for(let i=0;i<6;i++){
                const x=s*(i-.6)*.036;
                k.box(x,2.746+s*(.591+i*.337),-.138,.427,.279,.137,i%2?copper:cream);
            }
            return true;
        case 'vaulted_masonry_bridge':
            for(const s of sides){
                k.box(0,3.126,s*1.931,12.361,.422,.644,0xb37849);
                for(const x of [-5.72,5.72])lamp(x,3.324,s*1.98,.083);
            }
            return false;
        case 'village_bakery':
            for(const s of sides){
                flowers(s*4.699,.19,-3.71,.144,s<0?rose:honey);
                lamp(5.914*s,.187,-4.777,.126);
            }
            k.carve(storeSign('baker',umber),3.187,3.911,-3.77,.118);
            k.box(3.113,4.532,-3.011,1.027,1.223,1.891,cedar);
            chimney(k,-2.701,7.037,1.192,.747,1.505);
            return false;
        case 'village_bakery_clockwork':
            court(k,.285,sand);
            k.carve(tradeStall('bread',scarlet),-.789,.246,-2.847,.137);
            pots(3.35,.231,2.83,.618,grape);
            return false;
        case 'village_canal_millhouse':
            court(k,.289);
            k.box(4.835,.291,0,1.469,.094,10.611,0x238497);
            for(const s of sides)k.box(4.835+s*.819,.37,0,.189,.24,10.691,0x917961);
            for(let i=0;i<8;i++)k.box(4.835,.602,-3.712+i*.271,2.469,.18,.244,cedar);
            tree(6.786,.263,2.734,.122,'maple');
            box(1.542,.26,-4.815,.176,'straw',cedar);
            return false;
        case 'village_church':
            tree(5.911,.261,-5.837,.216,'cypress');
            tree(-5.617,.262,-5.94,.239,'blossom');
            lamp(-3.584,.246,-6.992,.141);
            for(const s of sides)flowers(4.581*s,.251,5.934,.201,0xfdebc0);
            return false;
        case 'village_grain_mill':
            court(k,.361,sand);
            box(3.315,.339,-2.749,.155,'straw',cedar);
            box(-3.301,.342,1.872,.18,'straw',copper);
            return false;
        case 'village_hand_crank_pump':
            court(k,.326,0xa9a789);
            k.box(1.116,.534,-1.742,2.638,.477,1.078,0x8b6a49);
            k.box(1.116,.786,-1.742,2.386,.071,.83,0x35859c);
            pots(-2.172,.309,-1.603,.685,tealGlaze);
            return false;
        case 'village_hill_terrace_houses':
            court(k,.298);
            for(const s of sides){
                tree(s*5.496,.263,-4.807,.178,s<0?'orchard':'cypress');
                k.rails(1.943*s,.276,-5.992,4.134*s,-5.992,.792,4,umber);
            }
            flowers(.698,.264,-4.726,.209);
            lamp(-2.748,.262,-4.513,.132);
            return false;
        case 'village_houses':
            k.carve(tradeStall('flowers',grape),6.992,.224,-4.92,.224);
            tree(-9.325,.217,2.536,.191,'maple');
            box(-2.198,.229,-4.921,.226,'parcels',copper);
            flowers(1.997,.23,-4.476,.222,honey);
            return false;
        case 'village_merry_go_round':
            court(k,.346);
            for(const s of sides)lamp(3.722*s,.314,-2.675,.111);
            k.joint('carousel_drive');
            for(let i=0;i<16;i++){
                const a=i*Math.PI/8;
                k.box(Math.sin(a)*2.274,3.405,Math.cos(a)*2.274,.277,.182,.261,i%2?honey:cream);
            }
            return false;
        case 'village_old_stone_drawbridge':
            for(const s of sides)lamp(s*6.241,.288,-2.996,.094);
            k.rails(-4.379,.278,3.627,4.431,3.627,.819,8,steel);
            return false;
        case 'village_pottery_drying_carousel':
            court(k,.243);
            pots(3.272,.215,2.499,.937,tealGlaze);
            pots(2.689,.218,-2.126,.686,grape);
            return false;
        case 'village_timber_covered_bridge':
            for(const s of sides){
                k.box(0,4.169,s*1.944,12.527,.243,.637,umber);
                bunting(k,-5.395,5.395,4.074,2.136*s,.573,13,[rose,apricot,honey,tealGlaze]);
            }
            return false;
        case 'watermill':
            tree(-5.723,.171,3.931,.205,'maple');
            k.rails(-5.162,.189,-4.642,.921,-4.642,.849,6,cedar);
            flowers(-2.903,.17,-5.171,.226,apricot);
            lamp(2.221,.157,-4.68,.119);
            chimney(k,-3.222,7.573,1.746,.628,1.162,umber);
            return false;
    }
    return false;
}
const tealGlaze=0x278d8a;
