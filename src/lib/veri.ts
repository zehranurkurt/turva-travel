// Sitedeki tüm içerik buradan okunur. İleride bir yönetim paneline (CMS) geçildiğinde
// yalnızca bu dosyanın veri okuyan kısmı değişir; sayfalar aynı kalır.
import site from "../data/site.json";
import otelListesi from "../data/oteller.json";
import varsayilan from "../data/varsayilan.json";
import sssDosyasi from "../data/sss.json";
import kurYedek from "../data/kur-yedek.json";

export { site, varsayilan };
export const sss = sssDosyasi.sorular;

export type Kategori = "standart" | "luks" | "ozel";

export const kategoriAdi: Record<Kategori, string> = {
  standart: "Standart",
  luks: "Lüks",
  ozel: "Özel dönem",
};

export interface Otel {
  id: string;
  sehir: "Mekke" | "Medine";
  tanim: string;
  yildiz: number;
  mesafeM: number;
  mesafeAciklama: string;
  aciklama: string;
  ozellikler: string[];
  ornek: boolean;
}

interface ProgramGunu { gun: string; baslik: string; aciklama: string }

interface TurDosyasi {
  baslik: string;
  kategori: Kategori;
  ornek: boolean;
  oneCikan: boolean;
  taslakNotu?: string;
  gorsel?: string;
  gidis: string;
  donus: string;
  kisaAciklama: string;
  konaklama: { otel: string; gece: number }[];
  fiyatlar: { dortlu: number; uclu: number; ikili: number };
  paraBirimi: string;
  fiyatNotlari: string[];
  dahil?: string[];
  haric?: string[];
  program: ProgramGunu[];
}

export interface Tur extends TurDosyasi {
  slug: string;
  url: string;
  gun: number;
  gece: number;
  enDusukFiyat: number;
  ay: string;
  konaklamaDetay: { otel: Otel; gece: number }[];
  dahilListe: string[];
  haricListe: string[];
}

export const oteller = otelListesi.oteller as Otel[];
const otelBul = (id: string) => {
  const o = oteller.find((x) => x.id === id);
  if (!o) throw new Error(`Otel bulunamadı: ${id}`);
  return o;
};

const gunFarki = (a: string, b: string) =>
  Math.round((Date.parse(b) - Date.parse(a)) / 86_400_000);

const ayBicim = new Intl.DateTimeFormat("tr-TR", { month: "long", year: "numeric", timeZone: "UTC" });

const turDosyalari = import.meta.glob<TurDosyasi>("../data/umre/*.json", { eager: true, import: "default" });

const tumTurlar: Tur[] = Object.entries(turDosyalari)
  .map(([yol, dosya]) => {
    const slug = yol.split("/").pop()!.replace(".json", "");
    // Yönetim panelinde boş bırakılan listeler dosyaya hiç yazılmayabilir.
    const t: TurDosyasi = { konaklama: [], fiyatNotlari: [], program: [], paraBirimi: "USD", ornek: false, oneCikan: false, ...dosya };
    const gun = gunFarki(t.gidis, t.donus) + 1;
    return {
      ...t,
      slug,
      url: `/umre-turlari/${slug}/`,
      gun,
      gece: gun - 1,
      enDusukFiyat: Math.min(t.fiyatlar.dortlu, t.fiyatlar.uclu, t.fiyatlar.ikili),
      ay: ayBicim.format(new Date(t.gidis)),
      konaklamaDetay: t.konaklama.map((k) => ({ otel: otelBul(k.otel), gece: k.gece })),
      dahilListe: t.dahil?.length ? t.dahil : varsayilan.dahil,
      haricListe: t.haric?.length ? t.haric : varsayilan.haric,
    };
  })
  .sort((a, b) => a.gidis.localeCompare(b.gidis));

// Gidiş tarihi geçmiş turlar listeden düşer (site her gün yeniden derlenecek).
const bugun = new Date().toISOString().slice(0, 10);
export const turlar = tumTurlar.filter((t) => t.gidis >= bugun);
export const oneCikanTurlar = turlar.filter((t) => t.oneCikan).slice(0, 4);
export const siradakiTur = turlar[0];

interface YurtdisiTarih { etiket: string; gidis: string; donus: string }

interface YurtdisiDosyasi {
  sira: number;
  ornek: boolean;
  baslik: string;
  kisaAciklama: string;
  aciklama: string;
  sure: string;
  sehirler: string[];
  tarihler: YurtdisiTarih[];
  fiyatlar: number[];
  paraBirimi: string;
  konaklama: string;
  onecikanlar: string[];
  guzergah: string[];
  tanitim: { baslik: string; metin: string }[];
  program: ProgramGunu[];
  dahil: string[];
  haric: string[];
  notlar: string[];
  fotolar: { dosya: string; aciklama: string }[];
}

export interface YurtdisiTur extends YurtdisiDosyasi {
  slug: string;
  url: string;
  yaklasanTarihler: (YurtdisiTarih & { gun: number })[];
  enDusukFiyat: number | null;
}

