const decorations = {
  overview: {
    boats: [
      [475, 306],
      [307, 380],
      [618, 437],
      [808, 330],
      [412, 476],
    ],
    rafts: [
      [340, 342],
      [359, 350],
      [640, 371],
      [659, 378],
      [447, 444],
      [466, 453],
      [485, 462],
    ],
    gulls: [
      [342, 309],
      [425, 398],
      [469, 414],
      [767, 269],
      [823, 297],
    ],
  },
  local: {
    boats: [
      [690, 523],
      [718, 548],
      [576, 610],
    ],
    rafts: [
      [668, 545],
      [682, 557],
      [696, 569],
    ],
    gulls: [
      [632, 504],
      [694, 488],
      [547, 553],
    ],
  },
};

function ferryPosition(route, time) {
  // One second at each pier and eight seconds for each crossing.
  const cycle = time % 18;
  const outbound = Math.max(0, Math.min(1, (cycle - 1) / 8));
  const inbound = Math.max(0, Math.min(1, (cycle - 10) / 8));
  // Keep the hull in the water just off the pier at each end.
  const position = 0.3 + (outbound - inbound) * 1.48;
  const leg = Math.floor(position);
  const [startX, startY] = route[leg];
  const [endX, endY] = route[leg + 1];
  const progress = position - leg;
  return [
    startX + (endX - startX) * progress,
    startY + (endY - startY) * progress,
  ];
}

function createSeaLayer(canvas, area) {
  const { geo, decodeDem, sprites, palette } = window.GGJAccessMap;
  const { sea } = palette;
  const { width, height, gridW, gridH } = geo;
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;
  const dem = decodeDem(geo[area].demRle, gridW * gridH);
  const onWater = (x, y) =>
    dem[
      Math.floor((y * gridH) / height) * gridW + Math.floor((x * gridW) / width)
    ] === 0;

  const { boats, rafts, gulls } = decorations[area];
  const ferryRoute =
    area === "overview" ? geo.overview.routes.ferryMiyajima : null;
  const waves = [];
  for (let y = 18; y < height - 12; y += 38) {
    for (let x = 24 + (y % 24); x < width - 20; x += 88) {
      if (onWater(x - 12, y - 8) && onWater(x, y) && onWater(x + 16, y + 8)) {
        waves.push([x, y, (x * 11 + y * 7) % 13]);
      }
    }
  }

  function drawSprite(name, x, y, scale) {
    const sprite = sprites.getSprite(name);
    ctx.drawImage(
      sprite,
      Math.round(x - (sprite.width * scale) / 2),
      Math.round(y - sprite.height * scale),
      Math.round(sprite.width * scale),
      Math.round(sprite.height * scale),
    );
  }

  return (time) => {
    ctx.clearRect(0, 0, width, height);

    for (const [x, y, offset] of waves) {
      const frame = (Math.floor(time * 3) + offset) % 4;
      if (frame === 3) continue;
      const left = x + frame * 2;
      ctx.fillStyle = sea[frame === 1 ? 3 : 2];
      ctx.fillRect(left, y - 2, 8, 2);
      ctx.fillStyle = sea[2];
      ctx.fillRect(left - 4, y, 4, 2);
      ctx.fillRect(left + 8, y, 4, 2);
    }

    rafts.forEach(([x, y]) => drawSprite("oysterRaft", x, y, 1.35));
    boats.forEach(([x, y], index) => {
      const phase = time * 1.6 + index * 1.4;
      drawSprite(
        index % 2 === 0 ? "sailboatLarge" : "sailboatSmall",
        x + Math.sin(phase / 2) * 4,
        y + Math.cos(phase) * 2,
        1.9,
      );
    });
    if (ferryRoute) {
      const [x, y] = ferryPosition(ferryRoute, time);
      drawSprite("miyajimaFerry", x, y, 1.7);
    }
    gulls.forEach(([x, y], index) => {
      const phase = time + index * 0.9;
      drawSprite(
        Math.sin(phase * 9) > 0 ? "gullLift" : "gullGlide",
        x + Math.sin(phase * 0.75) * 19,
        y + Math.cos(phase * 1.35) * 6,
        1.4,
      );
    });
  };
}

export function animateSea(map, canvases, reducedMotion) {
  const layers = new Map();
  let terrain = "overview";
  let crossfading = false;
  let visible = false;
  let timer;

  function draw(time) {
    for (const [area, paint] of layers) {
      if (area === terrain || crossfading) paint(time);
    }
  }

  function syncPlayback() {
    window.clearInterval(timer);
    if (reducedMotion.matches) {
      draw(0);
    } else if (visible && !document.hidden) {
      draw(performance.now() / 1000);
      timer = window.setInterval(() => draw(performance.now() / 1000), 80);
    }
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncPlayback();
  }).observe(map);
  reducedMotion.addEventListener("change", syncPlayback);
  document.addEventListener("visibilitychange", syncPlayback);

  return (area, transitioning) => {
    terrain = area;
    crossfading = transitioning;
    if (!layers.has(area))
      layers.set(area, createSeaLayer(canvases[area], area));
    draw(reducedMotion.matches ? 0 : performance.now() / 1000);
  };
}
