// Drawing helpers shared by every generated image.
export const range = (n) => Array.from({ length: n }, (_, i) => i);
export const esc = (s) =>
  String(s).replace(/[<>&"']/g, (x) => "&#" + x.charCodeAt(0) + ";");
export const svg = (h, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="${h}" viewBox="0 0 860 ${h}" font-family="Arial,sans-serif">${body}</svg>`;
export const rect = (x, y, w, h, color, r = 0) =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${color}"/>`;
export const txt = (x, y, t, s, color, b = 400, anchor = "start") =>
  `<text x="${x}" y="${y}" font-size="${s}" fill="${color}" font-weight="${b}" text-anchor="${anchor}">${esc(t)}</text>`;

/** Same numbers for the same seed, on every machine. */
export function random(seed) {
  let state = (seed + 1) * 0x9e3779b1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toHsl(hex) {
  const [r, g, b] = [1, 3, 5].map(
    (i) => parseInt(hex.slice(i, i + 2), 16) / 255,
  );
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (!d) return [0, 0, l * 100];
  const h =
    max === r
      ? ((g - b) / d + 6) % 6
      : max === g
        ? (b - r) / d + 2
        : (r - g) / d + 4;
  return [h * 60, (d / (1 - Math.abs(2 * l - 1))) * 100, l * 100];
}

/** Colors that go with an accent: `shade(hueShift, saturation, lightness)`. */
export function shades(hex) {
  const [h, s] = toHsl(hex);
  return (shift, saturation, lightness) =>
    `hsl(${Math.round((h + shift + 360) % 360)} ${Math.round(Math.min(100, s * saturation))}% ${lightness}%)`;
}
