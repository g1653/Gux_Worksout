export type PaceTimeline = {
  metric?: string;
  moving_time?: number;
  bins?: [number, number, number | null, string][];
};

// Accumulate moving time only. Wall-clock timestamps still validate continuity.
export function estimate20K(
  distance: number,
  { metric, bins, moving_time }: PaceTimeline
) {
  if (distance < 20000 || metric !== 'pace' || !bins?.length) return;
  const points = [{ metres: 0, seconds: 0 }];
  let previousEnd = 0;
  for (const [start, end, pace, state] of bins) {
    if (start !== previousEnd || end <= start) return;
    previousEnd = end;
    if (state === 'paused' || state === 'unknown' || !pace || pace <= 0)
      continue;
    const prev = points[points.length - 1];
    const duration = end - start;
    points.push({
      metres: prev.metres + (1000 * duration) / pace,
      seconds: prev.seconds + duration,
    });
  }
  // Bin edges can straddle stops. Anchor both axes to the watch totals.
  const { metres: integrated, seconds: active } = points[points.length - 1];
  if (Math.abs(integrated / distance - 1) > 0.02) return;
  const scale = (moving_time ?? active) / active;
  if (!(scale > 0) || Math.abs(scale - 1) > 0.02) return;
  const target = integrated * (20000 / distance);
  let best = Infinity;
  // With piecewise constant speed an optimum touches a bin boundary at
  // either the start or the finish. Interpolate the other endpoint.
  for (const direction of [1, -1]) {
    if (direction < 0) points.reverse();
    let j = 1;
    for (const start of points) {
      const goal = start.metres + direction * target;
      while (j < points.length && direction * (points[j].metres - goal) < 0)
        j++;
      if (j === points.length) break;
      const a = points[j - 1],
        b = points[j];
      const ratio = (goal - a.metres) / (b.metres - a.metres);
      const end = a.seconds + ratio * (b.seconds - a.seconds);
      best = Math.min(best, Math.abs(end - start.seconds));
    }
  }
  return Number.isFinite(best) ? best * scale : undefined;
}
