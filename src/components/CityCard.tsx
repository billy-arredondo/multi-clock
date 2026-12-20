import { ActionIcon, Anchor, Card, Group, Text } from "@mantine/core";
import { useClock } from "../store";
import { offsetLabel, pad2, parts, type City } from "../lib/time";

interface Props {
  city: City;
  ts: number;
  dayDiff: number; // días de diferencia respecto a la ciudad de referencia
}

function relativeText(isRef: boolean, dayDiff: number) {
  if (isRef) return "Ciudad de referencia";
  if (dayDiff === 0) return "";
  if (dayDiff === 1) return "Un día después";
  if (dayDiff === -1) return "Un día antes";
  return `${dayDiff > 0 ? "+" : ""}${dayDiff} días`;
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
    <Card withBorder radius="md" padding="md" style={isRef ? { borderColor: "var(--mantine-color-blue-5)" } : undefined}>
      <Group justify="space-between" wrap="nowrap">
        <Text fw={600}>
          {isDay ? "☀️" : "🌙"} {city.name}
        </Text>
        <Group gap={4} wrap="nowrap">
          {!isRef && (
            <Anchor component="button" type="button" size="xs" c="dimmed" onClick={() => setRefTz(city.tz)}>
              referencia
            </Anchor>
          )}
          <ActionIcon variant="subtle" color="gray" aria-label="Quitar ciudad" onClick={() => removeCity(city.tz)}>
            ×
          </ActionIcon>
        </Group>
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
        {relativeText(isRef, dayDiff)}
      </Text>
    </Card>
  );
}
