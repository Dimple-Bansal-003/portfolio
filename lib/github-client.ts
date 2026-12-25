import type { GithubSyncData, ProjectItem, SyncedRepo } from "@/lib/types";

const EXCLUDED_REPO_DIGESTS = new Set([
  "ad37ef2f18d1e1b42d486f156830a653fbb4eec9b4445384edb5eafeae3bbe0c",
  "cf99371214e843cddcd1c26d7b55c5ccc31b0917dd6daae8913c87c2f0faf481",
  "f17d2d738fcb88bf1dfa4e4e1c06008a36b773cf5247f10a8e4e2d6ce60b8377",
  "084cb8dff6eaae8deda81ad46bb02c4eaa92057637c19a8fb03777676923062a",
  "8e7850a977cb33bdd647d371557cb15790036a8698c78bb889a0e32c86de0a20",
]);

async function sha256Hex(input: string): Promise<string | null> {
  if (typeof window === "undefined" || !window.crypto?.subtle) return null;
  const encoded = new TextEncoder().encode(input.trim().toLowerCase());
  const hashBuffer = await window.crypto.subtle.digest("SHA-256", encoded);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export async function fetchLiveGithubRepos(
  username: string,
  fallback: GithubSyncData,
  force = false
): Promise<GithubSyncData> {
  const cacheKey = `gh_live_${username}`;

  if (!force && typeof window !== "undefined") {
    try {
      const cached = window.sessionStorage.getItem(cacheKey);
      if (cached) {
        const parsed = JSON.parse(cached) as {
          savedAt: number;
          data: GithubSyncData;
        };
        if (Date.now() - parsed.savedAt < 5 * 60 * 1000) {
          return parsed.data;
        }
      }
    } catch {
      // Ignore cache read error
    }
  }

  try {
    if (typeof window === "undefined" || !window.crypto?.subtle) {
      return fallback;
    }

    const res = await fetch(
      `https://api.github.com/users/${encodeURIComponent(username)}/repos?per_page=100&sort=updated`,
      { headers: { Accept: "application/vnd.github+json" } }
    );
    if (!res.ok) return fallback;

    const raw = (await res.json()) as Array<{
      name: string;
      html_url: string;
      homepage: string | null;
      description: string | null;
      language: string | null;
      topics?: string[];
      updated_at: string;
      private?: boolean;
      fork?: boolean;
    }>;

    if (!Array.isArray(raw)) return fallback;

    const repos: SyncedRepo[] = [];
    for (const r of raw) {
      if (
        r.private ||
        r.fork ||
        r.name === username ||
        r.name.toLowerCase() === "portfolio"
      ) {
        continue;
      }
      const digest = await sha256Hex(r.name);
      if (!digest || EXCLUDED_REPO_DIGESTS.has(digest)) continue;

      repos.push({
        name: r.name,
        htmlUrl: r.html_url,
        homepage: r.homepage && r.homepage.trim() ? r.homepage.trim() : null,
        description: r.description || null,
        language: r.language || null,
        topics: Array.isArray(r.topics) ? r.topics : [],
        updatedAt: r.updated_at,
      });
    }

    const data: GithubSyncData = {
      username,
      lastSyncedAt: new Date().toISOString(),
      repos,
    };

    try {
      window.sessionStorage.setItem(
        cacheKey,
        JSON.stringify({ savedAt: Date.now(), data })
      );
    } catch {
      // Ignore quota error
    }

    return data;
  } catch {
    return fallback;
  }
}

const AUTO_PROMOTE_CUTOFF_MS = Date.parse("2026-09-17T00:00:00Z");

export function mergeLiveReposIntoProjects(
  staticProjects: ProjectItem[],
  syncData: GithubSyncData
): ProjectItem[] {
  const knownUrls = new Set(
    staticProjects.map((p) => p.repoUrl.toLowerCase().replace(/\/+$/, ""))
  );
  const knownNames = new Set(
    staticProjects.map((p) =>
      p.repoUrl.split("/").pop()?.toLowerCase().trim() ?? ""
    )
  );

  const dynamicProjects: ProjectItem[] = [];

  for (const repo of syncData.repos) {
    const cleanUrl = repo.htmlUrl.toLowerCase().replace(/\/+$/, "");
    const cleanName = repo.name.toLowerCase().trim();
    if (
      knownUrls.has(cleanUrl) ||
      knownNames.has(cleanName) ||
      cleanName === "portfolio" ||
      cleanName === syncData.username.toLowerCase()
    ) {
      continue;
    }

    const updatedMs = Date.parse(repo.updatedAt);
    if (!Number.isFinite(updatedMs) || updatedMs <= AUTO_PROMOTE_CUTOFF_MS) {
      continue;
    }

    const lang = (repo.language || "Software").trim();
    const isWeb = ["TypeScript", "JavaScript", "HTML", "CSS"].includes(lang);
    const isPy = lang === "Python";
    const visualType: ProjectItem["visualType"] = isWeb
      ? "plannr"
      : isPy
      ? "agents"
      : "expense";

    const tags = Array.from(
      new Set([lang, ...(repo.topics || []).slice(0, 4)])
    ).filter(Boolean);

    dynamicProjects.push({
      id: `gh-${cleanName}`,
      name: repo.name,
      category: `${lang} · Auto-Synced`,
      subtitle: "Live public repository synced automatically from GitHub",
      repoUrl: repo.htmlUrl,
      liveUrl: repo.homepage ?? "",
      status: repo.homepage ? "live" : "code only",
      visualType,
      problemStatement:
        repo.description ||
        `Public ${lang} engineering project hosted on GitHub under ${syncData.username}.`,
      solution:
        repo.description ||
        `Maintained on GitHub and surfaced automatically via live repository synchronization.`,
      contribution: `Repository authored and published at ${repo.htmlUrl}.`,
      architectureSteps: [
        {
          step: "01 Source",
          node: `${repo.name} Repository`,
          detail: `Public ${lang} codebase hosted on GitHub.`,
        },
        {
          step: "02 Sync",
          node: "Auto-Discovery Pipeline",
          detail: "Detected automatically from public GitHub repository metadata.",
        },
      ],
      keyFeatures: [
        ...(repo.description ? [repo.description] : []),
        `Primary language: ${lang}`,
        ...(repo.homepage ? [`Live deployment available at ${repo.homepage}`] : []),
      ],
      tags,
    });
  }

  return [...staticProjects, ...dynamicProjects];
}
