import { useState } from "react";
import { Group, Menu, Paper, Text } from "@mantine/core";
import { Pencil, Trash2 } from "lucide-react";
import { useClock } from "../store";
import { DayNightIcon } from "./DayNightIcon";
import { Flag } from "./Flag";
import { dayDiffLabel, diffLabel, offsetLabel, pad2, parts, type City } from "../lib/time";

interface Props {
  city: City;
  ts: number;
  dayDiff: number; // días de diferencia respecto a la ciudad de referencia
  onEdit: () => void;
}

/**
 * Fila compacta de una ciudad: poca altura y a todo el ancho.
 * Click: la define como referencia. Doble click: la edita. Clic derecho: menú con Editar y Quitar.
 */
export function CityRow({ city, ts, dayDiff, onEdit }: Props) {
  const refTz = useClock((s) => s.refTz);
  const isRef = refTz === city.tz;
  const isLast = useClock((s) => s.cities.length === 1);
  const setRefTz = useClock((s) => s.setRefTz);
  const removeCity = useClock((s) => s.removeCity);
  const [menuOpened, setMenuOpened] = useState(false);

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
    // El menú solo se abre con clic derecho; por eso onChange ignora las aperturas (el click normal) y solo atiende los cierres.
    <Menu opened={menuOpened} onChange={(opened) => !opened && setMenuOpened(false)} position="bottom-end" shadow="md">
      <Menu.Target>
        <Paper
          withBorder
          radius="md"
          px="sm"
          py={6}
          onClick={() => setRefTz(city.tz)}
          onDoubleClick={onEdit}
          onContextMenu={(e) => {
            e.preventDefault();
            setMenuOpened(true);
          }}
          style={{
            cursor: "pointer",
            userSelect: "none", // el doble click no debe seleccionar texto
            ...(isRef && { borderColor: "var(--mantine-color-blue-5)" }),
          }}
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

            <div style={{ textAlign: "right" }}>
              <Text fz={24} fw={300} lh={1.2} style={{ fontVariantNumeric: "tabular-nums" }}>
                {pad2(p.h)}:{pad2(p.mi)}
                <Text span fz={14} c="dimmed">
                  :{pad2(p.s)}
                </Text>
              </Text>
              {/* La referencia muestra "Actual". mih evita que la fila se encoja si otra ciudad tiene la misma hora (diferencia vacía). */}
              <Text size="xs" c={isRef ? "blue" : "dimmed"} mih={16}>
                {isRef ? "Actual" : diffLabel(ts, city.tz, refTz)}
              </Text>
            </div>
          </Group>
        </Paper>
      </Menu.Target>

      {/* El menú está en un portal, pero los eventos de React burbujean hasta la fila: se detienen aquí. */}
      <Menu.Dropdown
        onClick={(e) => e.stopPropagation()}
        onDoubleClick={(e) => e.stopPropagation()}
        onPointerDown={(e) => e.stopPropagation()}
      >
        <Menu.Item leftSection={<Pencil size={14} />} onClick={onEdit}>
          Editar
        </Menu.Item>
        <Menu.Divider />
        <Menu.Item color="red" leftSection={<Trash2 size={14} />} disabled={isLast} onClick={() => removeCity(city.tz)}>
          Quitar
        </Menu.Item>
      </Menu.Dropdown>
    </Menu>
  );
}
