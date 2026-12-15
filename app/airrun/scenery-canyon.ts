import { type Joinery, blue, carbon, cedar, copper, cream, honey, jade, lamp, scarlet, sides, steel, tile } from './scenery-joinery';
import { balcony, bunting, court, sand, stoop } from './scenery-streets';
import { cactus, dockGoods, marker, storeSign, tradeStall, watchHut } from './voxel-crafts';
import { roadCone, surveyArray, toolCabinet } from './voxel-fixtures';
import { adobe, banner, camel, kiln, limewash, mineralBin, mosaic, turquoise, urns, windcatcher, yardFloodlight } from './voxel-canyon';

// Layers get thinner with altitude. Each ledge has a square shadow line,
// a sunlit lip and a different horizontal shear.
function hoodoo(k:Joinery,x:number,y:number,z:number,r:number,h:number,lean:number,plant=false) {
    const banks=[kiln,0xbe643d,0xa95b43,0xcd7142,adobe,0xefab6c,0xdd8a50,0xffc889];
    for(let i=0;i<8;i++){
        const t=i/8,w=r*(1-.436*t-.08*Math.sin(i*1.543));
        k.box(x+lean*t,y+h*(t+.058),z+lean*t*.191,w*1.894,h*.145,w*1.454,banks[i]);
        if(k.fine && i%3===1)k.box(x+lean*t,y+h*(t+.107),z+lean*t*.191,w*1.966,h*.028,w*1.556,i>3?limewash:adobe);
    }
    if(plant)k.carve(cactus(),x+lean*.857,y+h*.989,z+lean*.167,Math.min(.199,r*.11));
}

function oilfield(k:Joinery) {
    k.joint('walking_beam');
    for(const s of sides) {
        k.box(.058,6.834,s*.314,5.98,.147,.165,honey);
        k.box(.03,6.663,s*.311,5.988,.234,.177,blue);
    }
    k.joint();
    k.carve(watchHut(blue,steel),5.876,.269,-4.478,.274);
    k.carve(dockGoods('drums',blue),-5.326,.261,-4.19,.261);
    k.carve(dockGoods('drums',scarlet),-6.585,.264,-1.729,.179);
    for(const s of sides){
        const x=s*6.273;
        k.drum(x,.276,4.057,1.315,2.091,steel);
        k.drum(x,1.62,4.057,1.343,.293,honey);
        k.drum(x,2.306,4.057,1.349,.271,blue,.835);
        k.box(x,2.711,4.057,.718,.317,.667,carbon);
        k.box(x,.739,1.983,.291,.291,2.681,tile);
        k.box(x*.79,.741,.653,2.976,.311,.318,tile);
        k.carve(yardFloodlight,s*7.764,.263,-4.575,.165);
    }
    k.box(0,.722,.677,8.275,.273,.268,steel);
}

