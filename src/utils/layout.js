// src/utils/layout.js
function createLayout(count, size, margin) {
  const totalCells = count + margin * 2;
  const cellSize = size / totalCells;
  const offset = margin * cellSize;

  return {
    count,
    size,
    margin,
    cellSize,
    offset,
    centerX: size / 2,
    centerY: size / 2,
    getCoord: (pos) => offset + pos * cellSize + cellSize / 2,
    getPos: (pos) => offset + pos * cellSize,
  };
}

module.exports = { createLayout };
