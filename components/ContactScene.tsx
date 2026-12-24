"use client";

import { useEffect, useState } from "react";
import {
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  GitFork,
  Github,
  Linkedin,
  Mail,
  RefreshCw,
} from "lucide-react";
import { MagneticWrap } from "@/components/MagneticWrap";
import {
  StackedPartCard,
  StackedSectionDeck,
} from "@/components/StackedPartSection";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { fetchLiveGithubRepos } from "@/lib/github-client";
import type { GithubSyncData, ProfileData, SiteConfig } from "@/lib/types";

interface ContactSceneProps {
  profile: ProfileData;
  site: SiteConfig;
  initialSyncData: GithubSyncData;
}

function formatDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 10);
  }
}

export function ContactScene({
  profile,
  site,
  initialSyncData,
}: ContactSceneProps) {
  const [copied, setCopied] = useState(false);
  const [syncData, setSyncData] = useState<GithubSyncData>(initialSyncData);
  const [syncing, setSyncing] = useState(false);
  const [showAllRepos, setShowAllRepos] = useState(false);

  useEffect(() => {
    let active = true;
    fetchLiveGithubRepos(site.githubAutoSync.username, initialSyncData).then(
      (fresh) => {
        if (active) setSyncData(fresh);
      }
    );
    return () => {
      active = false;
    };
  }, [initialSyncData, site.githubAutoSync.username]);

  const handleManualSync = async () => {
    setSyncing(true);
    const fresh = await fetchLiveGithubRepos(
      site.githubAutoSync.username,
      syncData,
      true
    );
    setSyncData(fresh);
    setSyncing(false);
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.links.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const publicRepos = showAllRepos ? syncData.repos : syncData.repos.slice(0, 6);

  return (
    <footer
      id="contact"
      className="mx-auto max-w-6xl px-4 pr-8 sm:px-6 sm:pr-12 pt-16 pb-24 border-t border-white/10"
    >
      <StackedSectionDeck>
        {site.githubAutoSync.enabled && (
          <StackedPartCard index={0} className="mb-16 no-print">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1">
                <p className="inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-[#F5B700]">
                  <span className="h-2 w-2 rounded-full bg-[#DC2626] animate-pulse" />
                  <span>Auto-Synced GitHub Stream</span>
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl font-medium text-[#F8FAFC]">
                  Latest on GitHub
                </h2>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start">
                {syncData.lastSyncedAt && (
                  <span className="font-mono text-[11px] text-[#94A3B8]">
                    Synced {formatDate(syncData.lastSyncedAt)}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleManualSync}
                  disabled={syncing}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#091224] px-3 py-1 font-mono text-[11px] text-[#F5B700] hover:border-[#F5B700] transition-colors cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3 w-3 ${syncing ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>{syncing ? "Syncing..." : "Refresh"}</span>
                </button>
              </div>
            </div>

            <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
              {publicRepos.map((repo) => (
                <div
                  key={repo.name}
                  className="flex flex-col justify-between rounded-2xl border border-white/10 bg-[#091224]/70 p-4 backdrop-blur-md hover:border-[#F5B700]/45 transition-colors"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <a
                        href={repo.htmlUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 font-mono text-sm font-medium text-[#F8FAFC] hover:text-[#F5B700] transition-colors break-all"
                      >
                        <GitFork
                          className="h-3.5 w-3.5 shrink-0 text-[#DC2626]"
                          aria-hidden="true"
                        />
                        <span>{repo.name}</span>
                      </a>
                      {repo.homepage && (
                        <a
                          href={repo.homepage}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Open live site for ${repo.name}`}
                          className="shrink-0 rounded-full border border-[#F5B700]/45 bg-[#F5B700]/14 px-2 py-0.5 font-mono text-[10px] text-[#FDE68A] hover:bg-[#F5B700]/28"
                        >
                          live
                        </a>
                      )}
                    </div>
                    {repo.description && (
                      <p className="text-xs leading-relaxed text-[#94A3B8] line-clamp-2">
                        {repo.description}
                      </p>
                    )}
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/8 pt-3">
                    {repo.language ? (
                      <Badge variant="muted">{repo.language}</Badge>
                    ) : (
                      <span className="font-mono text-[11px] text-[#64748B]">
                        repository
                      </span>
                    )}
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-mono text-[11px] text-[#94A3B8] hover:text-[#F5B700]"
                    >
                      <span>{formatDate(repo.updatedAt)}</span>
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {syncData.repos.length > 6 && (
              <div className="mt-5 flex justify-center">
                <button
                  type="button"
                  onClick={() => setShowAllRepos((prev) => !prev)}
                  className="rounded-full border border-white/15 bg-[#091224]/85 px-4 py-1.5 font-mono text-xs text-[#CBD5E1] hover:border-[#F5B700] hover:text-[#F5B700] transition-colors cursor-pointer"
                >
                  {showAllRepos
                    ? "Show latest 6 repositories"
                    : `Show all ${syncData.repos.length} public repositories`}
                </button>
              </div>
            )}
          </StackedPartCard>
        )}

        {/* Clean, Minimal Closing Contact Section */}
        <StackedPartCard index={1}>
          <div className="rounded-3xl border border-[#F5B700]/30 bg-gradient-to-br from-[#0B152C] to-[#070B16] p-6 sm:p-10 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2 max-w-xl">
              <p className="font-mono text-xs uppercase tracking-widest text-[#F5B700]">
                06 · Connect
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#F8FAFC]">
                Open to engineering{" "}
                <span className="italic text-[#DC2626]">opportunities</span>
              </h2>
              <p className="text-sm text-[#94A3B8]">
                Software Engineering · Backend &amp; Full-Stack · AI &amp; ML Teams
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 no-print">
              <MagneticWrap>
                <Button
                  type="button"
                  variant="default"
                  size="sm"
                  data-cursor="Copy"
                  onClick={handleCopyEmail}
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="font-mono">
                    {copied ? "Copied email" : profile.links.email}
                  </span>
                </Button>
              </MagneticWrap>

              <MagneticWrap>
                <Button asChild variant="outline" size="sm" data-cursor="Email">
                  <a href={`mailto:${profile.links.email}`}>
                    <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Email</span>
                  </a>
                </Button>
              </MagneticWrap>

              <MagneticWrap>
                <Button asChild variant="outline" size="sm" data-cursor="GitHub">
                  <a href={profile.links.github} target="_blank" rel="noreferrer">
                    <Github className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>GitHub</span>
                  </a>
                </Button>
              </MagneticWrap>

              <MagneticWrap>
                <Button asChild variant="outline" size="sm" data-cursor="LinkedIn">
                  <a href={profile.links.linkedin} target="_blank" rel="noreferrer">
                    <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>LinkedIn</span>
                  </a>
                </Button>
              </MagneticWrap>

              <Button asChild variant="ghost" size="sm">
                <a href="#home" aria-label="Back to top">
                  <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Top</span>
                </a>
              </Button>
            </div>
          </div>
        </StackedPartCard>
      </StackedSectionDeck>
    </footer>
  );
}
