import { ActionIcon, Container, Group, Stack, Title } from "@mantine/core";
import { ArrowUpNarrowWide } from "lucide-react";
import { useClock } from "./store";
import { useInstant } from "./hooks/useInstant";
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
            <ActionIcon
              variant="default"
              size={30}
              title="Ordenar por hora"
              aria-label="Ordenar por hora"
              onClick={() => sortCitiesByTime(ts)}
            >
              <ArrowUpNarrowWide size={16} />
            </ActionIcon>
            <AddCity />
          </Group>
        </Group>

        <TimeControls ts={ts} />
        <CityList ts={ts} />
      </Stack>
    </Container>
  );
}
