import { animatedFittings, animateFittings } from './scenery-motion';
import waterSurfaces from './water-surfaces.json';
import * as T from 'three';
import { exterior } from './scenery-designs';
import { inks } from './scenery-palette';
import type { AssetMeta } from './types';

// Use the same strata at every distance. The coordinates are model-relative
// and don't swim when the flight renderer shifts its origin along the course.
const cliffPalettes: Record<string, [number, number, number, number]> = {
    tide: [0x244352, 0x526779, 0xbc9e79, 0x6f9b51],
    cape: [0x263746, 0x555973, 0xba8064, 0x68904b],
    chalk: [0x355663, 0x998e84, 0xead0a0, 0x8da553],
    highland: [0x233344, 0x41495c, 0x9898a2, 0xe3f5ff],
    valley: [0x193745, 0x3b5260, 0x798c85, 0x62924b],
    mesa: [0x662e36, 0xa94429, 0xe88440, 0xffcc80],
    dune: [0x854334, 0xb65b36, 0xed9f55, 0xffdb88],
    glacier: [0x133d76, 0x17669c, 0x4fcfda, 0xeaffff],
    floe: [0x243d8d, 0x2178b6, 0x94dff4, 0xf5fcff],
};
const geology: Record<string, string> = {
    rocky_arch: 'cape',
    sea_stacks: 'tide',
    stormworn_sea_cave: 'tide',
    weathered_coastal_arch: 'chalk',
    rocky_ridge: 'valley',
    mountain_peak: 'highland',
    misty_lake_rock_islets: 'valley',
    waterfall_cliff: 'valley',
    alpine_waterfall_traverse: 'valley',
    fern_basalt_grotto: 'valley',
    columnar_basalt_outcrop: 'highland',
    diorama_basalt: 'valley',
    diorama_falls: 'tide',
    diorama_obelisk: 'mesa',
    diorama_mailice: 'glacier',
    diorama_prism: 'floe',
    sandstone_spire: 'dune',
    sandstone_wall_segment: 'dune',
    striped_slot_canyon: 'mesa',
    layered_rocks: 'mesa',
    natural_arch: 'dune',
    mesa_cliff: 'mesa',
    red_mesa_sky_arch: 'mesa',
    blue_ice_cathedral: 'glacier',
    glacier_cliff: 'glacier',
    frozen_waterfall_gorge: 'floe',
    ice_arch: 'glacier',
    ice_canyon_needle_pair: 'floe',
    ice_shelf_tunnel: 'glacier',
    icy_cave_gate: 'floe',
    glacier_wall_segment: 'floe',
    jagged_ice_spire: 'glacier',
    frozen_lake: 'floe',
};

