// Build a self-contained folder without changing the files deployed by Pages.
// Keep pages together so Safari can load local assets without parent access.
import { readFile, writeFile, mkdir, readdir, cp, stat } from "node:fs/promises";
import { join, relative, resolve } from "node:path";

const output = resolve("offline");
const dist = resolve("dist");
await mkdir(output, {recursive:true});
const pageName = dir => relative(dist, dir).split(/[\\/]/).filter(Boolean).join("-") + (dir === dist ? "index.html" : ".html");
const assets = new Set();

async function render(dir) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const file = join(dir, entry.name);
    if (entry.isDirectory()) {
      await render(file);
      continue;
    }
    if (entry.name !== "index.html") continue;
    const html = await readFile(file, "utf8");
    let result = html.replace(/<link rel="preload"[^>]+>/g, "");
    for (const [attr, key, url] of result.matchAll(/\b(href|src|poster)="(\/[^/"][^"]*|\/)"/g)) {
      const { pathname, hash, search } = new URL(url, "https://example.org");
      const asset = resolve(dist, "." + pathname);
      let path;
      if ((await stat(asset)).isDirectory()) {
        path = asset === dir && hash ? "" : pageName(asset);
      } else if (pathname.endsWith(".css")) {
        path = "styles.css";
        const css = (await readFile(asset, "utf8")).replaceAll("/fonts/", "assets/fonts/");
        await writeFile(join(output, path), css);
      } else {
        path = "assets" + pathname;
        assets.add(pathname);
      }
      result = result.replaceAll(attr, key + '="' + path + search + hash + '"');
    }
    await writeFile(join(output, pageName(dir)), result);
  }
}
await render(dist);
assets.add("/fonts");
for (const path of assets) {
  await cp(join(dist, path), join(output, "assets", path), {recursive:true});
}
console.log("Open",join(output, "index.html"));
