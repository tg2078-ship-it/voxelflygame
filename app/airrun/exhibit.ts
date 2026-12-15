import * as T from 'three';
import type { AssetMeta } from './types';
import { updateModelPose } from './model-pose';

/** Frames the actual vertices, including articulated meshes, not a sphere around the longest axis. */
export function measureExhibit(root: T.Object3D) {
    updateModelPose(root);
    const bounds = new T.Box3(), point = new T.Vector3(), points: number[] = [];
    root.traverseVisible(node => {
        if (!(node instanceof T.Mesh)) return;
        const n = node.geometry.getAttribute('position').count;
        const stride = Math.max(1, Math.ceil(n / 14000));
        for (let i = 0; i < n; i++) {
            node.getVertexPosition(i, point).applyMatrix4(node.matrixWorld);
            bounds.expandByPoint(point);
            if (i % stride === 0) points.push(point.x, point.y, point.z);
        }
    });
    if (bounds.isEmpty() || !Number.isFinite(bounds.min.y)) throw new Error('Empty exhibit geometry');
    return { bounds, points: new Float32Array(points) };
}

export const exhibitAngles = {
    perspective: [.93, .53, -1.18], front: [0, .04, -1], profile: [1, .04, 0], overhead: [.00001, 1, -.0001],
} as const;
export type ExhibitAngle = keyof typeof exhibitAngles;

export function frameExhibit(measure: ReturnType<typeof measureExhibit>, camera: T.PerspectiveCamera, angle: ExhibitAngle, margin = .83) {
    const { bounds, points } = measure;
    const center = bounds.getCenter(new T.Vector3());
    const eye = new T.Vector3(...exhibitAngles[angle]).normalize();
    const right = new T.Vector3().crossVectors(camera.up, eye).normalize();
    const up = new T.Vector3().crossVectors(eye, right);
    const height = margin * Math.tan(T.MathUtils.degToRad(camera.fov * .5));
    const width = Math.max(.001, camera.aspect * height);
    // Solve the four frustum planes in camera space. Offset the aim point as
    // well as distance, so the tall mast of a ship doesn't shrink its hull.
    let left = -Infinity, rightEdge = -Infinity, top = -Infinity, bottom = -Infinity;
    const point = new T.Vector3();
    for (let i = 0; i < points.length; i += 3) {
        point.fromArray(points, i).sub(center);
        const z = point.dot(eye), x = point.dot(right) / width, y = point.dot(up) / height;
        left = Math.max(left, z - x); rightEdge = Math.max(rightEdge, z + x);
        bottom = Math.max(bottom, z - y); top = Math.max(top, z + y);
    }
    const dist = Math.max((left + rightEdge) / 2, (top + bottom) / 2, camera.near * 4);
    center.addScaledVector(right, (rightEdge - left) * width / 2).addScaledVector(up, (top - bottom) * height / 2);
    camera.position.copy(center).addScaledVector(eye, dist);
    camera.lookAt(center); camera.updateMatrixWorld();
    return center;
}

export function nativeExhibit(meta: AssetMeta): AssetMeta {
    if (!meta.exhibit) return meta;
    const { file, bounds } = meta.exhibit;
    return {
        ...meta, sourceLods: undefined, bounds, exhibit: undefined,
        exports: { ...meta.exports, lod0: file }, lodBounds: { ...meta.lodBounds, lod0: bounds },
    };
}
