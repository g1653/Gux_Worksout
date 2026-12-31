import { useRef, useState } from 'react';
import { type Trip, photoUrl, coverIndex } from './roadTrip';
import { pad } from './data';

const frames = [
  [
    '07.22  17:16',
    '无人机掌镜，我们四个终于同框了。',
    'The drone took this one. Finally, all four of us in frame.',
    '湖边的四人合影',
    'Four friends above a mountain lake',
  ],
  [
    '07.22  18:38',
    '一人一扇车门，这回连车也入镜了。',
    'One door each. Even the car made it into this one.',
    '四个人从橙色越野车里探出身来',
    'Four friends leaning out of an orange SUV',
  ],
  [
    '07.29  11:39',
    '一周后，还是这四个人。换了座山，下起了雨。',
    'A week later, the same four. A different mountain, in the rain.',
    '雨中站在雪山下的四个人',
    'Four friends below a snowy peak in the rain',
  ],
];
type Props = { trip: Trip; zh: boolean };

function TripMap({ trip, zh }: Props) {
  const view = useRef<HTMLDialogElement>(null);
  const [active, highlight] = useState(0);
  const title = zh ? '川西自驾路线' : 'Western Sichuan road trip';
  function draw(expanded: boolean) {
    return (
      <svg
        viewBox={trip.viewBox}
        role="img"
        aria-label={title}
        className="yr-trip-track"
      >
        <path
          d={trip.line}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.7"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {trip.stops.map(
          ({ point: [x, y], label: [tx, ty], compact, ...place }, i) => (
            <g
              key={place.zh}
              className={compact ? '' : 'yr-trip-extra'}
              data-active={expanded && i === active}
            >
              <line
                x1={x}
                y1={y}
                x2={tx}
                y2={ty}
                stroke="#bed0d9"
                strokeWidth="1"
                opacity=".72"
              />
              <circle
                cx={x}
                cy={y}
                r="10"
                fill="currentColor"
                className="yr-trip-halo"
              />
              <circle
                cx={x}
                cy={y}
                r="5"
                className="yr-trip-dot"
                strokeWidth="2"
              />
              <text x={tx} y={ty} textAnchor="middle" dy="0.35em">
                {zh ? place.zh : place.en}
              </text>
            </g>
          )
        )}
      </svg>
    );
  }
  return (
    <>
      <button
        className="yr-trip-map"
        aria-label={zh ? '放大川西自驾路线' : 'Enlarge the route map'}
        onClick={() => view.current?.showModal()}
      >
        {draw(false)}
        <span aria-hidden="true">⤢</span>
      </button>
      <dialog
        className="yr-lightbox yr-trip-view"
        aria-label={title}
        ref={view}
      >
        <button
          className="yr-close"
          aria-label={zh ? '关闭路线' : 'Close map'}
          onClick={() => view.current?.close()}
        >
          ×
        </button>
        <div className="yr-trip-atlas">{draw(true)}</div>
        <div className="yr-trip-itinerary">
          <small className="yr-tag">{trip.dates}</small>
          <h2>{title}</h2>
          <div>
            {trip.stops.map((place, i) => (
              <button
                key={place.zh}
                onClick={() => highlight(i)}
                aria-pressed={active === i}
              >
                <time>{place.date}</time>
                {zh ? place.zh : place.en}
              </button>
            ))}
          </div>
          <small>
            {zh
              ? '日期为轨迹首次进入标记周边 3 公里的当天。定位中断处留白。'
              : 'First GPS fix within 3 km of each pin. Gaps are left open.'}
          </small>
        </div>
      </dialog>
    </>
  );
}

export function RoadTrip({ trip, zh }: Props) {
  const [index, setIndex] = useState(coverIndex);
  const dialog = useRef<HTMLDialogElement>(null);
  const current = frames[index];
  const alt = current[zh ? 3 : 4];
  const step = (n: number) =>
    setIndex((prev) => (prev + n + frames.length) % frames.length);
  const previous = zh ? '上一张' : 'Previous photo';
  const next = zh ? '下一张' : 'Next photo';
  return (
    <section className="yr-trip">
      <div className="yr-trip-intro">
        <small className="yr-tag">{trip.dates} / ROAD TRIP</small>
        <h1>
          {zh ? '我们四个，' : 'Four friends.'}
          <br />
          {zh ? '自驾去川西。' : 'Western Sichuan.'}
        </h1>
        <div className="yr-trip-stats">
          <div>
            <b>{trip.km.toLocaleString('en-US')}</b> km
          </div>
          <div>
            <b>{trip.days}</b> {zh ? '天' : 'days'}
          </div>
        </div>
        <TripMap trip={trip} zh={zh} />
      </div>
      <div className="yr-trip-album">
        <button
          className="yr-trip-main"
          data-car={index === coverIndex}
          aria-label={(zh ? '放大照片 ' : 'Enlarge ') + alt}
          onClick={() => dialog.current?.showModal()}
        >
          <img key={index} src={photoUrl(index)} alt={alt} />
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            aria-hidden="true"
          >
            <path d="M4 10V4H10M14 4H20V10M20 14V20H14M10 20H4V14" />
          </svg>
        </button>
        <div className="yr-trip-note" aria-live="polite">
          <small>
            {pad(index + 1)} / {pad(frames.length)}
            <i />
            {current[0]}
          </small>
          <p>{current[zh ? 1 : 2]}</p>
        </div>
        <div
          className="yr-trip-roll"
          role="group"
          aria-label={zh ? '旅途合影' : 'Trip photos'}
        >
          {frames.map((f, i) => (
            <button
              key={f[0]}
              onClick={() => setIndex(i)}
              aria-pressed={i === index}
              aria-label={f[zh ? 3 : 4]}
            >
              <img src={photoUrl(i)} alt="" />
            </button>
          ))}
        </div>
      </div>
      <dialog
        ref={dialog}
        className="yr-lightbox yr-full-photo"
        aria-label={alt}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
            e.stopPropagation();
            e.preventDefault();
            step(e.key === 'ArrowLeft' ? -1 : 1);
          }
        }}
      >
        <img
          src={photoUrl(index)}
          alt={alt}
          onClick={() => dialog.current?.close()}
        />
        <div>
          <button aria-label={previous} onClick={() => step(-1)}>
            ‹
          </button>
          <span>
            {pad(index + 1)} / {pad(frames.length)}
          </span>
          <button aria-label={next} onClick={() => step(1)}>
            ›
          </button>
          <button
            aria-label={zh ? '关闭照片' : 'Close photo'}
            onClick={() => dialog.current?.close()}
          >
            ×
          </button>
        </div>
      </dialog>
    </section>
  );
}
