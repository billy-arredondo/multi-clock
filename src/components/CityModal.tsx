import { useState } from "react";
import { Button, Modal, Select, Stack, TextInput } from "@mantine/core";
import { useClock } from "../store";
import { ALL_TIMEZONES, defaultCityName, type City } from "../lib/time";

interface FormProps {
  city?: City; // si se pasa, se edita esa ciudad; si no, se agrega una nueva
  onDone: () => void;
}

// Vive dentro del Modal: se monta al abrirlo, así que el estado siempre parte de `city`.
function CityForm({ city, onDone }: FormProps) {
  const cities = useClock((s) => s.cities);
  const addCity = useClock((s) => s.addCity);
  const updateCity = useClock((s) => s.updateCity);
  const removeCity = useClock((s) => s.removeCity);

  const [tz, setTz] = useState<string | null>(city?.tz ?? null);
  const [name, setName] = useState(city?.name ?? "");
  const [error, setError] = useState("");

  const handleSubmit = () => {
    if (!tz) return setError("Elige una zona horaria.");
    if (cities.some((c) => c.tz === tz && c.tz !== city?.tz)) return setError("Esa zona ya está en la lista.");

    const next = { tz, name: name.trim() || defaultCityName(tz) };
    if (city) updateCity(city.tz, next);
    else addCity(next);
    onDone();
  };

  const handleRemove = () => {
    if (!city) return;
    removeCity(city.tz);
    onDone();
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleSubmit();
      }}
    >
      <Stack gap="sm">
        <Select
          data-autofocus={!city || undefined}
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
        <TextInput
          data-autofocus={!!city || undefined}
          label="Nombre (opcional)"
          value={name}
          onChange={(e) => setName(e.currentTarget.value)}
        />
        <Button type="submit">{city ? "Guardar" : "Agregar"}</Button>
        {city && (
          <Button variant="light" color="red" disabled={cities.length <= 1} onClick={handleRemove}>
            Remover
          </Button>
        )}
      </Stack>
    </form>
  );
}

interface ModalProps {
  opened: boolean;
  onClose: () => void;
  city?: City;
}

/** Diálogo para agregar una ciudad, o para editar una existente si se pasa `city`. */
export function CityModal({ opened, onClose, city }: ModalProps) {
  return (
    <Modal opened={opened} onClose={onClose} title={city ? "Editar ciudad" : "Agregar ciudad"} centered>
      <CityForm city={city} onDone={onClose} />
    </Modal>
  );
}
