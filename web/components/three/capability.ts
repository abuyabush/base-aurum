// Decides whether a 3D scene may run, and at what quality. Everything 3D on
// the site is an enhancement: if this says no, the readable HTML stays put.

export type Quality = "high" | "low";

export function hasWebGL(): boolean {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Small screens and low-core devices get fewer particles and no bloom. */
export function pickQuality(): Quality {
  const small = window.innerWidth < 768;
  const cores = navigator.hardwareConcurrency ?? 8;
  return small || cores <= 4 ? "low" : "high";
}

/** Soft round sprite for gold-dust particles, drawn once on a canvas. */
let sprite: HTMLCanvasElement | null = null;
export function dustSprite(): HTMLCanvasElement {
  if (sprite) return sprite;
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.55)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 64, 64);
  sprite = c;
  return c;
}
