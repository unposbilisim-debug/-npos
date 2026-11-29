import { contextBridge, ipcRenderer } from "electron";

contextBridge.exposeInMainWorld("komuta", {
  publish: (body: unknown) => ipcRenderer.invoke("publish", body),
});
