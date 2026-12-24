"use client";

import { useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Command,
  Compass,
  Copy,
  FileText,
  Github,
  Layers,
  Linkedin,
  Search,
  X,
} from "lucide-react";
import type { ProfileData, ProjectItem, SiteConfig } from "@/lib/types";

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  profile: ProfileData;
  projects: ProjectItem[];
  site: SiteConfig;
}

interface PaletteAction {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: "nav" | "project" | "link" | "copy" | "resume";
  run: () => void;
}

export function CommandPalette({
  open,
  onOpenChange,
  profile,
  projects,
  site,
}: CommandPaletteProps) {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onOpenChange(!open);
      } else if (e.key === "Escape" && open) {
        onOpenChange(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onOpenChange]);

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  const hasResumePdf =
    Boolean(site.topBar.resumeUrl) &&
    !site.topBar.resumeUrl.toLowerCase().includes("todo");

  const actions = useMemo<PaletteAction[]>(() => {
    const jump = (hash: string) => {
      onOpenChange(false);
      document.querySelector(hash)?.scrollIntoView({ behavior: "smooth" });
    };

    return [
      {
        id: "nav-home",
        group: "Stations",
        label: "01 · Home & Studio Horizon",
        hint: "#home",
        icon: "nav",
        run: () => jump("#home"),
      },
      {
        id: "nav-about",
        group: "Stations",
        label: "02 · About & Engineering Craft",
        hint: "#about",
        icon: "nav",
        run: () => jump("#about"),
      },
      {
        id: "nav-projects",
        group: "Stations",
        label: "03 · 3D Project Exhibition",
        hint: "#projects",
        icon: "nav",
        run: () => jump("#projects"),
      },
      {
        id: "nav-skills",
        group: "Stations",
        label: "04 · Interactive Skills Constellation",
        hint: "#skills",
        icon: "nav",
        run: () => jump("#skills"),
      },
      {
        id: "nav-education",
        group: "Stations",
        label: "05 · Education & Credentials",
        hint: "#education",
        icon: "nav",
        run: () => jump("#education"),
      },
      {
        id: "nav-resume",
        group: "Stations",
        label: "Resume & Printable CV",
        hint: "#resume",
        icon: "resume",
        run: () => {
          if (hasResumePdf) {
            window.open(site.topBar.resumeUrl, "_blank", "noopener,noreferrer");
            onOpenChange(false);
          } else {
            jump("#resume");
          }
        },
      },
      {
        id: "nav-contact",
        group: "Stations",
        label: "06 · Contact & Live GitHub Feed",
        hint: "#contact",
        icon: "nav",
        run: () => jump("#contact"),
      },
      {
        id: "copy-email",
        group: "Actions",
        label: copied ? "Email copied!" : `Copy email (${profile.links.email})`,
        hint: "clipboard",
        icon: "copy",
        run: async () => {
          try {
            await navigator.clipboard.writeText(profile.links.email);
            setCopied(true);
            window.setTimeout(() => setCopied(false), 1800);
          } catch {
            onOpenChange(false);
          }
        },
      },
      {
        id: "open-github",
        group: "External",
        label: "Open GitHub profile",
        hint: "Dimple-Bansal-003",
        icon: "link",
        run: () => {
          window.open(profile.links.github, "_blank", "noopener,noreferrer");
          onOpenChange(false);
        },
      },
      {
        id: "open-linkedin",
        group: "External",
        label: "Open LinkedIn profile",
        hint: "dimple-369-bansal",
        icon: "link",
        run: () => {
          window.open(profile.links.linkedin, "_blank", "noopener,noreferrer");
          onOpenChange(false);
        },
      },
      ...projects.map((p) => ({
        id: `proj-${p.id}`,
        group: "Projects",
        label: p.name,
        hint: p.status === "live" ? "live" : "github",
        icon: "project" as const,
        run: () => {
          const url = p.status === "live" && p.liveUrl ? p.liveUrl : p.repoUrl;
          window.open(url, "_blank", "noopener,noreferrer");
          onOpenChange(false);
        },
      })),
    ];
  }, [copied, hasResumePdf, onOpenChange, profile.links, projects, site.topBar.resumeUrl]);

  const filtered = actions.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.group.toLowerCase().includes(q) ||
      (item.hint && item.hint.toLowerCase().includes(q))
    );
  });

  const renderIcon = (kind: PaletteAction["icon"]) => {
    switch (kind) {
      case "project":
        return <Layers className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />;
      case "copy":
        return <Copy className="h-3.5 w-3.5 text-[#DC2626]" aria-hidden="true" />;
      case "resume":
        return <FileText className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />;
      case "link":
        return query.toLowerCase().includes("linkedin") ? (
          <Linkedin className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
        ) : (
          <Github className="h-3.5 w-3.5 text-[#94A3B8]" aria-hidden="true" />
        );
      default:
        return <Compass className="h-3.5 w-3.5 text-[#F5B700]" aria-hidden="true" />;
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Quick navigation palette"
          className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-20 sm:pt-28"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => onOpenChange(false)}
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.98, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98, y: -8 }}
            transition={{ duration: 0.16 }}
            className="relative z-10 w-full max-w-lg overflow-hidden rounded-2xl border border-[#F5B700]/30 bg-[#091224] shadow-2xl"
          >
            <div className="flex items-center gap-2.5 border-b border-white/10 px-3.5 py-3">
              <Search className="h-4 w-4 text-[#F5B700] shrink-0" aria-hidden="true" />
              <input
                type="text"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Fly to a station, project, or action..."
                className="w-full bg-transparent font-mono text-xs sm:text-sm text-[#F8FAFC] placeholder:text-[#64748B] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close palette"
                className="rounded p-1 text-[#94A3B8] hover:bg-white/10 hover:text-[#F8FAFC] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2 space-y-1">
              {filtered.length === 0 ? (
                <p className="px-3 py-6 text-center font-mono text-xs text-[#64748B]">
                  No matching destinations.
                </p>
              ) : (
                filtered.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={item.run}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs sm:text-sm text-[#E2E8F0] hover:bg-[#F5B700]/14 hover:text-[#F8FAFC] transition-colors cursor-pointer"
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      {renderIcon(item.icon)}
                      <span className="truncate">{item.label}</span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0 font-mono text-[11px] text-[#94A3B8]">
                      {item.hint && <span>{item.hint}</span>}
                      <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </span>
                  </button>
                ))
              )}
            </div>

            <div className="flex items-center justify-between border-t border-white/8 bg-black/30 px-3.5 py-2 font-mono text-[11px] text-[#64748B]">
              <span className="inline-flex items-center gap-1">
                <Command className="h-3 w-3" aria-hidden="true" />
                <span>K to toggle</span>
              </span>
              <span>ESC to close</span>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
