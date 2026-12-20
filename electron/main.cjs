const { app, BrowserWindow, Tray, Menu, nativeImage } = require("electron");
const path = require("path");
const fs = require("fs");

const iconPath = path.join(__dirname, "..", "icon.png");
const settingsFile = () => path.join(app.getPath("userData"), "settings.json");

let settings = { alwaysOnTop: false, bounds: { width: 980, height: 720 } };
try { settings = { ...settings, ...JSON.parse(fs.readFileSync(settingsFile(), "utf8")) }; } catch {}
const saveSettings = () => { try { fs.writeFileSync(settingsFile(), JSON.stringify(settings)); } catch {} };

let win = null, tray = null, quitting = false;

// Una sola instancia: si se abre otra vez, se muestra la ventana existente.
if (!app.requestSingleInstanceLock()) { app.quit(); }
else { app.on("second-instance", () => showWindow()); }

function showWindow() {
  if (!win) return;
  if (win.isMinimized()) win.restore();
  win.show(); win.focus();
}

function createWindow() {
  win = new BrowserWindow({
    ...settings.bounds,
    minWidth: 420, minHeight: 400,
    backgroundColor: "#0f172a",
    icon: iconPath,
    autoHideMenuBar: true,
    alwaysOnTop: settings.alwaysOnTop,
    show: !process.argv.includes("--hidden"),   // el inicio automático arranca oculto en la bandeja
  });
  win.setMenu(null);
  win.loadFile(path.join(__dirname, "..", "dist", "index.html"));   // salida de `pnpm build`

  const keepBounds = () => { if (!win.isMaximized() && !win.isMinimized()) { settings.bounds = win.getBounds(); saveSettings(); } };
  win.on("resized", keepBounds);
  win.on("moved", keepBounds);

  // Cerrar la ventana la oculta; la app sigue viva en la bandeja.
  win.on("close", e => { if (!quitting) { e.preventDefault(); win.hide(); } });
}

function loginEnabled() { return app.getLoginItemSettings({ args: ["--hidden"] }).openAtLogin; }

function buildMenu() {
  return Menu.buildFromTemplate([
    { label: "Mostrar Multi-Clock", click: showWindow },
    { type: "separator" },
    { label: "Siempre visible", type: "checkbox", checked: settings.alwaysOnTop,
      click: item => { settings.alwaysOnTop = item.checked; win.setAlwaysOnTop(item.checked); saveSettings(); } },
    { label: "Iniciar con Windows", type: "checkbox", checked: loginEnabled(),
      click: item => app.setLoginItemSettings({ openAtLogin: item.checked, args: ["--hidden"] }) },
    { type: "separator" },
    { label: "Salir", click: () => { quitting = true; app.quit(); } },
  ]);
}

function createTray() {
  tray = new Tray(nativeImage.createFromPath(iconPath).resize({ width: 16, height: 16 }));
  tray.setToolTip("Multi-Clock");
  tray.on("click", () => (win.isVisible() && win.isFocused() ? win.hide() : showWindow()));
  tray.on("right-click", () => tray.popUpContextMenu(buildMenu()));
}

app.whenReady().then(() => { createWindow(); createTray(); });
app.on("before-quit", () => { quitting = true; });
// No salir al cerrar todas las ventanas: se queda en la bandeja.
app.on("window-all-closed", () => {});
