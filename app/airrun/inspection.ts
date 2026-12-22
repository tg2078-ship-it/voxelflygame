import * as T from 'three';
import { updateModelPose } from './model-pose';
/** Sample actual visible silhouette; a rotated AABB adds empty corners and undersizes aircraft. */
export function inspectionPoints(root: T.Object3D, maxPoints = 4096): T.Vector3[] {
    updateModelPose(root);
    const inverse = root.matrixWorld.clone().invert(), meshes: T.Mesh[] = [];
    root.traverse(n => { if (n instanceof T.Mesh && n.visible && n.geometry.getAttribute('position'))
        meshes.push(n); });
    const total = meshes.reduce((sum, n) => sum + n.geometry.getAttribute('position').count, 0);
    const stride = Math.max(1, Math.ceil(total / maxPoints));
    const points: T.Vector3[] = [];
    for (const mesh of meshes) {
        const position = mesh.geometry.getAttribute('position'), matrix = inverse.clone().multiply(mesh.matrixWorld);
        for (let i = 0; i < position.count; i += stride)
            points.push(mesh.getVertexPosition(i, new T.Vector3()).applyMatrix4(matrix));
    }
    return points;
}
export function inspectionRadius(points: T.Vector3[], center: T.Vector3, direction: T.Vector3, aspect: number, heightFraction: number, widthFraction: number, fov = 48) {
    const forward = direction.clone().normalize(), right = new T.Vector3().crossVectors(new T.Vector3(0, 1, 0), forward).normalize();
    const up = new T.Vector3().crossVectors(forward, right).normalize();
    const tan = Math.tan(T.MathUtils.degToRad(fov / 2)), vertical = Math.max(.05, heightFraction) * tan, horizontal = Math.max(.05, widthFraction) * tan * Math.max(.1, aspect);
    let radius = 3;
    for (const point of points) {
        const x = point.x - center.x, y = point.y - center.y, z = point.z - center.z;
        const depth = x * forward.x + y * forward.y + z * forward.z;
        radius = Math.max(radius, depth + Math.abs(x * right.x + y * right.y + z * right.z) / horizontal, depth + Math.abs(x * up.x + y * up.y + z * up.z) / vertical, depth + .7);
    }
    return radius * 1.045;
}
/** Fit the silhouette while respecting the hangar ceiling and finite bay size. */
export function inspectionFit(points: T.Vector3[], localCenter: T.Vector3, desiredDirection: T.Vector3, aspect: number, heightFraction: number, widthFraction: number, baseY: number, zoom = 1) {
    const direction = desiredDirection.clone().normalize(), desiredPitch = Math.asin(direction.y), yaw = Math.atan2(direction.x, -direction.z);
    const worldCenter = localCenter.clone();
    worldCenter.y += baseY;
    let fov = 48, radius = 8;
    for (let iteration = 0; iteration < 40; iteration++) {
        radius = inspectionRadius(points, localCenter, direction, aspect, heightFraction, widthFraction, fov);
        if (radius > 31.5 && fov < 104) {
            // Solve the angle needed at the far wall directly. Stepping the
            // FOV by two degrees made wide wings pop during a smooth orbit.
            const right = new T.Vector3().crossVectors(new T.Vector3(0,1,0), direction).normalize();
            const up = new T.Vector3().crossVectors(direction, right);
            const width = Math.max(.05, widthFraction) * Math.max(.1, aspect);
            const height = Math.max(.05, heightFraction);
            const delta = new T.Vector3();
            let tangent = 0;
            for (const point of points) {
                delta.subVectors(point, localCenter);
                const depth = Math.max(.01, 31.5 / 1.045 - delta.dot(direction));
                tangent = Math.max(tangent, Math.abs(delta.dot(right))/(width*depth), Math.abs(delta.dot(up))/(height*depth));
            }
            fov = Math.min(104, Math.max(fov, T.MathUtils.radToDeg(2*Math.atan(tangent))) + .001);
            radius = inspectionRadius(points, localCenter, direction, aspect, heightFraction, widthFraction, fov);
        }
        radius = T.MathUtils.clamp(radius * zoom, 8, 31.5);
        const maxPitch = Math.asin(T.MathUtils.clamp((18.4 - worldCenter.y) / radius, .08, .99));
        const pitch = Math.min(desiredPitch, maxPitch);
        const nextDirection = new T.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), -Math.cos(yaw) * Math.cos(pitch));
        if (nextDirection.distanceToSquared(direction) < 1e-8)
            break;
        direction.copy(nextDirection);
    }
    // Resolve once more after the ceiling constrained the final angle.
    radius = T.MathUtils.clamp(inspectionRadius(points, localCenter, direction, aspect, heightFraction, widthFraction, fov) * zoom, 8, 31.5);
    const target = worldCenter.clone().addScaledVector(direction, radius);
    target.y = Math.min(18.4, target.y);
    return { center: worldCenter, target, radius, fov };
}

