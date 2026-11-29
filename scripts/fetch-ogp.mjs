import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const CONTENT_DIR = path.resolve(__dirname, "../src/content");
const PAGES_DIR = path.resolve(__dirname, "../src/pages");
const CACHE_FILE = path.resolve(__dirname, "../src/data/ogp-cache.json");
const DATA_DIR = path.dirname(CACHE_FILE);

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// Load existing cache
let cache = {};
if (fs.existsSync(CACHE_FILE)) {
  const content = fs.readFileSync(CACHE_FILE, "utf-8");
  try {
    const parsed = JSON.parse(content);
    cache = Array.isArray(parsed) ? {} : parsed;
  } catch {
    cache = {};
  }
}

function getFilesRecursively(dir) {
  let results = [];
  const list = fs.readdirSync(dir);
  list.forEach((file) => {
    file = path.join(dir, file);
    const stat = fs.statSync(file);
    if (stat && stat.isDirectory()) {
      results = results.concat(getFilesRecursively(file));
    } else if (
      file.endsWith(".md") ||
      file.endsWith(".mdx") ||
      file.endsWith(".astro")
    ) {
      results.push(file);
    }
  });
  return results;
}

function isMetadataEmpty(entry) {
  return !entry || (!entry.title && !entry.description && !entry.image);
}

function decodeEntities(str) {
  return str
    ? str
        .replace(/&amp;/g, "&")
        .replace(/&quot;/g, '"')
        .replace(/&lt;/g, "<")
        .replace(/&gt;/g, ">")
        .replace(/&#39;/g, "'")
    : "";
}

function normalizeMetadata(raw, url) {
  let image = (raw.image || "").trim();
  if (image && !image.startsWith("http")) {
    const urlObj = new URL(url);
    image = new URL(image, urlObj.origin).toString();
  }

  return {
    title: (raw.title || "").trim(),
    description: (raw.description || "").trim(),
    image,
    siteName: (raw.siteName || "").trim() || new URL(url).hostname,
  };
}

async function fetchOgp(url) {
  try {
    console.log(`Fetching OGP for: ${url}`);
    const response = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
    });
    if (!response.ok) {
      console.warn(
        `HTTP ${response.status} while fetching OGP for ${url}; trying fallback.`,
      );
      return null;
    }

    const html = await response.text();

    const titleMatch =
      html.match(/<meta property="og:title" content="([^"]+)"/i) ||
      html.match(/<title>([^<]+)<\/title>/i);
    const descMatch =
      html.match(/<meta property="og:description" content="([^"]+)"/i) ||
      html.match(/<meta name="description" content="([^"]+)"/i);
    const imageMatch = html.match(
      /<meta property="og:image" content="([^"]+)"/i,
    );
    const siteNameMatch = html.match(
      /<meta property="og:site_name" content="([^"]+)"/i,
    );

    const metadata = normalizeMetadata(
      {
        title: decodeEntities(titleMatch ? titleMatch[1] : ""),
        description: decodeEntities(descMatch ? descMatch[1] : ""),
        image: decodeEntities(imageMatch ? imageMatch[1] : ""),
        siteName: decodeEntities(siteNameMatch ? siteNameMatch[1] : ""),
      },
      url,
    );

    if (isMetadataEmpty(metadata)) {
      console.warn(
        `No OGP metadata found in response for ${url}; trying fallback.`,
      );
      return null;
    }

    return metadata;
  } catch (error) {
    console.error(`Failed to fetch OGP for ${url}:`, error.message);
    return null;
  }
}

