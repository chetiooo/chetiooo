import { list, skillUrl } from "./engine.mjs";

export function githubClient(token) {
  return async (path, body, method = body ? "POST" : "GET") => {
    const readme = path.endsWith("/contents/README.md");
    const response = await fetch("https://api.github.com/" + path, {
      method,
      body: JSON.stringify(body),
      headers: {
        ...(readme ? { Accept: "application/vnd.github.raw+json" } : {}),
        Authorization: "Bearer " + token,
        "Content-Type": "application/json",
      },
      signal: AbortSignal.timeout(15000),
      redirect: "error",
    });
    if (readme && response.status === 404) return null;
    if (!response.ok) throw Error(path + " " + response.status);
    if (readme)
      return Buffer.from(await response.arrayBuffer()).toString("utf8");
    return response.json();
  };
}

export async function profile(api) {
  const user = await api("user");
  const readme = await api(
    "repos/" + user.login + "/" + user.login + "/contents/README.md",
  ).catch(() => undefined);
  const repos = await api(
    "users/" + user.login + "/repos?type=owner&sort=pushed&per_page=100",
  );
  const visible = repos.filter((r) => !r.private && !r.disabled);
  const selected = visible
    .filter((r) => !r.fork && !r.archived && r.name !== user.login)
    .slice(0, 6);
  return {
    info: {
      name: user.name || user.login,
      bio: user.bio || "",
      company: user.company,
      location: user.location,
      followers: user.followers,
      following: user.following,
      publicRepos: user.public_repos,
    },
    readme: typeof readme === "string" ? readme : null,
    readmeFailed: readme === undefined,
    user: user.login,
    name: (user.name?.trim() || user.login).slice(0, 32),
    bio: (user.bio || "").slice(0, 500),
    link: /^https:\/\/[a-z0-9.-]+(?:\/[a-z0-9_./-]*)?$/i.test(user.blog || "")
      ? user.blog
      : user.html_url,
    badges: [...new Set(visible.map((r) => r.language).filter(Boolean))]
      .slice(0, 9)
      .join(", "),
    repos: selected.map((r) => r.full_name).join(", "),
    options: visible.map((r) => r.full_name),
    avatar: await imageData(
      "https://avatars.githubusercontent.com/u/" + user.id + "?s=384",
    ).catch(() => ""),
  };
}

/** README.md as it is on GitHub now. `branch` is null without a repository. */
export async function currentReadme(api, user) {
  const repository = "repos/" + user + "/" + user;
  const info = await api(repository).catch((error) => {
    if (/ 404$/.test(error.message)) return null;
    throw error;
  });
  if (!info) return { branch: null, content: null };
  return {
    branch: info.default_branch,
    content: await api(repository + "/contents/README.md"),
  };
}

export function logoPath(tree, repo = "") {
  const basename = repo.split("/").pop().toLowerCase();
  return tree
    .filter(
      (f) =>
        f.type === "blob" &&
        f.size <= 750000 &&
        /\.(svg|png|jpe?g|webp|wepb)$/i.test(f.path) &&
        ["logo", basename].includes(
          f.path
            .split("/")
            .pop()
            .replace(/\.[^.]+$/, "")
            .toLowerCase(),
        ),
    )
    .sort(
      (a, b) =>
        a.path.split("/").length - b.path.split("/").length ||
        a.path.localeCompare(b.path),
    )[0]?.path;
}

// Only fetch fixed public hosts, never forward GitHub authorization to image servers.
async function imageData(url) {
  const res = await fetch(url, {
    signal: AbortSignal.timeout(6500),
    redirect: "error",
  });
  let mime = res.headers.get("content-type")?.split(";")[0];
  if (mime === "application/octet-stream" && /\.wepb$/i.test(url))
    mime = "image/webp";
  if (!res.ok || !/^image\/(svg\+xml|png|jpeg|webp)$/.test(mime))
    throw Error("Unsupported image");
  const bytes = Buffer.from(await res.arrayBuffer());
  if (bytes.length > 1000000 || !bytes.length) throw Error("Invalid size");
  if (
    mime === "image/svg+xml" &&
    !/<(path|rect|circle|image|use|polygon|ellipse)\b/i.test(bytes.toString())
  )
    throw Error("Empty icon");
  return "data:" + mime + ";base64," + bytes.toString("base64");
}

