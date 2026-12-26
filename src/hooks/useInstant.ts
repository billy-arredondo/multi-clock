import { useEffect, useState } from "react";
import { useClock } from "../store";

/** Instante que se muestra: el fijado, o la hora actual actualizada cada segundo. */
export function useInstant() {
  const fixed = useClock((s) => s.fixed);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    if (fixed !== null) return;
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [fixed]);

  return fixed ?? now;
}
