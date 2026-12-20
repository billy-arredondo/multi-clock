import { SimpleGrid, Stack } from "@mantine/core";
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, rectSortingStrategy, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useClock } from "../store";
import { dayNumber } from "../lib/time";
import { SortableItem } from "./SortableItem";
import { CityCard } from "./CityCard";
import { CityRow } from "./CityRow";

/** Muestra las ciudades como tarjetas o como lista, y permite reordenarlas arrastrando. */
export function CityList({ ts }: { ts: number }) {
  const cities = useClock((s) => s.cities);
  const refTz = useClock((s) => s.refTz);
  const viewMode = useClock((s) => s.viewMode);
  const reorderCities = useClock((s) => s.reorderCities);

  // Hay que mover el puntero 5 px para empezar a arrastrar; así los clicks (referencia, ×) siguen funcionando.
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) reorderCities(String(active.id), String(over.id));
  };

  const refDay = dayNumber(ts, refTz);
  const isCards = viewMode === "cards";
  const items = cities.map((city) => {
    const props = { city, ts, dayDiff: dayNumber(ts, city.tz) - refDay };
    return (
      <SortableItem key={city.tz} id={city.tz}>
        {isCards ? <CityCard {...props} /> : <CityRow {...props} />}
      </SortableItem>
    );
  });

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={cities.map((c) => c.tz)} strategy={isCards ? rectSortingStrategy : verticalListSortingStrategy}>
        {isCards ? (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>{items}</SimpleGrid>
        ) : (
          <Stack gap={6}>{items}</Stack>
        )}
      </SortableContext>
    </DndContext>
  );
}
