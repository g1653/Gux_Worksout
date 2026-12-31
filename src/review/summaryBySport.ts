import type { Activity } from '@/utils/utils';
import { summarize } from '@/components/Dashboard/utils/summary';

// Classify explicit ball-sport titles in the year review breakdown.
// Each record belongs to one group, including zero-distance training.
const order = [
  'Run',
  'Trail Run',
  'Hike',
  'Ride',
  'VirtualRide',
  'Swim',
  'Soccer',
  'TableTennis',
  'Workout',
];

export function summaryBySport(activities: Activity[]) {
  const grouped = new Map<string, Activity[]>();
  for (const a of activities) {
    let type = a.type;
    if (type === 'Workout') {
      if (a.name.includes('乒乓球')) type = 'TableTennis';
      else if (a.name.includes('足球')) type = 'Soccer';
    }
    const group = grouped.get(type) ?? [];
    group.push(a);
    grouped.set(type, group);
  }
  const keys = [
    ...order,
    ...[...grouped.keys()].filter((k) => !order.includes(k)),
  ];
  return keys.flatMap((type) => {
    const rows = grouped.get(type);
    return rows ? [{ type, ...summarize(rows) }] : [];
  });
}
