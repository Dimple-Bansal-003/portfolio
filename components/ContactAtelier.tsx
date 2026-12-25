"use client";

import { useEffect, useState } from "react";
import {
  ArrowUp,
  Check,
  Copy,
  ExternalLink,
  FileText,
  GitFork,
  Github,
  Linkedin,
  Mail,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { fetchLiveGithubRepos } from "@/lib/github-client";
import type {
  GithubSyncData,
  ProfileData,
  SiteConfig,
  SyncedRepo,
} from "@/lib/types";

interface ContactAtelierProps {
  profile: ProfileData;
  site: SiteConfig;
  initialSyncData: GithubSyncData;
  onOpenCV: () => void;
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

function resolveRepoSummary(repo: SyncedRepo): string {
  if (repo.description && repo.description.trim()) {
    return repo.description.trim();
  }
  const key = repo.name.toLowerCase();
  if (key === "plannr") {
    return "Deterministic academic study planner with urgency-times-importance scoring, 50-minute focus blocks, and local persistence.";
  }
  if (key === "ai-agent-lab") {
    return "Stateful multi-tool code analysis agent built progressively from Gemini API loops to LangGraph orchestration.";
  }
  return `Public ${repo.language || "software"} engineering repository hosted under ${repo.htmlUrl.replace("https://", "")}.`;
}

export function ContactAtelier({
  profile,
  site,
  initialSyncData,
  onOpenCV,
}: ContactAtelierProps) {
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
      className="mx-auto max-w-6xl px-4 pr-8 sm:px-6 sm:pr-11 pt-20 pb-16 border-t border-white/[0.08] space-y-20"
    >
      {/* Complete Public GitHub Repositories Stream (zero empty gaps) */}
      {site.githubAutoSync.enabled && (
        <div className="no-print space-y-6">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div className="space-y-1.5">
              <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-[#FF2E36]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#FF2E36]" />
                <span>Live GitHub Synchronization</span>
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium text-[#F5F5F0]">
                Public Repositories
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              {syncData.lastSyncedAt && (
                <span className="font-mono text-[11px] text-[#686E7A]">
                  Updated {formatDate(syncData.lastSyncedAt)}
                </span>
              )}
              <button
                type="button"
                onClick={handleManualSync}
                disabled={syncing}
                className="inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#111319] px-3 py-1.5 font-mono text-[11px] text-[#F5F5F0] hover:border-white/35 transition-colors cursor-pointer disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3 w-3 ${syncing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>{syncing ? "Syncing..." : "Sync Now"}</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {publicRepos.map((repo) => (
              <div
                key={repo.name}
                className="flex flex-col justify-between rounded-xl border border-white/10 bg-[#111319]/85 p-5 hover:border-white/25 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <a
                      href={repo.htmlUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 font-mono text-sm font-medium text-[#F5F5F0] hover:text-[#FF2E36] transition-colors break-all"
                    >
                      <GitFork
                        className="h-3.5 w-3.5 shrink-0 text-[#FF2E36]"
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
                        className="shrink-0 rounded border border-[#FF2E36]/40 bg-[#FF2E36]/12 px-2 py-0.5 font-mono text-[10px] uppercase text-[#FDA4AF] hover:bg-[#FF2E36]/25"
                      >
                        Live
                      </a>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[#989DA8] line-clamp-3">
                    {resolveRepoSummary(repo)}
                  </p>
                </div>

                <div className="mt-5 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                  <Badge variant="muted">
                    {repo.language || "Repository"}
                  </Badge>
                  <a
                    href={repo.htmlUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 font-mono text-[11px] text-[#989DA8] hover:text-[#F5F5F0]"
                  >
                    <span>{formatDate(repo.updatedAt)}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </a>
                </div>
              </div>
            ))}
          </div>

          {syncData.repos.length > 6 && (
            <div className="flex justify-center pt-1">
              <button
                type="button"
                onClick={() => setShowAllRepos((prev) => !prev)}
                className="rounded-md border border-white/15 bg-[#111319] px-4 py-2 font-mono text-xs text-[#D4D6DC] hover:border-white/35 hover:text-white transition-colors cursor-pointer"
              >
                {showAllRepos
                  ? "Show Latest 6 Repositories"
                  : `View All ${syncData.repos.length} Public Repositories`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* High-Contrast Architectural Bone-Ivory Contact Block */}
      <div className="rounded-2xl bg-[#F4F3EE] text-[#08090C] p-6 sm:p-10 lg:p-12 space-y-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-[11px] uppercase tracking-widest text-[#E11D48] font-semibold">
              06 · Connect
            </p>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#08090C]">
              Let&apos;s build reliable systems together.
            </h2>
            <p className="text-sm text-[#3F434D]">
              Software Engineering · Backend &amp; Full-Stack Development · Applied AI &amp; ML
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 no-print">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 rounded-lg bg-[#08090C] px-4 py-2.5 font-mono text-xs font-medium text-[#F4F3EE] hover:bg-[#1E212B] transition-colors cursor-pointer"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-[#4ADE80]" aria-hidden="true" />
              ) : (
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span>{copied ? "Copied Email" : profile.links.email}</span>
            </button>

            <a
              href={`mailto:${profile.links.email}`}
              className="inline-flex items-center gap-1.5 rounded-lg border border-black/20 px-4 py-2.5 font-mono text-xs font-medium text-[#08090C] hover:bg-black/6 transition-colors"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Send Email</span>
            </a>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-black/10 pt-5 no-print">
          <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#3F434D]">
            <a
              href={profile.links.github}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#08090C] transition-colors"
            >
              <Github className="h-3.5 w-3.5" aria-hidden="true" />
              <span>GitHub</span>
            </a>
            <a
              href={profile.links.linkedin}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#08090C] transition-colors"
            >
              <Linkedin className="h-3.5 w-3.5" aria-hidden="true" />
              <span>LinkedIn</span>
            </a>
            <button
              type="button"
              onClick={onOpenCV}
              className="inline-flex items-center gap-1.5 hover:text-[#08090C] transition-colors cursor-pointer"
            >
              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Curriculum Vitae</span>
            </button>
          </div>

          <a
            href="#home"
            className="inline-flex items-center gap-1.5 font-mono text-xs font-medium text-[#08090C] hover:text-[#E11D48] transition-colors"
          >
            <span>Back to Top</span>
            <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>
    </footer>
  );
}
