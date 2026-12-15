import { type Joinery, blue, carbon, cedar, copper, cream, glass, honey, jade, lamp, nickel, scarlet, sides, steel, tile } from './scenery-joinery';
import { balcony, court, slate, stoop } from './scenery-streets';
import { bollard, dockGoods, marker, planter, storeSign, streetLamp, watchHut, windPine } from './voxel-crafts';
import { compressor, parcelBox, platformSeat, popMachine, roadCone, rollingCase, snackMachine, surveyArray, ticketBooth, toolCabinet } from './voxel-fixtures';

const teal=0x1baea4, mint=0x7ae7da, brick=0x8d422e, yellow=0xf8ab37;

function apartment(k:Joinery) {
    for(const s of sides) {
        k.box(s*5.617,24.662,0,.42,45.717,1.27,blue);
        k.box(0,24.661,s*5.628,1.244,45.718,.421,blue);
        for(const t of sides){
            k.box(5.348*s,24.668,t*5.348,.516,45.984,.521,tile);
            for(let j=0;j<4;j++){
                const y=9.612+j*10.84;
                k.box(5.637*s,y,t*2.671,.806,.399,4.836,j===3?yellow:cream);
                k.box(2.674*s,y,5.64*t,4.809,.396,.823,j===3?yellow:cream);
                if(k.fine)k.box(2.683*s,y-.812,5.775*t,4.039,1.049,.451,glass);
            }
        }
        for(let i=0;i<3;i++){
            const x=(i%2?1:-1)*2.75;
            const y=10.138+10.841*i;
            balcony(k,x,y,5.885*s,4.377,tile);
            k.carve(planter(jade,i%2?cream:yellow),x,y+.08,5.827*s,.216);
        }
        k.carve(windPine('elm'),s*7.095,.392,-5.692,.336,1);
        k.carve(marker(),s*5.432,47.414,4.903,.115);
    }
    k.box(0,47.267,0,11.798,.791,11.717,0x286c82);
    k.carve(surveyArray,3.139,47.576,-2.748,.283);
    k.carve(compressor,-3.129,47.58,2.551,.283);
    stoop(k,0,.405,-5.74,4.267,4.262,tile,yellow);
}

