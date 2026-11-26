'use client';

import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { PriceSummary } from '@/lib/products/priceHistory';
import styles from './PriceHistory.module.css';

const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dayLabel = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
const shortDay = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });

const HEIGHT = 180;
const PAD = { top: 14, right: 16, bottom: 26, left: 56 };
const toTime = (day: string) => Date.parse(`${day}T00:00:00Z`);

/** Days of history needed before we call a price "the lowest we've tracked". */
const MIN_DAYS_FOR_VERDICT = 7;

export default function PriceHistory({ summary, currentPrice }: { summary: PriceSummary; currentPrice: number }) {
  const { points, lowest, highest, since, atLowest } = summary;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.round(entry.contentRect.width)));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const trackedDays = Math.max(1, Math.floor((Date.now() - toTime(since)) / 86_400_000) + 1);
  const lowestDay = points.find((p) => p.price === lowest)?.day;

  const geometry = useMemo(() => {
    if (width === 0 || points.length < 2) return null;
    const t0 = toTime(points[0].day);
    const t1 = toTime(points[points.length - 1].day);
    const spread = highest - lowest;
    const lo = Math.max(0, lowest - (spread || lowest * 0.1) * 0.25);
    const hi = highest + (spread || highest * 0.1) * 0.25;
    const plotW = width - PAD.left - PAD.right;
    const plotH = HEIGHT - PAD.top - PAD.bottom;
    const x = (day: string) => PAD.left + (t1 === t0 ? plotW : ((toTime(day) - t0) / (t1 - t0)) * plotW);
    const y = (price: number) => PAD.top + (1 - (price - lo) / (hi - lo)) * plotH;
    const xy = points.map((p) => ({ ...p, x: x(p.day), y: y(p.price) }));
    // Step line: a price holds until the next observation.
    let d = `M${xy[0].x},${xy[0].y}`;
    for (let i = 1; i < xy.length; i++) d += `H${xy[i].x}V${xy[i].y}`;
    // Whole-dollar ticks unless the range is too narrow for them to differ.
    const whole = hi - lo >= 4;
    const ticks = [hi, (hi + lo) / 2, lo].map((v) => {
      const value = whole ? Math.round(v) : v;
      return { v: value, y: y(value), label: whole ? `$${value.toLocaleString('en-US')}` : money.format(value) };
    });
    return { xy, d, ticks, baseline: PAD.top + plotH };
  }, [width, points, lowest, highest]);

  const pick = (event: PointerEvent<SVGSVGElement>) => {
    if (!geometry) return;
    const box = event.currentTarget.getBoundingClientRect();
    const px = event.clientX - box.left;
    let best = 0;
    geometry.xy.forEach((p, i) => {
      if (Math.abs(p.x - px) < Math.abs(geometry.xy[best].x - px)) best = i;
    });
    setActive(best);
  };

  const onKey = (event: KeyboardEvent<SVGSVGElement>) => {
    if (!geometry) return;
    const last = geometry.xy.length - 1;
    if (event.key === 'ArrowLeft') setActive((i) => Math.max(0, (i ?? last) - 1));
    else if (event.key === 'ArrowRight') setActive((i) => Math.min(last, (i ?? -1) + 1));
    else return;
    event.preventDefault();
  };

  let verdict: string;
  if (trackedDays < MIN_DAYS_FOR_VERDICT) {
    verdict = `We started tracking this price on ${dayLabel.format(toTime(since))}. The chart fills in as we re-check it every day.`;
  } else if (atLowest) {
    verdict = `${money.format(currentPrice)} is the lowest price we've tracked in the last ${trackedDays} days.`;
  } else {
    verdict = `${money.format(currentPrice - lowest)} above the lowest price we've tracked (${money.format(lowest)}${
      lowestDay ? ` on ${dayLabel.format(toTime(lowestDay))}` : ''
    }).`;
  }

  const point = active !== null && geometry ? geometry.xy[active] : null;

  return (
    <section className={styles.section} aria-labelledby="price-history-title">
      <h2 id="price-history-title">Price history</h2>
      <p className={styles.verdict}>
        {atLowest && trackedDays >= MIN_DAYS_FOR_VERDICT && <span className={styles.badge}>Lowest tracked</span>}
        {verdict}
      </p>

      <dl className={styles.stats}>
        <div>
          <dt>Now</dt>
          <dd>{money.format(currentPrice)}</dd>
        </div>
        <div>
          <dt>Lowest tracked</dt>
          <dd>{money.format(lowest)}</dd>
        </div>
        <div>
          <dt>Highest tracked</dt>
          <dd>{money.format(highest)}</dd>
        </div>
        <div>
          <dt>Tracking since</dt>
          <dd>{shortDay.format(toTime(since))}</dd>
        </div>
      </dl>

      {points.length >= 2 && (
        <div ref={wrapRef} className={styles.chart}>
          {geometry && (
            <svg
              width={width}
              height={HEIGHT}
              role="img"
              aria-label={`Price from ${dayLabel.format(toTime(points[0].day))} to ${dayLabel.format(
                toTime(points[points.length - 1].day)
              )}: lowest ${money.format(lowest)}, highest ${money.format(highest)}. Use the arrow keys to read each day.`}
              tabIndex={0}
              onPointerMove={pick}
              onPointerLeave={() => setActive(null)}
              onKeyDown={onKey}
              onBlur={() => setActive(null)}
            >
              {geometry.ticks.map((tick) => (
                <g key={tick.v}>
                  <line className={styles.grid} x1={PAD.left} x2={width - PAD.right} y1={tick.y} y2={tick.y} />
                  <text className={styles.axis} x={PAD.left - 8} y={tick.y} textAnchor="end" dominantBaseline="middle">
                    {tick.label}
                  </text>
                </g>
              ))}
              <text className={styles.axis} x={PAD.left} y={HEIGHT - 6}>
                {shortDay.format(toTime(points[0].day))}
              </text>
              <text className={styles.axis} x={width - PAD.right} y={HEIGHT - 6} textAnchor="end">
                {shortDay.format(toTime(points[points.length - 1].day))}
              </text>

              <path className={styles.line} d={geometry.d} />

              {point && (
                <>
                  <line className={styles.crosshair} x1={point.x} x2={point.x} y1={PAD.top} y2={geometry.baseline} />
                  <circle className={styles.dot} cx={point.x} cy={point.y} r={5} />
                </>
              )}
            </svg>
          )}
          {point && (
            <div
              className={styles.tooltip}
              style={{ left: Math.min(Math.max(point.x, 70), width - 70), top: Math.max(point.y - 12, 0) }}
              aria-live="polite"
            >
              <strong>{money.format(point.price)}</strong>
              <span>{dayLabel.format(toTime(point.day))}</span>
            </div>
          )}
        </div>
      )}

      {points.length >= 2 && (
        <details className={styles.table}>
          <summary>Show price table</summary>
          <table>
            <thead>
              <tr>
                <th scope="col">Date</th>
                <th scope="col">Price</th>
              </tr>
            </thead>
            <tbody>
              {[...points].reverse().map((p) => (
                <tr key={p.day}>
                  <td>{dayLabel.format(toTime(p.day))}</td>
                  <td>{money.format(p.price)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
  );
}
