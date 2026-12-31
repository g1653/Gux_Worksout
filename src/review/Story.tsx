import { RoadTrip } from './RoadTripPage';
import { archivePage, trip } from './roadTrip';
import { Comparison } from './Comparison';
import { Count } from './Motion';
import { Wutai } from './Wutai';
import { useState, type ReactNode } from 'react';
import {
  type A,
  year,
  last,
  days,
  stats,
  ofType,
  whole,
  km,
  time,
  hours,
  md,
  clock,
  total,
  gain,
  weather,
  color,
  rides,
  hainan,
  hikes,
  trails,
  yb,
  east,
  swims,
  runs,
  byDay,
  q4,
  records,
  finalRun,
  extraRun,
  through,
  crash,
  gallery,
  chapters,
} from './data';
import { parseMovingTime } from '@/components/Dashboard/hooks/useActivities';
import { Route, Diary, Atlas, Elevation, Mileage, HeartRate } from './Visuals';
import { Poster } from './Poster';

function Numbers({ items }: { items: [string | number, string][] }) {
  return (
    <div className="yr-numbers">
      {items.map(([n, label]) => (
        <div key={label}>
          <strong>
            <Count value={n} />
          </strong>
          <small>{label}</small>
        </div>
      ))}
    </div>
  );
}
function Choice({
  list,
  index,
  choose,
  show,
  labels,
}: {
  list: A[];
  index: number;
  choose: (i: number) => void;
  show: (a: A) => void;
  labels?: string[];
}) {
  const a = list[index];
  if (!a) return null;
  return (
    <div className="yr-choice">
      <button className="yr-detail" onClick={() => show(a)}>
        <Route a={a} />
        <small>
          ↗ {a.name} {km(a.distance)} km
        </small>
      </button>
      <div className="yr-tabs">
        {list.map((a, i) => (
          <button
            key={a.run_id}
            onClick={() => choose(i)}
            aria-pressed={index === i}
          >
            {labels?.[i] || md(a)}
          </button>
        ))}
      </div>
    </div>
  );
}
export function Story({
  n,
  zh,
  show,
  go,
}: {
  n: number;
  zh: boolean;
  show: (a: A) => void;
  go: (n: number) => void;
}) {
  const [idx, choose] = useState(0);
  const tr = (cn: string, en: string) => (zh ? cn : en);
  const title = chapters[n][zh ? 0 : 1];
  function split(
    eyebrow: string,
    heading: ReactNode,
    copy: ReactNode,
    art: ReactNode
  ) {
    return (
      <div className="yr-split">
        <section className="yr-copy">
          <small className="yr-tag">{eyebrow}</small>
          <h1>{heading}</h1>
          {copy}
        </section>
        <div className="yr-art">{art}</div>
      </div>
    );
  }
  function strip(items: A[], elevation = false) {
    return (
      <div className="yr-strip">
        {items.map((a, i) => (
          <button key={a.run_id} onClick={() => show(a)}>
            <small>{md(a)} ↗</small>
            <Route a={a} />
            <b>
              {n === 5 ? ['凯乐石100', '三峰大环', 'FUGA 延寿'][i] : clock(a)}
            </b>
            <strong>
              {km(a.distance)} <em>km</em>
            </strong>
            <span>↑ {whole(a.elevation_gain || 0)} m</span>
            {elevation && (
              <>
                <Elevation a={a} />
                <small>{weather(a)}</small>
              </>
            )}
          </button>
        ))}
      </div>
    );
  }
  if (n === archivePage - 1) return <RoadTrip trip={trip} zh={zh} />;
  switch (n) {
    case 0:
      return (
        <div className="yr-cover">
          <div className="yr-year">
            <small>YEAR IN MOTION</small>
            <h1>2026</h1>
          </div>
          <div className="yr-titling">
            <div>
              <h2>
                {zh ? (
                  <>
                    这一年，
                    <br />
                    换了几种方式出发。
                  </>
                ) : (
                  <>
                    One year.
                    <br />
                    Many ways to move.
                  </>
                )}
              </h2>
              <button className="yr-start" onClick={() => go(1)}>
                <span>↓</span>
                {tr('开始回顾', 'Explore')}
              </button>
            </div>
            <button
              aria-label={tr('三峰大环轨迹', 'Sanfeng route')}
              className="yr-cover-route"
              onClick={() => show(trails[1])}
            >
              <Route a={trails[1]} />
              <small>09.05 / {tr('三峰大环', 'SANFENG')} ↗</small>
            </button>
          </div>
        </div>
      );
    case 1: {
      const prev = total(ofType('Ride', last)),
        now = total(rides);
      return split(
        '01 / ON THE ROAD',
        zh ? (
          <>
            少骑了
            {Math.floor((prev - now) / 1e6) === 2
              ? '两千'
              : whole((prev - now) / 1000)}
            公里，
            <br />
            我去哪儿了？
          </>
        ) : (
          <>
            Where did those
            <br />
            {whole((prev - now) / 1000)} km go?
          </>
        ),
        <>
          <p>
            {tr(
              '去年，光是环海南那一趟，我就骑了',
              'Last year, riding around Hainan alone took me'
            )}{' '}
            {whole(hainan.distance / 1000)} km{tr('。', '.')}
          </p>
          <Numbers
            items={[
              [whole(prev / 1000), '2025 / km'],
              [whole(now / 1000), '2026 / km'],
            ]}
          />
        </>,
        <button className="yr-detail" onClick={() => show(hainan)}>
          <Route a={hainan} glow />
          <small>2025.01 / {tr('环海南骑行', 'HAINAN LOOP')} ↗</small>
        </button>
      );
    }
    case 2:
      return split(
        finalRun
          ? '02 / 365 DAYS'
          : tr('02 / 统计截至 ', '02 / THROUGH ') + through,
        <>
          <Count value={days(year)} /> <em>{tr('天', 'days')}</em>
        </>,
        <>
          <p>
            {tr('比去年多动了', 'Up from last year by')}{' '}
            {days(year) - days(last)} {tr('天。', 'days.')}
          </p>
          {stats.seconds > 100 * 3600 - 60 && stats.seconds < 100 * 3600 && (
            <small>
              {tr(
                '离 100 小时，就差不到一分钟。',
                'Less than a minute shy of 100 hours.'
              )}
            </small>
          )}
          <Numbers
            items={[
              [stats.count, tr('运动记录', 'Activities')],
              [hours(stats.seconds), tr('运动时间', 'Moving time')],
              [km(stats.distance), 'km'],
              [whole(stats.elevation), '↑ m'],
            ]}
          />
        </>,
        <Diary zh={zh} />
      );
    case 3:
      return split(
        '01.10 — 01.13 / YUBENG',
        zh ? (
          <>
            新年的第十天，
            <br />
            在雨崩。
          </>
        ) : (
          title
        ),
        <>
          <p>
            {tr(
              '从尼农走进下雨崩。两天后，去了神瀑。',
              'From Ninong to Lower Yubeng. Two days later, the Sacred Waterfall.'
            )}
          </p>
          <Numbers
            items={[
              [km(yb[idx].distance), 'km'],
              [whole(gain([yb[idx]])), '↑ m'],
            ]}
          />
          <Elevation key={idx} a={yb[idx]} />
        </>,
        <Choice list={yb} index={idx} choose={choose} show={show} />
      );
    case 4:
      return split(
        '03 / FIELD ATLAS',
        title,
        <>
          <p>
            {tr(
              '把北京缩小一点，才看得到山西。再缩小一点，川西、雨崩和香港也进了画面。',
              'Zoom out from Beijing to Shanxi, then further to western Sichuan, Yubeng and Hong Kong.'
            )}
          </p>
          <small>
            {tr(
              '点选地区，放大查看那天走过的路线',
              'Choose a region to explore its routes.'
            )}
          </small>
        </>,
        <Atlas zh={zh} show={show} />
      );
    case 5:
      return split(
        '04 / TRAIL RUNNING',
        zh ? (
          <>
            三次越野，
            <br />
            向上 {whole(gain(trails))} 米。
          </>
        ) : (
          title
        ),
        <>
          <p>
            {tr('三峰比凯乐石短了', 'Sanfeng was shorter by')}{' '}
            {km(trails[0].distance - trails[1].distance)} km{tr('，', ', ')}
            {tr('却多爬了', 'with an extra')}{' '}
            {whole(gain([trails[1]]) - gain([trails[0]]))} m{tr('。', '.')}
          </p>
          <Numbers
            items={[
              [km(total(trails)), 'km'],
              [whole(gain(trails)), '↑ m'],
            ]}
          />
          <p>
            {tr('从九月的', 'September to November')}{' '}
            {trails[1].temperature_max}°C {tr('跑到十一月的', '→')}{' '}
            {trails[2].temperature_min}°C{tr('。', '.')}
          </p>
        </>,
        strip(trails, true)
      );
    case 6:
      return split(
        '09.12 / DONGLING MOUNTAIN',
        clock(east),
        <>
          <p>
            {tr('有人这个时间刚睡。', 'Some people were just turning in.')}
            <br />
            {tr(
              '我这个时间，开始爬东灵山。',
              'I was heading up Mount Dongling.'
            )}
          </p>
          <Numbers
            items={[
              [km(east.distance), 'km'],
              [whole(gain([east])), '↑ m'],
            ]}
          />
          <small>{weather(east)}</small>
        </>,
        <button className="yr-detail" onClick={() => show(east)}>
          <Route a={east} glow />
          <small>↗ {tr('夜爬东灵山', 'NIGHT HIKE')}</small>
        </button>
      );
    case 7:
      return <Wutai zh={zh} show={show} />;
    case 8: {
      const june = byDay('06', swims),
        more = total(june) - total(ofType('Swim', last));
      return split(
        '05 / IN THE WATER',
        zh ? (
          <>
            这个夏天，
            <br />
            我去了水里。
          </>
        ) : (
          title
        ),
        <>
          <p>
            {tr(
              '六、七、八月，跑步那一栏空了。',
              'No road runs from June through August.'
            )}
            <br />
            {tr(
              '光是六月，我就比去年全年多游了',
              'June alone beat last year by'
            )}{' '}
            {whole(more)} m{tr('。', '.')}
          </p>
          <Numbers
            items={[
              [whole(total(swims)), 'm'],
              [swims.length, tr('次游泳', 'swims')],
            ]}
          />
        </>,
        <div className="yr-pool">
          <div>
            {swims.map((a, i) => (
              <button
                key={a.run_id}
                aria-label={a.name + ' ' + md(a)}
                aria-pressed={idx === i}
                onClick={() => choose(i)}
                onMouseEnter={() => choose(i)}
              >
                <span
                  style={{
                    height:
                      (a.distance / Math.max(...swims.map((x) => x.distance))) *
                        100 +
                      '%',
                  }}
                />
              </button>
            ))}
          </div>
          <button onClick={() => show(swims[idx])}>
            {md(swims[idx])} / {whole(swims[idx].distance)} m ↗
          </button>
        </div>
      );
    }
    case 9:
      return split(
        '06 / THREE RIDES',
        zh ? (
          <>
            自行车确实
            <br />
            吃灰了。
          </>
        ) : (
          title
        ),
        <>
          <p>
            {tr(
              '今年只出门骑了三次。',
              'I took it out just three times this year.'
            )}
            <br />
            {tr(
              '不过这灰没白掸，最短一趟也骑了',
              'After dusting it off, I rode at least'
            )}{' '}
            {km(Math.min(...rides.map((a) => a.distance)))} km{tr('。', '.')}
          </p>
          <Numbers
            items={[
              [
                km(total(rides) / rides.length),
                tr('平均每次 / km', 'km per ride'),
              ],
              [
                km(total(ofType('VirtualRide'))),
                tr('另有室内骑行 / km', 'Extra indoor km'),
              ],
            ]}
          />
        </>,
        strip(rides)
      );
    case 10: {
      const log = runs.filter((a) =>
        /^(康复|深圳恢复|体测|白浮泉|校园|5 ×|9 ×)/.test(a.name)
      );
      return split(
        '07 / TRAINING LOG',
        zh ? (
          <>
            从「康复」
            <br />
            到「间歇」
          </>
        ) : (
          title
        ),
        <p>
          {tr(
            '年初，我在给恢复跑编号。',
            'I started out numbering recovery runs.'
          )}
          <br />
          {tr(
            '年底，我在给间歇跑写配速。',
            'I finished writing paces for intervals.'
          )}
        </p>,
        <div className="yr-log">
          {log.map((a) => (
            <button key={a.run_id} onClick={() => show(a)}>
              <small>{md(a)}</small>
              <span>{a.name}</span>
              <em>↗</em>
            </button>
          ))}
        </div>
      );
    }
    case 11:
      return split(
        '12.31 / OLYMPIC FOREST PARK',
        zh ? (
          <>
            在奥森，
            <br />
            跑进 2027。
          </>
        ) : (
          <>
            Into 2027
            <br />
            at Olympic Forest Park
          </>
        ),
        <>
          <p>
            {finalRun && km(finalRun.distance) === '20.27'
              ? tr(
                  '今年最后一天，连公里数都挑好了。',
                  'I picked a very specific distance for December 31.'
                )
              : tr(
                  '跑完这一趟，2026 就收工了。',
                  'One last run to close out 2026.'
                )}
          </p>
          <div className="yr-plan">
            {finalRun ? (
              <>
                <button onClick={() => show(finalRun!)}>
                  {finalRun.name === '《2027》'
                    ? finalRun.name
                    : tr('奥森收官跑', 'Year-end run')}{' '}
                  · {km(finalRun.distance)} km ↗
                </button>
                <p>
                  {finalRun.moving_time.split('.')[0]} ·{' '}
                  {time(
                    Math.round(
                      (parseMovingTime(finalRun.moving_time) * 1000) /
                        finalRun.distance
                    )
                  )}{' '}
                  / km
                  {finalRun.average_heartrate
                    ? ' · ' + whole(finalRun.average_heartrate) + ' bpm'
                    : ''}
                </p>
                {weather(finalRun) && (
                  <small>
                    {weather(finalRun)} · ↑ {whole(gain([finalRun]))} m
                  </small>
                )}
              </>
            ) : (
              <>
                <b>{tr('奥森收官跑 · 已完成', 'Final run complete')}</b>
                <p>
                  {tr(
                    '等手表记录同步后，这一跑就计入全年。',
                    'Totals will include this run once the watch record arrives.'
                  )}
                </p>
              </>
            )}
          </div>
          {extraRun && (
            <button className="yr-encore" onClick={() => show(extraRun!)}>
              {tr('说好收工，结果又跑了 ', 'Then I went back for another ')}
              {whole(extraRun.distance)}
              {tr(' 米。', ' m.')} ↗
            </button>
          )}
          <Numbers
            items={[
              [
                km(total(runs)),
                finalRun
                  ? tr('全年跑步 / km', 'Road runs / km')
                  : tr('跑步截至 ', 'Runs through ') + through + ' / km',
              ],
              [km(total(q4)), tr('第四季度 / km', 'Q4 / km')],
            ]}
          />
        </>,
        <div className="yr-bests">
          {finalRun?.summary_polyline ? (
            <button className="yr-detail" onClick={() => show(finalRun!)}>
              <Route a={finalRun} glow />
            </button>
          ) : (
            <Mileage />
          )}
          <small>
            {tr('普通跑步 · 年度最佳分段', 'Road running · best efforts')}
          </small>
          <div>
            {records.map((r) => (
              <button key={r.key} onClick={() => show(r.activity!)}>
                <small>{r.key} ↗</small>
                <b>{time(r.time)}</b>
              </button>
            ))}
          </div>
        </div>
      );
    case 12:
      return split(
        '11.18 / ' + clock(crash[1]),
        title,
        <>
          <p>
            {tr(
              '这是我给当天第二条记录起的名字。',
              'That’s what I called my second run.'
            )}
            <br />
            {tr('然后又跑了', 'Then I ran another')} {km(crash[2].distance)} km
            {tr('。', '.')}
          </p>
          <Numbers
            items={[
              [km(total(crash)), tr('这天下午 / km', 'km that afternoon')],
              [
                time(
                  Math.round(
                    (parseMovingTime(crash[1].moving_time) * 1000) /
                      crash[1].distance
                  )
                ),
                tr('第二段配速 / km', 'Second run / km'),
              ],
            ]}
          />
        </>,
        <div className="yr-crash">
          <HeartRate a={crash[1]} zh={zh} />
          {crash.map((a) => (
            <button key={a.run_id} onClick={() => show(a)}>
              <Route a={a} />
              <div>
                <small>{clock(a)}</small>
                <b>{a.name} ↗</b>
              </div>
              <span>{km(a.distance)} km</span>
              <span>
                {a.average_heartrate
                  ? whole(a.average_heartrate) + ' bpm'
                  : '—'}
              </span>
            </button>
          ))}
        </div>
      );
    case 13:
      return <Comparison zh={zh} show={show} />;
    case archivePage: {
      const cold = hikes.find((a) => md(a) === '12.26');
      const wall = Array.from(
        { length: 24 },
        (_, i) => gallery[Math.round((i * (gallery.length - 1)) / 23)]
      );
      return split(
        '2019 — 2026 / ARCHIVE',
        title,
        <>
          <p>
            {tr(
              '主页上最早的那条线，只有',
              'The first route on this site was just'
            )}{' '}
            {km(gallery[0].distance)} km{tr('。', '.')}
            <br />
            {tr(
              '后来骑过环海南的公路，走过雨崩的雪山，也在麦理浩径停下来看海。',
              'Then I cycled around Hainan, hiked in Yubeng and stopped to watch the sea on the MacLehose Trail.'
            )}
          </p>
          <p>
            {tr(
              '有些路，明年还想再走一遍。',
              'Some trails are worth returning to.'
            )}
          </p>
          {cold && (
            <button onClick={() => show(cold)}>
              <small>
                12.26 {tr('昌平徒步', 'CHANGPING')} {cold.temperature_min} ℃ ↗
              </small>
            </button>
          )}
        </>,
        <div className="yr-wall">
          {wall.map((a) => (
            <button
              style={{ color: color(a) }}
              aria-label={a.name}
              key={a.run_id}
              onClick={() => show(a)}
            >
              <Route a={a} />
            </button>
          ))}
        </div>
      );
    }
    default:
      return split(
        chapters.length + ' / ' + chapters.length + '  GUXIANG',
        title,
        <>
          <p>
            {tr('这一年，换了几种方式出发。', 'One year. Many ways to move.')}
          </p>
          <button className="yr-replay" onClick={() => go(0)}>
            ↺ {tr('重新回顾', 'Play again')}
          </button>
        </>,
        <Poster zh={zh} />
      );
  }
}
