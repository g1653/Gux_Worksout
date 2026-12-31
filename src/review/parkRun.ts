import { decode } from '@mapbox/polyline';
import type { Activity as A } from '@/utils/utils';
export const points = (a: A) =>
  a.summary_polyline ? decode(a.summary_polyline) : [];
// A generic watch title is common. Only match a year-end run near the park
// or a record explicitly naming it. No synthetic entry for the plan.
export function parkRun(list: A[]) {
  return list
    .filter(
      (a) =>
        a.type === 'Run' &&
        a.start_date_local.startsWith('2026-12-31') &&
        a.distance > 0 &&
        (/奥森|奥林匹克森林公园|olympic forest/i.test(a.name) ||
          points(a).some(
            ([lat, lon]) =>
              lat > 40.005 && lat < 40.037 && lon > 116.37 && lon < 116.411
          ))
    )
    .sort((a, b) => b.distance - a.distance)[0] as A | undefined;
}
