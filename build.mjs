/* Bundles src/ into assets/app.js + assets/app.css.
     npm run dev     live server at http://127.0.0.1:5173 (rebuilds on every refresh)
     npm run build   writes the files GitHub Pages serves; commit them
   data.js is NOT bundled, so text edits there need no build. */
import * as esbuild from "esbuild";
import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";

const arg = (key) => process.argv.find((a) => a.startsWith(`--${key}=`))?.split("=")[1];

const options = {
  entryPoints: { app: arg("entry") || "src/main.jsx" },
  outdir: "assets",
  bundle: true,
  jsx: "automatic",
  target: ["es2020"],
  define: { "process.env.NODE_ENV": '"production"' },
  logLevel: "info",
};

const port = arg("serve");
if (port) {
  const ctx = await esbuild.context({ ...options, write: false });
  await ctx.serve({ host: "127.0.0.1", port: Number(port), servedir: "." });
} else {
  await esbuild.build({ ...options, minify: true });
  // Stamp each local file in index.html with a content hash so browsers never show a stale copy.
  let html = await readFile("index.html", "utf8");
  for (const file of ["data.js", "assets/app.js", "assets/app.css"]) {
    const hash = createHash("sha256").update(await readFile(file)).digest("hex").slice(0, 8);
    html = html.replace(new RegExp(`${file.replace(".", "\\.")}(\\?v=\\w+)?"`), `${file}?v=${hash}"`);
  }
  await writeFile("index.html", html);
}
