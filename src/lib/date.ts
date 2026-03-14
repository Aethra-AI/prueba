export function isValidDate(d: any): d is Date {
  return d instanceof Date && !isNaN(d.valueOf());
}

export function safeFormatDate(input: string | number | Date | null | undefined, locale = 'es-ES', opts?: Intl.DateTimeFormatOptions): string {
  if (!input) return '—';
  const d = input instanceof Date ? input : new Date(input);
  if (!isValidDate(d)) return '—';
  try {
    return d.toLocaleDateString(locale, opts);
  } catch {
    return '—';
  }
}

export function safeFormatDateTime(input: string | number | Date | null | undefined, locale = 'es-ES', opts?: Intl.DateTimeFormatOptions): string {
  if (!input) return '—';
  const d = input instanceof Date ? input : new Date(input);
  if (!isValidDate(d)) return '—';
  try {
    return d.toLocaleString(locale, opts);
  } catch {
    return '—';
  }
}


