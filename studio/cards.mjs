import { esc, rect, svg, txt } from "./svg.mjs";

const number = (value) => Number(value).toLocaleString("en-US");
const plural = (value) => number(value) + (value === 1 ? " day" : " days");

/** Share of each language in the public repositories, by code size. */
export function languages(data, { ink, muted, soft }) {
  const items = (data.languages ?? []).slice(0, 8);
  if (!items.length)
    return svg(48, txt(0, 30, "No public code yet", 18, muted));
  const total = items.reduce((sum, item) => sum + item.size, 0) || 1;
  const color = (item) =>
    /^#[\da-f]{6}$/i.test(item.color) ? item.color : muted;
  let x = 0;
  const bar = items
    .map((item) => {
      const width = (item.size / total) * 860;
      const part = rect(Math.round(x), 0, Math.ceil(width), 14, color(item));
      x += width;
      return part;
    })
    .join("");
  const legend = items
    .map((item, i) => {
      const left = (i % 4) * 215;
      const top = 50 + Math.floor(i / 4) * 32;
      const share = ((item.size / total) * 100).toFixed(1) + "%";
      return (
        `<circle cx="${left + 7}" cy="${top - 6}" r="6" fill="${color(item)}"/>` +
        `<text x="${left + 22}" y="${top}" font-size="17" fill="${ink}" font-weight="600">${esc(item.name.slice(0, 13))}<tspan dx="8" fill="${muted}" font-weight="400">${share}</tspan></text>`
      );
    })
    .join("");
  return svg(
    items.length > 4 ? 90 : 58,
    `<clipPath id="bar">${rect(0, 0, 860, 14, "white", 7)}</clipPath><g clip-path="url(#bar)">${rect(0, 0, 860, 14, soft)}${bar}</g>${legend}`,
  );
}

/** Current and longest runs of days with contributions, in the last year. */
export function streaks(days) {
  let longest = 0;
  let run = 0;
  for (const value of days) {
    run = value ? run + 1 : 0;
    longest = Math.max(longest, run);
  }
  // Today still counts as open while it has no contribution.
  let end = days.length - 1;
  if (end >= 0 && !days[end]) end--;
  let current = 0;
  while (end >= 0 && days[end--]) current++;
  return { current, longest };
}

export function streak(data, { accent, ink, muted, soft }) {
  const { current, longest } = streaks(data.days);
  const total = (data.weeks ?? []).reduce((sum, week) => sum + week, 0);
  const side = (x, value, label) =>
    txt(x, 78, value, 34, ink, 700, "middle") +
    txt(x, 108, label, 16, muted, 400, "middle");
  return svg(
    150,
    rect(0, 0, 860, 150, soft, 12) +
      side(145, number(total), "Contributions this year") +
      side(715, plural(longest), "Longest streak") +
      `<circle cx="430" cy="62" r="44" fill="none" stroke="${accent}" stroke-width="7"/>` +
      txt(430, 74, number(current), 34, ink, 700, "middle") +
      txt(430, 134, "Current streak", 16, accent, 700, "middle") +
      `<path d="M288 32V118M572 32V118" stroke="${muted}" stroke-opacity=".3"/>`,
  );
}

/** Contributions per week as an area chart. */
export function activity(data, { accent, muted, soft }) {
  const weeks = data.weeks ?? [];
  if (weeks.length < 2)
    return svg(48, txt(0, 30, "No activity yet", 18, muted));
  const max = Math.max(...weeks, 1);
  const top = 26;
  const bottom = 158;
  const points = weeks.map((value, i) => [
    Math.round((i / (weeks.length - 1)) * 8280) / 10 + 16,
    Math.round((bottom - (value / max) * (bottom - top)) * 10) / 10,
  ]);
  const line = points
    .map(([x, y], i) => {
      if (!i) return `M${x} ${y}`;
      const middle = Math.round((points[i - 1][0] + x) * 5) / 10;
      return `C${middle} ${points[i - 1][1]} ${middle} ${y} ${x} ${y}`;
    })
    .join("");
  const [lastX, lastY] = points.at(-1);
  return svg(
    190,
    `<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="${accent}" stop-opacity=".45"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></linearGradient></defs>` +
      rect(0, 0, 860, 190, soft, 12) +
      `<path d="M16 ${top}H844M16 92H844M16 ${bottom}H844" stroke="${muted}" stroke-opacity=".2" stroke-dasharray="3 5"/>` +
      `<path d="${line}V${bottom}H16Z" fill="url(#fade)"/>` +
      `<path d="${line}" fill="none" stroke="${accent}" stroke-width="3" stroke-linecap="round"/>` +
      `<circle cx="${lastX}" cy="${lastY}" r="5" fill="${accent}"/>` +
      txt(16, 180, "1 year ago", 14, muted) +
      txt(844, 180, "Today", 14, muted, 400, "end") +
      txt(16, 19, "Peak: " + number(max) + " per week", 14, muted),
  );
}
