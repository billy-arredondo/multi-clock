import { ActionIcon } from "@mantine/core";
import { useDisclosure } from "@mantine/hooks";
import { Plus } from "lucide-react";
import { CityModal } from "./CityModal";

/** Botón "+" que abre el diálogo para agregar una ciudad. */
export function AddCity() {
  const [opened, { open, close }] = useDisclosure(false);

  return (
    <>
      <ActionIcon variant="default" size={30} title="Agregar ciudad" aria-label="Agregar ciudad" onClick={open}>
        <Plus size={16} />
      </ActionIcon>
      <CityModal opened={opened} onClose={close} />
    </>
  );
}
