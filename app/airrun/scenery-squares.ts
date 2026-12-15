import { Joinery, blue, cedar, copper, cream, glass, honey, jade, nickel, scarlet, steel, tile, sides } from './scenery-joinery';
import { bollard, dockGoods, marker, planter, seabird, storeSign, streetLamp, tradeStall, watchHut, windPine } from './voxel-crafts';

export function publicSquares(k:Joinery) {
    const {id}=k.meta, fine=k.fine;
    switch(id){
        case 'city_clock_civic_square': {
            // The master only includes part of the paved forecourt. Continue
            // the path at its existing height, under the seats and fountain.
            k.box(0,.125,0,17,.24,13.04,0x80736b);
            k.box(0,.284,0,16.975,.131,13,0xc2af92);
            for(const s of sides) {
                k.box(s*6.68,.352,-.1,.26,.04,12.81,tile);
                k.box(s*4.67,.354,-3.9,.112,.05,4.77,cream);
                k.carve(streetLamp(),s*6.73,.312,-5.65,.155);
                k.carve(windPine('cypress'),s*7.05,.347,3.41,.184);
                k.carve(planter(tile,0xd95052),s*3.55,.339,-.58,.144);
                k.box(s*1.261,1.57,-.117,.39,2.49,.726,0xebe2cb);
                for(const y of [.677,2.628])k.box(s*1.261,y,-.117,.604,.326,.958,0x796858);
                for(const floor of [3.17,6.036]){
                    k.box(0,floor,-.127,11.49,.196,.344,tile);
                    k.box(s*5.595,floor,3,.32,.193,6.32,tile);
                    k.box(s*5.629,floor+.127,3,.352,.072,6.32,copper);
                }
            }
            k.box(0,2.861,-.54,3.46,.266,1.638,tile);
            k.box(0,3.047,-.71,3.288,.139,1.333,copper);
            k.box(0,.493,-1.31,3.625,.25,1.103,0xede4d0);
            k.box(0,.597,-.79,3.334,.274,.729,0xa1948a);
            // Spout, copper bowls and four stepped jets in the pool.
            for(const [r,y,h,c] of [[.342,.338,.564,steel],[.776,.852,.132,copper],[.646,.975,.064,0x4bb9cc],[.19,1,.685,steel],[.435,1.625,.079,honey],[.177,1.69,.288,0x78e0ee]])
                k.drum(0,y,-3.97,r,h,c,1,10);
            for(let j=0;j<4;j++){
                const a=j*Math.PI*.5;
                for(let i=0;i<5;i++){
                    const dx=.244+i*.109;
                    k.box(Math.sin(a)*dx,1.737-i*i*.046,-3.97+Math.cos(a)*dx,.127,.158+i*.045,.127,i%2?0xb5edf7:0x73d8e4);
                }
            }
            for(const y of [1.86,4.556]){
                k.panes(-3.3,y,5.974,3.5,1.707,3);k.panes(3.3,y,5.974,3.5,1.707,3);
                k.panes(0,y,5.974,2.193,1.707,2,tile);
            }
            k.box(0,3.176,6.008,11.32,.3,.422,tile);
            k.box(0,6.029,6.008,11.32,.307,.427,tile);
            k.carve(storeSign('bell',tile),0,7.413,4.406,.17);
            k.box(0,1.541,-.019,1.949,2.202,.21,0x4c372f);
            k.panes(0,1.873,-.077,1.83,1.293,2,cedar);
            if(fine)k.carve(seabird(),-1.46,6.094,.565,.085,.75);
            return true;
        }
        case 'coastal_town_clockmarket': {
            // Clocks face the harbour. A stepped quay reconnects the loose
            // stools of the original market to the ground at y = .27.
            k.box(.936,.184,.441,14.158,.164,10.296,0x766758);
            k.box(.936,.265,.441,14.104,.062,10.229,0xd6b886);
            k.box(.916,.299,-4.526,14.02,.07,.159,cream);
            for(const s of sides){
                const x=.936+s*6.73;
                k.box(x,.273,.452,.11,.092,10.15,tealTile);
                k.carve(streetLamp('harbor'),x,.25,-3.115,.108);
                k.carve(planter(cedar,0xff7569),s*2.947,.246,-1.55,.12);
                k.box(s*2.826,2.914,-1.626,.084,.098,1.375,tile);
                for(let i=0;i<6;i++)k.box(s*(.248+.481*i),2.953,-1.787,.483,.166,1.814,i%2?jade:cream);
            }
            k.carve(tradeStall('fish',0x2d91a1),-3.65,.264,-3.43,.184);
            k.carve(tradeStall('orange',0xe95630),3.4,.254,-3.5,.197);
            k.carve(windPine('elm'),6.835,.251,3.28,.153);
            k.box(0,1.523,-1.02,1.48,2.416,.163,cedar);
            for(const x of [-.34,.34])k.box(x,1.78,-1.148,.503,1.064,.104,glass);
            for(const x of [-3.12,3.12]){
                for(const y of [1.736,3.64])k.panes(x,y,4.766,2.613,1.209,3,tealTile);
                k.box(x,2.61,4.79,2.919,.186,.531,0xbb4732);
            }
            k.box(0,1.301,4.765,1.956,2.099,.233,cedar);
            k.carve(storeSign('wave',jade),0,3.006,4.872,.123);
            if(fine)k.carve(seabird(),.19,9.733,1.524,.103,1.36);
            return true;
        }
        case 'airport_control_tower': {
            // A chamfered concrete shaft with a red instrument band. The
            // overhang rests on corbels and the actual control-room floor.
            k.box(0,.559,0,7.42,.51,7.6,0x818887);
            k.box(0,1.434,0,5.67,1.355,6.27,tile);
            k.box(0,2.25,0,5.73,.333,6.4,0xe89935);
            k.box(0,2.52,0,5.238,.247,5.93,cream);
            for(const s of sides){
                for(const t of sides){
                    k.box(2.16*s,9.78,t*2.467,.4,14.82,.52,steel);
                    k.box(2.36*s,9.78,t*2.467,.089,14.7,.146,cream);
                    for(let i=0;i<5;i++)k.box(s*(2.16+.23*i),15.47+i*.415,t*(2.467+.161*i),.674,.505,.61,tile);
                }
                k.box(s*2.212,9.732,-.214,.33,14.69,1.865,blue);
                for(let i=0;i<7;i++){
                    k.box(s*2.385,3.678+1.86*i,-.253,.138,.976,1.005,glass);
                    k.box(s*2.449,4.126+1.86*i,-.253,.116,.071,1.053,nickel);
                }
                k.box(s*4.783,18.541,4.666,.156,2.097,.369,steel);
                k.box(0,17.664,4.04*s,9.98,.45,.63,scarlet);
                k.box(s*4.704,17.651,0,.622,.443,8.68,scarlet);
                k.box(0,22.65,4.142*s,10.033,.267,.495,0xeaa13f);
                k.box(s*4.822,22.642,0,.413,.257,8.724,0xeaa13f);
                k.carve(marker(),s*4.411,fine?22.865:22.944,-3.68,.105);
                k.carve(bollard(),s*2.82,.282,-5.18,.183);
                k.box(8.59*s,.345,-3.855,.217,.202,8.61,0xf2c441);
            }
            k.panes(0,20.56,3.625,7.69,2.72,6,tile);
            for(let i=0;i<6;i++)k.panes(0,4.107+i*2.086,2.541,2.661,1.111,3,tile);
            k.carve(storeSign('bird',blue),0,13.734,-2.947,.265);
            k.carve(watchHut(blue,nickel),-7.1,.271,2.8,.377,.122);
            k.carve(dockGoods('pump',0x45788c),6.17,.292,4.773,.233,-.26);
            k.box(0,1.87,-3.24,2.31,2.112,.2,glass);
            k.box(0,2.973,-3.357,3.812,.182,1.664,scarlet);
            k.box(0,2.76,-4.063,3.88,.296,.22,cream);
            for(let i=0;i<4;i++)k.box(0,.353+.098*i,-5.413+.511*i,3.339,.199+i*.192,.52,steel);
            return true;
        }
        case 'red_barn': {
            const base=fine?.49:.551;
            // Return elevation and ridge loft, clear of the sliding doors.
            for(const s of sides){
                k.box(5.557*s,.58,.013,1.331,.376,11.525,0x6d5447);
                k.box(5.556*s,6.839,0,1.383,.38,11.671,cedar);
                k.box(6.078*s,4.191,0,.285,7.427,13.348,0xb6292d);
                for(const z of [-6.35,-3.46,0,3.46,6.35])k.box(6.263*s,4.116,z,.21,7.321,.218,z===0?cream:0x862628);
                for(const z of [-4.68,-1.66,1.66,4.68]){
                    k.box(6.358*s,4.628,z,.169,1.773,1.763,cream);
                    k.box(6.493*s,4.628,z,.124,1.541,1.548,glass);
                    k.box(6.576*s,4.628,z,.079,1.657,.093,cream);
                    k.box(6.57*s,4.628,z,.072,.111,1.647,cream);
                    k.box(6.428*s,3.708,z,.592,.144,2,cedar);
                }
                k.box(6.206*s,7.561,0,.34,.284,13.538,cream);
                k.box(6.237*s,2.357,0,.233,.21,13.49,0x8e2f28);
                k.carve(dockGoods('straw',cedar),7.48*s,base,-4.936,.193);
                k.carve(planter(copper,honey),7.107*s,base,1.382,.174,Math.PI/2);
            }
            k.box(0,4.11,5.989,11,.181,.27,cream);
            k.box(0,7.487,5.989,10.631,.172,.331,cream);
            for(const s of sides){
                k.box(4.787*s,4.084,5.991,.198,6.738,.275,cream);
                for(const y of [2.488,5.812])k.panes(s*2.583,y,6.054,3.337,1.654,3);
                k.strut(4.776*s,7.533,6.112,0,10.719,6.112,.195,cream);
            }
            k.carve(storeSign('seed',tile),0,7.94,6.11,.2);
            k.box(-3.499,6.857,-6.362,1.094,1.069,.742,cedar);
            k.carve(storeSign('barn',scarlet),-3.499,6.151,-6.717,.141);
            k.carve(streetLamp('lantern'),4.832,.372,-7.412,.143);
            if(fine)k.carve(dockGoods('timber',cedar),7.372,base,4.279,.212);
            return true;
        }
    }
    return false;
}
const tealTile=0x438385;
