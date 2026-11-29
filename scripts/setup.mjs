import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, renameSync, rmSync, writeFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const version = "33.4.11";
const cache = path.join(root, ".cache");
const zip = path.join(cache, `electron-v${version}-win32-x64.zip`);
const unpacked = path.join(root, "release", "win-unpacked");

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: "inherit" });
  if (result.status !== 0) process.exit(result.status ?? 1);
}

if (!existsSync(path.join(root, "dist", "index.html")) || !existsSync(path.join(root, "electron-dist", "main.cjs"))) {
  run("npm", ["run", "build"]);
  run("npm", ["run", "build:electron"]);
}

mkdirSync(cache, { recursive: true });
if (!existsSync(zip)) {
  const url = `https://github.com/electron/electron/releases/download/v${version}/electron-v${version}-win32-x64.zip`;
  run("curl", ["-fL", "--retry", "3", "-o", zip, url]);
}

rmSync(unpacked, { recursive: true, force: true });
mkdirSync(unpacked, { recursive: true });
run("unzip", ["-q", zip, "-d", unpacked]);
rmSync(path.join(unpacked, "resources", "default_app.asar"), { force: true });
cpSync(path.join(root, "dist"), path.join(unpacked, "resources", "app", "dist"), { recursive: true });
cpSync(path.join(root, "electron-dist"), path.join(unpacked, "resources", "app", "electron-dist"), { recursive: true });
cpSync(path.join(root, "build", "icon.ico"), path.join(unpacked, "icon.ico"));
writeFileSync(
  path.join(unpacked, "resources", "app", "package.json"),
  JSON.stringify({ name: "komuta", productName: "Komuta", version: "0.1.0", main: "electron-dist/main.cjs" }, null, 2),
);
renameSync(path.join(unpacked, "electron.exe"), path.join(unpacked, "Komuta.exe"));
mkdirSync(path.join(root, "release"), { recursive: true });
run("makensis", ["build/installer.nsi"]);
