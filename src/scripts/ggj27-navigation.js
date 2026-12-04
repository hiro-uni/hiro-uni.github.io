import {
  initCardCarousels,
  initPastThemesCarousel,
  initQuickFaqLinks,
} from "./ggj27-carousels.js";
import {
  createEntryBurster,
  initEntryHeadingShake,
} from "./ggj27-entry-effects.js";
import { initSiteHeader } from "./ggj27-header.js";
import { initWorldCard } from "./ggj27-world-card.js";

(() => {
  const header = document.querySelector(".site-header");
  if (!header) return;

  const isEnglish = document.documentElement.lang
    .toLowerCase()
    .startsWith("en");
  const floatingEntry = document.querySelector(".mobile-entry");

  initQuickFaqLinks();
  initCardCarousels();
  initPastThemesCarousel();
  initWorldCard(isEnglish);
  initEntryHeadingShake();

  const burstEntry = createEntryBurster(floatingEntry);
  initSiteHeader(header, {
    isEnglish,
    floatingEntry,
    onEntryLinkClick: burstEntry,
  });
})();
