const maxZoom = 4;
const localCenterY = 322;

function inlineOffset(center, sceneSize, viewportSize, scale) {
  return Math.min(
    0,
    Math.max(
      viewportSize - sceneSize * scale,
      viewportSize / 2 - center * scale,
    ),
  );
}

function fitOffset(offset, sceneSize, viewportSize) {
  const remaining = viewportSize - sceneSize;
  return remaining > 0
    ? remaining / 2
    : Math.min(0, Math.max(remaining, offset));
}

function scaleBounds(height, terrainHeight) {
  const minScale = Math.max(1, height / terrainHeight);
  return { minScale, maxScale: Math.max(maxZoom, minScale) };
}

export function calculateMapCamera(
  geo,
  { width, height, view, expanded, touchCamera },
) {
  const naturalHeight = (width * geo.height) / geo.width;
  const terrainHeight = expanded
    ? naturalHeight
    : Math.max(height, Math.min(naturalHeight, height * 1.34));
  const unitX = width / geo.width;
  const unitY = terrainHeight / geo.height;
  const isLocal = view === "local";
  const expandedOverview = expanded && view === "overview";
  const [focusX, focusY] = {
    overview: expandedOverview ? [288, 344] : [geo.width / 2, 253],
    local: geo.spots.campus.overview,
    trip: [285, 315],
  }[view];
  const overviewScale = {
    overview: 1,
    local: 2.4,
    trip: Math.min(1.72, (2 * height) / terrainHeight),
  }[view];
  const overviewFrame = {
    x: inlineOffset(focusX * unitX, width, width, overviewScale),
    y: inlineOffset(focusY * unitY, terrainHeight, height, overviewScale),
    scale: overviewScale,
  };
  const localFrame = {
    x: 0,
    y: inlineOffset(localCenterY * unitY, terrainHeight, height, 1),
    scale: 1,
  };
  const inlineFrame = isLocal ? localFrame : overviewFrame;
  // The inactive scene stays positioned for the terrain transition.
  const inactiveFrame = isLocal ? overviewFrame : { ...localFrame, scale: 0.9 };
  let frame = inlineFrame;

  if (expanded) {
    const { minScale, maxScale } = scaleBounds(height, terrainHeight);
    // Match the reference framing and keep 590 map pixels visible on tall phones.
    const initialScale = expandedOverview
      ? Math.min(maxScale, Math.max(minScale, 2.3, height / (590 * unitY)))
      : Math.min(maxScale, Math.max(minScale, 1.25, inlineFrame.scale));
    const scale = Math.min(
      maxScale,
      Math.max(minScale, touchCamera?.scale ?? initialScale),
    );
    const [localFocusX, localFocusY] = geo.spots.campus.local;
    const centerX =
      touchCamera?.x ?? (isLocal ? localFocusX : focusX) / geo.width;
    const centerY =
      touchCamera?.y ?? (isLocal ? localFocusY : focusY) / geo.height;
    frame = {
      x: fitOffset(width / 2 - centerX * width * scale, width * scale, width),
      y: fitOffset(
        height / 2 - centerY * terrainHeight * scale,
        terrainHeight * scale,
        height,
      ),
      scale,
    };
  }

  return { ...frame, view, width, height, terrainHeight, inactiveFrame };
}

export function moveMapCamera(camera, from, to, { left, top }, factor) {
  const { minScale, maxScale } = scaleBounds(
    camera.height,
    camera.terrainHeight,
  );
  const scale = Math.min(maxScale, Math.max(minScale, camera.scale * factor));
  const ratio = scale / camera.scale;
  const sceneWidth = camera.width * scale;
  const sceneHeight = camera.terrainHeight * scale;
  const offsetX = to.x - left - (from.x - left - camera.x) * ratio;
  const offsetY = to.y - top - (from.y - top - camera.y) * ratio;
  return {
    x:
      (camera.width / 2 - fitOffset(offsetX, sceneWidth, camera.width)) /
      sceneWidth,
    y:
      (camera.height / 2 - fitOffset(offsetY, sceneHeight, camera.height)) /
      sceneHeight,
    scale,
  };
}
