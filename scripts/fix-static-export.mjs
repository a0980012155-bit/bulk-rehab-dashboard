import fs from "node:fs/promises";
import path from "node:path";

const outDir = path.resolve("out");

async function walk(dir) {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  const files = await Promise.all(
    entries.map((entry) => {
      const fullPath = path.join(dir, entry.name);
      return entry.isDirectory() ? walk(fullPath) : fullPath;
    })
  );
  return files.flat();
}

const htmlFiles = (await walk(outDir)).filter((file) => file.endsWith(".html"));

for (const file of htmlFiles) {
  const depth = path.relative(outDir, path.dirname(file)).split(path.sep).filter(Boolean).length;
  const prefix = depth === 0 ? "." : Array(depth).fill("..").join("/");
  let html = await fs.readFile(file, "utf8");
  html = html
    .replaceAll('href="/_next/', `href="${prefix}/_next/`)
    .replaceAll('src="/_next/', `src="${prefix}/_next/`)
    .replaceAll('href="/manifest.webmanifest"', `href="${prefix}/manifest.webmanifest"`)
    .replaceAll('href="/icons/', `href="${prefix}/icons/`)
    .replaceAll('href="./icons/', `href="${prefix}/icons/`)
    .replaceAll('href="/"', 'href="./index.html"')
    .replaceAll('href="/daily-log"', 'href="./daily-log.html"')
    .replaceAll('href="/workout-plan"', 'href="./workout-plan.html"')
    .replaceAll('href="/training-log"', 'href="./training-log.html"')
    .replaceAll('href="/weekly-review"', 'href="./weekly-review.html"')
    .replaceAll('href="/rehab-settings"', 'href="./rehab-settings.html"')
    .replaceAll('href="/exercise-library"', 'href="./exercise-library.html"')
    .replaceAll('href="/guide"', 'href="./guide.html"')
    .replaceAll('href="/settings"', 'href="./settings.html"');
  await fs.writeFile(file, html);
}
