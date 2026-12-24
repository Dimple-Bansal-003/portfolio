export interface SiteConfig {
  meta: {
    title: string;
    description: string;
    url: string;
  };
  topBar: {
    skipToResumeLabel: string;
    resumeUrl: string;
    brandLabel: string;
    locationLabel: string;
  };
  hero: {
    eyebrow: string;
    headline: string;
    headlineAccent: string;
    roles: string[];
    primaryButton: string;
    secondaryButton: string;
    studioImage: string;
    portraitImage: string;
  };
  githubAutoSync: {
    username: string;
    enabled: boolean;
    sectionTitle: string;
    emptyState: string;
  };
  footer: {
    note: string;
    phase2Badge: string;
  };
}

export interface EducationEntry {
  degree: string;
  institution: string;
  location: string;
  period: string;
  score?: string;
}

export interface AboutPillar {
  id: string;
  title: string;
  accent: "amber" | "teal";
  summary: string;
  stack: string[];
}

export interface SkillTier {
  tier: string;
  tag: "core" | "ai" | "base" | "frontier" | "env";
  description: string;
  items: string[];
}

export interface ProfileData {
  name: string;
  positioning: string[];
  intro: string;
  aboutPillars: AboutPillar[];
  education: {
    current: EducationEntry;
    previous: EducationEntry;
    school12: EducationEntry;
    school10: EducationEntry;
  };
  direction: string;
  skills: SkillTier[];
  links: {
    github: string;
    linkedin: string;
    email: string;
  };
}

export interface TimelineItem {
  id: string;
  chapter: string;
  period: string;
  title: string;
  subtitle: string;
  description: string;
  tags: string[];
}

export interface ArchitectureStep {
  step: string;
  node: string;
  detail: string;
}

export interface ProjectItem {
  id: string;
  name: string;
  subtitle: string;
  category: string;
  visualType: "plannr" | "agents" | "parser" | "diet" | "expense";
  repoUrl: string;
  liveUrl: string;
  status: "live" | "code only";
  problemStatement: string;
  solution: string;
  contribution: string;
  keyFeatures: string[];
  tags: string[];
  architectureSteps: ArchitectureStep[];
}

export interface CredentialItem {
  id: string;
  kind: string;
  title: string;
  issuer: string;
  period: string;
  location: string;
  highlights: string[];
  link: string;
}

export interface SyncedRepo {
  name: string;
  htmlUrl: string;
  homepage: string | null;
  description: string | null;
  language: string | null;
  topics: string[];
  updatedAt: string;
}

export interface GithubSyncData {
  username: string;
  lastSyncedAt: string | null;
  repos: SyncedRepo[];
}
