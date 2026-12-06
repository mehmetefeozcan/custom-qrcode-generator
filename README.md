# qr-generator

Node.js ile PNG formatında QR kod üreten küçük bir araç. Noktalı veya kare modüller, renk paleti ve ortasına logo ekleme desteklenir.

## Kurulum

```bash
npm install
```

## Tarayıcıda kullanım (index.html)

`index.html` dosyasını tarayıcıda açman yeterli; kurulum gerektirmez. QR kütüphanesi (`qrcode-generator` 1.5.2) CDN'den (jsDelivr) yüklendiği için ilk açılışta internet bağlantısı gerekir.

Her değişiklik önizlemeye anında yansır. Beğenince **PNG**, **JPG** veya **SVG** olarak indirebilirsin.

### Veri ve kodlama

- **Metin / URL:** QR koda gömülecek veri. Baş ve son boşluklar silinir.
- **Kodlama modu:** Varsayılan *Otomatik* veriye bakıp en kompakt modu seçer (yalnız rakam → Sayısal, büyük harf/rakam/`$%*+-./:` → Alfanümerik, diğer her şey → Byte). Kanji (Shift-JIS) yalnızca bu modda seçilir.
- **Hata düzeltme (L/M/Q/H):** Yüksek seviye QR'ın bir kısmı kirlense de okunmasını sağlar, ama daha fazla yer kaplar. Logo eklediğinde H önerilir.
- **Sürüm (1–40):** Varsayılan *Otomatik*; kütüphane veriye göre en küçük sürümü seçer. Elle seçersen QR'ın boyutu (modül sayısı) sabitlenir.

Türkçe karakterler (ş, ğ, ı, ö, ü…) Byte modunda UTF-8 ile kodlanır.

### Şekil

- **Boyut:** 512, 1024 veya 2048 px. PNG ve JPG bu boyutta üretilir.
- **Kenar boşluğu:** 0–10 modül arası (varsayılan 4).
- **Nokta şekli:** Yuvarlak, yuvarlatılmış kare veya kare.
- **Nokta boyutu:** Hücreye göre %40–%100.
- **Göz şekli:** Yuvarlak veya kare. Göz çerçeve ve merkez renkleri ayrıca seçilir.

### Renk

- **Tek renk:** Tüm noktalar aynı renk.
- **Gradyan (doğrusal):** Renk listesi boyunca açıyla geçiş (0–360°).
- **Gradyan (radyal):** Merkezden dışa doğru geçiş.
- **Palet:** Her nokta listeden bir renk alır. Dağılım seçenekleri:
  - *Sıralı:* Okuma sırasına göre döner.
  - *Satır / Sütun bazlı:* Her satır ya da sütun bir renk.
  - *Merkezden uzaklığa göre:* Renkler halka halka dağılır.
  - *Rastgele:* Tohum (seed) değerine göre. Aynı tohum her zaman aynı görünümü üretir.

Renk listesinde en fazla 12 renk olabilir; **Hazır palet** menüsünden üç hazır paletten birini seçebilirsin. Göz renkleri renk listesinden etkilenmez; kendi seçicileriyle ayarlanır.

### Logo

- Logo dosyasını seç; boyutunu (%10–%30) ve şeklini (daire/kare) ayarla.
- **Logo etrafında halka:** Logonun çevresinde arka plan renginde bir boşluk bırakır.
- **Logoyu kaldır** ile logoyu silebilirsin.

### Arka plan

- Arka plan rengi ve **Arka planı şeffaf yap** seçeneği. Şeffaf arka plan yalnızca indirilen PNG ve SVG dosyalarında görünür; önizleme her zaman beyaz kart üzerinde gösterilir.
- JPG şeffaflığı desteklemez; JPG indirirken arka plan rengi kullanılır.

### Çıktı ve erişilebilirlik

- **Alt metin:** Ekran okuyucuların okuyacağı açıklama.
- **Başlık:** SVG'nin başlığı.
- **SVG ölçeklenebilir:** İşaretlenirse SVG'de sabit boyut yazılmaz; web sayfasında her boyutta ölçeklenir. PNG ve JPG boyutları etkilenmez.

### Uyarılar

- Veri seçilen sürüm ve hata düzeltme seviyesine sığmazsa uyarı çıkar. Sürümü *Otomatik* yap veya hata düzeltmeyi düşür.
- Sayısal modda harf, Alfanümerik modda küçük harf gibi uymayan veriler için uyarı çıkar. Modu *Otomatik* yap.
- Veriler çok uzunsa, yüksek hata düzeltme ile QR çok büyük olur; daha kısa bir metin dene.

