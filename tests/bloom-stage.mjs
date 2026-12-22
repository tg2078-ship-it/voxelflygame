import * as T from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { BloomPrefilter, GradeShader } from '../app/airrun/shaders';

const renderer = new T.WebGLRenderer();
renderer.toneMapping = T.ACESFilmicToneMapping;
const gl = renderer.getContext();
const width = 512, height = 192;
renderer.setSize(width, height);
const composer = new EffectComposer(renderer);
const source = new ShaderPass({
    uniforms: { bits: { value: 0 } },
    vertexShader: GradeShader.vertexShader,
    fragmentShader: `
        uniform highp uint bits;
        void main() {
            vec3 c = gl_FragCoord.x < 32. ? vec3(6.) : vec3(.3,.5,.8);
            if (distance(gl_FragCoord.xy, vec2(199.,96.)) < 2.) c = vec3(uintBitsToFloat(bits));
            gl_FragColor = vec4(c,1.);
        }`
});
const bloom = new UnrealBloomPass(new T.Vector2(width, height), .06, .3, 2.4);
bloom.materialHighPassFilter.fragmentShader = BloomPrefilter;
const grade = new ShaderPass(GradeShader);
grade.uniforms.uBoost.value = 1;
const output = new OutputPass();
for (const pass of [source, bloom, grade, output]) composer.addPass(pass);
const pixels = new Uint8Array(width * height * 4);
window.bloomResults = [];
for (const balanced of [false, true]) {
    bloom.enabled = output.enabled = !balanced;
    grade.material.defines = balanced ? { AIRRUN_COMPOSITE: 1 } : {};
    grade.material.needsUpdate = true;
    for (const bits of [0x7fc00000, 0x7f800000, 0xff800000]) {
        source.uniforms.bits.value = bits;
        composer.render();
        gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
        let min = 255, max = 0;
        for (let i = 0; i < pixels.length; i += 4) {
            min = Math.min(min, pixels[i], pixels[i+1], pixels[i+2]);
            max = Math.max(max, pixels[i]);
        }
        window.bloomResults.push({ balanced, bits: bits.toString(16), min, max, glError: gl.getError() });
    }
}
for (const pass of composer.passes) pass.dispose();
composer.dispose();
renderer.dispose();
