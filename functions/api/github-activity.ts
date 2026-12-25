/**
 * Cloudflare Pages Function: GET /api/github-activity
 *
 * Fetches public GitHub activity for `gedeyodyananta` using a server-side
 * `GITHUB_TOKEN` secret. Never exposes credentials or private repository data.
 */

const GITHUB_USERNAME = "gedeyodyananta";
const CACHE_TTL_SECONDS = 1800; // 30 minutes fresh
const STALE_TTL_SECONDS = 1800; // +30 minutes stale-while-revalidate (60 min total)

export interface Env {
  GITHUB_TOKEN?: string;
}

interface ContributionDay {
  date: string;
  count: number;
  level: 0 | 1 | 2 | 3 | 4;
}

interface RecentCommit {
  repo: string;
  repoUrl: string;
  message: string;
  url: string;
  date: string;
}

interface RecentRepo {
  name: string;
  url: string;
  description: string | null;
  language: string | null;
  updatedAt: string;
}

export interface GithubActivityPayload {
  username: string;
  profileUrl: string;
  totalContributions: number;
  weeks: ContributionDay[][];
  recentCommits: RecentCommit[];
  recentRepos: RecentRepo[];
  syncedAt: string;
  stale: boolean;
}

interface PagesContext {
  request: Request;
  env: Env;
  waitUntil?: (promise: Promise<unknown>) => void;
}

let lastGoodPayload: GithubActivityPayload | null = null;
let lastGoodAt = 0;

function jsonResponse(body: unknown, status: number, extraHeaders: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "X-Content-Type-Options": "nosniff",
      ...extraHeaders,
    },
  });
}

function toLevel(count: number, max: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || max <= 0) return 0;
  const ratio = count / max;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

function githubHeaders(token: string): Record<string, string> {
  return {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "User-Agent": "nanta-studio-portfolio",
    "X-GitHub-Api-Version": "2022-11-28",
  };
}

class RateLimitError extends Error {
  constructor() {
    super("GitHub API rate limit reached");
    this.name = "RateLimitError";
  }
}

async function fetchJson(url: string, init: RequestInit): Promise<unknown> {
  const res = await fetch(url, init);
  if (
    res.status === 429 ||
    (res.status === 403 && res.headers.get("x-ratelimit-remaining") === "0")
  ) {
    throw new RateLimitError();
  }
  if (!res.ok) {
    throw new Error(`GitHub API HTTP ${res.status}`);
  }
  return res.json();
}

async function fetchContributionCalendar(token: string): Promise<{
  totalContributions: number;
  weeks: ContributionDay[][];
}> {
  const query = `
    query ($login: String!) {
      user(login: $login) {
        contributionsCollection {
          contributionCalendar {
            totalContributions
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
      }
    }
  `;

  const data = (await fetchJson("https://api.github.com/graphql", {
    method: "POST",
    headers: {
      ...githubHeaders(token),
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ query, variables: { login: GITHUB_USERNAME } }),
  })) as {
    data?: {
      user?: {
        contributionsCollection?: {
          contributionCalendar?: {
            totalContributions?: number;
            weeks?: Array<{
              contributionDays?: Array<{ date?: string; contributionCount?: number }>;
            }>;
          };
        };
      };
    };
    errors?: Array<{ message?: string }>;
  };

  if (data.errors?.length) {
    throw new Error("GitHub GraphQL error");
  }

  const calendar = data.data?.user?.contributionsCollection?.contributionCalendar;
  const rawWeeks = calendar?.weeks ?? [];
  let maxCount = 0;
  for (const week of rawWeeks) {
    for (const day of week.contributionDays ?? []) {
      const count = Number(day.contributionCount ?? 0);
      if (count > maxCount) maxCount = count;
    }
  }

  const weeks: ContributionDay[][] = rawWeeks.map((week) =>
    (week.contributionDays ?? []).map((day) => {
      const count = Math.max(0, Number(day.contributionCount ?? 0));
      return {
        date: String(day.date ?? ""),
        count,
        level: toLevel(count, maxCount),
      };
    })
  );

  return {
    totalContributions: Math.max(0, Number(calendar?.totalContributions ?? 0)),
    weeks,
  };
}

async function fetchRecentRepos(token: string): Promise<RecentRepo[]> {
  const raw = (await fetchJson(
    `https://api.github.com/users/${GITHUB_USERNAME}/repos?type=owner&sort=updated&per_page=10`,
    { headers: githubHeaders(token) }
  )) as Array<{
    name?: string;
    html_url?: string;
    description?: string | null;
    language?: string | null;
    updated_at?: string;
    pushed_at?: string;
    private?: boolean;
    fork?: boolean;
    visibility?: string;
  }>;

  if (!Array.isArray(raw)) return [];

  const publicRepos = raw.filter(
    (repo) =>
      repo.private !== true &&
      (repo.visibility === undefined || repo.visibility === "public") &&
      typeof repo.name === "string" &&
      typeof repo.html_url === "string"
  );

  const nonForks = publicRepos.filter((repo) => repo.fork !== true);
  const chosen = (nonForks.length >= 3 ? nonForks : publicRepos).slice(0, 3);

  return chosen.map((repo) => ({
    name: repo.name!,
    url: repo.html_url!,
    description: repo.description ? String(repo.description).slice(0, 140) : null,
    language: repo.language ?? null,
    updatedAt: String(repo.pushed_at ?? repo.updated_at ?? ""),
  }));
}

