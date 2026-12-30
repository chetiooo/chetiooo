// Shared by the editor and the dependency-free GitHub Actions runner.
import { effectFonts, effectNames, effectSpeeds } from "./effects.mjs";

export const integrations = {
  /** Drawn by Prilum itself, without another service. */
  effect: {
    name: "Prilum",
    docs: "",
    defaults: {
      effect: "typing",
      lines: "Hello, world!;Welcome to my profile",
      font: "sans",
      size: 40,
      speed: "normal",
    },
  },
  shields: {
    name: "Shields.io",
    docs: "https://shields.io/",
    defaults: {
      badge: "static",
      label: "GitHub",
      message: "",
      logo: "github",
      style: "for-the-badge",
      logoColor: "#ffffff",
      labelColor: "#343942",
      repo: "",
    },
  },
  stats: {
    name: "GitHub Readme Stats",
    docs: "https://github.com/anuraghazra/github-readme-stats",
    defaults: {
      delivery: "action",
      card: "statsCard",
      theme: "transparent",
      title: "",
      icons: true,
      rank: true,
      allCommits: false,
      border: true,
      layout: "compact",
      count: 6,
      repo: "",
    },
  },
  streak: {
    name: "GitHub Readme Streak Stats",
    docs: "https://github.com/DenverCoder1/github-readme-streak-stats",
    defaults: {
      mode: "daily",
      theme: "default",
      locale: "en",
      border: true,
      total: true,
      longest: true,
    },
  },
  graph: {
    name: "GitHub Readme Activity Graph",
    docs: "https://github.com/Ashutosh00710/github-readme-activity-graph",
    defaults: {
      theme: "github-compact",
      days: 31,
      title: "",
      area: true,
      border: false,
      grid: true,
      radius: 6,
    },
  },
  capsule: {
    name: "Capsule Render",
    docs: "https://github.com/kyechan99/capsule-render",
    defaults: {
      shape: "waving",
      position: "header",
      text: "",
      description: "",
      height: 190,
      size: 50,
      fontColor: "#ffffff",
      animation: "fadeIn",
    },
  },
  lowlighter: {
    name: "lowlighter/metrics",
    docs: "https://github.com/lowlighter/metrics",
    defaults: {
      delivery: "action",
      header: true,
      activity: true,
      community: true,
      repositories: true,
      metadata: false,
      languages: true,
      isocalendar: false,
      stars: false,
    },
  },
  typing: {
    name: "Readme Typing SVG",
    docs: "https://github.com/DenverCoder1/readme-typing-svg",
    defaults: {
      lines: "Hello, world!;Welcome to my profile",
      font: "Fira Code",
      size: 24,
      lineWidth: 480,
      duration: 3000,
      pause: 1000,
      center: false,
      multiline: false,
    },
  },
  views: {
    name: "Profile Views Counter",
    docs: "https://github.com/antonkomarev/github-profile-views-counter",
    defaults: { label: "Profile views", style: "for-the-badge" },
  },
  summary: {
    name: "Profile Summary Cards",
    docs: "https://github.com/vn7n24fzkq/github-profile-summary-cards",
    defaults: {
      summaryCard: "profile-details",
      theme: "default",
      utcOffset: 0,
    },
  },
  repocard: {
    name: "GitHub Repository Card",
    docs: "https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/customizing-your-repositorys-social-media-preview",
    defaults: { repo: "" },
  },
  contributors: {
    name: "contrib.rocks",
    docs: "https://contrib.rocks/",
    defaults: { repo: "", max: 48, columns: 12 },
  },
  starhistory: {
    name: "Star History",
    docs: "https://www.star-history.com/",
    defaults: { repo: "", theme: "light" },
  },
  quotes: {
    name: "Readme Quotes",
    docs: "https://github.com/piyushsuthar/github-readme-quotes",
    defaults: { orientation: "horizontal", theme: "tokyonight", quote: "" },
  },
  leetcode: {
    name: "LeetCode Stats",
    docs: "https://github.com/JacobLinCool/LeetCode-Stats-Card",
    defaults: {
      username: "",
      theme: "light,dark",
      extension: "none",
      border: true,
    },
  },
};

