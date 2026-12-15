import { type Joinery, carbon, cedar, copper, cream, glass, honey, jade, lamp, nickel, scarlet, sides, steel, tile } from './scenery-joinery';
import { balcony, bunting, court, sand } from './scenery-streets';
import { dockGoods, marker, planter, storeSign, tradeStall, watchHut, windPine } from './voxel-crafts';
import { teaTable } from './voxel-woodland';
import { compressor, parcelBox, toolCabinet } from './voxel-fixtures';
import { barrow, barley, calf, clover, fruitCrate, grapevine, leaf, milkCans, oat, pasture, rice, rooster, rye, scarecrow, sunflowerRow } from './voxel-harvest';

const spruce=0x164e43, red=0xb43d2f, sky=0x389293;

// Most of the tractor and baler bodies share a rig. The front of the cab
// carries a visor, two step plates and wing mirrors. Rear equipment is
// specific to the operation, leaving driven wheels and reels free.
function tow(k:Joinery,seeder:boolean) {
    const accent=seeder?rye:scarlet;
    k.joint('vehicle_drive');
    k.box(0,2.685,-1.112,2.227,.178,.452,spruce);
    k.box(0,2.691,-1.331,2.257,.085,.097,accent);
    k.box(0,1.073,-1.651,1.601,.562,.441,carbon);
    k.box(0,1.197,-1.882,1.498,.092,.132,nickel);
    for(const s of sides) {
        k.box(s*.64,1.321,-1.759,.396,.301,.31,steel);
        k.box(s*.646,1.345,-1.924,.294,.161,.085,lamp);
        k.box(s*1.131,.817,-.064,.405,.15,1.247,steel);
        k.box(s*1.122,1.197,-.074,.349,.118,1.595,accent);
        k.box(s*1.262,2.366,-1.109,.16,.462,.233,carbon);
        k.strut(.836*s,2.495,-.942,1.248*s,2.474,-1.083,.087,tile);
    }
    if(seeder) {
        k.box(0,.963,3.968,5.797,.229,.285,spruce);
        for(let i=0;i<6;i++){
            const x=i*.934-2.335;
            k.box(x,1.045,3.951,.219,.472,.281,barley);
            k.box(x,1.296,3.968,.393,.07,.376,rye);
        }
        k.carve(marker(honey),.722,2.678,.872,.079);
    }else{
        k.box(0,1.177,4.921,2.847,.296,.431,spruce);
        for(const s of sides){
            k.box(s*1.125,1.178,5.151,.442,.199,.137,scarlet);
            k.box(s*.967,1.927,4.056,.229,.222,2.176,rye);
        }
        k.carve(marker(scarlet,true),-.672,2.681,.817,.079);
    }
    k.joint();
}

function combine(k:Joinery,big:boolean) {
    const y=big?1.8:1,z=big?-3.8:-2.8,dx=big?2.702:2.668;
    k.joint('header_reel');
    for(const s of sides) {
        // Spokes stay on the rotating axle, including during scrubbing.
        const r=big?.792:.559;
        k.box(s*dx,y,z,.297,.524,.526,carbon);
        k.box(s*(dx+.181),y,z,.124,.273,.274,honey);
        for(let i=0;i<5;i++){
            const a=i*.4*Math.PI;
            k.strut(s*(dx+.074),y,z,s*(dx+.074),y+Math.sin(a)*r,z+Math.cos(a)*r,.116,big?spruce:scarlet);
        }
    }
    k.joint();
    if(big){
        k.joint('unload_auger');
        k.box(5.249,3.761,.973,.75,.369,.644,rye);
        k.box(5.253,3.498,.978,.788,.214,.704,carbon);
        k.joint();
        // Two hinges and a raised air intake carry the auger and roof grille.
        k.box(1.844,3.187,1.016,.776,.502,.674,spruce);
        k.box(2.141,3.216,1.011,.327,.369,.797,rye);
        k.box(0,4.963,-1.234,.949,.967,.803,steel);
        k.box(0,5.234,-1.231,1.133,.146,1.019,spruce);
        k.box(0,4.827,-2.642,3.491,.233,.573,spruce);
        k.box(0,4.864,-2.909,3.371,.09,.084,rye);
        for(const s of sides){
            k.box(s*1.544,3.341,-2.636,.603,.281,.413,tile);
            k.box(s*1.552,3.371,-2.831,.456,.127,.141,lamp);
            k.box(s*1.683,3.793,.462,.271,.521,3.906,spruce);
            k.box(s*1.784,3.713,.456,.215,.21,3.911,rye);
        }
    }else{
        k.box(0,2.659,-1.049,2.181,.21,.421,spruce);
        k.box(0,2.713,-1.293,2.221,.094,.152,rye);
        for(const s of sides){
            k.box(s*1.392,1.685,-.481,.513,.198,2.526,barley);
            k.box(s*1.139,1.773,-1.328,.391,.252,.417,carbon);
            k.box(s*1.127,1.782,-1.555,.303,.139,.123,lamp);
        }
    }
}

