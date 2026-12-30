import { esc, random, range, rect, shades, svg, txt } from "./svg.mjs";

const W = 860;
const H = 214;
const n = (value) => Math.round(value * 10) / 10;
const circle = (x, y, r, fill, opacity = 1) =>
  `<circle cx="${n(x)}" cy="${n(y)}" r="${n(r)}" fill="${fill}" fill-opacity="${n(opacity * 10) / 10}"/>`;
const gradient = (id, from, to, attrs = 'x2="1" y2="1"') =>
  `<linearGradient id="${id}" ${attrs}><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient>`;
const glow = (id, color, x, y, r = 60) =>
  `<radialGradient id="${id}" cx="${x}%" cy="${y}%" r="${r}%"><stop stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>`;
const fill = (paint) => rect(0, 0, W, H, paint);
const blur = (id, size) =>
  `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${size}"/></filter>`;

/** Smooth line through points, for hills, waves and contours. */
function curve(points) {
  return points
    .map(([x, y], i) => {
      if (!i) return `M${n(x)} ${n(y)}`;
      const [px, py] = points[i - 1];
      const mid = n((px + x) / 2);
      return `C${mid} ${n(py)} ${mid} ${n(y)} ${n(x)} ${n(y)}`;
    })
    .join("");
}
const area = (points, paint, opacity = 1) =>
  `<path d="${curve(points)}V${H}H0Z" fill="${paint}" fill-opacity="${opacity}"/>`;

function stars(r, count, height = H) {
  return range(count)
    .map(() =>
      circle(r() * W, r() * height, 0.5 + r() * 1.2, "#fff", 0.3 + r() * 0.7),
    )
    .join("");
}

