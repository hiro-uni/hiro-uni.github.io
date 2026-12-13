import fs from "node:fs";
import path from "node:path";
import { createPrivateKey, webcrypto } from "node:crypto";
import { encodeBase64Url, normalizeCertEntry } from "./cert-shared.mjs";

const DEV_KEY_RELATIVE_PATH = path.join(".astro", "ggj27-dev-cert-key.json");
const textEncoder = new TextEncoder();

/**
 * Load environment variables from .env / .env.production if present,
 * without overriding variables already defined in process.env.
 * @param {string} rootDir
 */
export function loadLocalEnv(rootDir) {
  for (const filename of [".env", ".env.production"]) {
    const filePath = path.join(rootDir, filename);
    if (!fs.existsSync(filePath)) continue;

    const content = fs.readFileSync(filePath, "utf8");
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith("#")) continue;
      const eqIndex = line.indexOf("=");
      if (eqIndex <= 0) continue;

      const key = line.slice(0, eqIndex).trim();
      if (!key || Object.prototype.hasOwnProperty.call(process.env, key)) {
        continue;
      }

      let value = line.slice(eqIndex + 1).trim();
      if (
        (value.startsWith('"') && value.endsWith('"')) ||
        (value.startsWith("'") && value.endsWith("'"))
      ) {
        value = value.slice(1, -1);
      }
      process.env[key] = value;
    }
  }
}

/**
 * Parse a private key string (JWK JSON or PEM) into a P-384 EC private JWK.
 * @param {string} rawKey
 * @returns {JsonWebKey}
 */
export function parsePrivateKeyToJwk(rawKey) {
  const trimmed = rawKey.trim().replace(/\\n/g, "\n");
  let jwk;

  if (trimmed.startsWith("{")) {
    jwk = JSON.parse(trimmed);
  } else if (trimmed.includes("-----BEGIN")) {
    const keyObj = createPrivateKey(trimmed);
    jwk = keyObj.export({ format: "jwk" });
  } else {
    throw new Error(
      "GGJ_CERT_PRIVATE_KEY must be a JWK JSON object or PEM private key",
    );
  }

  if (
    !jwk ||
    jwk.kty !== "EC" ||
    jwk.crv !== "P-384" ||
    typeof jwk.d !== "string" ||
    typeof jwk.x !== "string" ||
    typeof jwk.y !== "string"
  ) {
    throw new Error("Private key must be a valid ECDSA P-384 keypair");
  }

  return {
    kty: "EC",
    crv: "P-384",
    x: jwk.x,
    y: jwk.y,
    d: jwk.d,
    ext: true,
    key_ops: ["sign"],
  };
}

/**
 * Derive the public-only JWK safe for embedding in the client bundle.
 * @param {JsonWebKey} privateJwk
 * @returns {JsonWebKey}
 */
export function toPublicJwk(privateJwk) {
  return {
    kty: "EC",
    crv: "P-384",
    x: privateJwk.x,
    y: privateJwk.y,
    ext: true,
    key_ops: ["verify"],
  };
}

/**
 * Generate a fresh ECDSA P-384 keypair as JWK objects.
 */
export async function generateCertKeyPair() {
  const keyPair = await webcrypto.subtle.generateKey(
    { name: "ECDSA", namedCurve: "P-384" },
    true,
    ["sign", "verify"],
  );
  const privateJwk = await webcrypto.subtle.exportKey(
    "jwk",
    keyPair.privateKey,
  );
  const publicJwk = toPublicJwk(privateJwk);
  return { privateJwk, publicJwk };
}

/**
 * Resolve the signing configuration for build/CLI scripts.
 * @param {{ rootDir: string, allowDevFallback?: boolean }} options
 */
export async function resolveCertSigningConfig({
  rootDir,
  allowDevFallback = true,
}) {
  loadLocalEnv(rootDir);

  const rawEnvKey = process.env.GGJ_CERT_PRIVATE_KEY?.trim();
  if (rawEnvKey) {
    const privateJwk = parsePrivateKeyToJwk(rawEnvKey);
    return {
      status: "configured",
      source: "env",
      privateJwk,
      publicJwk: toPublicJwk(privateJwk),
    };
  }

  const isCI = Boolean(process.env.CI || process.env.GITHUB_ACTIONS);
  if (isCI || !allowDevFallback) {
    return {
      status: "unconfigured",
      source: isCI ? "ci-missing" : "env-missing",
      privateJwk: null,
      publicJwk: null,
    };
  }

  // Local development fallback so `astro dev` / `npm run build` works before secrets are set.
  const devKeyPath = path.join(rootDir, DEV_KEY_RELATIVE_PATH);
  let privateJwk;
  if (fs.existsSync(devKeyPath)) {
    try {
      const stored = fs.readFileSync(devKeyPath, "utf8");
      privateJwk = parsePrivateKeyToJwk(stored);
    } catch {
      privateJwk = null;
    }
  }
  if (!privateJwk) {
    const generated = await generateCertKeyPair();
    privateJwk = generated.privateJwk;
    fs.mkdirSync(path.dirname(devKeyPath), { recursive: true });
    fs.writeFileSync(devKeyPath, JSON.stringify(privateJwk, null, 2), "utf8");
  }

  return {
    status: "dev-fallback",
    source: "dev-local",
    privateJwk,
    publicJwk: toPublicJwk(privateJwk),
  };
}

/**
 * Sign a canonical Base64URL payload token with an ECDSA P-384 private JWK.
 * @param {string} payloadToken
 * @param {JsonWebKey} privateJwk
 * @returns {Promise<string>}
 */
export async function signPayloadToken(payloadToken, privateJwk) {
  const cryptoKey = await webcrypto.subtle.importKey(
    "jwk",
    privateJwk,
    { name: "ECDSA", namedCurve: "P-384" },
    false,
    ["sign"],
  );
  const signatureBuffer = await webcrypto.subtle.sign(
    { name: "ECDSA", hash: "SHA-384" },
    cryptoKey,
    textEncoder.encode(payloadToken),
  );
  return encodeBase64Url(new Uint8Array(signatureBuffer));
}

/**
 * Load and validate `src/data/ggj27/certificates.json`.
 * @param {string} rootDir
 */
export function loadCertificatesFile(rootDir) {
  const dataPath = path.join(rootDir, "src/data/ggj27/certificates.json");
  const raw = JSON.parse(fs.readFileSync(dataPath, "utf8"));
  if (!raw || !Array.isArray(raw.participants)) {
    throw new Error("certificates.json must contain a participants array");
  }

  const seenIds = new Set();
  const participants = raw.participants.map((entry, idx) => {
    const normalized = normalizeCertEntry(entry);
    if (seenIds.has(normalized.id)) {
      throw new Error(
        `Duplicate certificate id "${normalized.id}" at index ${idx}`,
      );
    }
    seenIds.add(normalized.id);
    return normalized;
  });

  return {
    event: raw.event,
    participants,
  };
}
