import "../../mockups/ggj/access-map/geo-data.js";
import "../../mockups/ggj/access-map/palette.js";
import "../../mockups/ggj/access-map/sprites.js";
import "../../mockups/ggj/access-map/tiles.js";
import { placesEn } from "../data/ggj-access-map-en.js";
import { animateSea } from "./ggj27-access-map-sea.js";
import {
  createRoutePlans,
  sampleRouteDots,
} from "./ggj27-access-map-routes.js";
import { enableMapGestures } from "./ggj27-access-map-gestures.js";

const section = document.querySelector("#access");
const english = section.dataset.language === "en";
const layout = section.querySelector(".access-layout");
const map = section.querySelector(".map-surface");
const expanded = section.querySelector(".map-expanded");
const expand = section.querySelector(".map-expand");
const markers = section.querySelector(".map-markers");
const back = section.querySelector(".map-back");
const googleMapsLink = map.querySelector(".map-google-link");
const panel = section.querySelector(".spot-panel");
const spotName = panel.querySelector(".spot-name");
const spotCopy = panel.querySelector(".spot-copy");
const spotLink = panel.querySelector(".spot-link");
const spotRoutes = panel.querySelector(".spot-routes");
const routeTimes = panel.querySelector(".route-times");
const overviewScene = map.querySelector(".scene-overview");
const localScene = map.querySelector(".scene-local");
const routeLayers = {
  overview: overviewScene.querySelector(".route-layer"),
  local: localScene.querySelector(".route-layer"),
};
const { geo, sprites, renderTerrain } = window.GGJAccessMap;
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const mobile = window.matchMedia(
  "(max-width: 800px), (max-width: 1024px) and (pointer: coarse)",
);
const maxZoom = 4;

const places = {
  hiroshima: {
    name: "JR広島駅",
    icon: "shinkansen",
    copy: "新幹線や山陽本線、広島電鉄が発着します。会場へはJR山陽本線で行くのが早いです。広電乗ってお昼に平和記念公園巡りもオススメ。",
  },
  busCenter: {
    name: "広島バスセンター",
    icon: "bus",
    copy: "広島市内のバスターミナル。市内の路線バスや県内外への高速バスが秒単位で発着します。",
  },
  airport: {
    name: "岩国錦帯橋空港",
    icon: "airplane",
    copy: "東京と沖縄からぶっ飛びカードでひとっ飛び。会場へは最短たったの1.5時間。間違って広島空港で降りるとスゴく遠いよ。",
    link: {
      url: "https://www.iwakuni-airport.jp/access/access-bus/",
      label: "岩国錦帯橋空港の連絡バス",
    },
  },
  ujina: {
    name: "広島港",
    icon: "ferry",
    copy: "海の玄関口。江田島や呉、愛媛からの旅人を迎える。",
    link: {
      url: "https://www.city.hiroshima.lg.jp/facility/port/1026902/1035953/1014528.html",
      label: "宇品旅客ターミナルへのアクセス",
    },
  },
  campus: {
    name: "広島工業大学",
    icon: "ggj",
    copy: "GGJ 2027の会場は、五日市キャンパスの新4号館 4階418号室（HIT Innovation Lab）です。",
  },
  bus: {
    name: "広島工大入口",
    icon: "bus",
    copy: "バスで降りるならここ、JR五日市駅南口から乗ってね。大学の正門が近くだけど、本数少なめなので時間に気をつけて。",
  },
  rakuraku: {
    name: "楽々園電停",
    icon: "tram",
    copy: "広島電鉄 宮島線の電停。広島工業大学の最寄り電停です。",
  },
  honoyu: {
    name: "ほの湯 楽々園",
    icon: "onsen",
    copy: "楽々園の目の前の温浴施設。GGJで疲れた正気を露天風呂や休憩スペースで補おう。",
  },
  jr: {
    name: "JR五日市駅",
    icon: "redWing",
    copy: "JR山陽本線の駅。岩国行きに乗れば宮島までスグ着くよ。",
  },
  kaikatsu: {
    name: "快活CLUB",
    icon: "cafe",
    copy: "JR五日市駅南口そばのネットカフェ。鍵付き個室もあり。手軽にリフレッシュしよう。",
  },
  ferry: {
    name: "宮島口・桟橋",
    icon: "ferry",
    copy: "宮島へのフェリーが発着する桟橋。JR宮島口駅と広電宮島口駅が近くにあります。",
  },
  miyajima: {
    name: "宮島（厳島神社）",
    icon: "torii",
    copy: "海にそびえ立つ大鳥居と神の島「厳島」。会場から鳥居まではたったの40分。初日の昼 や もう1泊 して観光しよう。",
  },
};

