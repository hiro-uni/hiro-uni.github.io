// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

/** @returns {import('astro').AstroIntegration} */
function copySitemapPlugin() {
  return {
    name: "copy-sitemap",
    hooks: {
      "astro:build:done": async ({ dir, logger }) => {
        const outDir = fileURLToPath(dir);
        const sitemap0 = path.join(outDir, "sitemap-0.xml");
        const sitemap1 = path.join(outDir, "sitemap-1.xml");
        const sitemapIndex = path.join(outDir, "sitemap-index.xml");
        const sitemapXml = path.join(outDir, "sitemap.xml");

        const source = fs.existsSync(sitemap1)
          ? sitemapIndex
          : fs.existsSync(sitemap0)
            ? sitemap0
            : sitemapIndex;
        if (fs.existsSync(source)) {
          fs.copyFileSync(source, sitemapXml);
          logger.info(`Copied ${path.basename(source)} to sitemap.xml`);
        }
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  site: "https://hiro-uni.github.io",
  base: "/",
  trailingSlash: "always",

  redirects: {
    "/ggj27": "/ggj/",
    "/ggj25_interview/interview": "/interview/ggj25/page/",
    "/interview/ggj26_organizer": "/interview/ggj26_organizer/page/",
  },

  markdown: {
    rehypePlugins: [],
  },

  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const pathname = new URL(page).pathname;
        return (
          pathname !== "/interview/ggj26_organizer/" &&
          pathname !== "/ggj/cert/27/"
        );
      },
      serialize: (item) => {
        const pathname = new URL(item.url).pathname;
        if (pathname === "/ggj/" || pathname === "/ggj/en/") {
          return {
            ...item,
            links: [
              { lang: "ja", url: new URL("/ggj/", item.url).href },
              { lang: "en", url: new URL("/ggj/en/", item.url).href },
              { lang: "x-default", url: new URL("/ggj/", item.url).href },
            ],
          };
        }
        return item;
      },
    }),
    copySitemapPlugin(),
  ],
});
