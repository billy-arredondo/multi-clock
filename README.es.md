# Multi-Clock

[🇬🇧 English](README.md) · 🇪🇸 Español

Un widget de escritorio compacto que muestra la hora actual de varias ciudades a la vez, y que permite elegir un momento pasado o futuro para ver qué hora será (o fue) en todas las demás.

Está hecho con Electron, React y TypeScript. La misma interfaz también funciona en un navegador.

## Características

- **Relojes en vivo** para tantas ciudades como quieras, con segundos, fecha, desfase UTC, diferencia de horas con la ciudad de referencia, un icono de día o noche y la bandera del país.
- **Viaje en el tiempo:** arrastra el deslizador (±7 días, en pasos de 15 minutos), usa los botones −1 día / −1 h / +1 h / +1 día, o escribe una fecha y hora exactas. Todas las ciudades se actualizan a ese momento. **Ahora** vuelve a la hora en vivo.
- **Ciudad de referencia:** haz click en una ciudad para marcarla como referencia. Las ciudades que están en un día distinto al de la referencia se indican ("Un día después", "Un día antes"), y el campo de fecha y hora exactas se interpreta en la zona horaria de la ciudad de referencia.
- **Editar y quitar:** doble click en una ciudad para editar su nombre o zona horaria; clic derecho para el menú Editar / Quitar. El diálogo de edición también tiene un botón **Remover** debajo de **Guardar**.
- **Reordenar:** arrastra las ciudades al orden que quieras, o pulsa **Ordenar por hora** para ordenarlas por su hora local actual, de menor a mayor.
- **Agregar ciudades** con el botón **+** (cualquier zona horaria IANA, con búsqueda). La lista, el orden, la ciudad de referencia y el estado del panel se guardan entre sesiones.
- **Controles de tiempo colapsables**, para que las ciudades sean el contenido principal.
- **Comportamiento de widget de escritorio (Electron):** icono en la bandeja del sistema, al cerrar la ventana la app sigue en la bandeja, opciones de *Siempre visible* e *Iniciar con Windows*, y una sola instancia en ejecución.

La aplicación no hace peticiones de red ni usa ninguna API externa; todo se ejecuta en local.

## Requisitos

- [Node.js](https://nodejs.org/) y [pnpm](https://pnpm.io/). Se desarrolla con Node.js 26 y pnpm 12.
- Windows para generar el instalador (`pnpm dist` apunta a Windows).

## Primeros pasos

```bash
pnpm install
```

Si después de instalar falta `node_modules/electron/dist`, descarga el binario de Electron a mano:

```bash
node node_modules/electron/install.js
```

### Comandos

| Comando          | Qué hace                                                                          |
| ---------------- | --------------------------------------------------------------------------------- |
| `pnpm dev`       | Ejecuta la interfaz en el navegador en <http://localhost:5173> con recarga en caliente. |
| `pnpm typecheck` | Revisa los tipos del proyecto (`tsc --noEmit`).                                    |
| `pnpm build`     | Revisa los tipos y compila la interfaz en `dist/`.                                 |
| `pnpm start`     | Compila y abre la app de escritorio con Electron.                                  |
| `pnpm dist`      | Compila y crea un instalador de Windows en `release/` (electron-builder, NSIS).    |
| `pnpm icon`      | Regenera `icon.png` (script sin dependencias en `tools/`).                         |

Todavía no hay linter ni pruebas configuradas.

## Instalador

`pnpm dist` genera `release/Multi-Clock Setup <versión>.exe`, un instalador de un solo paso por usuario que no requiere permisos de administrador. Por defecto el instalador **no está firmado**, así que Windows SmartScreen mostrará un aviso de "editor desconocido".

### Firma de código

electron-builder firma el instalador automáticamente cuando encuentra un certificado de firma de código; si no hay certificado, omite la firma. Para firmar, define estas variables de entorno en la misma terminal antes de ejecutar `pnpm dist`:

```powershell
$env:CSC_LINK = "C:\ruta\al\certificado.pfx"   # ruta al archivo .pfx/.p12 (o una cadena en base64)
$env:CSC_KEY_PASSWORD = "<contraseña del certificado>"
pnpm dist
```

Nunca subas a git el certificado ni su contraseña (`*.pfx` y `*.p12` están en el `.gitignore`). Necesitas un certificado de firma de código que Windows reconozca, emitido por una CA pública o por la CA interna de tu organización (de confianza en los equipos administrados). Un certificado autofirmado no elimina el aviso de SmartScreen. La rapidez con la que SmartScreen deja de avisar depende del tipo de certificado y de su reputación, así que confírmalo con quien lo emita.

## Versión web

`pnpm build` genera archivos estáticos en `dist/` que cualquier hosting estático puede servir. Deben servirse por HTTP: abrir `dist/index.html` directamente desde el disco no funciona en los navegadores. La versión web no tiene bandeja, *Siempre visible* ni *Iniciar con Windows*, y no es una PWA instalable.

## Tecnologías

React 19, TypeScript, Vite, [Mantine](https://mantine.dev/) (interfaz), [Zustand](https://zustand-demo.pmnd.rs/) (estado, guardado en `localStorage`), [dnd-kit](https://dndkit.com/) (arrastrar y soltar), [lucide-react](https://lucide.dev/) (iconos), [flag-icons](https://github.com/lipis/flag-icons) y [countries-and-timezones](https://github.com/manuelmhtr/countries-and-timezones) (banderas), Electron y electron-builder.

## Estructura del proyecto

```
electron/main.cjs        Proceso principal de Electron: ventana, bandeja, ajustes
src/lib/time.ts          Funciones puras de zonas horarias (sin React)
src/store/               Stores de Zustand (clock.ts; los nuevos van aquí)
src/hooks/               Hooks propios (useInstant, futuros hooks de TanStack Query)
src/components/          Interfaz: CityList, CityRow, TimeControls, CityModal, ...
tools/make-icon.cjs      Generador del icono
```

Consulta [CLAUDE.md](CLAUDE.md) para una descripción más detallada de la arquitectura y de las decisiones de diseño.
