// Derlenmiş siteyi (dist/) claude.ai önizlemesi için onizleme/ klasörüne kopyalar.
// Önizlemede site kök adreste çalışmadığı için "/umre-turlari/" gibi bağlantılar
// göreli yollara ("umre-turlari/index.html") çevrilir. Canlı site bu adımı kullanmaz.
import { cpSync, rmSync, readdirSync, readFileSync, writeFileSync, statSync } from "node:fs";
import { join, relative, dirname, posix } from "node:path";

const kaynak = "dist";
const hedef = process.argv[2] || "onizleme";
rmSync(hedef, { recursive: true, force: true });
cpSync(kaynak, hedef, { recursive: true });

const dosyalar = [];
(function gez(klasor) {
  for (const ad of readdirSync(klasor)) {
    const yol = join(klasor, ad);
    if (statSync(yol).isDirectory()) gez(yol);
    else dosyalar.push(yol);
  }
})(hedef);

for (const dosya of dosyalar.filter((d) => d.endsWith(".html"))) {
  const bulundugu = dirname(relative(hedef, dosya)).split("\\").join("/");
  const goreli = (mutlak) => {
    const [yol, cipa] = mutlak.split("#");
    let hedefYol = yol.replace(/^\//, "");
    if (hedefYol === "" || hedefYol.endsWith("/")) hedefYol += "index.html";
    let r = posix.relative(bulundugu === "." ? "" : bulundugu, hedefYol) || "index.html";
    return cipa !== undefined ? `${r}#${cipa}` : r;
  };
  let html = readFileSync(dosya, "utf8")
    .replace(/(href|src)="(\/(?!\/)[^"]*)"/g, (_, attr, deger) => `${attr}="${goreli(deger)}"`)
    .replace(/srcset="([^"]*)"/g, (_, deger) => `srcset="${deger.replace(/(^|,\s*)(\/(?!\/)\S+)/g, (_, on, yol) => on + goreli(yol))}"`);
  if (relative(hedef, dosya) === "index.html") {
    // Önizleme aracı artık tam bir HTML belgesi bekliyor; yalnızca görünüm etiketi eklenir.
    html = html.replace("<title>", '<meta name="claude:viewport-fit-sides" content="cover"><title>');
  }
  writeFileSync(dosya, html);
}
const liste = dosyalar.map((d) => relative(hedef, d)).filter((d) => d !== "index.html" && !d.endsWith(".xml") && !d.endsWith(".txt"));
writeFileSync(`${hedef}-dosyalar.json`, JSON.stringify(liste, null, 2));
console.log(`${dosyalar.length} dosya hazırlandı.`);