export function provider(id) {
  const name = /^widget-([a-z]+)-\d{1,16}$/.exec(id)?.[1];
  return name && Object.hasOwn(integrations, name) ? name : null;
}

export function newWidget(kind, profile, locale) {
  const options = { ...integrations[kind].defaults };
  if (kind === "capsule") options.text = profile.name || profile.user;
  if (kind === "shields") options.message = profile.user;
  if (kind === "streak") options.locale = locale === "pt-BR" ? "pt_BR" : locale;
  if (kind === "leetcode") options.username = profile.user;
  if ("repo" in options)
    options.repo =
      profile.repos.split(",")[0].trim() ||
      (profile.user ? profile.user + "/" + profile.user : "");
  if (kind === "shields") {
    options.imageWidthPx = 180;
    options.badges = [
      {
        badge: options.badge,
        label: options.label,
        message: options.message,
        logo: options.logo,
        style: options.style,
        logoColor: options.logoColor,
        labelColor: options.labelColor,
        repo: options.repo,
      },
    ];
  }
  return { widget: options };
}
const baseParts = [
  "header",
  "activity",
  "community",
  "repositories",
  "metadata",
];
const repoPattern = /^[a-z0-9-]+\/[\w.-]+$/i;
const ranges = {
  height: [60, 500],
  size: [10, 100],
  count: [1, 20],
  days: [1, 90],
  radius: [0, 16],
  imageWidthPx: [40, 800],
  lineWidth: [100, 860],
  duration: [500, 20000],
  pause: [0, 10000],
  utcOffset: [-12, 14],
  max: [1, 100],
  columns: [1, 24],
};
export function validWidget(id, section) {
  const kind = provider(id),
    w = section?.widget;
  if (!kind || !w || Array.isArray(w)) return false;
  const defaults = integrations[kind].defaults;
  if (
    !Object.entries(defaults).every(([key, value]) => {
      const input = w[key];
      if (typeof input !== typeof value) return false;
      if (typeof input === "string")
        return (
          input.length <= 160 &&
          (!key.endsWith("Color") || /^#[a-f\d]{6}$/i.test(input))
        );
      if (typeof input === "number")
        return (
          Number.isInteger(input) &&
          input >= ranges[key][0] &&
          input <= ranges[key][1]
        );
      return true;
    })
  )
    return false;
  if (kind === "effect")
    return (
      effectNames.includes(w.effect) &&
      effectFonts.includes(w.font) &&
      effectSpeeds.includes(w.speed)
    );
  if (kind === "shields") {
    if (
      w.imageWidthPx !== undefined &&
      (!Number.isInteger(w.imageWidthPx) ||
        w.imageWidthPx < ranges.imageWidthPx[0] ||
        w.imageWidthPx > ranges.imageWidthPx[1])
    )
      return false;
    if (w.badges !== undefined && !Array.isArray(w.badges)) return false;
    const badges = Array.isArray(w.badges) ? w.badges : [w];
    if (
      badges.length < 1 ||
      badges.length > 8 ||
      badges.some(
        (badge) =>
          !badge ||
          typeof badge !== "object" ||
          !["static", "stars", "last-commit"].includes(badge.badge) ||
          typeof badge.label !== "string" ||
          badge.label.length > 160 ||
          typeof badge.message !== "string" ||
          badge.message.length > 160 ||
          typeof badge.logo !== "string" ||
          badge.logo.length > 160 ||
          typeof badge.style !== "string" ||
          ![
            "flat",
            "flat-square",
            "plastic",
            "for-the-badge",
            "social",
          ].includes(badge.style) ||
          !/^#[a-f\d]{6}$/i.test(badge.logoColor) ||
          !/^#[a-f\d]{6}$/i.test(badge.labelColor) ||
          typeof badge.repo !== "string" ||
          badge.repo.length > 160 ||
          (badge.badge !== "static" &&
            (!repoPattern.test(badge.repo) || /\/\.{1,2}$/.test(badge.repo))),
      )
    )
      return false;
  }
  if (["repocard", "contributors", "starhistory"].includes(kind))
    return repoPattern.test(w.repo) && !/\/\.{1,2}$/.test(w.repo);
  if (kind === "leetcode") return /^[\w-]{1,40}$/.test(w.username);
  if (kind === "stats" && w.card === "pin")
    return repoPattern.test(w.repo) && !/\/\.{1,2}$/.test(w.repo);
  if (kind === "lowlighter" && w.delivery === "action")
    return (
      baseParts.some((k) => w[k]) || w.languages || w.isocalendar || w.stars
    );
  return true;
}

const encode = (value) =>
  encodeURIComponent(value).replaceAll("(", "%28").replaceAll(")", "%29");
const badgeText = (value) =>
  encode(value.replaceAll("_", "__").replaceAll("-", "--"));
function url(base, params) {
  const query = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => k + "=" + encode(v))
    .join("&");
  return base + (query ? "?" + query : "");
}
export function widgetUrl(c, id) {
  if (provider(id) === "stats" && c.sections[id].widget.delivery === "action")
    return "./studio/" + id + ".svg";
  return imageUrl(c, id);
}

