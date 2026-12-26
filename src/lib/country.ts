import { getTimezone } from "countries-and-timezones";

/** Código ISO del país de una zona IANA ("Europe/Madrid" -> "ES"), o null si no tiene (ej. "Etc/UTC"). */
export function countryOf(tz: string): string | null {
  return getTimezone(tz)?.countries[0] ?? null;
}
