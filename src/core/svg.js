// src/core/svg.js
const { DOT_PALETTE } = require("../config/constants");

function drawDots(matrix, layout, options) {
  const { dotScale, logoR, logoPadding, usePalette, dotType = "dot" } = options;
  const cellSize = layout.cellSize;
  const dotR = (cellSize * dotScale) / 2;
  const clearR = logoR ? (logoR * (1 + logoPadding) + cellSize * 0.5) : 0;
  
  const eyes = [
    { r: 0, c: 0 },
    { r: 0, c: matrix.count - 7 },
    { r: matrix.count - 7, c: 0 },
  ];

  const inEye = (r, c) =>
    eyes.some((e) => r >= e.r && r < e.r + 7 && c >= e.c && c < e.c + 7);

  const underLogo = (r, c) => {
    if (!logoR) return false;
    const dx = layout.getCoord(c) - layout.centerX;
    const dy = layout.getCoord(r) - layout.centerY;
    return Math.sqrt(dx * dx + dy * dy) <= clearR;
  };

  let dotsSvg = "";
  let colorIdx = 0;

  for (let r = 0; r < matrix.count; r++) {
    for (let c = 0; c < matrix.count; c++) {
      if (!matrix.isDark(r, c) || inEye(r, c) || underLogo(r, c)) continue;

      const color = usePalette 
        ? DOT_PALETTE[colorIdx % DOT_PALETTE.length] 
        : options.dotColor;
      
      const cx = layout.getCoord(c);
      const cy = layout.getCoord(r);

      if (dotType === "square") {
        const s = cellSize * dotScale;
        const x = cx - s / 2;
        const y = cy - s / 2;
        dotsSvg += `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${s.toFixed(2)}" height="${s.toFixed(2)}" fill="${color}"/>`;
      } else {
        dotsSvg += `<circle cx="${cx.toFixed(2)}" cy="${cy.toFixed(2)}" r="${dotR.toFixed(2)}" fill="${color}"/>`;
      }
      colorIdx++;
    }
  }
  return `<g>${dotsSvg}</g>`;
}

function drawEyes(layout, options) {
  const { eyeColor, pupilColor, bgColor } = options;
  const { cellSize, getPos } = layout;
  
  const eyes = [
    { r: 0, c: 0 },
    { r: 0, c: layout.count - 7 },
    { r: layout.count - 7, c: 0 },
  ];

  const roundRect = (x, y, w, h, rx, fill) =>
    `<rect x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${w.toFixed(2)}" height="${h.toFixed(2)}" rx="${rx.toFixed(2)}" ry="${rx.toFixed(2)}" fill="${fill}"/>`;

  return eyes.map(e => {
    const ex = getPos(e.c);
    const ey = getPos(e.r);
    return `
      ${roundRect(ex, ey, 7 * cellSize, 7 * cellSize, cellSize * 2.2, eyeColor)}
      ${roundRect(ex + cellSize, ey + cellSize, 5 * cellSize, 5 * cellSize, cellSize * 1.6, bgColor)}
      ${roundRect(ex + 2 * cellSize, ey + 2 * cellSize, 3 * cellSize, 3 * cellSize, cellSize * 1.1, pupilColor)}
    `;
  }).join("");
}

function drawLogo(logoBuffer, layout, options) {
  if (!logoBuffer) return "";
  
  const { logoR, logoPadding, bgColor } = options;
  const b64 = logoBuffer.toString("base64");
  const imgSize = logoR * 2;
  const imgX = layout.centerX - logoR;
  const imgY = layout.centerY - logoR;
  const ringR = logoR * (1 + logoPadding);

  return `
    <circle cx="${layout.centerX}" cy="${layout.centerY}" r="${ringR.toFixed(2)}" fill="${bgColor}"/>
    <defs><clipPath id="logoClip"><circle cx="${layout.centerX}" cy="${layout.centerY}" r="${logoR.toFixed(2)}"/></clipPath></defs>
    <image href="data:image/png;base64,${b64}" x="${imgX.toFixed(2)}" y="${imgY.toFixed(2)}" width="${imgSize.toFixed(2)}" height="${imgSize.toFixed(2)}" clip-path="url(#logoClip)" preserveAspectRatio="xMidYMid slice"/>
  `;
}

module.exports = { drawDots, drawEyes, drawLogo };