async function fetchOgpViaChrome(url) {
  if (process.platform !== "darwin") {
    console.warn(
      `Chrome fallback is only supported on macOS; skipping ${url}.`,
    );
    return null;
  }

  const extractJs = `(() => {
    const get = (sel) => document.querySelector(sel)?.getAttribute("content") || "";
    const title = get('meta[property="og:title"]') || document.title || "";
    const description = get('meta[property="og:description"]') || get('meta[name="description"]');
    const image = get('meta[property="og:image"]');
    const siteName = get('meta[property="og:site_name"]');
    const isChallenge =
      document.title === "Just a moment..." ||
      document.title === "Attention Required! | Cloudflare" ||
      Boolean(document.querySelector("#challenge-running, #cf-challenge-running"));
    const ready = !isChallenge && Boolean(title || description || image);
    return JSON.stringify({ ready, title, description, image, siteName });
  })()`;

  const appleScript = `
on run argv
  set targetUrl to item 1 of argv
  set jsCode to item 2 of argv

  if application "Google Chrome" is not running then
    return "CHROME_NOT_RUNNING"
  end if

  tell application "Google Chrome"
    if (count of windows) = 0 then
      make new window
    end if
    set newTab to make new tab at end of tabs of front window with properties {URL:targetUrl}
    set resultJson to ""
    try
      repeat 30 times
        delay 0.5
        if (loading of newTab) is false then
          set raw to execute newTab javascript jsCode
          if raw contains "\\"ready\\":true" then
            set resultJson to raw
            exit repeat
          end if
          set resultJson to raw
        end if
      end repeat
    on error errMsg
      try
        close newTab
      end try
      error errMsg
    end try
    try
      close newTab
    end try
    return resultJson
  end tell
end run
`;

  try {
    console.log(`Fetching OGP via Google Chrome for: ${url}`);
    const stdout = execFileSync("osascript", ["-", url, extractJs], {
      input: appleScript,
      encoding: "utf-8",
      timeout: 30000,
    });

    const output = stdout.trim();
    if (output === "CHROME_NOT_RUNNING") {
      console.warn(
        `Google Chrome is not running; skipping Chrome fallback for ${url}.`,
      );
      return null;
    }

    if (!output) {
      return null;
    }

    const parsed = JSON.parse(output);
    if (!parsed.ready) {
      console.warn(
        `Chrome fallback did not finish loading or was blocked for ${url}.`,
      );
      return null;
    }
    const metadata = normalizeMetadata(parsed, url);
    if (isMetadataEmpty(metadata)) {
      console.warn(`Chrome fallback returned empty OGP metadata for ${url}.`);
      return null;
    }
    return metadata;
  } catch (error) {
    const msg = error.stderr || error.message || "";
    if (msg.includes("JavaScript through AppleScript")) {
      console.error(
        "Chrome で Apple Events からの JavaScript 実行が無効です。「表示 > 開発/管理 > Apple Events からの JavaScript を許可」を有効にしてください。",
      );
    } else {
      console.error(`Chrome fallback failed for ${url}:`, msg.trim());
    }
    return null;
  }
}

async function main() {
  const files = [
    ...getFilesRecursively(CONTENT_DIR),
    ...getFilesRecursively(PAGES_DIR),
  ];

  const urls = new Set();

  for (const file of files) {
    const content = fs.readFileSync(file, "utf-8");

    // Legacy [ogp:URL] syntax
    const legacyMatches = content.matchAll(/\[ogp:(https?:\/\/[^\]\s]+)\]/g);
    for (const match of legacyMatches) {
      urls.add(match[1]);
    }

    // New <OGP url="URL" /> syntax
    const newMatches = content.matchAll(
      /<OGP\s+url=["'](https?:\/\/[^"'\s]+)["']/g,
    );
    for (const match of newMatches) {
      urls.add(match[1]);
    }
  }

  let updated = false;
  for (const url of urls) {
    if (isMetadataEmpty(cache[url])) {
      let metadata = await fetchOgp(url);
      if (!metadata) {
        metadata = await fetchOgpViaChrome(url);
      }
      if (metadata && !isMetadataEmpty(metadata)) {
        cache[url] = metadata;
        updated = true;
      }
    }
  }

  if (updated) {
    fs.writeFileSync(CACHE_FILE, JSON.stringify(cache, null, 2));
    console.log(`OGP cache updated with ${Object.keys(cache).length} entries.`);
  } else {
    console.log("No new OGP links found.");
  }
}

main();
