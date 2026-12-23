// Passwords, one-time codes and random tokens. Plain JS so the command-line
// scripts can use the same code.
import { createHash, createHmac, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const COST = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

/** @param {string} password */
export async function hashPassword(password) {
  const salt = randomBytes(16);
  const key = await derive(password.normalize("NFKC"), salt, 32, COST);
  return `s1$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

// Checked when an account does not exist, so both cases take equally long.
const DUMMY = `s1$${randomBytes(16).toString("base64url")}$${randomBytes(32).toString("base64url")}`;

/** @param {string} password @param {string | undefined} stored */
export async function checkPassword(password, stored) {
  const real = stored?.startsWith("s1$");
  const [, salt, key] = (real ? stored : DUMMY).split("$");
  const got = await derive(password.normalize("NFKC"), Buffer.from(salt, "base64url"), 32, COST);
  return timingSafeEqual(got, Buffer.from(key, "base64url")) && !!real;
}

export const newToken = () => randomBytes(32).toString("base64url");
/** @param {string} t */
export const hashToken = (t) => createHash("sha256").update(t).digest("hex");

const B32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
export const newTotpSecret = () => [...randomBytes(32)].map((b) => B32[b & 31]).join("");

/** @param {string} secret @param {number} step */
export function totpAt(secret, step) {
  let bits = "";
  for (const c of secret) bits += B32.indexOf(c).toString(2).padStart(5, "0");
  const key = Buffer.from((bits.match(/.{8}/g) ?? []).map((b) => parseInt(b, 2)));
  const msg = Buffer.alloc(8);
  msg.writeBigUInt64BE(BigInt(step));
  const h = createHmac("sha1", key).update(msg).digest();
  const o = h[19] & 15;
  return String((h.readUInt32BE(o) & 0x7fffffff) % 1_000_000).padStart(6, "0");
}

/**
 * Returns the time step that matched, or 0. A step at or before `last` is
 * refused, so a code cannot be used twice.
 * @param {string} secret @param {string} code @param {number} last
 */
export function checkTotp(secret, code, last = 0, at = Date.now()) {
  const step = Math.floor(at / 30000);
  const given = Buffer.from(code.replace(/\s/g, ""));
  for (const s of [step, step - 1, step + 1]) {
    const want = Buffer.from(totpAt(secret, s));
    if (s > last && given.length === want.length && timingSafeEqual(given, want)) return s;
  }
  return 0;
}
