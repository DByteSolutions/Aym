const { app, BrowserWindow, shell } = require("electron");
const path = require("path");

const SITE_URL =
  process.env.AYM_SITE_URL ||
  process.argv.find((a) => a.startsWith("--url="))?.split("=")[1] ||
  "https://aymyogaschool.com";

function createWindow() {
  const win = new BrowserWindow({
    width: 1440,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: "AYM Yoga School",
    backgroundColor: "#ffffff",
    autoHideMenuBar: true,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true,
      // Allow the site's own protection scripts; keep everything else locked down
      webSecurity: true,
    },
  });

  // OS-level screenshot / screen-record protection.
  // macOS: marks the window as excluded from screen capture (sharingType = .none).
  // Windows 10 2004+: excludes the window via WDA_EXCLUDEFROMCAPTURE.
  // Must be set before the window is shown.
  win.setContentProtection(true);

  // Open external links in the system browser, keep the app on-site
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith(SITE_URL)) {
      return { action: "allow" };
    }
    shell.openExternal(url);
    return { action: "deny" };
  });

  win.loadURL(SITE_URL);
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
