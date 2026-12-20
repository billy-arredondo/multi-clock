import { Badge, Button, Group, Paper, Select, Slider, Text, TextInput } from "@mantine/core";
import { useClock } from "../store";
import { DAY_MINUTES, MINUTE, fromInputValue, toInputValue } from "../lib/time";

const STEP_MIN = 15; // el deslizador avanza de 15 en 15 minutos
const MAX_STEPS = 672; // ±7 días

const clampSteps = (n: number) => Math.max(-MAX_STEPS, Math.min(MAX_STEPS, n));

function describeShift(fixed: number) {
  const diff = Math.round((fixed - Date.now()) / MINUTE);
  const a = Math.abs(diff);
  const text =
    a >= DAY_MINUTES
      ? `${Math.floor(a / DAY_MINUTES)} d ${Math.floor((a % DAY_MINUTES) / 60)} h`
      : `${Math.floor(a / 60)} h ${a % 60} min`;
  return `${diff >= 0 ? "En" : "Hace"} ${text}`;
}

export function TimeControls({ ts }: { ts: number }) {
  const cities = useClock((s) => s.cities);
  const refTz = useClock((s) => s.refTz);
  const fixed = useClock((s) => s.fixed);
  const setRefTz = useClock((s) => s.setRefTz);
  const setFixed = useClock((s) => s.setFixed);

  const sliderValue = fixed === null ? 0 : clampSteps(Math.round((fixed - Date.now()) / (STEP_MIN * MINUTE)));

  const shiftBy = (minutes: number) => setFixed(ts + minutes * MINUTE);

  return (
    <Paper withBorder radius="md" p="md">
      <Group gap="sm" mb="sm">
        <Badge color={fixed === null ? "blue" : "yellow"} variant="light">
          {fixed === null ? "En vivo" : "Hora fijada"}
        </Badge>
        {fixed !== null && (
          <Text size="sm" c="dimmed">
            {describeShift(fixed)}
          </Text>
        )}
      </Group>

      <Slider
        min={-MAX_STEPS}
        max={MAX_STEPS}
        step={1}
        value={sliderValue}
        label={null}
        onChange={(v) => setFixed(v === 0 ? null : Date.now() + v * STEP_MIN * MINUTE)}
        aria-label="Desplazamiento desde ahora"
      />
      <Group justify="space-between" mt={4}>
        <Text size="xs" c="dimmed">−7 días</Text>
        <Text size="xs" c="dimmed">ahora</Text>
        <Text size="xs" c="dimmed">+7 días</Text>
      </Group>

      <Group gap="xs" mt="sm">
        <Button variant="default" size="xs" onClick={() => shiftBy(-DAY_MINUTES)}>−1 día</Button>
        <Button variant="default" size="xs" onClick={() => shiftBy(-60)}>−1 h</Button>
        <Button variant="default" size="xs" onClick={() => shiftBy(60)}>+1 h</Button>
        <Button variant="default" size="xs" onClick={() => shiftBy(DAY_MINUTES)}>+1 día</Button>
        <Button size="xs" onClick={() => setFixed(null)}>Ahora</Button>
      </Group>

      <Group gap="xs" mt="md" align="end">
        <TextInput
          type="datetime-local"
          label="Fijar fecha y hora en…"
          value={toInputValue(ts, refTz)}
          onChange={(e) => e.currentTarget.value && setFixed(fromInputValue(e.currentTarget.value, refTz))}
        />
        <Select
          aria-label="Ciudad de referencia"
          data={cities.map((c) => ({ value: c.tz, label: c.name }))}
          value={refTz}
          onChange={(tz) => tz && setRefTz(tz)}
          allowDeselect={false}
          w={180}
        />
      </Group>
    </Paper>
  );
}
