import { NextRequest, NextResponse } from 'next/server';
import axios from 'axios';

interface CommitData {
  author: string;
  commits: number;
  percentage: number;
}

interface RepoInfo {
  name: string;
  platform: string;
}

// Helper function to parse repository URL
function parseRepoUrl(url: string): { owner: string; repo: string; platform: string } | null {
  try {
    const urlObj = new URL(url);
    const hostname = urlObj.hostname.toLowerCase();
    const pathParts = urlObj.pathname.split('/').filter(part => part.length > 0);

    if (pathParts.length < 2) {
      return null;
    }

    const owner = pathParts[0];
    const repo = pathParts[1].replace(/\.git$/, ''); // Remove .git suffix if present

    if (hostname === 'github.com' || hostname === 'www.github.com') {
      return { owner, repo, platform: 'github' };
    } else if (hostname === 'gitlab.com' || hostname === 'www.gitlab.com') {
      return { owner, repo, platform: 'gitlab' };
    }

    return null;
  } catch {
    return null;
  }
}

interface GitHubCommit {
  commit: {
    author: {
      name: string;
    };
  };
  author?: {
    login: string;
  };
}

// Fetch commits from GitHub API
async function fetchGitHubCommits(owner: string, repo: string): Promise<GitHubCommit[]> {
  const commits: GitHubCommit[] = [];
  let page = 1;
  const perPage = 100;
  const maxPages = 10; // Limit to prevent excessive API calls

  try {
    while (page <= maxPages) {
      const response = await axios.get(
        `https://api.github.com/repos/${owner}/${repo}/commits`,
        {
          params: {
            page,
            per_page: perPage,
          },
          headers: {
            'Accept': 'application/vnd.github.v3+json',
            'User-Agent': 'Git-Commit-Analyzer',
          },
          timeout: 10000,
        }
      );

      if (response.data.length === 0) {
        break;
      }

      commits.push(...response.data);

      // If we got less than perPage results, we've reached the end
      if (response.data.length < perPage) {
        break;
      }

      page++;
    }
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response: { status: number } };
      if (axiosError.response?.status === 404) {
        throw new Error('Repository not found or is private');
      } else if (axiosError.response?.status === 403) {
        throw new Error('API rate limit exceeded. Please try again later.');
      }
    }
    throw new Error('Failed to fetch repository data from GitHub');
  }

  return commits;
}

interface GitLabCommit {
  author_name: string;
}

// Fetch commits from GitLab API
async function fetchGitLabCommits(owner: string, repo: string): Promise<GitLabCommit[]> {
  const commits: GitLabCommit[] = [];
  let page = 1;
  const perPage = 100;
  const maxPages = 10; // Limit to prevent excessive API calls

  try {
    const projectPath = encodeURIComponent(`${owner}/${repo}`);
    
    while (page <= maxPages) {
      const response = await axios.get(
        `https://gitlab.com/api/v4/projects/${projectPath}/repository/commits`,
        {
          params: {
            page,
            per_page: perPage,
          },
          headers: {
            'User-Agent': 'Git-Commit-Analyzer',
          },
          timeout: 10000,
        }
      );

      if (response.data.length === 0) {
        break;
      }

      commits.push(...response.data);
      
      // If we got less than perPage results, we've reached the end
      if (response.data.length < perPage) {
        break;
      }
      
      page++;
    }
  } catch (error: unknown) {
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as { response: { status: number } };
      if (axiosError.response?.status === 404) {
        throw new Error('Repository not found or is private');
      } else if (axiosError.response?.status === 403) {
        throw new Error('API rate limit exceeded. Please try again later.');
      }
    }
    throw new Error('Failed to fetch repository data from GitLab');
  }

  return commits;
}

// Process commits and calculate statistics
function processCommits(commits: (GitHubCommit | GitLabCommit)[], platform: string): CommitData[] {
  const authorStats: { [key: string]: number } = {};

  commits.forEach(commit => {
    let authorName: string;

    if (platform === 'github') {
      const githubCommit = commit as GitHubCommit;
      authorName = githubCommit.commit?.author?.name || githubCommit.author?.login || 'Unknown';
    } else { // gitlab
      const gitlabCommit = commit as GitLabCommit;
      authorName = gitlabCommit.author_name || 'Unknown';
    }

    authorStats[authorName] = (authorStats[authorName] || 0) + 1;
  });

  const totalCommits = commits.length;
  
  // Convert to array and sort by commit count
  const commitData: CommitData[] = Object.entries(authorStats)
    .map(([author, commits]) => ({
      author,
      commits,
      percentage: (commits / totalCommits) * 100,
    }))
    .sort((a, b) => b.commits - a.commits);

  return commitData;
}

export async function POST(request: NextRequest) {
  try {
    const { repoUrl } = await request.json();

    if (!repoUrl || typeof repoUrl !== 'string') {
      return NextResponse.json(
        { error: 'Repository URL is required' },
        { status: 400 }
      );
    }

    const parsedRepo = parseRepoUrl(repoUrl);
    if (!parsedRepo) {
      return NextResponse.json(
        { error: 'Invalid repository URL. Please provide a valid GitHub or GitLab repository URL.' },
        { status: 400 }
      );
    }

    const { owner, repo, platform } = parsedRepo;

    // Fetch commits based on platform
    let commits: (GitHubCommit | GitLabCommit)[];
    if (platform === 'github') {
      commits = await fetchGitHubCommits(owner, repo);
    } else {
      commits = await fetchGitLabCommits(owner, repo);
    }

    if (commits.length === 0) {
      return NextResponse.json(
        { error: 'No commits found in this repository' },
        { status: 404 }
      );
    }

    // Process commits and calculate statistics
    const commitData = processCommits(commits, platform);

    const repoInfo: RepoInfo = {
      name: `${owner}/${repo}`,
      platform,
    };

    return NextResponse.json({
      commitData,
      repoInfo,
      totalCommits: commits.length,
    });

  } catch (error: unknown) {
    console.error('Error analyzing repository:', error);

    const errorMessage = error instanceof Error ? error.message : 'An error occurred while analyzing the repository';

    return NextResponse.json(
      { error: errorMessage },
      { status: 500 }
    );
  }
}
