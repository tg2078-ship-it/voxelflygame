import { type Joinery, sides, blue, carbon, copper, cream, glass, honey, lamp, nickel, scarlet, steel } from './scenery-joinery';

// A bus, the streetcar and the elevated commuter share their source body.
// Their hardware is mounted on the moving front and rear separately. Keep
// space clear around the articulated joint as well as the sliding door.
function transit(j:Joinery,kind:'bus'|'tram'|'metro') {
    const metro=kind==='metro', tram=kind==='tram';
    const y=metro?3.01:0, paint=metro?0x1c5697:tram?0x972e29:0x147c68;
    const crest=metro?0x68e6dd:tram?0xf0bc5a:0xfec445;
    const half=j.fine?1.387:1.43;
    const x=half+.022;
    for(const rear of [false,true]){
        j.joint(rear?'rear_articulation':'vehicle_drive');
        const z=rear?2.91:-3.016, length=rear?5.43:5.293;
        j.box(0,y+3.193,z,half*2+.06,.192,length,paint);
        for(const s of sides){
            j.box(x*s,y+3.087,z,.087,.082,length,crest);
            j.box(x*s,y+1.205,rear?2.87:-2.174,.091,.157,rear?5.317:3.47,crest);
            if(j.fine){
                for(let m=0;m<4;m++) j.box(x*s,y+3.153,z-1.67+m*1.107,.131,.063,.159,m%2?lamp:nickel);
            }
        }
        if(metro){
            // Long skirts cover the rubber road-wheel profile. The bogies
            // remain visible through the cutouts between the copper strips.
            j.box(0,y+.841,z,3.286,.408,length,paint);
            for(const s of sides){
                j.box(s*1.648,y+.847,z,.086,.144,length,cream);
                for(const t of sides)j.box(s*1.671,y+.676,z+t*1.82,.088,.16,.747,carbon);
            }
            j.box(0,y+3.335,z,2.234,.174,length-.347,nickel);
        }else if(tram){
            for(const s of sides){
                const edge=rear?5.588:-5.612;
                j.box(s*1.328,y+2.108,edge,.124,2.03,.137,copper);
                j.box(s*.948,y+3.323,z,.073,.129,length-.178,cream);
            }
            j.box(0,y+3.332,z,1.79,.221,length-.49,paint);
            for(const s of sides)j.box(s*.864,y+3.492,z,.11,.146,length-.65,copper);
        }else{
            j.box(0,y+3.427,z,2.035,.274,2.18,steel);
            for(let k=0;k<(j.fine?9:5);k++){
                const t=k/(j.fine?8:4);
                j.box(0,y+3.59,z+(t-.5)*1.859,1.84,.081,.086,k===0?cream:carbon);
            }
            if(rear)j.box(0,y+1.632,5.494,1.994,.614,.319,carbon);
            if(rear)for(let k=-2;k<=2;k++)j.box(0,y+1.638+.116*k,5.664,1.915,.062,.074,carbon);
        }
    }
    j.joint('vehicle_drive');
    if(metro) {
        j.box(0,y+1.265,-5.876,2.992,.777,.793,paint);
        j.box(0,y+1.74,-5.738,2.986,.353,.507,cream);
        j.box(0,y+.81,-5.97,2.772,.211,.643,carbon);
        for(const s of sides){
            j.box(s*1.022,y+1.356,-6.278,.738,.238,.109,carbon);
            j.box(s*1.022,y+1.38,-6.342,.591,.088,.069,crest);
            j.strut(s*1.368,y+1.643,-6.19,s*1.193,y+3.113,-5.633,.167,paint);
        }
        j.joint();
        for(const s of sides){
            j.box(1.977*s,2.939,0,.116,.284,17.88,steel);
            j.box(1.995*s,3.14,0,.104,.091,17.88,honey);
            j.rails(s*1.928,3.137,-8.868,s*1.928,8.868,.625,9,carbon);
        }
    }else if(tram) {
        j.box(0,1.137,-5.708,2.619,.762,.271,paint);
        for(const s of sides)j.box(.889*s,1.17,-5.871,.417,.26,.103,lamp);
        j.box(0,3.283,-5.677,1.673,.45,.182,copper);
        j.box(0,3.287,-5.785,1.508,.329,.068,carbon);
        for(let k=-3;k<=3;k++)j.box(k*.171,3.288,-5.825,.103,.151-(Math.abs(k)%2)*.059,.031,lamp);
        for(const s of sides)j.strut(s*1.223,.78,-5.808,0,.58,-5.948,.112,copper);
        j.band(0,1.387,-5.918,.243,.075,crest);
        j.box(0,1.387,-5.856,.317,.317,.135,lamp);
    }else{
        j.box(0,3.174,-5.646,2.746,.234,.33,paint);
        j.box(0,.817,-5.615,2.76,.241,.453,carbon);
        j.box(0,1.146,-5.604,1.289,.53,.258,carbon);
        for (const s of sides){
            j.box(1.066*s,1.175,-5.717,.515,.287,.152,carbon);
            j.box(1.061*s,1.178,-5.817,.414,.128,.065,lamp);
        }
        for(let k=0;k<3;k++)j.box(0,1.036+k*.104,-5.765,1.22,.05,.077,steel);
    }
}

