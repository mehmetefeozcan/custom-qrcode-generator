// src/index.js
const { getMatrix } = require("./core/qr");
const { createLayout } = require("./utils/layout");
const { drawDots, drawEyes, drawLogo } = require("./core/svg");
const { saveAsPng } = require("./utils/image");
const { DEFAULTS } = require("./config/constants");

function generateQrSvg(opts) {
  const {
    data,
    size = DEFAULTS.SIZE,
    margin = DEFAULTS.MARGIN,
    bgColor = DEFAULTS.BG_COLOR,
    dotColor = DEFAULTS.DOT_COLOR,
    eyeColor = DEFAULTS.EYE_COLOR,
    eyePupilColor,
    dotScale = DEFAULTS.DOT_SCALE,
    logoBuffer,
    logoSizeRatio = DEFAULTS.LOGO_SIZE_RATIO,
    logoPadding = DEFAULTS.LOGO_PADDING,
    usePalette = false,
    dotType = "dot"
  } = opts;

  const matrix = getMatrix(data);
  const layout = createLayout(matrix.count, size, margin);
  const pupilColor = eyePupilColor || dotColor;
  const logoR = logoBuffer ? (size * logoSizeRatio) / 2 : 0;

  const parts = [];
  parts.push(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">`);
  parts.push(`<rect width="${size}" height="${size}" fill="${bgColor}"/>`);

  parts.push(drawDots(matrix, layout, { dotScale, logoR, logoPadding, usePalette, dotColor, dotType }));
  parts.push(drawLogo(logoBuffer, layout, { logoR, logoPadding, bgColor }));
  parts.push(drawEyes(layout, { eyeColor, pupilColor, bgColor }));

  parts.push(`</svg>`);
  return parts.join("");
}

async function generateQrPng(opts, outPath) {
  const svg = generateQrSvg(opts);
  return await saveAsPng(svg, outPath);
}

module.exports = { generateQrSvg, generateQrPng };
