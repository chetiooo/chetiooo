import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { creditFile, creditSvg } from "./credit.mjs";
import { validate, render, renderedBlock } from "./engine.mjs";
import { githubClient, readData } from "./github.mjs";
// Draws the SVGs. README.md belongs to publish.mjs, which runs later.
const c = JSON.parse(readFileSync("studio/profile.json", "utf8"));
if (
  !validate(c) ||
  process.env.GITHUB_REPOSITORY?.toLowerCase() !==
    [c.user, c.user].join("/").toLowerCase()
)
  throw Error("Check profile owner");
const data = await readData(
  githubClient(process.env.GH_TOKEN),
  c.user,
  c.repos,
);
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
