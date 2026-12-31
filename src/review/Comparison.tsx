import { useState } from 'react';
import {
  type A,
  colors,
  days,
  hours,
  km,
  last,
  md,
  ofType,
  runs,
  sportName,
  time,
  year,
} from './data';
import { compareYears, percentChange } from './compareYears';
import { Count } from './Motion';

const { efforts, sports } = compareYears(last, year);
const metrics = ['distance', 'count', 'seconds'] as const;
const oldDays = days(ofType('Run', last)),
  newDays = days(runs);

export function Comparison({
  zh,
  show,
}: {
  zh: boolean;
  show: (a: A) => void;
}) {
  const t = (cn: string, en: string) => (zh ? cn : en);
  const [distance, pick] = useState('5K');
  const [metric, choose] = useState<(typeof metrics)[number]>('distance');
  const best = efforts.find((e) => e.key === distance) ?? efforts[0];
  const unit = {
    distance: t('里程 / km', 'Distance / km'),
    count: t('次数', 'Sessions'),
    seconds: t('时长', 'Time'),
  };
  const format = (value: number) =>
    metric === 'distance'
      ? km(value)
      : metric === 'seconds'
        ? hours(value)
        : String(value);
  return (
    <div className="yr-split yr-compare">
      <section className="yr-copy">
        <small className="yr-tag">
          2025 → 2026 / {t('普通跑步 · 年度最佳分段', 'BEST ROAD RUN SPLITS')}
        </small>
        {best && (
          <>
            <h1 key={best.key}>
              {zh
                ? parseInt(best.key) +
                  ' 公里，' +
                  (best.saved > 0 ? '快了' : best.saved < 0 ? '慢了' : '持平')
                : best.key +
                  ' · ' +
                  (best.saved > 0
                    ? 'faster by'
                    : best.saved < 0
                      ? 'slower by'
                      : 'no change')}
              {best.saved !== 0 && (
                <strong>
                  <Count value={Math.abs(best.saved)} />
                  <em>{t('秒', 's')}</em>
                </strong>
              )}
            </h1>
            <div
              className="yr-tabs"
              role="group"
              aria-label={t('切换分段距离', 'Split distance')}
            >
              {efforts.map((e) => (
                <button
                  key={e.key}
                  aria-pressed={e === best}
                  onClick={() => pick(e.key)}
                >
                  {parseInt(e.key)} km
                </button>
              ))}
            </div>
            <div className="yr-clocks">
              {[best.before, best.after].map(({ time: seconds, activity }) => (
                <button key={activity.run_id} onClick={() => show(activity)}>
                  <small>
                    {activity.start_date_local.slice(0, 4)}.{md(activity)} ↗
                  </small>
                  <b>{time(seconds)}</b>
                </button>
              ))}
            </div>
          </>
        )}
        <p>
          {best?.key === '10K' &&
          best.before.time >= 3000 &&
          best.after.time < 3000
            ? t(
                '今年，10 公里跑进了 50 分钟。',
                'This year I broke 50 minutes for 10K.'
              )
            : t(
                `去年跑了 ${oldDays} 天，今年跑了 ${newDays} 天。`,
                `I ran on ${oldDays} days last year and ${newDays} this year.`
              )}
        </p>
      </section>
      <section
        className="yr-volume"
        aria-label={t('五项运动年度对比', 'Five sports year over year')}
      >
        <div
          className="yr-tabs"
          role="group"
          aria-label={t('对比指标', 'Compare by')}
        >
          {metrics.map((m) => (
            <button
              key={m}
              aria-pressed={m === metric}
              onClick={() => choose(m)}
            >
              {unit[m]}
            </button>
          ))}
        </div>
        <table>
          <thead>
            <tr>
              <th>{t('运动项目', 'Sport')}</th>
              <th>2025</th>
              <th>2026</th>
              <th>{t('同比', 'Change')}</th>
            </tr>
          </thead>
          <tbody key={metric}>
            {sports.map(({ type, before, after }) => {
              const a = before[metric],
                b = after[metric],
                max = Math.max(1, a, b);
              return (
                <tr key={type}>
                  <th scope="row">
                    {type === 'Ride'
                      ? t('户外骑行', 'Outdoor ride')
                      : sportName(type, zh)}
                  </th>
                  <td>{format(a)}</td>
                  <td>{format(b)}</td>
                  <td style={{ color: b > a ? colors[type] : 'var(--muted)' }}>
                    {percentChange(a, b)}
                    <div className="yr-pair" aria-hidden="true">
                      <i style={{ width: (100 * a) / max + '%' }} />
                      <i
                        style={{
                          width: (100 * b) / max + '%',
                          background: colors[type],
                        }}
                      />
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <div className="yr-legend">
          <span>2025</span>
          <span>2026</span>
          {t('各项目分别比较', 'Each sport has its own scale')}
        </div>
      </section>
    </div>
  );
}
