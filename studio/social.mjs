/**
 * Social networks. The user types only a name, which goes after `url`. `icon` is
 * the drawing of those that are not a brand.
 */
export const socialNetworks = {
  linkedin: {
    name: "LinkedIn",
    color: "0A66C2",
    url: "https://www.linkedin.com/in/",
  },
  github: { name: "GitHub", color: "181717", url: "https://github.com/" },
  x: { name: "X", color: "000000", url: "https://x.com/" },
  instagram: {
    name: "Instagram",
    color: "E4405F",
    url: "https://www.instagram.com/",
  },
  youtube: {
    name: "YouTube",
    color: "FF0000",
    url: "https://www.youtube.com/@",
  },
  tiktok: { name: "TikTok", color: "000000", url: "https://www.tiktok.com/@" },
  facebook: {
    name: "Facebook",
    color: "0866FF",
    url: "https://www.facebook.com/",
  },
  threads: {
    name: "Threads",
    color: "000000",
    url: "https://www.threads.net/@",
  },
  gmail: {
    name: "Email",
    color: "EA4335",
    url: "",
    icon: "mail",
    example: "name@example.com",
  },
  whatsapp: {
    name: "WhatsApp",
    color: "25D366",
    url: "https://wa.me/",
    example: "5511999999999",
  },
  telegram: { name: "Telegram", color: "26A5E4", url: "https://t.me/" },
  discord: { name: "Discord", color: "5865F2", url: "https://discord.gg/" },
  bluesky: {
    name: "Bluesky",
    color: "0285FF",
    url: "https://bsky.app/profile/",
  },
  mastodon: {
    name: "Mastodon",
    color: "6364FF",
    url: "https://",
    example: "user@mastodon.social",
  },
  reddit: {
    name: "Reddit",
    color: "FF4500",
    url: "https://www.reddit.com/user/",
  },
  twitch: { name: "Twitch", color: "9146FF", url: "https://www.twitch.tv/" },
  devdotto: { name: "DEV", color: "0A0A0A", url: "https://dev.to/" },
  medium: { name: "Medium", color: "12100E", url: "https://medium.com/@" },
  hashnode: {
    name: "Hashnode",
    color: "2962FF",
    url: "https://hashnode.com/@",
  },
  stackoverflow: {
    name: "Stack Overflow",
    color: "F58025",
    url: "https://stackoverflow.com/users/",
    example: "1234567",
  },
  gitlab: { name: "GitLab", color: "FC6D26", url: "https://gitlab.com/" },
  codepen: { name: "CodePen", color: "1E1F26", url: "https://codepen.io/" },
  leetcode: {
    name: "LeetCode",
    color: "FFA116",
    url: "https://leetcode.com/u/",
  },
  kaggle: { name: "Kaggle", color: "20BEFF", url: "https://www.kaggle.com/" },
  npm: { name: "npm", color: "CB3837", url: "https://www.npmjs.com/~" },
  behance: {
    name: "Behance",
    color: "1769FF",
    url: "https://www.behance.net/",
  },
  dribbble: { name: "Dribbble", color: "EA4C89", url: "https://dribbble.com/" },
  pinterest: {
    name: "Pinterest",
    color: "BD081C",
    url: "https://www.pinterest.com/",
  },
  spotify: {
    name: "Spotify",
    color: "1DB954",
    url: "https://open.spotify.com/user/",
  },
  steam: {
    name: "Steam",
    color: "171A21",
    url: "https://steamcommunity.com/id/",
  },
  producthunt: {
    name: "Product Hunt",
    color: "DA552F",
    url: "https://www.producthunt.com/@",
  },
  patreon: {
    name: "Patreon",
    color: "FF424D",
    url: "https://www.patreon.com/",
  },
  kofi: { name: "Ko-fi", color: "FF5E5B", url: "https://ko-fi.com/" },
  buymeacoffee: {
    name: "Buy Me a Coffee",
    color: "FFDD00",
    url: "https://buymeacoffee.com/",
  },
  linktree: { name: "Linktree", color: "43E55E", url: "https://linktr.ee/" },
  website: {
    name: "Website",
    color: "7C3AED",
    url: "https://",
    icon: "website",
    example: "example.com",
  },
};
const address = /^https:\/\/[^\s()<>"'\\]+\.[^\s()<>"'\\]+$/i;
const domain = /^[a-z\d-]+(?:\.[a-z\d-]+)+$/i;
const bare = (url) => url.replace(/^https?:\/\/(?:www\.)?/i, "");

/** What to show in the field: a name, even when an address was pasted. */
export function socialUser({ network, url }) {
  const text = url.trim();
  if (network === "gmail") return text.replace(/^mailto:/i, "");
  if (network === "website") return text.replace(/^https?:\/\//i, "");
  const path = bare(text)
    .replace(/[?#].*$/, "")
    .replace(/\/+$/, "");
  if (network === "mastodon") {
    const [, host, user] = /^([^/]+)\/@([^/@]+)$/.exec(path) ?? [];
    return user ? `${user}@${host}` : text.replace(/^@/, "");
  }
  const prefix = bare(socialNetworks[network].url);
  if (path.toLowerCase().startsWith(prefix)) {
    const user = path.slice(prefix.length);
    // Stack Overflow repeats the name after the number.
    const [first] = network === "stackoverflow" ? user.split("/") : [user];
    if (first && !first.includes("/")) return first;
  }
  return /^https?:/i.test(text) ? text : text.replace(/^@/, "");
}

/** Address of a social link, or null while it is incomplete. */
export function socialHref(link) {
  const user = socialUser(link);
  const { network } = link;
  if (network === "gmail")
    return /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(user)
      ? "mailto:" + user
      : null;
  if (network === "website") {
    const url = "https://" + user;
    return address.test(url) ? url : null;
  }
  // Pages that do not follow the usual address, such as a company.
  if (/^https:/i.test(user)) return address.test(user) ? user : null;
  if (network === "mastodon") {
    const [name, host = "mastodon.social"] = user.split("@");
    return /^\w+$/.test(name) && domain.test(host)
      ? `https://${host}/@${name}`
      : null;
  }
  if (network === "discord" && /^\d{17,20}$/.test(user))
    return "https://discord.com/users/" + user;
  if (network === "whatsapp") {
    const digits = user.replace(/[\s()+-]/g, "");
    return /^\d{8,15}$/.test(digits) ? "https://wa.me/" + digits : null;
  }
  if (network === "stackoverflow" && !/^\d+$/.test(user)) return null;
  if (!/^[\p{L}\d](?:[\p{L}\d_.-]*[\p{L}\d_-])?$|^_[\w.-]*$/u.test(user))
    return null;
  return (
    socialNetworks[network].url +
    encodeURIComponent(
      network === "bluesky" && !user.includes(".")
        ? user + ".bsky.social"
        : user,
    )
  );
}

/**
 * Complete links of the block, with the file and the text of each badge.
 *
 * @param {{ links?: { network: string, url: string }[], showUser?: boolean }} [options]
 */
export function socialItems({ links = [], showUser } = {}) {
  const seen = {};
  return links.flatMap((link) => {
    const href = socialHref(link);
    if (!href) return [];
    const { network } = link;
    const { name } = socialNetworks[network];
    const count = (seen[network] = (seen[network] ?? 0) + 1);
    const user = socialUser(link);
    const named = showUser && !/^https:/i.test(user) && user.length <= 40;
    return {
      network,
      href,
      name,
      text: named ? user : name,
      file: `social/${network}${count > 1 ? "-" + count : ""}`,
    };
  });
}
