import { Stack } from "@mantine/core";
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useClock } from "../store";
import { dayNumber } from "../lib/time";
import { SortableItem } from "./SortableItem";
import { CityRow } from "./CityRow";

/** Lista de ciudades; se pueden reordenar arrastrando. */
export function CityList({ ts }: { ts: number }) {
  const cities = useClock((s) => s.cities);
  const refTz = useClock((s) => s.refTz);
  const reorderCities = useClock((s) => s.reorderCities);

  // Hay que mover el puntero 5 px para empezar a arrastrar; así los clicks (referencia, quitar) siguen funcionando.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) reorderCities(String(active.id), String(over.id));
  };

  const refDay = dayNumber(ts, refTz);

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={cities.map((c) => c.tz)} strategy={verticalListSortingStrategy}>
        <Stack gap={6}>
          {cities.map((city) => (
            <SortableItem key={city.tz} id={city.tz}>
              <CityRow city={city} ts={ts} dayDiff={dayNumber(ts, city.tz) - refDay} />
            </SortableItem>
          ))}
        </Stack>
      </SortableContext>
    </DndContext>
  );
}
