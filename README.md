# Turva Travel web sitesi

Astro ile yapılmış statik site. Tüm içerik `src/data/` klasöründeki JSON dosyalarından gelir.

## Yönetim paneli

Site yayındayken **https://turvatravel.com/admin/** adresinden umre turu, yurtdışı turu, oteller,
SSS ve şirket bilgileri düzenlenebilir. Panelde kaydedilen her değişiklik GitHub deposuna işlenir,
site birkaç dakika içinde kendiliğinden yeniden yayınlanır. Panel ayarları: `public/admin/config.yml`.

Bilgisayarda denemek için: `npm run dev`, ardından Chrome'da http://localhost:4321/admin/index.html →
"Work with Local Repository" → bu `site` klasörünü seçin.

## Kendiliğinden olanlar

- **Biten turlar:** Gidiş tarihi geçen umre programları ve yurtdışı tarihleri listeden kalkar.
  Site her gün otomatik yeniden derlendiği için (`.github/workflows/yayinla.yml`) elle silmek gerekmez.
- **TL karşılığı:** Her derlemede TCMB döviz satış kuru çekilir; dolar/euro fiyatların altında yaklaşık TL yazar.
  TCMB'ye ulaşılamazsa `src/data/kur-yedek.json` kullanılır.
- **Paylaşım görseli:** `public/foto` içindeki her fotoğraftan 1200×630 logolu JPG üretilir (`src/pages/og/`).
  Logo değişirse `public/logo/turva-logo-beyaz-altin.png` dosyasını değiştirmek yeterli.

## İçerik dosyaları

| Ne değişecek | Dosya |
|---|---|
| Telefon, WhatsApp, adres, TÜRSAB, form ve ölçüm anahtarları | `src/data/site.json` |
| Umre programları (her program bir dosya) | `src/data/umre/*.json` |
| Otel tanımları ve Harem'e mesafe | `src/data/oteller.json` |
| Varsayılan dahil/hariç listesi | `src/data/varsayilan.json` |
| Sık sorulan sorular | `src/data/sss.json` |
| Yurtdışı turları | `src/data/yurtdisi/*.json` |

- Boş bırakılan zorunlu alanlar sitede kesikli çerçeveli **EKLE** olarak görünür.
- `"ornek": true` olan tur ve otellerde "Örnek" etiketi çıkar.

## Bağlantılı hizmetler (`src/data/site.json`)

- `formAnahtari`: Bilgi formu Web3Forms üzerinden şirket e-postasına gelir. Anahtar web3forms.com'dan alınır.
- `umamiId`: Çerezsiz ziyaretçi ölçümü (cloud.umami.is). WhatsApp, telefon tıklamaları ve form gönderimleri ayrıca sayılır.

## Komutlar

```sh
npm install         # ilk kurulum
npm run dev         # bilgisayarda canlı önizleme: http://localhost:4321
npm run build       # yayına hazır dosyaları dist/ klasörüne üretir
npm run onizleme    # claude.ai önizlemesi için onizleme/ klasörünü hazırlar
```
