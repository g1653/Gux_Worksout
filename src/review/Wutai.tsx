import { useEffect, useState, type CSSProperties } from 'react';
import { summarize } from '@/components/Dashboard/utils/summary';
import {
  wt,
  trails,
  gain,
  total,
  whole,
  km,
  md,
  weather,
  points,
  type A,
  type Point,
} from './data';
import { skyline, timeline } from './Visuals';
import { Count } from './Motion';

const inks = ['#ffcc80', '#b8e3a3', '#91d9f5'];
// Web Mercator pixels, relative to the local Mapzen relief at zoom 10.
function project(lat: number, lon: number): Point {
  return [
    (((lon + 180) / 360) * 1024 - 834) * 256 - 158,
    ((1 - Math.asinh(Math.tan((lat * Math.PI) / 180)) / Math.PI) * 512 - 390) *
      256 -
      251,
  ];
}
async function stage(a: A) {
  const data = await timeline(a.run_id);
  const route = (data.route_points ?? []).filter((p) => p[1] && p[2]);
  const bins = (data.elevation_bins ?? []).filter((p) => Number.isFinite(p[2]));
  // Follow the watch's timestamps, resampling elevation along the path so
  // the horizontal reveal always matches the distance reached on the map.
  const path: Point[] = [];
  const samples: { distance: number; alt: number }[] = [];
  let distance = 0,
    bin = 0;
  route.forEach(([t, x, y], i) => {
    if (i % 4 !== 0 && i !== route.length - 1) return;
    const p = project(y, x),
      last = path[path.length - 1];
    if (last) distance += Math.hypot(p[0] - last[0], p[1] - last[1]);
    path.push(p);
    while (bin + 1 < bins.length && bins[bin + 1][0] <= t) bin++;
    if (bins[bin]) samples.push({ distance, alt: bins[bin][2] });
  });
  if (!path.length)
    points(a).forEach(([lat, lon], i) => {
      if (i % 10 === 0) path.push(project(lat, lon));
    });
  let index = 0;
  const heights = samples.length
    ? Array.from({ length: 300 }, (_, i) => {
        while (
          index + 1 < samples.length &&
          samples[index].distance < (i / 299) * distance
        )
          index++;
        return samples[index].alt;
      })
    : [];
  return {
    d: path
      .map(([x, y], i) => (i ? 'L' : 'M') + x.toFixed(2) + ',' + y.toFixed(2))
      .join(''),
    heights,
  };
}
type Stage = Awaited<ReturnType<typeof stage>>;
export function Wutai({ zh, show }: { zh: boolean; show: (a: A) => void }) {
  const [days, set] = useState<Stage[]>([]);
  const [play, replay] = useState(0);
  const [focus, select] = useState(-1);
  useEffect(() => {
    let active = true;
    Promise.all(wt.map(stage)).then((v) => {
      if (active) set(v);
    });
    return () => {
      active = false;
    };
  }, []);
  const scale = days.flatMap((d) => d.heights);
  const elapsed = Math.round(summarize(wt).seconds / 60);
  const active = (i: number) => focus < 0 || i === focus;
  const style = (i: number) =>
    ({
      '--delay': i * 1.18 + 0.2 + 's',
      '--day': inks[i],
      opacity: active(i) ? 1 : 0.27,
    }) as CSSProperties;
  return (
    <div className="yr-wutai">
      <section className="yr-copy">
        <small className="yr-tag">10.03 — 10.05 / MOUNT WUTAI</small>
        <h1>{zh ? '三天，五台。' : 'Three days on Mount Wutai'}</h1>
        <p>
          {zh ? '五台山大朝台。气温一天天往下掉，' : 'The colder it got,'}
          <br />
          {zh ? '我怎么还越走越远了。' : 'the farther I walked.'}
        </p>
        <div className="wt-totals">
          <div>
            <strong>
              <Count value={km(total(wt))} />
            </strong>{' '}
            km
          </div>
          <div>
            <strong>
              <Count value={whole(gain(wt))} />
            </strong>{' '}
            ↑ m
          </div>
          <div>
            <strong>{Math.floor(elapsed / 60)}</strong> h{' '}
            <strong>{elapsed % 60}</strong> m
          </div>
        </div>
        <p className="wt-note">
          {zh ? '比全年三次越野只少 ' : 'Just '}
          {km(total(trails) - total(wt))} km
          {zh ? '，爬升倒是多了 ' : ' short of my three trail runs, with '}
          {whole(gain(wt) - gain(trails))}
          {zh ? ' 米。' : ' m more ascent.'}
        </p>
      </section>
      <div className="wt-map">
        <svg
          key={play}
          viewBox="0 0 240 188"
          role="img"
          aria-label={
            zh ? '五台山三日轨迹与地形' : 'Three days of tracks on Mount Wutai'
          }
        >
          <image
            width="240"
            height="188"
            href={import.meta.env.BASE_URL + 'review/relief.png'}
          />
          {days.map(({ d }, i) => (
            <g
              key={i}
              style={style(i)}
              className="wt-trace"
              onClick={() => show(wt[i])}
            >
              <path
                d={d}
                stroke="#061011"
                strokeWidth="2.6"
                opacity=".8"
                fill="none"
              />
              <path
                d={d}
                fill="none"
                pathLength="1"
                stroke={inks[i]}
                strokeWidth="1.18"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="wt-ink"
              />
              <path d={d} fill="none" stroke="transparent" strokeWidth="7" />
            </g>
          ))}
          {days.map(({ d }, i) => (
            <g key={i} style={style(i)} pointerEvents="none">
              {d && (
                <circle
                  r="2"
                  fill={inks[i]}
                  stroke="#0b1817"
                  strokeWidth=".8"
                  className="wt-marker"
                >
                  <animateMotion
                    begin={i * 1.18 + 0.2 + 's'}
                    dur="1.18s"
                    path={d}
                    fill="freeze"
                  />
                </circle>
              )}
            </g>
          ))}
          {[
            [193, 84],
            [54, 137],
            [109, 39],
          ].map(([x, y], i) => (
            <g key={i} style={style(i)} onClick={() => show(wt[i])}>
              <text
                x={x}
                y={y}
                fontSize="6.6"
                fill={inks[i]}
                fontWeight="600"
                strokeWidth="2"
                stroke="#101e20"
                paintOrder="stroke"
              >
                0{i + 1}
              </text>
            </g>
          ))}
          <path
            d="M20 162v3h16.85v-3M216 30l2.6-10 2.6 10-2.6-2Z"
            stroke="#fff"
            fill="none"
            strokeWidth=".65"
          />
          <g fill="white" fontSize="5">
            <text x="20" y="159">
              2 KM
            </text>
            <text x="216.5" y="17">
              N
            </text>
          </g>
        </svg>
        <button
          className="wt-replay"
          onClick={() => {
            select(-1);
            replay((v) => v + 1);
          }}
        >
          ↻ {zh ? '重播' : 'Replay'}
        </button>
      </div>
      <div className="wt-stages" key={'profile' + play}>
        {wt.map((a, i) => {
          const heights = days[i]?.heights;
          const d = heights?.length ? skyline(heights, 360, 80, scale) : '';
          return (
            <button
              key={a.run_id}
              style={style(i)}
              onMouseEnter={() => select(i)}
              onMouseLeave={() => select(-1)}
              onClick={() => show(a)}
            >
              <div>
                <b>{md(a)} ↗</b>
                <span>{km(a.distance)} km</span>
                <span>↑ {whole(gain([a]))} m</span>
              </div>
              <svg
                viewBox="0 0 360 80"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {d && (
                  <>
                    <path d={d + 'V80H0Z'} fill="currentColor" opacity=".1" />
                    <g className="wt-reveal">
                      <path d={d + 'V80H0Z'} fill="currentColor" opacity=".2" />
                      <path
                        d={d}
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        vectorEffect="non-scaling-stroke"
                      />
                    </g>
                  </>
                )}
              </svg>
              <small>{weather(a)}</small>
            </button>
          );
        })}
      </div>
    </div>
  );
}
