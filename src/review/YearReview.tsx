import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  chapters,
  scenes,
  photos,
  imageURL,
  year,
  km,
  whole,
  weather,
  clock,
  date,
  pad,
  type A,
  color,
} from './data';
import { archivePage } from './roadTrip';
import { Waterline } from './Motion';
import { Story } from './Story';
import { Route, Elevation } from './Visuals';
import { fieldPhoto, FieldPhoto } from './FieldPhoto';
import './review.css';

const accents = [
  '#f2c18a',
  '#c6bffd',
  '#8cd2ff',
  '#d7eafa',
  '#8bd4ff',
  '#ffc477',
  '#b4ddff',
  '#b5d69b',
  '#73e1ff',
  '#c1b4ff',
  '#ff946d',
  '#ff946d',
  '#ff825a',
  '#ffc287',
  '#ffb06e',
  '#d8dbcc',
  '#b6daa7',
];
type Panel = 'menu' | 'credits' | A | null;
function Logo() {
  return (
    <svg
      width="36"
      height="26"
      viewBox="0 0 42 26"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M2 23 16 5l5 7 7-10 13 21H2ZM13 23 21 12l8 11M7 17l8-3 3 2m6-8 4 4 4-3"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
export default function YearReview() {
  const location = useLocation(),
    nav = useNavigate();
  const n = Math.max(
    0,
    Math.min(
      chapters.length - 1,
      (Number(location.hash.match(/^#(\d+)$/)?.[1]) || 1) - 1
    )
  );
  const [zh, set] = useState(() => {
    try {
      return localStorage.getItem('dashboard-locale') !== 'en';
    } catch {
      return true;
    }
  });
  const t = (cn: string, en: string) => (zh ? cn : en);
  const [panel, open] = useState<Panel>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const lock = useRef(0),
    touch = useRef(0),
    frame = useRef<HTMLDivElement>(null);
  const [origin, setOrigin] = useState<number | null>(null);
  const go = (i: number) => {
    open(null);
    if (i !== n && i >= 0 && i < chapters.length) {
      setOrigin(n);
      nav({ hash: '#' + pad(i + 1) }, { replace: true, state: location.state });
    }
  };
  const from = location.state?.from;
  const exit =
    typeof from === 'string' && /^\/(?:summary)?([?#]|$)/.test(from)
      ? from
      : '/';
  const photo = fieldPhoto(n, zh);
  const isLast = n === chapters.length - 1;
  const scene = photo ? undefined : scenes[n];
  useEffect(() => {
    const d = dialog.current!;
    if (panel && !d.open) d.showModal();
    else if (!panel && d.open) d.close();
  }, [panel]);
  useEffect(() => {
    frame.current?.scrollTo(0, 0);
    const next =
      fieldPhoto(n + 1, true)?.src ||
      (scenes[n + 1] && imageURL(scenes[n + 1]));
    if (next) new Image().src = next;
  }, [n]);
  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (
        panel ||
        document.querySelector('.yr-lightbox[open]') ||
        e.altKey ||
        e.metaKey ||
        e.ctrlKey
      )
        return;
      if (
        [
          'ArrowDown',
          'ArrowRight',
          'PageDown',
          'ArrowUp',
          'ArrowLeft',
          'PageUp',
          'Home',
          'End',
        ].includes(e.key)
      ) {
        e.preventDefault();
        if (e.repeat) return;
        go(
          e.key === 'Home'
            ? 0
            : e.key === 'End'
              ? chapters.length - 1
              : n +
                (['ArrowDown', 'ArrowRight', 'PageDown'].includes(e.key)
                  ? 1
                  : -1)
        );
      } else if (e.key === 'Escape') nav(exit, { replace: true });
    }
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  });
  function move(d: number) {
    const el = frame.current;
    if (
      !el ||
      panel ||
      document.querySelector('.yr-lightbox[open]') ||
      Math.abs(d) < 12
    )
      return;
    if (
      d > 0
        ? el.scrollHeight - el.scrollTop > el.clientHeight + 2
        : el.scrollTop > 2
    )
      return;
    const now = performance.now();
    if (now < lock.current) {
      lock.current = Math.max(lock.current, now + 135);
      return;
    }
    lock.current = now + 620;
    go(n + Math.sign(d));
  }
  return (
    <div
      data-photo={photo?.place}
      className={
        'yr yr-p' +
        n +
        (zh ? '' : ' yr-en') +
        (isLast ? ' yr-finale' : n === archivePage ? ' yr-archive' : '')
      }
      style={{ '--accent': accents[n] } as CSSProperties}
    >
      <Helmet>
        <title>
          {t('这一年，换了几种方式出发', 'Year in motion')} · GUXIANG 2026
        </title>
      </Helmet>
      <div
        className="yr-meter"
        style={{ width: ((n + 1) * 100) / chapters.length + '%' }}
      >
        {origin !== null && <i key={n} />}
      </div>
      <header>
        <Link to={exit} replace className="yr-brand">
          <Logo />
          GUXIANG
        </Link>
        <div className="yr-actions">
          <button onClick={() => set(!zh)}>{zh ? 'EN' : '中'}</button>
          <button onClick={() => open('menu')}>
            <svg
              viewBox="0 0 20 16"
              width="19"
              fill="currentColor"
              aria-hidden="true"
            >
              {[0, 6, 12].map((y) => (
                <path
                  key={y}
                  d={'M1 ' + (y + 1) + 'h3v2H1z M7 ' + (y + 1) + 'h12v2H7z'}
                />
              ))}
            </svg>
            {t('目录', 'Index')}
          </button>
          <Link to={exit} replace aria-label={t('返回网站', 'Close')}>
            <svg width="20" viewBox="0 0 20 20" stroke="currentColor">
              <path d="M3 3L17 17M3 17 17 3" />
            </svg>
          </Link>
        </div>
      </header>
      <div key={n} className="yr-world" aria-hidden="true">
        {photo && <img className="yr-print" src={photo.src} alt="" />}
        {scene && <img src={imageURL(scene)} alt="" />}
      </div>
      {origin === 7 && n === 8 && <Waterline />}
      <main
        className="yr-frame"
        ref={frame}
        onWheel={(e) => {
          if (!e.ctrlKey) move(e.deltaY);
        }}
        onTouchStart={(e) => {
          touch.current = e.touches[0].clientY;
        }}
        onTouchEnd={(e) => {
          const dy = touch.current - e.changedTouches[0].clientY;
          if (Math.abs(dy) > 55) move(dy);
        }}
      >
        <div key={n} className="yr-slide" aria-live="polite">
          <Story n={n} zh={zh} show={open} go={go} />
        </div>
        {photo && <FieldPhoto key={photo.place} photo={photo} zh={zh} />}
      </main>
      <aside>
        {chapters.map((c, i) => (
          <button
            key={i}
            className={i === n ? 'current' : ''}
            aria-label={c[zh ? 0 : 1]}
            title={c[zh ? 0 : 1]}
            onClick={() => go(i)}
          />
        ))}
      </aside>
      <footer>
        <div>
          <b>{pad(n + 1)}</b>
          <i />
          {chapters.length}
        </div>
        <button onClick={() => open('credits')}>
          {scene ? '© ' + photos.find((p) => p[0] === scene)?.[2] + ' · ' : ''}
          {t('图源与说明', 'Credits')}
        </button>
        <div className="yr-arrows">
          <button
            disabled={!n}
            aria-label={t('上一页', 'Previous')}
            onClick={() => go(n - 1)}
          >
            ↑
          </button>
          <button
            aria-label={t(
              isLast ? '重新回顾' : '下一页',
              isLast ? 'Replay' : 'Next'
            )}
            onClick={() => go((n + 1) % chapters.length)}
          >
            {isLast ? '↺' : '↓'}
          </button>
        </div>
      </footer>
      <dialog
        ref={dialog}
        onCancel={() => open(null)}
        onClick={(e) => {
          if (e.target === dialog.current) open(null);
        }}
        aria-label={t('年报详情', 'Review details')}
      >
        <div className="yr-sheet">
          <button
            className="yr-close"
            aria-label={t('关闭', 'Close')}
            onClick={() => open(null)}
          >
            ×
          </button>
          {panel === 'menu' ? (
            <>
              <small>GUXIANG / INDEX</small>
              <nav>
                {chapters.map((c, i) => (
                  <button
                    key={i}
                    aria-current={i === n ? 'step' : undefined}
                    onClick={() => go(i)}
                  >
                    <em>{pad(i + 1)}</em>
                    {c[zh ? 0 : 1]}
                  </button>
                ))}
              </nav>
            </>
          ) : panel === 'credits' ? (
            <>
              <small>GUXIANG / 2026</small>
              <h2>{t('记录与摄影', 'Notes & credits')}</h2>
              <p>
                {t('记录截至', 'Records through')} {date(year[year.length - 1])}{' '}
                · Garmin / Strava
              </p>
              <p>
                {t(
                  '按活动当地日期计数。已排除交通与核对过的重复项，跑步和越野分开统计，虚拟爬升不计入户外爬升。温度为 Open-Meteo 历史估算。',
                  'Local dates. Reviewed duplicates and transport excluded. Road and trail are separate. Ascent excludes virtual rides. Temperatures are historical Open-Meteo estimates.'
                )}
              </p>
              <p>
                {t(
                  '两年对比采用各年普通跑步中已记录的最快分段。分段可能出自更长的跑步，缺少分段数据的活动只计入运动量。',
                  'The comparison uses the fastest recorded road running splits in each year. These can come from longer runs. Runs without split data count toward volume only.'
                )}
              </p>
              <p>
                {t(
                  '川西自驾的日期、里程与路线来自 FIT 记录，定位中断处留白。自驾不计入运动统计。',
                  'The drive is based on a FIT recording. GPS gaps are left open. Driving is excluded from training totals.'
                )}
              </p>
              <p>
                {t(
                  '雨崩、凯乐石100、川西和麦理浩径的照片由本人提供。赛事摄影署名见原图。',
                  'Personal photos from Yubeng, KAILAS 100, western Sichuan and the MacLehose Trail. See the race photo for credits.'
                )}
              </p>
              <p>
                {t(
                  '下列配图来自 Wikimedia Commons，按屏幕裁切并叠加暗色。星空与泳池为氛围配图，并非活动现场。',
                  'The following photos are from Wikimedia Commons, displayed cropped and shaded. Night and pool scenes are illustrative.'
                )}
              </p>
              <p>
                {t(
                  '五台山地形以公开高程数据绘制，等高距 200 米。五台山山脊为当地风光配图。',
                  'Mount Wutai terrain uses 200 m contours. The ridge photo illustrates the area.'
                )}{' '}
                <a
                  href="https://registry.opendata.aws/terrain-tiles/"
                  target="_blank"
                  rel="noreferrer"
                >
                  Mapzen Terrain Tiles
                </a>{' '}
                ·{' '}
                <a
                  href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md"
                  target="_blank"
                  rel="noreferrer"
                >
                  USGS / SRTM · Mapzen
                </a>
              </p>
              {photos.map(([id, file, author, license, lic]) => (
                <p key={id}>
                  <a
                    href={'https://commons.wikimedia.org/wiki/File:' + file}
                    target="_blank"
                    rel="noreferrer"
                  >
                    {file.replaceAll('_', ' ')} ↗
                  </a>
                  <br />
                  {author} ·{' '}
                  {lic ? (
                    <a
                      href={'https://creativecommons.org/licenses/' + lic + '/'}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {license}
                    </a>
                  ) : (
                    license
                  )}
                </p>
              ))}
            </>
          ) : (
            panel && (
              <>
                <small>
                  {date(panel)} / {clock(panel)}
                </small>
                <h2>{panel.name}</h2>
                <div style={{ color: color(panel) }}>
                  <Route a={panel} />
                  <Elevation a={panel} />
                </div>
                <p>
                  {km(panel.distance)} km · {panel.moving_time.split('.')[0]}
                  {panel.elevation_gain
                    ? ' · ↑ ' + whole(panel.elevation_gain) + ' m'
                    : ''}
                </p>
                <p>
                  {weather(panel)}
                  {panel.average_heartrate
                    ? (weather(panel) ? ' · ' : '') +
                      whole(panel.average_heartrate) +
                      ' bpm'
                    : ''}
                </p>
                <Link to={'/#run_' + panel.run_id}>
                  {t('在主页查看记录', 'View in dashboard')} ↗
                </Link>
              </>
            )
          )}
        </div>
      </dialog>
    </div>
  );
}
