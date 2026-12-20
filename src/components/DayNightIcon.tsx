import { Moon, Sun } from "lucide-react";

/** Sol de día, luna de noche (según la hora local de la ciudad). Toma el color del texto. */
export function DayNightIcon({ isDay }: { isDay: boolean }) {
  return isDay ? <Sun size={14} aria-label="Día" /> : <Moon size={14} aria-label="Noche" />;
}