const views = {
  overview: {
    terrain: "overview",
    pins: [
      { spot: "hiroshima", position: "below" },
      { spot: "busCenter", position: "left" },
      { spot: "airport", position: "west-edge" },
      { spot: "ujina", position: "below" },
      {
        spot: "campus",
        label: "広島工業大学(会場)",
        labelEn: "HIT Campus (Venue)",
        next: "local",
      },
      { spot: "miyajima", label: "宮島", position: "right", next: "trip" },
    ],
  },
  local: {
    terrain: "local",
    pins: [
      { spot: "campus", position: "right" },
      { spot: "bus", position: "right" },
      { spot: "rakuraku", position: "left" },
      { spot: "honoyu", position: "right" },
      { spot: "jr", offset: [-12, -20] },
      { spot: "kaikatsu", position: "below", offset: [12, 30] },
    ],
  },
  trip: {
    terrain: "overview",
    pins: [
      { spot: "jr", position: "below" },
      { spot: "ferry", position: "left" },
      { spot: "miyajima", position: "right" },
    ],
  },
};

const { lonMin, lonMax, latMin, latMax } = geo.overview.bounds;
function overviewPoint(lat, lon) {
  return [
    ((lon - lonMin) / (lonMax - lonMin)) * geo.width,
    ((latMax - lat) / (latMax - latMin)) * geo.height,
  ];
}
const overviewPoints = {
  // Use the facility coordinates from the linked maps.
  busCenter: overviewPoint(34.3953, 132.4566),
  ujina: overviewPoint(34.352502, 132.455026),
};
const routePlans = createRoutePlans(geo, overviewPoints.busCenter, english);

const preparedTerrains = new Set();
let currentView = "overview";
let selectedSpot;
let transitionTimer;
let camera;
let touchCamera;
let activeRoute;
let routeStartedAt;
let drawnRouteSize;

function pointFor(spot, terrain) {
  return overviewPoints[spot] ?? geo.spots[spot][terrain];
}

