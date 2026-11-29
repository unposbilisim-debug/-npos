import { spawnSync } from "node:child_process";

const result = spawnSync(
  "convert",
  ["build/icon.png", "-define", "icon:auto-resize=256,48,32,16", "build/icon.ico"],
  { stdio: "inherit" },
);
if (result.status !== 0) {
  console.error("Simge için ImageMagick convert gerekli.");
  process.exit(result.status ?? 1);
}
