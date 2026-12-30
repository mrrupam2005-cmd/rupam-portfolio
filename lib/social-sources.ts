import { promises as fs } from "node:fs";
import path from "node:path";
import { CuratedSourceBlock, getCuratedLocalSources } from "@/data/social-sources";

export interface GitHubProfileSummary {
  username: string;
  name: string;
  bio: string;
  location: string;
  blog: string;
  publicRepos: number;
  followers: number;
  profileUrl: string;
}

export interface GitHubRepoSource {
  name: string;
  fullName: string;
  description: string;
  language: string;
  topics: string[];
  stars: number;
  forks: number;
  updatedAt: string;
  htmlUrl: string;
  homepage: string;
  readmeExcerpt: string;
}

export interface SocialKnowledgeSnapshot {
  syncedAt: string;
  expiresAt: number;
  githubUsername: string;
  githubSynced: boolean;
  cacheSource: "live" | "memory" | "disk" | "local-fallback";
  githubProfile: GitHubProfileSummary | null;
  repos: GitHubRepoSource[];
  localSources: CuratedSourceBlock[];
}

const CACHE_TTL_MS = 6 * 60 * 60 * 1000; // 6 hours
const DISK_CACHE_PATH = path.join(
  process.cwd(),
  ".next",
  "cache",
  "portfolio-social-snapshot.json"
);

let memorySnapshot: SocialKnowledgeSnapshot | null = null;
let inFlightSync: Promise<SocialKnowledgeSnapshot> | null = null;

function isExcludedText(text: string): boolean {
  return /\blnc\b/i.test(text);
}

function stripExcludedLines(text: string): string {
  return text
    .split(/\r?\n/)
    .filter((line) => !isExcludedText(line))
    .join("\n")
    .trim();
}

function resolveGitHubUsername(): string {
  return process.env.GITHUB_USERNAME?.trim() || "mrrupam2005-cmd";
}

function buildGitHubHeaders(): Record<string, string> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "rupam-portfolio-ai-agent",
  };
  const token = process.env.GITHUB_TOKEN?.trim();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

async function fetchRepoReadme(
  username: string,
  repoName: string,
  headers: Record<string, string>
): Promise<string> {
  try {
    const res = await fetch(
      `https://api.github.com/repos/${encodeURIComponent(username)}/${encodeURIComponent(
        repoName
      )}/readme`,
      {
        headers,
        signal: AbortSignal.timeout(3500),
      }
    );
    if (!res.ok) return "";
    const json = (await res.json()) as { content?: string; encoding?: string };
    if (!json.content) return "";
    const raw =
      json.encoding === "base64"
        ? Buffer.from(json.content.replace(/\n/g, ""), "base64").toString("utf8")
        : json.content;

    // Strip markdown noise slightly and keep a concise 1400-char excerpt
    const cleaned = stripExcludedLines(
      raw
        .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\n{3,}/g, "\n\n")
    );
    return cleaned.slice(0, 1400);
  } catch {
    return "";
  }
}

