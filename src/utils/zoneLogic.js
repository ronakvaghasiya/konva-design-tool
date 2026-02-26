export const MAX_LINES = 5;

export function getZoneBounds(lineIndex, stageWidthPx, stageHeightPx) {
  if (lineIndex < 0 || lineIndex >= MAX_LINES) {
    return { x: 0, y: 0, width: stageWidthPx, height: stageHeightPx / MAX_LINES };
  }
  const zoneHeight = stageHeightPx / MAX_LINES;
  return {
    x: 0,
    y: lineIndex * zoneHeight,
    width: stageWidthPx,
    height: zoneHeight,
  };
}

export function createDragBoundFunc(lineIndex, stageWidthPx, stageHeightPx) {
  const zone = getZoneBounds(lineIndex, stageWidthPx, stageHeightPx);
  return function (pos) {
    const node = this;
    const w = node.width() ?? 0;
    const h = node.height() ?? 0;
    let x = pos.x;
    let y = pos.y;
    if (x < zone.x) x = zone.x;
    if (x + w > zone.x + zone.width) x = zone.x + zone.width - w;
    if (y < zone.y) y = zone.y;
    if (y + h > zone.y + zone.height) y = zone.y + zone.height - h;
    return { x, y };
  };
}

export function clampPositionToZone(node, lineIndex, stageWidthPx, stageHeightPx) {
  const zone = getZoneBounds(lineIndex, stageWidthPx, stageHeightPx);
  const w = node.width() ?? 0;
  const h = node.height() ?? 0;
  let x = node.x() ?? 0;
  let y = node.y() ?? 0;
  if (x < zone.x) x = zone.x;
  if (x + w > zone.x + zone.width) x = zone.x + zone.width - w;
  if (y < zone.y) y = zone.y;
  if (y + h > zone.y + zone.height) y = zone.y + zone.height - h;
  node.position({ x, y });
}
