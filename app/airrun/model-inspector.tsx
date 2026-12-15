'use client';
import { useEffect, useRef, useState } from 'react';
import { Pause, Play, Rotate3d } from 'lucide-react';
import * as T from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ModelLibrary, parkAircraft, type ModelInstance } from './assets';
import { frameExhibit, measureExhibit, nativeExhibit, type ExhibitAngle } from './exhibit';
import { hasPlayback, sceneryEffect } from './scenery-playback';
import { updateModelPose } from './model-pose';
import type { AssetMeta } from './types';

const views: [ExhibitAngle, string, string][] = [
    ['perspective', '기본', '3/4'],
    ['front', '정면', 'Front'],
    ['profile', '측면', 'Side'],
    ['overhead', '위', 'Top'],
];

export function ModelInspector({
    meta,
    library,
    ko,
    onActive,
}: {
    meta: AssetMeta;
    library: ModelLibrary;
    ko: boolean;
    onActive?: (active: boolean) => void;
}) {
    const effect = sceneryEffect(meta.id, ko);
    const landmark = !!effect;
    const animated = hasPlayback(meta);
    const canvas = useRef<HTMLCanvasElement>(null);
    const clock = useRef({ playing: true, time: 0, clip: '', spin: false, dirty: true });
    const changeView = useRef<(angle: ExhibitAngle) => void>(() => {});
    const [status, setStatus] = useState('loading'),
        [playing, setPlaying] = useState(true);
    const [time, setTime] = useState(0),
        [clip, setClip] = useState(''),
        [spin, setSpin] = useState(false);
    const [angle, setAngle] = useState<ExhibitAngle | null>('perspective');
    useEffect(() => {
        onActive?.(true);
        let alive = true,
            raf = 0,
            instance: ModelInstance | null = null,
            measure: ReturnType<typeof measureExhibit> | null = null;
        let renderer: T.WebGLRenderer,
            preset: ExhibitAngle | null = 'perspective';
        try {
            renderer = new T.WebGLRenderer({ canvas: canvas.current!, antialias: true, powerPreference: 'high-performance' });
        } catch {
            queueMicrotask(() => {
                if (alive) setStatus('error');
            });
            return () => {
                alive = false;
                onActive?.(false);
            };
        }
        const playback = clock.current;
        // Animated scenery uses a GPU clock. The inspector owns a private
        // clock so pausing or seeking never jumps the clock in the hangar.
        const gallery = meta.exhibit || landmark ? new ModelLibrary() : library;
        if (gallery !== library) gallery.byId.set(meta.id, meta.exhibit ? nativeExhibit(meta) : meta);
        renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
        renderer.outputColorSpace = T.SRGBColorSpace;
        renderer.toneMapping = T.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.04;
        renderer.shadowMap.enabled = true;
        renderer.shadowMap.type = T.PCFShadowMap;
        const scene = new T.Scene();
        scene.background = new T.Color('#1a2d3b');
        const pmrem = new T.PMREMGenerator(renderer),
            room = new RoomEnvironment(),
            environment = pmrem.fromScene(room, 0.04);
        scene.environment = environment.texture;
        room.dispose();
        pmrem.dispose();
        const camera = new T.PerspectiveCamera(32, 1, 0.01, 5000),
            controls = new OrbitControls(camera, renderer.domElement);
        controls.enableDamping = true;
        controls.dampingFactor = 0.095;
        controls.autoRotateSpeed = 0.85;
        controls.addEventListener('start', () => {
            preset = null;
            setAngle(null);
            playback.spin = false;
            setSpin(false);
        });
        controls.addEventListener('change', () => {
            playback.dirty = true;
        });
        const sun = new T.DirectionalLight('#fff2de', 2.35);
        sun.castShadow = true;
        sun.shadow.mapSize.set(1536, 1536);
        const fill = new T.HemisphereLight('#d2e8ff', '#86715b', 1.2);
        const rim = new T.DirectionalLight('#a6d7ff', 1.65);
        scene.add(sun, sun.target, fill, rim);
        const floor = new T.Mesh(new T.PlaneGeometry(1, 1), new T.MeshStandardMaterial({ color: '#253846', roughness: 0.94 }));
        floor.rotation.x = -Math.PI / 2;
        floor.receiveShadow = true;
        scene.add(floor);
        const fit = () => {
            if (!measure || !preset) return;
            controls.enableDamping = false;
            controls.autoRotate = false;
            controls.update();
            const target = frameExhibit(measure, camera, preset);
            controls.target.copy(target);
            controls.enableDamping = true;
            controls.update();
            playback.dirty = true;
        };
        changeView.current = (view) => {
            playback.spin = false;
            setSpin(false);
            preset = view;
            setAngle(view);
            fit();
        };
        const layout = () => {
            const box = renderer.domElement.getBoundingClientRect();
            const w = Math.max(1, box.width),
                h = Math.max(1, box.height);
            renderer.setSize(w, h, false);
            camera.aspect = w / h;
            camera.updateProjectionMatrix();
            playback.dirty = true;
            fit();
        };
        const resize = new ResizeObserver(layout);
        layout();
        resize.observe(renderer.domElement);
        const install = (next: ModelInstance) => {
            if (!alive) {
                next.dispose();
                return;
            }
            let measured;
            try {
                if (next.meta.category === 'aircraft') parkAircraft(next);
                next.mixer.setTime(playback.time);
                measured = measureExhibit(next.root);
            } catch (error) {
                next.dispose();
                throw error;
            }
            instance?.dispose();
            instance = next;
            measure = measured;
            scene.add(next.root);
            const box = measured.bounds,
                center = box.getCenter(new T.Vector3());
            const radius = Math.max(0.1, box.getSize(new T.Vector3()).length() * 0.5);
            controls.minDistance = radius * 0.1;
            controls.maxDistance = radius * 48;
            camera.near = radius * 0.002;
            camera.far = radius * 70;
            camera.updateProjectionMatrix();
            floor.scale.setScalar(radius * 24);
            floor.position.set(center.x, box.min.y - radius * 0.001, center.z);
            scene.fog = new T.Fog('#1a2d3b', radius * 5.8, radius * 13);
            sun.position.copy(center).add(new T.Vector3(-radius * 1.8, radius * 3, -radius));
            sun.target.position.copy(center);
            sun.shadow.normalBias = radius * 0.0022;
            Object.assign(sun.shadow.camera, {
                left: -radius * 1.25,
                right: radius * 1.25,
                top: radius * 1.25,
                bottom: -radius * 1.25,
                near: 0.01,
                far: radius * 8,
            });
            sun.shadow.camera.updateProjectionMatrix();
            rim.position.copy(center).add(new T.Vector3(radius, radius, radius * 2));
            playback.dirty = true;
            fit();
        };
        let last = performance.now(),
            uiAt = last;
        const frame = (now: number) => {
            if (!alive) return;
            const dt = Math.min(0.08, Math.max(0, (now - last) / 1000));
            last = now;
            controls.autoRotate = playback.spin;
            if (playback.spin) preset = null;
            controls.update(dt);
            // A parked, paused exhibit should leave both GPUs idle.
            const animate = instance && animated && playback.playing;
            if (animate) playback.time += dt;
            if (playback.dirty || animate) {
                if (instance && animated) {
                    if (landmark) gallery.environment(0, 0, playback.time);
                    for (const [name, action] of instance.actions) {
                        const wanted = meta.animations.some((c) => c.name === name && c.autoplay) || name === playback.clip;
                        if (wanted && !action.isRunning()) action.play();
                        else if (!wanted && action.isRunning()) action.stop();
                    }
                    instance.mixer.setTime(playback.time);
                    updateModelPose(instance.root);
                    if (animate && now - uiAt > 100) {
                        setTime(playback.time);
                        uiAt = now;
                    }
                }
                floor.visible = camera.position.y >= floor.position.y;
                if (scene.fog instanceof T.Fog) {
                    const dist = controls.getDistance();
                    scene.fog.near = dist + floor.scale.x * 0.06;
                    scene.fog.far = dist + floor.scale.x * 0.4;
                }
                renderer.render(scene, camera);
                playback.dirty = false;
            }
            raf = requestAnimationFrame(frame);
        };
        raf = requestAnimationFrame(frame);
        void (async () => {
            const hasMaster = !!meta.exhibit || (!!meta.exports.lod0 && meta.exports.lod0 !== meta.exports.lod1);
            try {
                try {
                    install(await (landmark ? gallery : library).instance(meta.id, 1));
                } catch (error) {
                    if (!hasMaster) throw error;
                }
                if (!alive) return;
                if (hasMaster) {
                    setStatus('detail');
                    install(await gallery.instance(meta.id, 0));
                }
                if (alive) setStatus(hasMaster || !meta.exports.lod0 ? 'ready' : 'standard');
            } catch {
                if (alive) setStatus(instance ? 'detail-error' : 'error');
            }
        })();
        return () => {
            alive = false;
            cancelAnimationFrame(raf);
            resize.disconnect();
            controls.dispose();
            instance?.dispose();
            if (gallery !== library) gallery.dispose();
            floor.geometry.dispose();
            floor.material.dispose();
            sun.shadow.dispose();
            environment.dispose();
            renderer.dispose();
            if (!renderer.domElement.isConnected) renderer.forceContextLoss();
            scene.clear();
            onActive?.(false);
        };
    }, [meta, library, onActive, animated, landmark]);
    const duration = clip
        ? (meta.animations.find((c) => c.name === clip)?.duration ?? 10)
        : Math.max(10, ...meta.animations.map((c) => c.duration));
    const label =
        status === 'ready'
            ? ko
                ? '정밀 모델'
                : 'FULL DETAIL'
            : status === 'standard'
              ? ko
                  ? '비행 모델'
                  : 'FLIGHT MODEL'
              : status === 'loading'
                ? ko
                    ? '모델 준비 중'
                    : 'LOADING'
                : status === 'detail'
                  ? ko
                      ? '세부 묘사 준비 중'
                      : 'REFINING'
                  : status === 'detail-error'
                    ? ko
                        ? '비행 모델 표시 중 · 정밀 파일을 불러오지 못했습니다'
                        : 'DETAIL UNAVAILABLE · FLIGHT MODEL'
                    : ko
                      ? '모델을 열 수 없습니다. 다시 시도해 주세요.'
                      : 'Unable to open model. Please retry.';
    return (
        <div className="model-inspector">
            <div className="inspector-viewport">
                <canvas ref={canvas} aria-label={meta.title + (ko ? ' 실시간 3D 모델' : ' live 3D model')} />
                <span className="inspector-edition" role="status">
                    {label}
                </span>
                <span className="inspector-help">
                    {ko ? '드래그로 회전 · 두 손가락이나 휠로 확대' : 'DRAG TO ORBIT · PINCH OR SCROLL TO ZOOM'}
                </span>
            </div>
            <div className="inspector-views">
                {views.map(([view, title, en]) => (
                    <button type="button" key={view} aria-pressed={angle === view} onClick={() => changeView.current(view)}>
                        {ko ? title : en}
                    </button>
                ))}
                <button
                    type="button"
                    aria-pressed={spin}
                    onClick={() => {
                        clock.current.spin = !spin;
                        setSpin(!spin);
                        setAngle(null);
                    }}
                >
                    <Rotate3d size={15} />
                    {ko ? '회전' : 'Spin'}
                </button>
            </div>
            {animated && (
                <div className="inspector-playback">
                    <button
                        className="secondary compact"
                        onClick={() => {
                            clock.current.playing = !playing;
                            setPlaying(!playing);
                        }}
                        aria-label={playing ? (ko ? '일시정지' : 'Pause') : ko ? '재생' : 'Play'}
                    >
                        {playing ? <Pause size={15} /> : <Play size={15} />}
                    </button>
                    {effect && !meta.animations.length ? (
                        <span>{effect}</span>
                    ) : (
                        <select
                            aria-label={ko ? '모델 동작' : 'Animation clip'}
                            value={clip}
                            onChange={(e) => {
                                setClip(e.target.value);
                                Object.assign(clock.current, { clip: e.target.value, time: 0, dirty: true });
                                setTime(0);
                            }}
                        >
                            <option value="">{ko ? '자동 동작' : 'Default motions'}</option>
                            {meta.animations.map((c) => (
                                <option value={c.name} key={c.name}>
                                    {c.name.replaceAll('_', ' ')}
                                </option>
                            ))}
                        </select>
                    )}
                    <input
                        type="range"
                        min={0}
                        max={duration}
                        step={0.01}
                        value={time % duration}
                        aria-label={ko ? '동작 시간' : 'Animation time'}
                        onChange={(e) => {
                            const t = Math.min(+e.target.value, Math.max(0, duration - 0.001));
                            Object.assign(clock.current, { time: t, playing: false, dirty: true });
                            setPlaying(false);
                            setTime(t);
                        }}
                    />
                </div>
            )}
        </div>
    );
}
