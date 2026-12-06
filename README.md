# qr-generator

Node.js ile PNG formatında QR kod üreten küçük bir araç. Noktalı veya kare modüller, renk paleti ve ortasına logo ekleme desteklenir.

## Kurulum

```bash
npm install
```

## Tarayıcıda kullanım (index.html)

`index.html` dosyasını tarayıcıda açman yeterli; kurulum gerektirmez. QR kütüphanesi CDN'den (jsDelivr) yüklendiği için ilk açılışta internet bağlantısı gerekir.

1. Veriyi (metin veya URL) yaz.
2. Nokta şekli, renk paleti, nokta/göz/arka plan renkleri ve boyutu seç.
3. İstersen **Arka planı şeffaf yap** kutusunu işaretle.
4. İstersen bir logo dosyası seç ve **Logo boyutu** kaydırıcısıyla boyutunu ayarla. **Logoyu kaldır** ile logoyu silebilirsin.
5. Her değişiklikte önizleme güncellenir. Beğenince **PNG indir** veya **SVG indir** ile kaydet.

Notlar:

- Şeffaf arka plan yalnızca indirilen dosyalarda görünür; önizleme her zaman beyaz kart üzerinde gösterilir.
- Veri çok uzunsa QR koda sığmayabilir; uyarı mesajı çıkar, daha kısa bir metin dene.
- PNG boyutu, seçilen "Boyut" değeriyle aynıdır (512, 1024 veya 2048 px).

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
