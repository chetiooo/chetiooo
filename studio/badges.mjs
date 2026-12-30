// Badges of Prilum, and their equivalents in other services.
import { icon } from "./icons.mjs";
import { esc, textWidth } from "./svg.mjs";

const star = (x, color) =>
  `<path fill="${color}" d="M${x} 6c.5 3.3 1.5 4.3 4.8 4.8-3.3.5-4.3 1.5-4.8 4.8-.5-3.3-1.5-4.3-4.8-4.8 3.3-.5 4.3-1.5 4.8-4.8Z"/>`;

/**
 * Draws a badge: an icon over a tile, a text and the star of Prilum. `mark` is
 * the icon, 16 pixels wide at 10,10, and `label` comes before the text.
 */
export function badge(
  text,
  { mark, color = "#a78bfa", tile, label = "" } = {},
) {
  const size = 14;
  const before = label ? Math.round(textWidth(label, size)) : 0;
  const start = 40 + (before && before + 7);
  const length = Math.round(textWidth(text, size));
  const width = start + length + 24;
  const letter = `<text x="18" y="23" fill="${color}" text-anchor="middle">${esc([...text][0].toUpperCase())}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="36" viewBox="0 0 ${width} 36" role="img" aria-label="${esc(label ? label + ": " + text : text)}" font-family="Arial,sans-serif" font-size="${size}" font-weight="700"><defs><linearGradient id="g"><stop stop-color="${color}" stop-opacity=".42"/><stop offset=".75" stop-color="${color}" stop-opacity=".06"/></linearGradient></defs><rect x=".5" y=".5" width="${width - 1}" height="35" rx="10" fill="#17131f"/><rect x=".5" y=".5" width="${width - 1}" height="35" rx="10" fill="url(#g)" stroke="${color}" stroke-opacity=".75"/><rect x="5" y="5" width="26" height="26" rx="7" fill="${tile ?? "#0d0a13"}"/>${mark ?? letter}${label ? `<text x="40" y="23" fill="#c9c2d8" textLength="${before}">${esc(label)}</text>` : ""}<text x="${start}" y="23" fill="#fff" textLength="${length}">${esc(text)}</text>${star(width - 11, color)}</svg>`;
}

/** Who draws the badges of a block. */
export const badgeStyles = ["prilum", "shields", "skillicons"];
export const shieldShapes = [
  "for-the-badge",
  "flat",
  "flat-square",
  "plastic",
  "social",
];
const encode = (text) =>
  encodeURIComponent(text).replace(
    /[!'()*]/g,
    (x) => "%" + x.charCodeAt(0).toString(16).toUpperCase(),
  );
const segment = (text) =>
  encode(text.replaceAll("_", "__").replaceAll("-", "--"));

/** Badge of Shields.io with a logo of Simple Icons, when there is one. */
export function shieldUrl(text, { color, logo, shape = shieldShapes[0] }) {
  const slug = (logo ?? text)
    .toLowerCase()
    .replaceAll("+", "plus")
    .replaceAll(".", "dot")
    .replaceAll("&", "and")
    .replaceAll("#", "sharp")
    .replace(/[^a-z\d]/g, "");
  return `https://img.shields.io/badge/${segment(text)}-${color.replace("#", "")}?style=${shape}&logo=${slug}&logoColor=white`;
}

const skills = new Set(
  "aws ableton activitypub actix adonis aftereffects aiscript alpinejs anaconda androidstudio angular ansible apollo apple appwrite arch arduino astro atom audition autocad azul azure bsd babel bash bevy bitbucket blender bootstrap bun c clion cmake cpp cs css cassandra clojure cloudflare codepen coffeescript crystal cypress d3 deno dart debian devto discord discordbots discordjs django docker dotnet dynamodb eclipse elasticsearch electron elixir elysia emacs ember emotion expressjs fastapi fediverse figma firebase flask flutter forth fortran gcp gtk gamemakerstudio gatsby gherkin git gitlab github githubactions gmail golang godot gradle grafana graphql gulp html haskell haxe haxeflixel heroku hibernate htmx ipfs idea illustrator instagram jquery java javascript jenkins jest julia kafka kali kotlin ktor kubernetes latex laravel less linkedin linux lit lua markdown mastodon materialui matlab maven mint misskey mongodb mysql neovim nestjs netlify nextjs nginx nim nix nodejs notion npm nuxtjs ocaml obsidian octave opencv openshift openstack php perl photoshop phpstorm pinia pkl plan9 planetscale pnpm postgresql postman powershell premiere prisma processing prometheus pug pycharm pytorch python qt r ros rabbitmq rails raspberrypi react reactivex redhat redis redux regex remix replit rider robloxstudio rocket rollupjs ruby rust sqlite svg sass scala scikitlearn selenium sentry sequelize sketchup solidjs solidity spotify spring stackoverflow styledcomponents sublime supabase svelte swift symfony tailwindcss tauri tensorflow terraform threejs twitter typescript ubuntu unity unrealengine v vim vscode vscodium vala vercel verilog visualstudio vite vitest vuejs vuetify webassembly webstorm webflow webpack windicss windows wordpress workers xd yarn yew zig p5js".split(
    " ",
  ),
);
const skillNames = {
  "c++": "cpp",
  "c#": "cs",
  apachekafka: "kafka",
  apollographql: "apollo",
  archlinux: "arch",
  cloudflareworkers: "workers",
  d3js: "d3",
  eclipseide: "eclipse",
  godotengine: "godot",
  googlecloud: "gcp",
  intellijidea: "idea",
  kalilinux: "kali",
  nixos: "nix",
  nuxt: "nuxtjs",
  rubyonrails: "rails",
  sublimetext: "sublime",
  vue: "vuejs",
};
/** Image of Skill Icons, or null for a technology that it does not draw. */
export function skillIcon(name) {
  const plain = name
    .toLowerCase()
    .replace(/[. -]/g, "")
    .replace(/^(?:jetbrains|adobe)(?=.)/, "");
  const id = Object.hasOwn(skillNames, plain) ? skillNames[plain] : plain;
  return skills.has(id) ? "https://skillicons.dev/icons?i=" + id : null;
}

const compact = (value) =>
  Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
const amount = (value) => (value == null ? "unknown" : compact(value));
const day = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "UTC",
      })
    : "unknown";
