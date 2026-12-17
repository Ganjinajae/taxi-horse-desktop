const two = (n: number): string => String(n).padStart(2, '0')

/** Time since `startedAt`, as 00:00, then 0:00:00 past an hour. */
export const elapsed = (startedAt: number, now: number): string => {
  const s = Math.max(0, Math.floor((now - startedAt) / 1000))
  const clock = `${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`
  return s < 3600 ? clock : `${Math.floor(s / 3600)}:${clock}`
}
