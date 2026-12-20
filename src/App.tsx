import { Button, Container, Group, SegmentedControl, Stack, Title } from "@mantine/core";
import { useClock, type ViewMode } from "./store";
import { useInstant } from "./useInstant";
import { TimeControls } from "./components/TimeControls";
import { CityList } from "./components/CityList";
import { AddCity } from "./components/AddCity";

export function App() {
  const viewMode = useClock((s) => s.viewMode);
  const setViewMode = useClock((s) => s.setViewMode);
  const sortCitiesByTime = useClock((s) => s.sortCitiesByTime);
  const ts = useInstant();

  return (
    <Container size="md" py="lg">
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={4} c="dimmed" tt="uppercase">
            Multi-Clock
          </Title>
          <Group gap="xs">
            <Button variant="default" size="xs" onClick={() => sortCitiesByTime(ts)}>
              Ordenar por hora
            </Button>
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
        </Group>

        <TimeControls ts={ts} />
        <CityList ts={ts} />
        <AddCity />
      </Stack>
    </Container>
  );
}
