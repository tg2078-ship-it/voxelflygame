import { dockGoods, windPine } from './voxel-crafts';
import { type Joinery, sides, carbon, cedar, copper, cream, glass, honey, jade, lamp, scarlet, steel, tile } from './scenery-joinery';

function tug(j:Joinery){
    j.joint('tug_motion');
    j.box(0,4.274,-1.224,3.451,.193,3.891,scarlet);
    j.box(0,4.418,-1.224,3.3,.146,3.777,cream);
    // Attach the radar to the heaving wheelhouse. The scanner is a separate
    // pivot, so the stub stops just inside the rotating axle.
    j.drum(0,4.44,-1,.216,.311,carbon,.625);
    j.drum(0,4.681,-1,.088,.979,steel,.84);
    j.drum(0,5.489,-1,.171,.14,cream);
    for(const s of sides){
        j.box(s*.796,3.587,-3.081,1.356,.675,.119,carbon);
        j.box(s*.796,3.576,-3.165,1.235,.538,.061,glass);
        j.box(s*.796,3.702,-3.201,1.197,.073,.031,0x79c7db);
        j.box(s*.818,3.573,-3.232,.072,.6,.066,cream);
        j.box(s*1.078,4.541,-2.687,.226,.211,.212,carbon);
        j.drum(s*1.078,4.631,-2.687,.148,.249,s===1?0x43e68d:scarlet,.921,6);
        j.strut(s*1.194,4.431,-1.18,0,5.3,-1.016,.062,steel);
        j.box(s*1.717,2.01,3.391,.281,.333,1.219,steel);
        for(const r of sides)j.drum(s*1.717,2.12,3.391+r*.376,.171,.368,carbon,.983,6);
        if(j.fine)j.band(s*1.607,3.064,-.602,.37,.124,0xe25b21,true);
    }
    j.drum(.91,4.801,.381,.366,.36,scarlet);
    j.drum(.91,5.163,.381,.364,.265,cream);
    j.drum(0,2.027,3.339,.684,.484,steel,.938);
    j.drum(0,2.493,3.339,.738,.17,honey,.934);
    for(const s of sides)j.box(.973*s,2.191,-4.19,.445,.317,.442,carbon);
}

function icebreaker(j:Joinery){
    j.panes(0,5.588,5.401,5.097,1.166,6,cream,glass);
    j.carve(dockGoods('drums',0xfc6624),.023,2.487,-3.337,.168);
    for(const s of sides){
        j.box(s*3.183,1.945,.943,.291,.685,12.518,scarlet);
        j.box(s*3.164,2.367,.971,.273,.242,12.029,tile);
        j.box(s*3.078,1.989,-5.475,.281,.613,2.725,scarlet,s*-.189);
        j.rails(s*2.693,2.668,-4.077,s*2.697,6.187,.932,11,tile);
    }
    j.box(0,6.554,2.384,5.602,.23,6.24,0xe34918);
    j.box(0,6.694,2.384,5.401,.154,6.083,cream);
    j.drum(0,6.7,1.026,.246,3.334,steel,.57);
    for(const s of sides){
        j.strut(s*1.179,6.711,1.018,0,8.568,1.023,.081,scarlet);
        j.box(s*.894,8.858,1.021,1.866,.147,.143,steel);
        j.drum(s*1.613,8.912,1.019,.139,.261,s>0?jade:scarlet,.856);
        j.box(s*1.855,6.969,.069,.614,.418,.427,carbon);
        j.box(s*1.855,6.987,-.193,.521,.247,.158,lamp);
        j.rails(s*2.531,6.738,-.174,s*2.531,5.071,.713,6,steel);
        for(let i=0;i<4;i++){
            const z=-3.864+i*2.724;
            j.box(s*3.067,1.236,z,.126,.737,.475,0xf15a16);
            j.box(s*3.128,1.294,z,.104,.318,.495,cream);
        }
    }
    for(let i=-2;i<=2;i++){
        j.box(.961*i,5.525,-.78,.901,.909,.173,carbon);
        j.box(.961*i,5.535,-.888,.761,.688,.084,glass);
        j.box(.961*i,5.715,-.947,.726,.09,.043,0xa1dbdd);
    }
    for(const s of sides){
        j.box(s*.911,2.772,-5.499,.655,.644,1.03,steel);
        j.drum(s*.911,2.985,-5.497,.339,.426,honey,.89);
    }
}

function sail(j:Joinery) {
    j.strut(0,7.787,-.75,0,1.252,-4.267,.051,carbon);
    j.strut(0,7.823,-.75,0,1.14,4.659,.052,steel);
    j.box(0,7.971,-.28,.056,.376,1.058,scarlet);
    for(const s of sides){
        j.rails(.909*s,1.173,-3.492,.954*s,3.79,.481,7,steel);
        j.box(s*.988,.962,.209,.16,.145,7.013,0x258eaa);
        for(let i=0;i<3;i++){
            const z=1.395+i*.724;
            j.drum(1.097*s,.737,z,.126,.586,cream,.88,7);
            j.drum(1.097*s,1.087,z,.131,.097,0x2880b4,.925,7);
        }
    }
    j.joint('sail_and_boom');
    j.box(0,2.561,-.609,.208,.622,.257,cream);
    j.strut(0,1.532,3.181,0,7.585,-.717,.066,copper);
    for(const s of sides){
        j.box(s*.092,2.431,.944,.047,.341,2.967,0x1995a5);
        j.box(s*.096,2.753,.834,.056,.118,2.632,honey);
    }
}

