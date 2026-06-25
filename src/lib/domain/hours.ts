/**
 * Work-log hours, ported from legacy/lib/hours_calculator.rb.
 *
 * Whole hours plus the leftover minutes rounded into quarter-hour buckets:
 *   0      -> 0.00
 *   1..29  -> 0.25
 *   30..44 -> 0.50
 *   45..59 -> 0.75
 *
 * NOTE: the Rails version used `quarter < 59`, so a 59-minute remainder fell
 * through every branch and (incorrectly) added 59 to the total. That was a bug;
 * we bucket 45..59 -> 0.75 here. This rounding policy is billing-sensitive — if
 * you want different thresholds (e.g. round 30..59 -> 1.0), change ROUNDING.
 */

interface RoundingBucket {
  /** inclusive lower bound of leftover minutes */
  from: number
  /** the quarter-hour value to add */
  value: number
}

export const ROUNDING: RoundingBucket[] = [
  { from: 45, value: 0.75 },
  { from: 30, value: 0.5 },
  { from: 1, value: 0.25 },
  { from: 0, value: 0 },
]

function roundRemainder(minutes: number): number {
  for (const bucket of ROUNDING) {
    if (minutes >= bucket.from) return bucket.value
  }
  return 0
}

/**
 * Billable hours between two instants, rounded to the nearest quarter hour per
 * ROUNDING. Returns 0 for non-positive or invalid ranges.
 */
export function calculateHours(startAt: Date, endAt: Date): number {
  const ms = endAt.getTime() - startAt.getTime()
  if (!Number.isFinite(ms) || ms <= 0) return 0

  const totalMinutes = Math.floor(ms / 60_000)
  const wholeHours = Math.floor(totalMinutes / 60)
  const remainder = totalMinutes % 60

  return wholeHours + roundRemainder(remainder)
}