const strataVertex = `
    vec3 localRock = transformed;
    #ifndef USE_INSTANCING
        localRock=(uSourceFrame*vec4(transformed,1.)).xyz;
    #endif
    vec3 grid=(localRock-uLow)*uScale;
    float crest=grid.y+.039*sin(grid.x*11.+grid.z*7.)+.024*sin(grid.z*18.-grid.x*5.);
    float bedding=grid.y*(4.1+uVein)+grid.x*1.39+grid.z*.58+.49*sin(grid.x*7.+grid.y*6.)+.32*sin(grid.z*8.2-grid.y*9.);
    float fault=grid.x*8.5+grid.z*5.+.53*grid.y+.081*sin(grid.y*14.);
    vFormation=vec4(crest,bedding,fault,grid.y);
    vCutStone=grid*vec3(41.,52.,41.);
`;
const strataFragment = `
    float height=clamp(vFormation.x,0.,1.);
    // Stepped cuts in each stratum follow the rock. Fade them before
    // a cell becomes subpixel, without dark joints or a tiled grid.
    vec3 cut=floor(vCutStone);
    vec3 span=fwidth(vCutStone);
    float detail=1.-smoothstep(.29,1.1,max(max(span.x,span.y),span.z));
    float plane=fract(dot(cut,vec3(.237,.727,.173)))-.5;
    float layer=fract(vFormation.y+detail*dot(cut-vCutStone,vec3(.033,.119,.017)));
    float split=.5+.5*sin(floor(vFormation.y)*5.37);
    float litFace=smoothstep(.47+.24*split,.95,layer)*(.41+.59*split);
    float cap=smoothstep(uCap-.027,uCap+.018,vFormation.x);
    float crack=smoothstep(.915,.983,fract(vFormation.z));
    vec3 mineral=mix(uRockLow,uRockMid,smoothstep(.01,.39,height));
    mineral=mix(mineral,uRockHigh,.17*height+.23*litFace+.14*step(.62,height));
    float seam=smoothstep(.91,.94,layer)*(1.-smoothstep(.965,1.,layer));
    mineral=mix(mineral,uRockHigh,.28*seam*split);
    mineral*=1.-(.082+.07*uFrozen)*crack-.081*(1.-smoothstep(.0,.065,layer));
    mineral=mix(mineral,uRockTop,cap*(.82+.12*litFace));
    float fold=fract(floor(vFormation.z*2.)*.36+floor(vFormation.y+.48)*.126);
    mineral*=(.918+.127*fold)*(1.+detail*plane*.168);
    vec3 grit=diffuseColor.rgb;
    float relief=.72+.48*sqrt(max(grit.r,max(grit.g,grit.b)));
    diffuseColor.rgb=mix(grit,mineral*relief,.91);
    diffuseColor.rgb*=.72+.28*smoothstep(.0,.12,vFormation.w);
`;

// Low equipment and salt-stained plinths pick up the local shadow colour.
// Keep the lamp and emissive atlas cells and their weather response untouched.
const masonryVertex = `
    #if defined(USE_COLOR) || defined(USE_COLOR_ALPHA)
        vec3 localWall=transformed;
        #ifndef USE_INSTANCING
            localWall=(uSourceFrame*vec4(transformed,1.)).xyz;
        #endif
        float y=clamp((localWall.y-uLow.y)*uScale.y,0.,1.);
        float slot=floor(uv.x*4.)+4.*floor(uv.y*4.);
        float wall=1.-step(13.5,slot);
        vec3 grain=vColor.rgb;
        if(slot<.5 && grain.g>grain.r*2.4 && grain.b>grain.r*1.95 && grain.g>grain.b && uTransit.x>=0.){
            grain=uTransit*(.57+1.74*sqrt(grain.g));
        }
        float grey=max(grain.r,max(grain.g,grain.b));
        float range=grey-min(grain.r,min(grain.g,grain.b));
        float plaster=smoothstep(.04,.31,grey)*(1.-smoothstep(.021,.18,range));
        vec3 shadow=mix(uShadow,vec3(1.),smoothstep(0.,.55,y));
        grain*=mix(vec3(1.),shadow,.37)*(.66+.34*smoothstep(.0,.18,y));
        vec3 facade=mix(grain,grain*(.44+.86*uLocalHue),plaster*(.33+.21*(1.-y)));
        float footing=1.-smoothstep(.023,.09,y);
        facade=mix(facade,uShadow*.55,footing*plaster*.5);
        vColor.rgb=mix(vColor.rgb,facade,wall);
    #endif
`;

// Several exports bake a rectangular array of pale foam circles directly
// into the pool. Treat the water and those cells as one continuous surface.
// The upper bound is in metres, protecting white hulls, snow and the bridge.
const pools: Record<string, number> = waterSurfaces;
/** Foam cells use the white enamel atlas slot, with a cool grey tint.
 * Move only those vertices into water so the normal, roughness, AO and
 * emissive maps agree as well. Do this once on the native (rest) mesh. */
