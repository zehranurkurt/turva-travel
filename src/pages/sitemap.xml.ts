import { turlar, yurtdisiTurlar } from "../lib/veri";

const SITE = "https://turvatravel.com";
const sabit = ["/", "/umre-turlari/", "/hac/", "/yurtdisi-turlari/", "/hac-ve-umre-rehberi/", "/hakkimizda/", "/iletisim/", "/kvkk-aydinlatma-metni/", "/cerez-politikasi/"];

export function GET() {
  const yollar = [...sabit, ...turlar.map((t) => t.url), ...yurtdisiTurlar.map((t) => t.url)];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${yollar.map((y) => `  <url><loc>${SITE}${y}</loc></url>`).join("\n")}
</urlset>`;
  return new Response(xml, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