/** Every style receives the accent, its shades and a seeded generator. */
const styles = {
  aurora({ accent, shade, r }) {
    const curtains = range(4)
      .map((i) => {
        const top = 18 + i * 20;
        const points = range(6).map((j) => [j * 172, top + r() * 56]);
        return `<path d="${curve(points)}V${top + 110}H0Z" fill="${shade([0, 45, -40, 80][i], 1, 58)}" fill-opacity=".34" filter="url(#soft)"/>`;
      })
      .join("");
    const ridge = (base, height, paint) =>
      area(
        range(12).map((i) => [i * 79, base - r() * height]),
        paint,
      );
    return (
      `<defs>${gradient("sky", shade(-15, 0.7, 7), shade(10, 0.8, 20), 'x2="0" y2="1"')}${blur("soft", 22)}</defs>` +
      fill("url(#sky)") +
      stars(r, 70, 150) +
      curtains +
      circle(728, 200, 90, accent, 0.2) +
      ridge(180, 42, shade(0, 0.7, 15)) +
      ridge(200, 34, shade(-10, 0.7, 9)) +
      ridge(214, 22, shade(-10, 0.7, 5))
    );
  },
  mesh({ accent, shade, r }) {
    const colors = [
      accent,
      shade(50, 1, 58),
      shade(-50, 1, 52),
      shade(95, 0.9, 60),
      shade(20, 1, 40),
    ];
    return (
      `<defs>${blur("soft", 48)}</defs>` +
      fill(shade(0, 0.8, 18)) +
      `<g filter="url(#soft)">${range(8)
        .map((i) => circle(r() * W, r() * H, 70 + r() * 80, colors[i % 5], 0.8))
        .join("")}</g>`
    );
  },
  grid({ accent, shade, r }) {
    const size = 43;
    const cells = range(26)
      .map(
        () =>
          `<rect x="${Math.floor(r() * 20) * size + 1}" y="${Math.floor(r() * 5) * size + 1}" width="41" height="41" rx="3" fill="${accent}" fill-opacity="${n(1 + r() * 5) / 10}"/>`,
      )
      .join("");
    const lines =
      range(20)
        .map((i) => `M${i * size} 0V${H}`)
        .join("") +
      range(5)
        .map((i) => `M0 ${i * size}H${W}`)
        .join("");
    return (
      `<defs>${glow("light", accent, 78, 50, 62)}</defs>` +
      fill(shade(0, 0.6, 8)) +
      fill("url(#light)") +
      cells +
      `<path d="${lines}" stroke="#fff" stroke-opacity=".13"/>`
    );
  },
  dots({ accent, shade, r }) {
    const fx = 560 + r() * 260;
    const fy = r() * H;
    return (
      `<defs>${gradient("sky", shade(-20, 0.7, 9), shade(15, 0.8, 24))}</defs>` +
      fill("url(#sky)") +
      range(12)
        .flatMap((y) =>
          range(46).map((x) => {
            const cx = x * 19 + (y % 2) * 9.5;
            const cy = y * 19 + 3;
            const near = Math.max(0, 1 - Math.hypot(cx - fx, cy - fy) / 520);
            return near < 0.12
              ? ""
              : `<circle cx="${n(cx)}" cy="${cy}" r="${n(near * near * 7.5 + 0.5)}"/>`;
          }),
        )
        .join("")
        .replace(/^/, `<g fill="${accent}">`) +
      "</g>"
    );
  },
  waves({ shade, r }) {
    return (
      `<defs>${gradient("sky", shade(-20, 0.8, 12), shade(25, 0.9, 32))}</defs>` +
      fill("url(#sky)") +
      range(5)
        .map((i) =>
          area(
            range(6).map((j) => [j * 172, 62 + i * 31 + (r() - 0.5) * 56]),
            shade(-25 + i * 14, 1, 58 - i * 9),
            0.42,
          ),
        )
        .join("")
    );
  },
  synthwave({ accent, shade, r }) {
    const horizon = 138;
    const rays = range(31)
      .map(
        (i) =>
          `M${n(728 + (i - 15) * 14)} ${horizon}L${728 + (i - 15) * 110} ${H}`,
      )
      .join("");
    const rows = range(7)
      .map((i) => `M0 ${n(horizon + (i * i * 76) / 36)}H${W}`)
      .join("");
    return (
      `<defs>${gradient("sky", shade(-30, 0.9, 9), shade(30, 1, 34), 'x2="0" y2="1"')}${gradient("sun", shade(130, 1, 66), shade(50, 1, 58), 'x2="0" y2="1"')}<clipPath id="above">${rect(0, 0, W, horizon, "#fff")}</clipPath></defs>` +
      fill("url(#sky)") +
      stars(r, 55, 110) +
      `<g clip-path="url(#above)"><circle cx="728" cy="112" r="92" fill="url(#sun)"/>${range(
        6,
      )
        .map((i) => rect(630, 72 + i * 12, 196, 1.5 + i, shade(0, 1, 22)))
        .join("")}</g>` +
      rect(0, horizon, W, H - horizon, shade(-20, 0.9, 9)) +
      `<path d="${rays}${rows}" stroke="${accent}" stroke-width="1.3" stroke-opacity=".85"/>`
    );
  },
  topography({ accent, shade, r }) {
    const peaks = range(3).map((i) => [150 + i * 290 + r() * 90, r() * H]);
    const lines = peaks
      .map(([x, y]) => {
        const wobble = range(10).map(() => 0.75 + r() * 0.5);
        return range(9)
          .map((ring) => {
            const points = range(10).map((i) => {
              const angle = (i / 10) * Math.PI * 2;
              const radius =
                (14 + ring * 19) * (1 + (wobble[i] - 1) * (0.4 + ring * 0.08));
              return [
                x + Math.cos(angle) * radius * 1.5,
                y + Math.sin(angle) * radius,
              ];
            });
            // Quadratic segments through the midpoints close without a corner.
            const middle = ([ax, ay], [bx, by]) =>
              `${n((ax + bx) / 2)} ${n((ay + by) / 2)}`;
            return (
              "M" +
              middle(points[9], points[0]) +
              points
                .map(
                  (p, i) =>
                    `Q${n(p[0])} ${n(p[1])} ${middle(p, points[(i + 1) % 10])}`,
                )
                .join("") +
              "Z"
            );
          })
          .join("");
      })
      .join("");
    return (
      `<defs>${gradient("sky", shade(0, 0.6, 9), shade(20, 0.8, 21))}</defs>` +
      fill("url(#sky)") +
      `<path d="${lines}" fill="none" stroke="${accent}" stroke-opacity=".5" stroke-width="1.2"/>`
    );
  },
  constellation({ accent, shade, r }) {
    const points = range(46).map(() => [r() * W, r() * H]);
    const lines = points
      .flatMap(([x, y], i) =>
        points
          .slice(i + 1)
          .filter(([a, b]) => Math.hypot(a - x, b - y) < 92)
          .map(([a, b]) => `M${n(x)} ${n(y)}L${n(a)} ${n(b)}`),
      )
      .join("");
    return (
      `<defs>${glow("light", accent, 80, 60, 70)}</defs>` +
      fill(shade(-10, 0.7, 8)) +
      `<rect width="${W}" height="${H}" fill="url(#light)" fill-opacity=".55"/>` +
      `<path d="${lines}" stroke="${shade(20, 1, 78)}" stroke-opacity=".38"/>` +
      points
        .map(([x, y]) => circle(x, y, 1.4 + r() * 2.2, "#fff", 0.9))
        .join("")
    );
  },
  circuit({ accent, shade, r }) {
    const traces = range(26).map(() => {
      let x = Math.round(r() * 43) * 20;
      let y = Math.round(r() * 11) * 20 - 3;
      const start = [x, y];
      let d = `M${x} ${y}`;
      for (const step of range(3)) {
        const length = 20 * (2 + Math.floor(r() * 4));
        const turn = r() > 0.5 ? 20 : -20;
        x += length;
        d += `H${x}`;
        if (step < 2) {
          x += 20;
          y += turn;
          d += `L${x} ${y}`;
        }
      }
      return { d, ends: [start, [x, y]] };
    });
    return (
      `<defs>${glow("light", accent, 80, 45, 65)}</defs>` +
      fill(shade(0, 0.6, 7)) +
      `<rect width="${W}" height="${H}" fill="url(#light)" fill-opacity=".4"/>` +
      `<path d="${traces.map((t) => t.d).join("")}" fill="none" stroke="${accent}" stroke-width="1.6" stroke-opacity=".6"/>` +
      traces
        .flatMap((t) => t.ends)
        .map(
          ([x, y]) =>
            `<circle cx="${x}" cy="${y}" r="3.4" fill="${shade(0, 0.6, 7)}" stroke="${shade(0, 1, 72)}" stroke-width="1.6"/>`,
        )
        .join("")
    );
  },
  geometric({ shade, r }) {
    const columns = 14;
    const rows = 4;
    const grid = range(rows + 1).map((y) =>
      range(columns + 1).map((x) => [
        (x * W) / columns + (x % columns ? (r() - 0.5) * 38 : 0),
        (y * H) / rows + (y % rows ? (r() - 0.5) * 32 : 0),
      ]),
    );
    return range(rows)
      .flatMap((y) =>
        range(columns).flatMap((x) => {
          const [a, b, c, d] = [
            grid[y][x],
            grid[y][x + 1],
            grid[y + 1][x],
            grid[y + 1][x + 1],
          ];
          return [
            [a, b, c],
            [b, d, c],
          ].map((points) => {
            const paint = shade(
              (x / columns) * 50 - 25,
              0.9,
              Math.round(12 + (x / columns) * 24 + r() * 14),
            );
            return `<path d="M${points.map((p) => p.map(n).join(" ")).join("L")}Z" fill="${paint}" stroke="${paint}"/>`;
          });
        }),
      )
      .join("");
  },
  skyline({ shade, r }) {
    const layer = (min, spread, paint, lit) => {
      let x = -10;
      let out = "";
      while (x < W) {
        const width = 26 + Math.floor(r() * 34);
        const height = min + r() * spread;
        out += rect(x, n(H - height), width, n(height), paint);
        if (lit)
          for (let wy = H - height + 9; wy < H - 6; wy += 12)
            for (let wx = x + 6; wx < x + width - 6; wx += 9)
              if (r() > (wx < 470 ? 0.94 : 0.62))
                out += rect(wx, n(wy), 4, 5, lit);
        x += width + 2;
      }
      return out;
    };
    return (
      `<defs>${gradient("sky", shade(-20, 0.9, 11), shade(35, 1, 46), 'x2="0" y2="1"')}</defs>` +
      fill("url(#sky)") +
      stars(r, 45, 90) +
      circle(610, 48, 20, "#fff", 0.9) +
      layer(50, 80, shade(10, 0.8, 24)) +
      layer(24, 64, shade(-10, 0.7, 9), shade(150, 1, 74))
    );
  },
  rays({ accent, shade, r }) {
    const turn = r() * 15;
    const beams = range(18)
      .map((i) => {
        const point = (angle) => {
          const radians = ((angle + turn) * Math.PI) / 180;
          return `${n(728 + Math.cos(radians) * 900)} ${n(106 + Math.sin(radians) * 900)}`;
        };
        return `M728 106L${point(i * 20)}L${point(i * 20 + 10)}Z`;
      })
      .join("");
    return (
      `<defs>${glow("light", "#ffffff", 85, 50, 42)}</defs>` +
      fill(shade(-8, 1, 26)) +
      `<path d="${beams}" fill="${accent}" fill-opacity=".62"/>` +
      `<rect width="${W}" height="${H}" fill="url(#light)" fill-opacity=".3"/>`
    );
  },
  bokeh({ accent, shade, r }) {
    const colors = [accent, shade(40, 1, 66), shade(-40, 1, 62), "#ffffff"];
    return (
      `<defs>${gradient("sky", shade(-20, 0.8, 10), shade(20, 0.9, 27))}${blur("soft", 5)}</defs>` +
      fill("url(#sky)") +
      `<g filter="url(#soft)">${range(20)
        .map((i) =>
          circle(
            r() * W,
            r() * H,
            14 + r() * 44,
            colors[i % 4],
            0.1 + r() * 0.22,
          ),
        )
        .join("")}</g>` +
      range(16)
        .map((i) =>
          circle(
            r() * W,
            r() * H,
            5 + r() * 20,
            colors[i % 4],
            0.2 + r() * 0.3,
          ),
        )
        .join("")
    );
  },
  code({ accent, shade, r }) {
    const colors = [
      accent,
      shade(60, 1, 68),
      shade(-60, 1, 66),
      shade(150, 0.9, 68),
      "#8b90a5",
    ];
    let indent = 0;
    const lines = range(11).map((row) => {
      indent = Math.max(0, Math.min(4, indent + Math.floor(r() * 3) - 1));
      let x = 440 + indent * 22;
      return range(2 + Math.floor(r() * 4))
        .map(() => {
          const width = 18 + Math.floor(r() * 74);
          const token = `<rect x="${x}" y="${13 + row * 18}" width="${width}" height="8" rx="4" fill="${colors[Math.floor(r() * 5)]}" fill-opacity=".62"/>`;
          x += width + 9;
          return token;
        })
        .join("");
    });
    return (
      `<defs>${glow("light", accent, 90, 30, 70)}</defs>` +
      fill(shade(0, 0.35, 9)) +
      `<rect width="${W}" height="${H}" fill="url(#light)" fill-opacity=".32"/>` +
      lines.join("")
    );
  },
  gradient({ accent, shade, r }) {
    const shift = 30 + Math.round(r() * 60);
    return (
      `<defs>${gradient("sky", shade(-shift / 2, 1, 30), shade(shift, 1, 52))}${glow("light", accent, 50, 0, 70)}</defs>` +
      fill("url(#sky)") +
      fill("url(#light)")
    );
  },
};

