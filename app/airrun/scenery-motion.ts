import * as T from 'three';

// The vectors belong to MODEL space, before the instance matrix or camera.
// Thus a waterfall follows a rotated instance and doesn't snap on rebasing.
export const movement = {
    wheel: 1, // centre X, centre Y, radians per second
    turntable: 2, // centre X, centre Z, radians per second
    stream: 3, // phase in seconds, drop distance, metres per second
    pulse: 4, // phase, radians per second, strength
    pennant: 5, // pole X, span, phase
    pendulum: 6, // pivot X, pivot Y, maximum angle
    glint: 7, // phase, period multiplier, strength
} as const;

export type Movement = keyof typeof movement;
export const animatedFittings = 'Atelier mechanisms';
export type MotionRange = { start: number; end: number; kind: Movement; a: number; b: number; c: number };

// One additional attribute only on fitted animated meshes. An entire
// animated landmark stays instanced, with no per-part JS or draw calls.
export function fitMovements(g: T.BufferGeometry, ranges: readonly MotionRange[]) {
    const data = new Float32Array(g.attributes.position.count * 4);
    for (const { start, end, kind, a, b, c } of ranges) {
        for (let i = start; i < end; i++) {
            const offset = i * 4;
            data[offset] = a;
            data[offset + 1] = b;
            data[offset + 2] = c;
            data[offset + 3] = movement[kind];
        }
    }
    g.setAttribute('fittingMotion', new T.BufferAttribute(data, 4));
}
const prefix = `
    attribute vec4 fittingMotion;
    uniform float uFittingTime;
    uniform float uFittingDusk;
    varying float vFittingGlow;
    mat2 fittingRotation(float angle){
        float c=cos(angle),s=sin(angle);
        return mat2(c,s,-s,c);
    }
`;
const normal = `
    #include <beginnormal_vertex>
    float effect=fittingMotion.w;
    vec3 args=fittingMotion.xyz;
    mat2 spin=mat2(1.);
    if(effect==1. || effect==6.){
        spin=fittingRotation(effect==6.?sin(uFittingTime*2.14)*args.z:args.z*uFittingTime);
        objectNormal.xy=spin*objectNormal.xy;
    }else if(effect==2.){
        spin=fittingRotation(args.z*uFittingTime);
        objectNormal.xz=spin*objectNormal.xz;
    }
`;
const vertex = `
    #include <begin_vertex>
    vFittingGlow=0.;
    if(effect==1. || effect==6.){
        transformed.xy=args.xy+spin*(transformed.xy-args.xy);
    }else if(effect==2.){
        transformed.xz=args.xy+spin*(transformed.xz-args.xy);
    }else if(effect==3.){
        // All vertices of one foam brick share one phase, including the wrap.
        float progress=mod((uFittingTime+args.x)*args.z,args.y);
        transformed.y-=progress;
        vFittingGlow=.18;
    }else if(effect==4.){
        float wave=.5+.5*sin(args.x+uFittingTime*args.y);
        vFittingGlow=args.z*(.23+wave*wave)*(.56+uFittingDusk);
    }else if(effect==5.){
        float bend=clamp((transformed.x-args.x)/args.y,0.,1.);
        float phase=3.7*uFittingTime+args.z-5.2*bend;
        transformed.z+=args.y*bend*(.117*sin(phase)+.027*sin(2.6*phase));
        transformed.y+=args.y*bend*.038*cos(phase);
    }else if(effect==7.){
        float wave=.5+.5*sin(args.x+uFittingTime*args.y);
        vFittingGlow=args.z*pow(wave,8.);
    }
`;

export function animateFittings(shader: T.WebGLProgramParametersWithUniforms, time: { value: number }, dusk: { value: number }) {
    shader.uniforms.uFittingTime = time;
    shader.uniforms.uFittingDusk = dusk;
    shader.vertexShader =
        prefix + shader.vertexShader.replace('#include <beginnormal_vertex>', normal).replace('#include <begin_vertex>', vertex);
    shader.fragmentShader =
        'varying float vFittingGlow;\n' +
        shader.fragmentShader.replace(
            '#include <emissivemap_fragment>',
            `
            #include <emissivemap_fragment>
            totalEmissiveRadiance+=vFittingGlow*diffuseColor.rgb;
        `
        );
}
