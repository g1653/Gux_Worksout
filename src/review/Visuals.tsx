import { type CSSProperties, useEffect, useState, useMemo } from 'react';
import type { PaceTimeline } from './longSplit';
import { activityTypeLabel } from '@/components/Dashboard/utils/activityTypes';
import { parseMovingTime } from '@/components/Dashboard/hooks/useActivities';
import {
  type A,
  type Point,
  pathInBox,
  trace,
  calendar,
  color,
  months,
  pad,
  time,
  clock,
  km,
  md,
  whole,
  points,
  year,
  last,
  byDay,
  total,
  runs,
  stats,
  breakdown,
  colors,
  sportName,
  hours,
} from './data';

export function Route({ a, glow = false }: { a: A; glow?: boolean }) {
  const d = useMemo(() => (a ? pathInBox(trace(a), 400, 300, 12) : ''), [a]);
  if (!d) return null;
  return (
    <svg
      key={a.run_id}
      className="yr-route"
      role="img"
      aria-label={a.name}
      viewBox="0 0 400 300"
    >
      <path
        d={d}
        pathLength="1"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
        className="yr-draw"
      />
      {glow && (
        <circle
          r="3"
          fill="white"
          style={{ filter: 'drop-shadow(0 0 5px white)' }}
        >
          <animateMotion dur="14s" path={d} repeatCount="indefinite" />
        </circle>
      )}
    </svg>
  );
}

