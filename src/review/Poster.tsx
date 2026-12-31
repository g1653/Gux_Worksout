import { type CSSProperties, useEffect, useRef, useState } from 'react';

import {
  calendar,
  breakdown,
  sportName,
  year,
  stats,
  pad,
  km,
  whole,
  records,
  days,
  hours,
  md,
  color,
  colors,
  time,
  total,
  wt,
  trails,
  runs,
  yb,
  trace,
  pathInBox,
  tripPath,
  finalRun,
  through,
} from './data';

import { profile, skyline, timeline } from './Visuals';
import { estimate20K } from './longSplit';
import { trip, type Trip } from './roadTrip';

const recapTop = 1605;
const recapHeight = 600;
const height = recapTop + recapHeight + 135;

function drawRoute(c: CanvasRenderingContext2D, route: Trip, zh: boolean) {
  const [x, y, w, h] = route.viewBox.split(' ').map(Number);
  c.save();
  c.translate(64, recapTop + 154);
  c.scale(430 / w, 430 / w);
  c.translate(-x, -y + ((410 * w) / 430 - h) / 2);
  c.lineJoin = c.lineCap = 'round';
  c.strokeStyle = '#ffb06e';
  c.lineWidth = 2.8;
  c.stroke(new Path2D(route.line));
  c.font = '550 20px "Helvetica Neue","PingFang SC",sans-serif';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  for (const {
    point: [px, py],
    label: [lx, ly],
    ...stop
  } of route.stops) {
    c.beginPath();
    c.moveTo(px, py);
    c.lineTo(lx, ly);
    c.strokeStyle = '#8d9ea8';
    c.lineWidth = 1.2;
    c.stroke();
    c.beginPath();
    c.arc(px, py, 5, 0, Math.PI * 2);
    c.fillStyle = '#0a1015';
    c.fill();
    c.strokeStyle = '#f4f2ec';
    c.lineWidth = 2;
    c.stroke();
    const name = zh ? stop.zh : stop.en;
    c.lineWidth = 7;
    c.strokeStyle = '#0a1015';
    c.strokeText(name, lx, ly);
    c.fillStyle = '#f4f2ec';
    c.fillText(name, lx, ly);
  }
  c.restore();
}

async function best20K() {
  const results = await Promise.all(
    runs
      .filter((a) => a.distance >= 20000)
      .map(async (activity) => {
        // Stored best_efforts use elapsed time, which can include watch stops.
        const seconds = estimate20K(
          activity.distance,
          await timeline(activity.run_id)
        );
        return {
          key: '20K',
          activity,
          time: seconds ?? Infinity,
        };
      })
  );
  return results
    .filter((r) => Number.isFinite(r.time))
    .sort((a, b) => a.time - b.time)[0];
}