async function fetchLiveGitHubData(username: string): Promise<{
  profile: GitHubProfileSummary | null;
  repos: GitHubRepoSource[];
  ok: boolean;
}> {
  const headers = buildGitHubHeaders();

  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${encodeURIComponent(username)}`, {
        headers,
        signal: AbortSignal.timeout(4500),
      }),
      fetch(
        `https://api.github.com/users/${encodeURIComponent(
          username
        )}/repos?sort=updated&per_page=30`,
        {
          headers,
          signal: AbortSignal.timeout(5000),
        }
      ),
    ]);

    if (!reposRes.ok) {
      return { profile: null, repos: [], ok: false };
    }

    let profile: GitHubProfileSummary | null = null;
    if (userRes.ok) {
      const u = (await userRes.json()) as {
        login?: string;
        name?: string | null;
        bio?: string | null;
        location?: string | null;
        blog?: string | null;
        public_repos?: number;
        followers?: number;
        html_url?: string;
      };
      const cleanBio = stripExcludedLines(u.bio || "");
      profile = {
        username: u.login || username,
        name: u.name || "Rupam Mandal",
        bio: cleanBio,
        location: u.location || "",
        blog: u.blog || "",
        publicRepos: u.public_repos ?? 0,
        followers: u.followers ?? 0,
        profileUrl: u.html_url || `https://github.com/${username}`,
      };
    }

    const rawRepos = (await reposRes.json()) as Array<{
      name: string;
      full_name: string;
      description: string | null;
      language: string | null;
      topics?: string[];
      stargazers_count?: number;
      forks_count?: number;
      updated_at: string;
      html_url: string;
      homepage: string | null;
      fork?: boolean;
    }>;

    // Exclude forks if noisy only? Keep non-excluded repos and strictly drop any LNC repo
    const filteredRepos = rawRepos.filter(
      (r) =>
        !isExcludedText(
          `${r.name} ${r.full_name} ${r.description || ""} ${(r.topics || []).join(" ")}`
        )
    );

    // Fetch READMEs for the 8 most recently updated repos in parallel
    const readmeTargets = filteredRepos.slice(0, 8);
    const readmes = await Promise.all(
      readmeTargets.map((r) => fetchRepoReadme(username, r.name, headers))
    );

    const readmeMap = new Map<string, string>();
    readmeTargets.forEach((r, idx) => {
      readmeMap.set(r.name, readmes[idx] || "");
    });

    const normalizedRepos: GitHubRepoSource[] = filteredRepos.map((r) => ({
      name: r.name,
      fullName: r.full_name,
      description: stripExcludedLines(r.description || ""),
      language: r.language || "Unknown",
      topics: (r.topics || []).filter((t) => !isExcludedText(t)),
      stars: r.stargazers_count ?? 0,
      forks: r.forks_count ?? 0,
      updatedAt: r.updated_at,
      htmlUrl: r.html_url,
      homepage: r.homepage || "",
      readmeExcerpt: readmeMap.get(r.name) || "",
    }));

    return { profile, repos: normalizedRepos, ok: true };
  } catch {
    return { profile: null, repos: [], ok: false };
  }
}

async function readDiskCache(): Promise<SocialKnowledgeSnapshot | null> {
  try {
    const raw = await fs.readFile(DISK_CACHE_PATH, "utf8");
    const parsed = JSON.parse(raw) as SocialKnowledgeSnapshot;
    if (
      parsed &&
      typeof parsed.expiresAt === "number" &&
      Date.now() < parsed.expiresAt &&
      Array.isArray(parsed.repos)
    ) {
      return { ...parsed, cacheSource: "disk" };
    }
    return null;
  } catch {
    return null;
  }
}

async function writeDiskCache(snapshot: SocialKnowledgeSnapshot): Promise<void> {
  try {
    await fs.mkdir(path.dirname(DISK_CACHE_PATH), { recursive: true });
    await fs.writeFile(DISK_CACHE_PATH, JSON.stringify(snapshot), "utf8");
  } catch {
    // Ignore read-only filesystem errors in serverless environments
  }
}

async function buildFreshSnapshot(): Promise<SocialKnowledgeSnapshot> {
  const githubUsername = resolveGitHubUsername();
  const localSources = getCuratedLocalSources();
  const live = await fetchLiveGitHubData(githubUsername);
  const now = Date.now();

  if (!live.ok && memorySnapshot) {
    // Serve slightly stale memory snapshot if GitHub is temporarily unreachable
    return {
      ...memorySnapshot,
      localSources,
      cacheSource: "memory",
    };
  }

  const snapshot: SocialKnowledgeSnapshot = {
    syncedAt: new Date(now).toISOString(),
    expiresAt: now + CACHE_TTL_MS,
    githubUsername,
    githubSynced: live.ok,
    cacheSource: live.ok ? "live" : "local-fallback",
    githubProfile: live.profile,
    repos: live.repos,
    localSources,
  };

  memorySnapshot = snapshot;
  if (live.ok) {
    await writeDiskCache(snapshot);
  }
  return snapshot;
}

export async function getSocialSnapshot(options?: {
  forceRefresh?: boolean;
}): Promise<SocialKnowledgeSnapshot> {
  const forceRefresh = Boolean(options?.forceRefresh);
  const now = Date.now();

  if (!forceRefresh && memorySnapshot && now < memorySnapshot.expiresAt) {
    return { ...memorySnapshot, cacheSource: "memory" };
  }

  if (!forceRefresh) {
    const disk = await readDiskCache();
    if (disk) {
      memorySnapshot = disk;
      return disk;
    }
  }

  if (!inFlightSync) {
    inFlightSync = buildFreshSnapshot().finally(() => {
      inFlightSync = null;
    });
  }

  return inFlightSync;
}

export async function refreshSocialSnapshot(): Promise<SocialKnowledgeSnapshot> {
  return getSocialSnapshot({ forceRefresh: true });
}
