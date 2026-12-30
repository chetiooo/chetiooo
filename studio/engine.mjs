import {
  provider,
  validWidget,
  integrations,
  metricsJob,
  statsSteps,
  widgetUrls,
} from "./integrations.mjs";
import { banner } from "./banner.mjs";
import { activity, languages, streak } from "./cards.mjs";
import { esc, range, rect, svg, txt } from "./svg.mjs";

/** Files that the exported package runs in GitHub Actions. */
export const runnerFiles = [
  "run.mjs",
  "publish.mjs",
  "engine.mjs",
  "banner.mjs",
  "cards.mjs",
  "credit.mjs",
  "github.mjs",
  "integrations.mjs",
  "svg.mjs",
];
export const types = [
  "banner",
  "bio",
  "badges",
  "metrics",
  "calendar",
  "projects",
  "releases",
  "snake",
  "link",
  "languages",
  "streak",
  "activity",
  "social",
];
/** Blocks written as text or links, without an SVG of their own. */
const textTypes = ["bio", "link", "badges", "social"];
/** Titles written above some blocks. */
export const headings = {
  projects: "Projects",
  releases: "Latest releases",
  calendar: "Contributions",
  languages: "Languages",
  activity: "Activity",
};
export const socialNetworks = {
  linkedin: ["LinkedIn", "0A66C2"],
  x: ["X", "000000"],
  instagram: ["Instagram", "E4405F"],
  youtube: ["YouTube", "FF0000"],
  gmail: ["Email", "EA4335"],
  discord: ["Discord", "5865F2"],
  bluesky: ["Bluesky", "0285FF"],
  mastodon: ["Mastodon", "6364FF"],
  twitch: ["Twitch", "9146FF"],
  devdotto: ["DEV", "0A0A0A"],
  medium: ["Medium", "12100E"],
  telegram: ["Telegram", "26A5E4"],
  whatsapp: ["WhatsApp", "25D366"],
  stackoverflow: ["Stack Overflow", "F58025"],
  website: ["Website", "7C3AED"],
};
/** Address of a social link, or null while it is incomplete. */
export function socialHref({ network, url }) {
  if (/^https:\/\/[^\s()<>"'\\]+\.[^\s()<>"'\\]+$/i.test(url)) return url;
  if (network === "gmail" && /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(url))
    return "mailto:" + url;
  return null;
}
export function socialBadge(network, color) {
  const [name, brand] = socialNetworks[network];
  return (
    "https://img.shields.io/badge/" +
    encodeURIComponent(name) +
    "-" +
    (color?.slice(1) || brand) +
    "?style=for-the-badge&logoColor=white" +
    (network === "website" ? "" : "&logo=" + network)
  );
}
export const initial = {
  user: "",
  color: "#7C3AED",
  name: "",
  tagline: "",
  bio: "",
  badges: "",
  repos: "",
  link: "",
  blocks: types.slice(0, 7),
  dark: false,
  hour: 9,
  photo: true,
  sections: {},
};
export const validUser = (u) =>
  /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i.test(u) && !u.includes("--");
export const list = (s) =>
  s
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean);
/** File name of a technology, such as "c-sharp" for "C#". */
export const techSlug = (name) =>
  name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/^\.(?=\w)/, "dot")
    .replace(/\+/g, "-plus")
    .replace(/#/g, "-sharp")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "") || "other";
export const techFile = (name) => "studio/tech/" + techSlug(name) + ".svg";
export function validate(c) {
  if (
    !c ||
    typeof c !== "object" ||
    typeof c.user !== "string" ||
    typeof c.name !== "string"
  )
    return false;
  if (
    !validUser(c.user) ||
    !/^#[0-9a-f]{6}$/i.test(c.color) ||
    !Number.isInteger(c.hour) ||
    c.hour < 0 ||
    c.hour > 23
  )
    return false;
  if (
    !Array.isArray(c.blocks) ||
    !c.blocks.length ||
    new Set(c.blocks).size !== c.blocks.length ||
    c.blocks.some(
      (b) =>
        typeof b !== "string" ||
        (!types.includes(b) &&
          !validWidget(b, c.sections?.[b]) &&
          (!/^md-\d+$/.test(b) || typeof c.sections?.[b]?.source !== "string")),
    )
  )
    return false;
  if (
    c.sections !== undefined &&
    (!c.sections ||
      typeof c.sections !== "object" ||
      Array.isArray(c.sections) ||
      Object.values(c.sections).some(
        (o) =>
          !o ||
          typeof o !== "object" ||
          (o.width !== undefined && ![25, 50, 75, 100].includes(o.width)) ||
          (o.color !== undefined && !/^#[0-9a-f]{6}$/i.test(o.color)) ||
          (o.align !== undefined &&
            !["left", "center", "right"].includes(o.align)) ||
          (o.hidden !== undefined && typeof o.hidden !== "boolean") ||
          (o.after !== undefined &&
            (typeof o.after !== "string" || /[^\s]/.test(o.after))) ||
          (o.links !== undefined &&
            (!Array.isArray(o.links) ||
              o.links.length > 15 ||
              o.links.some(
                (link) =>
                  !Object.hasOwn(socialNetworks, link?.network) ||
                  typeof link.url !== "string" ||
                  link.url.length > 200,
              ))) ||
          (o.omit !== undefined &&
            (!Array.isArray(o.omit) ||
              o.omit.some((n) => !Number.isInteger(n) || n < 0 || n > 3))),
      ))
  )
    return false;
  if (
    Object.keys(initial).some(
      (k) =>
        (k !== "sections" && typeof initial[k] !== typeof c[k]) ||
        (typeof c[k] === "string" &&
          c[k].length > (k === "badges" ? 1500 : 500)),
    )
  )
    return false;
  return (
    c.name.trim().length > 0 &&
    c.name.length <= 32 &&
    c.tagline.length <= 84 &&
    list(c.badges).length <= 30 &&
    list(c.repos).length <= 6 &&
    list(c.repos).every(
      (r) =>
        /^[\w-]+\/[\w.-]+$/.test(r) && !r.endsWith("/..") && !r.endsWith("/."),
    ) &&
    ((!c.link && !c.blocks.includes("link")) ||
      /^https:\/\/[a-z0-9.-]+(?:\/[a-z0-9_./-]*)?$/i.test(c.link))
  );
}
export const emptyData = {
  values: Array(4).fill(null),
  days: [],
  weeks: [],
  projects: [],
  languages: [],
};
const aliases = {
  typescript: "ts",
  javascript: "js",
  python: "py",
  "c++": "cpp",
  "c#": "cs",
  "f#": "fs",
  shell: "bash",
  vuejs: "vue",
  reactjs: "react",
  html5: "html",
  css3: "css",
  golang: "go",
  node: "nodejs",
  jupyternotebook: "py",
};
export function skillUrl(skills, dark = true) {
  const ids = list(skills)
    .map((name) => {
      const id = name.toLowerCase().replace(/[. -]/g, "");
      return Object.hasOwn(aliases, id) ? aliases[id] : id;
    })
    .filter((id) => /^[a-z0-9_]+$/.test(id));
  return (
    "https://skillicons.dev/icons?i=" +
    ids.join(",") +
    "&theme=" +
    (dark ? "dark" : "light")
  );
}
export function render(k, c, d = emptyData, avatar = "", mode) {
  const options = c.sections?.[k] || {};
  const a = options.color || c.color,
    ink = c.dark ? "#f1f2f7" : "#20232b",
    muted = c.dark ? "#b1b6c2" : "#616774",
    soft = c.dark ? "#252b34" : "#f4f5f9";
  const colors = { accent: a, ink, muted, soft };
  if (k === "banner") return banner(c, a, avatar, mode);
  if (k === "languages") return languages(d, colors);
  if (k === "streak") return streak(d, colors);
  if (k === "activity") return activity(d, colors);
  if (k === "metrics") {
    const visible = [0, 1, 2, 3].filter((i) => !options.omit?.includes(i));
    const width = 868 / visible.length;
    return svg(
      106,
      visible
        .map(
          (metric, i) =>
            rect(width * i, 0, width - 8, 106, soft, 12) +
            txt(
              width * i + 18,
              35,
              ["Commits", "Pull requests", "Stars earned", "Public repos"][
                metric
              ],
              17,
              muted,
            ) +
            txt(
              width * i + 18,
              82,
              d.values[metric] === null
                ? "—"
                : Number(d.values[metric]).toLocaleString("en-US"),
              35,
              ink,
              700,
            ) +
            rect(width * (i + 1) - 39, 22, 11, 11, a, 5),
        )
        .join(""),
    );
  }
  if (k === "calendar" || k === "snake") {
    const x = (i) => 15 + Math.floor(i / 7) * 16,
      y = (i) => 13 + (i % 7) * 16;
    const cells = d.days
      .slice(-364)
      .map(
        (v, i) =>
          '<g opacity="' +
          (v ? 0.19 + v * 0.2 : 1) +
          '">' +
          rect(x(i), y(i), 13, 13, v ? a : soft, 3) +
          "</g>",
      )
      .join("");
    const motion =
      k === "snake"
        ? range(6)
            .map(
              (j) =>
                '<rect width="13" height="13" rx="4" fill="' +
                ink +
                '"><animateMotion dur="24s" begin="-' +
                j * 0.065 +
                's" repeatCount="indefinite" path="M' +
                range(7)
                  .map(
                    (i) =>
                      (i % 2 ? 831 : 15) +
                      " " +
                      (13 + i * 16) +
                      " H" +
                      (i % 2 ? 15 : 831),
                  )
                  .join(" L") +
                ' Z"/></rect>',
            )
            .join("")
        : "";
    return svg(136, cells + motion);
  }
  const items = list(c.repos)
    .map((r) => ({ r, p: d.projects.find((p) => p.repo === r) }))
    .filter(({ p }) => k !== "releases" || p?.tag);
  if (k === "projects" || k === "releases")
    return svg(
      Math.max(48, items.length * 54),
      items
        .map(
          ({ r, p }, i) =>
            rect(0, i * 54, 860, 48, soft, 8) +
            (p?.logo
              ? '<image x="10" y="' +
                (i * 54 + 6) +
                '" width="36" height="36" href="' +
                esc(p.logo) +
                '"/>'
              : '<g transform="translate(10 ' +
                (i * 54 + 6) +
                ')">' +
                rect(0, 0, 36, 36, "#7C3AED", 8) +
                '<path d="M6 14l12-6 12 6-12 6zM6 19l12 6 12-6M6 24l12 6 12-6" stroke="white" stroke-width="2" fill="none"/></g>') +
            txt(
              52,
              i * 54 + 31,
              r.slice(0, 48),
              19,
              options.color || ink,
              600,
            ) +
            txt(
              620,
              i * 54 + 31,
              k === "projects"
                ? p
                  ? "★ " + p.stars + "   ↓ " + p.downloads
                  : "—"
                : (p?.tag || "").slice(0, 18),
              18,
              muted,
            ),
        )
        .join("") ||
        txt(
          0,
          30,
          k === "projects" ? "No public projects" : "No public releases",
          18,
          muted,
        ),
    );
  return "";
}
export function blockSource(c, k) {
  const options = c.sections?.[k] || {};
  const kind = provider(k);
  if (kind) {
    const title = integrations[kind].name;
    const pixelWidth =
      kind === "shields"
        ? Number(options.widget?.imageWidthPx) || 180
        : undefined;
    const width = pixelWidth
      ? ' width="' + pixelWidth + '"'
      : options.width
        ? ' width="' + options.width + '%"'
        : "";
    const urls = widgetUrls(c, k);
    const image = urls
      .map(
        (src, index) =>
          '<img src="' +
          esc(src) +
          '" alt="' +
          esc(title + (urls.length > 1 ? " " + (index + 1) : "")) +
          '"' +
          width +
          " />",
      )
      .join(" ");
    return options.align
      ? '<p align="' + options.align + '">' + image + "</p>"
      : image;
  }
  const clean = (s) =>
    s.replace(
      /[^\p{L}\p{N} .,!?‘’'’—-]/gu,
      (x) => "&#" + x.codePointAt(0) + ";",
    );
  let source = k.startsWith("md-")
    ? options.source
    : k === "badges"
      ? list(c.badges).length
        ? // One paragraph: GitHub would stack images written on their own lines.
          "<p>" +
          list(c.badges)
            .map(
              (name) =>
                `<img src="./${techFile(name)}" alt="${esc(name)}" height="36">`,
            )
            .join(" ") +
          "</p>"
        : ""
      : k === "bio"
        ? clean(c.bio)
        : k === "link"
          ? "[Website](" + c.link + ")"
          : k === "social"
            ? (options.links ?? [])
                .filter(socialHref)
                .map(
                  (link) =>
                    "[![" +
                    socialNetworks[link.network][0] +
                    "](" +
                    socialBadge(link.network, options.color) +
                    ")](" +
                    socialHref(link) +
                    ")",
                )
                .join(" ")
            : (Object.hasOwn(headings, k)
                ? "### " + headings[k] + "\n\n"
                : "") +
              '<picture>\n  <source media="(prefers-color-scheme: dark)" srcset="./studio/' +
              k +
              '-dark.svg">\n  <img width="100%" src="./studio/' +
              k +
              '.svg" alt="' +
              (k === "banner" ? esc(c.name + " — " + c.tagline) : k) +
              '">\n</picture>' +
              (k === "projects"
                ? "\n\n" +
                  list(c.repos)
                    .map((r) => "[" + r + "](https://github.com/" + r + ")")
                    .join(" · ")
                : "");
  if (options.width && renderedBlock(k))
    source = source.replace(
      /<img(?: width="100%")? /,
      '<img width="' + options.width + '%" ',
    );
  const align = options.align;
  const color = ["social", "badges"].includes(k) ? undefined : options.color;
  if (align || (color && !renderedBlock(k))) {
    const style =
      color && !renderedBlock(k) ? ' style="color:' + color + '"' : "";
    source =
      "<div" +
      (align ? ' align="' + align + '"' : "") +
      style +
      ">\n\n" +
      source +
      "\n\n</div>";
  }
  return source;
}
export function renderedBlock(k) {
  return types.includes(k) && !textTypes.includes(k);
}
export function md(c) {
  const visible = c.blocks.filter((k) => !c.sections?.[k]?.hidden);
  return visible
    .map((k, i) => {
      const after = c.sections?.[k]?.after;
      const last = i === visible.length - 1;
      return (
        blockSource(c, k) +
        (after !== undefined && (after || last) ? after : last ? "\n" : "\n\n")
      );
    })
    .join("");
}
export function workflow(c, branch = "main") {
  if (!validate(c)) throw Error("Invalid profile");
  if (!/^[\w./-]+$/.test(branch)) throw Error("Unsupported branch");
  const metrics = metricsJob(c);
  // README.md comes last: a failure before it stops everything.
  const publish = `      - run: node studio/publish.mjs
        env:
          PRILUM_KEY: ${"${{ secrets.PRILUM_KEY }}"}
      - run: |
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git add -A
          git diff --cached --quiet && exit 0
          git commit -m "Update README"
          # An edit pushed meanwhile wins; the next run completes the rest.
          git pull --rebase -X ours
          git push
`;
  // A second machine is only worth the wait when another job draws images.
  const finish = metrics
    ? `${metrics}  readme:
    needs: [render, metrics]
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
        with:
          ref: '${branch}'
${publish}`
    : publish;
  return `name: Prilum
on:
  workflow_dispatch:
  schedule:
    - cron: '23 ${c.hour} * * *'
  push:
    branches: ['${branch}']
    paths: ['studio/**', '.github/workflows/studio.yml']
permissions:
  contents: write
concurrency:
  group: profile-studio
  cancel-in-progress: true
jobs:
  render:
    runs-on: ubuntu-latest
    timeout-minutes: 5
    steps:
      - uses: actions/checkout@3d3c42e5aac5ba805825da76410c181273ba90b1 # v7.0.1
      - uses: actions/cache@55cc8345863c7cc4c66a329aec7e433d2d1c52a9 # v6.1.0
        with:
          path: ~/.cache/prilum
          key: prilum-${"${{ github.run_id }}"}
          restore-keys: prilum-
${statsSteps(c)}      - run: node studio/run.mjs
        env:
          GH_TOKEN: ${"${{ github.token }}"}
      - run: |
          git config user.name 'github-actions[bot]'
          git config user.email '41898282+github-actions[bot]@users.noreply.github.com'
          git add studio
          git diff --cached --quiet && exit 0
          git commit -m "Update profile images"
          git pull --rebase -X ours
          git push
${finish}`;
}
