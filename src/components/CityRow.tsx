import { ActionIcon, Group, Paper, Text } from "@mantine/core";
import { Pencil, X } from "lucide-react";
import { useClock } from "../store";
import { DayNightIcon } from "./DayNightIcon";
import { Flag } from "./Flag";
import { dayDiffLabel, offsetLabel, pad2, parts, type City } from "../lib/time";

interface Props {
  city: City;
  ts: number;
  dayDiff: number; // días de diferencia respecto a la ciudad de referencia
  onEdit: () => void;
}

/** Fila compacta de una ciudad: poca altura y a todo el ancho. Un click la define como referencia. */
export function CityRow({ city, ts, dayDiff, onEdit }: Props) {
  const isRef = useClock((s) => s.refTz) === city.tz;
  const setRefTz = useClock((s) => s.setRefTz);
  const removeCity = useClock((s) => s.removeCity);

  const p = parts(ts, city.tz);
  const isDay = p.h >= 7 && p.h < 20;
  const date = new Intl.DateTimeFormat("es", {
    timeZone: city.tz,
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(ts));
  const rel = dayDiffLabel(dayDiff);

  return (
    <Paper
      withBorder
      radius="md"
      px="sm"
      py={6}
      onClick={() => setRefTz(city.tz)}
      style={{ cursor: "pointer", ...(isRef && { borderColor: "var(--mantine-color-blue-5)" }) }}
    >
      <Group justify="space-between" wrap="nowrap" gap="xs">
        <div style={{ minWidth: 0 }}>
          <Group gap={6} wrap="nowrap">
            <Flag tz={city.tz} />
            <Text fw={600} size="sm" truncate>
              {city.name}
            </Text>
            <DayNightIcon isDay={isDay} />
          </Group>
          <Text size="xs" c="dimmed" truncate>
            {offsetLabel(ts, city.tz)} · {date}
            {rel && (
              <Text span c="yellow">
                {" "}· {rel}
              </Text>
            )}
          </Text>
        </div>

        <Group gap={4} wrap="nowrap">
          <Text fz={24} fw={300} style={{ fontVariantNumeric: "tabular-nums" }}>
            {pad2(p.h)}:{pad2(p.mi)}
            <Text span fz={14} c="dimmed">
              :{pad2(p.s)}
            </Text>
          </Text>
          <ActionIcon
            variant="subtle"
            color="gray"
            title="Editar ciudad"
            aria-label="Editar ciudad"
            onClick={(e) => {
              e.stopPropagation(); // no cambiar la referencia al editar
              onEdit();
            }}
          >
            <Pencil size={16} />
          </ActionIcon>
          <ActionIcon
            variant="subtle"
            color="gray"
            aria-label="Quitar ciudad"
            onClick={(e) => {
              e.stopPropagation(); // no cambiar la referencia al quitar
              removeCity(city.tz);
            }}
          >
            <X size={16} />
          </ActionIcon>
        </Group>
      </Group>
    </Paper>
  );
}