export function retileWater(root: T.Group, id: string) {
    const ceiling = pools[id];
    if (ceiling === undefined || ceiling < -4) return 0;
    const point = new T.Vector3();
    let count = 0;
    root.traverse((node) => {
        if (!(node instanceof T.Mesh) || node.material.name !== 'E12_SHARED_SURFACE') return;
        const { uv, color } = node.geometry.attributes;
        if (!uv || !color) return;
        for (let i = 0; i < uv.count; i++) {
            if (uv.getX(i) >= 0.25 || uv.getY(i) >= 0.25) continue;
            const r = color.getX(i),
                g = color.getY(i),
                b = color.getZ(i);
            if (r < 0.28 || b < r + 0.051 || g < r + 0.04 || g > b) continue;
            node.getVertexPosition(i, point).applyMatrix4(node.matrixWorld);
            if (point.y > ceiling) continue;
            uv.setXY(i, uv.getX(i) + 0.25, uv.getY(i) + 0.75);
            color.setXYZ(i, 0.008, 0.162, 0.238);
            count++;
        }
    });
    return count;
}
const poolVertex = `
    vec3 basinPoint=transformed;
    #ifndef USE_INSTANCING
        basinPoint=(uSourceFrame*vec4(transformed,1.)).xyz;
    #endif
    float cell=floor(uv.x*4.)+4.*floor(uv.y*4.);
    float pool=1.-step(.5,abs(cell-13.));
    vBasin=vec3(basinPoint.x+basinPoint.y*.68,basinPoint.z+basinPoint.y*.69,pool);
`;
const poolFragment = `
    if(vBasin.z>.01){
        vec2 uvLake=vBasin.xy;
        float wave=sin(uvLake.x*1.11+uvLake.y*2.88+uWaveTime*1.37)+sin(uvLake.y*.99-uvLake.x*.57-uWaveTime*.71);
        float fold=sin(uvLake.x*.81-uvLake.y*4.6+wave*.67+uWaveTime*.91);
        float crest=smoothstep(1.39,1.88,wave)*smoothstep(-.3,.82,fold);
        vec3 water=mix(uPoolDeep,uPoolLight,.43+wave*.167+fold*.073);
        water=water*.66+vec3(.091,.143,.197)*crest;
        diffuseColor.rgb=mix(diffuseColor.rgb,water,smoothstep(.06,.78,vBasin.z));
    }
`;

