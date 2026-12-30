// Animated texts of Prilum. Every letter has its own position, so an effect
// looks the same with the fonts of each system.
import { esc, random, range, shades, textWidth } from "./svg.mjs";

const fonts = {
  sans: "Arial,Helvetica,sans-serif",
  mono: "ui-monospace,SFMono-Regular,Menlo,Consolas,monospace",
};
export const effectFonts = Object.keys(fonts);
const speeds = { slow: 1.6, normal: 1, fast: 0.6 };
export const effectSpeeds = Object.keys(speeds);
const pad = 14;
const maxWidth = 860;
const forever = 'repeatCount="indefinite"';
const starPath =
  "M0-1C.1-.26.26-.1 1 0 .26.1.1.26 0 1-.1.26-.26.1-1 0-.26-.1-.1-.26 0-1Z";
const time = (seconds) => +seconds.toFixed(3);

const letterWidth = (letter, font, size) =>
  font === "mono"
    ? textWidth(letter, size) >= size
      ? size
      : size * 0.6
    : textWidth(letter, size);

/** Splits the phrases into letters with a position. Shrinks what is too long. */
function layout(lines, font, wanted) {
  const measure = (size) =>
    lines.map((line) => {
      let x = pad;
      const letters = [...line].map((text) => {
        const width = letterWidth(text, font, size);
        const letter = { text, x, width };
        x += width;
        return letter;
      });
      return { letters, end: x };
    });
  const widest = Math.max(...measure(wanted).map(({ end }) => end - pad));
  const size = Math.floor(
    wanted * Math.min(1, (maxWidth - pad * 2) / Math.max(widest, 1)),
  );
  const rows = measure(size);
  return {
    size,
    rows,
    width: Math.ceil(Math.max(...rows.map(({ end }) => end)) + pad),
  };
}

/** Animation of an attribute that repeats with the whole drawing. */
function animate(attribute, points, total, mode = "linear") {
  return `<animate attributeName="${attribute}" dur="${time(total)}s" ${forever} calcMode="${mode}" keyTimes="${points.map(([at]) => +Math.min(1, at / total).toFixed(5)).join(";")}" values="${points.map(([, value]) => value).join(";")}"/>`;
}
/** Visible only between two moments. */
const shown = (from, to, total) =>
  animate(
    "opacity",
    from > 0
      ? [
          [0, 0],
          [from, 1],
          [to, 0],
        ]
      : [
          [0, 1],
          [to, 0],
        ],
    total,
    "discrete",
  );
const glyph = (letter, y, extra = "", inside = "") =>
  letter.text.trim()
    ? `<text x="${time(letter.x)}" y="${y}"${extra}>${esc(letter.text)}${inside}</text>`
    : "";
const plain = (row, y, extra) =>
  row.letters.map((letter) => glyph(letter, y, extra)).join("");

/** One phrase at a time: calls `draw` with the moment each one starts. */
function sequence(rows, duration, draw) {
  const total = rows.reduce((sum, row) => sum + duration(row), 0);
  let start = 0;
  return rows
    .map((row, index) => {
      const part = draw(row, start, total, index);
      start += duration(row);
      return part;
    })
    .join("");
}

