import { useState } from "react";
import { Button, Group, Paper, Select, TextInput } from "@mantine/core";
import { useClock } from "../store";
import { ALL_TIMEZONES, defaultCityName } from "../lib/time";

export function AddCity() {
  const cities = useClock((s) => s.cities);
  const addCity = useClock((s) => s.addCity);

  const [tz, setTz] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleAdd = () => {
    if (!tz) return setError("Elige una zona horaria.");
    if (cities.some((c) => c.tz === tz)) return setError("Esa zona ya está en la lista.");
    addCity({ tz, name: name.trim() || defaultCityName(tz) });
    setTz(null);
    setName("");
    setError("");
  };

  return (
    <Paper withBorder radius="md" p="md">
      <Group align="end" gap="xs">
        <Select
          label="Agregar ciudad"
          placeholder="Zona horaria (ej. Asia/Tokyo)"
          data={ALL_TIMEZONES}
          value={tz}
          onChange={setTz}
          searchable
          error={error}
          w={280}
        />
        <TextInput
          label="Nombre (opcional)"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
        />
        <Button onClick={handleAdd}>Agregar</Button>
      </Group>
    </Paper>
  );
}