export function metro(k:Joinery) {
    const {id}=k.meta;
    const tree=(x:number,y:number,z:number,h:number,kind:Parameters<typeof windPine>[0]='elm')=>k.carve(windPine(kind),x,y,z,h);
    const light=(x:number,y:number,z:number,h=.132)=>k.carve(streetLamp('gas'),x,y,z,h);
    const warning=(x:number,y:number,z:number,c=honey)=>k.carve(marker(c,true),x,y,z,.108);
    const sign=(x:number,y:number,z:number,s:number,kind:Parameters<typeof storeSign>[0],hue=blue)=>k.carve(storeSign(kind,hue),x,y,z,s);
    switch(id) {
        case 'airport_baggage_conveyor':
            court(k,.118,slate,steel);
            k.carve(rollingCase,-2.441,.096,-2.312,.115);
            k.carve(rollingCase,-1.598,.096,-2.084,.095,.419);
            k.carve(toolCabinet,3.212,.106,-2.437,.104);
            k.box(0,.119,-1.72,7.761,.064,.115,yellow);
            break;
        case 'art_deco_rail_station':
            court(k,.301,slate);
            for(const s of sides){
                k.carve(ticketBooth,3.881*s,.273,-5.817,.15);
                k.carve(platformSeat,s*7.841,.254,-4.822,.174,Math.PI*.5);
                k.box(s*3.618,6.807,-4.821,.492,4.273,.864,copper);
                k.panes(s*4.233,6.63,4.423,6.372,1.854,5,steel);
            }
            k.box(0,5.193,-4.648,7.773,.712,2.717,tile);
            k.box(0,5.202,-6.056,7.436,.313,.14,honey);
            k.box(0,7.603,-4.642,3.316,4.736,1.53,tile);
            sign(0,6.642,-5.54,.292,'bird',blue);
            k.carve(rollingCase,2.169,.267,-6.094,.162);
            return true;
        case 'brick_factory_courtyard':
            court(k,.323,0x907763);
            k.carve(dockGoods('drums',yellow),6.44,.294,-5.962,.199);
            k.carve(toolCabinet,-5.617,.29,-5.975,.251);
            k.box(0,5.132,4.318,14.381,1.883,.238,brick);
            k.box(0,5.917,4.277,15.985,.344,.538,tile);
            k.panes(0,5.124,4.419,14.127,1.722,11,tile);
            k.box(0,7.498,4.433,15.88,.321,.482,copper);
            k.carve(roadCone,3.16,.29,-6.792,.135);
            break;
        case 'brick_warehouse_loading_court':
            court(k,.328,0xa4937d);
            k.carve(dockGoods('parcels',blue),5.847,.297,-4.815,.232);
            k.carve(dockGoods('drums',jade),1.833,.29,-4.901,.164);
            k.carve(parcelBox,-6.675,.287,-4.01,.137);
            k.panes(0,2.181,4.04,9.178,1.528,6,brick);
            k.box(0,3.944,4.013,10.6,.286,1.757,tile);
            break;
        case 'city_billboard':
            for(const s of sides){
                k.box(0,6.122,s*.214,25.52,.457,2.12,carbon);
                k.rails(-12.51,6.371,s*1.527,12.475,s*1.527,.793,14,tile);
                k.box(0,6.364,s*1.213,25.461,.134,.986,steel);
                k.carve(marker(),s*12.234,6.4,-1.2,.119);
                k.carve(compressor,s*5.49,.327,-2.317,.171);
            }
            break;
        case 'city_lifting_footbridge':
        case 'urban_canal_lift_bridge': {
            const canal=id.startsWith('urban');
            k.joint('bridge_leaf_0');
            for(const s of sides){
                k.box(0,1.453,s*2.307,10.701,.221,.243,canal?yellow:mint);
                k.box(0,1.696,s*2.318,10.754,.107,.223,tile);
                for(const x of [-4.36,-1.426,1.411,4.38])k.box(x,1.451,s*2.461,.447,.155,.114,lamp);
            }
            k.joint();
            if(canal) {
                court(k,.273,0x398293,0x3f7a84);
                for(const s of sides)k.box(s*5.78,.374,-.29,1.202,.426,6.934,slate);
            }
            return true;
        }
        case 'city_metro_canopy_hub':
            court(k,.301,0x858f94);
            for(const s of sides){
                k.carve(ticketBooth,s*5.812,.277,-4.81,.17);
                k.carve(platformSeat,6.992*s,.281,1.091,.184,Math.PI*.5*s);
                k.box(s*4.961,.342,.068,.213,.063,11.65,honey);
            }
            k.carve(popMachine,-6.881,.282,4.618,.199);
            tree(6.603,.261,4.496,.189);
            k.box(0,.405,-5.043,8.444,.19,.301,jade);
            break;
        case 'city_swing_parking_gate':
            court(k,.27,slate);
            for(const s of sides){
                k.joint('door_'+s);
                k.box(1.72*s,1.598,-.395,3.34,.244,.123,scarlet);
                for(let i=0;i<4;i++)k.box(s*(.248+i*.857),1.596,-.487,.373,.216,.085,cream);
            }
            k.joint();warning(-4.876,.241,-1.552,scarlet);
            k.carve(ticketBooth,-4.771,.26,-3.079,.135);
            return true;
        case 'city_water_tower':
            k.box(0,11.271,0,7.667,.243,7.49,tile);
            for(const s of sides){
                for(const y of [10.988,16.371])k.box(0,y,s*3.046,6.04,.539,.779,y===10.988?teal:cream);
                k.strut(s*2.184,.375,1.911,-s*2.184,10.977,1.911,.194,copper);
                k.rails(-3.621,11.287,s*3.624,3.61,s*3.624,.812,7,honey);
            }
            k.carve(watchHut(teal),2.241,.282,-3.828,.191);
            break;
        case 'civic_colonnade_library':
            court(k,.312);
            for(const s of sides){
                k.carve(platformSeat,5.029*s,.281,-5.873,.187);
                tree(s*8.091,.284,-4.417,.201,'cypress');
                k.carve(planter(cedar,0xf8a053),s*5.841,8.553,.381,.247);
            }
            k.carve(parcelBox,-2.742,.268,-6.188,.112);
            k.panes(0,6.79,4.183,13.835,1.633,11,slate);
            break;
        case 'construction_crane':
            k.joint('load_root');
            k.box(-12.032,13.981,.037,4.249,.187,1.946,yellow);
            for(const s of sides){
                k.box(-12.036+s*1.291,12.687,0,.261,2.753,2.199,carbon);
                k.box(-12.038,12.412,s*1.074,4.444,.294,.261,copper);
            }
            k.joint();
            k.carve(watchHut(yellow,steel),-3.542,.521,-4.001,.281);
            k.carve(dockGoods('drums',yellow),4.153,.52,3.412,.217);
            break;
        case 'curved_glass_office_plaza':
            court(k,.328,0x849aa1);
            for(const s of sides){
                tree(s*6.282,.286,3.183,.196,'blossom');
                k.carve(platformSeat,s*6.578,.293,-1.351,.184,Math.PI*.5*s);
                if(s===1)for(let i=0;i<3;i++){
                    const r=4.264;
                    k.drum(0,3.55+i*3.956,0,r,.162,i===2?teal:nickel,1,24);
                }
            }
            k.carve(surveyArray,-.621,12.022,.614,.191);
            break;
        case 'elevated_road':
            for(const s of sides){
                k.box(0,15.473,4.122*s,41.68,.682,.882,tile);
                k.box(0,15.522,4.57*s,40.924,.164,.158,teal);
                for(const x of [-16.949,-5.661,5.661,16.949]){
                    k.box(x,14.731,s*3.994,1.995,1.104,.621,steel);
                    k.box(x,14.755,s*4.318,1.522,.433,.161,honey);
                }
            }
            break;
        case 'factory_building':
            k.carve(watchHut(blue,steel),7.935,.294,-7.344,.287);
            k.carve(dockGoods('drums',jade),-4.123,.271,-7.157,.244);
            k.carve(dockGoods('parcels',scarlet),-7.443,.271,-7.102,.193);
            k.panes(0,5.62,5.586,14.276,1.875,9,brick);
            k.box(0,6.632,5.636,15.296,.414,1.32,tile);
            k.box(0,9.116,0,16.531,.164,11.353,tile);
            k.carve(compressor,4.157,9.1,3.644,.227);
            break;
        case 'freight_terminal_lift':
            court(k,.131,slate);
            k.joint('lift_carriage');
            for(const s of sides){
                k.box(3.524*s,2.591,0,.273,1.883,3.604,yellow);
                k.box(3.533*s,1.71,0,.406,.341,3.703,carbon);
            }
            k.joint();warning(4.986,.103,-2.612);
            return true;
        case 'gantry_frame':
            for(const s of sides){
                k.box(s*8.001,6.052,0,1.975,.611,2.13,yellow);
                k.box(s*8.001,5.64,0,1.981,.212,2.143,carbon);
                k.box(0,11.544,s*.933,17.471,.242,.239,teal);
                k.carve(marker(s<0?scarlet:jade),s*7.834,11.508,0,.099);
            }
            break;

        case 'glass_skylight_arcade':
            court(k,.315,slate);
            for(const s of sides){
                k.carve(planter(tile,mint),4.236*s,.277,-4.611,.22);
                light(8.269*s,.274,-3.911);
            }
            k.panes(0,2.284,3.58,13.513,1.949,10,steel);
            break;
        case 'highway_span':
            for(const s of sides){
                k.box(0,.412,s*4.191,15.738,.343,.454,steel);
                for(let i=0;i<6;i++)k.box(-6.932+i*2.8,.478,4.457*s,1.245,.164,.172,yellow);
            }
            return true;
        case 'metro_escalator_hall':
            court(k,.141,slate,steel);
            for(const s of sides){
                k.carve(ticketBooth,s*3.14,.124,-4.563,.123);
                k.box(s*3.012,.174,-.36,.256,.177,10.42,teal);
            }
            k.carve(popMachine,-3.117,.12,4.591,.154);
            break;
        case 'metro_station':
            for(const s of sides){
                k.box(0,6.106,s*4.397,16.18,.574,1.105,tile);
                k.box(0,6.192,s*4.977,16.089,.154,.119,teal);
                k.box(0,5.974,s*5.017,15.933,.076,.123,cream);
                k.box(0,.233,6.02*s,17.902,.164,.223,honey);
                k.carve(ticketBooth,8.526*s,.122,-5.039,.19);
                k.carve(platformSeat,5.37*s,.136,-5.038,.236);
                light(9.442*s,.153,4.822,.157);
            }
            k.carve(snackMachine,8.047,.111,4.101,.236);
            k.carve(popMachine,5.412,.111,4.123,.227);
            k.box(0,4.845,-4.567,5.386,2.187,.477,carbon);
            sign(0,4.026,-4.778,.196,'bird',teal);
            return true;
        case 'radio_mast':
            k.carve(surveyArray,4.316,.261,.626,.24);
            k.carve(watchHut(scarlet,steel),-4.139,.252,-3.256,.222);
            k.rails(-5.908,.272,4.835,5.672,4.835,.98,9,tile);
            break;
        case 'recycling_jaw_crusher':
            court(k,.124,slate,tile);
            k.carve(toolCabinet,2.172,.107,-2.169,.135);
            k.carve(roadCone,-3.012,.106,-2.268,.116);
            break;
        case 'rooftop_helipad':
            for(const s of sides){
                k.carve(marker(jade),s*9.127,.175,-6.677,.166);
                k.carve(marker(scarlet),s*9.03,.175,6.552,.165);
                k.rails(s*10.059,.177,-5.144,s*10.059,5.113,1.087,7,steel);
            }
            k.carve(compressor,9.268,.179,1.081,.257);
            return true;
        case 'rooftop_solar_array':
            court(k,.25,tile);
            k.carve(compressor,-2.932,.208,-2.664,.115);
            k.rails(3.704,.207,-3.263,3.704,2.748,.587,5,steel);
            break;
        case 'skyscraper':
            for(const s of sides){
                tree(8.664*s,.371,-6.109,.306,'cypress');
                light(8.471*s,.366,6.372,.218);
                k.carve(platformSeat,s*4.112,.411,-7.338,.276);
            }
            stoop(k,0,.436,-6.287,4.428,4.822,blue,nickel);
            return true;
        case 'substation':
            k.carve(watchHut(honey,steel),-6.692,.126,-5.654,.256);
            for(const s of sides){
                k.carve(roadCone,4.044*s,.132,-6.616,.201);
                k.box(0,7.222,2.411*s,12.433,.131,.134,copper);
                k.box(s*5.945,5.268,0,.252,4.018,5.23,steel);
                k.box(s*5.951,2.741,0,.356,4.987,.465,tile);
            }
            break;
        case 'tower_block':
            apartment(k);
            return true;
        case 'tower_rooftop_ventilation':
            k.carve(compressor,3.839,.342,-2.736,.14);
            k.rails(-4.635,.357,3.549,4.634,3.549,.782,8,steel);
            k.box(-3.251,.351,.06,.679,.118,6.521,tile);
            for(let i=0;i<3;i++)k.box(-3.484+i*.233,.384,.064,.137,.162,6.431,i===1?honey:nickel);
            break;
        case 'tower_window_cleaner':
            court(k,.313,slate);
            k.joint('lift_carriage');
            k.rails(-1.919,1.645,-1.692,1.916,-1.692,1.125,6,honey);
            k.box(0,1.407,-1.721,4.151,.424,.166,yellow);
            k.box(0,1.469,-1.802,3.832,.095,.143,carbon);
            k.joint();k.carve(toolCabinet,2.76,.29,-2.567,.135);
            return true;
        case 'traffic_signal_gantry':
            for(const s of sides){
                k.box(0,.253,s*5.786,20.958,.183,.227,cream);
                for(let i=0;i<5;i++)k.box(-7.056+i*3.512,.268,s*1.913,.228,.176,2.431,honey);
                k.box(s*9.67,.438,0,1.855,.563,14.879,slate);
                k.carve(bollard(),s*9.621,.684,-4.976,.156);
                k.carve(bollard(),s*9.616,.692,4.974,.157);
            }
            for(let i=0;i<11;i++)k.box(-7.381+i*1.481,.307,-4.236,.711,.142,1.886,cream);
            break;
        case 'triangular_office_tower':
            court(k,.481,0x79868d);
            for(const s of sides){
                tree(s*4.843,.439,-3.345,.151,'cypress');
                k.carve(planter(tile,yellow),s*3.033,.459,-4.42,.168);
            }
            k.carve(platformSeat,0,.457,-4.298,.181);
            break;
        case 'urban_garden_skybridge':
            court(k,.298,0x938774);
            for(const s of sides) {
                k.carve(planter(cedar,0xff5e69),s*4.206,7.786,-1.406,.205);
                tree(5.591*s,.249,-4.851,.181,s===1?'blossom':'elm');
                k.carve(platformSeat,2.853*s,.258,-4.533,.175);
            }
            k.box(0,.317,-.236,2.562,.112,11.051,0xc5b590);
            break;
        case 'vertical_parking_carousel':
            court(k,.067,slate);
            k.carve(ticketBooth,-3.14,.038,-2.691,.124);
            warning(3.152,.029,-2.744,scarlet);
            k.rails(-3.944,.039,-3.526,3.899,-3.526,.571,8,yellow);
            return true;
    }
    return false;
}
