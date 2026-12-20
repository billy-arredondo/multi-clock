import { useState } from "react";
import { ActionIcon, Button, Modal, Select, Stack, TextInput } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Plus } from "lucide-react";
import { useClock } from "../store";
import { ALL_TIMEZONES, defaultCityName } from "../lib/time";

/** Botón "+" que abre un diálogo para agregar una ciudad. */
export function AddCity() {
  const cities = useClock((s) => s.cities);
  const addCity = useClock((s) => s.addCity);

  const [opened, { open, close }] = useDisclosure(false);
  const [tz, setTz] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const handleClose = () => {
    setTz(null);
    setName("");
    setError("");
    close();
  };

  const handleAdd = () => {
    if (!tz) return setError("Elige una zona horaria.");
    if (cities.some((c) => c.tz === tz)) return setError("Esa zona ya está en la lista.");
    addCity({ tz, name: name.trim() || defaultCityName(tz) });
    handleClose();
  };

  return (
    <>
      <ActionIcon variant="default" size={30} title="Agregar ciudad" aria-label="Agregar ciudad" onClick={open}>
        <Plus size={16} />
      </ActionIcon>

      <Modal opened={opened} onClose={handleClose} title="Agregar ciudad" centered>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleAdd();
          }}
        >
          <Stack gap="sm">
            <Select
              data-autofocus
              label="Zona horaria"
              placeholder="Ej. Asia/Tokyo"
              data={ALL_TIMEZONES}
              value={tz}
              onChange={(v) => {
                setTz(v);
                setError("");
              }}
              searchable
              error={error}
            />
            <TextInput label="Nombre (opcional)" value={name} onChange={(e) => setName(e.currentTarget.value)} />
            <Button type="submit">Agregar</Button>
          </Stack>
        </form>
      </Modal>
    </>
  );
}