function cameraOffset(center, renderedSize, viewportSize, scale) {
  return Math.min(
    0,
    Math.max(
      viewportSize - renderedSize * scale,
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

function boundsOverlap(a, b) {
  return (
    a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
  );
}

function updateAirportVisibility() {
  if (currentView !== "overview") return;
  const airport = markers.querySelector('[data-spot="airport"]');
  if (!mobile.matches) {
    airport.style.visibility = "";
    return;
  }
  const miyajima = markers.querySelector('[data-spot="miyajima"]');
  const miyajimaPin = miyajima.querySelector(".marker-pin");
  const miyajimaInView = boundsOverlap(
    map.getBoundingClientRect(),
    miyajimaPin.getBoundingClientRect(),
  );
  const overlapsAirport =
    miyajimaInView &&
    boundsOverlap(
      airport.getBoundingClientRect(),
      miyajima.getBoundingClientRect(),
    );
  airport.style.visibility = miyajimaInView && !overlapsAirport ? "" : "hidden";
}

function positionMap() {
  const width = map.clientWidth;
  const height = map.clientHeight;
  if (!width || !height) return;
  const naturalHeight = (width * geo.height) / geo.width;
  const terrainHeight = expanded.open
    ? naturalHeight
    : Math.max(height, Math.min(naturalHeight, height * 1.34));
  const unitX = width / geo.width;
  const unitY = terrainHeight / geo.height;
  map.style.setProperty("--terrain-height", `${terrainHeight}px`);

  const expandedOverview = expanded.open && currentView === "overview";
  const focus = {
    overview: expandedOverview ? [288, 344] : [geo.width / 2, 253],
    local: geo.spots.campus.overview,
    trip: [285, 315],
  }[currentView];
  const scale =
    currentView === "local"
      ? 2.4
      : currentView === "trip"
        ? Math.min(1.72, (2 * height) / terrainHeight)
        : 1;
  const x = cameraOffset(focus[0] * unitX, width, width, scale);
  const y = cameraOffset(focus[1] * unitY, terrainHeight, height, scale);
  const localY = cameraOffset(322 * unitY, terrainHeight, height, 1);
  const { terrain, pins } = views[currentView];
  const isLocal = terrain === "local";
  const defaultScale = isLocal ? 1 : scale;
  // The reference shows 590 map pixels vertically at 2.3×. Keep that framing on tall phones.
  const expandedScale = expandedOverview
    ? Math.min(maxZoom, Math.max(2.3, height / (590 * unitY)))
    : Math.max(1.25, defaultScale);
  const markerScale =
    touchCamera?.scale ?? (expanded.open ? expandedScale : defaultScale);
  let markerOffsetX = isLocal ? 0 : x;
  let markerOffsetY = isLocal ? localY : y;
  if (expanded.open) {
    const centerX = touchCamera?.x ?? (isLocal ? 0.5 : focus[0] / geo.width);
    const centerY = touchCamera?.y ?? (isLocal ? 322 : focus[1]) / geo.height;
    markerOffsetX = fitOffset(
      width / 2 - centerX * width * markerScale,
      width * markerScale,
      width,
    );
    markerOffsetY = fitOffset(
      height / 2 - centerY * terrainHeight * markerScale,
      terrainHeight * markerScale,
      height,
    );
  }

  camera = {
    width,
    height,
    terrainHeight,
    x: markerOffsetX,
    y: markerOffsetY,
    scale: markerScale,
    view: currentView,
  };
  const activeTransform = `translate(${markerOffsetX}px, ${markerOffsetY}px) scale(${markerScale})`;
  overviewScene.style.transform = isLocal
    ? `translate(${x}px, ${y}px) scale(${scale})`
    : activeTransform;
  localScene.style.transform = isLocal
    ? activeTransform
    : `translateY(${localY}px) scale(0.9)`;
  const { latMin, latMax, lonMin, lonMax } = geo[terrain].bounds;
  const longitudeSpan = lonMax - lonMin;
  const latitude =
    latMax -
    ((height / 2 - markerOffsetY) / (terrainHeight * markerScale)) *
      (latMax - latMin);
  const longitude =
    lonMin +
    ((width / 2 - markerOffsetX) / (width * markerScale)) * longitudeSpan;
  // Google Maps uses a 256-pixel world at zoom 0 and accepts integer zoom levels.
  const zoom = Math.round(
    Math.log2((360 * width * markerScale) / (256 * longitudeSpan)),
  );
  const params = new URLSearchParams({
    api: "1",
    map_action: "map",
    center: `${latitude.toFixed(6)},${longitude.toFixed(6)}`,
    zoom,
  });
  googleMapsLink.href = `https://www.google.com/maps/@?${params}`;
  pins.forEach(({ spot, offset = [0, 0] }, index) => {
    // The airport lies outside the map and uses screen-relative positioning.
    if (spot === "airport") return;
    const [pinX, pinY] = pointFor(spot, terrain);
    const marker = markers.children[index];
    marker.style.left = `${markerOffsetX + (pinX + offset[0]) * unitX * markerScale}px`;
    marker.style.top = `${markerOffsetY + (pinY + offset[1]) * unitY * markerScale}px`;
  });
  updateAirportVisibility();
  positionPanel();
  positionRouteDots();
}

function moveMap(from, to, factor = 1) {
  const bounds = map.getBoundingClientRect();
  const scale = Math.min(maxZoom, Math.max(1, camera.scale * factor));
  const ratio = scale / camera.scale;
  const width = camera.width * scale;
  const height = camera.terrainHeight * scale;
  const offsetX =
    to.x - bounds.left - (from.x - bounds.left - camera.x) * ratio;
  const offsetY = to.y - bounds.top - (from.y - bounds.top - camera.y) * ratio;
  touchCamera = {
    x: (camera.width / 2 - fitOffset(offsetX, width, camera.width)) / width,
    y: (camera.height / 2 - fitOffset(offsetY, height, camera.height)) / height,
    scale,
  };
  positionMap();
}

function positionPanel() {
  if (!selectedSpot) return;
  const { left, right } = markers
    .querySelector(`[data-spot="${selectedSpot}"]`)
    .getBoundingClientRect();
  const bounds = map.getBoundingClientRect();
  panel.dataset.side =
    left - bounds.left > bounds.right - right ? "left" : "right";
}

function selectSpot(spot) {
  selectedSpot = spot;
  panel.hidden = !spot;
  const place = english ? placesEn[spot] : places[spot];
  if (spot) {
    spotName.textContent = place.name;
    spotCopy.textContent = place.copy;
  }
  const link = places[spot]?.link;
  spotLink.hidden = !link;
  if (link) {
    spotLink.href = link.url;
    spotLink.textContent = place.linkLabel ?? link.label;
  }
  showRoutes(routePlans[currentView]?.[spot]);
  markers.querySelectorAll("button[aria-pressed]").forEach((marker) => {
    marker.setAttribute("aria-pressed", String(marker.dataset.spot === spot));
  });
  positionPanel();
}

function showRoutes(plan) {
  spotRoutes.hidden = !plan;
  routeTimes.replaceChildren();
  Object.values(routeLayers).forEach((layer) => layer.replaceChildren());
  activeRoute = plan;
  drawnRouteSize = undefined;
  routeStartedAt = performance.now();
  if (!plan) return;
  positionRouteDots();

  for (const { mode, label, minutes, legs } of plan.options) {
    const item = document.createElement("li");
    const heading = document.createElement("strong");
    item.dataset.mode = mode;
    heading.textContent = english
      ? `${label} · ~${minutes} min`
      : `${label} 約${minutes}分`;
    item.append(heading, legs);
    routeTimes.append(item);
  }
}

function positionRouteDots() {
  if (!activeRoute || camera?.view !== currentView) return;
  const unitX = (camera.width * camera.scale) / geo.width;
  const unitY = (camera.terrainHeight * camera.scale) / geo.height;
  if (drawnRouteSize?.x === unitX && drawnRouteSize.y === unitY) return;
  drawnRouteSize = { x: unitX, y: unitY };
  const layer = routeLayers[views[currentView].terrain];
  const elapsed = performance.now() - routeStartedAt;
  const svg = "http://www.w3.org/2000/svg";
  const groups = activeRoute.segments.map(({ mode, points, step }) => {
    const group = document.createElementNS(svg, "g");
    group.classList.add("route-dots");
    group.dataset.mode = mode;
    const dotWidth = 6 / unitX;
    const dotHeight = 6 / unitY;
    for (const { x, y, progress } of sampleRouteDots(points, unitX, unitY)) {
      const dot = document.createElementNS(svg, "rect");
      dot.classList.add("route-dot");
      dot.setAttribute("x", x - dotWidth / 2);
      dot.setAttribute("y", y - dotHeight / 2);
      dot.setAttribute("width", dotWidth);
      dot.setAttribute("height", dotHeight);
      dot.style.setProperty(
        "--route-delay",
        `${step * 360 + progress * 460 - elapsed}ms`,
      );
      group.append(dot);
    }
    return group;
  });
  layer.replaceChildren(...groups);
}

function createMarker({ spot, label, labelEn, position = "above", next }) {
  const { icon } = places[spot];
  const { name, pinLabel } = english ? placesEn[spot] : places[spot];
  const marker = document.createElement("button");
  marker.type = "button";
  marker.className = "map-marker";
  marker.dataset.spot = spot;
  marker.dataset.icon = icon;
  marker.dataset.position = position;
  const caption = document.createElement("span");
  caption.className = "marker-label";
  caption.textContent = english
    ? (labelEn ?? pinLabel ?? name)
    : (label ?? name);
  const pin = document.createElement("span");
  pin.className = "marker-pin";
  const image = document.createElement("img");
  image.alt = "";
  image.src = sprites.getIconDataUrl(icon, 2);
  pin.append(image);
  marker.append(caption, pin);

  if (next) {
    marker.setAttribute(
      "aria-label",
      english ? `Open the ${name} map` : `${caption.textContent}の地図を表示`,
    );
  } else {
    marker.setAttribute("aria-controls", panel.id);
    marker.setAttribute("aria-pressed", "false");
  }
  if (routePlans[currentView]?.[spot]) {
    marker.addEventListener("focus", () => {
      if (selectedSpot !== spot && marker.matches(":focus-visible"))
        selectSpot(spot);
    });
  }
  marker.addEventListener("click", (event) => {
    if (next) {
      showView(next);
      if (event.detail === 0) back.focus({ preventScroll: true });
    } else if (
      event.detail === 0 &&
      selectedSpot === spot &&
      routePlans[currentView]?.[spot]
    ) {
      selectSpot(spot);
    } else {
      selectSpot(selectedSpot === spot ? undefined : spot);
    }
  });
  return marker;
}

function syncBackButton() {
  const overview = currentView === "overview";
  back.hidden = overview && !expanded.open;
  back.setAttribute(
    "aria-label",
    overview ? back.dataset.closeLabel : back.dataset.backLabel,
  );
}

function showView(view) {
  const terrain = views[view].terrain;
  const previousTerrain = views[currentView].terrain;
  if (!preparedTerrains.has(terrain)) {
    renderTerrain[terrain](false);
    preparedTerrains.add(terrain);
  }
  const changed = view !== currentView;
  if (changed) touchCamera = undefined;
  const animate = changed && !reducedMotion.matches;
  clearTimeout(transitionTimer);
  map.toggleAttribute("data-animating", animate);
  setSeaTerrain(terrain, animate && previousTerrain !== terrain);
  currentView = view;
  map.dataset.view = view;
  syncBackButton();
  markers.replaceChildren(...views[view].pins.map(createMarker));
  selectSpot({ local: "campus", trip: "miyajima" }[view]);
  positionMap();

  if (animate) {
    markers.getAnimations().forEach((animation) => animation.cancel());
    markers.animate([{ opacity: 0 }, { opacity: 1 }], {
      delay: 240,
      duration: 360,
      easing: "ease-out",
      fill: "backwards",
    });
    transitionTimer = window.setTimeout(() => {
      map.removeAttribute("data-animating");
      setSeaTerrain(terrain, false);
    }, 640);
  }
}

back.addEventListener("click", (event) => {
  if (currentView === "overview") {
    collapseMap();
    return;
  }
  const previous = currentView === "local" ? "campus" : "miyajima";
  showView("overview");
  if (event.detail === 0)
    markers.querySelector(`[data-spot="${previous}"]`).focus();
});

function closePanel() {
  const marker = markers.querySelector(`[data-spot="${selectedSpot}"]`);
  marker?.focus({ preventScroll: true });
  selectSpot();
}

panel.querySelector(".spot-close").addEventListener("click", closePanel);
section.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !panel.hidden) {
    event.preventDefault();
    event.stopPropagation();
    closePanel();
  }
});

