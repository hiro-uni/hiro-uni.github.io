export function enableMapGestures(map, isExpanded, moveCamera) {
  const pointers = new Map();
  let previous;
  let moved = false;

  function measure() {
    const [first, second] = pointers.values();
    if (!second) return { ...first, distance: 0 };
    return {
      x: (first.x + second.x) / 2,
      y: (first.y + second.y) / 2,
      distance: Math.hypot(first.x - second.x, first.y - second.y),
    };
  }

  function capturePointers() {
    moved = true;
    for (const id of pointers.keys()) map.setPointerCapture(id);
  }

  map.addEventListener("pointerdown", (event) => {
    if (!pointers.size) moved = false;
    if (
      !isExpanded() ||
      event.button !== 0 ||
      pointers.size >= 2 ||
      event.target.closest("a, button:not(.map-marker)")
    ) {
      return;
    }
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    previous = measure();
    if (pointers.size === 2) capturePointers();
  });

  map.addEventListener("pointermove", (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    const next = measure();
    if (!moved) {
      if (Math.hypot(next.x - previous.x, next.y - previous.y) < 5) return;
      capturePointers();
    }
    const scale = previous.distance ? next.distance / previous.distance : 1;
    moveCamera(previous, next, scale);
    previous = next;
  });

  function releasePointer(event) {
    if (!pointers.delete(event.pointerId)) return;
    previous = pointers.size ? measure() : undefined;
  }

  map.addEventListener("pointerup", releasePointer);
  map.addEventListener("pointercancel", releasePointer);
  map.addEventListener(
    "click",
    (event) => {
      if (!moved || !event.detail) return;
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true,
  );

  return () => {
    pointers.clear();
    previous = undefined;
    moved = false;
  };
}
