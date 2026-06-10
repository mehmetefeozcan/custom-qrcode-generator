// qr.js
// Nokta (dot) tarzı veri alanı, ayrı renkli yuvarlatılmış köşe gözleri ve
// ortada dairesel logo içeren stilize QR kod üretici.
// Bağımlılıklar: qrcode-generator (matris için), sharp (PNG çıktısı + logo hazırlama için)

const fs = require("fs");
const path = require("path");
const qrcode = require("qrcode-generator");
const sharp = require("sharp");

/**
 * @param {object} opts
 * @param {string} opts.data            - QR içeriği (URL, metin vb.)
 * @param {number} [opts.size=1024]     - Çıktı genişliği/yüksekliği (px)
 * @param {number} [opts.margin=4]      - Kenar boşluğu (modül cinsinden)
 * @param {string} [opts.bgColor="#ffffff"]
 * @param {string} [opts.dotColor="#1e6b52"]      - İç veri noktalarının rengi
 * @param {string} [opts.eyeColor="#0c4a36"]      - Köşe gözü dış çerçeve rengi
 * @param {string} [opts.eyePupilColor]           - Köşe gözü iç (pupil) rengi (yoksa dotColor)
 * @param {number} [opts.dotScale=0.78]           - Nokta çapı / modül oranı (0-1)
 * @param {Buffer} [opts.logoBuffer]              - Ortaya konulacak logo (PNG buffer)
 * @param {number} [opts.logoSizeRatio=0.22]      - Logo çapı / QR genişliği oranı
 * @param {number} [opts.logoPadding=0.18]        - Logo etrafındaki beyaz halka (logo çapına oranla)
 * @returns {string} SVG metni
 */