export function bindSceneryFinish(
    material: T.MeshStandardMaterial,
    meta: AssetMeta,
    source: T.Matrix4,
    lens: { value: number },
    dusk: { value: number },
    waveTime: { value: number }
) {
    const spec = exterior(meta.id),
        stratum = geology[meta.id];
    const native = material.name === 'E12_SHARED_SURFACE' || material.name.startsWith('Diorama');
    const field =
        material.name === animatedFittings
            ? 'animated'
            : spec && native
              ? stratum
                  ? 'cliff'
                  : 'wall'
              : material.name === 'E12_SHARED_GLAZING'
                ? 'pane'
                : 'rig';
    const pool = field === 'cliff' || field === 'wall' ? pools[meta.id] : undefined;
    material.customProgramCacheKey = () => 'scenery-21-' + field + (pool !== undefined ? '-pool' : '');
    material.onBeforeCompile = (shader) => {
        shader.uniforms.uLensClearance = lens;
        shader.fragmentShader =
            'uniform float uLensClearance;\n' +
            shader.fragmentShader.replace(
                '#include <clipping_planes_fragment>',
                `
            #include <clipping_planes_fragment>
            if (uLensClearance > 0. && vViewPosition.z < uLensClearance) {
                float visibility=smoothstep(.65,uLensClearance,vViewPosition.z);
                vec2 pixel=mod(floor(gl_FragCoord.xy),4.);
                float rank=mod(pixel.x*2.+pixel.y*3.,4.)*4.+pixel.x;
                if(visibility <= (rank+.5)/16.) discard;
            }`
            );
        if (field === 'animated') animateFittings(shader, waveTime, dusk);
        if (field === 'pane') {
            shader.uniforms.uDusk = dusk;
            shader.fragmentShader =
                'uniform float uDusk;\n' +
                shader.fragmentShader.replace(
                    '#include <emissivemap_fragment>',
                    `
                #include <emissivemap_fragment>
                totalEmissiveRadiance+=vec3(.195,.085,.028)*uDusk;
            `
                );
        }
        if (field !== 'cliff' && field !== 'wall') return;
        const common = 'uniform vec3 uLow, uScale; uniform mat4 uSourceFrame;\n';
        shader.uniforms.uSourceFrame = { value: source };
        shader.uniforms.uLow = { value: new T.Vector3().fromArray(meta.bounds.min) };
        shader.uniforms.uScale = { value: new T.Vector3().fromArray(meta.bounds.size.map((size) => 1 / Math.max(0.01, size))) };
        if (field === 'cliff') {
            const [low, mid, high, top] = cliffPalettes[stratum];
            const frozen = stratum === 'glacier' || stratum === 'floe';
            shader.uniforms.uVein = { value: (meta.id.length % 5) * 0.83 };
            shader.uniforms.uRockLow = { value: new T.Color(low) };
            shader.uniforms.uRockMid = { value: new T.Color(mid) };
            shader.uniforms.uRockHigh = { value: new T.Color(high) };
            shader.uniforms.uRockTop = { value: new T.Color(top) };
            shader.uniforms.uCap = { value: stratum === 'highland' ? 0.744 : frozen ? 0.829 : stratum === 'valley' ? 0.737 : 0.95 };
            shader.uniforms.uFrozen = { value: frozen ? 1 : 0 };
            shader.vertexShader =
                common +
                'varying vec4 vFormation; varying vec3 vCutStone; uniform float uVein;\n' +
                shader.vertexShader.replace('#include <project_vertex>', strataVertex + '\n#include <project_vertex>');
            shader.fragmentShader =
                'varying vec4 vFormation; varying vec3 vCutStone; uniform vec3 uRockLow,uRockMid,uRockHigh,uRockTop; uniform float uCap,uFrozen;\n' +
                shader.fragmentShader
                    .replace('#include <color_fragment>', '#include <color_fragment>\n' + strataFragment)
                    .replace(
                        '#include <roughnessmap_fragment>',
                        '#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,.27,uFrozen*.76);'
                    );
        } else if (spec) {
            const tones = inks(spec[0]);
            const paint =
                meta.id === 'urban_street_tram'
                    ? 0xa32b28
                    : meta.id === 'elevated_commuter_train'
                      ? 0x174d9b
                      : meta.id === 'articulated_city_bus'
                        ? 0x0c805f
                        : null;
            shader.uniforms.uTransit = { value: paint !== null ? new T.Color(paint) : new T.Color(-1, -1, -1) };
            shader.uniforms.uShadow = { value: new T.Color(tones[1]) };
            shader.uniforms.uLocalHue = { value: new T.Color(tones[2]) };
            shader.vertexShader =
                common +
                'uniform vec3 uShadow,uLocalHue,uTransit;\n' +
                shader.vertexShader.replace('#include <project_vertex>', masonryVertex + '\n#include <project_vertex>');
        }
        if (pool !== undefined) {
            const azure = meta.category === 'snow_ice',
                lagoon = meta.category === 'desert_canyon';
            shader.uniforms.uWaveTime = waveTime;
            shader.uniforms.uPoolDeep = { value: new T.Color(azure ? 0x3074ac : lagoon ? 0x146a78 : 0x125875) };
            shader.uniforms.uPoolLight = { value: new T.Color(azure ? 0x91cfdd : lagoon ? 0x36bdb3 : 0x3f9fae) };
            shader.vertexShader =
                'varying vec3 vBasin;\n' +
                shader.vertexShader.replace('#include <project_vertex>', poolVertex + '\n#include <project_vertex>');
            shader.fragmentShader =
                'uniform vec3 uPoolDeep,uPoolLight; uniform float uWaveTime; varying vec3 vBasin;\n' +
                shader.fragmentShader.replace(
                    '#include <roughnessmap_fragment>',
                    poolFragment + '\n#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.28,vBasin.z);'
                );
        }
    };
}
