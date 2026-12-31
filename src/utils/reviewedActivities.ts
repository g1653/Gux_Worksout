import type { Activity } from './utils';

// Explicitly reviewed pairs only. Never discard a segment if its replacement
// isn't available in the current export. Nothing writes back to either source.
const replacements = new Map<number, number[]>([
  [-461396437, [-461282713, -461346464]],
  [20686729383, [20686729384, -556707344, -556707345, -556707346]],
  [20222187732, [20222187773, 20222187724]],
  [-492444762, [20222185688]],
  [17009283398, [20222183706, 20222183703]],
  [-557141124, [17213168267]],
  [-660659022, [20930001917]],
  [21460286190, [21480417385]],
]);

export function reviewedActivities(raw: Activity[]) {
  const ids = new Set(raw.map((a) => a.run_id));
  const omit = new Set<number>();
  for (const [keep, others] of replacements)
    if (ids.has(keep)) others.forEach((id) => omit.add(id));
  return raw
    .filter((a) => !omit.has(a.run_id))
    .map((a) => {
      if (a.run_id === 20686729383) return { ...a, type: 'Hike' };
      // Garmin detail -674410939 reports 2633 active seconds for this stale
      // elapsed-time export. Allow future provider corrections to take priority.
      if (a.run_id === 21480416579 && a.moving_time === '3:29:33')
        return {
          ...a,
          moving_time: '0:43:53',
          average_speed: a.distance / 2633,
        };
      return a;
    });
}
