import { Button, Container, Group, Stack, Title } from "@mantine/core";
import { useClock } from "./store";
import { useInstant } from "./useInstant";
import { TimeControls } from "./components/TimeControls";
import { CityList } from "./components/CityList";
import { AddCity } from "./components/AddCity";

export function App() {
  const sortCitiesByTime = useClock((s) => s.sortCitiesByTime);
  const ts = useInstant();

  return (
    <Container size="md" py="lg">
      <Stack gap="md">
        <Group justify="space-between">
          <Title order={4} c="dimmed" tt="uppercase">
            Multi-Clock
          </Title>
          <Button variant="default" size="xs" onClick={() => sortCitiesByTime(ts)}>
            Ordenar por hora
          </Button>
        </Group>

        <TimeControls ts={ts} />
        <CityList ts={ts} />
        <AddCity />
      </Stack>
    </Container>
  );
}
