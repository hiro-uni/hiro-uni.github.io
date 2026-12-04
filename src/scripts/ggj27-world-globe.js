import * as THREE from "three";
import { worldPlaces } from "../data/ggj27/world-places.js";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { Line2 } from "three/examples/jsm/lines/Line2.js";
import { LineGeometry } from "three/examples/jsm/lines/LineGeometry.js";
import { LineMaterial } from "three/examples/jsm/lines/LineMaterial.js";

const card = document.querySelector(".world-card");
const container = card?.querySelector(".world-canvas");
const marker = card?.querySelector(".world-pin-label");

if (card && container && marker) {
  try {
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(renderer.domElement);
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(35, 1, .1, 100);
    camera.position.set(0, 0, 4.3);
    scene.add(new THREE.AmbientLight(0xffffff, 2));
    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(3, 5, 8);
    scene.add(light);
    const earth = new THREE.Group();
    scene.add(earth);
    const pinRadius = 1.02;
    const routeSegments = 192;
    const turnDuration = 1600;
    const routeDrawDuration = 1100;
    const routeFadeStart = 1750;
    const routeEnd = 3250;
    const routeColor = new THREE.Color(getComputedStyle(card).getPropertyValue("--lime").trim());
    const route = new THREE.Group();
    const routeMaterial = new LineMaterial({
      color: routeColor,
      linewidth: 2.75,
      transparent: true,
      depthWrite: false,
    });
    const glowMaterial = routeMaterial.clone();
    glowMaterial.linewidth = 6;
    const routeLine = new Line2(new LineGeometry(), routeMaterial);
    const routeGlow = new Line2(routeLine.geometry, glowMaterial);
    const departure = new THREE.Mesh(
      new THREE.SphereGeometry(0.026, 12, 8),
      new THREE.MeshBasicMaterial({ color: routeColor, transparent: true, depthWrite: false }),
    );
    routeGlow.renderOrder = 1;
    routeLine.renderOrder = 2;
    departure.renderOrder = 3;
    route.add(routeGlow, routeLine, departure);
    route.visible = false;
    earth.add(route);

    const forward = new THREE.Vector3(0, 0, 1);
    const target = new THREE.Quaternion();
    const current = new THREE.Quaternion();
    const startRotation = new THREE.Quaternion();
    const alignedStart = new THREE.Quaternion();
    const sweepRotation = new THREE.Quaternion();
    const sweepAxis = new THREE.Vector3();
    const tiltAxis = new THREE.Vector3();
    const projected = new THREE.Vector3();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const point = new THREE.Vector3();
    let placeIndex;
    let loaded = false;
    let inView = false;
    let frame = 0;
    let elapsed = 0;
    let startTime = null;
    let nextFrameTime = 0;
    const frameInterval = 1000 / 60;
    let moving = false;
    let sweepAngle = 0;
    let turnProgress = 1;

    function buildRoute(from, to) {
      sweepAxis.crossVectors(from, to);
      if (sweepAxis.lengthSq() < 1e-12) {
        sweepAxis.crossVectors(from, Math.abs(from.z) < 0.9 ? forward : camera.up);
      }
      sweepAxis.normalize();
      const shortAngle = from.angleTo(to);
      sweepAngle = Math.random() < 0.5 ? shortAngle - 2 * Math.PI : shortAngle;
      // Factor out the sweep so the earth settles into the destination's usual orientation.
      alignedStart.copy(target).multiply(sweepRotation.setFromAxisAngle(sweepAxis, sweepAngle));
      const lift = THREE.MathUtils.clamp(Math.abs(sweepAngle) * 0.09, 0.04, 0.2);
      const points = Array.from({ length: routeSegments + 1 }, (_, i) => {
        const t = i / routeSegments;
        return from.clone().applyAxisAngle(sweepAxis, sweepAngle * t)
          .multiplyScalar(pinRadius + Math.sin(Math.PI * t) * lift);
      });
      routeLine.geometry.dispose();
      const geometry = new LineGeometry().setFromPoints(points);
      routeLine.geometry = geometry;
      routeGlow.geometry = geometry;
      departure.position.copy(points[0]);
    }

    function updateRoute() {
      route.visible = moving && elapsed < routeEnd;
      if (!route.visible) return;
      const draw = Math.min(elapsed / routeDrawDuration, 1);
      const opacity = 1 - THREE.MathUtils.smoothstep(elapsed, routeFadeStart, routeEnd);
      routeLine.geometry.instanceCount = Math.floor(routeSegments * (1 - (1 - draw) ** 3));
      routeMaterial.opacity = opacity;
      glowMaterial.opacity = opacity * 0.25;
      departure.material.opacity = opacity;
    }

    // Track the marker on the globe; the star backdrop moves separately.
    function setPlace(index, immediate = false) {
      if (index === placeIndex && !immediate) return;
      const [x, y] = (worldPlaces[index] || worldPlaces[0]).map;
      const phi = Math.PI * y / 512;
      const theta = Math.PI * 2 * x / 1024;
      moving = loaded && placeIndex !== undefined && !immediate && !reduced.matches;
      const previous = moving ? point.clone() : null;
      point.set(-Math.sin(phi) * Math.cos(theta), Math.cos(phi), Math.sin(phi) * Math.sin(theta));
      placeIndex = index;
      target.setFromUnitVectors(point, forward);
      if (previous) buildRoute(previous, point);
      card.classList.toggle("stars-shift", index % 2 === 1);
      startRotation.copy(current);
      elapsed = 0;
      startTime = null;
      nextFrameTime = 0;
      turnProgress = moving ? 0 : 1;
      if (!moving) {
        current.copy(target);
      }
      updateRoute();
      renderOnce();
      start();
    }
    function resize() {
      const width = container.clientWidth;
      const height = container.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      // At the default zoom the globe spans about 76% of the canvas height.
      camera.zoom = Math.min(1, camera.aspect / 0.8);
      camera.updateProjectionMatrix();
      renderOnce();
    }
    function renderOnce() {
      if (!loaded) return;
      earth.quaternion.copy(current);
      projected.copy(point).multiplyScalar(pinRadius).applyQuaternion(current);
      // On a long arc, wait until the destination is coming back into view.
      const horizon = pinRadius ** 2 / camera.position.z;
      const pinReveal = sweepAngle < 0 ? THREE.MathUtils.smoothstep(turnProgress, 0.45, 0.6) : 1;
      marker.style.opacity = pinReveal * THREE.MathUtils.smoothstep(projected.z, horizon, 0.55);
      const labelOpacity = moving ? THREE.MathUtils.smoothstep(elapsed, 850, turnDuration) : 1;
      marker.style.setProperty("--world-label-opacity", labelOpacity);
      projected.project(camera);
      marker.style.left = `${(projected.x * .5 + .5) * 100}%`;
      marker.style.top = `${(-projected.y * .5 + .5) * 100}%`;
      renderer.render(scene, camera);
    }
    function animate(time) {
      frame = 0;
      if (!inView || !loaded || !moving) return;
      if (startTime === null) startTime = time - elapsed;
      if (!nextFrameTime || time >= nextFrameTime - 0.5) {
        nextFrameTime = nextFrameTime ? Math.max(nextFrameTime + frameInterval, time) : time + frameInterval;
        elapsed = time - startTime;
        const progress = Math.min(elapsed / turnDuration, 1);
        turnProgress = 1 - (1 - progress) ** 3;
        sweepRotation.setFromAxisAngle(sweepAxis, -sweepAngle * turnProgress);
        current.slerpQuaternions(startRotation, alignedStart, turnProgress).multiply(sweepRotation);
        // Tilt away from the route plane mid-turn so the arc is visible in perspective.
        tiltAxis.copy(sweepAxis).applyQuaternion(current).cross(forward);
        const tiltAngle = 0.35 * Math.sin(Math.PI * turnProgress) * tiltAxis.length();
        current.premultiply(sweepRotation.setFromAxisAngle(tiltAxis.normalize(), tiltAngle));
        updateRoute();
        renderOnce();
        if (elapsed >= routeEnd) moving = false;
      }
      if (moving) frame = requestAnimationFrame(animate);
    }
    function start() { if (!frame && inView && loaded && moving) frame = requestAnimationFrame(animate); }
    card.addEventListener("world-place-change", (event) => setPlace(event.detail));
    reduced.addEventListener("change", () => {
      if (reduced.matches && moving) setPlace(placeIndex, true);
    });
    new ResizeObserver(resize).observe(container);
    new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (!inView && frame) {
        cancelAnimationFrame(frame);
        frame = 0;
        startTime = null;
        nextFrameTime = 0;
      }
      if (inView) start();
    }, { threshold: .1 }).observe(card);
    new GLTFLoader().load("/assets/ggj/earth.glb", ({ scene: model }) => {
      const bounds = new THREE.Box3().setFromObject(model);
      const center = bounds.getCenter(new THREE.Vector3());
      const size = bounds.getSize(new THREE.Vector3());
      const scale = 2 / Math.max(size.x, size.y, size.z);
      model.position.copy(center).multiplyScalar(-scale);
      model.scale.setScalar(scale);
      earth.add(model);
      loaded = true;
      card.classList.add("world-ready");
      setPlace(Number(card.dataset.worldIndex || 0), true);
      resize();
      start();
    }, undefined, () => { card.classList.add("world-failed"); });
  } catch {
    card.classList.add("world-failed");
  }
}