const effects = {
  /** Types, waits, erases and goes to the next phrase. */
  typing({ rows, y, size, pace, accent }) {
    const key = 0.075 * pace;
    const hold = 1.7 * pace;
    const count = (row) => row.letters.length;
    const duration = (row) => count(row) * key * 1.5 + hold + 0.35;
    const caret = [];
    const letters = sequence(rows, duration, (row, start, total) => {
      const typed = start + count(row) * key;
      caret.push([start, pad]);
      const part = row.letters
        .map((letter, i) => {
          const erased = typed + hold + (count(row) - i) * key * 0.5;
          caret.push([start + (i + 1) * key, letter.x + letter.width]);
          return glyph(
            letter,
            y,
            ' opacity="0"',
            shown(start + (i + 1) * key, erased, total),
          );
        })
        .join("");
      for (const [i, letter] of [...row.letters].reverse().entries())
        caret.push([typed + hold + (i + 1) * key * 0.5, letter.x]);
      return part;
    });
    const total = rows.reduce((sum, row) => sum + duration(row), 0);
    const points = caret.map(([at, x]) => [at, time(x + 2)]);
    return `${letters}<rect y="${y - size * 0.82}" width="${Math.max(2, Math.round(size / 13))}" height="${size}" rx="1" fill="${accent}">${animate("x", points, total, "discrete")}<animate attributeName="opacity" values="1;1;.15;1" dur=".9s" ${forever}/></rect>`;
  },
  /** The star of Prilum crosses the drawing and leaves the text behind. */
  star({ rows, y, size, pace, accent, bright }) {
    const travel = (row) => (0.7 + row.letters.length * 0.05) * pace;
    const duration = (row) => travel(row) + 2.6 * pace;
    const middle = time(y - size * 0.34);
    return sequence(rows, duration, (row, start, total) => {
      const arrival = start + travel(row);
      const end = start + duration(row);
      const at = (x) => start + ((x - pad) / (row.end - pad)) * travel(row);
      const letters = row.letters
        .map((letter, i) => {
          const from = at(letter.x + letter.width / 2);
          const away = end - 0.5;
          const spark =
            i % 3 === 1 && letter.text.trim()
              ? `<path d="${starPath}" fill="${bright}" opacity="0" transform="translate(${time(letter.x + letter.width / 2)} ${time(y - size * (i % 2 ? 0.95 : -0.12))}) scale(${time(size / 9)})">${animate(
                  "opacity",
                  [
                    [0, 0],
                    [from, 0],
                    [from + 0.12, 1],
                    [from + 0.7, 0],
                    [total, 0],
                  ],
                  total,
                )}</path>`
              : "";
          return (
            glyph(
              letter,
              y,
              ' opacity="0"',
              animate(
                "opacity",
                [
                  [0, 0],
                  [from, 0],
                  [from + 0.18, 1],
                  [away, 1],
                  [end - 0.05, 0],
                  [total, 0],
                ],
                total,
              ),
            ) + spark
          );
        })
        .join("");
      const position = [
        [0, `${pad} ${middle}`],
        [start, `${pad} ${middle}`],
        [arrival, `${time(row.end)} ${middle}`],
        [total, `${time(row.end)} ${middle}`],
      ];
      const visible = [
        [0, 0],
        [start, 0],
        [start + 0.08, 1],
        [arrival, 1],
        [arrival + 0.35, 0],
        [total, 0],
      ];
      return `${letters}<g opacity="0">${animate("opacity", visible, total)}<g><animateTransform attributeName="transform" type="translate" dur="${time(total)}s" ${forever} keyTimes="${position.map(([when]) => +(when / total).toFixed(5)).join(";")}" values="${position.map(([, value]) => value).join(";")}"/><rect x="${-size * 1.8}" y="${-size * 0.05}" width="${size * 1.8}" height="${size * 0.1}" rx="${size * 0.05}" fill="url(#trail)"/><path d="${starPath}" fill="${accent}"><animateTransform attributeName="transform" type="scale" values="${time(size * 0.42)};${time(size * 0.58)};${time(size * 0.42)}" dur=".5s" ${forever}/></path></g></g>`;
    });
  },
  /** Random symbols settle, letter by letter, into the phrase. */
  decode({ rows, y, pace, accent }) {
    const symbols = [..."#%&$@/<>*+=?01XZ"];
    const pick = random(7);
    const step = 0.07 * pace;
    const duration = (row) => row.letters.length * step + (0.6 + 2.4) * pace;
    return sequence(rows, duration, (row, start, total) =>
      row.letters
        .map((letter, i) => {
          if (!letter.text.trim()) return "";
          const settle = start + 0.3 * pace + (i + 1) * step;
          const first = Math.max(start, settle - 5 * step);
          const noise = range(5)
            .map((n) => [first + n * step, first + (n + 1) * step])
            .filter(([from]) => from < settle - 1e-6)
            .map(
              ([from, to]) =>
                `<text x="${time(letter.x + letter.width / 2)}" y="${y}" fill="${accent}" text-anchor="middle" opacity="0">${esc(symbols[Math.floor(pick() * symbols.length)])}${shown(from, Math.min(to, settle), total)}</text>`,
            )
            .join("");
          return (
            noise +
            glyph(
              letter,
              y,
              ' opacity="0"',
              shown(settle, start + duration(row) - 0.12, total),
            )
          );
        })
        .join(""),
    );
  },
  /** Letters go up and down like water. */
  wave: ({ rows, line, size, pace }) =>
    rows
      .map((row, n) =>
        row.letters
          .map((letter, i) =>
            glyph(
              letter,
              line(n),
              "",
              `<animateTransform attributeName="transform" type="translate" values="0 0;0 ${time(-size * 0.2)};0 0;0 0" keyTimes="0;.22;.45;1" calcMode="spline" keySplines=".4 0 .6 1;.4 0 .6 1;0 0 1 1" dur="${time(2.4 * pace)}s" begin="${time((i * 0.09 - 6) * pace)}s" ${forever}/>`,
            ),
          )
          .join(""),
      )
      .join(""),
  /** Colors of an aurora flow through the letters. */
  aurora: ({ rows, line }) =>
    rows.map((row, n) => plain(row, line(n), ' fill="url(#aurora)"')).join(""),
  /** A tube of light that sometimes fails. */
  neon: ({ rows, line, pace, accent, bright }) =>
    rows
      .map((row, n) => {
        const flicker = `<animate attributeName="opacity" dur="${time((4 + n) * pace)}s" ${forever} calcMode="discrete" keyTimes="0;.42;.44;.47;.49;.8;.82" values="1;.35;1;.5;1;.6;1"/>`;
        return `<g>${flicker}<g filter="url(#glow)" opacity=".85">${plain(row, line(n), ` fill="${accent}"`)}</g>${plain(row, line(n), ` fill="${bright}" stroke="${accent}" stroke-width=".8"`)}</g>`;
      })
      .join(""),
  /** The image breaks into colors for an instant. */
  glitch: ({ rows, line, size, pace, ink }) =>
    rows
      .map((row, n) => {
        const jump = (color, side) => {
          const move = (k) => time(side * size * k);
          return `<g fill="${color}" opacity="0"><animate attributeName="opacity" dur="${time(3 * pace)}s" ${forever} calcMode="discrete" keyTimes="0;.6;.78;.88;.94" values="0;.85;0;.85;0"/><animateTransform attributeName="transform" type="translate" dur="${time(3 * pace)}s" ${forever} calcMode="discrete" keyTimes="0;.6;.64;.68;.72;.88;.91" values="0 0;${move(0.07)} 0;${move(-0.05)} ${move(0.03)};${move(0.1)} 0;${move(0.04)} ${move(-0.04)};${move(-0.08)} 0;${move(0.05)} 0"/>${plain(row, line(n))}</g>`;
        };
        return (
          jump("#22d3ee", -1) +
          jump("#f43f8e", 1) +
          plain(row, line(n), ` fill="${ink}"`)
        );
      })
      .join(""),
  /** A marker pen passes behind the text. */
  marker: ({ rows, line, size, pace, accent }) =>
    rows
      .map((row, n) => {
        const width = time(row.end - pad + size * 0.3);
        const total = (4 + rows.length * 0.8) * pace;
        const start = n * 0.8 * pace;
        const points = [
          [0, 0],
          [start, 0],
          [start + 0.8 * pace, width],
          [total - 0.6 * pace, width],
          [total, 0],
        ].filter(([at], i, all) => !i || at > all[i - 1][0]);
        return `<rect x="${time(pad - size * 0.15)}" y="${time(line(n) - size * 0.46)}" width="${width}" height="${time(size * 0.56)}" rx="${time(size * 0.12)}" fill="${accent}" fill-opacity=".45" transform="rotate(-.6 ${pad} ${line(n)})">${animate("width", points, total)}</rect>${plain(row, line(n))}`;
      })
      .join(""),
};
export const effectNames = Object.keys(effects);
/** Effects that show one phrase at a time. The others stack them. */
export const rotating = ["typing", "star", "decode"];

