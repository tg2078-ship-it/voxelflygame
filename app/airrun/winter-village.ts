import { Blocks } from './voxel-batch';
import { hash } from './data';
import { renderedTerrainHeight, WATER_LEVEL } from './world-ground';
import { STREETS, winterBuildings, winterMotion, type Lot } from './winter-square';
import type { FlightSimulation } from './simulation';

const interval = 88,
    sides = [-1, 1];
type Site = Omit<Lot, 'lod'>;

/** A new stretch is baked only when the flight enters its next street block.
 * Local Z is shared by both batches, keeping snowmen and cog pivots planted. */
export class WinterVillage {
    readonly batch = new Blocks(1200).shaded();
    readonly residents = new Blocks(320).shaded();
    private cell = -1;
    private owner?: FlightSimulation;
    private detail?: boolean;
    private workshop = -1;
    private sites: Site[] = [];
    private lots: Lot[] = [];
    private layout(s: FlightSimulation, cell: number) {
        if (this.owner !== s) {
            this.owner = s;
            this.sites = [];
            this.workshop = -1;
        }
        this.cell = cell;
        const seed = s.config.seed;
        const previous = this.sites;
        this.sites = [];
        for (let i = Math.max(1, cell); i <= cell + 6; i++) {
            for (const side of sides) {
                const index = i * 2 + (side > 0 ? 1 : 0);
                const retained = previous.find((site) => site.index === index);
                if (retained) {
                    this.sites.push(retained);
                    continue;
                }
                const salt = seed * 31 + index * 89;
                const z = i * interval + 6 + hash(salt + 18) * 41;
                const shift = hash(salt + 7) * 6;
                for (const offset of [49, 68, 86]) {
                    const x = side * (offset + shift);
                    if (
                        s.encounters.some((e) =>
                            e.placements.some((p) => {
                                if (Math.abs(p.z - z) > 100) return false;
                                const size = s.config.catalog.get(p.model)?.bounds.size;
                                return !!size && Math.hypot(p.x - x, p.z - z) < 17 + Math.hypot(size[0] * p.sx, size[2] * p.sz) * 0.5;
                            })
                        )
                    )
                        continue;
                    // The plinth reaches the lowest bank and the snow cap
                    // clears the highest point across the whole footprint.
                    let low = Infinity,
                        high = -Infinity;
                    for (let dx = -12; dx <= 12; dx += 6)
                        for (let dz = -12; dz <= 12; dz += 6) {
                            const h = Math.max(WATER_LEVEL, renderedTerrainHeight(x + dx, z + dz, 'ice', seed));
                            low = Math.min(low, h);
                            high = Math.max(high, h);
                        }
                    const kind = STREETS[(i * 5 + (side > 0 ? 3 : 0) + Math.floor(hash(seed + Math.floor(i / 6)) * 6)) % 6];
                    this.sites.push({ x, y: high + 0.88, foot: low - 0.56, z, side, index, kind });
                    break;
                }
            }
        }
    }
    draw(s: FlightSimulation, t: number, detail: boolean) {
        const cell = Math.floor(s.z / interval);
        const shifted = this.cell !== cell || this.owner !== s;
        if (shifted) this.layout(s, cell);
        let rebuild = shifted || detail !== this.detail;
        const gate = s.dispatch?.stage === 2 ? s.post.ahead(s.encounters, s.z) : undefined;
        if (gate) {
            const closest = this.sites.reduce<Site | undefined>(
                (best, l) => (!best || Math.abs(l.z - gate.z) < Math.abs(best.z - gate.z) ? l : best),
                undefined
            );
            if (closest && closest.index !== this.workshop) {
                this.workshop = closest.index;
                rebuild = true;
            }
        }
        const origin = cell * interval;
        const b = this.batch,
            actors = this.residents;
        if (rebuild) {
            this.detail = detail;
            b.mesh.count = 0;
            this.lots = [];
            for (const site of this.sites) {
                const ahead = site.z - origin;
                if (ahead > (detail ? 554 : 412)) continue;
                const kind = site.index === this.workshop ? 'workshop' : site.kind;
                const lod = ahead < (detail ? 183 : 116) ? 0 : ahead < (detail ? 367 : 255) ? 1 : 2;
                const lot: Lot = { ...site, z: -ahead, kind, lod };
                this.lots.push(lot);
                winterBuildings(b, lot);
            }
            b.commit();
        }
        b.mesh.visible = b.mesh.count > 0;
        b.mesh.position.z = actors.mesh.position.z = s.z - origin;
        actors.mesh.count = 0;
        for (const lot of this.lots) winterMotion(actors, lot, t);
        actors.commit();
    }
}
