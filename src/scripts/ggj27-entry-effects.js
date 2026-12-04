export function initEntryHeadingShake() {
  const entryHeading = document.getElementById("entry-title");
  const entryIcon = entryHeading?.querySelector("i");
  if (!entryHeading || !entryIcon) return;

  const shakeIcon = () => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    entryIcon.classList.remove("is-shaking");
    void entryIcon.offsetWidth;
    entryIcon.classList.add("is-shaking");
  };
  entryHeading.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") shakeIcon();
  });
  entryHeading.addEventListener("pointerdown", (event) => {
    if (event.pointerType === "touch") shakeIcon();
  });
  entryIcon.addEventListener("animationend", () =>
    entryIcon.classList.remove("is-shaking"),
  );
}

export function createEntryBurster(floatingEntry) {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeBurst;
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) activeBurst?.();
  });

  return function burstEntry(button) {
    if (reducedMotion.matches) return;
    activeBurst?.();
    const fromCorner = button === floatingEntry;
    const bounds = button.getBoundingClientRect();
    const centerX = bounds.left + bounds.width / 2;
    const centerY = bounds.top + bounds.height / 2;
    const layer = document.createElement("div");
    layer.className = "entry-burst";
    layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
    const animations = [];

    function scatter(node, x, y, dx, dy, rotation, duration, smoke = false) {
      node.style.left = `${x}px`;
      node.style.top = `${y}px`;
      layer.append(node);
      const transform = (progress, fall, scale) =>
        `translate(-50%, -50%) translate(${dx * progress}px, ${dy * progress + fall}px) rotate(${rotation * progress}deg) scale(${scale})`;
      animations.push(
        node.animate(
          [
            { transform: transform(0, 0, smoke ? 0.3 : 1), opacity: 1 },
            {
              transform: transform(0.55, 12, smoke ? 1.5 : 1.15),
              opacity: smoke ? 0.45 : 1,
              offset: 0.45,
            },
            {
              transform: transform(1, smoke ? -25 : 160, smoke ? 2.8 : 0.65),
              opacity: 0,
            },
          ],
          { duration, easing: "cubic-bezier(.12,.55,.4,1)", fill: "forwards" },
        ),
      );
    }

    // Measure each glyph before hiding the label so the burst starts in place.
    const icon = button.querySelector("i");
    const label = button.querySelector("span");
    const pieces = [];
    if (icon)
      pieces.push({
        node: icon.cloneNode(true),
        bounds: icon.getBoundingClientRect(),
      });
    if (label) {
      const walker = document.createTreeWalker(label, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const text = walker.currentNode;
        let offset = 0;
        for (const character of text.textContent) {
          const range = document.createRange();
          range.setStart(text, offset);
          offset += character.length;
          range.setEnd(text, offset);
          if (!character.trim()) continue;
          const node = document.createElement("span");
          node.textContent = character;
          node.style.font = getComputedStyle(text.parentElement).font;
          pieces.push({ node, bounds: range.getBoundingClientRect() });
        }
      }
    }
    const style = getComputedStyle(button);
    layer.style.font = style.font;
    layer.style.color = style.color;
    pieces.forEach(({ node, bounds: pieceBounds }, index) => {
      node.classList.add("entry-burst-piece");
      const spread = (index + 0.5) / pieces.length;
      const angle = (fromCorner ? 1 + spread / 2 : spread) * Math.PI;
      const distance = 120 + Math.random() * 100;
      scatter(
        node,
        pieceBounds.left + pieceBounds.width / 2,
        pieceBounds.top + pieceBounds.height / 2,
        Math.cos(angle) * distance,
        Math.sin(angle) * distance - 70,
        (index % 2 ? 1 : -1) * (100 + Math.random() * 200),
        1100,
      );
    });
    for (let index = 0; index < 24; index++) {
      const smoke = index < 8;
      const particle = document.createElement("span");
      particle.className = smoke ? "entry-burst-smoke" : "entry-burst-spark";
      const angle = Math.random() * Math.PI * 2;
      const distance = smoke
        ? 35 + Math.random() * 60
        : 75 + Math.random() * 130;
      if (!smoke)
        particle.style.background = ["#d7ff3f", "#ffbb44", "#168b9c"][
          index % 3
        ];
      scatter(
        particle,
        centerX,
        centerY,
        Math.cos(angle) * distance,
        Math.sin(angle) * distance - 30,
        Math.random() * 360,
        smoke ? 850 : 1000,
        smoke,
      );
    }
    button.classList.add("is-bursting");
    const restoreTimer = window.setTimeout(
      () => button.classList.remove("is-bursting"),
      650,
    );
    const cleanup = () => {
      if (activeBurst !== cleanup) return;
      activeBurst = undefined;
      window.clearTimeout(restoreTimer);
      button.classList.remove("is-bursting");
      animations.forEach((animation) => animation.cancel());
      layer.remove();
    };
    activeBurst = cleanup;
    Promise.allSettled(animations.map((animation) => animation.finished)).then(
      cleanup,
    );
  };
}
