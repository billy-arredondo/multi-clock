import { Container, SimpleGrid, Stack, Title } from "@mantine/core";
import { useClock } from "./store";
import { useInstant } from "./useInstant";
import { dayNumber } from "./lib/time";
import { TimeControls } from "./components/TimeControls";
import { CityCard } from "./components/CityCard";
import { AddCity } from "./components/AddCity";

export function App() {
  const cities = useClock((s) => s.cities);
  const refTz = useClock((s) => s.refTz);
  const ts = useInstant();

  const refDay = dayNumber(ts, refTz);

  return (
    <Container size="md" py="lg">
      <Stack gap="md">
        <Title order={4} c="dimmed" tt="uppercase">
          Multi-Clock
        </Title>

        <TimeControls ts={ts} />

        <SimpleGrid cols={{ base: 1, sm: 2, md: 3 }}>
          {cities.map((city) => (
            <CityCard key={city.tz} city={city} ts={ts} dayDiff={dayNumber(ts, city.tz) - refDay} />
          ))}
        </SimpleGrid>

        <AddCity />
      </Stack>
    </Container>
  );
}