async function projectLogo(api, repo, info) {
  try {
    const { tree } = await api(
      "repos/" +
        repo +
        "/git/trees/" +
        encodeURIComponent(info.default_branch) +
        "?recursive=1",
    );
    const path = logoPath(tree, repo);
    if (path)
      return await imageData(
        "https://raw.githubusercontent.com/" +
          repo +
          "/" +
          encodeURIComponent(info.default_branch) +
          "/" +
          path.split("/").map(encodeURIComponent).join("/"),
      );
  } catch {}
  return info.language
    ? imageData(skillUrl(info.language)).catch(() => "")
    : "";
}

/** What only GraphQL counts apart. The badges say "unknown" without it. */
async function projectDetails(api, repo) {
  const [owner, name] = repo.split("/");
  try {
    const { data } = await api("graphql", {
      query:
        "query($owner:String!,$name:String!){repository(owner:$owner,name:$name){issues(states:OPEN){totalCount}pullRequests(states:OPEN){totalCount}watchers{totalCount}primaryLanguage{color}defaultBranchRef{target{...on Commit{statusCheckRollup{state}}}}}}",
      variables: { owner, name },
    });
    const {
      issues,
      pullRequests,
      watchers,
      primaryLanguage,
      defaultBranchRef,
    } = data.repository;
    return {
      issues: issues.totalCount,
      pulls: pullRequests.totalCount,
      watchers: watchers.totalCount,
      languageColor: primaryLanguage?.color ?? "",
      build: defaultBranchRef?.target?.statusCheckRollup?.state ?? "",
    };
  } catch {
    return {};
  }
}

/** `logos` keeps images found earlier, which are slow to look for. */
export async function projectData(api, repo, logos = new Map()) {
  const info = await api("repos/" + repo);
  if (info.private) throw Error("Public projects only");
  const [logo, versions, details] = await Promise.all([
    logos.get(repo) || projectLogo(api, repo, info),
    api("repos/" + repo + "/releases?per_page=100"),
    projectDetails(api, repo),
  ]);
  if (logo) logos.set(repo, logo);
  const releases = versions.filter((v) => !v.draft && !v.prerelease);
  return {
    repo,
    logo,
    description: (info.description ?? "").slice(0, 200),
    language: info.language ?? "",
    stars: info.stargazers_count,
    forks: info.forks_count,
    // The key is NOASSERTION when GitHub does not recognize the text.
    license:
      info.license?.spdx_id === "NOASSERTION"
        ? "Custom"
        : (info.license?.spdx_id ?? ""),
    archived: !!info.archived,
    pushed: info.pushed_at,
    size: info.size,
    ...details,
    tag: releases[0]?.tag_name,
    downloads: releases
      .flatMap((v) => v.assets)
      .reduce((n, v) => n + v.download_count, 0),
  };
}

export async function readData(
  api,
  user,
  repos,
  loadProject = (repo) => projectData(api, repo),
) {
  const [stats, account, projects] = await Promise.all([
    api("graphql", {
      query:
        "query($login:String!){user(login:$login){contributionsCollection{totalCommitContributions totalPullRequestContributions contributionCalendar{weeks{contributionDays{contributionCount}}}}repositories(first:100,ownerAffiliations:OWNER,isFork:false,privacy:PUBLIC){nodes{languages(first:10,orderBy:{field:SIZE,direction:DESC}){edges{size node{name color}}}}}}}",
      variables: { login: user },
    }),
    api("users/" + user),
    Promise.all(list(repos).map(loadProject)),
  ]);
  const q = stats.data?.user?.contributionsCollection;
  if (!q) throw Error("Missing contribution data");
  const sizes = new Map();
  for (const repository of stats.data.user.repositories?.nodes ?? [])
    for (const { size, node } of repository.languages?.edges ?? []) {
      const known = sizes.get(node.name);
      sizes.set(node.name, { ...node, size: size + (known?.size ?? 0) });
    }
  return {
    values: [
      q.totalCommitContributions,
      q.totalPullRequestContributions,
      projects.reduce((n, p) => n + p.stars, 0),
      account.public_repos,
    ],
    projects,
    days: q.contributionCalendar.weeks.flatMap((w) =>
      w.contributionDays.map((d) => Math.min(4, d.contributionCount)),
    ),
    weeks: q.contributionCalendar.weeks.map((w) =>
      w.contributionDays.reduce((sum, d) => sum + d.contributionCount, 0),
    ),
    languages: [...sizes.values()].sort((a, b) => b.size - a.size).slice(0, 8),
  };
}
