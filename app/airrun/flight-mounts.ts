import fleet from './fleet-manifest.json';
import type { AssetMeta } from './types';

// Generated in the native rest space alongside the equipment meshes. Models
// without authored tip lights can use a station sampled from the wing surface.
export function measuredStations(id: string) {
    const model = fleet[id as keyof typeof fleet];
    return {
        tip: model && 'wingtip' in model ? model.wingtip : undefined,
        nozzles: model && 'nozzles' in model ? model.nozzles : undefined,
    };
}

export function flightMounts(meta: AssetMeta) {
    const { tip, nozzles } = measuredStations(meta.id);
    const center = (meta.bounds.min[1] + meta.bounds.max[1]) * .5;
    let outer = tip;
    for (const [id, point] of Object.entries(meta.sockets)) {
        if (id.startsWith('nav_') && point[0] > (outer?.[0] ?? 0)) outer = point;
    }
    // The airborne model is translated down by its bounding-box centre.
    const wing = outer && { x: outer[0], y: outer[1] - center, z: outer[2] };
    const jets = nozzles?.map(([x,y,z,r]) => ({ x, y: y - center, z, r }));
    return { wing, jets };
}