export function widgetUrls(c, id) {
  if (provider(id) !== "shields") return [widgetUrl(c, id)];
  const section = c.sections[id];
  const widget = section.widget;
  const badges =
    Array.isArray(widget.badges) && widget.badges.length
      ? widget.badges
      : [widget];
  return badges.map((badge) => imageUrl(c, id, { ...widget, ...badge }));
}

function imageUrl(c, id, override) {
  const kind = provider(id),
    section = c.sections[id],
    w = override || section.widget;
  const user = c.user,
    username = user,
    color = section.color?.slice(1);
  const common = { theme: w.theme, hide_border: !w.border };
  switch (kind) {
    case "shields": {
      const dynamic = w.badge !== "static";
      const path = dynamic
        ? "github/" +
          (w.badge === "stars" ? "stars" : "last-commit") +
          "/" +
          w.repo.split("/").map(encode).join("/")
        : "badge/" +
          (w.label ? badgeText(w.label) + "-" : "") +
          badgeText(w.message || user || "GitHub") +
          "-" +
          (color || c.color.slice(1));
      return url("https://img.shields.io/" + path, {
        style: w.style,
        logo: w.logo,
        logoColor: w.logoColor.slice(1),
        labelColor: w.labelColor.slice(1),
        label: dynamic ? w.label : undefined,
        color: dynamic ? color : undefined,
      });
    }
    case "stats": {
      const api = "https://github-readme-stats.vercel.app/api";
      const style = { ...common, title_color: color, icon_color: color };
      if (w.card === "pin") {
        const [owner, repo] = w.repo.split("/");
        return url(api + "/pin/", { username: owner, repo, ...style });
      }
      if (w.card === "languages")
        return url(api + "/top-langs/", {
          username,
          ...style,
          custom_title: w.title,
          layout: w.layout,
          langs_count: w.count,
        });
      return url(api, {
        username,
        ...style,
        custom_title: w.title,
        show_icons: w.icons,
        hide_rank: !w.rank,
        include_all_commits: w.allCommits,
      });
    }
    case "streak":
      return url("https://streak-stats.demolab.com/", {
        user,
        ...common,
        mode: w.mode,
        locale: w.locale,
        ring: color,
        fire: color,
        hide_total_contributions: !w.total,
        hide_longest_streak: !w.longest,
      });
    case "graph":
      return url(
        "https://github-readme-activity-graph.ashutosh-dwivedi0710.workers.dev/graph",
        {
          username,
          ...common,
          days: w.days,
          area: w.area,
          radius: w.radius,
          line: color,
          point: color,
          grid: w.grid,
          custom_title: w.title,
        },
      );
    case "capsule":
      return url("https://capsule-render.vercel.app/api", {
        type: w.shape,
        section: w.position,
        text: w.text || c.name || user,
        desc: w.description,
        descAlignY: 75,
        height: w.height,
        fontSize: w.size,
        fontColor: w.fontColor.slice(1),
        animation: w.animation === "none" ? undefined : w.animation,
        color: color || c.color.slice(1),
      });
    case "lowlighter":
      return w.delivery === "action"
        ? "./" + id + ".svg"
        : "https://metrics.lecoq.io/" + encode(user);
    case "typing": {
      const lines = w.lines.split(";").filter((line) => line.trim());
      return url("https://readme-typing-svg.demolab.com/", {
        lines: lines.join(";") || user,
        font: w.font,
        size: w.size,
        width: w.lineWidth,
        height: Math.round(w.size * 2 * (w.multiline ? lines.length || 1 : 1)),
        duration: w.duration,
        pause: w.pause,
        color: color || c.color.slice(1),
        center: w.center,
        vCenter: true,
        multiline: w.multiline,
      });
    }
    case "views":
      return url("https://komarev.com/ghpvc/", {
        username,
        label: w.label,
        style: w.style,
        color: color || c.color.slice(1),
      });
    case "summary":
      return url(
        "https://github-profile-summary-cards.vercel.app/api/cards/" +
          encode(w.summaryCard),
        {
          username,
          theme: w.theme,
          utcOffset:
            w.summaryCard === "productive-time" ? w.utcOffset : undefined,
        },
      );
    case "repocard":
      return "https://opengraph.githubassets.com/1/" + w.repo;
    case "contributors":
      return url("https://contrib.rocks/image", {
        repo: w.repo,
        max: w.max,
        columns: w.columns,
      });
    case "starhistory":
      return url("https://api.star-history.com/svg", {
        repos: w.repo,
        type: "Date",
        theme: w.theme === "dark" ? "dark" : undefined,
      });
    case "quotes":
      return url("https://quotes-github-readme.vercel.app/api", {
        type: w.orientation,
        theme: w.theme,
        quote: w.quote,
      });
    case "leetcode":
      return url("https://leetcard.jacoblin.cool/" + w.username, {
        theme: w.theme,
        ext: w.extension === "none" ? undefined : w.extension,
        border: w.border ? undefined : 0,
      });
  }
  throw Error("Unknown integration");
}

