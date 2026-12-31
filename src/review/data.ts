import { archivePage } from './roadTrip';
import { summaryBySport } from './summaryBySport';
import { activityTypeLabel } from '@/components/Dashboard/utils/activityTypes';
import { points, parkRun } from './parkRun';
export { points } from './parkRun';
import { activities } from '@/hooks/useActivities';
import { isActivityExcludedFromTotals, type Activity } from '@/utils/utils';
import { personalBests } from '@/components/Dashboard/utils/personalBests';
import { summarize } from '@/components/Dashboard/utils/summary';
export type A = Activity;
export const date = (a: A) => a.start_date_local.slice(0, 10);
export const md = (a: A) => date(a).slice(5).replace('-', '.');
export const clock = (a: A) => a.start_date_local.slice(11, 16);
export const pad = (x: number) => String(x).padStart(2, '0');
export const whole = (n: number) => Math.round(n).toLocaleString('en-US');
export const km = (n: number) => (n / 1000).toFixed(2);
export const time = (sec: number) =>
  [Math.floor(sec / 60), Math.floor(sec % 60)].map(pad).join(':');
export const hours = (seconds: number) =>
  Math.floor(seconds / 3600) +
  'h ' +
  pad(Math.floor((seconds % 3600) / 60)) +
  'm';
export const total = (list: A[]) => summarize(list).distance;
export const gain = (list: A[]) => summarize(list).elevation;
export const colors: Record<string, string> = {
  Run: '#ff8458',
  Ride: '#b3abff',
  Hike: '#a8d196',
  'Trail Run': '#f3bc6e',
  Swim: '#62d2fe',
  VirtualRide: '#a4a6cc',
  Soccer: '#e995ad',
  Workout: '#c6ccd1',
  TableTennis: '#72d4bd',
};
export const color = (a: A) => colors[a.type] || '#bbb';
export const all = activities
  .filter(
    (a) => date(a) < '2027-01-01' && !isActivityExcludedFromTotals(a.type)
  )
  .sort((a, b) => a.start_date_local.localeCompare(b.start_date_local));
export const year = all.filter((a) => date(a).startsWith('2026'));
export const last = all.filter((a) => date(a).startsWith('2025'));
export const ofType = (t: string, list = year) =>
  list.filter((a) => a.type === t);
export const days = (list: A[]) => new Set(list.map(date)).size;
export const stats = summarize(year);
export const breakdown = summaryBySport(year);
export const sportName = (type: string, zh: boolean) =>
  type === 'TableTennis'
    ? zh
      ? '乒乓球'
      : 'Table tennis'
    : activityTypeLabel(type, zh ? 'zh' : 'en');
export const runs = ofType('Run'),
  rides = ofType('Ride'),
  trails = ofType('Trail Run'),
  hikes = ofType('Hike'),
  swims = ofType('Swim');
export const byDay = (s: string, list = year) =>
  list.filter((a) => date(a).slice(5).startsWith(s));
export const yb = byDay('01-1', hikes),
  wt = hikes.filter((a) => /^2026-10-0[345]$/.test(date(a))),
  east = byDay('09-12', hikes)[0],
  hainan = last.find((a) => a.name.includes('环海南'))!;
export const crash = byDay('11-18', runs);
export const records = personalBests(runs).filter(
  (r) => r.activity && ['1K', '5K', '10K'].includes(r.key)
);
export const q4 = runs.filter((a) => date(a) >= '2026-10-01');
export const weather = (a: A) =>
  a.temperature_min != null && a.temperature_max != null
    ? a.temperature_min + ' – ' + a.temperature_max + ' °C'
    : '';
export const gallery = all.filter((a) => a.summary_polyline);
export const months = Array.from({ length: 12 }, (_, i) =>
  byDay(pad(i + 1), year)
);
export const calendar = Array.from({ length: 365 }, (_, i) => {
  const day = new Date(Date.UTC(2026, 0, 1 + i)).toISOString().slice(0, 10);
  return {
    day,
    items: year
      .filter((a) => date(a) === day)
      .sort((a, b) => b.distance - a.distance),
  };
});
export const finalRun = parkRun(runs);
export const extraRun =
  finalRun &&
  byDay('12-31', runs).find(
    (a) =>
      a.start_date_local > finalRun.start_date_local &&
      a.distance > 0 &&
      a.distance < 1000
  );
