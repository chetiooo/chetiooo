import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join } from "node:path";
import { creditFile, creditSvg } from "./credit.mjs";
import { validate, render, renderedBlock } from "./engine.mjs";
import { githubClient, projectData, readData } from "./github.mjs";
// Draws the SVGs. README.md belongs to publish.mjs, which runs later.
const c = JSON.parse(readFileSync("studio/profile.json", "utf8"));
if (
  !validate(c) ||
  process.env.GITHUB_REPOSITORY?.toLowerCase() !==
    [c.user, c.user].join("/").toLowerCase()
)
  throw Error("Check profile owner");
// The workflow keeps this folder between runs. Logos are looked for again once
// a week; every number always comes from GitHub.
const cacheFile = join(homedir(), ".cache/prilum/logos.json");
const week = String(Math.floor(Date.now() / 6048e5));
let logos = new Map();
try {
  const cache = JSON.parse(readFileSync(cacheFile, "utf8"));
  if (cache.week === week) logos = new Map(cache.logos);
} catch {
  // First run, or an unreadable cache.
}
const api = githubClient(process.env.GH_TOKEN);
const data = await readData(api, c.user, c.repos, (repo) =>
  projectData(api, repo, logos),
);
mkdirSync(dirname(cacheFile), { recursive: true });
writeFileSync(cacheFile, JSON.stringify({ week, logos: [...logos] }));
const extension = ["jpg", "png", "webp"].find((ext) =>
  existsSync("studio/avatar." + ext),
);
const avatar =
  c.photo && extension
    ? "data:image/" +
      (extension === "jpg" ? "jpeg" : extension) +
      ";base64," +
      readFileSync("studio/avatar." + extension).toString("base64")
    : "";
for (const k of c.blocks.filter(
  (k) => renderedBlock(k) && !c.sections?.[k]?.hidden,
))
  for (const dark of [false, true]) {
    const svg = render(k, { ...c, dark }, data, avatar);
    if (svg) writeFileSync("studio/" + k + (dark ? "-dark" : "") + ".svg", svg);
  }

writeFileSync(creditFile, creditSvg);