export const bannerStyles = [...Object.keys(styles), "custom"];

/** Decoration of a style, without photo or text. */
export function bannerBackground(style, accent, seed = 0) {
  const draw = Object.hasOwn(styles, style) ? styles[style] : styles.aurora;
  return draw({ accent, shade: shades(accent), r: random(seed) });
}

/** Position and size of each text, shared with the editor's inline fields. */
export function bannerText(c) {
  const options = c.sections?.banner || {};
  const align = ["center", "right"].includes(options.textPosition)
    ? options.textPosition
    : "left";
  const [user, name, tagline] =
    options.textVertical === "top"
      ? [42, 91, 128]
      : options.textVertical === "bottom"
        ? [72, 139, 177]
        : [56, 124, 166];
  return {
    align,
    x: { left: 40, center: 430, right: 820 }[align],
    user: { y: user, size: 19 },
    name: { y: name, size: n(Math.min(58, 760 / Math.max(1, c.name.length))) },
    tagline: {
      y: tagline,
      size: n(Math.min(21, 760 / Math.max(1, c.tagline.length))),
    },
  };
}

export function banner(c, accent, avatar, { editing = false } = {}) {
  const options = c.sections?.banner || {};
  const seed = Number.isInteger(options.patternSeed) ? options.patternSeed : 0;
  const custom =
    options.bannerStyle === "custom" &&
    /^data:image\/(?:jpeg|png|webp);base64,/i.test(
      options.backgroundImage || "",
    );
  const background = custom
    ? `<image href="${esc(options.backgroundImage)}" width="${W}" height="${H}" preserveAspectRatio="xMidYMid slice"/>` +
      fill("#09051255")
    : bannerBackground(options.bannerStyle, accent, seed);
  const text = bannerText(c);
  const anchor = { left: "start", center: "middle", right: "end" }[text.align];
  // Darkens the side of the text, so it reads well over any style.
  const scrim = {
    left: '<linearGradient id="scrim"><stop stop-opacity=".5"/><stop offset=".75" stop-opacity="0"/></linearGradient>',
    center:
      '<linearGradient id="scrim"><stop stop-opacity=".12"/><stop offset=".5" stop-opacity=".42"/><stop offset="1" stop-opacity=".12"/></linearGradient>',
    right:
      '<linearGradient id="scrim"><stop offset=".25" stop-opacity="0"/><stop offset="1" stop-opacity=".5"/></linearGradient>',
  }[text.align];

  const size = Math.max(60, Math.min(170, Number(options.avatarSize) || 154));
  const radius = size / 2;
  const x = options.avatarPosition === "left" ? 132 : 728;
  const y = { top: 80, bottom: 132 }[options.avatarVertical] ?? 106;
  const line = ({ y, size }, value, color, weight) =>
    txt(text.x, y, value, size, color, weight, anchor);
  return svg(
    H,
    `<defs><clipPath id="frame">${rect(0, 0, W, H, "white", 16)}</clipPath><clipPath id="face"><circle cx="${x}" cy="${y}" r="${radius}"/></clipPath>${scrim}</defs>` +
      `<g clip-path="url(#frame)">${background}${fill("url(#scrim)")}` +
      `<circle cx="${x}" cy="${y}" r="${radius + 5}" fill="#160f2a" stroke="#ffffff99" stroke-width="2"/>` +
      (avatar
        ? `<image href="${esc(avatar)}" x="${x - radius}" y="${y - radius}" width="${size}" height="${size}" clip-path="url(#face)"/>`
        : txt(
            x,
            y + size * 0.115,
            c.name.slice(0, 2).toUpperCase(),
            Math.round(size * 0.32),
            "white",
            700,
            "middle",
          )) +
      (options.showUsername === false
        ? ""
        : line(text.user, "@" + c.user, "#ffffffd9", 600)) +
      (editing
        ? ""
        : line(text.name, c.name, "white", 700) +
          line(text.tagline, c.tagline, "#ffffffeb", 400)) +
      "</g>",
  );
}