export type InspectionView = 'front' | 'side' | 'rear' | 'top' | 'reset';

/** Orbit in polar coordinates. A world-space lerp between opposite presets
 * passes straight through the airframe. Refit the silhouette along the arc. */
export class InspectionOrbit {
    yaw = .72;
    pitch = .25;
    zoom = 1;
    yawVelocity = 0;
    pitchVelocity = 0;
    private arc?: { from: number; turn: number; elevation: number; to: number; elapsed: number; duration: number };
    private requestedZoom = 1;
    private reveal = 0;

    grab() {
        this.arc = undefined;
        this.yawVelocity = this.pitchVelocity = 0;
        this.requestedZoom = this.zoom;
        this.reveal = 0;
    }
    select(view: InspectionView) {
        this.grab();
        const target = view === 'side' ? Math.PI / 2 : view === 'rear' ? Math.PI : view === 'front' ? 0 : .72;
        const delta = target - this.yaw;
        const turn = Math.atan2(Math.sin(delta), Math.cos(delta));
        this.arc = { from: this.yaw, turn, elevation: this.pitch, to: view === 'top' ? .6 : .25,
            elapsed: 0, duration: .36 + .39 * Math.abs(turn) / Math.PI };
        this.requestedZoom = 1;
    }
    approach(amount: number, scale = 1) {
        this.requestedZoom = T.MathUtils.clamp(this.requestedZoom * scale + amount, .78, 1.22);
    }
    pinch(scale: number) {
        this.approach(0, scale);
        this.zoom = this.requestedZoom;
    }
    enter() { this.reveal = .52; }
    advance(dt: number, dragging: boolean, reduced: boolean) {
        const arc = this.arc;
        if (arc) {
            arc.elapsed += dt;
            const progress = reduced ? 1 : T.MathUtils.smootherstep(arc.elapsed, 0, arc.duration);
            this.yaw = arc.from + arc.turn * progress;
            this.pitch = T.MathUtils.lerp(arc.elevation, arc.to, progress);
            if (progress === 1) this.arc = undefined;
        } else if (!dragging && !reduced) {
            const fade = Math.exp(-9*dt);
            this.yaw += this.yawVelocity * (1-fade)/9;
            this.pitch = T.MathUtils.clamp(this.pitch + this.pitchVelocity * (1-fade)/9, .1, .6);
            this.yawVelocity *= fade;
            this.pitchVelocity *= fade;
        }
        if (reduced) this.yawVelocity = this.pitchVelocity = 0;
        this.reveal = reduced ? 0 : Math.max(0, this.reveal - dt);
        this.zoom = reduced || Math.abs(this.zoom - this.requestedZoom) < .0001
            ? this.requestedZoom : T.MathUtils.damp(this.zoom, this.requestedZoom, 14, dt);
        return this.zoom * (1 + .10*T.MathUtils.smootherstep(this.reveal, 0, .52));
    }
}