async function fetchRecentCommits(token: string): Promise<RecentCommit[]> {
  const raw = (await fetchJson(
    `https://api.github.com/users/${GITHUB_USERNAME}/events/public?per_page=30`,
    { headers: githubHeaders(token) }
  )) as Array<{
    type?: string;
    public?: boolean;
    created_at?: string;
    repo?: { name?: string };
    payload?: {
      commits?: Array<{ sha?: string; message?: string; distinct?: boolean }>;
      head?: string;
    };
  }>;

  if (!Array.isArray(raw)) return [];

  const commits: RecentCommit[] = [];
  for (const ev of raw) {
    if (commits.length >= 3) break;
    if (ev.type !== "PushEvent" || ev.public === false || !ev.repo?.name) continue;

    const repoName = ev.repo.name;
    const repoUrl = `https://github.com/${repoName}`;
    const eventCommits = Array.isArray(ev.payload?.commits)
      ? [...ev.payload!.commits].reverse()
      : [];
    const pick = eventCommits.find((c) => c.distinct !== false) ?? eventCommits[0];

    if (pick?.sha) {
      const headline = String(pick.message ?? "Updated repository")
        .split("\n")[0]
        .trim()
        .slice(0, 96);
      commits.push({
        repo: repoName.includes("/") ? repoName.split("/")[1] : repoName,
        repoUrl,
        message: headline || "Updated repository",
        url: `${repoUrl}/commit/${pick.sha}`,
        date: String(ev.created_at ?? ""),
      });
    } else if (ev.payload?.head) {
      commits.push({
        repo: repoName.includes("/") ? repoName.split("/")[1] : repoName,
        repoUrl,
        message: "Pushed commits",
        url: `${repoUrl}/commit/${ev.payload.head}`,
        date: String(ev.created_at ?? ""),
      });
    }
  }

  return commits;
}

export async function onRequestGet(context: PagesContext): Promise<Response> {
  if (context.request.method !== "GET") {
    return jsonResponse({ error: "method_not_allowed" }, 405, { Allow: "GET" });
  }

  const token = context.env?.GITHUB_TOKEN?.trim();
  if (!token) {
    return jsonResponse(
      { error: "unconfigured", message: "GITHUB_TOKEN secret is not configured." },
      503,
      { "Cache-Control": "no-store" }
    );
  }

  const now = Date.now();
  const isMemoryFresh = lastGoodPayload && now - lastGoodAt < CACHE_TTL_SECONDS * 1000;
  if (isMemoryFresh && lastGoodPayload) {
    return jsonResponse(lastGoodPayload, 200, {
      "Cache-Control": `public, max-age=${CACHE_TTL_SECONDS}, stale-while-revalidate=${STALE_TTL_SECONDS}`,
      "X-GitHub-Activity-Cache": "HIT",
    });
  }

  try {
    const [calendar, recentRepos, recentCommits] = await Promise.all([
      fetchContributionCalendar(token),
      fetchRecentRepos(token),
      fetchRecentCommits(token),
    ]);

    const payload: GithubActivityPayload = {
      username: GITHUB_USERNAME,
      profileUrl: `https://github.com/${GITHUB_USERNAME}`,
      totalContributions: calendar.totalContributions,
      weeks: calendar.weeks,
      recentCommits,
      recentRepos,
      syncedAt: new Date().toISOString(),
      stale: false,
    };

    lastGoodPayload = payload;
    lastGoodAt = now;

    return jsonResponse(payload, 200, {
      "Cache-Control": `public, max-age=${CACHE_TTL_SECONDS}, stale-while-revalidate=${STALE_TTL_SECONDS}`,
      "X-GitHub-Activity-Cache": "MISS",
    });
  } catch (err) {
    if (lastGoodPayload) {
      return jsonResponse({ ...lastGoodPayload, stale: true }, 200, {
        "Cache-Control": `public, max-age=300, stale-while-revalidate=${STALE_TTL_SECONDS}`,
        "X-GitHub-Activity-Cache": "STALE",
      });
    }

    if (err instanceof RateLimitError) {
      return jsonResponse(
        { error: "rate_limited", message: "GitHub API rate limit reached." },
        429,
        { "Cache-Control": "no-store", "Retry-After": "300" }
      );
    }

    return jsonResponse(
      { error: "unavailable", message: "GitHub activity is temporarily unavailable." },
      502,
      { "Cache-Control": "no-store" }
    );
  }
}

export async function onRequest(): Promise<Response> {
  return jsonResponse({ error: "method_not_allowed" }, 405, { Allow: "GET" });
}
