import { execFileSync } from "node:child_process";
import {
  existsSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { removesCredit, withCredit, withoutCredit } from "./credit.mjs";
// Runs after every other job succeeded. Creates or updates README.md when the
// package brought a new one, and keeps the Prilum badge at the end.
const folder = "studio/publish";
const read = (file) =>
  existsSync(file) ? withoutCredit(readFileSync(file, "utf8")) : null;

/** Applies the change from base to next to the current text. Edits made on GitHub stay. */
function merge(current, base, next) {
  if (current === base || current === next) return next;
  const dir = mkdtempSync(join(tmpdir(), "prilum-"));
  try {
    const files = [current, base ?? "", next].map((text, index) => {
      const file = join(dir, String(index));
      writeFileSync(file, text);
      return file;
    });
    // Where both sides changed the same lines, both versions are kept.
    return execFileSync("git", ["merge-file", "-p", "--union", ...files], {
      encoding: "utf8",
      maxBuffer: 2 ** 26,
    });
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const current = read("README.md");
const next = read(folder + "/next.md");
const text =
  next === null || current === null
    ? (next ?? current)
    : merge(current, read(folder + "/base.md"), next);
if (text !== null)
  writeFileSync(
    "README.md",
    removesCredit(process.env.PRILUM_KEY) ? text : withCredit(text),
  );
rmSync(folder, { recursive: true, force: true });