### Varsayılanlara dön

**Varsayılanlara dön** tüm ayarları ve renk listesini başlangıç durumuna getirir; yüklenen logo da silinir.

## Komut satırı kullanımı

```bash
node index.js "<veri>" [logo-yolu]
```

- `<veri>`: QR koda gömülecek metin veya URL. Verilmezse `https://google.com` kullanılır.
- `[logo-yolu]`: İsteğe bağlı. Verilirse logo QR'ın ortasına yerleştirilir.

Komut iki dosya üretir (çalıştırdığın klasörde):

- `qr-standard.png`: Tek renk (`#000000`) noktalar
- `qr-colored.png`: Turuncu, kırmızı, yeşil ve sarı renk paletiyle noktalar

### Örnekler

```bash
# Varsayılan URL ile
node index.js

# Kendi URL'in ile
node index.js "https://github.com/mehmetefeozcan"

# Metin ile
node index.js "Merhaba dünya"

# Logolu
node index.js "https://example.com" ./logo.png
```

## Kod içinde kullanım

Modül iki fonksiyon dışa aktarır: `generateQrSvg` (SVG metni döner) ve `generateQrPng` (PNG dosyası yazar).

```js
const { generateQrPng, generateQrSvg } = require("./src/index");
```

### PNG dosyası üretmek

```js
const { generateQrPng } = require("./src/index");

await generateQrPng(
  {
    data: "https://example.com",
    dotColor: "#1e3a8a",
    bgColor: "#ffffff",
  },
  "ornek.png",
);
```

### SVG metni almak

```js
const { generateQrSvg } = require("./src/index");
const fs = require("fs");

const svg = generateQrSvg({ data: "https://example.com", size: 512 });
fs.writeFileSync("ornek.svg", svg);
```

### Kare modüller

```js
await generateQrPng(
  {
    data: "https://example.com",
    dotType: "square",
    dotColor: "#000000",
  },
  "kare.png",
);
```

### Renk paleti

`usePalette: true` verildiğinde noktalar sırayla `DOT_PALETTE` renklerini kullanır. `dotColor` bu durumda yok sayılır.

```js
await generateQrPng(
  {
    data: "https://example.com",
    usePalette: true,
  },
  "renkli.png",
);
```

### Logolu QR

Logo bir `Buffer` olarak verilir. Dosyadan okumak için `prepareLogo` kullanılır.

```js
const { generateQrPng } = require("./src/index");
const { prepareLogo } = require("./src/utils/image");

const logoBuffer = await prepareLogo("./logo.png");

await generateQrPng(
  {
    data: "https://example.com",
    logoBuffer,
    logoSizeRatio: 0.25,
  },
  "logolu.png",
);
```

Logo yolu bulunamazsa `prepareLogo` `null` döner ve QR logosuz üretilir.

## Seçenekler

| Seçenek | Varsayılan | Açıklama |
|---|---|---|
| `data` | — | QR koda gömülecek veri (zorunlu) |
| `size` | `1024` | Görselin kenar uzunluğu (px) |
| `margin` | `4` | Kenar boşluğu (modül sayısı) |
| `bgColor` | `#ffffff` | Arka plan rengi |
| `dotColor` | `#000` | Nokta rengi |
| `eyeColor` | `#000` | Köşe göz çerçevesi rengi |
| `eyePupilColor` | `dotColor` | Köşe göz merkezinin rengi |
| `dotScale` | `0.78` | Noktanın hücreye oranı |
| `dotType` | `"dot"` | `"dot"` (yuvarlak) veya `"square"` (kare) |
| `usePalette` | `false` | Renk paletini kullan |
| `logoBuffer` | `undefined` | Ortaya yerleştirilecek logonun PNG buffer'ı |
| `logoSizeRatio` | `0.22` | Logonun görsel genişliğe oranı |
| `logoPadding` | `0.18` | Logonun etrafındaki beyaz halkanın payı |

## Notlar

- Hata düzeltme seviyesi `H` (en yüksek) olarak sabittir; logo eklenince QR okunabilirliği korunur.
- Çıktı PNG'si `sharp` ile üretilir; `sharp` kurulumunun platformunuzda çalıştığından emin olun.
- Proje içinde henüz test yok (`npm test` bir hata verir).
