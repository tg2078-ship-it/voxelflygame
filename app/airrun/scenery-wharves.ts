import { type Joinery, sides, blue, cedar, copper, cream, glass, honey, jade, lamp, nickel, scarlet, steel, tile } from './scenery-joinery';
import { bollard, dockGoods, marker, planter, seabird, storeSign, streetLamp, tradeStall, watchHut, windPine } from './voxel-crafts';

const salt=0xd7dfce, orange=0xf37733, ocean=0x287f8b, tar=0x253340;
function breakwater(k:Joinery,x:number,y:number,z:number,width:number,depth:number,seed:number){
    // A foundation that breaks into smaller stones at the water line. The
    // top remains level with the supplied keeper's path.
    k.box(x,y-.332,z,width*.94,.63,depth*.873,0x5b6264);
    k.box(x,y-.064,z,width*.974,.159,depth*.91,0xb7b08b);
    const n=9;
    for(const s of sides)for(let i=0;i<n;i++){
        const u=(i+.5)/n-.5,v=Math.sin((i+seed)*31+s*6.42);
        const cx=x+width*.96*u,cz=z+s*depth*(.45+v*.026);
        k.box(cx,y-.189+v*.132,cz,width/n,.688,depth*.106,i%3?0x69716b:0x59646b,.081*v);
        if(k.fine && (i+seed)%3!==2)k.box(cx-.141,y+.121+v*.134,cz,width/n*.744,.178,depth*.071,i%2?0x829547:0x95906d,.119*v);
        if(i>0&&i<n-1)k.box(x+s*width*.467,y-.218+v*.117,z+depth*u,width*.094,.656,depth/n*1.034,i%2?steel:0x77796c);
    }
}

