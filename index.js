// index.js
const fs = require("fs");
const path = require("path");
const { generateQrPng } = require("./src/index");
const { prepareLogo } = require("./src/utils/image");

async function main() {
  const data = process.argv[2] || "https://google.com";
  const logoArg = process.argv[3];

  const logoBuffer = await prepareLogo(logoArg);

  // 1. Tip: Standart (Tek renkli, kare modüllü olabilir veya yuvarlak)
  await generateQrPng(
    {
      data,
      dotType: "dot",
      dotColor: "#000000",
      usePalette: false,
      logoBuffer,
    },
    "qr-standard.png",
  );

  // 2. Tip: Renkli (Multi-color palette, yuvarlak noktalar)
  await generateQrPng(
    {
      data,
      dotType: "dot",
      usePalette: true,
      logoBuffer,
    },
    "qr-colored.png",
  );

  console.log(
    "Her iki tip QR da oluşturuldu: qr-standard.png ve qr-colored.png",
  );
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = require("./src/index");
