import { type Joinery, carbon, cedar, copper, cream, honey, lamp, nickel, scarlet, sides, steel, tile } from './scenery-joinery';
import { court, balcony, stoop } from './scenery-streets';
import { dockGoods, marker, shard, storeSign, streetLamp, watchHut, windPine } from './voxel-crafts';
import { platformSeat, surveyArray, ticketBooth, toolCabinet } from './voxel-fixtures';
import { beacon, coreTray, ice, medicBox, mountainTent, orange, pack, pine, shuttleStop, skiRack, sled, snow, stoat } from './voxel-alpine';

// Irregular steps cut across a blue face to form one striated crystal.
// Keep the centre of the arches at its original clearance.
function pinnacle(k:Joinery,x:number,y:number,z:number,h:number,r:number,slope:number){
    const n=k.fine?7:5;
    for(let i=0;i<n;i++){
        const t=i/n,s=r*(1-.81*t);
        k.box(x+t*slope,y+h*(i+.45)/n,z+t*slope*.25,s*1.81,h*1.22/n,s*1.41,
            i===n-1?snow:t>.6?pack:t>.31?ice:0x4894c2);
        if(k.fine)k.box(x+t*slope-s*.359,y+h*(i+.53)/n,z+t*slope*.25-s*.63,
            s*.452,h*1.037/n,s*.395,i===n-1?snow:0xb3eff2);
    }
}

