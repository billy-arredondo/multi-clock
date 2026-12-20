import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { City } from "./lib/time";

const DEFAULT_CITIES: City[] = [
  { name: "Spain", tz: "Europe/Madrid" },
  { name: "Peru", tz: "America/Lima" },
  { name: "Washington DC", tz: "America/New_York" },
];

export type ViewMode = "cards" | "list";

interface ClockState {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  cities: City[];
  refTz: string; // ciudad de referencia (para comparar días y para el selector de fecha)
  fixed: number | null; // null = en vivo; número = instante fijado (ms)

  addCity: (city: City) => void;
  removeCity: (tz: string) => void;
  setRefTz: (tz: string) => void;
  setFixed: (ts: number | null) => void;
}

export const useClock = create<ClockState>()(
  persist(
    (set) => ({
      viewMode: "cards",
      setViewMode: (mode) => set({ viewMode: mode }),
      cities: DEFAULT_CITIES,
      refTz: DEFAULT_CITIES[0].tz,
      fixed: null,

      addCity: (city) => set((s) => ({ cities: [...s.cities, city] })),
      removeCity: (tz) =>
        set((s) => {
          if (s.cities.length === 1) return s; // siempre queda al menos una
          const cities = s.cities.filter((c) => c.tz !== tz);
          return { cities, refTz: s.refTz === tz ? cities[0].tz : s.refTz };
        }),
      setRefTz: (tz) => set({ refTz: tz }),
      setFixed: (ts) => set({ fixed: ts }),
    }),
    {
      name: "multi-clock",
      // Se guardan ciudades, referencia y vista; la hora fijada no.
      partialize: (s) => ({ cities: s.cities, refTz: s.refTz, viewMode: s.viewMode }),
    },
  ),
);
