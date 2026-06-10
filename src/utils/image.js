// src/utils/image.js
const sharp = require("sharp");
const fs = require("fs");

async function prepareLogo(logoPath) {
  if (!logoPath || !fs.existsSync(logoPath)) return null;
  
  return await sharp(logoPath)
    .resize(512, 512, { fit: "cover" })
    .png()
    .toBuffer();
}

async function saveAsPng(svgString, outPath) {
  await sharp(Buffer.from(svgString)).png().toFile(outPath);
  return outPath;
}

module.exports = { prepareLogo, saveAsPng };