function ferry(j:Joinery) {
    for(const s of sides){
        for(const z of [-2.68,.032,2.66]){
            j.box(s*.921,2.298,z,.154,2.719,.153,cedar);
            j.box(s*.918,3.457,z,.261,.247,.26,jade);
        }
        j.box(s*.858,3.658,0,.159,.164,6.813,jade);
        j.box(s*1.093,1.919,.113,.153,.163,6.893,copper);
        for(const z of [-2.637,-.86,.86,2.637]){
            j.box(s*1.329,3.188,z,.049,.808,.045,cedar);
            j.drum(s*1.329,2.658,z,.169,.403,scarlet,1.03,7);
            j.drum(s*1.329,2.894,z,.182,.068,honey,.92,7);
            j.drum(s*1.329,2.561,z,.139,.12,copper,.95,6);
            j.box(s*1.329,2.476,z,.042,.21,.05,scarlet);
        }
    }
}

function ceremonial(j:Joinery) {
    j.joint('static_shell');
    j.box(0,3.498,-.157,1.51,.179,8.167,tile);
    j.box(0,3.609,-.143,.278,.064,8.397,copper);
    for(const s of sides){
        j.box(1.968*s,1.617,.286,.184,.196,9.184,0xa44026);
        j.box(1.983*s,1.779,.287,.086,.074,9.104,honey);
        for(let i=-4;i<=4;i++){
            const z=i*.966;
            j.strut(.55*s,3.588,z,1.839*s,2.181,z,.098,copper,.079);
            if(j.fine)j.box(1.869*s,2.196,z,.141,.187,.413,0x2f5e58);
        }
        j.box(.293*s,2.957,-6.109,.205,.153,.199,carbon);
        j.box(.301*s,3.137,-6.145,.32,.082,.394,0x91311c);
        j.strut(.137*s,3.084,-5.98,.393*s,3.517,-5.702,.108,honey);
    }
    j.drum(0,3.547,2.717,.064,.977,copper,.65,7);
    j.box(0,4.24,3.199,.062,.458,.994,scarlet);
    j.box(.001,4.237,3.412,.079,.102,.588,honey);
}

function dam(j:Joinery) {
    // Stepped sandstone retaining wall follows the reservoir edge. The
    // cantilevered water surface is supported all the way down to the bed.
    const n=j.fine?17:11;
    for(let k=0;k<n;k++){
        const a=(k+.5)*Math.PI/n,x=.1-20.704*Math.cos(a),z=11.183+8.313*Math.sin(a);
        const w=2.32+61*Math.sin(a)/n;
        j.box(x,8.968,z,w,18.23,3.16,k%3===1?0x576972:0x536069);
        j.box(x,17.752,z,w+.123,.421,3.26,0x809095);
        j.box(x,18.404,z,w+.186,.989,3.34,0x6a7861);
        // Buttresses taper inwards on the downstream face. The broad,
        // dark drainage slots are still readable on a fast pass at dusk.
        j.box(x,2.458,z+.095,w+.197,5.194,3.77,0x434e61);
        j.box(x,9.073,z+.119,w+.169,.683,3.495,0x8b9893);
        j.box(x,14.986,z+.042,w+.212,.371,3.381,0x33465a);
        if(k%2===0){
            j.box(x,8.94,z+1.585,1.023,17.853,1.556,0x78878c);
            j.box(x,3.663,z+2.11,1.413,7.61,1.694,0x68767b);
            j.box(x,14.1,z+2.385,.591,2.77,.171,0x344a51);
            j.box(x,16.174,z+2.391,.747,.405,.221,honey);
        }
        if(k%3===0)j.carve(windPine(k%2?'fir':'maple'),x,18.735,z,.169+.035*Math.sin(a*27),a);
    }
    for(const s of sides){
        j.box(s*20.94,9,7.49,3.59,18.532,9.993,0x617174);
        j.box(s*20.94,18.376,7.49,3.674,.921,10.087,0x708152);
        for(let i=0;i<3;i++){
            j.box(s*22.221,8.862,4.59+i*3.455,2.291,17.933,.862,0x75848c);
            j.box(s*22.9,3.716,4.59+i*3.455,2.525,7.65,1.137,0x546068);
        }
        j.box(s*15.389,18.865,1.94,5.022,.312,5.331,steel);
        j.rails(s*12.878,18.914,-.711,s*17.812,-.711,1.011,5,honey);
        j.post(s*15.917,18.893,1.827,2.537,steel);
    }
    j.box(0,18.581,.03,36.298,.389,1.628,steel);
    j.rails(-17.852,18.757,-.674,17.852,-.674,.942,15,carbon);
    for(let k=-3;k<=3;k++){
        j.box(k*4.448,17.773,-.497,1.146,2.287,1.267,steel);
        j.box(k*4.448,18.125,-1.155,.811,.365,.218,honey);
        j.box(k*4.448,18.596,-1.192,.682,.259,.226,lamp);
    }
}

export function marine(j:Joinery){
    switch(j.meta.id) {
        case 'rescue_tug':tug(j);break;
        case 'icebreaker_bow':icebreaker(j);break;
        case 'lake_research_sailboat':sail(j);break;
        case 'korean_river_ferryboat':ferry(j);break;
        case 'turtle_ship_rudder_rig':ceremonial(j);break;
        case 'large_dam':dam(j);break;
        default:return false;
    }
    return true;
}