const yurtdisiDosyalari = import.meta.glob<YurtdisiDosyasi>("../data/yurtdisi/*.json", { eager: true, import: "default" });
export const yurtdisiTurlar: YurtdisiTur[] = Object.entries(yurtdisiDosyalari)
  .map(([yol, dosya]) => {
    const slug = yol.split("/").pop()!.replace(".json", "");
    const t: YurtdisiDosyasi = {
      sira: 99, ornek: false, aciklama: "", sure: "", sehirler: [], tarihler: [], fiyatlar: [], paraBirimi: "USD", konaklama: "",
      onecikanlar: [], guzergah: [], tanitim: [], program: [], dahil: [], haric: [], notlar: [], fotolar: [], ...dosya,
    };
    return {
      ...t,
      slug,
      url: `/yurtdisi-turlari/${slug}/`,
      // Gidiş tarihi geçmiş tarihler düşer; tur sayfası tarihsiz de kalabilir.
      yaklasanTarihler: t.tarihler
        .filter((d) => d.gidis >= bugun)
        .sort((a, b) => a.gidis.localeCompare(b.gidis))
        .map((d) => ({ ...d, gun: gunFarki(d.gidis, d.donus) + 1 })),
      enDusukFiyat: t.fiyatlar.length ? Math.min(...t.fiyatlar) : null,
    };
  })
  .sort((a, b) => a.sira - b.sira);

// Biçimlendirme
const sayi = new Intl.NumberFormat("tr-TR");
export const fiyat = (n: number, birim = "USD") =>
  `${sayi.format(n)} ${birim === "USD" ? "$" : birim === "EUR" ? "€" : "₺"}`;

// Döviz kuru: site her derlendiğinde TCMB'nin günlük döviz satış kuru çekilir.
// TCMB'ye ulaşılamazsa src/data/kur-yedek.json kullanılır.
async function kurCek(): Promise<{ tarih: string; USD: number; EUR: number }> {
  try {
    const yanit = await fetch("https://www.tcmb.gov.tr/kurlar/today.xml", { signal: AbortSignal.timeout(8000) });
    if (!yanit.ok) throw new Error(String(yanit.status));
    const xml = await yanit.text();
    const oku = (kod: string) => {
      const m = xml.match(new RegExp(`Kod="${kod}"[\\s\\S]*?<ForexSelling>([\\d.]+)</ForexSelling>`));
      if (!m) throw new Error(`${kod} kuru bulunamadı`);
      return Number(m[1]);
    };
    const tarih = xml.match(/Tarih="([\d.]+)"/)?.[1] ?? "";
    return { tarih, USD: oku("USD"), EUR: oku("EUR") };
  } catch (e) {
    console.warn(`[kur] TCMB kuru alınamadı, yedek kur kullanılıyor (${kurYedek.tarih}).`);
    return kurYedek;
  }
}
export const kur = await kurCek();
const tlSayi = new Intl.NumberFormat("tr-TR", { maximumFractionDigits: 2, minimumFractionDigits: 2 });
/** Yaklaşık TL karşılığı, 100 TL'ye yuvarlanmış. TL fiyatlarda boş döner. */
export const tlKarsilik = (n: number, birim = "USD") => {
  const oran = birim === "USD" ? kur.USD : birim === "EUR" ? kur.EUR : 0;
  if (!oran) return "";
  return `≈ ${sayi.format(Math.round((n * oran) / 100) * 100)} ₺`;
};
export const kurNotu = `TL karşılıkları TCMB'nin ${kur.tarih} tarihli döviz satış kuruna göre yaklaşıktır (1 $ = ${tlSayi.format(kur.USD)} ₺, 1 € = ${tlSayi.format(kur.EUR)} ₺). Ödeme günündeki kur geçerlidir.`;

const gunAy = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" });
const haftaGunu = new Intl.DateTimeFormat("tr-TR", { weekday: "long", timeZone: "UTC" });
const tamTarih = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
export const tarihGunAy = (s: string) => gunAy.format(new Date(s));
export const tarihHaftaGunu = (s: string) => haftaGunu.format(new Date(s));
export const tarihTam = (s: string) => tamTarih.format(new Date(s));
export const yil = (s: string) => s.slice(0, 4);

// Yürüme süresi: yaşlı misafirler için dakikada ~70 m
export const yurumeDakika = (m: number) => Math.max(1, Math.round(m / 70));

export const waLink = (mesaj: string) =>
  site.whatsapp ? `https://wa.me/${site.whatsapp}?text=${encodeURIComponent(mesaj)}` : "https://wa.me/";
export const telLink = () => (site.telefon ? `tel:${site.telefon}` : "tel:");

export const instagramUrl = site.instagram ? `https://www.instagram.com/${site.instagram}/` : "";

// Paylaşım görseli: Foto bileşenine verilen "dosya" değerinden /og/... adresi üretir.
// Hazır fotoğraflar "medine-mescid-i-nebevi" gibi ad, panelden yüklenenler "/foto/yuklenen/x.jpg" gibi yol olarak gelir.
export const ogAdi = (dosya: string) =>
  dosya.includes("/") ? "y-" + dosya.split("/").pop()!.replace(/\.[a-z0-9]+$/i, "") : dosya;
