'use client';

import { useState } from 'react';
import { GitBranch, BarChart3, Loader2 } from 'lucide-react';
import Image from 'next/image';
import CommitChart from '@/components/CommitChart';

interface CommitData {
  author: string;
  commits: number;
  percentage: number;
}

export default function Home() {
  const [repoUrl, setRepoUrl] = useState('');
  const [loading, setLoading] = useState(false);
  const [commitData, setCommitData] = useState<CommitData[]>([]);
  const [error, setError] = useState('');
  const [repoInfo, setRepoInfo] = useState<{ name: string; platform: string } | null>(null);

  const validateRepoUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname.toLowerCase();
      return (
        (hostname === 'github.com' || hostname === 'www.github.com' ||
         hostname === 'gitlab.com' || hostname === 'www.gitlab.com') &&
        urlObj.pathname.split('/').filter(part => part.length > 0).length >= 2
      );
    } catch {
      return false;
    }
  };

  const analyzeRepository = async () => {
    const trimmedUrl = repoUrl.trim();

    if (!trimmedUrl) {
      setError('Please enter a repository URL');
      return;
    }

    if (!validateRepoUrl(trimmedUrl)) {
      setError('Please enter a valid GitHub or GitLab repository URL (e.g., https://github.com/username/repository)');
      return;
    }

    setLoading(true);
    setError('');
    setCommitData([]);
    setRepoInfo(null);

    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30 second timeout

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ repoUrl: trimmedUrl }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to analyze repository');
      }

      if (!data.commitData || data.commitData.length === 0) {
        throw new Error('No commit data found for this repository');
      }

      setCommitData(data.commitData);
      setRepoInfo(data.repoInfo);
    } catch (err) {
      if (err instanceof Error) {
        if (err.name === 'AbortError') {
          setError('Request timed out. The repository might be too large or the server is busy. Please try again.');
        } else if (err.message.includes('fetch')) {
          setError('Network error. Please check your internet connection and try again.');
        } else {
          setError(err.message);
        }
      } else {
        setError('An unexpected error occurred. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    analyzeRepository();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-blue-600 rounded-xl">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold text-white">Git Commit Analyzer</h1>
          </div>
          <p className="text-gray-300 text-lg max-w-2xl mx-auto">
            Analyze GitHub and GitLab repositories to visualize commit statistics and discover who contributes the most to your projects.
          </p>
        </div>

        {/* Input Form */}
        <div className="max-w-2xl mx-auto mb-12">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <GitBranch className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/username/repository or https://gitlab.com/username/repository"
                className="w-full pl-12 pr-4 py-4 bg-gray-800 border border-gray-700 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading || !repoUrl.trim()}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-semibold py-4 px-6 rounded-xl transition-all duration-200 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing Repository...
                </>
              ) : (
                <>
                  <BarChart3 className="w-5 h-5" />
                  Analyze Repository
                </>
              )}
            </button>
          </form>

          {/* Supported Platforms */}
          <div className="mt-6 flex items-center justify-center gap-6 text-gray-400">
            <div className="flex items-center gap-2">
              <Image
                src="/github-icon.png"
                alt="GitHub"
                width={20}
                height={20}
                className="w-5 h-5"
              />
              <span>GitHub</span>
            </div>
            <div className="flex items-center gap-2">
              <Image
                src="/gitlab-icon.svg"
                alt="GitLab"
                width={20}
                height={20}
                className="w-5 h-5"
              />
              <span>GitLab</span>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-2xl mx-auto mb-8">
            <div className="bg-red-900/50 border border-red-700 rounded-xl p-4">
              <p className="text-red-300">{error}</p>
            </div>
          </div>
        )}

        {/* Results */}
        {commitData.length > 0 && repoInfo && (
          <div className="max-w-6xl mx-auto">
            <div className="bg-gray-800/50 backdrop-blur-sm border border-gray-700 rounded-2xl p-8">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">
                  Analysis Results for {repoInfo.name}
                </h2>
                <div className="flex items-center gap-2 text-gray-300">
                  {repoInfo.platform === 'github' ? (
                    <Image
                      src="/github-icon.png"
                      alt="GitHub"
                      width={20}
                      height={20}
                      className="w-5 h-5"
                    />
                  ) : (
                    <Image
                      src="/gitlab-icon.svg"
                      alt="GitLab"
                      width={20}
                      height={20}
                      className="w-5 h-5"
                    />
                  )}
                  <span className="capitalize">{repoInfo.platform}</span>
                </div>
              </div>

              <CommitChart data={commitData} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
