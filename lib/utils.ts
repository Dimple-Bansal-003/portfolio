import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { ProjectItem } from "./types";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function projectMatchesSkill(
  project: ProjectItem,
  skill: string
): boolean {
  const needle = skill
    .toLowerCase()
    .replace(/\s*\(.*?\)/g, "")
    .replace(".js", "")
    .trim();

  if (!needle) return false;

  const haystack = [
    project.name,
    project.subtitle,
    project.problemStatement,
    project.solution,
    project.contribution,
    ...project.keyFeatures,
    ...project.tags,
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(needle);
}
