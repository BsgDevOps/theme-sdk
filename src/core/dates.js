function parse(s, endOfDay) {
  if (!s) return null;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (m) {
    const d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (endOfDay) d.setHours(23, 59, 59, 999);
    return d;
  }
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

/** true si `now` esta dentro de [start, end]. Fechas YYYY-MM-DD en hora local; fin inclusivo. */
export function inWindow(start, end, now = new Date()) {
  const a = parse(start, false);
  const b = parse(end, true);
  if (a && now < a) return false;
  if (b && now > b) return false;
  return true;
}
