# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

Multi-Clock: app de escritorio (Electron) con interfaz React + TypeScript que muestra la hora en tiempo real de varias ciudades y permite fijar un instante pasado o futuro para ver la hora equivalente en cada una. La UI está en español.

## Reglas del proyecto

- Usar siempre **`pnpm`**, nunca `npm`/`yarn`.
- Stack acordado: React + TS, **Mantine** (UI), **Zustand** (estado global). Si se agregan llamadas a APIs, usar **TanStack Query + Axios** (aún no instalados porque no hay APIs).
- Las props de cada componente se declaran en una `interface Props` (si el archivo tiene dos componentes, `FormProps`/`ModalProps`), nunca en línea en la firma.
- Priorizar código simple y fácil de mantener: el dueño lo revisa y modifica a mano. Evitar abstracciones innecesarias.

## Comandos

```powershell
pnpm dev         # Vite en el navegador, http://localhost:5173 (desarrollo de la UI)
pnpm typecheck   # tsc --noEmit
pnpm build       # typecheck + vite build -> dist/
pnpm start       # build + abre Electron con dist/ (app de escritorio, bandeja)
pnpm dist        # build + instalador de Windows (NSIS) en release/ (electron-builder; la config está en la clave "build" de package.json)
pnpm icon        # regenera icon.png (script sin dependencias en tools/make-icon.cjs)
```

No hay linter ni tests configurados.

El instalador sale sin firmar porque aún no hay certificado de firma de código. electron-builder firma solo cuando existen las variables `CSC_LINK` y `CSC_KEY_PASSWORD` (ver README); nunca guardar certificados ni contraseñas en el repo (`*.pfx`/`*.p12` están en `.gitignore`).

Todas las dependencias están en `devDependencies` a propósito: Vite empaqueta la UI en `dist/` y el proceso principal de Electron no usa paquetes de npm, así que electron-builder no debe copiar `node_modules` al instalador. En `pnpm-workspace.yaml`, `allowBuilds` permite el script de instalación de `electron`; si `node_modules/electron/dist` no existe tras un `pnpm install`, ejecutar `node node_modules/electron/install.js`.

## Arquitectura

Dos capas independientes:

- **Electron** (`electron/main.cjs`, CommonJS porque `package.json` tiene `"type": "module"`): ventana + icono en la bandeja. Cerrar la ventana la oculta (la app sigue en la bandeja); solo "Salir" del menú de la bandeja cierra el proceso. Instancia única, "Siempre visible" e "Iniciar con Windows" (arranca con `--hidden`). Guarda tamaño/posición y `alwaysOnTop` en `settings.json` dentro de `userData`. Carga `dist/index.html` vía `file://`, por eso `vite.config.ts` usa `base: "./"`. No hay modo dev con Electron: la UI se desarrolla con `pnpm dev` en el navegador.
- **UI** (`src/`): estado en Zustand (`src/store/`: un archivo por store, hoy solo `clock.ts`; `index.ts` los reexporta). Los hooks propios van en `src/hooks/`.

Flujo de datos de la UI:

- `store/clock.ts` guarda `cities`, `refTz` (ciudad de referencia) y `fixed` (`null` = en vivo, número = instante fijado en ms). Todo se persiste en `localStorage` (clave `multi-clock`) excepto `fixed` (ver `partialize`).
- `useInstant()` (`hooks/useInstant.ts`) devuelve el instante a mostrar: `fixed` si existe, o `Date.now()` refrescado cada segundo en modo vivo (el intervalo se detiene al fijar una hora). `App` lo llama una vez y pasa `ts` por props a `TimeControls` y `CityList`.
- `src/lib/time.ts` contiene toda la lógica de zonas horarias como funciones puras (sin React) basadas en `Intl.DateTimeFormat`. `wallToInstant` convierte una hora local de una zona a instante UTC corrigiendo dos veces el desfase para manejar el horario de verano. La zona del campo `datetime-local` de `TimeControls` es siempre `refTz`.
- `CityList` renderiza las ciudades como filas compactas (`CityRow`; la app es un widget estrecho, por eso no hay vista de tarjetas) y las envuelve en `SortableItem` para reordenarlas con drag and drop (`@dnd-kit`, con 5 px de umbral para que los clicks sigan funcionando). El orden manual es el orden de `cities` en el store y se persiste; "Ordenar por hora" (`sortCitiesByTime`) lo reescribe una sola vez por hora local ascendente.
- Interacción de `CityRow` (sin botones visibles, por minimalismo): click = referencia, doble click = editar, clic derecho = menú Editar/Quitar. El `Menu` de Mantine usa la fila como `Menu.Target`, pero solo se abre con `onContextMenu` (su `onChange` ignora las aperturas del click normal). Como el menú vive en un portal, su dropdown detiene la propagación de eventos para no disparar el click/arrastre de la fila. El primer click de un doble click también marca la ciudad como referencia.
- Agregar y editar una ciudad comparten `CityModal` (`AddCity` es solo el botón `+`). Al editar, el diálogo muestra además "Remover" bajo "Guardar" (`handleRemove`, deshabilitado si solo queda una ciudad); el `<form>` solo envía con el botón principal porque "Remover" es `type="button"`. El diálogo de edición se renderiza en `CityList`, no dentro de `CityRow`: los eventos de un portal de React burbujean al componente padre y activarían el arrastre y el click de referencia de la fila. `updateCity` reemplaza la ciudad en su sitio y, si era la referencia, la sigue como referencia aunque cambie de zona.
- Las banderas salen del país de la zona horaria (`lib/country.ts`, paquete `countries-and-timezones`, primer país de la lista) y se dibujan con SVG de `flag-icons`, porque Windows no renderiza banderas emoji. Zonas sin país (ej. `Etc/UTC`) no muestran bandera.
- Bajo la hora de cada fila, `CityRow` muestra la diferencia de horas con la ciudad de referencia (`diffLabel` en `lib/time.ts`, calculada con los desfases UTC en el instante mostrado, así que respeta el horario de verano) y "Actual" en la propia referencia. Ese texto tiene altura mínima para que la fila no se encoja cuando la diferencia es cero.
- `TimeControls` es colapsable (`controlsOpen` en el store, persistido); el encabezado con el estado En vivo/Hora fijada siempre se ve.
- El deslizador de `TimeControls` mide ±7 días en pasos de 15 minutos (`MAX_STEPS = 672`) relativos a "ahora"; su valor se deriva de `fixed`, y llevarlo a 0 vuelve al modo vivo.

Notas:
- `public/icon.svg` es el favicon de la web; `icon.png` (raíz) es el icono de la bandeja/ventana de Electron.
- `tsconfig.json` solo incluye `src` y `vite.config.ts`; `electron/` y `tools/` son JS sin tipar.
