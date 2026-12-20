import { ActionIcon, Card, Group, Text } from "@mantine/core";
import { X } from "lucide-react";
import { useClock } from "../store";
import { DayNightIcon } from "./DayNightIcon";
import { Flag } from "./Flag";
import { dayDiffLabel, offsetLabel, pad2, parts, type City } from "../lib/time";

interface Props {
  city: City;
  ts: number;
  dayDiff: number; // días de diferencia respecto a la ciudad de referencia
}

export function CityCard({ city, ts, dayDiff }: Props) {
  const isRef = useClock((s) => s.refTz) === city.tz;
  const setRefTz = useClock((s) => s.setRefTz);
  const removeCity = useClock((s) => s.removeCity);

  const p = parts(ts, city.tz);
  const isDay = p.h >= 7 && p.h < 20;
  const date = new Intl.DateTimeFormat("es", {
    timeZone: city.tz,
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(ts));

  return (
    // Hacer click en la tarjeta la define como ciudad de referencia.
    <Card
      withBorder
      radius="md"
      padding="md"
      onClick={() => setRefTz(city.tz)}
      style={{ cursor: "pointer", ...(isRef && { borderColor: "var(--mantine-color-blue-5)" }) }}
    >
      <Group justify="space-between" wrap="nowrap">
        <Group gap={6} wrap="nowrap">
          <Flag tz={city.tz} />
          <Text fw={600} truncate>
            {city.name}
          </Text>
          <DayNightIcon isDay={isDay} />
        </Group>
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

      <Text size="xs" c="dimmed">
        {city.tz} · {offsetLabel(ts, city.tz)}
      </Text>

      <Text fz={42} fw={300} mt="xs" style={{ fontVariantNumeric: "tabular-nums" }}>
        {pad2(p.h)}:{pad2(p.mi)}
        <Text span fz={20} c="dimmed">
          :{pad2(p.s)}
        </Text>
      </Text>

      <Text size="sm" c="dimmed">
        {date}
      </Text>
      <Text size="xs" c="yellow" mih={18}>
        {dayDiffLabel(dayDiff)}
      </Text>
    </Card>
  );
}
