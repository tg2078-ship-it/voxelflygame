import { cactus, seabird, shard, windPine } from './voxel-crafts';
import type { SceneryForm } from './scenery-form';

// A rock cap has a fractured rim, a weathered shoulder and a small patch of
// vegetation. The tree leans away from the sea, with staggered branch masses.
export const crags = new Set(['sea_stacks','rocky_arch','rocky_ridge','mountain_peak',
    'columnar_basalt_outcrop','glacier_cliff','glacier_wall_segment','weathered_coastal_arch',
    'fern_basalt_grotto','natural_arch','striped_slot_canyon','layered_rocks','mesa_cliff',
    'sandstone_spire','red_mesa_sky_arch','misty_lake_rock_islets','waterfall_cliff','stormworn_sea_cave']);

export function sculptSummit(p:SceneryForm, id:string, index:number) {
    const ice=id.startsWith('glacier')||id==='mountain_peak';
    const hot=/mesa|layered|sandstone|slot|natural_arch/.test(id);
    const coast=/sea|coastal|rocky_arch/.test(id);
    const dark=ice?0x50779a:hot?0x95523b:id==="rocky_arch"?0x6d575d:coast?0x665f5d:0x384447;
    const stone=ice?0x8bc8df:hot?0xd37948:id==='rocky_arch'?0x92685d:coast?0x897968:0x5d6c63;
    const ground=ice?0xe3f5ff:hot?0xe7ab63:coast?0x7e9d43:0x538752;
    const {fine,variant:v}=p;
    const dir=Math.sin(v*7)>0?1:-1;
    const toss=.65+.28*Math.sin(v+index*6.4);
    // Taper into the scanned face. Break equal-size islands into a few
    // windward ribs, with bare stone showing between patches of vegetation.
    const breadth=.405+toss*.154, cap=.018+.072*toss;
    const edge=.43+.042*dir, step=breadth*1.53;
    p.block(0,0,step,.67,-.473,cap,stone);
    p.block(-.056,0,step+.185,.401,-.22,cap-.038,dark);
    p.block(.082,-.035,.421,.805,-.291,cap,stone);
    p.block(0,0,step*.962,.65,cap-.022,cap+.046,ground);
    p.block(0,.016,step*.643,.798,cap-.021,cap+.049,ground);
    if(index%4===2 && coast){
        p.block(-.124,.014,.284,.281,cap,.398,stone);
        p.block(.113,.028,.271,.233,cap,.205,dark);
        if(fine)p.stand(seabird(),-.156,.038,.393,.048,.6*dir);
        return;
    }
    if(fine)for(let i=0;i<4;i++){
        const a=i*1.723+v,x=edge*Math.cos(a),y=.302*Math.sin(a);
        const height=cap*.82+.085*Math.sin(v+41*i);
        p.block(x,y,.179,.186,-.306,height,i%2?dark:stone);
        p.block(x,y,.166,.171,height-.024,height+.051,ground);
    }
    const pitch=Math.min(.06,p.rise*.059 / Math.max(.05,p.width));
    if(ice){
        if(id==='mountain_peak' && index%3===0)p.stand(windPine('snow'),0,0,cap+.023,pitch*.86);
        else p.stand(shard(true),.02,0,cap+.036,pitch*(.77+toss*.44),dir*.18);
        return;
    }
    if(hot){
        p.block(.064,.044,.446,.389,cap,.29,stone);
        p.block(.064,.044,.393,.328,.267,.336,ground);
        if(index%2===0)p.stand(cactus(id==='layered_rocks'?0xffad3c:0xf45357),.056,.03,.332,pitch);
        else if(id==='striped_slot_canyon'||id==='sandstone_spire')p.stand(shard(false),.06,0,.32,pitch*.617);
        else p.block(-.135,.103,.171,.179,cap,.499,dark);
        return;
    }
    if(index===0 || index<7 && Math.sin(v*1.33+index)>.03){
        const species=coast?'island':id==='fern_basalt_grotto'?'maple':id==='misty_lake_rock_islets'?'elm':'fir';
        p.stand(windPine(species),0,.084,cap+.017,pitch*(.852+toss*.214),dir===1?.155:3.303);
    } else {
        p.block(.059,.137,.314,.245,cap,.326,0x336344);
        p.block(.029,.12,.251,.21,.311,.382,0x77a94c);
    }
    p.block(.227,-.173,.239,.184,cap,.26,0x487334);
    if(index>1)p.block(-.183,.147,.28,.236,cap,.277,0x3b643f);
    if(fine)for(let i=0;i<3;i++)p.block(.156+i*.066,-.174,.058,.061,.256,.309+.035*Math.cos(i*17),i%2?0xfaba48:0xffefd0);
}
