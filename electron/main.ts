import { app, BrowserWindow, ipcMain } from "electron";
import path from "node:path";
import { publish, type PublishBody } from "../server/publish";

app.setName("Komuta");
app.setAppUserModelId("app.komuta.desktop");

function createWindow() {
  const window = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 640,
    backgroundColor: "#12141a",
    autoHideMenuBar: true,
    title: "Komuta",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });

  window.loadFile(path.join(__dirname, "../dist/index.html"));
}

app.whenReady().then(() => {
  ipcMain.handle("publish", async (_event, body: PublishBody) => {
    try {
      return await publish(body ?? {});
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Paylaşım olmadı.";
      return { ok: false, detail };
    }
  });
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on("window-all-closed", () => {
  app.quit();
});