async function draw(
  canvas: HTMLCanvasElement,
  zh: boolean,
  signal: AbortSignal
) {
  const [v, longRun] = await Promise.all([
    Promise.all(wt.map((a) => profile(a.run_id))),
    best20K(),
  ]);
  if (signal.aborted) return;
  const c = canvas.getContext('2d')!;
  c.setTransform(2, 0, 0, 2, 0, 0);
  c.fillStyle = '#0a1015';
  c.fillRect(0, 0, 1080, height);
  const white = '#f4f2ec',
    gray = '#9fb1bd',
    green = '#b2d8a0';
  function label(
    s: string,
    x: number,
    y: number,
    size: number,
    col = white,
    bold = 500,
    right = false
  ) {
    c.font = bold + ' ' + size + 'px "Helvetica Neue","PingFang SC",sans-serif';
    c.textAlign = right ? 'right' : 'left';
    c.fillStyle = col;
    c.fillText(s, x, y);
  }
  function line(y: number) {
    c.fillStyle = '#31404a';
    c.fillRect(64, y, 952, 1);
  }
  label('GUXIANG   /   YEAR IN MOTION', 64, 86, 24, white, 700);
  label(
    finalRun ? '01   —   12' : (zh ? '统计截至 ' : 'TOTALS THROUGH ') + through,
    1016,
    86,
    24,
    gray,
    500,
    true
  );
  line(117);
  label('2026', 53, 307, 226, white, 700);
  label(zh ? '这一年，换了几种方式出发。' : 'A year in motion.', 64, 380, 54);
  for (let i = 0; i < v.length; i++) {
    if (v[i].length < 2) continue;
    c.save();
    c.translate(64 + 317 * i, 438);
    const d = skyline(v[i], 317, 144, v.flat());
    c.fillStyle = '#1a302c';
    c.fill(new Path2D(d + 'V144H0Z'));
    c.lineWidth = 2;
    c.strokeStyle = green;
    c.stroke(new Path2D(d));
    c.restore();
  }
  label(
    zh ? '五台山大朝台    /    三天，五台。' : 'MOUNT WUTAI    /    THREE DAYS',
    64,
    622,
    23,
    green
  );
  label(km(total(wt)) + ' KM', 1016, 622, 23, green, 500, true);
  line(660);
  const main = [
    days(year) + '',
    String(stats.count),
    hours(stats.seconds),
    whole(stats.elevation),
  ];
  const names = zh
    ? ['运动天数', '运动记录', '运动时长', '户外爬升 / m']
    : ['Days', 'Activities', 'Moving time', 'Ascent / m'];
  main.forEach((s, i) => {
    const x = [64, 275, 478, 820][i];
    label(s, x, 750, 52, white, 600);
    label(names[i], x, 796, 25, gray);
  });
  label(zh ? '累计距离' : 'TOTAL DISTANCE', 64, 885, 27, gray);
  label(km(stats.distance) + ' km', 1016, 886, 54, white, 600, true);
  line(921);

  label(zh ? '运动时间分布' : 'TIME BY SPORT', 64, 965, 23, white, 600);
  label(
    zh ? '时 : 分 : 秒   /   距离' : 'H : M : S   /   DISTANCE',
    1016,
    965,
    19,
    gray,
    400,
    true
  );
  let left = 64;
  const rowHeight = 158 / Math.ceil(breakdown.length / 3);
  breakdown.forEach(({ type, seconds, distance }, i) => {
    const ink = colors[type] ?? gray;
    const width = (952 * seconds) / Math.max(1, stats.seconds);
    c.fillStyle = ink;
    c.fillRect(left, 986, Math.max(1, width - 1.5), 10);
    left += width;
    const x = 64 + (i % 3) * 328,
      y = 1046 + Math.floor(i / 3) * rowHeight;
    const duration = [
      Math.floor(seconds / 3600),
      Math.floor((seconds % 3600) / 60),
      seconds % 60,
    ]
      .map(pad)
      .join(':');
    c.fillStyle = ink;
    c.fillRect(x, y - 16, 5, 17);
    label(sportName(type, zh), x + 14, y, zh ? 22 : 17, white, 550);
    label(duration, x + 188, y, 18, '#becbd4', 400, true);
    if (type === 'Workout') return;
    label('/', x + 197, y, 18, '#7b909c', 400);
    label(
      distance > 0 ? km(distance) + ' km' : '—',
      x + 296,
      y,
      18,
      '#becbd4',
      400,
      true
    );
  });
  calendar.forEach(({ items }, i) => {
    c.fillStyle = items.length ? color(items[0]) : '#202c34';
    c.fillRect(
      64 + 18 * Math.floor((i + 3) / 7),
      1220 + ((i + 3) % 7) * 18,
      14,
      14
    );
  });
  const routes = [
    { name: zh ? '雨崩' : 'Yubeng', stages: yb },
    { name: zh ? '凯乐石100 35km' : 'KAILAS 100 35km', stages: [trails[0]] },
    { name: zh ? '五台山' : 'Mt. Wutai', stages: wt },
    {
      name:
        (zh ? '奥森' : 'Olympic Park') +
        (finalRun ? ' ' + km(finalRun.distance) + ' km' : ''),
      stages: finalRun ? [finalRun] : [],
      finish: true,
    },
  ];
  const step = 952 / routes.length;
  const width = step - 16;
  routes.forEach(({ name, stages, finish }, i) => {
    const a = stages[0];
    const center = 64 + (i + 0.5) * step;
    if (!a && !finish) return;
    c.save();
    c.translate(center - width / 2, 1366);
    c.strokeStyle = finish ? colors.Run : color(a);
    c.lineWidth = 2.4;
    c.lineJoin = 'round';
    c.lineCap = 'round';
    // A finishing flag marks the confirmed outing until its own GPS is available.
    if (finish && !a?.summary_polyline) {
      c.save();
      c.translate(width / 2 - 33, 19);
      c.rotate(0.12);
      c.lineWidth = 3.5;
      c.stroke(new Path2D('M0 91V0h72v48H0'));
      c.fillStyle = colors.Run;
      for (let x = 0; x < 6; x++)
        for (let y = 0; y < 4; y++)
          if ((x + y) % 2 === 0) c.fillRect(x * 12, y * 12, 12, 12);
      c.restore();
    } else if (stages.length > 1) {
      c.stroke(new Path2D(tripPath(stages, width, 128)));
    } else {
      const p = trace(a),
        clip = Math.ceil(p.length * 0.06);
      c.stroke(new Path2D(pathInBox(p.slice(clip, -clip), width, 128)));
    }
    c.restore();
    c.save();
    c.translate(center, 0);
    c.textAlign = 'center';
    c.fillStyle = white;
    c.font = '500 23px "Helvetica Neue","PingFang SC",sans-serif';
    const size = Math.min(
      23,
      Math.floor((23 * width) / c.measureText(name).width)
    );
    c.font = '500 ' + size + 'px "Helvetica Neue","PingFang SC",sans-serif';
    c.fillText(name, 0, 1530);
    c.fillStyle = gray;
    c.font = '20px Menlo,monospace';
    const end = stages[stages.length - 1];
    c.fillText(
      finish ? '12.31' : stages.length > 1 ? md(a) + '–' + md(end) : md(a),
      0,
      1566
    );
    c.restore();
  });
  line(recapTop);
  c.save();
  c.translate(0, recapTop);
  const amber = '#ffb06e';
  label(zh ? '川西自驾' : 'WESTERN SICHUAN', 64, 65, zh ? 31 : 26, amber, 600);
  label(
    trip.dates + '   /   ' + trip.days + (zh ? ' 天' : ' days'),
    64,
    111,
    23,
    gray
  );
  label(trip.km.toLocaleString('en-US') + ' km', 64, 158, 38, white, 600);
  c.fillStyle = '#31404a';
  c.fillRect(540, 45, 1, recapHeight - 90);
  label(
    zh ? '跑步最佳分段' : 'BEST RUNNING SPLITS',
    586,
    65,
    zh ? 31 : 26,
    green,
    600
  );
  const splits = longRun ? [...records, longRun] : records;
  const splitHeight = 468 / splits.length;
  splits.forEach(({ key, time: seconds, activity }, i) => {
    const y = 85 + (i + 0.5) * splitHeight;
    if (i > 0) {
      c.fillStyle = '#31404a';
      c.fillRect(586, y - splitHeight / 2 + 7, 430, 1);
    }
    label(key, 586, y, 34, white, 600);
    if (activity) label(md(activity), 586, y + 39, 22, gray);
    const rounded = Math.round(seconds);
    const prefix = rounded >= 3600 ? Math.floor(rounded / 3600) + ':' : '';
    label(prefix + time(rounded % 3600), 1016, y + 29, 63, white, 600, true);
  });
  c.restore();
  drawRoute(c, trip, zh);
  c.save();
  c.translate(0, recapTop + recapHeight);
  line(0);
  label(
    zh ? '有些路，明年还想再走一遍。' : 'Some trails are worth returning to.',
    64,
    71,
    27
  );
  label('GUX-WORKSOUT.SURGE.SH', 1016, 71, 20, gray, 600, true);
  c.restore();
}
export function Poster({ zh }: { zh: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState(false);
  const modal = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);
  const large = useRef<HTMLCanvasElement>(null);
  function enlarge() {
    large.current!.getContext('2d')!.drawImage(ref.current!, 0, 0);
    setZoom(false);
    modal.current!.showModal();
    modal.current!.querySelector('.yr-scroll-poster')?.scrollTo(0, 0);
  }
  useEffect(() => {
    const c = ref.current!;
    const controller = new AbortController();
    setReady(false);
    draw(c, zh, controller.signal).then(() => {
      if (!controller.signal.aborted) setReady(true);
    });
    return () => controller.abort();
  }, [zh]);
  function save() {
    ref.current?.toBlob((blob) => {
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Guxiang-2026.png';
      a.click();
      setTimeout(() => URL.revokeObjectURL(url), 30000);
    });
  }
  return (
    <div className="yr-poster">
      <button
        disabled={!ready}
        onClick={enlarge}
        className="yr-enlarge"
        aria-label={zh ? '放大年度海报' : 'Enlarge poster'}
      >
        <canvas ref={ref} width={2160} height={height * 2} />
      </button>
      <button disabled={!ready} className="yr-primary" onClick={save}>
        {zh ? '保存年度海报' : 'Download poster'} ↓
      </button>
      <small>
        {zh ? '点图放大' : 'Tap to enlarge'} · PNG 2160 × {height * 2}
      </small>
      <dialog
        ref={modal}
        className="yr-lightbox"
        aria-label={zh ? '年度海报预览' : 'Poster preview'}
        onClick={(e) => {
          if (e.target === modal.current) modal.current.close();
        }}
      >
        <div className="yr-tools">
          <button onClick={() => setZoom((v) => !v)} aria-pressed={zoom}>
            {zoom ? (zh ? '适应屏幕' : 'Fit') : '2×'}
          </button>
          <button onClick={save}>{zh ? '下载' : 'Save'} ↓</button>
          <button
            aria-label={zh ? '关闭预览' : 'Close preview'}
            onClick={() => modal.current?.close()}
          >
            ×
          </button>
        </div>
        <div
          className="yr-scroll-poster"
          style={{ '--poster-ratio': 1080 / height } as CSSProperties}
        >
          <button
            className={zoom ? 'expanded' : ''}
            onClick={() => setZoom((v) => !v)}
            aria-label={zh ? '切换缩放' : 'Zoom'}
          >
            <canvas ref={large} width={2160} height={height * 2} />
          </button>
        </div>
      </dialog>
    </div>
  );
}
