import { ActionIcon, Badge, Button, Collapse, Group, Paper, Slider, Text, TextInput } from "@mantine/core";
import { ChevronDown, ChevronUp } from "lucide-react";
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

interface Props {
  ts: number;
}

export function TimeControls({ ts }: Props) {
  const cities = useClock((s) => s.cities);
  const refTz = useClock((s) => s.refTz);
  const fixed = useClock((s) => s.fixed);
  const setFixed = useClock((s) => s.setFixed);
  const open = useClock((s) => s.controlsOpen);
  const setOpen = useClock((s) => s.setControlsOpen);

  const refName = cities.find((c) => c.tz === refTz)?.name ?? refTz;

  const sliderValue = fixed === null ? 0 : clampSteps(Math.round((fixed - Date.now()) / (STEP_MIN * MINUTE)));

  const shiftBy = (minutes: number) => setFixed(ts + minutes * MINUTE);

  return (
    <Paper withBorder radius="md" p="md">
      {/* El encabezado siempre se ve; lo demás se puede colapsar. */}
      <Group justify="space-between">
        <Group gap="sm">
          <Badge color={fixed === null ? "blue" : "yellow"} variant="light">
            {fixed === null ? "En vivo" : "Hora fijada"}
          </Badge>
          {fixed !== null && (
            <Text size="sm" c="dimmed">
              {describeShift(fixed)}
            </Text>
          )}
        </Group>
        <ActionIcon
          variant="subtle"
          color="gray"
          aria-label={open ? "Ocultar controles" : "Mostrar controles"}
          aria-expanded={open}
          onClick={() => setOpen(!open)}
        >
          {open ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </ActionIcon>
      </Group>

      <Collapse expanded={open} pt="sm">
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

        <TextInput
          mt="md"
          w={240}
          type="datetime-local"
          label={`Fijar fecha y hora en ${refName}`}
          description="Haz click en otra ciudad para cambiar la referencia"
          value={toInputValue(ts, refTz)}
          onChange={(e) => e.currentTarget.value && setFixed(fromInputValue(e.currentTarget.value, refTz))}
        />
      </Collapse>
    </Paper>
  );
}
