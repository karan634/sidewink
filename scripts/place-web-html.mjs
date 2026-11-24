import { copyFile, readdir } from "node:fs/promises";
import { join } from "node:path";

const serverDir = join("dist", "server");
const clientDir = join("dist", "client");
const pages = (await readdir(serverDir)).filter((file) => file.endsWith(".html"));

for (const page of pages) {
  await copyFile(join(serverDir, page), join(clientDir, page));
}
