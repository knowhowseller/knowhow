export function parseDateOnlyToUTC(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

export function startOfUtcDay(date: Date) {
  const copy = new Date(date);
  copy.setUTCHours(0, 0, 0, 0);
  return copy;
}

export function startOfWeekUTC(date: Date) {
  const utcDay = date.getUTCDay() || 7;
  const start = startOfUtcDay(date);
  start.setUTCDate(start.getUTCDate() - (utcDay - 1));
  return start;
}

export function endOfWeekUTC(date: Date) {
  const start = startOfWeekUTC(date);
  const end = new Date(start);
  end.setUTCDate(start.getUTCDate() + 7);
  return end;
}
