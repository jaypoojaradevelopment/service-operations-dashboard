export const fmt = (v: number | null, suffix = '', digits = 2) =>
  v === null ? '—' : `${v.toFixed(digits)}${suffix}`;
export const money = (v: number | null) => (v === null ? '—' : `$${v.toFixed(2)}`);
