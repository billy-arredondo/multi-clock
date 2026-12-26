import { countryOf } from "../lib/country";

interface Props {
  tz: string;
}

/** Bandera del país de una zona horaria. Se dibuja con SVG (flag-icons) porque Windows no muestra banderas emoji. */
export function Flag({ tz }: Props) {
  const code = countryOf(tz);
  if (!code) return null;
  return <span className={`fi fi-${code.toLowerCase()}`} style={{ borderRadius: 2 }} aria-hidden />;
}