export function metricsJob(c) {
  const ids = c.blocks.filter(
    (id) =>
      provider(id) === "lowlighter" &&
      !c.sections[id].hidden &&
      c.sections[id].widget.delivery === "action",
  );
  if (!ids.length) return "";
  return (
    `  metrics:
    needs: render
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
` +
    ids
      .map((id) => {
        const options = c.sections[id].widget;
        const base = baseParts.filter((part) => options[part]).join(", ") || "";
        return `      - uses: lowlighter/metrics@65836723097537a54cd8eb90f61839426b4266b6
        with:
          token: ${"${{ secrets.METRICS_TOKEN }}"}
          user: "${c.user}"
          filename: "${id}.svg"
          base: "${base}"
          plugin_languages: ${options.languages}
          plugin_isocalendar: ${options.isocalendar}
          plugin_stars: ${options.stars}
`;
      })
      .join("")
  );
}

export function statsSteps(c) {
  return c.blocks
    .filter(
      (id) =>
        provider(id) === "stats" &&
        !c.sections[id].hidden &&
        c.sections[id].widget.delivery === "action",
    )
    .map((id) => {
      const widget = c.sections[id].widget;
      const card =
        widget.card === "languages"
          ? "top-langs"
          : widget.card === "pin"
            ? "pin"
            : "stats";
      const options = new URL(imageUrl(c, id)).search.slice(1);
      return `      - uses: stats-organization/github-readme-stats-action@e867442cca6115477f84d4b8c37dc6f340df6dbe
        with:
          card: ${card}
          options: "${options}"
          path: studio/${id}.svg
          token: ${"${{ github.token }}"}
`;
    })
    .join("");
}
