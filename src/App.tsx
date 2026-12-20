import { Button, Container, Group, Stack, Title } from "@mantine/core";
import { ArrowUpNarrowWide } from "lucide-react";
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
          <Group gap="xs">
            <Button
              variant="default"
              size="xs"
              leftSection={<ArrowUpNarrowWide size={14} />}
              onClick={() => sortCitiesByTime(ts)}
            >
              Ordenar por hora
            </Button>
            <AddCity />
          </Group>
        </Group>

        <TimeControls ts={ts} />
        <CityList ts={ts} />
      </Stack>
    </Container>
  );
}
