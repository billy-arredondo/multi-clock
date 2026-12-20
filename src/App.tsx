import { Container, Group, SegmentedControl, SimpleGrid, Stack, Title } from "@mantine/core";
import { useClock, type ViewMode } from "./store";
import { useInstant } from "./useInstant";
import { dayNumber } from "./lib/time";
import { TimeControls } from "./components/TimeControls";
import { CityCard } from "./components/CityCard";
import { CityRow } from "./components/CityRow";
import { AddCity } from "./components/AddCity";

export function App() {
  const cities = useClock((s) => s.cities);
  const refTz = useClock((s) => s.refTz);
  const viewMode = useClock((s) => s.viewMode);
  const setViewMode = useClock((s) => s.setViewMode);
  const ts = useInstant();

  const refDay = dayNumber(ts, refTz);

  return (
    <Container size="md" py="lg">
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={4} c="dimmed" tt="uppercase">
            Multi-Clock
          </Title>
          <SegmentedControl
            size="xs"
            value={viewMode}
            onChange={(v) => setViewMode(v as ViewMode)}
            data={[
              { value: "cards", label: "Tarjetas" },
              { value: "list", label: "Lista" },
            ]}
          />
        </Group>

        <TimeControls ts={ts} />

        {viewMode === "cards" ? (
          <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
            {cities.map((city) => (
              <CityCard key={city.tz} city={city} ts={ts} dayDiff={dayNumber(ts, city.tz) - refDay} />
            ))}
          </SimpleGrid>
        ) : (
          <Stack gap={6}>
            {cities.map((city) => (
              <CityRow key={city.tz} city={city} ts={ts} dayDiff={dayNumber(ts, city.tz) - refDay} />
            ))}
          </Stack>
        )}

        <AddCity />
      </Stack>
    </Container>
  );
}
