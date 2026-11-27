import { build } from "vite";
import { copyFile, mkdir } from "node:fs/promises";
process.env.VITE_CATALOG_API = "/api/catalog";
await build();
await mkdir("dist/admin", { recursive: true });
for (const file of ["index.html", "editor.css", "editor.js"])
  await copyFile("admin/" + file, "dist/admin/" + file);
