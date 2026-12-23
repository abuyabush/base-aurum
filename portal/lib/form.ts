/** Reads a trimmed text value, cut to a sensible length. */
export const text = (f: FormData, k: string, max = 200) => String(f.get(k) ?? "").trim().slice(0, max);
export const id = (f: FormData, k: string) => {
  const n = Number(f.get(k));
  return Number.isSafeInteger(n) && n > 0 ? n : 0;
};
export const isEmail = (s: string) => /^[^\s@<>"',;]+@[^\s@<>"',;]+\.[^\s@<>"',;]+$/.test(s) && s.length <= 200;
export const isDay = (s: string) => /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));

const COMMON = ["password", "baseaurum", "qwerty", "123456", "letmein", "welcome", "iloveyou"];
export function weakPassword(p: string, email: string) {
  if (p.length < 12) return "Please use at least 12 characters. A few unrelated words work well.";
  if (p.length > 200) return "That password is too long.";
  const low = p.toLowerCase();
  if (new Set(low).size < 5 || COMMON.some((c) => low.replace(/[^a-z0-9]/g, "").startsWith(c) && low.length < 16) || low.includes(email.split("@")[0].toLowerCase()))
    return "That password is easy to guess. Please choose another.";
  return "";
}