function sectional(k:Joinery,water:boolean){
    k.joint('moving_gate');
    for(const s of sides) {
        k.box(0,2.67,s*.283,4.498,.483,.224,water?sky:red);
        k.box(0,2.669,s*.393,4.418,.124,.164,cream);
        k.box(s*1.986,2.682,0,.274,4.728,.689,water?spruce:cedar);
    }
    k.joint();
    if(water){
        k.box(0,.161,-.06,4.138,.302,9.926,sky);
        k.box(0,.187,-1.655,3.221,.297,.55,0x86d5ca);
        k.box(0,.219,1.223,2.832,.23,.34,0x68bfb9);
        k.carve(dockGoods('pump',clover),5.352,.187,-2.77,.165);
        k.box(4.429,.168,-1.063,4.069,.25,6.631,sand);
    }else{
        court(k,.141,sand);
        k.carve(rooster,3.483,.107,-1.38,.148);
        k.carve(dockGoods('straw'),-3.317,.101,1.383,.161);
        k.carve(storeSign('barn',red),.053,5.175,-.749,.143);
        k.box(0,5.658,-.538,4.956,.279,.807,cedar);
    }
}

export function farm(k:Joinery){
    const id=k.meta.id;
    const soil=(y=.197,c=0xaea169)=>court(k,y,c,0x736344);
    const bale=(x:number,y:number,z:number,pitch=.177)=>k.carve(dockGoods('straw'),x,y,z,pitch);
    const seeds=(x:number,y:number,z:number,pitch=.176)=>k.carve(fruitCrate,x,y,z,pitch);
    const flowers=(x:number,y:number,z:number,pitch=.151,angle=0)=>k.carve(sunflowerRow,x,y,z,pitch,angle);
    const tree=(x:number,y:number,z:number,pitch=.256)=>k.carve(windPine('orchard'),x,y,z,pitch);
    const milk=(x:number,y:number,z:number,pitch=.146)=>k.carve(milkCans,x,y,z,pitch);
    switch(id){
        case 'apple_orchard_terraces':
            k.box(1.127,.089,-1.311,15.286,.206,11.828,pasture);
            k.box(.087,.21,-5.717,11.678,.094,1.847,sand);
            k.carve(barrow,-2.855,.243,-5.607,.166);
            seeds(3.338,.218,-5.824);
            seeds(1.371,.219,-5.719,.151);
            k.carve(scarecrow,-5.118,.196,-5.571,.149);
            break;
        case 'barn_sectional_door':
        case 'irrigation_lock_pump_house':
            sectional(k,id.startsWith('irrigation'));
            return true;
        case 'center_pivot_irrigator':
            soil(.154,pasture);
            k.joint('carousel_drive');
            for(const s of sides){
                k.box(s*4.235,1.942,0,7.923,.155,.29,sky);
                for(let i=0;i<6;i++){
                    const x=(1.013+i*1.221)*s;
                    k.box(x,1.723,0,.131,.557,.159,steel);
                    k.box(x,1.429,0,.265,.114,.273,honey);
                }
            }
            k.joint();
            for(const s of sides){
                k.carve(rice,3.868*s,.136,-2.677,.296);
                k.carve(rice,-3.646*s,.136,2.748,.286);
            }
            return true;
        case 'combine_harvester':
        case 'working_crop_harvester':
            combine(k,id==='combine_harvester');
            return true;
        case 'dairy_feed_mixer':
            soil(.258);
            milk(3.476,.234,-2.858);
            k.carve(calf,.953,.211,-2.778,.143,.413);
            flowers(-1.347,.229,-3.427,.122);
            k.rails(3.679,.218,.112,3.675,3.817,.803,5,cedar);
            break;
        case 'farm_pivot_windmill':
            soil(.215,pasture);
            k.joint('windmill_sails');
            for (const s of sides){
                k.box(s*2.687,4.392,-2.101,1.287,.498,.181,cream);
                k.box(s*3.037,4.395,-2.128,.317,.512,.214,red);
                k.box(0,4.391+s*2.677,-2.101,.497,1.297,.182,cream);
                k.box(0,4.397+s*3.038,-2.129,.538,.312,.217,red);
            }
            k.box(0,4.391,-2.353,.68,.67,.306,cedar);
            k.box(0,4.394,-2.569,.353,.363,.168,rye);
            k.joint();
            k.drum(0,.143,0,1.411,.598,0x817066,.888,10);
            k.box(0,4.403,-1.011,.319,.304,2.143,cedar);
            flowers(3.502,.18,-3.26);
            bale(-2.389,.184,2.637,.155);
            k.carve(rooster,1.053,.191,-3.438,.131);
            return true;
        case 'farm_water_tower':
            k.drum(0,11.574,0,3.066,.713,clover,1,16);
            k.drum(0,12.237,0,3.071,.163,cream,1,16);
            k.drum(0,11.387,0,3.078,.209,copper,1,16);
            k.carve(storeSign('seed',spruce),0,10.58,-3.009,.213);
            tree(4.189,.359,3.775,.219);
            flowers(1.722,.232,-4.443,.21);
            k.carve(dockGoods('pump',clover),-3.586,.354,-4.292,.206);
            k.rails(-5.334,.369,5.47,5.346,5.47,1.148,9,cedar);
            break;
        case 'farm_windbreak_lane':
            soil(.182,pasture);
            k.box(0,.18,0,3.946,.079,16.785,sand);
            for(const s of sides){
                k.box(1.136*s,.218,0,.517,.043,16.627,0x94704c);
                flowers(5.016*s,.158,-1.881,.209,1.571);
                k.rails(5.581*s,.153,-7.748,5.581*s,7.939,.761,11,cedar);
                k.carve(rooster,s*3.289,.147,-7.227,.128,s===1?Math.PI:0);
            }
            return true;
        case 'farmhouse':
            tree(-6.894,.367,-4.517,.237);
            k.carve(teaTable,5.852,.341,-6.537,.194);
            k.carve(parcelBox,-5.733,.358,-6.859,.187);
            k.carve(rooster,-3.431,.371,-6.39,.141);
            flowers(3.415,.366,-6.597,.211);
            k.rails(-8.241,.35,6.937,8.208,6.937,.996,14,cedar);
            break;
        case 'field_fence':
            for(const s of sides){
                k.box(0,1.135,s*.093,8.042,.185,.141,cedar);
                k.box(0,.438,s*.094,8.02,.159,.144,cedar);
                k.box(s*3.956,1.334,0,.311,.244,.334,red);
                k.box(s*3.955,1.481,0,.351,.106,.371,oat);
                k.box(s*2.127,.847,-.156,.692,.538,.124,clover);
                k.box(s*2.122,.851,-.238,.173,.343,.115,honey);
            }
            return true;
        case 'grain_bucket_elevator':
            soil(.238);
            k.joint('lift_carriage');
            for(const s of sides){
                k.box(.01,1.224,s*1.716,7.26,.464,.319,spruce);
                k.box(.01,1.307,s*1.876,7.224,.186,.117,rye);
            }
            k.joint();
            bale(4.749,.219,-1.565,.137);
            k.carve(toolCabinet,-4.75,.197,-1.714,.129);
            return true;
        case 'grain_silo':
            for(const s of sides){
                k.box(s*8.619,3.116,.511,.476,5.779,.669,cedar);
                k.box(s*8.622,5.857,.501,.582,.449,7.074,red);
                k.box(s*6.237,5.844,.506,5.216,.415,7.012,red);
                k.rails(s*9.667,.423,-6.716,s*9.667,6.016,1.05,10,steel);
                k.carve(marker(honey),s*8.416,5.989,-2.545,.113);
            }
            k.carve(watchHut(red,cedar),-7.876,.397,-5.813,.226);
            bale(6.142,.384,-5.913,.219);
            bale(2.964,.4,-5.919,.224);
            k.carve(barrow,-1.783,.383,-5.991,.177);
            break;
        case 'greenhouse':
            for(const s of sides){
                k.box(0,2.059,s*5.642,15.607,.213,.313,spruce);
                k.box(0,3.748,s*5.628,15.632,.178,.331,clover);
                for(let i=0;i<5;i++)k.box(i*3.838-7.692,2.302,5.619*s,.214,3.809,.275,clover);
                flowers(8.347*s,.212,-.553,.211,1.57);
                seeds(s*4.156,.225,-6.016,.137);
            }
            k.carve(storeSign('seed',spruce),0,3.091,-5.823,.169);
            break;
        case 'hay_bales':
            for(const s of sides){
                for(let i=0;i<3;i++){
                    k.box(-2.24+i*1.747,1.31,s*2.503+.381,.192,2.669,.494,barley);
                }
                k.box(s*1.145,4.627,.396,.167,.242,4.832,copper);
                k.box(s*1.144,4.701,.413,.175,.146,4.841,oat);
            }
            k.carve(rooster,.061,4.54,-1.066,.162);
            break;
        case 'hay_loader_forklift':
            k.joint('vehicle_drive');
            k.box(0,2.691,-.211,2.171,.231,2.093,spruce);
            k.box(0,2.709,-1.31,2.109,.132,.221,rye);
            for(const s of sides){
                k.box(s*.788,2.496,-1.22,.391,.278,.278,tile);
                k.box(s*.791,2.501,-1.366,.242,.134,.098,lamp);
                k.box(s*1.097,1.229,.091,.467,.188,3.837,clover);
            }
            k.joint();
            break;
        case 'hilltop_stone_silo_farm':
            soil(.273,pasture);
            k.carve(calf,5.227,.253,-3.137,.188,Math.PI);
            bale(2.821,.254,-3.951,.195);
            k.carve(barrow,-4.281,.242,-5.177,.159);
            milk(1.733,.247,-4.371);
            k.rails(7.367,.235,-5.148,7.367,4.713,.81,8,cedar);
            break;
        case 'irrigation_pump':
            for(const s of sides){
                k.box(0,.304,s*2.812,10.18,.122,.264,sky);
                k.box(4.811*s,.469,0,.811,.582,5.364,steel);
                k.drum(4.852*s,.681,.172,.647,1.034,clover);
                k.drum(4.852*s,1.434,.172,.683,.277,honey);
                k.drum(4.852*s,1.704,.172,.476,.142,tile);
            }
            flowers(-2.181,.278,-3.392);
            k.carve(toolCabinet,3.425,.266,-3.243,.134);
            break;
        case 'orchard_cherry_sorter':
            soil(.145);
            seeds(-3.358,.127,-2.329);
            seeds(-1.389,.126,-2.389,.165);
            k.carve(barrow,4.631,.122,-2.248,.155);
            k.box(0,1.284,-1.114,8.336,.219,.414,red);
            k.carve(storeSign('seed',red),1.037,2.258,1.245,.138);
            k.box(1.012,2.732,1.419,3.776,.391,.871,cedar);
            break;
        case 'orchard_packing_shed':
            for(const s of sides){
                seeds(s*6.891,.767,-4.881,.187);
                seeds(s*4.429,.696,-4.844,.195);
                k.box(s*4.989,4.598,-4.394,6.041,.313,1.223,spruce);
                for(let i=-2;i<=2;i++)k.box(4.969*s+i*1.161,4.533,-4.961,.546,.32,.26,cream);
            }
            k.carve(storeSign('seed',clover),0,4.165,-4.405,.203);
            k.box(0,4.325,-4.216,3.844,.448,.716,cedar);
            break;
        case 'orchard_sorting_line':
            soil(.136);
            seeds(4.777,.104,-.925,.188);
            seeds(4.791,.107,1.267,.188);
            k.carve(barrow,-3.069,.111,-1.948,.173);
            flowers(-2.292,.109,1.915);
            k.box(0,1.316,-1.218,8.326,.176,.391,rye);
            break;
        case 'orchard_windbreak':
            tree(-1.436,.759,-1.416,.268);
            k.carve(rooster,.358,.316,-2.661,.163);
            tree(3.189,.326,1.141,.231);
            break;
        case 'power_pylon':
            for(const s of sides){
                k.box(0,6.743,2.478*s,5.614,.462,.545,tile);
                k.box(0,6.852,2.828*s,5.665,.189,.215,honey);
                k.box(2.457*s,6.744,0,.539,.457,5.613,tile);
                k.box(0,13.981,1.864*s,4.156,.327,.457,steel);
                k.box(1.875*s,13.994,0,.457,.332,4.188,steel);
                k.carve(compressor,4.374*s,.356,-3.902,.254);
                k.rails(5.673*s,.356,-5.391,5.673*s,5.41,.931,8,steel);
            }
            break;
        case 'red_barn_courtyard':
            soil(.289,pasture);
            k.carve(calf,4.559,.266,-3.934,.186,Math.PI);
            milk(-4.922,.254,-3.778,.176);
            bale(-2.691,.257,-4.096);
            k.carve(rooster,.115,.254,-4.424,.161);
            k.box(-1.21,.227,-5.217,9.618,.232,1.94,sand);
            k.rails(-5.874,.257,-5.936,3.335,-5.936,.912,7,cedar);
            flowers(-3.378,.239,-5.963);
            break;
        case 'rotary_milking_parlor':
            soil(.156,pasture);
            k.drum(0,.093,0,2.638,.376,steel,1,16);
            k.drum(0,.437,0,2.094,.313,clover,1,16);
            k.drum(0,.535,0,.28,1.495,steel,1,8);
            k.drum(0,1.981,0,.448,.217,cream,.824,8);
            milk(-3.959,.129,-1.793);
            milk(-3.976,.131,-.387,.148);
            k.carve(calf,3.955,.12,1.261,.148,-1.571);
            k.rails(-4.635,.119,3.177,4.434,3.177,.803,8,cedar);
            break;
        case 'seed_planter_tractor':
        case 'working_hay_baler':
            tow(k,id==='seed_planter_tractor');
            return true;
        case 'seedling_glasshouse':
            k.box(0,.563,-4.763,16.627,.457,2.192,sand);
            k.box(-7.831,.566,1.01,1.737,.455,7.231,leaf);
            for(const s of sides){
                flowers(6.082*s,.784,-5.211,.196);
                k.carve(planter(cedar,scarlet),3.313*s,.764,-5.341,.14);
                k.box(4.29*s,3.896,-4.189,6.461,.303,.588,clover);
                k.box(4.268*s,4.045,-4.362,6.406,.146,.364,oat);
            }
            k.carve(barrow,-7.883,.739,2.763,.138,1.576);
            break;
        case 'silo_pipe':
            for(const s of sides){
                k.box(-.918,5.131,s*.321,6.311,.254,.157,clover);
                for(let i=0;i<6;i++)k.box(-3.481+i*1.061,5.147,s*.326,.183,.491,.176,honey);
            }
            break;
        case 'stone_farm_estate':
            k.box(-4.687,.378,-5.814,6.431,.489,2.221,sand);
            k.carve(tradeStall('peach',leaf),-5.488,.593,-5.516,.173);
            tree(7.556,.69,-5.016,.217);
            k.box(4.735,.404,-5.827,6.692,.516,2.222,0x806552);
            k.box(4.738,.619,-5.836,6.584,.152,2.11,leaf);
            flowers(4.617,.611,-5.933,.167);
            seeds(-2.729,.605,-6.137,.157);
            k.box(0,4.242,-4.89,5.339,.437,1.161,spruce);
            k.carve(storeSign('sun',clover),0,3.914,-5.478,.177);
            break;
        case 'terraced_rice_farm':
            // Each seed row sits on a different contour. Keep the flat
            // flooded centre of each paddy visible between the banks.
            for(let i=0;i<4;i++){
                const z=-3.501+i*2.337,y=.494+i*.631;
                k.box(-.534+i*.364,y,z,10.858,.194,.691,leaf);
                for(let j=-1;j<=1;j++)k.carve(rice,-.513+i*.366+j*3.592,y+.047,z,.219);
            }
            k.box(.553,.103,-5.893,13.624,.294,2.481,leaf);
            k.box(.568,.259,-5.966,11.436,.108,1.484,sand);
            k.box(-.334,.293,-5.184,8.043,.133,.348,pasture);
            k.carve(scarecrow,2.121,.306,-5.213,.165);
            break;
        case 'terraced_vineyard_gateway':
            soil(.164);
            for(const s of sides){
                k.carve(grapevine,s*3.264,.115,-1.839,.184);
                k.carve(grapevine,s*3.561,.129,2.129,.196,Math.PI*.5);
                k.box(3.197*s,4.424,0,1.231,.314,1.851,clover);
            }
            bunting(k,-3.311,3.331,6.362,-.833,.732,9,[clover,0x6c4058,rye]);
            break;
        case 'tile_roof_granary':
            tree(4.951,.729,3.293,.204);
            bale(-3.212,.735,-4.317,.204);
            k.carve(barrow,3.606,.748,-4.376,.176);
            k.carve(rooster,1.83,.719,-4.669,.146);
            for(const s of sides){
                k.box(s*4.983,.329,-4.146,.98,.631,1.675,steel);
                k.box(s*4.988,3.43,-3.783,.642,.425,2.151,cedar);
                k.box(s*4.993,3.303,-4.452,.774,.163,.832,copper);
            }
            k.box(0,.431,-4.363,3.653,.386,2.47,0x81736a);
            balcony(k,0,3.784,-3.763,4.881,cedar);
            break;
        case 'tool_shed':
            k.carve(toolCabinet,4.518,.282,-5.687,.224);
            k.carve(barrow,-3.741,.287,-5.536,.202);
            k.carve(dockGoods('timber'),-5.731,.273,.573,.244,1.566);
            k.box(5.223,3.807,.968,.589,.383,5.768,cedar);
            k.panes(0,2.804,6.069,6.778,1.518,6,cedar,glass);
            break;
        case 'tractor':
            k.joint('tractor_drive');
            k.box(0,1.339,-2.406,1.179,.712,.256,spruce);
            for(let i=-2;i<=2;i++)k.box(i*.178,1.345,-2.54,.086,.579,.086,nickel);
            for(const s of sides){
                k.box(s*.688,1.836,-2.238,.376,.312,.411,tile);
                k.box(s*.686,1.865,-2.442,.287,.198,.113,lamp);
                k.box(s*1.081,2.247,1.152,.548,.249,2.387,spruce);
                k.box(s*1.302,2.188,1.147,.176,.116,2.35,rye);
                k.strut(s*.757,3.615,-.143,s*.906,3.252,-.995,.129,carbon);
                k.box(s*.906,3.178,-.988,.193,.297,.386,steel);
            }
            for(const s of sides){
                for(const rear of [true,false]){
                    k.joint('wheel_'+s+'_'+(rear?'116':'-156'));
                    k.box(1.242*s,rear?.984:.656,rear?1.16:-1.56,.287,.279,.281,steel);
                    k.box(1.394*s,rear?.984:.656,rear?1.16:-1.56,.108,.163,.161,rye);
                }
            }
            k.joint('tractor_drive');
            k.carve(marker(honey),-.711,3.664,1.214,.069);
            k.joint();
            return true;
        case 'wind_turbine':
            k.joint('wind_rotor');
            for(let i=0;i<3;i++){
                const a=i*Math.PI*2/3,x=Math.sin(a),y=Math.cos(a);
                k.strut(9.971*x,31+9.971*y,-2.689,11.064*x,31+11.064*y,-2.689,.378,scarlet,.661);
            }
            k.box(0,31,-3.652,.843,.863,.356,scarlet);
            k.joint();
            k.carve(watchHut(clover,steel),-3.346,.407,-3.668,.234);
            flowers(2.221,.397,-4.221,.24);
            return true;
        case 'windpump_piston_tower':
            soil(.159,pasture);
            for(const s of sides){
                k.box(0,4.262,s*1.184,2.678,.474,.476,spruce);
                k.box(0,4.366,s*1.378,2.722,.156,.184,rye);
                k.box(s*1.196,4.269,0,.488,.472,2.682,spruce);
            }
            flowers(2.944,.128,.375,.15,1.57);
            k.carve(dockGoods('pump',jade),-2.698,.125,.771,.124);
            break;
    }
    return false;
}