export const through = md(year[year.length - 1]);
export const photos = [
  [
    'ridge',
    'Mount_Wutai_五台山_-_panoramio_(1).jpg',
    'lienyuan lee',
    'CC BY 3.0',
    'by/3.0',
  ],
  [
    'cover',
    '梅里雪山全景_-_2025-05-10_02.jpg',
    '瑞丽江的河水',
    'CC BY-SA 4.0',
    'by-sa/4.0',
  ],
  [
    'dusk',
    'Meili_Snow_Mountain_at_Dusk.jpg',
    'Kevin Poh',
    'CC BY 2.0',
    'by/2.0',
  ],
  [
    'night',
    'Milky_Way_Over_Rocky_Mountain_National_Park_(26367177284).jpg',
    'NPS / Jeremy M. White',
    'Public Domain',
    '',
  ],
  [
    'pool',
    'Swimming_pool_with_lane_ropes_in_place.jpg',
    'Xander',
    'CC BY 2.0',
    'by/2.0',
  ],
];
export const scenes: Record<number, string> = {
  0: 'cover',
  3: 'dusk',
  6: 'night',
  7: 'ridge',
  8: 'pool',
  [archivePage]: 'cover',
};
export const imageURL = (key: string) =>
  import.meta.env.BASE_URL + 'review/' + key + '.jpg';
export const chapters = [
  ['这一年，换了几种方式出发', 'A year in motion'],
  ['少骑的两千公里', 'Two thousand fewer kilometres'],
  ['我的运动日历', 'My calendar'],
  ['新年的第十天，在雨崩', 'Day ten in Yubeng'],
  ['地图，越缩越小', 'Zooming out'],
  ['三次越野', 'Three trail runs'],
  ['凌晨一点二十三分', '1:23 AM'],
  ['三天，五台。', 'Three days on Mount Wutai'],
  ['这个夏天，我去了水里', 'A summer in the pool'],
  ['自行车确实吃灰了', 'My bike gathered dust'],
  ['从「康复」到「间歇」', 'From recovery to intervals'],
  ['奥森收官跑', 'Into 2027 at Olympic Forest Park'],
  ['爆了😭', 'I blew up 😭'],
  ['和去年的自己比一比', '2025 vs. 2026'],
  ['我们四个，自驾去川西', 'Four friends in western Sichuan'],
  ['七年前的那条线', 'Seven years of routes'],
  ['我的 2026', 'My 2026'],
];
export type Point = [number, number];
const cache = new WeakMap<A, Point[]>();
export function trace(a: A): Point[] {
  if (cache.has(a)) return cache.get(a)!;
  const p = points(a);
  const scale = Math.cos(((p[0]?.[0] || 0) * Math.PI) / 180);
  const v: Point[] = p
    .filter(
      (_, i) => i % Math.ceil(p.length / 1000) === 0 || i === p.length - 1
    )
    .map(([lat, lon]) => [lon * scale, -lat]);
  cache.set(a, v);
  return v;
}
export function pathInBox(p: Point[], w: number, h: number, pad = 5) {
  return pathsInBox([p], w, h, pad);
}

// Multiple stages share a single projection and bounding box. Each stage
// starts a new subpath, so no straight line is added between recordings.
export function tripPath(stages: A[], w: number, h: number) {
  const tracks = stages.map(points);
  const latitude = tracks[0]?.[0]?.[0] ?? 0;
  const scale = Math.cos((latitude * Math.PI) / 180);
  return pathsInBox(
    tracks.map((track) =>
      track.map(([lat, lon]): Point => [lon * scale, -lat])
    ),
    w,
    h,
    5
  );
}
function pathsInBox(paths: Point[][], w: number, h: number, pad: number) {
  const p = paths.flat();
  if (!p.length) return '';
  const xs = p.map((v) => v[0]),
    ys = p.map((v) => v[1]),
    x = Math.min(...xs),
    y = Math.min(...ys),
    dx = Math.max(...xs) - x,
    dy = Math.max(...ys) - y;
  const s = Math.min(
    (w - pad * 2) / (dx || 1e-7),
    (h - pad * 2) / (dy || 1e-7)
  );
  return paths
    .map((path) =>
      path
        .map(
          ([u, v], i) =>
            (i ? 'L' : 'M') +
            ((u - x - dx / 2) * s + w / 2).toFixed(2) +
            ',' +
            ((v - y - dy / 2) * s + h / 2).toFixed(2)
        )
        .join('')
    )
    .join('');
}