export function canyon(k:Joinery){
    const id=k.meta.id;
    const agave=(x:number,y:number,z:number,pitch:number)=>k.carve(cactus(),x,y,z,pitch);
    const flood=(x:number,y:number,z:number,pitch=.148)=>k.carve(yardFloodlight,x,y,z,pitch);
    const flag=(x:number,y:number,z:number,pitch=.179,s=1)=>k.carve(banner,x,y,z,pitch,s===1?0:Math.PI);
    const desert=(y=.245)=>court(k,y,0xe5bd84,sand);
    switch(id){
        case 'adobe_caravanserai':
            k.carve(urns,5.126,.253,-7.354,.216);
            k.carve(camel,-5.169,.247,-7.369,.181);
            k.carve(mosaic,0,3.047,-6.669,.186);
            for(const s of sides)flag(2.193*s,.261,-7.412,.142,s);
            return true;
        case 'ancient_stone_aqueduct':
            for(const s of sides){
                k.box(0,6.417,s*2.296,19.039,.286,.37,adobe);
                k.box(0,6.327,s*2.389,19.236,.127,.338,turquoise);
                k.box(0,6.886,s*2.247,19.267,.216,.454,limewash);
                for(let i=-2;i<=2;i++){
                    const x=i*4.455;
                    k.box(x,5.627,s*2.3,1.378,.774,.739,kiln);
                    k.carve(mosaic,x,5.505,s*2.654,.098);
                }
            }
            break;
        case 'bucket_wheel_excavator':
            k.joint('vehicle_drive');
            for(const s of sides){
                k.box(s*1.392,1.226,.039,.719,.274,4.447,carbon);
                k.box(s*1.417,1.257,.063,.767,.115,4.401,honey);
                k.box(s*1.336,1.296,-2.014,.291,.297,.586,lamp);
            }
            k.joint('bucket_wheel');
            for(const s of sides){
                k.box(.664+.522*s,4.281,-5.192,.297,.846,.857,steel);
                k.box(.664+.696*s,4.281,-5.192,.127,.384,.397,honey);
            }
            k.joint();
            return true;
        case 'canyon_bascule_crossing':
        case 'sandstone_lifting_drawbridge':{
            const old=id.startsWith('sandstone');
            k.joint('bridge_leaf_0');
            for(const s of sides){
                k.box(-.606,1.807,s*2.549,17.296,.483,.42,old?kiln:steel);
                k.box(-.623,1.941,s*2.755,17.271,.163,.148,old?turquoise:honey);
                for(let i=0;i<6;i++)k.box(-7.547+2.722*i,1.731,s*2.735,.614,.182,.23,lamp);
            }
            k.joint();
            for(const s of sides){
                if(old)flag(8.356,.193,s*3.3,.133);
                else k.carve(marker(honey),-7.786,2.294,s*2.966,.121);
            }
            return true;
        }
        case 'canyon_bridge':
        case 'railroad_trestle':{
            const rail=id.startsWith('rail');
            for(const s of sides){
                const t=rail?1.479:2.514;
                k.box(0,13.823,s*t,33.302,.686,.592,rail?cedar:tile);
                k.box(0,13.667,s*(t+.21),33.661,.166,.243,rail?copper:honey);
                for(let i=-2;i<=2;i++){
                    const x=i*6.638;
                    k.box(x,13.747,t*s,1.273,1.27,.758,rail?kiln:steel);
                    k.box(x,13.786,(t+.364)*s,.674,.327,.238,rail?limewash:0xff7233);
                }
                if(rail) {
                    flood(18.578*s,14.12,2.09,.186);
                    k.carve(mineralBin,20.466*s,14.036,-1.952,.211);
                }else{
                    agave(20.746*s,14.252,1.941,.184);
                    flag(18.694*s,14.117,-1.986,.148,s);
                }
            }
            return true;
        }
        case 'canyon_gate':
            for(const s of sides){
                k.box(s*10.059,17.965,0,5.019,.379,4.744,limewash);
                flag(s*10.676,18.066,.68,.183,s);
                k.box(s*9.955,15.487,-2.374,1.932,4.691,.624,kiln);
                k.carve(mosaic,s*9.936,15.191,-2.76,.169);
                k.box(s*9.954,13.89,-2.681,1.997,.329,.216,turquoise);
            }
            break;
        case 'canyon_rail_mine_cart':
            k.joint('mine_cart_travel');
            k.carve(mineralBin,.02,1.575,0,.171,Math.PI*.5);
            for(const s of sides){
                k.box(0,1.077,s*1.643,1.942,.338,.287,honey);
                k.box(0,1.109,s*1.769,1.211,.174,.111,carbon);
            }
            k.joint();
            flood(2.79,.093,5.132,.113);
            k.box(2.353,.127,4.474,1.568,.321,2.932,sand);
            return true;
        case 'canyon_suspension_pylon':
            for(const s of sides){
                k.box(0,5.092,1.579*s,3.663,.714,.532,honey);
                k.box(0,5.257,1.836*s,3.716,.137,.166,carbon);
                k.box(1.636*s,5.081,0,.542,.697,3.614,honey);
                k.carve(marker(scarlet),.736*s,10.214,.151,.107);
                k.box(s*1.924,.433,0,1.064,.798,4.957,steel);
            }
            break;
        case 'canyon_switchback_trestle':
            for(const s of sides){
                k.box(0,1.687,s*1.428,13.891,.279,.27,cedar);
                for(let i=-2;i<=2;i++){
                    k.box(i*2.782,1.849,s*1.46,.526,.693,.321,copper);
                    k.box(i*2.782,1.895,s*1.598,.5,.225,.159,turquoise);
                }
            }
            break;
        case 'deep_well_crank_pump':
            desert(.126);
            k.carve(urns,-2.455,.084,-1.756,.142);
            k.drum(1.982,.101,-1.506,.889,.886,adobe);
            k.drum(1.982,.876,-1.506,.932,.239,limewash);
            k.drum(1.982,1.11,-1.506,.718,.031,turquoise);
            k.strut(.53,1.362,-.61,2.129,1.925,-1.403,.202,steel);
            k.box(2.088,1.7,-1.41,.229,.512,.216,steel);
            break;
        case 'desert_excavation_crane':
        case 'desert_ore_hoist':{
            const tall=id.startsWith('desert_excavation');
            desert(.135);
            k.joint('lift_carriage');
            for (const s of sides){
                k.box(0,1.255,s*1.731,5.655,.397,.236,tile);
                for(let i=0;i<7;i++)k.box(i*.844-2.549,1.258,s*1.853,.395,.293,.137,honey);
            }
            k.joint();
            if(tall){
                k.carve(dockGoods('drums',scarlet),4.803,.094,-4.682,.237);
                k.carve(mineralBin,1.17,.096,-5.188,.211);
                k.carve(watchHut(honey,steel),5.273,.101,2.071,.273);
                flood(-4.769,.09,-5.197,.191);
            }else{
                k.carve(mineralBin,4.067,.091,-2.773,.157);
                flood(-3.584,.081,-2.91);
            }
            return true;
        }
        case 'desert_observatory':
            k.drum(0,3.798,0,4.865,.192,turquoise,1,20);
            k.drum(0,3.957,0,4.893,.111,limewash,1,20);
            k.drum(0,1.014,0,4.746,.234,adobe,1,20);
            for(const s of sides){
                k.carve(windcatcher,s*6.479,.257,3.585,.321);
                agave(s*6.397,.256,-3.585,.163);
                k.box(s*1.424,.31,-5.729,.207,.136,3.173,turquoise);
            }
            k.carve(surveyArray,6.883,.268,.032,.237);
            k.carve(urns,-3.179,.26,-5.553,.198);
            break;
        case 'desert_outpost':
            k.rails(-3.514,13.74,-3.526,3.517,-3.526,1.26,9,copper);
            for(const s of sides){
                k.box(0,13.688,3.608*s,7.353,.441,.475,kiln);
                k.box(0,13.753,3.877*s,7.387,.144,.157,turquoise);
                k.box(3.604*s,13.667,0,.451,.486,7.339,kiln);
            }
            k.carve(storeSign('sun',kiln),0,13.431,-3.969,.237);
            break;
        case 'desert_rotary_kiln':
            desert(.145);
            k.carve(mineralBin,3.174,.111,-2.479,.191);
            k.carve(dockGoods('drums',steel),-2.877,.101,2.48,.179);
            k.joint('rotary_tool');
            for(const s of sides)k.box(1.613*s,2.81,0,.13,1.959,1.929,carbon);
            k.joint();
            break;
        case 'desert_solar_tracking_field':
            for(const s of sides){
                k.carve(dockGoods('drums',blue),s*6.493,.214,5.919,.211);
                k.box(s*4.522,.259,.861,.346,.095,10.318,honey);
                k.rails(7.634*s,.221,.129,7.634*s,6.592,.975,6,steel);
            }
            k.carve(toolCabinet,1.022,.219,6.314,.22);
            break;
        case 'desert_stepwell_courtyard':
            for(const s of sides){
                k.box(0,2.154,s*6.322,12.635,.317,.405,turquoise);
                k.box(0,2.293,s*6.322,12.841,.118,.482,limewash);
                k.box(s*5.048,3.337,0,2.859,1.942,3.985,adobe);
                k.carve(mosaic,s*5.018,2.751,-2.024,.126);
                k.carve(windcatcher,s*5.377,4.168,.11,.198);
                k.carve(urns,s*3.642,2.072,-5.671,.143);
            }
            bunting(k,-4.981,4.977,4.147,-1.941,.83,13,[turquoise,scarlet,honey,cream]);
            return true;
        case 'dune_caravan_outpost':
            desert(.261);
            k.carve(camel,-3.081,.234,-3.565,.198,.44);
            k.carve(urns,2.976,.235,-5.764,.154);
            k.carve(tradeStall('silk',kiln),-5.957,.223,.871,.197,-1.573);
            k.carve(windcatcher,4.263,.23,4.768,.271);
            flag(-6.849,.237,-4.979,.17);
            break;
        case 'layered_rocks':
            hoodoo(k,-7.222,.321,-1.856,2.275,9.213,-1.518,true);
            hoodoo(k,6.524,.213,-2.017,2.242,7.476,1.474);
            hoodoo(k,3.828,6.109,2.424,1.684,7.969,1.883,true);
            break;
        case 'mesa_cliff':
            hoodoo(k,-8.238,7.024,-2.265,2.725,10.257,-1.572,true);
            hoodoo(k,-3.047,12.771,-1.311,2.88,6.75,.713);
            hoodoo(k,9.142,4.231,-1.949,2.42,9.687,.762,true);
            break;
        case 'mining_conveyor':
            k.carve(mineralBin,-5.557,.262,-2.871,.263);
            k.carve(mineralBin,-5.691,.251,-4.963,.278);
            k.carve(toolCabinet,6.492,.246,-4.828,.241);
            k.carve(dockGoods('drums',honey),6.52,.241,3.74,.221);
            for(const s of sides){
                k.rails(8.467*s,.263,-5.19,8.467*s,5.221,1.095,9,steel);
                flood(7.476*s,.246,-5.428,.215);
                k.box(5.051*s,.332,0,.316,.112,12.141,honey);
            }
            break;
        case 'mobile_sand_screener':
            k.carve(mineralBin,-2.275,.177,-2.094,.153);
            k.carve(toolCabinet,3.476,.168,-2.392,.136);
            k.carve(roadCone,.964,.112,1.359,.123);
            k.box(0,.22,-1.56,8.199,.091,.214,scarlet);
            break;
        case 'natural_arch':
            for(const s of sides){
                hoodoo(k,11.781*s,.446,-2.182,2.381,s===1?12.286:9.742,1.786*s,true);
                hoodoo(k,10.334*s,9.181,.155,1.785,s===1?10.024:7.119,.633*s);
            }
            break;
        case 'oil_pumpjack':
            oilfield(k);
            return true;
        case 'ore_sorting_turntable':
            k.carve(mineralBin,3.43,.174,2.772,.21);
            k.carve(mineralBin,3.41,.171,-2.744,.218);
            k.carve(toolCabinet,-3.841,.187,1.871,.161);
            k.rails(-2.476,.178,3.694,1.932,3.694,.757,4,tile);
            flood(-3.562,.174,-2.976,.123);
            break;
        case 'ore_transfer_loader':
            k.joint('vehicle_drive');
            for(const s of sides){
                k.box(s*1.124,1.35,.102,.468,.198,3.793,honey);
                k.box(s*.847,1.565,-1.732,.407,.261,.413,tile);
                k.box(s*.857,1.566,-1.929,.279,.178,.089,lamp);
                k.box(s*.877,1.155,1.837,.349,.204,.284,scarlet);
            }
            k.box(0,1.429,1.892,1.648,.313,.192,tile);
            k.carve(marker(honey),-.698,3.382,.338,.084);
            k.joint();
            break;
        case 'red_mesa_sky_arch':
            hoodoo(k,-4.476,.118,-1.593,1.133,5.772,-.443,true);
            hoodoo(k,4.386,.15,1.041,.973,4.715,.327);
            k.carve(banner,.131,6.138,1.411,.115);
            break;
        case 'sandstone_spire':
            hoodoo(k,-4.619,3.758,-2.221,1.683,13.541,-2.169,true);
            hoodoo(k,1.614,2.666,-2.938,1.53,12.209,2.443);
            hoodoo(k,-.143,7.328,2.781,1.296,13.997,1.811);
            break;
        case 'sandstone_wall_segment':
            hoodoo(k,-3.743,6.181,-1.051,1.717,6.512,-1.066,true);
            hoodoo(k,3.092,5.073,-1.126,1.433,5.594,.862);
            break;
        case 'sandstone_watchtower':
            for(const s of sides){
                k.box(0,8.678,s*3.496,7.642,.521,.936,kiln);
                k.box(0,8.721,s*3.989,7.729,.164,.261,turquoise);
                k.box(3.56*s,8.668,0,.896,.529,7.528,kiln);
                k.box(3.971*s,8.719,0,.213,.165,7.722,turquoise);
                k.box(0,10.16,3.655*s,7.831,.397,.729,limewash);
                for(let i=-3;i<4;i++)k.box(i*1.132,9.057,s*3.852,.341,.497,.736,cedar);
                k.carve(windcatcher,2.429*s,10.063,2.294*s,.238);
                agave(6.393*s,.256,-3.14,.195);
            }
            stoop(k,0,.305,-3.859,2.763,3.421,cedar,limewash);
            k.carve(tradeStall('orange',turquoise),5.76,.253,-4.891,.219);
            k.carve(camel,-5.696,.268,-4.379,.181);
            k.carve(urns,-2.627,.254,-5.216,.184);
            return true;
        case 'stirling_solar_dish':
            desert(.138);
            k.carve(dockGoods('drums',honey),3.463,.093,2.632,.165);
            k.carve(toolCabinet,-3.074,.097,-2.192,.157);
            for(const s of sides)k.box(s*2.151,.16,.032,.251,.121,6.955,honey);
            flood(3.757,.09,-3.376,.104);
            break;
        case 'striped_slot_canyon':
            hoodoo(k,-3.411,3.142,-2.803,1.039,4.813,.217,true);
            hoodoo(k,3.206,2.818,-3.451,1.179,4.661,-.232);
            hoodoo(k,3.283,2.832,2.331,.869,5.009,.106,true);
            break;
        case 'wind_carved_canyon_citadel':
            desert(.246);
            for(const s of sides){
                k.carve(tradeStall(s===1?'orange':'silk',s===1?turquoise:kiln),s*4.543,.22,-3.994,.204);
                flag(s*6.859,.212,-5.266,.174,-s);
                k.box(s*2.976,3.423,-1.54,3.797,.261,.713,limewash);
            }
            k.carve(urns,1.951,.216,-3.384,.177);
            balcony(k,0,3.299,-1.788,3.516,jade);
            bunting(k,-6.816,6.816,3.285,-5.269,.691,16,[cream,turquoise,honey,kiln]);
            break;
    }
    return false;
}