function generateQrSvg(opts) {
  const {
    data,
    size = 1024,
    margin = 4,
    bgColor = "#ffffff",
    dotColor = "#1e6b52",
    eyeColor = "#0c4a36",
    eyePupilColor,
    dotScale = 0.78,
    logoBuffer,
    logoSizeRatio = 0.22,
    logoPadding = 0.18,
  } = opts;

  const pupilColor = eyePupilColor || dotColor;

  // 1) QR matrisini oluştur. Logo için en yüksek hata düzeltme seviyesi (H) şart.
  const qr = qrcode(0, "H");
  qr.addData(data);
  qr.make();
  const count = qr.getModuleCount();

  const total = count + margin * 2;
  const cell = size / total; // bir modülün piksel boyutu
  const off = margin * cell; // kenar boşluğu (px)

  // Bir modülün merkez koordinatı
  const cx = (col) => off + col * cell + cell / 2;
  const cy = (row) => off + row * cell + cell / 2;

  // 2) Köşe göz (finder pattern) bölgelerini tespit et: 3 adet 7x7 blok
  const eyes = [
    { r: 0, c: 0 },
    { r: 0, c: count - 7 },
    { r: count - 7, c: 0 },
  ];
  const inEye = (r, c) =>
    eyes.some((e) => r >= e.r && r < e.r + 7 && c >= e.c && c < e.c + 7);

  // 3) Logo "boş bırakma" dairesi (logonun arkasındaki noktalar çizilmez)
  const centerX = size / 2;
  const centerY = size / 2;
  const logoR = logoBuffer ? (size * logoSizeRatio) / 2 : 0;
  const clearR = logoR * (1 + logoPadding) + cell * 0.5; // biraz pay
  const underLogo = (r, c) => {
    if (!logoBuffer) return false;
    const dx = cx(c) - centerX;
    const dy = cy(r) - centerY;
    return Math.sqrt(dx * dx + dy * dy) <= clearR;
  };

  // 4) SVG parçalarını topla
  const parts = [];
  parts.push(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`,
  );
  parts.push(`<rect width="${size}" height="${size}" fill="${bgColor}"/>`);

  // 4a) Veri noktaları (gözler ve logo bölgesi hariç) — her biri daire
  const dotR = (cell * dotScale) / 2;
  const dotColors = ["#FFA500", "#FF0000", "#008000", "#FFFF00"]; // Turuncu, Kırmızı, Yeşil, Sarı
  let dots = "";
  let colorIdx = 0;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!qr.isDark(r, c)) continue;
      if (inEye(r, c)) continue;
      if (underLogo(r, c)) continue;

      const color = dotColors[colorIdx % dotColors.length];
      dots += `<circle cx="${cx(c).toFixed(2)}" cy="${cy(r).toFixed(
        2,
      )}" r="${dotR.toFixed(2)}" fill="${color}"/>`;
      colorIdx++;
    }
  }
  parts.push(`<g>${dots}</g>`);

  // 4b) Ortadaki dairesel logo
  if (logoBuffer) {
    const b64 = logoBuffer.toString("base64");
    const imgSize = logoR * 2;
    const imgX = centerX - logoR;
    const imgY = centerY - logoR;
    const ringR = logoR * (1 + logoPadding);
    // Logo arkasına beyaz daire
    parts.push(
      `<circle cx="${centerX}" cy="${centerY}" r="${ringR.toFixed(
        2,
      )}" fill="${bgColor}"/>`,
    );
    parts.push(
      `<defs><clipPath id="logoClip"><circle cx="${centerX}" cy="${centerY}" r="${logoR.toFixed(
        2,
      )}"/></clipPath></defs>`,
    );
    parts.push(
      `<image href="data:image/png;base64,${b64}" x="${imgX.toFixed(
        2,
      )}" y="${imgY.toFixed(2)}" width="${imgSize.toFixed(
        2,
      )}" height="${imgSize.toFixed(2)}" clip-path="url(#logoClip)" preserveAspectRatio="xMidYMid slice"/>`,
    );
  }

  // 4c) Köşe gözleri: dış yuvarlatılmış kare + iç beyaz + pupil
  // LOGO'nun gözleri kapatmaması için en son (üste) çiziyoruz.
  const roundRect = (x, y, w, h, rx, fill) =>
    `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(
      2,
    )}" height="${h.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${rx.toFixed(
      2,
    )}" fill="${fill}"/>`;

  for (const e of eyes) {
    const ex = off + e.c * cell;
    const ey = off + e.r * cell;
    const outer = 7 * cell;
    const mid = 5 * cell;
    const inner = 3 * cell;
    // Dış çerçeve (eyeColor)
    parts.push(roundRect(ex, ey, outer, outer, cell * 2.2, eyeColor));
    // Orta boşluk (arka plan rengi)
    parts.push(roundRect(ex + cell, ey + cell, mid, mid, cell * 1.6, bgColor));
    // Pupil (pupilColor)
    parts.push(
      roundRect(
        ex + 2 * cell,
        ey + 2 * cell,
        inner,
        inner,
        cell * 1.1,
        pupilColor,
      ),
    );
  }

  parts.push(`</svg>`);
  return parts.join("");
}

/**
 * SVG üretir ve PNG olarak dosyaya yazar.
 */
async function generateQrPng(opts, outPath) {
  const svg = generateQrSvg(opts);
  await sharp(Buffer.from(svg)).png().toFile(outPath);
  return outPath;
}

module.exports = { generateQrSvg, generateQrPng };

// ----------------------------------------------------------------------------
// CLI / demo:  node qr.js "<data>" [logo.png] [out.png]
// ----------------------------------------------------------------------------
if (require.main === module) {
  (async () => {
    const data = process.argv[2] || "https://google.com";
    const logoArg = process.argv[3];
    const out = process.argv[4] || "qr-output.png";

    let logoBuffer;
    if (logoArg && fs.existsSync(logoArg)) {
      // Logoyu kare olacak şekilde normalize et (daireye düzgün otursun)
      logoBuffer = await sharp(logoArg)
        .resize(512, 512, { fit: "cover" })
        .png()
        .toBuffer();
    }

    await generateQrPng(
      {
        data,
        size: 1024,
        dotColor: "#000",
        eyeColor: "#000",
        eyePupilColor: "#000",
        logoBuffer,
      },
      out,
    );
    console.log("Oluşturuldu:", path.resolve(out));
  })();
}