export function wharves(k:Joinery) {
    const {id}=k.meta,f=k.fine;
    const pier=f?.371:.426;
    const goods=(type:Parameters<typeof dockGoods>[0],x:number,z:number,pitch:number,y=pier,yaw=0,tint=honey)=>
        k.carve(dockGoods(type,tint),x,y,z,pitch,yaw);
    switch(id){
        case 'buoy_markers':
            for(const [i,name] of ['buoy_red','buoy_yellow','buoy_green'].entries()){
                const x=(i-1)*4;
                k.joint(name);
                const tint=[scarlet,honey,jade][i];
                k.box(x,3.927,0,.7,.16,.676,tar);
                k.box(x,4.111,0,.532,.203,.524,lamp);
                for(const s of sides) {
                    k.box(x,.981,s*1.023,1.269,.228,.147,salt);
                    k.box(x+s*1.022,.981,0,.148,.228,1.286,salt);
                    k.box(x+s*.667,1.373,0,.452,.205,.517,tint);
                }
                if(i===1 && f)k.carve(seabird(),x+.618,1.44,-.34,.088,.31);
            }
            return true;
        case 'cargo_container':
            k.carve(storeSign('port',tile),.614,.689,-1.457,.111);
            for(const s of sides)k.box(-.712,1.183,s*1.353,1.36,.204,.122,cream);
            return true;
        case 'cargo_warehouse':
            for(const s of sides){
                k.box(s*9.012,4.98,0,.474,.331,12.286,cream);
                for(let j=0;j<4;j++){
                    k.box(s*9.026,3.609,-4.406+j*2.811,.182,1.833,2.282,glass);
                    k.box(s*9.148,3.67,-4.406+j*2.811,.082,.147,2.28,nickel);
                }
            }
            k.panes(0,4.712,5.978,16,2.009,11,steel);
            k.carve(storeSign('port',ocean),-4.43,4.081,-5.831,.273);
            k.box(-4.71,3.945,-5.676,5.711,.291,1.28,tar);
            k.box(-4.43,5.142,-5.374,2.4,2.444,1.874,tile);
            goods('drums',5.477,-7.06,.155,.457,-.109,orange);
            goods('parcels',1.05,-7.016,.148,.451,.052,jade);
            return false;
        case 'clifftop_coastal_villa':
            k.carve(planter(cream,coral),3.04,.282,-5.594,.216);
            k.carve(planter(cream,honey),-3.633,.283,-5.588,.221);
            k.panes(0,5.528,4.289,9.223,1.566,8,tile);
            k.panes(0,2.117,4.289,8.319,1.5,6,tile);
            if(f)k.carve(seabird(),-2.203,9.42,-1.71,.105,.92);
            return true;
        case 'coastal_bridge':
            for(const s of sides){
                for(const x of [-16.375,16.375])k.carve(streetLamp('harbor'),x,13.044,3.375*s,.186);
                for(const x of [-5.45,5.45])k.carve(bollard(ocean),x,13.075,3.373*s,.166);
                k.box(0,12.31,4.087*s,35.82,.106,.145,0x548b86);
            }
            return true;
        case 'coastal_fishing_hamlet':
            k.carve(tradeStall('fish',blue),2.89,.222,-3.722,.193,.133);
            k.carve(tradeStall('flowers',orange),-4.117,.217,-3.378,.177,-.15);
            k.carve(windPine('island'),-6.873,.219,1.125,.184,Math.PI);
            k.carve(streetLamp('gas'),6.832,.21,-4.855,.131);
            goods('trap',-.611,-5.172,.136,.231,.204,ocean);
            k.rails(-6.91,.22,-5.955,-1.4,-5.955,.717,6,cedar);
            return false;
        case 'coastal_rescue_patrol_boat':
            goods('corks',0,3.577,.086,.693,.08,orange);
            for(const s of sides){
                k.box(s*1.134,1.044,.637,.159,.214,5.302,cream);
                k.box(s*1.215,1.018,1.753,.057,.381,.093,scarlet);
                if(f)k.band(s*1.167,1.438,2.665,.291,.091,orange,true);
            }
            return true;
        case 'container_straddle_carrier':
            k.joint('vehicle_drive');
            for(const s of sides){
                k.carve(marker(honey),s*2.771,6.96,-1.284,.082);
                k.box(s*2.749,6.879,-1.231,.532,.332,2.68,steel);
                k.box(s*2.826,3.981,-2.696,.628,.761,.233,tar);
                for(const n of [-1,0,1])k.box(s*2.826,3.988+n*.196,-2.833,.534,.097,.092,honey);
            }
            k.box(-2.824,3.987,-2.316,.529,.562,.894,tar);
            k.box(2.824,3.987,-2.316,.529,.562,.894,tar);
            k.joint('container_spreader');
            k.box(0,1.491,-1.963,4.429,.244,.092,salt);
            k.carve(storeSign('wave',blue),0,.79,-2.036,.112);
            return true;
        case 'dock_folding_gangway':
            goods('trap',-3.327,-2.092,.117,pier,.22,jade);
            k.carve(marker(honey,true),4.23,pier,-1.939,.095);
            k.rails(-3.709,pier,2.423,3.637,2.423,.718,6,tile);
            return false;
        case 'drydock_service_crane':
            k.carve(watchHut(honey,steel),-6.911,.268,-4.877,.242);
            goods('pump',4.937,-4.796,.226,.272,.04,honey);
            for(const x of [-3.178,-.065,3.231])k.carve(bollard(),x,.275,5.669,.132);
            return false;
        case 'drydock_sliding_floodgate':
            k.carve(marker(scarlet,true),3.663,pier,-1.823,.132);
            goods('pump',-3.141,-1.797,.133,pier,.135,scarlet);
            for(const s of sides)k.box(s*2.861,3.312,-.593,.272,5.988,.315,steel);
            return false;
        case 'fishing_boat':
            k.joint('boat_motion');
            goods('cod',3.004,.577,.136,1.721,-.103,blue);
            goods('trap',1.279,-.81,.115,1.735,.169,ocean);
            if(f)k.carve(seabird(),-2.412,4.494,.716,.103);
            return true;
        case 'fishmarket_jetty':
            k.carve(tradeStall('fish',ocean),-4.434,.294,-5.479,.156);
            k.carve(tradeStall('fish',scarlet),.388,.301,-5.38,.154);
            goods('ice',5.467,-5.158,.19,.293,-.175,blue);
            k.panes(0,2.388,3.769,12.068,1.502,9,ocean);
            if(f)k.carve(seabird(),2.297,4.631,1.737,.142);
            return true;
        case 'harbor_boat_lift':
            k.carve(watchHut(scarlet),-4.621,pier,-1.774,.146);
            goods('corks',4.396,-2.134,.158);
            for(const s of sides)k.carve(bollard(),s*4.91,pier,2.06,.112);
            return false;
        case 'harbor_breakwater_portal':
            for(const s of sides){
                k.carve(marker(s>0?jade:scarlet),s*3.127,4.692,0,.101);
                k.carve(bollard(tile),s*3.51,pier,-2.516,.134);
                k.box(s*3.101,2.124,-.964,.85,2.989,.259,0x548b96);
            }
            return false;
        case 'harbor_crane':
            k.carve(watchHut(blue,steel),5.78,.591,-4.636,.327,-.132);
            goods('drums',-5.42,-5.023,.263,.583,.133,orange);
            goods('parcels',-2.211,-5.284,.164,.59,.017,blue);
            for(const s of sides)k.carve(marker(honey),s*7.794,.591,5.979,.136);
            k.rails(-6.764,.613,6.311,6.751,6.311,1.006,10,steel);
            return false;
        case 'harbor_double_bascule':
            for(const s of sides){
                k.carve(marker(scarlet,true),s*6.923,pier,-3.745,.12);
                k.rails(-4.951,pier,3.919*s,4.926,3.919*s,.771,7,tile);
            }
            return false;
        case 'harbor_swing_bridge':
            k.joint('swing_deck');
            for(const s of sides){
                k.carve(marker(s<0?scarlet:jade),s*7.374,2.615,-1.778,.108);
                k.box(0,2.514,s*2.192,16.241,.176,.273,teal);
            }
            return true;
        case 'harbor_working_container_crane':
            k.joint('lift_carriage');
            k.box(0,2.391,0,5.911,.18,1.782,steel);
            for(const s of sides){
                k.strut(0,3.02,0,s*2.559,2.479,0,.098,tar);
                k.box(s*2.721,2.329,0,.311,.356,2.477,honey);
                k.box(s*2.732,1.905,-1.238,.235,.831,.212,honey);
            }
            k.joint();
            k.carve(watchHut(tile,steel),-6.257,pier,-4.964,.286);
            goods('parcels',1.017,-5.027,.168,pier,.09,ocean);
            goods('pump',5.423,-5.196,.237,pier,-.151,scarlet);
            k.rails(-5.065,pier,4.027,5.006,4.027,.915,8,honey);
            return false;

        case 'hero_clifftop_lighthouse':
            // An inset keeper's door below the gallery. No free-floating
            // portholes on the rock or the rotating Fresnel lens.
            k.box(0,1.317,-1.912,1.121,2.117,.224,tile);
            k.box(0,1.321,-2.026,.829,1.917,.14,ocean);
            k.box(.235,1.153,-2.101,.127,.12,.112,honey);
            k.box(0,2.425,-2.075,1.504,.236,.474,cream);
            for(const s of sides)k.box(s*.414,1.932,-2.113,.057,.949,.074,copper);
            return true;
        case 'lifeguard_tower':
            goods('corks',3.191,1.962,.18,.181,.12);
            k.carve(streetLamp('harbor'),3.532,.188,-3.003,.151);
            // Three rescue boards stacked on a rack.
            for(const s of sides)k.box(s*1.037,.922,-4.961,.185,1.452,.263,cedar);
            for(let i=0;i<3;i++){
                const y=.629+i*.373;
                k.box(0,y,-5.291,3.929,.196,.571,[scarlet,honey,ocean][i]);
                k.box(0,y+.115,-5.291,3.54,.083,.188,salt);
            }
            return false;
        case 'lighthouse':
            // Keep crag lamps off the native boulders. The banded lookout
            // and small dark window frames follow the taper instead.
            for(const [i,y] of [7.291,11.767,16.827,21.108].entries()){
                const r=2.076-y*.014,s=i%2?1:-1;
                k.box(0,y,s*r,.67,.932,.216,tar);
                k.box(0,y,s*(r+.116),.449,.783,.088,0xffd477);
                k.box(0,y,s*(r+.167),.046,.79,.049,copper);
                k.box(0,y-.49,s*r,.812,.12,.378,salt);
            }
            if(f)k.carve(seabird(),1.402,23.973,1.393,.096,.619);
            return true;
        case 'lighthouse_keeper_estate':
            k.carve(windPine('island'),-6.469,.309,-3.78,.201,Math.PI);
            k.carve(planter(cream,coral),2.951,.314,-5.633,.197);
            k.carve(streetLamp('gas'),-1.679,.313,-5.919,.139);
            k.box(0,.371,-5.539,1.839,.211,2.751,0xbbad8d);
            k.panes(-1.62,2.01,4.218,5.386,1.218,4,tile);
            return false;
        case 'marina_fuel_station':
            goods('drums',4.627,-3.609,.209,1.242,.028,ocean);
            k.carve(marker(honey,true),-4.13,1.228,3.588,.154);
            for(const s of sides)k.carve(bollard(jade),s*5.39,1.249,-.388,.195);
            return false;
        case 'marina_pontoon_drawbridge':
            goods('corks',-5.8,-3.489,.132);
            goods('pump',6.529,3.475,.119,pier,0,ocean);
            for(const s of sides)k.carve(bollard(orange),s*6.97,pier,-3.622,.126);
            return false;
        case 'modular_pier_deck':
            // This is also a foundation underneath larger buildings. Keep
            // details along the rim, below its supporting surface.
            for(const s of sides) {
                k.box(0,2.845,s*4.01,7.99,.249,.209,0x774432);
                for(const x of [-2.693,-1.061,.732,2.503])k.box(x,2.894,s*4.1,.154,.345,.133,steel);
            }
            k.box(3.883,2.818,0,.196,.29,8.126,cedar);
            return true;
        case 'modular_seawall':
            for(const s of sides){
                k.box(0,3.89,s*1.151,7.788,.344,.471,steel);
                for(const x of [-2.796,-.934,1.19,2.882])k.box(x,1.982,1.238*s,.272,3.347,.384,0x7b826e);
            }
            k.carve(bollard(tile),2.874,4.272,0,.139);
            if(f)k.carve(seabird(),-1.831,4.259,-.19,.079,-.58);
            return true;
        case 'offshore_navigation_beacon':
            k.rails(-.834,6.518,-.628,.834,-.628,.52,4,nickel);
            k.rails(-.834,6.518,.628,.834,.628,.52,4,nickel);
            for(let j=0;j<12;j++)k.box(0,.449+j*.502,-.74,.741,.107,.122,cream);
            k.box(0,.299,-.476,1.95,.141,1.081,steel);
            k.box(0,3.501,-.47,1.662,.13,.856,tar);
            for(const s of sides){
                k.box(s*.351,3.461,-.74,.097,6.198,.096,steel);
                k.strut(s*.91,.29,-.474,0,3.52,.792,.108,scarlet);
                k.strut(0,3.52,.791,s*.636,6.452,-.392,.107,scarlet);
            }
            return true;
        case 'offshore_service_hoist':
            goods('drums',4.777,2.415,.172,pier,.128,honey);
            goods('trap',-5.119,-2.523,.18,pier,-.167,jade);
            k.carve(marker(jade),5.079,pier,-2.697,.136);
            return false;
        case 'pier_section':
            goods('cod',-5.22,-3.726,.27,3.195,.09,cream);
            goods('trap',-1.941,-3.562,.209,3.198,-.119,blue);
            k.carve(streetLamp('harbor'),6.717,3.2,3.747,.143);
            if(f)k.carve(seabird(),2.604,3.218,-4.554,.083,1.22);
            return true;
        case 'rocky_headland_lighthouse':
            breakwater(k,1.02,.229,0,13.494,12.718,4);
            k.carve(windPine('island'),-4.079,.216,3.71,.172,3.31);
            k.carve(streetLamp('harbor'),3.033,.187,-3.51,.121);
            k.carve(bollard(),-.972,.202,-5.016,.135);
            k.box(1.041,.255,-3.636,1.398,.101,3.23,0xe5cd9d);
            return true;
        case 'seaside_raised_boardwalk':
            k.carve(streetLamp('gas'),-5.748,2.068,-.657,.124);
            k.carve(streetLamp('gas'),5.698,2.068,-.657,.124);
            k.carve(planter(ocean,cream),2.564,2.083,-.917,.141);
            return false;
        case 'seaside_swing_lock_gate':
            goods('pump',-4.243,-3.577,.181,pier,.079,teal);
            k.carve(marker(scarlet,true),6.532,pier,-3.849,.135);
            return false;
        case 'ship_boarding_bridge':
            goods('parcels',-4.024,-2.131,.163,pier,-.078,jade);
            k.carve(marker(orange,true),4.613,pier,-2.201,.115);
            k.rails(-4.02,pier,2.761,4.036,2.761,.646,7,steel);
            return false;
        case 'shipyard_propeller_test_rig':
            goods('pump',-2.849,-2.132,.169,pier,.053,orange);
            k.carve(bollard(tile),3.293,pier,-2.431,.123);
            k.rails(-3.538,pier,2.738,3.138,2.738,.668,7,honey);
            return false;
        case 'working_capstan_berth':
            goods('trap',-2.511,-2.269,.14,pier,.169,honey);
            k.carve(marker(scarlet),3.263,pier,2.397,.124);
            k.carve(bollard(jade),2.927,pier,-2.459,.122);
            return false;
    }
    return false;
}
const coral=0xe94344,teal=0x309288;
