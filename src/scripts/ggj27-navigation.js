import { worldPlaces } from "./ggj27-world-places.js";

(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;
  const isEnglish = document.documentElement.lang.toLowerCase().startsWith("en");
  const openLinkedFaq = (hash) => {
    const target = document.getElementById(hash.replace(/^#/, ""));
    if (target instanceof HTMLDetailsElement && target.closest(".faq-list")) {
      target.open = true;
    }
  };
  document.querySelector(".quick-faq")?.addEventListener("click", (event) => {
    const link = event.target.closest("a[href^='#']");
    if (link) openLinkedFaq(link.hash);
  });
  window.addEventListener("hashchange", () => openLinkedFaq(location.hash));
  openLinkedFaq(location.hash);
  for (const carousel of document.querySelectorAll(".ggj-card-carousel")) {
    const track = carousel.querySelector(".ggj-card-track");
    const cards = [...track.children];
    const previous = carousel.querySelector(".ggj-card-prev");
    const next = carousel.querySelector(".ggj-card-next");
    const position = carousel.querySelector(".ggj-card-position");
    const dots = position.querySelectorAll(".ggj-card-dot");
    const scrollPadLeft = () =>
      parseFloat(getComputedStyle(track).scrollPaddingLeft) || 0;
    const cardDistance = (card) =>
      card.getBoundingClientRect().left - track.getBoundingClientRect().left - scrollPadLeft();
    const activeIndex = () =>
      cards.reduce((best, card, index) =>
        Math.abs(cardDistance(card)) < Math.abs(cardDistance(cards[best])) ? index : best, 0);
    const updateControls = () => {
      const index = activeIndex();
      previous.setAttribute("aria-disabled", String(index === 0));
      next.setAttribute("aria-disabled", String(index === cards.length - 1));
      position.setAttribute(
        "aria-label",
        position.dataset.label.replace("{index}", String(index + 1)),
      );
      dots.forEach((dot, i) => dot.classList.toggle("is-active", i === index));
    };
    const go = (step) => {
      const card = cards[activeIndex() + step];
      if (card) track.scrollBy({ left: cardDistance(card) });
    };
    previous.addEventListener("click", () => go(-1));
    next.addEventListener("click", () => go(1));
    track.addEventListener("keydown", (event) => {
      if (event.target !== track || track.scrollWidth <= track.clientWidth) return;
      if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        go(event.key === "ArrowRight" ? 1 : -1);
      }
    });
    track.addEventListener("scroll", updateControls, { passive: true });
    window.addEventListener("resize", updateControls);
    carousel.classList.add("has-controls");
    updateControls();
  }
  const pastThemes = document.querySelector(".past-themes");
  const pastThemesViewport = pastThemes?.querySelector(".past-themes-viewport");
  const pastThemesTrack = pastThemes?.querySelector(".past-themes-track");
  if (pastThemes && pastThemesViewport && pastThemesTrack) {
    const dots = [...pastThemes.querySelectorAll(".past-themes-dot")];
    const getMaxScroll = () =>
      Math.max(0, pastThemesTrack.scrollWidth - pastThemesTrack.clientWidth);
    const getStepSize = () => {
      const firstCard = pastThemesTrack.firstElementChild;
      if (!firstCard) return pastThemesTrack.clientWidth * 0.8;
      const styles = getComputedStyle(pastThemesTrack);
      const gap = parseFloat(styles.columnGap || styles.gap || "0") || 0;
      return firstCard.getBoundingClientRect().width + gap;
    };
    const scrollToLeft = (left) => {
      const behavior = window.matchMedia("(prefers-reduced-motion: reduce)")
        .matches
        ? "instant"
        : "smooth";
      pastThemesTrack.scrollTo({
        left: Math.max(0, Math.min(getMaxScroll(), left)),
        behavior,
      });
    };
    const updatePastThemes = () => {
      const maxScroll = getMaxScroll();
      const current = pastThemesTrack.scrollLeft;
      pastThemesViewport.classList.toggle("can-scroll-left", current > 4);
      pastThemesViewport.classList.toggle(
        "can-scroll-right",
        current < maxScroll - 4,
      );
      if (dots.length > 0) {
        const progress =
          maxScroll > 0 ? Math.min(1, Math.max(0, current / maxScroll)) : 0;
        const activeDot = Math.round(progress * (dots.length - 1));
        dots.forEach((dot, i) => {
          const isActive = i === activeDot;
          dot.classList.toggle("is-active", isActive);
          dot.setAttribute("aria-pressed", String(isActive));
        });
      }
    };
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        const maxScroll = getMaxScroll();
        const ratio = dots.length > 1 ? i / (dots.length - 1) : 0;
        scrollToLeft(maxScroll * ratio);
      });
    });
    pastThemesTrack.addEventListener("keydown", (event) => {
      if (event.key === "ArrowRight") {
        event.preventDefault();
        scrollToLeft(pastThemesTrack.scrollLeft + getStepSize());
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        scrollToLeft(pastThemesTrack.scrollLeft - getStepSize());
      }
    });
    let isDragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    pastThemesTrack.addEventListener("pointerdown", (event) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      isDragging = true;
      dragStartX = event.clientX;
      dragStartScroll = pastThemesTrack.scrollLeft;
      pastThemesTrack.classList.add("is-dragging");
      pastThemesTrack.setPointerCapture(event.pointerId);
    });
    pastThemesTrack.addEventListener("pointermove", (event) => {
      if (!isDragging) return;
      pastThemesTrack.scrollLeft =
        dragStartScroll - (event.clientX - dragStartX);
    });
    const endDrag = (event) => {
      if (!isDragging) return;
      isDragging = false;
      pastThemesTrack.classList.remove("is-dragging");
      if (pastThemesTrack.hasPointerCapture(event.pointerId)) {
        pastThemesTrack.releasePointerCapture(event.pointerId);
      }
      updatePastThemes();
    };
    pastThemesTrack.addEventListener("pointerup", endDrag);
    pastThemesTrack.addEventListener("pointercancel", endDrag);
    pastThemesTrack.addEventListener("scroll", updatePastThemes, {
      passive: true,
    });
    window.addEventListener("resize", updatePastThemes);
    updatePastThemes();
    requestAnimationFrame(updatePastThemes);
  }
  const worldCard = document.querySelector(".world-card");
  if (worldCard) {
    const places = worldPlaces;
    const stage = worldCard.querySelector(".world-stage");
    const pinLabel = worldCard.querySelector(".world-pin-label");
    const bubble = worldCard.querySelector(".world-bubble");
    const locationLabel = worldCard.querySelector(".world-location");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const swipeMode = window.matchMedia(
      "(max-width: 800px), (max-width: 950px) and (pointer: coarse)",
    );
    let index = 0;
    let timer;
    let inView = false;
    let gesture;
    const show = (next) => {
      index = (next + places.length) % places.length;
      const place = places[index];
      bubble.textContent = place.phrase;
      bubble.lang = place.lang;
      locationLabel.textContent =
        isEnglish && place.locationEn ? place.locationEn : place.location;
      worldCard.dataset.worldIndex = String(index);
      worldCard.dispatchEvent(new CustomEvent("world-place-change", { detail: index }));
    };
    let manuallySelected = false;
    const select = (next) => {
      manuallySelected = true;
      stop();
      stage.classList.remove("show-swipe-hint");
      show(next);
    };
    worldCard.querySelector(".world-prev").addEventListener("click", () => select(index - 1));
    worldCard.querySelector(".world-next").addEventListener("click", () => select(index + 1));
    const stop = () => { window.clearInterval(timer); timer = undefined; };
    const updateAutoplay = () => {
      if (!inView || swipeMode.matches || reduced.matches || manuallySelected) {
        stop();
      } else if (!timer) {
        timer = window.setInterval(() => show(index + 1), 3500);
      }
    };
    const updateSwipeMode = () => {
      stage.classList.toggle("is-swipe-enabled", swipeMode.matches);
      pinLabel.setAttribute("aria-live", swipeMode.matches ? "polite" : "off");
      if (swipeMode.matches) {
        stage.tabIndex = 0;
      } else {
        stage.removeAttribute("tabindex");
        gesture = undefined;
      }
      updateAutoplay();
    };
    stage.addEventListener("pointerdown", (event) => {
      if (!swipeMode.matches || !event.isPrimary || event.button !== 0) return;
      gesture = { id: event.pointerId, x: event.clientX, y: event.clientY };
      stage.setPointerCapture(event.pointerId);
    });
    stage.addEventListener("pointerup", (event) => {
      if (gesture?.id !== event.pointerId) return;
      const dx = event.clientX - gesture.x;
      const dy = event.clientY - gesture.y;
      gesture = undefined;
      if (Math.abs(dx) >= 40 && Math.abs(dx) > Math.abs(dy)) {
        select(index + (dx < 0 ? 1 : -1));
      }
    });
    stage.addEventListener("lostpointercapture", (event) => {
      if (gesture?.id === event.pointerId) gesture = undefined;
    });
    stage.addEventListener("keydown", (event) => {
      if (!swipeMode.matches || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
      event.preventDefault();
      select(index + (event.key === "ArrowRight" ? 1 : -1));
    });
    updateSwipeMode();
    swipeMode.addEventListener("change", updateSwipeMode);
    reduced.addEventListener("change", updateAutoplay);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        updateAutoplay();
      }, { threshold: 0.3 }).observe(worldCard);
      const hintObserver = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < 0.3) return;
        if (!manuallySelected) stage.classList.add("show-swipe-hint");
        hintObserver.disconnect();
      }, { threshold: 0.3 });
      hintObserver.observe(stage);
    } else {
      inView = true;
      stage.classList.add("show-swipe-hint");
      updateAutoplay();
    }
  }
  const entryHeading = document.getElementById("entry-title");
  const entryIcon = entryHeading?.querySelector("i");
  if (entryHeading && entryIcon) {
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
    entryIcon.addEventListener("animationend", () => entryIcon.classList.remove("is-shaking"));
  }
  const entryButton = header.querySelector(".nav-entry");
  const floatingEntry = document.querySelector(".mobile-entry");
  const menuToggle = header.querySelector(".menu-toggle");
  const nav = header.querySelector("#main-nav");
  if (menuToggle && nav) {
    header.classList.add("has-menu-toggle");
    const setMenu = (open) => {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute(
        "aria-label",
        isEnglish
          ? open
            ? "Close menu"
            : "Open menu"
          : open
            ? "メニューを閉じる"
            : "メニューを開く",
      );
      header.classList.toggle("menu-open", open);
    };
    menuToggle.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
    nav.addEventListener("click", (event) => { if (event.target.closest("a")) setMenu(false); });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        setMenu(false);
        menuToggle.focus();
      }
    });
    window.addEventListener("resize", () => { if (window.innerWidth > 800) setMenu(false); });
  }
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let activeBurst;
  reducedMotion.addEventListener("change", () => {
    if (reducedMotion.matches) activeBurst?.();
  });

  function burstEntry(button) {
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
  }

  const hero = document.querySelector(".landing-hero");
  let scheduled = false;
  function update() {
    // Keep focused controls available even when scroll position changes.
    const pastHero = hero
      ? hero.getBoundingClientRect().bottom <= 0
      : window.scrollY > 80;
    const visible =
      pastHero ||
      header.classList.contains("menu-open") ||
      header.contains(document.activeElement);
    header.classList.toggle("is-visible", visible);
    const headerHeight = header.getBoundingClientRect().height;
    document.documentElement.style.setProperty(
      "--header-offset",
      `${headerHeight + 16}px`,
    );
    scheduled = false;
  }
  const schedule = () => {
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(update);
    }
  };
  document.addEventListener("focusin", (event) => {
    const control = event.target;
    if (
      !(control instanceof HTMLElement) ||
      !control.matches("a[href], button, summary, input, select, textarea") ||
      header.contains(control)
    )
      return;
    requestAnimationFrame(() => {
      if (document.activeElement !== control) return;
      update();
      const bounds = control.getBoundingClientRect();
      const top = header.classList.contains("is-visible")
        ? header.getBoundingClientRect().bottom + 16
        : 16;
      const bottom =
        floatingEntry &&
        floatingEntry !== control &&
        floatingEntry.getClientRects().length
          ? window.innerHeight -
            floatingEntry.getBoundingClientRect().height -
            32
          : window.innerHeight - 16;
      if (bounds.top < top || bounds.bottom > bottom) {
        const available = Math.max(0, bottom - top);
        const destination = top + Math.max(0, (available - bounds.height) / 2);
        window.scrollBy({ top: bounds.top - destination, behavior: "instant" });
        update();
      }
    });
  });
  document.addEventListener("click", (event) => {
    const link = event.target.closest?.('a[href^="#"]');
    if (
      !link ||
      event.defaultPrevented ||
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    )
      return;
    if (link === entryButton || link === floatingEntry) burstEntry(link);
    const id = link.getAttribute("href").slice(1);
    const target = document.getElementById(id);
    if (target && target.hasAttribute("tabindex")) {
      requestAnimationFrame(() => {
        target.focus({ preventScroll: true });
        update();
      });
    }
  });
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("pageshow", update);
  document.addEventListener("focusin", schedule);
  document.addEventListener("focusout", schedule);
  if (typeof ResizeObserver !== "undefined")
    new ResizeObserver(schedule).observe(header);
  update();
  // Off-screen navigation remains reachable by Tab and assistive technology.
  // Without JavaScript the header stays visible.
  header.classList.add("is-collapsible");
})();
