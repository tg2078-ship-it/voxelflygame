// Browser entry point used only by the offline portrait exporter.
import * as T from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { ModelLibrary, parkAircraft, poseAircraft } from '../app/airrun/assets';
import { measureExhibit, frameExhibit } from '../app/airrun/exhibit';

const lib = new ModelLibrary();
const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(22, 16 / 9, 0.02, 5000);
const r = new T.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
r.outputColorSpace = T.SRGBColorSpace;
r.toneMapping = T.ACESFilmicToneMapping;
r.toneMappingExposure = 1.04;
r.shadowMap.enabled = true;
r.shadowMap.type = T.PCFShadowMap;
const pmrem = new T.PMREMGenerator(r),
    room = new RoomEnvironment();
scene.environment = pmrem.fromScene(room, 0.04).texture;
room.dispose();
pmrem.dispose();
const key = new T.DirectionalLight('#fff1d5', 2.25);
key.castShadow = true;
key.shadow.mapSize.set(1536, 1536);
const rim = new T.DirectionalLight('#a8e2ff', 1.7);
scene.add(key, key.target, rim, new T.HemisphereLight('#d2eaff', '#ae8362', 1.14));
const base = new T.Mesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshStandardMaterial({ color: '#253846', metalness: 0.08, roughness: 0.83 })
);
base.rotation.x = -Math.PI / 2;
base.receiveShadow = true;
scene.add(base);
const tones = {
    coastal: '#244551',
    village: '#43403f',
    city: '#29384b',
    snow_ice: '#374962',
    desert_canyon: '#483632',
    forest_mountain_lake: '#1c393b',
    farm: '#3b4140',
    korean_landmarks: '#303947',
    ads_signage: '#2a363e',
    aircraft: '#253849',
};
const background = new T.Color();
scene.background = background;
scene.fog = new T.Fog(background, 5, 9);
await lib.init(() => {});
window.captureExhibit = async (id, width) => {
    const meta = lib.byId.get(id);
    const model = await lib.instance(id, meta.exports.lod0 ? 0 : 1);
    if (meta.category === 'aircraft') {
        parkAircraft(model);
        poseAircraft(model, 0.11, 0, 0, true);
    } else model.mixer.setTime(0.32);
    scene.add(model.root);
    const measured = measureExhibit(model.root);
    const center = measured.bounds.getCenter(new T.Vector3());
    const span = measured.bounds.getSize(new T.Vector3()).length();
    background.set(tones[meta.category] ?? '#293c45');
    base.material.color.copy(background);
    background.multiplyScalar(0.52);
    scene.fog.color.copy(background);
    camera.near = span * 0.001;
    camera.far = span * 60;
    camera.updateProjectionMatrix();
    frameExhibit(measured, camera, 'perspective', 0.812);
    const dist = camera.position.distanceTo(center);
    scene.fog.near = dist + span * 0.65;
    scene.fog.far = dist + span * 2.4;
    base.scale.setScalar(span * 11);
    base.position.set(center.x, measured.bounds.min.y - span * 0.00085, center.z);
    key.position.copy(center).addScaledVector(new T.Vector3(-0.6, 1.5, -0.65), span);
    key.target.position.copy(center);
    rim.position.copy(center).addScaledVector(new T.Vector3(0.65, 0.8, 1.1), span);
    const e = span * 0.59;
    Object.assign(key.shadow.camera, { left: -e, right: e, top: e, bottom: -e, near: span * 0.01, far: span * 4 });
    key.shadow.camera.updateProjectionMatrix();
    key.shadow.normalBias = span * 0.0011;
    r.setSize(width, (width * 9) / 16);
    r.render(scene, camera);
    const image = r.domElement.toDataURL('image/webp', 0.86);
    if (!image.startsWith('data:image/webp;base64,') || r.getContext().isContextLost()) throw Error('No portrait for ' + id);
    model.dispose();
    lib.trim(3);
    return image.split(',')[1];
};
window.registry = [...lib.byId.values()].map(({ id, category }) => ({ id, category }));