export function alpine(k:Joinery) {
    const id=k.meta.id;
    const fir=(x:number,y:number,z:number,pitch:number)=>k.carve(windPine('snow'),x,y,z,pitch);
    const mast=(x:number,z:number,h=.125,y=.263)=>k.carve(beacon,x,y,z,h);
    const snowfield=(height=.303)=>court(k,height,snow,pack);
    const light=(x:number,y:number,z:number,pitch=.156)=>k.carve(streetLamp('glacier'),x,y,z,pitch);
    switch(id){
        case 'alpine_rotating_snow_fan':
            snowfield(.274);
            k.carve(toolCabinet,2.08,.253,.147,.107);
            k.joint('snow_blower_fan');
            k.box(.066,3.217,-.647,.478,.47,.211,orange);
            k.box(.072,3.221,-.771,.197,.197,.096,tile);
            k.joint();mast(2.327,-2.346,.079,.259);
            return true;
        case 'aurora_science_habitat':
            snowfield(.272);
            k.carve(mountainTent,5.694,.242,4.487,.207);
            k.carve(coreTray,6.496,.245,-3.344,.114);
            k.carve(sled,-3.743,.249,-4.126,.175,.473);
            k.carve(surveyArray,5.916,.241,.762,.243);
            for(const x of [-3.649,0,3.638]){
                k.box(x,.31,-4.116,1.576,.135,3.625,steel);
                for(let i=0;i<5;i++)k.box(x,.393,-5.685+i*.746,1.5,.059,.093,honey);
                mast(x+.881,-5.643,.099,.247);
            }
            return true;
        case 'blue_ice_cathedral':
            for(const s of sides){
                pinnacle(k,s*4.13,4.84,-2.885,s===1?3.57:4.41,.779,.516*s);
                pinnacle(k,s*4.986,4.04,-2.371,3.966,.871,.79*s);
                pinnacle(k,s*3.825,3.809,2.815,4.224,1.08,.47*s);
            }
            break;
        case 'cable_car_station':
            for(const s of sides){
                fir(8.228*s,.226,4.859,.325);
                k.carve(skiRack,5.853*s,.214,-4.93,.209);
                k.carve(ticketBooth,7.782*s,.212,-4.023,.228);
                k.box(0,8.285,s*4.994,16.121,.431,.752,pine);
                k.box(0,8.182,s*5.341,16.125,.146,.199,orange);
                k.box(s*4.048,5.932,0,.572,.549,6.895,steel);
                for(const t of sides)k.strut(s*3.89,4.962,t*2.92,s*6.67,8.239,t*4.81,.285,pine);
                k.box(0,.271,s*5.168,8.576,.109,.293,orange);
            }
            k.carve(storeSign('ice',pine),0,7.575,-5.449,.207);
            return true;
        case 'chairlift_bullwheel_station':
            snowfield();
            for(const s of sides){
                k.carve(shuttleStop,s*4.484,.258,-2.586,.118);
                k.rails(s*4.941,.262,-2.01,s*4.941,3.187,1.14,6,orange);
                k.box(s*2.508,.318,.279,.215,.112,7.49,pine);
            }
            k.carve(skiRack,-3.625,.266,3.185,.169);
            k.carve(platformSeat,3.664,.274,3.328,.159);
            break;
        case 'frozen_bridge':
            for(const s of sides){
                k.box(0,13.332,3.614*s,36.78,.831,.629,pine);
                k.box(0,13.251,3.921*s,36.609,.114,.117,ice);
                for(const x of [-16.482,-5.47,5.49,16.51]){
                    k.box(x,13.21,3.601*s,1.652,1.685,.831,steel);
                    k.box(x,13.398,4.074*s,1.263,.247,.191,orange);
                    if(s===1)mast(x,2.821,.154,14.254);
                }
            }
            return true;
        case 'frozen_lake':
            k.carve(mountainTent,4.729,.493,1.15,.354,.325);
            k.carve(sled,.47,.538,-2.04,.178,-.43);
            k.carve(stoat,-6.041,.519,-3.86,.129);
            for(let i=0;i<5;i++){
                const x=-2.042+i*2.367;
                k.box(x,.576,3.481+.4*Math.cos(i),.194,.226,.831,0x8bb6d0,.876-i*.182);
            }
            break;
        case 'frozen_waterfall_gorge':
            pinnacle(k,3.116,2.728,-1.956,3.732,.631,.37);
            pinnacle(k,4.213,2.01,-1.176,3.337,.85,.29);
            fir(-3.469,4.272,-.841,.138);
            break;
        case 'glacier_cliff':
            pinnacle(k,-6.152,12.414,1.518,7.43,1.917,-1.176);
            pinnacle(k,-8.719,9.341,1.146,8.523,1.706,-1.667);
            pinnacle(k,7.148,11.733,.562,7.927,1.455,.741);
            break;
        case 'glacier_core_drill':
            snowfield();
            k.carve(coreTray,-3.537,.263,-1.08,.164);
            k.carve(coreTray,-3.55,.265,.426,.164);
            k.carve(toolCabinet,3.562,.263,.173,.225);
            for(const s of sides){
                k.strut(s*3.046,.231,1.876,s*1.133,4.556,.063,.182,pine);
                mast(4.117*s,-2.923,.107);
                k.box(s*1.339,.471,0,.496,.452,4.239,pine);
            }
            break;
        case 'glacier_observation_deck':
            snowfield();
            fir(-3.766,.27,2.726,.213);
            k.carve(platformSeat,1.941,.269,-2.855,.183);
            k.carve(shuttleStop,-1.201,.272,-3.193,.136);
            k.carve(stoat,3.631,.25,2.457,.137);
            k.carve(surveyArray,-1.803,3.011,.871,.156);
            break;
        case 'glacier_portcullis':
            snowfield();
            k.joint('moving_gate');
            for(const s of sides){
                k.box(0,.637,s*.226,6.045,.382,.203,pine);
                for(let i=0;i<6;i++)k.box(-2.445+i*.978,.601,s*.317,.625,.211,.116,orange);
            }
            k.joint();
            mast(4.25,0,.184);
            mast(-4.25,0,.184);
            return true;
        case 'glacier_wall_segment':
            for(let i=0;i<4;i++)pinnacle(k,-3.845+i*2.281,6.561,.627-i*.312,
                [4.43,3.561,5.587,4.994][i],.852,.458-i*.249);
            break;
        case 'ice_arch':
            for(const s of sides){
                pinnacle(k,s*10.154,10.612,-.198,s<0?9.423:6.964,1.481,s*2.042);
                pinnacle(k,s*8.391,11.281,.65,6.793,1.121,s*1.17);
                pinnacle(k,s*11.487,8.74,1.118,7.431,1.211,s*1.732);
            }
            break;
        case 'ice_canyon_needle_pair':
            pinnacle(k,-3.677,.533,-1.772,4.942,.616,-1.241);
            pinnacle(k,3.411,.324,1.067,5.386,.654,1.82);
            pinnacle(k,.457,1.96,-1.349,5.119,.623,.713);
            break;
        case 'ice_harbor_rolling_crane':
            snowfield(.258);
            k.carve(dockGoods('ice',orange),-5.585,.22,-4.975,.24);
            k.carve(watchHut(pine,orange),4.721,.23,-5.028,.261);
            k.joint('lift_carriage');
            for(const s of sides){
                k.box(s*3.413,1.212,.087,.486,.66,3.327,pine);
                k.box(s*3.417,1.331,.092,.497,.188,3.361,orange);
            }
            k.joint();
            return true;
        case 'ice_sample_carousel':
            snowfield();
            k.carve(toolCabinet,-4.248,.26,-.786,.147);
            k.carve(coreTray,3.775,.269,-2.962,.183);
            k.carve(sled,3.748,.259,.436,.151,1.739);
            k.joint('carousel_drive');
            k.drum(0,1.004,0,.438,.693,pine,.821,8);
            k.drum(0,1.665,0,.425,.115,lamp,1,8);
            k.joint();
            return true;
        case 'ice_shelf_tunnel':
            for(const s of sides){
                k.carve(shard(true),s*4.292,4.383,-1.485,.259);
                k.box(s*4.514,.253,-2.943,1.658,.659,1.439,ice);
                k.carve(beacon,s*4.514,.55,-3.477,.084);
            }
            break;
        case 'icy_cave_gate':
            for(const s of sides){
                pinnacle(k,9.971*s,11.211,-5.152,7.486,1.963,s*1.431);
                pinnacle(k,11.356*s,7.821,-6.74,7.54,1.361,s*.731);
                fir(s*7.025,16.957,1.933,.421);
            }
            break;
        case 'jagged_ice_spire':
            pinnacle(k,-5.741,2.257,1.231,17.423,1.813,-3.425);
            pinnacle(k,-3.814,6.536,-2.411,17.112,1.868,-2.736);
            pinnacle(k,4.118,1.049,-3.959,15.581,1.717,5.261);
            pinnacle(k,4.684,4.57,-1.715,20.878,1.592,2.331);
            break;
        case 'polar_geodesic_dome':
            snowfield();
            k.carve(surveyArray,-3.725,.275,3.126,.195);
            k.carve(sled,-3.668,.251,-3.198,.158);
            k.carve(medicBox,3.795,.268,-3.457,.139);
            for(const s of sides)mast(s*4.271,.117,.164);
            break;
        case 'polar_lighthouse':
            pinnacle(k,-4.395,.775,-.225,6.882,1.195,-1.171);
            pinnacle(k,-6.443,.558,.053,4.026,.969,-.664);
            fir(3.538,1.05,-2.738,.243);
            k.carve(stoat,-2.437,2.462,-3.142,.168);
            break;
        case 'polar_observatory_shutter':
            snowfield(.254);
            k.carve(coreTray,-1.427,.225,-3.754,.167);
            k.carve(surveyArray,3.373,.221,-2.397,.219);
            for(const s of sides){
                k.box(3.019,.262,s*.67,2.53,.117,.122,pine);
                mast(3.657,s*1.273,.084,.224);
            }
            break;
        case 'polar_rescue_winch':
            snowfield();
            k.carve(medicBox,-3.415,.259,-2.83,.221);
            k.carve(sled,2.412,.257,-2.741,.201);
            k.carve(skiRack,-3.71,.276,.652,.168,Math.PI*.5);
            k.carve(storeSign('ice',scarlet),0,3.551,-.601,.154);
            k.box(0,4.283,-.367,5.094,.246,.733,pine);
            break;
        case 'polar_research_station':
            k.carve(sled,5.029,.223,-5.312,.241);
            k.carve(surveyArray,-8.235,.217,-3.42,.253);
            k.carve(medicBox,8.585,.216,-3.33,.227);
            k.carve(coreTray,-5.222,.212,-5.07,.223);
            for(const s of sides)mast(s*8.206,4.709,.158,.175);
            return true;
        case 'polar_solar_tracker':
            snowfield();
            k.carve(toolCabinet,-3.683,.264,-2.628,.146);
            k.carve(medicBox,3.726,.272,-2.533,.111);
            k.box(0,.31,2.281,8.472,.159,.288,orange);
            k.joint('tracker_tilt');
            for(const s of sides)k.box(0,4.007,1.855*s,5.681,.227,.146,pine);
            k.joint();
            return true;
        case 'polar_tracked_science_rover':
            k.joint('vehicle_drive');
            for(const s of sides){
                k.box(1.321*s,1.181,-.106,.978,.278,5.077,pine);
                k.box(1.658*s,1.223,-.142,.327,.111,4.964,orange);
                k.box(.743*s,1.844,-2.553,.514,.39,.223,tile);
                k.box(.741*s,1.866,-2.665,.404,.257,.091,lamp);
                k.box(.923*s,3.875,.174,.194,.284,3.712,steel);
            }
            k.box(0,1.651,-2.518,2.151,.235,.223,carbon);
            k.carve(medicBox,-.512,3.823,1.329,.112);
            k.carve(marker(honey,true),.656,3.833,-1.052,.097);
            k.joint();
            return true;
        case 'polar_tracking_array':
            snowfield();
            k.carve(surveyArray,-3.628,.268,-2.417,.161);
            k.carve(watchHut(orange,steel),3.311,.267,2.687,.193);
            k.rails(-4.14,.275,3.691,1.747,3.691,.769,6,pine);
            k.box(.147,.317,2.652,6.697,.116,.342,pine);
            mast(-3.87,2.581);
            break;
        case 'rotary_snow_plow':
            k.joint('vehicle_drive');
            k.box(-.103,3.068,-.335,1.653,.193,.57,pine);
            for(const s of sides){
                k.box(1.364*s,1.227,-.012,.799,.244,4.307,pine);
                k.box(1.449*s,1.251,.018,.697,.119,4.033,honey);
                k.box(s*1.32,1.64,-2.86,.572,.271,.487,carbon);
                k.box(s*1.316,1.69,-3.074,.355,.187,.163,lamp);
                k.carve(marker(honey),s*.461,3.038,-.335,.073);
            }
            k.joint();
            break;
        case 'ski_jump_service_lift':
            snowfield();
            k.joint('lift_carriage');
            for(const s of sides){
                k.box(0,1.344,s*1.779,4.181,.469,.254,pine);
                k.box(0,1.497,s*1.923,4.155,.097,.125,honey);
            }
            k.joint();
            k.carve(skiRack,3.3,.249,-2.771,.143);
            k.carve(shuttleStop,-3.291,.254,-2.687,.123);
            return true;
        case 'ski_resort_cable_gondola':
            // Two landings on opposite sides of the open cable run.
            for(const s of sides){
                k.carve(skiRack,3.068*s,.23,5.949*s,.18);
                fir(-3.633*s,.218,5.709*s,.236);
                k.box(0,.262,5.163*s,7.861,.109,.197,orange);
            }
            k.joint('gondola_carrier');
            for(const s of sides){
                k.box(0,1.595,-4+s*1.131,2.238,.349,.23,scarlet);
                k.box(0,1.831,-4+s*1.131,2.278,.148,.233,cream);
            }
            k.joint();
            return true;
        case 'ski_resort_chalet':
            snowfield(.256);
            for(const s of sides){
                fir(s*6.495,.226,3.323,s===1?.263:.363);
                k.carve(skiRack,s*3.845,.231,-4.832,.174);
                k.carve(platformSeat,6.578*s,.224,-1.262,.181,Math.PI*.5);
                k.box(s*5.222,3.424,-3.571,.577,6.482,.692,cedar);
                k.box(s*5.215,3.339,-3.693,.629,.323,.733,orange);
            }
            k.carve(sled,-6.397,.219,-4.762,.179,-.269);
            k.box(0,4.448,-3.997,5.491,.213,.921,cedar);
            k.carve(storeSign('ice',pine),0,4.253,-4.443,.177);
            break;
        case 'snow_cabin':
            k.carve(sled,-3.771,.334,-6.486,.215,-.356);
            k.carve(skiRack,3.819,.334,-5.593,.22);
            k.carve(stoat,6.226,.235,-5.846,.124);
            k.carve(dockGoods('timber'),-3.155,.329,5.413,.238);
            light(-1.71,.364,-6.593);
            break;
        case 'snow_lodge_and_sauna':
            snowfield(.296);
            k.carve(dockGoods('timber'),6.547,.276,.697,.195,1.57);
            k.carve(skiRack,1.437,.272,-4.096,.148);
            k.carve(sled,-4.658,.265,-5.427,.158);
            light(6.284,.246,-5.354,.125);
            fir(6.092,.257,3.427,.231);
            break;
        case 'snow_monastery_courtyard':
            snowfield(.314);
            for(const s of sides){
                k.carve(streetLamp('lantern'),5.068*s,.251,-7.389,.231);
                fir(s*9.619,.266,-3.692,.355);
                fir(s*9.614,.267,5.32,.293);
                k.box(s*2.222,.346,-6.511,.278,.125,4.369,copper);
            }
            stoop(k,0,.351,-6.471,4.188,4.871,cedar,scarlet);
            balcony(k,0,4.555,5.73,9.212,cedar);
            break;
        case 'snowcat':
            for(const s of sides){
                k.box(s*2.275,2.378,.117,.819,.263,4.923,pine);
                k.box(s*2.681,2.377,.03,.171,.127,4.33,orange);
                k.box(s*.768,1.881,-2.679,.731,.73,.825,steel);
                k.box(s*.765,2.095,-3.021,.679,.48,.297,tile);
                k.box(s*.771,2.154,-3.174,.511,.268,.112,lamp);
                k.carve(marker(honey),s*1.494,4.063,-1.963,.068);
                k.box(s*1.338,4.147,-.937,.163,.235,2.372,nickel);
            }
            k.carve(medicBox,-1.078,2.35,1.801,.179);
            k.carve(coreTray,.899,2.347,1.729,.166);
            return true;
        case 'snowy_fir_cluster':
            fir(-3.482,1.325,4.981,.312);
            fir(4.289,1.013,-4.015,.317);
            k.carve(stoat,.474,1.734,-3.031,.205);
            break;
    }
    return false;
}
