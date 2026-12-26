// Funciones puras para trabajar con zonas horarias. No dependen de React.

export interface City {
  name: string;
  tz: string; // zona IANA, ej. "Europe/Madrid"
}

export const MINUTE = 60_000;
export const DAY_MINUTES = 1440;

const pad = (n: number) => String(n).padStart(2, "0");

/** Fecha y hora "de pared" de un instante en una zona. */
export function parts(ts: number, tz: string) {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
  const o: Record<string, string> = {};
  for (const p of f.formatToParts(new Date(ts))) o[p.type] = p.value;
  return { y: +o.year, mo: +o.month, d: +o.day, h: +o.hour, mi: +o.minute, s: +o.second };
}

/** Desfase de la zona respecto a UTC en ese instante (ms). */
export function offsetMs(ts: number, tz: string) {
  const p = parts(ts, tz);
  return Date.UTC(p.y, p.mo - 1, p.d, p.h, p.mi, p.s) - Math.floor(ts / 1000) * 1000;
}

/** Hora local de una zona -> instante UTC (maneja el horario de verano). */
export function wallToInstant(y: number, mo: number, d: number, h: number, mi: number, tz: string) {
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const first = guess - offsetMs(guess, tz);
  return guess - offsetMs(first, tz);
}

/** Minutos transcurridos desde la medianoche local de la zona (0–1439). */
export function minutesOfDay(ts: number, tz: string) {
  const p = parts(ts, tz);
  return p.h * 60 + p.mi;
}

/** Número de día (para comparar si dos ciudades están en el mismo día). */
export function dayNumber(ts: number, tz: string) {
  const p = parts(ts, tz);
  return Math.floor(Date.UTC(p.y, p.mo - 1, p.d) / 86_400_000);
}

/** Ej. "UTC+2", "UTC−5", "UTC+5:30". */
export function offsetLabel(ts: number, tz: string) {
  const m = Math.round(offsetMs(ts, tz) / MINUTE);
  const a = Math.abs(m);
  const minutes = a % 60 ? ":" + pad(a % 60) : "";
  return `UTC${m < 0 ? "−" : "+"}${Math.floor(a / 60)}${minutes}`;
}

/** Diferencia de horas de una zona respecto a la de referencia: "+8 h", "−5:30 h"; "" si es la misma hora. */
export function diffLabel(ts: number, tz: string, refTz: string) {
  const m = Math.round((offsetMs(ts, tz) - offsetMs(ts, refTz)) / MINUTE);
  if (m === 0) return "";
  const a = Math.abs(m);
  const minutes = a % 60 ? ":" + pad(a % 60) : "";
  return `${m < 0 ? "−" : "+"}${Math.floor(a / 60)}${minutes} h`;
}

/** Formato para <input type="datetime-local">: "2027-07-01T23:30". */
export function toInputValue(ts: number, tz: string) {
  const p = parts(ts, tz);
  return `${p.y}-${pad(p.mo)}-${pad(p.d)}T${pad(p.h)}:${pad(p.mi)}`;
}

/** Valor de <input type="datetime-local"> interpretado en la zona tz -> instante. */
export function fromInputValue(value: string, tz: string) {
  const [date, time] = value.split("T");
  const [y, mo, d] = date.split("-").map(Number);
  const [h, mi] = time.split(":").map(Number);
  return wallToInstant(y, mo, d, h, mi, tz);
}

export function isValidTimeZone(tz: string) {
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

export const ALL_TIMEZONES: string[] = Intl.supportedValuesOf("timeZone");

export function defaultCityName(tz: string) {
  return tz.split("/").pop()!.replace(/_/g, " ");
}

export const pad2 = pad;

/** Texto sobre la diferencia de días respecto a la ciudad de referencia ("" si es el mismo día). */
export function dayDiffLabel(dayDiff: number) {
  if (dayDiff === 0) return "";
  if (dayDiff === 1) return "Un día después";
  if (dayDiff === -1) return "Un día antes";
  return `${dayDiff > 0 ? "+" : ""}${dayDiff} días`;
}
