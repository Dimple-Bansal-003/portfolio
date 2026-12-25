import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

const ROOT = process.cwd();
const SITE_PATH = path.join(ROOT, "data", "site.json");
const SYNC_PATH = path.join(ROOT, "data", "github-sync.json");

const EXCLUDED_REPO_DIGESTS = new Set([
  "ad37ef2f18d1e1b42d486f156830a653fbb4eec9b4445384edb5eafeae3bbe0c",
  "cf99371214e843cddcd1c26d7b55c5ccc31b0917dd6daae8913c87c2f0faf481",
  "f17d2d738fcb88bf1dfa4e4e1c06008a36b773cf5247f10a8e4e2d6ce60b8377",
  "084cb8dff6eaae8deda81ad46bb02c4eaa92057637c19a8fb03777676923062a",
  "8e7850a977cb33bdd647d371557cb15790036a8698c78bb889a0e32c86de0a20",
]);

function isExcludedRepo(name) {
  const digest = crypto
    .createHash("sha256")
    .update(String(name).trim().toLowerCase())
    .digest("hex");
  return EXCLUDED_REPO_DIGESTS.has(digest);
}

async function main() {
  const siteRaw = await fs.readFile(SITE_PATH, "utf8");
  const site = JSON.parse(siteRaw);
  const username = site?.githubAutoSync?.username || "Dimple-Bansal-003";

  const headers = {
    "User-Agent": "dimple-portfolio-sync",
    Accept: "application/vnd.github+json",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const res = await fetch(
    `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
    { headers }
  );

  if (!res.ok) {
    throw new Error(`GitHub API returned ${res.status} ${res.statusText}`);
  }

  const rawRepos = await res.json();
  if (!Array.isArray(rawRepos)) {
    throw new Error("Unexpected GitHub API response shape.");
  }

  const repos = rawRepos
    .filter(
      (repo) =>
        !repo.private &&
        !repo.fork &&
        repo.name !== username &&
        repo.name.toLowerCase() !== "portfolio" &&
        !isExcludedRepo(repo.name)
    )
    .map((repo) => ({
      name: repo.name,
      htmlUrl: repo.html_url,
      homepage:
        repo.homepage && repo.homepage.trim() ? repo.homepage.trim() : null,
      description: repo.description || null,
      language: repo.language || null,
      topics: Array.isArray(repo.topics) ? repo.topics : [],
      updatedAt: repo.updated_at,
    }));

  let existing = null;
  try {
    existing = JSON.parse(await fs.readFile(SYNC_PATH, "utf8"));
  } catch {
    existing = null;
  }

  const reposChanged =
    !existing || JSON.stringify(existing.repos) !== JSON.stringify(repos);

  if (!reposChanged && existing?.lastSyncedAt) {
    console.log("GitHub sync: no repository changes detected.");
    return;
  }

  const payload = {
    username,
    lastSyncedAt: new Date().toISOString(),
    repos,
  };

  await fs.writeFile(SYNC_PATH, JSON.stringify(payload, null, 2) + "\n", "utf8");
  console.log(
    `GitHub sync: wrote ${repos.length} repositories to data/github-sync.json.`
  );
}

main().catch((err) => {
  console.error("GitHub sync failed:", err);
  process.exit(1);
});
