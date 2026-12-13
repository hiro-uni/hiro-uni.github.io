import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  buildSignedCertUrl,
  encodePayloadToken,
  verifyCertToken,
} from "../src/lib/ggj27/cert-shared.mjs";
import {
  loadCertificatesFile,
  resolveCertSigningConfig,
  signPayloadToken,
} from "../src/lib/ggj27/cert-server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function parseArgs(argv) {
  const opts = {
    site: "https://hiro-uni.github.io",
    outDir: path.join(rootDir, ".cert-output"),
  };
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--site" && argv[i + 1]) {
      opts.site = argv[++i];
    } else if (argv[i] === "--out-dir" && argv[i + 1]) {
      opts.outDir = path.resolve(rootDir, argv[++i]);
    }
  }
  return opts;
}

function escapeCsvCell(value) {
  const str = String(value);
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const { site, outDir } = parseArgs(process.argv.slice(2));
const signing = await resolveCertSigningConfig({
  rootDir,
  allowDevFallback: true,
});

if (
  signing.status === "unconfigured" ||
  !signing.privateJwk ||
  !signing.publicJwk
) {
  console.warn(
    "[cert:issue] GGJ_CERT_PRIVATE_KEY is not configured in CI. Skipping signed URL generation.",
  );
  process.exit(0);
}

const { event, participants } = loadCertificatesFile(rootDir);
const issuedRecords = [];

for (const participant of participants) {
  const payloadToken = encodePayloadToken(participant);
  const signatureToken = await signPayloadToken(
    payloadToken,
    signing.privateJwk,
  );
  const verification = await verifyCertToken({
    payloadToken,
    signatureToken,
    publicKeyJwk: signing.publicJwk,
  });
  if (!verification.valid) {
    throw new Error(
      `Self-verification failed for ${participant.id}: ${verification.reason}`,
    );
  }
  const url = buildSignedCertUrl(site, payloadToken, signatureToken);
  issuedRecords.push({
    ...participant,
    url,
  });
}

fs.mkdirSync(outDir, { recursive: true });

const jsonOutput = {
  generatedAt: new Date().toISOString(),
  keySource: signing.source,
  event: event?.code ?? "ggj27",
  site,
  count: issuedRecords.length,
  certificates: issuedRecords,
};

const jsonPath = path.join(outDir, "ggj27-cert-urls.json");
fs.writeFileSync(jsonPath, JSON.stringify(jsonOutput, null, 2), "utf8");

const csvLines = [
  ["id", "name", "issuedAt", "url"].join(","),
  ...issuedRecords.map((item) =>
    [item.id, item.name, item.issuedAt, item.url].map(escapeCsvCell).join(","),
  ),
];
const csvPath = path.join(outDir, "ggj27-cert-urls.csv");
// Prepend UTF-8 BOM for spreadsheet compatibility with Japanese characters.
fs.writeFileSync(csvPath, `\uFEFF${csvLines.join("\r\n")}\r\n`, "utf8");

console.log(
  `[cert:issue] Issued & verified ${issuedRecords.length} signed certificate URLs (source: ${signing.source}).`,
);
console.log(`[cert:issue] JSON: ${path.relative(rootDir, jsonPath)}`);
console.log(`[cert:issue] CSV:  ${path.relative(rootDir, csvPath)}`);
