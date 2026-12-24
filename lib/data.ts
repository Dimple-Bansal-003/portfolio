import siteData from "@/data/site.json";
import profileData from "@/data/profile.json";
import timelineData from "@/data/timeline.json";
import projectsData from "@/data/projects.json";
import credentialsData from "@/data/credentials.json";
import githubSyncData from "@/data/github-sync.json";
import type {
  SiteConfig,
  ProfileData,
  TimelineItem,
  ProjectItem,
  CredentialItem,
  GithubSyncData,
} from "./types";

export const site = siteData as SiteConfig;
export const profile = profileData as ProfileData;
export const timeline = timelineData as TimelineItem[];
export const projects = projectsData as ProjectItem[];
export const credentials = credentialsData as CredentialItem[];
export const githubSync = githubSyncData as GithubSyncData;
