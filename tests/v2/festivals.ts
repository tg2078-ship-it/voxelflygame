import assert from 'node:assert/strict';
import { mock } from 'node:test';
import {
    FLIGHT_SEASONS,
    festivalAt,
    festivalFor,
    flightFestival,
    ownsFinish,
    settleFestival,
    validAlbumData,
} from '../../app/airrun/festivals';
import { festivalActor, flyby } from '../../app/airrun/festival-flyby';
import { Blocks } from '../../app/airrun/voxel-batch';
import { freshSave, SKINS } from '../../app/airrun/data';
import { applyRun, ensureQuests } from '../../app/airrun/progression';
import { useAirrun, parseSave, validateResult } from '../../app/airrun/state';
import { createSim, controls } from './fixtures';

const calendar = (mmdd: number) => Date.UTC(2028, Math.floor(mmdd / 100) - 1, mmdd % 100, 12);
const scratch = ensureQuests(freshSave());
const b = new Blocks(208);
const signatures = new Set<string>();
const store = useAirrun;
mock.timers.enable({ apis: ['Date'], now: calendar(107) });
try {
    for (const event of FLIGHT_SEASONS) {
        mock.timers.setTime(calendar(event.opens));
        assert.equal(festivalAt(new Date()), event);
        assert.equal(festivalAt(new Date(calendar(event.closes))), event);
        assert.notEqual(festivalAt(new Date(calendar(event.opens) - 86400000)), event);
        assert.notEqual(festivalAt(new Date(calendar(event.closes) + 86400000)), event);
        const sim = createSim({ id: 'season-' + event.id, mode: 'endless' });
        assert.equal(sim.festival, event);
        for (let i = 0; i < 90; i++) sim.step(1 / 60, controls());
        const r = sim.result();
        assert.equal(flightFestival(r), event);
        assert(validateResult(r));
        assert(!validateResult({ ...r, festivalDay: '2028-02-31' }));
        assert(!validateResult({ ...r, festivalDay: '2028-08-30' }));
        assert(!flightFestival({ ...r, mode: 'daily' }));
        assert(!flightFestival({ ...r, mailRoute: 'coast' }));
        assert(!flightFestival({ ...r, practice: true }));
        assert(!ownsFinish(scratch, 'skyhawk', event.id));
        assert.equal(SKINS.filter((x) => x.id === event.id).length, 1);
        // Exercise the actual settlement and livery controls with an isolated save.
        const pilot = structuredClone(scratch);
        store.setState({ phase: 'hangar', save: pilot, celebration: null });
        store.getState().applySkin(event.id);
        assert.notEqual(store.getState().save.skinSelected.skyhawk, event.id, 'no shop bypass');
        if (event.task === 'precision') r.debrief!.perfectPasses = 1;
        else r.metrics[event.task] = 1;
        const progress = structuredClone(scratch);
        settleFestival(progress, r);
        assert.equal(progress.festivalAlbum?.[event.id], 1);
        pilot.festivalAlbum = { [event.id]: event.goal - 1 };
        store.setState({ phase: 'flying', save: pilot });
        store.getState().settle(r);
        const prize = store.getState();
        assert.equal(prize.celebration?.festivalId, event.id);
        assert.equal(prize.save.festivalAlbum?.[event.id], event.goal);
        assert.equal(applyRun(prize.save, r), prize.save);
        mock.timers.setTime(calendar(event.opens) + 366 * 86400000 + 90 * 86400000);
        assert(ownsFinish(prize.save, 'skyhawk', event.id));
        store.setState({ phase: 'hangar' });
        store.getState().applySkin(event.id);
        const equipped = store.getState().save;
        assert.equal(equipped.skinSelected.skyhawk, event.id);
        assert.equal(equipped.coins, prize.save.coins);
        // Round-trip just the persistent album without the synthetic metrics.
        const saved = { ...structuredClone(scratch), festivalAlbum: equipped.festivalAlbum, skinSelected: equipped.skinSelected };
        assert(parseSave(JSON.parse(JSON.stringify(saved))));
        assert(!parseSave({ ...saved, festivalAlbum: { [event.id]: event.goal - 1 } }));
        assert(!parseSave({ ...saved, festivalAlbum: { [event.id]: event.goal + 1 } }));

        b.mesh.count = 0;
        festivalActor(b, event.id, 75, 60, -220, 0);
        const pose = b.mesh.instanceMatrix.array.slice();
        signatures.add(pose.join(' '));
        b.mesh.count = 0;
        festivalActor(b, event.id, 75, 60, -220, 1.473);
        assert(b.mesh.instanceMatrix.array.some((n, i) => n !== pose[i]));
        for (let i = 0; i < 1800; i += 8) {
            b.mesh.count = 0;
            flyby(b, event, i, 42, i / 92);
            assert(b.mesh.count < 150);
            for (let n = 0; n < b.mesh.count; n++) {
                const v = b.mesh.instanceMatrix.array;
                const radius = (Math.abs(v[16 * n]) + Math.abs(v[16 * n + 4]) + Math.abs(v[16 * n + 8])) * 0.5;
                assert(Math.abs(v[16 * n + 12]) - radius > 35, 'seasonal decorations encroached on course');
            }
        }
    }
    assert.equal(signatures.size, 6);
    for (const value of [null, [], { foo: 0 }, { polar: -1 }, { polar: 1.5 }, { surf: Infinity }]) assert(!validAlbumData(value));
    assert(!festivalFor('default'));
    mock.timers.setTime(calendar(106));
    const eve = createSim({ mode: 'endless' });
    mock.timers.tick(86400000);
    assert.equal(flightFestival(eve.result())?.id, 'polar', 'do not swap rewards at midnight');
    assert.equal(createSim({ mode: 'endless' }).festival?.id, 'dawn');
    assert.equal(createSim({ mode: 'daily' }).festival, undefined);
    assert.equal(createSim({ mode: 'sortie' }).festival, undefined);
    assert.equal(createSim({ coach: true }).festival, undefined);
    assert.equal(createSim({ dispatch: 'winter', mailRoute: 'ice' }).festival, undefined);
} finally {
    mock.timers.reset();
    b.dispose();
}
console.log('Six seasonal flybys, UTC boundaries, livery persistence, duplicate settlement, normal/seasonal flight isolation OK');