const green = "#22c55e";
const amber = "#f59e0b";
const red = "#ef4444";
const gray = "#9ca3af";
const builds = {
  SUCCESS: ["passing", green, "passed"],
  FAILURE: ["failing", red, "failed"],
  ERROR: ["failing", red, "failed"],
  PENDING: ["running", amber, "clock"],
  EXPECTED: ["running", amber, "clock"],
};
const year = 365 * 24 * 36e5;
function activity({ archived, pushed }) {
  if (archived) return ["archived", amber];
  if (!pushed) return ["unknown", gray];
  return Date.now() - new Date(pushed) < year
    ? ["active", green]
    : ["inactive", gray];
}
function size(kilobytes) {
  if (kilobytes == null) return "unknown";
  if (kilobytes < 1024) return kilobytes + " KB";
  const megabytes = kilobytes / 1024;
  return megabytes < 1024
    ? megabytes.toFixed(1) + " MB"
    : (megabytes / 1024).toFixed(1) + " GB";
}

/**
 * Badges of a repository. `value` returns the text and, optionally, a color and
 * an icon; `page` is where the badge leads; `shield` is the same in Shields.io.
 */
export const repoBadges = {
  version: {
    label: "Version",
    icon: "tag",
    page: "/releases",
    shield: (repo) => `github/v/release/${repo}`,
    value: ({ tag }) => (tag ? [tag.slice(0, 24)] : ["no release", gray]),
  },
  build: {
    label: "Build",
    icon: "clock",
    page: "/actions",
    shield: (repo) => `github/check-runs/${repo}/HEAD`,
    value: ({ build }) =>
      Object.hasOwn(builds, build ?? "") ? builds[build] : ["no checks", gray],
  },
  status: {
    label: "Status",
    icon: "status",
    page: "",
    value: activity,
  },
  downloads: {
    label: "Downloads",
    icon: "download",
    page: "/releases",
    shield: (repo) => `github/downloads/${repo}/total`,
    value: ({ downloads }) => [amount(downloads)],
  },
  stars: {
    label: "Stars",
    icon: "star",
    page: "/stargazers",
    shield: (repo) => `github/stars/${repo}`,
    value: ({ stars }) => [amount(stars)],
  },
  forks: {
    label: "Forks",
    icon: "fork",
    page: "/forks",
    shield: (repo) => `github/forks/${repo}`,
    value: ({ forks }) => [amount(forks)],
  },
  watchers: {
    label: "Watchers",
    icon: "eye",
    page: "/watchers",
    shield: (repo) => `github/watchers/${repo}`,
    value: ({ watchers }) => [amount(watchers)],
  },
  issues: {
    label: "Issues",
    icon: "issue",
    page: "/issues",
    shield: (repo) => `github/issues/${repo}`,
    value: ({ issues }) => [
      issues == null ? "unknown" : compact(issues) + " open",
    ],
  },
  pulls: {
    label: "Pull requests",
    icon: "pull",
    page: "/pulls",
    shield: (repo) => `github/issues-pr/${repo}`,
    value: ({ pulls }) => [
      pulls == null ? "unknown" : compact(pulls) + " open",
    ],
  },
  license: {
    label: "License",
    icon: "license",
    page: "",
    shield: (repo) => `github/license/${repo}`,
    value: ({ license }) => (license ? [license] : ["none", gray]),
  },
  language: {
    label: "Language",
    icon: "code",
    page: "",
    shield: (repo) => `github/languages/top/${repo}`,
    value: ({ language, languageColor }) =>
      language ? [language, languageColor] : ["none", gray],
  },
  commit: {
    label: "Last commit",
    icon: "clock",
    page: "/commits",
    shield: (repo) => `github/last-commit/${repo}`,
    value: ({ pushed }) => [day(pushed)],
  },
  size: {
    label: "Size",
    icon: "size",
    page: "",
    shield: (repo) => `github/repo-size/${repo}`,
    value: ({ size: kilobytes }) => [size(kilobytes)],
  },
};
export const defaultRepoBadges = [
  "version",
  "build",
  "downloads",
  "stars",
  "license",
];

/** Accents are chosen for a light page: the badges are always dark. */
const lighter = (color) =>
  "#" +
  [1, 3, 5]
    .map((i) => {
      const channel = parseInt(color.slice(i, i + 2), 16);
      return Math.round(channel + (255 - channel) * 0.35)
        .toString(16)
        .padStart(2, "0");
    })
    .join("");

export function repoBadge(kind, project = {}, accent) {
  const { label, icon: name, value } = repoBadges[kind];
  const [text, own, mark = name] = value(project);
  const color = own || lighter(accent);
  return badge(text, { label, color, mark: icon(mark, 10, 10, 16, color) });
}
export const repoShield = (kind, repo, { color, shape = shieldShapes[0] }) =>
  repoBadges[kind].shield
    ? `https://img.shields.io/${repoBadges[kind].shield(repo)}?style=${shape}` +
      (color ? "&color=" + color.slice(1) : "")
    : null;
