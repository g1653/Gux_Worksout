import { useEffect, useRef, useState } from 'react';
import { wt } from './data';
import { profile, skyline } from './Visuals';

// Keep the final value accessible and respect the OS motion preference.
export function Count({ value }: { value: string | number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const text = String(value);
  useEffect(() => {
    const el = ref.current;
    if (
      !el ||
      !/^\d[\d,]*(\.\d+)?$/.test(text) ||
      matchMedia('(prefers-reduced-motion: reduce)').matches
    )
      return;
    const end = Number(text.replaceAll(',', ''));
    const digits = text.split('.')[1]?.length || 0;
    const format = new Intl.NumberFormat('en-US', {
      minimumFractionDigits: digits,
      maximumFractionDigits: digits,
      useGrouping: text.includes(','),
    });
    const start = performance.now();
    let frame = 0;
    function tick(now: number) {
      const t = Math.max(0, Math.min(1, (now - start) / 930));
      if (el)
        el.textContent =
          t === 1 ? text : format.format(end * (1 - (1 - t) ** 3));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [text]);
  return (
    <span aria-label={text}>
      <span ref={ref} aria-hidden="true">
        {text}
      </span>
    </span>
  );
}

// Carry the three-day elevation profile into the first ripple of the swim page.
export function Waterline() {
  const [ridge, setRidge] = useState('');
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let live = true;
    Promise.all(wt.map((a) => profile(a.run_id))).then((days) => {
      const samples = days.flat();
      if (!live || samples.length < 2) return;
      const heights = Array.from(
        { length: 161 },
        (_, i) => samples[Math.round(((samples.length - 1) * i) / 160)]
      );
      setRidge(skyline(heights, 1000, 160));
    });
    return () => {
      live = false;
    };
  }, []);
  if (!ridge) return null;
  const wave = Array.from(
    { length: 161 },
    (_, i) =>
      (i ? 'L' : 'M') +
      i * 6.25 +
      ',' +
      (81 + 6 * Math.sin((i * Math.PI) / 20)).toFixed(1)
  ).join('');
  return (
    <svg
      className="yr-waterline"
      viewBox="0 0 1000 160"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <path d={ridge + 'V160H0Z'} fill="currentColor" opacity=".12">
        <animate
          attributeName="d"
          to={wave + 'V160H0Z'}
          dur=".85s"
          fill="freeze"
        />
      </path>
      <path
        d={ridge}
        stroke="currentColor"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
        fill="none"
      >
        <animate attributeName="d" to={wave} dur=".85s" fill="freeze" />
      </path>
    </svg>
  );
}
