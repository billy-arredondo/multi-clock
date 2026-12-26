import { useState } from "react";
import { Stack } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useClock } from "../store";
import { dayNumber, type City } from "../lib/time";
import { SortableItem } from "./SortableItem";
import { CityRow } from "./CityRow";
import { CityModal } from "./CityModal";

interface Props {
  ts: number;
}

/** Lista de ciudades; se pueden reordenar arrastrando y editar con el diálogo. */
export function CityList({ ts }: Props) {
  const cities = useClock((s) => s.cities);
  const refTz = useClock((s) => s.refTz);
  const reorderCities = useClock((s) => s.reorderCities);

  // El diálogo de edición se renderiza aquí, fuera de las filas: los eventos de un portal de React
  // burbujean hasta el componente padre y activarían el arrastre y el click de referencia de la fila.
  const [editing, setEditing] = useState<City | undefined>();
  const [modalOpened, { open, close }] = useDisclosure(false);
  const edit = (city: City) => {
    setEditing(city);
    open();
  };

  // Hay que mover el puntero 5 px para empezar a arrastrar; así los clicks (referencia, quitar) siguen funcionando.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) reorderCities(String(active.id), String(over.id));
  };

  const refDay = dayNumber(ts, refTz);

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={cities.map((c) => c.tz)} strategy={verticalListSortingStrategy}>
          <Stack gap={6}>
            {cities.map((city) => (
              <SortableItem key={city.tz} id={city.tz}>
                <CityRow city={city} ts={ts} dayDiff={dayNumber(ts, city.tz) - refDay} onEdit={() => edit(city)} />
              </SortableItem>
            ))}
          </Stack>
        </SortableContext>
      </DndContext>

      <CityModal opened={modalOpened} onClose={close} city={editing} />
    </>
  );
}