type Timeline = PaceTimeline & {
  route_points?: [number, number, number][];
  heartrate_bins?: [number, number, number | null, string][];
  elevation_bins?: [number, number, number, string][];
};
const cache = new Map<number, Promise<Timeline>>();
export function timeline(id: number) {
  if (!cache.has(id))
    cache.set(
      id,
      fetch(
        import.meta.env.BASE_URL + 'data/activity-timelines/' + id + '.json'
      )
        .then((r) => r.json())
        .catch(() => {
          cache.delete(id);
          return {};
        })
    );
  return cache.get(id)!;
}
export function HeartRate({ a, zh }: { a: A; zh: boolean }) {
  const [bins, setBins] = useState<NonNullable<Timeline['heartrate_bins']>>([]);
  useEffect(() => {
    let active = true;
    timeline(a.run_id).then((data) => {
      if (active) setBins(data.heartrate_bins ?? []);
    });
    return () => {
      active = false;
    };
  }, [a.run_id]);
  const samples = bins.flatMap(([start, end, value]) =>
    value !== null && value > 0 ? [{ start, end, value }] : []
  );
  if (samples.length < 2) return null;
  const peak = samples.reduce((max, b) => (b.value > max.value ? b : max));
  const end = samples[samples.length - 1].end;
  const x = (t: number) => 45 + (505 * t) / end;
  const y = (v: number) => 18 + (200 - v) * 1.22;
  const line = samples
    .map(
      ({ start, end, value }, i) =>
        (i && start <= samples[i - 1].end + 0.01 ? 'L' : 'M') +
        x((start + end) / 2).toFixed(2) +
        ',' +
        y(value).toFixed(2)
    )
    .join('');
  const highest = whole(peak.value);
  const avg = whole(a.average_heartrate ?? 0);
  return (
    <div className="yr-heart">
      <div>
        <b>
          {clock(a)} · {km(a.distance)} km
        </b>
        <span>
          {zh ? '平均' : 'Avg'} <strong>{avg}</strong> bpm
        </span>
        <span>
          {zh ? '最高 10 秒均值' : 'Max 10 s avg'} <strong>{highest}</strong>{' '}
          bpm
        </span>
      </div>
      <svg
        viewBox="0 0 560 176"
        role="img"
        aria-label={
          zh
            ? '第二段心率曲线，平均 ' +
              avg +
              '，最高 10 秒均值 ' +
              highest +
              ' 次每分钟'
            : 'Heart rate, ' +
              avg +
              ' bpm average, highest 10-second mean ' +
              highest +
              ' bpm'
        }
      >
        <defs>
          <linearGradient id="yr-heat" x2="0" y2="1">
            <stop stopColor="#ff7143" stopOpacity=".46" />
            <stop offset="1" stopColor="#ff7143" stopOpacity=".01" />
          </linearGradient>
        </defs>
        {[100, 150, 200].map((v) => (
          <g key={v}>
            <path d={'M45 ' + y(v) + 'h505'} stroke="#ffffff29" />
            <text x="33" y={y(v) + 5} textAnchor="end">
              {v}
            </text>
          </g>
        ))}
        {samples.every(
          (b, i) => !i || b.start <= samples[i - 1].end + 0.01
        ) && <path d={line + 'V140H45Z'} fill="url(#yr-heat)" />}
        {a.average_heartrate && (
          <path
            d={'M45 ' + y(a.average_heartrate) + 'h505'}
            stroke="#ffd5c7"
            opacity=".6"
            strokeDasharray="5 6"
          />
        )}
        <path
          d={line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
          className="yr-draw"
          pathLength="1"
        />
        <circle
          cx={x((peak.start + peak.end) / 2)}
          cy={y(peak.value)}
          r="5.5"
          fill="#fff6ed"
          stroke="currentColor"
          strokeWidth="2.5"
        />
        {[0, 300, 600, 900, Math.round(end)].map((t) => (
          <text
            key={t}
            x={x(t)}
            y="167"
            textAnchor={!t ? 'start' : t === Math.round(end) ? 'end' : 'middle'}
          >
            {time(t)}
          </text>
        ))}
      </svg>
    </div>
  );
}

export async function profile(id: number) {
  const data = await timeline(id);
  const vals = (data.elevation_bins || [])
    .map((b) => b[2])
    .filter(Number.isFinite);
  return vals.filter((_, i) => i % Math.ceil(vals.length / 360) === 0);
}
export function skyline(v: number[], w: number, h: number, bounds = v) {
  const min = Math.min(...bounds),
    range = Math.max(...bounds) - min || 1;
  return v
    .map(
      (n, i) =>
        (i ? 'L' : 'M') +
        ((i * w) / (v.length - 1)).toFixed(1) +
        ',' +
        (h - 3 - ((n - min) * (h - 6)) / range).toFixed(1)
    )
    .join('');
}
export function Elevation({ a }: { a: A }) {
  const [samples, set] = useState<number[]>([]);
  useEffect(() => {
    let active = true;
    profile(a.run_id).then((v) => {
      if (active) set(v);
    });
    return () => {
      active = false;
    };
  }, [a]);
  const d = skyline(samples, 400, 80);
  return (
    <div className="yr-elev">
      {samples.length > 1 && (
        <>
          <svg
            viewBox="0 0 400 80"
            preserveAspectRatio="none"
            aria-label="Elevation"
          >
            <path d={d + 'L400 80H0Z'} fill="currentColor" opacity=".16" />
            <path
              fill="none"
              stroke="currentColor"
              vectorEffect="non-scaling-stroke"
              d={d}
              pathLength="1"
              className="yr-draw"
            />
          </svg>
          <small>
            {whole(Math.min(...samples))} – {whole(Math.max(...samples))} m
          </small>
        </>
      )}
    </div>
  );
}
function TimeShare({ zh }: { zh: boolean }) {
  const [selected, pick] = useState('');
  const item = breakdown.find((a) => a.type === selected);
  const outside = breakdown
    .filter((a) => ['Hike', 'Trail Run'].includes(a.type))
    .reduce((sum, a) => sum + a.seconds, 0);
  const pct = (v: number) => ((v / stats.seconds) * 100).toFixed(1) + '%';
  const rows = [...breakdown].sort((a, b) => b.seconds - a.seconds);
  return (
    <div className="yr-share">
      <div className="yr-share-head">
        <strong>{pct(item?.seconds ?? outside)}</strong>
        <span>
          {item
            ? sportName(item.type, zh)
            : zh
              ? '徒步与越野跑'
              : 'Hiking & trail running'}
          <br />
          {hours(item?.seconds ?? outside)}
        </span>
      </div>
      <div className="yr-band" aria-hidden="true">
        {rows.map((a) => (
          <i
            key={a.type}
            style={{
              width: pct(a.seconds),
              background: colors[a.type],
              opacity: !selected || selected === a.type ? 1 : 0.23,
            }}
          />
        ))}
      </div>
      <div className="yr-keys">
        {rows.map((a) => (
          <button
            key={a.type}
            aria-pressed={selected === a.type}
            onClick={() => pick(a.type === selected ? '' : a.type)}
          >
            <i style={{ background: colors[a.type] }} />
            {sportName(a.type, zh)}
            <small>{pct(a.seconds)}</small>
          </button>
        ))}
      </div>
      <button className="yr-insight" onClick={() => pick('')}>
        {item
          ? zh
            ? '↺ 查看徒步与越野合计'
            : '↺ Hiking + trail running'
          : zh
            ? '算下来，今年有 ' +
              Math.floor(outside / 3600) +
              ' 个小时，我都在徒步和跑山。'
            : 'I spent ' +
              Math.floor(outside / 3600) +
              ' hours hiking and running trails.'}
      </button>
    </div>
  );
}
export function Diary({ zh }: { zh: boolean }) {
  const [focus, choose] = useState(-1);
  const [tab, setTab] = useState(0);
  const [month, setMonth] = useState(9);
  const m = months.map((l) =>
    l.reduce((n, a) => n + parseMovingTime(a.moving_time), 0)
  );
  return (
    <div className="yr-diary">
      <div className="yr-tabs">
        {(zh
          ? ['时间分布', '运动日历', '每月时长']
          : ['Time share', 'Calendar', 'Monthly hours']
        ).map((s, i) => (
          <button key={i} aria-pressed={i === tab} onClick={() => setTab(i)}>
            {s}
          </button>
        ))}
      </div>
      {tab === 0 ? (
        <TimeShare zh={zh} />
      ) : tab === 1 ? (
        <>
          <div className="yr-weeks">
            {calendar.map(({ day, items }, i) => {
              const a = items[0];
              const week = Math.floor((i + 3) / 7);
              const position = {
                '--week': (week % 27) + 1,
                '--row': ((i + 3) % 7) + 1 + 7 * Math.floor(week / 27),
              } as CSSProperties;
              return a ? (
                <button
                  key={day}
                  style={{
                    ...position,
                    background: color(a),
                    opacity:
                      focus === i
                        ? 1
                        : 0.6 +
                          Math.min(0.4, parseMovingTime(a.moving_time) / 11000),
                  }}
                  title={day + ' ' + a.name}
                  onMouseEnter={() => choose(i)}
                  onFocus={() => choose(i)}
                  onClick={() => choose(i)}
                  aria-label={day + ' ' + a.name}
                />
              ) : (
                <span key={day} style={position} />
              );
            })}
          </div>
          <p>
            {focus < 0
              ? zh
                ? '点亮的每一天，都能点开看看。'
                : 'Select a day to look back.'
              : calendar[focus].items
                  .map(
                    (a) => md(a) + ' ' + a.name + ' · ' + km(a.distance) + ' km'
                  )
                  .join(' / ')}
          </p>
        </>
      ) : (
        <>
          <div className="yr-bars">
            {months.map((l, i) => (
              <button
                key={i}
                onClick={() => setMonth(i)}
                aria-pressed={month === i}
              >
                {l.map((a) => (
                  <span
                    key={a.run_id}
                    style={{
                      background: color(a),
                      height:
                        (parseMovingTime(a.moving_time) / Math.max(...m)) * 85 +
                        '%',
                    }}
                  />
                ))}
                <small>{pad(i + 1)}</small>
              </button>
            ))}
          </div>
          <p>
            {pad(month + 1)} / {(m[month] / 3600).toFixed(1)} h ·{' '}
            {[
              ...new Set(
                months[month].map((a) =>
                  activityTypeLabel(a.type, zh ? 'zh' : 'en')
                )
              ),
            ].join(' / ')}
          </p>
        </>
      )}
    </div>
  );
}

// Label anchors in the atlas viewBox keep adjacent places independently tappable.
const atlasLabels: Record<string, [number, number, string]> = {
  北京市: [453, 111, 'Beijing'],
  河北省: [352, 94, 'Hebei'],
  山西省: [285, 183, 'Shanxi'],
  四川省: [194, 218, 'Sichuan'],
  云南省: [140, 324, 'Yunnan'],
  广东省: [284, 377, 'Guangdong'],
  香港特别行政区: [450, 379, 'Hong Kong'],
  新疆维吾尔自治区: [178, 90, 'Xinjiang'],
  上海市: [505, 278, 'Shanghai'],
  山东省: [500, 183, 'Shandong'],
  海南省: [263, 393, 'Hainan'],
};
function regionName(name: string, zh: boolean) {
  return (
    (!zh && atlasLabels[name]?.[2]) ||
    name.replace(/特别行政区|维吾尔自治区|自治区|省|市/g, '')
  );
}
type Area = {
  properties: { name: string };
  geometry: { type: string; coordinates: number[][][][] };
};
const project = (lon: number, lat: number): Point => [
  (lon - 73) * 9,
  (54 - lat) * 11,
];
function outline({ geometry: g }: Area) {
  const rings =
    g.type === 'Polygon'
      ? (g.coordinates as unknown as number[][][])
      : g.coordinates.flat();
  return rings
    .map(
      (r) =>
        r
          .filter((_, i) => i % 3 === 0)
          .map(
            ([x, y], i) =>
              (i ? 'L' : 'M') +
              project(x, y)
                .map((v) => v.toFixed(1))
                .join(',')
          )
          .join('') + 'Z'
    )
    .join('');
}
export function Atlas({ zh, show }: { zh: boolean; show: (a: A) => void }) {
  const [land, setLand] = useState<{ name: string; d: string }[]>([]);
  const [zoomed, zoom] = useState(false);
  const [route, setRoute] = useState(0);
  const [prev, setPrev] = useState(false);
  const [index, setIndex] = useState(0);
  useEffect(() => {
    import('@/components/Dashboard/assets/china-provinces.json').then((m) =>
      setLand(
        (m.default.features as Area[]).map((area) => ({
          name: area.properties.name,
          d: outline(area),
        }))
      )
    );
  }, []);
  const places = useMemo(() => {
    const result = new Map<string, { x: number; y: number; list: A[] }>();
    for (const a of prev ? last : year) {
      const pos = points(a)[0];
      if (!pos) continue;
      const [x, y] = project(pos[1], pos[0]);
      let province = '';
      try {
        const loc = JSON.parse(a.location_country || '{}');
        province = loc.province || loc.city;
      } catch {
        continue;
      }
      if (!province) continue;
      if (!result.has(province)) result.set(province, { x, y, list: [] });
      result.get(province)!.list.push(a);
    }
    return [...result.entries()];
  }, [prev]);
  const current = places[index];
  const chosen = current?.[1].list[route];
  const focus = chosen ? points(chosen)[0] : undefined;
  const [cx, cy] = focus ? project(focus[1], focus[0]) : [0, 0];
  function select(i: number) {
    setIndex(i);
    setRoute(0);
    zoom(true);
  }
  return (
    <div className="yr-atlas">
      <div className="yr-tabs">
        {[false, true].map((v) => (
          <button
            key={String(v)}
            aria-pressed={v === prev}
            onClick={() => {
              setPrev(v);
              zoom(false);
              setRoute(0);
              setIndex(0);
            }}
          >
            {v ? 2025 : 2026}
          </button>
        ))}
      </div>
      <div className="yr-zoommap">
        <svg
          viewBox="0 -6 576 440"
          aria-label={zh ? '运动足迹地图' : 'Activity map'}
        >
          <defs>
            <linearGradient id="yr-land" x2=".35" y2="1">
              <stop stopColor="#233a49" />
              <stop offset="1" stopColor="#152530" />
            </linearGradient>
            <radialGradient id="yr-halo">
              <stop stopColor="#6acbff" stopOpacity=".5" />
              <stop offset="1" stopColor="#6acbff" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g
            className="yr-country"
            style={{
              transform: zoomed
                ? 'translate(288px,214px) scale(12) translate(-' +
                  cx +
                  'px,-' +
                  cy +
                  'px)'
                : 'none',
              opacity: zoomed ? 0.22 : 1,
            }}
          >
            {land.map(({ name, d }, i) => (
              <path
                key={i}
                fill={
                  places.some(([label]) => label === name)
                    ? '#31576a'
                    : 'url(#yr-land)'
                }
                stroke="#0d1e28"
                strokeWidth=".95"
                d={d}
              />
            ))}
            {places.map(([name, position], i) => {
              const { x: px, y } = position;
              const [tx, ty] = atlasLabels[name] ?? [px + 42, y - 36];
              // Offset overlapping overview symbols only. Zoom uses the original route.
              const nearby = places.some(
                ([, other], j) =>
                  j !== i && Math.hypot(other.x - px, other.y - y) < 12
              );
              const x = px + (nearby ? Math.sign(tx - px) * 5 : 0);
              const side = tx > x ? 1 : -1;
              const label = regionName(name, zh);
              const width = zh ? 66 : label.length * 10 + 18;
              const end = tx - (side * width) / 2;
              return (
                <g
                  key={name}
                  role="button"
                  className="yr-pin"
                  aria-label={label}
                  aria-hidden={zoomed}
                  tabIndex={zoomed ? -1 : 0}
                  onClick={() => select(i)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      select(i);
                    }
                  }}
                  style={{
                    opacity: zoomed ? 0 : 1,
                    pointerEvents: zoomed ? 'none' : 'auto',
                  }}
                >
                  <path
                    d={
                      'M' +
                      x +
                      ',' +
                      y +
                      ' L' +
                      (end - side * 10) +
                      ',' +
                      ty +
                      ' H' +
                      end
                    }
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.6"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="19"
                    fill="url(#yr-halo)"
                    pointerEvents="none"
                  />
                  <circle
                    cx={x}
                    cy={y}
                    r="5.2"
                    fill="currentColor"
                    stroke="#0b202c"
                    strokeWidth="2"
                  />
                  <circle cx={x} cy={y} r="2" fill="white" />
                  <rect
                    x={tx - width / 2}
                    y={ty - 19}
                    width={width}
                    height={38}
                    rx="9"
                  />
                  <text
                    textAnchor="middle"
                    x={tx}
                    y={ty + 7}
                    fontSize={zh ? 22 : 17}
                    fontWeight="600"
                  >
                    {label}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
        {zoomed && chosen && (
          <div className="yr-local">
            <button className="yr-all" onClick={() => zoom(false)}>
              ← {zh ? '全国' : 'China'}
            </button>
            <button className="yr-spot" onClick={() => show(chosen)}>
              <Route a={chosen} />
              <span>
                {md(chosen)} · {chosen.name} · {km(chosen.distance)} km ↗
              </span>
            </button>
            {current[1].list.length > 1 && (
              <div>
                {[-1, 1].map((v) => (
                  <button
                    key={v}
                    aria-label={v === 1 ? 'Next route' : 'Previous route'}
                    onClick={() =>
                      setRoute(
                        (route + v + current[1].list.length) %
                          current[1].list.length
                      )
                    }
                  >
                    {v === 1 ? '→' : '←'}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
      {zoomed && (
        <div className="yr-locations">
          {places.map(([name], i) => (
            <button
              key={name}
              aria-pressed={index === i}
              onClick={() => select(i)}
            >
              {regionName(name, zh)}
            </button>
          ))}
        </div>
      )}
      {!zoomed && (
        <p className="yr-atlas-count">
          {places.length}
          {zh ? ' 个地区' : ' regions'} ·{' '}
          {places.reduce((sum, [, place]) => sum + place.list.length, 0)}
          {zh ? ' 条轨迹' : ' tracks'}
        </p>
      )}
      {zoomed && current && (
        <p>
          {current[1].list.length}
          {zh ? ' 条轨迹' : ' tracks'} · {km(total(current[1].list))} km
        </p>
      )}
    </div>
  );
}

export function Mileage() {
  const sums = months.map((_, i) =>
    total(runs.filter((a) => Number(md(a).slice(0, 2)) <= i + 1))
  );
  const d =
    'M0 155' +
    sums
      .map(
        (s, i) =>
          'L' +
          (i + 1) * 40 +
          ',' +
          (155 - (140 * s) / Math.max(1, total(runs)))
      )
      .join('');
  return (
    <svg viewBox="0 0 490 188" className="yr-mileage">
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={'M0 ' + (155 - 45 * i) + 'h480'}
          stroke="currentColor"
          opacity=".18"
          strokeDasharray="2 4"
        />
      ))}
      <path d={d + 'V155H0Z'} fill="currentColor" opacity=".08" />
      <path
        pathLength="1"
        className="yr-draw"
        d={d}
        stroke="currentColor"
        strokeWidth="2.5"
        fill="none"
      />
      {sums.map((s, i) => (
        <g key={i}>
          <circle
            cx={(i + 1) * 40}
            cy={155 - (140 * s) / Math.max(1, total(runs))}
            r="3"
            fill="currentColor"
          >
            <title>
              {pad(i + 1)} · {km(total(byDay(pad(i + 1), runs)))} km
            </title>
          </circle>
          <text
            x={(i + 1) * 40}
            y="181"
            textAnchor="middle"
            fontSize="11"
            fill="#c7cfd4"
          >
            {pad(i + 1)}
          </text>
        </g>
      ))}
    </svg>
  );
}