const resetGestures = enableMapGestures(map, () => expanded.open, moveMap);

function expandMap() {
  layout.style.minHeight = `${map.offsetHeight}px`;
  expanded.append(map, panel);
  expanded.showModal();
  syncBackButton();
  positionMap();
  back.focus({ preventScroll: true });
}

function collapseMap() {
  expanded.close();
  resetGestures();
  touchCamera = undefined;
  expanded.before(map, panel);
  layout.style.minHeight = "";
  syncBackButton();
  expand.hidden = !mobile.matches;
  positionMap();
  if (mobile.matches) expand.focus({ preventScroll: true });
}

expand.addEventListener("click", expandMap);
expanded.addEventListener("cancel", (event) => {
  event.preventDefault();
  collapseMap();
});

mobile.addEventListener("change", () => {
  if (expanded.open && !mobile.matches) {
    collapseMap();
    return;
  }
  expand.hidden = !mobile.matches;
  positionMap();
});
expand.hidden = !mobile.matches;

map.addEventListener("click", (event) => {
  if (event.target.closest("button, a")) return;
  if (mobile.matches && !expanded.open) {
    expandMap();
    return;
  }
  if (currentView !== "overview") return;
  const radius = Math.min(96, Math.max(36, map.clientWidth * 0.09));
  const nearby = views.overview.pins.find(({ spot, next }) => {
    if (!next) return false;
    const pin = markers.querySelector(`[data-spot="${spot}"] .marker-pin`);
    const { left, top, width, height } = pin.getBoundingClientRect();
    const dx = event.clientX - (left + width / 2);
    const dy = event.clientY - (top + height / 2);
    return Math.hypot(dx, dy) <= radius;
  });
  if (nearby) showView(nearby.next);
});

const setSeaTerrain = animateSea(
  map,
  {
    overview: overviewScene.querySelector(".sea-layer"),
    local: localScene.querySelector(".sea-layer"),
  },
  reducedMotion,
);
googleMapsLink.querySelector("img").src = sprites.getIconDataUrl("mapLink", 1);
section.querySelectorAll("[data-map-control-icon]").forEach((image) => {
  image.src = sprites.getIconDataUrl(image.dataset.mapControlIcon);
});

showView("overview");
new ResizeObserver(positionMap).observe(map);
