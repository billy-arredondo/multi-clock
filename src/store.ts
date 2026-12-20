import { create } from "zustand";
import { persist } from "zustand/middleware";
import { minutesOfDay, type City } from "./lib/time";

const DEFAULT_CITIES: City[] = [
  { name: "PST", tz: "America/Los_Angeles" },
  { name: "Peru", tz: "America/Lima" },
  { name: "EST", tz: "America/New_York" },
  { name: "Buenos Aires", tz: "America/Argentina/Buenos_Aires" },
  { name: "Murcia", tz: "Europe/Madrid" },
];
const DEFAULT_REF_TZ = "Europe/Madrid";

export type ViewMode = "cards" | "list";

interface ClockState {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  controlsOpen: boolean; // panel de controles de tiempo desplegado o colapsado
  setControlsOpen: (open: boolean) => void;
  cities: City[];
  refTz: string; // ciudad de referencia (para comparar días y para el selector de fecha)
  fixed: number | null; // null = en vivo; número = instante fijado (ms)

  addCity: (city: City) => void;
  removeCity: (tz: string) => void;
  reorderCities: (fromTz: string, toTz: string) => void; // mueve fromTz a la posición de toTz
  sortCitiesByTime: (ts: number) => void; // ordena por hora local de menor a mayor
  setRefTz: (tz: string) => void;
  setFixed: (ts: number | null) => void;
}

export const useClock = create<ClockState>()(
  persist(
    (set) => ({
      viewMode: "list",
      setViewMode: (mode) => set({ viewMode: mode }),
      controlsOpen: false,
      setControlsOpen: (open) => set({ controlsOpen: open }),
      cities: DEFAULT_CITIES,
      refTz: DEFAULT_REF_TZ,
      fixed: null,

      addCity: (city) => set((s) => ({ cities: [...s.cities, city] })),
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
        set((s) => ({ cities: [...s.cities].sort((a, b) => minutesOfDay(ts, a.tz) - minutesOfDay(ts, b.tz)) })),
      setRefTz: (tz) => set({ refTz: tz }),
      setFixed: (ts) => set({ fixed: ts }),
    }),
    {
      name: "multi-clock",
      // Se guarda todo salvo la hora fijada.
      partialize: (s) => ({ cities: s.cities, refTz: s.refTz, viewMode: s.viewMode, controlsOpen: s.controlsOpen }),
    },
  ),
);