export const phrases = (text) =>
  text
    .split(";")
    .map((line) => line.trim())
    .filter(Boolean);

export function effect(widget, { accent, ink }) {
  const lines = phrases(widget.lines);
  if (!lines.length) lines.push("Prilum");
  const { size, rows, width } = layout(lines, widget.font, widget.size);
  const cycles = rotating.includes(widget.effect);
  const line = (n) => Math.round(size * 1.12 + 6 + n * size * 1.45);
  const height = Math.round(
    line(cycles ? 0 : rows.length - 1) + size * 0.5 + 4,
  );
  const shade = shades(accent);
  const bright = ink === "#20232b" ? shade(0, 1, 42) : shade(0, 1.1, 88);
  const flow = [shade(0, 1, 60), shade(50, 1, 62), shade(-60, 1, 58)];
  const body = effects[widget.effect]({
    rows,
    line,
    y: line(0),
    size,
    pace: speeds[widget.speed],
    accent,
    bright,
    ink,
  });
  // The same text without movement, for those who asked the system for less.
  const still = rows
    .slice(0, cycles ? 1 : undefined)
    .map((row, n) => plain(row, line(n)))
    .join("");
  const weight = widget.font === "mono" ? 600 : 700;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${esc(lines.join(". "))}" font-family="${fonts[widget.font]}" font-size="${size}" font-weight="${weight}" fill="${ink}"><style>.still{display:none}@media(prefers-reduced-motion:reduce){.still{display:inline}.motion{display:none}}</style><defs>${
    widget.effect === "aurora"
      ? `<linearGradient id="aurora" gradientUnits="userSpaceOnUse" x2="${width}" spreadMethod="repeat">${[...flow, flow[0]].map((color, i) => `<stop offset="${i / 3}" stop-color="${color}"/>`).join("")}<animateTransform attributeName="gradientTransform" type="translate" from="0" to="${width}" dur="${time(5 * speeds[widget.speed])}s" ${forever}/></linearGradient>`
      : widget.effect === "neon"
        ? `<filter id="glow" x="-10%" y="-50%" width="120%" height="200%"><feGaussianBlur stdDeviation="${time(size / 9)}"/></filter>`
        : widget.effect === "star"
          ? `<linearGradient id="trail"><stop stop-color="${accent}" stop-opacity="0"/><stop offset="1" stop-color="${accent}"/></linearGradient>`
          : ""
  }</defs><g class="still">${still}</g><g class="motion">${body}</g></svg>`;
}
