import type { Activity } from '@/utils/utils';
import { personalBests } from '@/components/Dashboard/utils/personalBests';
import { summarize } from '@/components/Dashboard/utils/summary';

// Both inputs are the same reviewed, transport-free lists used in the recap.
export function compareYears(last: Activity[], year: Activity[]) {
  const previous = personalBests(last.filter((a) => a.type === 'Run'));
  const current = personalBests(year.filter((a) => a.type === 'Run'));
  const efforts = ['1K', '5K', '10K'].flatMap((key) => {
    const before = previous.find((r) => r.key === key);
    const after = current.find((r) => r.key === key);
    if (!before?.activity || !after?.activity) return [];
    return [
      {
        key,
        before: { activity: before.activity, time: before.time },
        after: { activity: after.activity, time: after.time },
        saved: before.time - after.time,
      },
    ];
  });
  const sports = ['Run', 'Trail Run', 'Hike', 'Swim', 'Ride'].map((type) => ({
    type,
    before: summarize(last.filter((a) => a.type === type)),
    after: summarize(year.filter((a) => a.type === type)),
  }));
  return { efforts, sports };
}

export function percentChange(before: number, after: number) {
  if (!before) return '—';
  const value = Math.round(((after - before) / before) * 100);
  return (value > 0 ? '+' : '') + value + '%';
}
