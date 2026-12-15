export const sportsSeatNumbers = text => String(text ?? '').normalize('NFKC').split(/[、,，\s]+/)
  .filter(token => /^\d+號?$/.test(token)).map(token => parseInt(token, 10)).filter(number => number > 0)

export const sportsLunchExcluded = events => new Set(events
  .filter(([name]) => /100|200|800|跳遠|鉛球|接力|個人/.test(name) && !/趣味/.test(name))
  .flatMap(row => row.slice(1, 3).flatMap(sportsSeatNumbers)))

export function sportsEntryCounts(events) {
  const counts = new Map()
  for (const event of events) {
    for (const seat of sportsLunchExcluded([event])) {
      counts.set(seat, (counts.get(seat) ?? 0) + 1)
    }
  }
  return counts
}
