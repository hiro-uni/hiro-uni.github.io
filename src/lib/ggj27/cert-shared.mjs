export const CERT_PAYLOAD_VERSION = 1;
export const CERT_EVENT_CODE = "ggj27";
export const CERT_PAGE_PATH = "/ggj/cert/27/";

const textEncoder = new TextEncoder();
const textDecoder = new TextDecoder();

/**
 * Encode raw bytes to unpadded Base64URL.
 * @param {Uint8Array} bytes
 * @returns {string}
 */
export function encodeBase64Url(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

/**
 * Decode an unpadded Base64URL string into raw bytes.
 * @param {string} value
 * @returns {Uint8Array}
 */
export function decodeBase64Url(value) {
  if (typeof value !== "string" || !/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error("Invalid Base64URL encoding");
  }
  const padded = value
    .replace(/-/g, "+")
    .replace(/_/g, "/")
    .padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/**
 * Validate and normalize a certificate participant record.
 * @param {{ id: string, name: string, issuedAt: string }} entry
 */
export function normalizeCertEntry(entry) {
  if (!entry || typeof entry !== "object") {
    throw new Error("Certificate entry must be an object");
  }
  const id = typeof entry.id === "string" ? entry.id.trim() : "";
  const name = typeof entry.name === "string" ? entry.name.trim() : "";
  const issuedAt =
    typeof entry.issuedAt === "string" ? entry.issuedAt.trim() : "";

  if (!id || !name || !issuedAt) {
    throw new Error("Certificate entry requires non-empty id, name, issuedAt");
  }
  return { id, name, issuedAt };
}

/**
 * Encode a certificate payload into a canonical Base64URL token.
 * @param {{ id: string, name: string, issuedAt: string }} entry
 * @returns {string}
 */
export function encodePayloadToken(entry) {
  const normalized = normalizeCertEntry(entry);
  const canonicalJson = JSON.stringify({
    v: CERT_PAYLOAD_VERSION,
    ev: CERT_EVENT_CODE,
    id: normalized.id,
    name: normalized.name,
    issuedAt: normalized.issuedAt,
  });
  return encodeBase64Url(textEncoder.encode(canonicalJson));
}

/**
 * Decode and validate a certificate payload token.
 * @param {string} payloadToken
 * @returns {{ ok: true, data: { v: number, ev: string, id: string, name: string, issuedAt: string } } | { ok: false, error: string }}
 */
export function decodePayloadToken(payloadToken) {
  try {
    const jsonBytes = decodeBase64Url(payloadToken);
    const parsed = JSON.parse(textDecoder.decode(jsonBytes));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, error: "Payload is not a JSON object" };
    }
    const keys = Object.keys(parsed);
    if (keys.length !== 5) {
      return { ok: false, error: "Unexpected payload fields" };
    }
    if (parsed.v !== CERT_PAYLOAD_VERSION || parsed.ev !== CERT_EVENT_CODE) {
      return { ok: false, error: "Unsupported certificate version or event" };
    }
    const normalized = normalizeCertEntry(parsed);
    return {
      ok: true,
      data: {
        v: CERT_PAYLOAD_VERSION,
        ev: CERT_EVENT_CODE,
        ...normalized,
      },
    };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Failed to decode payload",
    };
  }
}

/**
 * Build the signed verification URL for a participant certificate.
 * @param {string} siteOrigin
 * @param {string} payloadToken
 * @param {string} signatureToken
 * @returns {string}
 */
export function buildSignedCertUrl(siteOrigin, payloadToken, signatureToken) {
  const url = new URL(CERT_PAGE_PATH, siteOrigin);
  url.searchParams.set("p", payloadToken);
  url.searchParams.set("sig", signatureToken);
  return url.toString();
}

/**
 * Verify an ECDSA P-256 signed certificate token using Web Crypto API.
 * Works identically in browsers and Node 22+.
 * @param {{ payloadToken: string, signatureToken: string, publicKeyJwk: JsonWebKey }} params
 * @returns {Promise<{ valid: true, data: { v: number, ev: string, id: string, name: string, issuedAt: string } } | { valid: false, reason: string }>}
 */
export async function verifyCertToken({
  payloadToken,
  signatureToken,
  publicKeyJwk,
}) {
  if (!publicKeyJwk || typeof publicKeyJwk !== "object") {
    return { valid: false, reason: "Verification public key is not available" };
  }
  if (!payloadToken || !signatureToken) {
    return { valid: false, reason: "Missing payload or signature parameter" };
  }

  const decoded = decodePayloadToken(payloadToken);
  if (!decoded.ok) {
    return { valid: false, reason: decoded.error };
  }

  let signatureBytes;
  try {
    signatureBytes = decodeBase64Url(signatureToken);
  } catch {
    return { valid: false, reason: "Invalid signature encoding" };
  }

  // IEEE P1363 ECDSA P-256 signatures are always 64 bytes (r || s).
  if (signatureBytes.length !== 64) {
    return { valid: false, reason: "Invalid signature length" };
  }

  try {
    const cryptoKey = await globalThis.crypto.subtle.importKey(
      "jwk",
      publicKeyJwk,
      { name: "ECDSA", namedCurve: "P-256" },
      false,
      ["verify"],
    );
    const verified = await globalThis.crypto.subtle.verify(
      { name: "ECDSA", hash: "SHA-256" },
      cryptoKey,
      signatureBytes,
      textEncoder.encode(payloadToken),
    );
    if (!verified) {
      return { valid: false, reason: "Signature mismatch" };
    }
    return { valid: true, data: decoded.data };
  } catch (err) {
    return {
      valid: false,
      reason:
        err instanceof Error
          ? err.message
          : "Cryptographic verification failed",
    };
  }
}
