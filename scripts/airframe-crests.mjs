// Glazed enamel pins, one drawing per flight club. Each row uses seven dots.
// Project through the rest-pose wing skin so a badge follows the voxel steps.
import * as T from 'three';
const crests = {
    cessna_skyhawk:       [8,28,8,62,127,8,28], // home field
    dhc2_beaver:           [8,28,8,62,28,127,8], // cedar
    stearman_model_75:     [65,99,54,28,54,28,8], // wings
    pitts_s2c:             [32,62,55,62,32,32,32], // pennant
    extra_330lx:           [8,8,28,127,28,8,8], // star
    p51d_mustang:          [15,30,60,127,30,28,16], // lightning
    l39_albatros:          [0,65,119,62,28,8,8], // seabird
    f16_fighting_falcon:   [8,28,54,99,8,28,54], // double arrow
    bush_stol_tundra:      [0,16,40,44,82,119,127], // mountain
    amphibious_twin_float: [8,20,8,62,73,42,28], // anchor
    canard_pusher_scout:   [8,28,54,107,54,28,8], // lens
    twin_boom_cargo_scout: [28,54,99,93,73,42,28], // box
    twin_engine_commuter:  [0,65,99,127,62,8,8], // shuttle
    firefighting_flying_boat:[8,4,22,55,107,99,54], // flame
    delta_interceptor_jet: [8,8,28,54,54,99,127], // delta
    forward_swept_test_jet:[7,15,29,58,116,104,64], // comet
    sailplane:             [7,15,30,56,62,48,64], // feather
    heavy_transport:       [8,28,62,119,8,28,62], // lift
    tiltrotor_rescue_vtol: [0,28,28,127,127,28,28], // aid
};
export function addWingCrest(id,line,top,add,accent,trim) {
    const motif=crests[id];
    if(!motif)throw Error('Missing flight club pin for '+id);
    const cell=Math.min(.06*line.chord,.021*line.x);
    const fill=[[],[],[]];
    // Fine light border and an octagonal navy backplate keep the symbol
    // legible when a player changes the aircraft's paint scheme.
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
        if(Math.abs(i)+Math.abs(j)>8)continue;
        const x=line.x+(i-.5)*cell,z=line.z+(j-.5)*cell;
        const corners=[[x,z],[x,z+cell],[x+cell,z+cell],[x+cell,z]].map(([a,b])=>[a,top.sample(a,b),b]);
        if(corners.some(p=>p[1]===undefined)||Math.max(...corners.map(p=>p[1]))-Math.min(...corners.map(p=>p[1]))>cell*1.4)continue;
        const emblem=Math.abs(i)<=3 && Math.abs(j)<=3 && motif[j+3] & (1<<(3-i));
        const border=Math.abs(i)+Math.abs(j)===8 || Math.max(Math.abs(i),Math.abs(j))===5;
        const batch=fill[emblem?2:border?1:0];
        for(const k of [0,1,2,0,2,3]){const [x,y,z]=corners[k];batch.push(x,y+.009,z);}
    }
    const edge=new T.Color(trim).g>.22?trim:new T.Color(accent).g>.3?accent:'#e5aa54';
    for(const [i,vertices] of fill.entries()){
        if(!vertices.length)continue;
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
        g.computeVertexNormals();
        add(g,['#172d3b',edge,'#fff8db'][i],'ink');
    }
}
