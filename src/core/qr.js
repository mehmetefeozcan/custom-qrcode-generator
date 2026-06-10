// src/core/qr.js
const qrcode = require("qrcode-generator");

function getMatrix(data, errorCorrectionLevel = "H") {
  const qr = qrcode(0, errorCorrectionLevel);
  qr.addData(data);
  qr.make();
  
  return {
    instance: qr,
    count: qr.getModuleCount(),
    isDark: (r, c) => qr.isDark(r, c),
  };
}

function getEyeRegions(count) {
  return [
    { r: 0, c: 0 },
    { r: 0, c: count - 7 },
    { r: count - 7, c: 0 },
  ];
}

module.exports = { getMatrix, getEyeRegions };
