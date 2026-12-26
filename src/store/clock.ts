import { create } from "zustand";
import { persist } from "zustand/middleware";
import { dayNumber, DAY_MINUTES, minutesOfDay, type City } from "../lib/time";

/** Minutos de la fecha y hora local de una zona (incluye el día, para que "dom 01:55" quede después de "sáb 17:55"). */
const localMinutes = (ts: number, tz: string) => dayNumber(ts, tz) * DAY_MINUTES + minutesOfDay(ts, tz);

const DEFAULT_CITIES: City[] = [
  { name: "PST", tz: "America/Los_Angeles" },
  { name: "Peru", tz: "America/Lima" },
  { name: "EST", tz: "America/New_York" },
  { name: "Buenos Aires", tz: "America/Argentina/Buenos_Aires" },
  { name: "Murcia", tz: "Europe/Madrid" },
];
const DEFAULT_REF_TZ = "Europe/Madrid";

interface ClockState {
  controlsOpen: boolean; // panel de controles de tiempo desplegado o colapsado
  setControlsOpen: (open: boolean) => void;
  cities: City[];
  refTz: string; // ciudad de referencia (para comparar días y para el selector de fecha)
  fixed: number | null; // null = en vivo; número = instante fijado (ms)

  addCity: (city: City) => void;
  updateCity: (tz: string, city: City) => void; // reemplaza la ciudad con zona `tz` (nombre y/o zona nuevos)
  removeCity: (tz: string) => void;
  reorderCities: (fromTz: string, toTz: string) => void; // mueve fromTz a la posición de toTz
  sortCitiesByTime: (ts: number) => void; // ordena por hora local de menor a mayor
  setRefTz: (tz: string) => void;
  setFixed: (ts: number | null) => void;
}

export const useClock = create<ClockState>()(
  persist(
    (set) => ({
      controlsOpen: false,
      setControlsOpen: (open) => set({ controlsOpen: open }),
      cities: DEFAULT_CITIES,
      refTz: DEFAULT_REF_TZ,
      fixed: null,

      addCity: (city) => set((s) => ({ cities: [...s.cities, city] })),
      updateCity: (tz, city) =>
        set((s) => ({
          cities: s.cities.map((c) => (c.tz === tz ? city : c)),
          refTz: s.refTz === tz ? city.tz : s.refTz, // si era la referencia, sigue siéndolo
        })),
      removeCity: (tz) =>
        set((s) => {
          if (s.cities.length === 1) return s; // siempre queda al menos una
          const cities = s.cities.filter((c) => c.tz !== tz);
          return { cities, refTz: s.refTz === tz ? cities[0].tz : s.refTz };
        }),
      reorderCities: (fromTz, toTz) =>
        set((s) => {
          const from = s.cities.findIndex((c) => c.tz === fromTz);
          const to = s.cities.findIndex((c) => c.tz === toTz);
          if (from < 0 || to < 0 || from === to) return s;
          const cities = [...s.cities];
          cities.splice(to, 0, cities.splice(from, 1)[0]);
          return { cities };
        }),
      sortCitiesByTime: (ts) =>
        set((s) => ({ cities: [...s.cities].sort((a, b) => localMinutes(ts, a.tz) - localMinutes(ts, b.tz)) })),
      setRefTz: (tz) => set({ refTz: tz }),
      setFixed: (ts) => set({ fixed: ts }),
    }),
    {
      name: "multi-clock",
      // Se guarda todo salvo la hora fijada.
      partialize: (s) => ({ cities: s.cities, refTz: s.refTz, controlsOpen: s.controlsOpen }),
    },
  ),
);
