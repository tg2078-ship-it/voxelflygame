import { THEMES, ITINERARY } from './data';
import type { ThemeId } from './types';

export const JOURNEY_MARKS = [0, 38, 85, 130] as const;
export function journeyThemes(seed: number): ThemeId[] {
    void seed;
    return ITINERARY.slice(0, JOURNEY_MARKS.length).map(t => t.id);
}
export function journeyTheme(seed: number, cruiseSeconds: number) {
    const index = Math.max(0, JOURNEY_MARKS.findLastIndex(mark => cruiseSeconds >= mark));
    return { theme: THEMES.find(t => t.id === journeyThemes(seed)[index])!, variant: 0 };
}
export interface JourneyHUD { themes: ThemeId[]; index: number; progress: number; arrival: boolean }
