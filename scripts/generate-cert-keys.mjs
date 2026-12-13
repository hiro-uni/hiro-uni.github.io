import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { generateCertKeyPair } from "../src/lib/ggj27/cert-server.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

const args = new Set(process.argv.slice(2));
const writeEnv = args.has("--write-env");

const { privateJwk, publicJwk } = await generateCertKeyPair();
const privateJwkLine = JSON.stringify(privateJwk);

if (writeEnv) {
  const envPath = path.join(rootDir, ".env");
  let existing = fs.existsSync(envPath) ? fs.readFileSync(envPath, "utf8") : "";
  const entry = `GGJ_CERT_PRIVATE_KEY='${privateJwkLine}'`;
  if (/^GGJ_CERT_PRIVATE_KEY=/m.test(existing)) {
    existing = existing.replace(/^GGJ_CERT_PRIVATE_KEY=.*$/m, entry);
  } else {
    existing = existing
      ? `${existing.replace(/\s*$/, "")}\n${entry}\n`
      : `${entry}\n`;
  }
  fs.writeFileSync(envPath, existing, { encoding: "utf8", mode: 0o600 });
  console.log(`Updated ${envPath} with GGJ_CERT_PRIVATE_KEY.`);
}

console.log("=== GGJ27 Certificate ECDSA P-384 Keypair ===");
console.log("");
console.log("1) GitHub Secret Name: GGJ_CERT_PRIVATE_KEY");
console.log("   Secret Value (paste the single line below):");
console.log(privateJwkLine);
console.log("");
console.log("2) Derived Public JWK (automatically embedded at build time):");
console.log(JSON.stringify(publicJwk));
console.log("");
if (!writeEnv) {
  console.log(
    "Tip: Run `npm run cert:keygen -- --write-env` to save it into local .env.",
  );
}
