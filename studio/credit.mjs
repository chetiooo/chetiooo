// "Created with Prilum" badge. The Action keeps it at the end of README.md and
// changes nothing else in the file.
export const prilumUrl = "https://www.triooo.com.br/prilum";
const start = "<!-- prilum:credit -->";
const end = "<!-- /prilum:credit -->";
export const creditFile = "studio/prilum.svg";
const markup = `${start}
<p align="center"><a href="${prilumUrl}"><img src="./${creditFile}" alt="Created with Prilum" height="28"></a></p>
${end}`;
const block = new RegExp(`${start}[\\s\\S]*?${end}`, "g");

export const hasCredit = (source) => source.includes(start);

export function withoutCredit(source) {
  if (!hasCredit(source)) return source;
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  const text = source
    .split(block)
    .map((part, index) =>
      part.replace(index ? /^[\r\n]+|[\r\n]+$/g : /[\r\n]+$/, ""),
    )
    .filter(Boolean)
    .join(eol + eol);
  return text && text + eol;
}

export function withCredit(source) {
  const eol = source.includes("\r\n") ? "\r\n" : "\n";
  // Always one blank line before the badge, so that a second run changes nothing.
  const text = withoutCredit(source).replace(/[\r\n]+$/, "");
  const gap = text && eol + eol;
  return text + gap + markup.replaceAll("\n", eol) + eol;
}

/**
 * The paid plan will remove the badge through the PRILUM_KEY repository secret.
 * Keys are not issued or verified yet, so no value removes it for now.
 */
export const removesCredit = (_key) => false;

/** Works on light and dark pages, since the background is its own. */
export const creditSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="156" height="28" viewBox="0 0 156 28" role="img" aria-label="Created with Prilum" font-family="Arial,sans-serif" font-size="12"><rect x=".5" y=".5" width="155" height="27" rx="8" fill="#17131f" stroke="#7c3aed"/><g transform="translate(5 4) scale(.3125)"><rect width="64" height="64" rx="15" fill="#7c3aed"/><path fill="#fff" fill-rule="evenodd" d="M34 12a16 16 0 1 1-10 28.49V48a4 4 0 0 1-8 0V16a4 4 0 0 1 4-4ZM34.5 17c1 7.5 3.5 10 11 11-7.5 1-10 3.5-11 11-1-7.5-3.5-10-11-11 7.5-1 10-3.5 11-11Z"/></g><text x="33" y="18.3" fill="#c9c4d6" textLength="113">created with <tspan fill="#fff" font-weight="700">Prilum</tspan></text></svg>
`;