function commuter(j:Joinery) {
    for(const z of [-12.8,0,12.8]){
        for(const s of sides){
            j.box(1.576*s,1.213,z,.103,.105,11.927,0x21c4c5);
            j.box(s*1.529,2.812,z,.101,.12,11.945,blue);
            for(const t of sides) {
                j.box(s*1.576,1.882,z+t*3.334,.16,1.846,.145,steel);
                j.box(s*1.562,1.868,z+t*4.652,.15,1.804,.15,steel);
            }
        }
        j.box(0,3.204,z,1.643,.504,2.192,steel);
        j.box(0,3.394,z,1.695,.178,2.217,carbon);
        for(const s of sides){
            j.strut(s*.665,3.497,z-.704,s*.665,4.221,z+.292,.123,copper);
            j.strut(s*.665,4.22,z+.292,s*.665,4.637,z-.57,.093,carbon);
        }
        j.box(0,4.618,z-.57,2.243,.116,.131,nickel);
    }
    for(const s of sides){
        j.box(0,1.017,s*18.797,3.026,.776,.754,blue);
        j.box(0,1.537,s*18.758,2.94,.261,.512,0x2db8b7);
        j.box(0,2.114,s*18.802,2.752,.901,.156,glass);
        j.box(0,2.151,s*18.91,.087,.976,.102,carbon);
        for(const t of sides){
            j.box(1.025*t,1.154,s*19.187,.471,.131,.122,lamp);
            j.strut(1.46*t,1.473,s*19.019,1.382*t,2.897,s*18.719,.16,cream);
        }
    }
}

function coupe(j:Joinery) {
    for(const s of sides){
        j.strut(s*.707,1.392,-.528,s*.752,.943,-1.065,.068,cream);
        j.strut(s*.709,1.393,.935,s*.767,.901,1.418,.081,cream);
        j.box(s*.79,1.124,.14,.084,.408,.091,carbon);
        j.box(s*.917,.64,0,.095,.097,2.05,0x41bfd5);
        j.box(s*.934,1.157,-.897,.201,.144,.217,0x245d80);
        j.box(s*.328,.984,-1.615,.165,.042,.941,cream);
        j.box(s*.696,1.013,1.756,.108,.246,.135,carbon);
    }
    j.box(0,1.151,1.757,1.855,.078,.237,0x245d80);
    j.box(0,.43,-2.16,1.867,.091,.315,carbon);
    j.box(0,1.494,.234,1.171,.049,1.14,glass);
    for(const i of [11,12,13,14]){
        // These discs turn on the original rotating hub, including in replays.
        const s=i<=12?-1:1,z=i%2?-1.35:1.35;
        j.joint('wheel_'+i);
        j.box(.99*s,.4,z,.069,.278,.279,carbon);
        j.box(1.031*s,.4,z,.053,.155,.148,honey);
    }
}

function aerial(j:Joinery){
    if(j.meta.id==='cargo_drone'){
        j.joint('airframe_hover');
        for(const side of sides)for(const dir of sides){
            const x=side*3.19,z=dir*2.684;
            j.strut(.703*side,7.24,dir*.594,x,7.952,z,.159,steel);
            j.strut(.906*side,7.74,dir*.631,x,7.821,z,.188,honey);
            j.drum(x,7.829,z,.416,.23,carbon,.94);
            j.drum(x,8.013,z,.331,.137,side<0?scarlet:0x3de2a7,.953);
        }
        j.joint('cargo_pendulum');
        for(const s of sides){
            j.box(s*1.603,2.175,0,.252,2.903,3.091,0xe28322);
            j.box(s*1.603,3.664,0,.304,.18,3.114,carbon);
            for(const t of sides){
                j.box(s*2.32,2.173,t*1.496,.176,2.897,.17,steel);
                j.box(s*2.32,3.565,t*1.496,.261,.197,.258,honey);
            }
        }
        return;
    }
    // Civilian banner tug. The pennant and empennage keep their own pivots.
    for(const s of sides){
        const tip=s*5.287;
        j.box(tip,1.105,-.687,.172,.2,1.28,scarlet);
        j.box(tip,1.285,-.365,.092,.283,.642,scarlet);
        j.box(tip,1.449,-.354,.12,.087,.631,cream);
        j.box(tip,1.279,-.723,.121,.141,.166,s>0?0x61f1ba:scarlet);
        j.strut(s*.596,-.186,-.684,s*3.147,1.02,-.867,.082,nickel);
        for(let k=0;k<3;k++)j.box(s*(4.147+k*.233),1.117,-.838,.147,.068,.718,k===2?copper:scarlet);
    }
}

export function transport(j:Joinery) {
    switch(j.meta.id) {
        case 'urban_street_tram':transit(j,'tram');break;
        case 'articulated_city_bus':transit(j,'bus');break;
        case 'elevated_commuter_train':transit(j,'metro');break;
        case 'road_car':coupe(j);break;
        case 'city_train':commuter(j);break;
        case 'vista_banner_plane':case 'cargo_drone':aerial(j);break;
        default:return false;
    }
    return true;
}
