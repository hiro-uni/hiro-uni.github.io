export function initSiteHeader(
  header,
  { isEnglish, floatingEntry, onEntryLinkClick },
) {
  const entryButton = header.querySelector(".nav-entry");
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
    menuToggle.addEventListener("click", () =>
      setMenu(menuToggle.getAttribute("aria-expanded") !== "true"),
    );
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", (event) => {
      if (
        event.key === "Escape" &&
        menuToggle.getAttribute("aria-expanded") === "true"
      ) {
        setMenu(false);
        menuToggle.focus();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 800) setMenu(false);
    });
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
        window.scrollBy({
          top: bounds.top - destination,
          behavior: "instant",
        });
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
    if (link === entryButton || link === floatingEntry) {
      onEntryLinkClick?.(link);
    }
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
  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(schedule).observe(header);
  }
  update();
  // Off-screen navigation remains reachable by Tab and assistive technology.
  // Without JavaScript the header stays visible.
  header.classList.add("is-collapsible");
}
