import { cp, copyFile, mkdir, readdir, rm } from "node:fs/promises";
import { join } from "node:path";

const dist = "dist";
const serverDir = join(dist, "server");
const clientDir = join(dist, "client");
const publicDir = "public";

await mkdir(join(publicDir, "media"), { recursive: true });
await copyFile("assets/companions/mira-hero.webp", join(publicDir, "media", "mira.webp"));
await copyFile("assets/wordmark.webp", join(publicDir, "media", "wordmark.webp"));

const pages = (await readdir(serverDir)).filter((file) => file.endsWith(".html"));

for (const page of pages) {
  const source = join(serverDir, page);
  await copyFile(source, join(clientDir, page));
  await copyFile(source, join(dist, page));
  const name = page.replace(/\.html$/, "");
  if (name === "index" || name.startsWith("+") || name.startsWith("_")) continue;
  await mkdir(name, { recursive: true });
  await mkdir(join(dist, name), { recursive: true });
  await mkdir(join(publicDir, name), { recursive: true });
  await copyFile(source, join(name, "index.html"));
  await copyFile(source, join(dist, name, "index.html"));
  await copyFile(source, join(publicDir, name, "index.html"));
}

await rm("_expo/static/js/web", { recursive: true, force: true });

for (const folder of ["_expo", "assets"]) {
  await cp(join(clientDir, folder), join(dist, folder), { recursive: true, force: true });
  await cp(join(dist, folder), folder, { recursive: true, force: true });
  await cp(join(dist, folder), join(publicDir, folder), { recursive: true, force: true });
}

await cp(join(publicDir, "media"), join(dist, "media"), { recursive: true, force: true });
await cp(join(publicDir, "media"), join(clientDir, "media"), { recursive: true, force: true });
await cp(join(publicDir, "media"), "media", { recursive: true, force: true });

await copyFile(join(dist, "index.html"), "index.html");
await copyFile(join(dist, "index.html"), join("public", "index.html"));
for (const file of ["favicon.ico", "favicon-dark.ico", "manifest.webmanifest"]) {
  await copyFile(join(clientDir, file), file);
  await copyFile(join(clientDir, file), join("public", file));
}
