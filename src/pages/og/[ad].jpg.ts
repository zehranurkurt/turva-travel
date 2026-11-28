// Paylaşım görselleri (WhatsApp, Facebook, X önizlemesi).
// public/foto içindeki her fotoğraftan derleme sırasında 1200×630 JPG üretilir, sol alta logo eklenir.
// Logo değişirse public/logo/turva-logo-beyaz-altin.png dosyasını değiştirmek yeterli.
import type { APIRoute } from "astro";
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";
import { ogAdi } from "../../lib/veri";

const KOK = path.resolve("public");
const FOTO = path.join(KOK, "foto");
const LOGO = path.join(KOK, "logo", "turva-logo-beyaz-altin.png");
const G = 1200;
const Y = 630;

function kaynaklar(): { ad: string; dosya: string }[] {
  const liste: { ad: string; dosya: string }[] = [];
  for (const f of fs.readdirSync(FOTO)) {
    if (f.endsWith("-1600.webp")) liste.push({ ad: f.replace("-1600.webp", ""), dosya: path.join(FOTO, f) });
  }
  const yuklenen = path.join(FOTO, "yuklenen");
  if (fs.existsSync(yuklenen)) {
    for (const f of fs.readdirSync(yuklenen)) {
      if (/\.(jpe?g|png|webp|avif)$/i.test(f)) liste.push({ ad: ogAdi(`/foto/yuklenen/${f}`), dosya: path.join(yuklenen, f) });
    }
  }
  return liste;
}

export function getStaticPaths() {
  return kaynaklar().map((k) => ({ params: { ad: k.ad }, props: { dosya: k.dosya } }));
}

const karartma = Buffer.from(
  `<svg width="${G}" height="${Y}" xmlns="http://www.w3.org/2000/svg">
    <defs><linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0.45" stop-color="#0F2140" stop-opacity="0"/>
      <stop offset="1" stop-color="#0F2140" stop-opacity="0.85"/>
    </linearGradient></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>
  </svg>`,
);

export const GET: APIRoute = async ({ props }) => {
  const katmanlar: sharp.OverlayOptions[] = [{ input: karartma, top: 0, left: 0 }];
  if (fs.existsSync(LOGO)) {
    const logo = await sharp(LOGO).resize({ width: 230 }).png().toBuffer();
    const { height = 95 } = await sharp(logo).metadata();
    katmanlar.push({ input: logo, left: 56, top: Y - height - 48 });
  }
  const jpg = await sharp((props as { dosya: string }).dosya)
    .resize(G, Y, { fit: "cover", position: "attention" })
    .composite(katmanlar)
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpg), { headers: { "Content-Type": "image/jpeg" } });
};
