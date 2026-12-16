// بينزل صور Lovable جوه public عشان تظهر على جهازك
// التشغيل: node download-images.mjs
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const SITE = "https://project-revival-reimagined-240.lovable.app";
const dir = "src/assets";
let failed = 0;

for (const file of await readdir(dir)) {
  if (!file.endsWith(".asset.json")) continue;
  const { url } = JSON.parse(await readFile(path.join(dir, file), "utf8"));
  const target = path.join("public", url);
  try {
    const res = await fetch(SITE + url);
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) {
      throw new Error(`status ${res.status}`);
    }
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, Buffer.from(await res.arrayBuffer()));
    console.log("OK  ", path.basename(url));
  } catch (e) {
    failed++;
    console.log("FAIL", path.basename(url), e.message);
  }
}
console.log(failed ? `${failed} صورة منزلتش` : "كل الصور نزلت");
