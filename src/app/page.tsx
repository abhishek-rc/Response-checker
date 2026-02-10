'use client';

import { useState } from 'react';

interface ApiResult {
  url: string;
  responseTime: number;
  status: number;
  success: boolean;
  error?: string;
}

interface Stats {
  total: number;
  successful: number;
  failed: number;
  averageResponseTime: number;
  minResponseTime: number;
  maxResponseTime: number;
}

export default function Home() {
  const [urls, setUrls] = useState<string>('');
  const [results, setResults] = useState<ApiResult[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResults([]);
    setStats(null);
    
    const urlList = urls
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.length > 0);
    
    if (urlList.length === 0) {
      setError('Please enter at least one API URL');
      return;
    }
    
    setLoading(true);
    
    try {
      const response = await fetch('/api/check-response-times', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ urls: urlList }),
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        throw new Error(data.error || 'Failed to check APIs');
      }
      
      setResults(data.results);
      setStats(data.stats);
    } catch (err: any) {
      setError(err.message || 'An error occurred while checking APIs');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (result: ApiResult) => {
    if (!result.success) return 'text-red-600 bg-red-50';
    if (result.responseTime < 500) return 'text-green-600 bg-green-50';
    if (result.responseTime < 2000) return 'text-yellow-600 bg-yellow-50';
    return 'text-orange-600 bg-orange-50';
  };

  const getStatusBadge = (result: ApiResult) => {
    if (!result.success) return 'Failed';
    if (result.status >= 200 && result.status < 300) return 'Success';
    if (result.status >= 300 && result.status < 400) return 'Redirect';
    if (result.status >= 400 && result.status < 500) return 'Client Error';
    if (result.status >= 500) return 'Server Error';
    return 'Unknown';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            API Response Time Checker
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Measure response times for multiple APIs simultaneously
          </p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="urls" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                API URLs (one per line)
              </label>
              <textarea
                id="urls"
                value={urls}
                onChange={(e) => setUrls(e.target.value)}
                placeholder="https://api.example.com/v1/users&#10;https://api.example.com/v1/posts&#10;https://api.example.com/v1/comments"
                className="w-full h-32 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent dark:bg-gray-700 dark:text-white resize-none"
                disabled={loading}
              />
              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Enter one API URL per line. Make sure URLs include the protocol (http:// or https://)
              </p>
            </div>
            
            {error && (
              <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4">
                <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
              </div>
            )}
            
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors duration-200 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Checking APIs...
                </span>
              ) : (
                'Check Response Times'
              )}
            </button>
          </form>
        </div>

        {stats && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6 mb-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Statistics
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">Total</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">{stats.total}</p>
              </div>
              <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">Successful</p>
                <p className="text-2xl font-bold text-green-600 dark:text-green-400">{stats.successful}</p>
              </div>
              <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">Failed</p>
                <p className="text-2xl font-bold text-red-600 dark:text-red-400">{stats.failed}</p>
              </div>
              <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">Avg Time</p>
                <p className="text-2xl font-bold text-blue-600 dark:text-blue-400">{stats.averageResponseTime}ms</p>
              </div>
              <div className="bg-purple-50 dark:bg-purple-900/20 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">Min Time</p>
                <p className="text-2xl font-bold text-purple-600 dark:text-purple-400">{stats.minResponseTime}ms</p>
              </div>
              <div className="bg-orange-50 dark:bg-orange-900/20 rounded-lg p-4">
                <p className="text-sm text-gray-600 dark:text-gray-400">Max Time</p>
                <p className="text-2xl font-bold text-orange-600 dark:text-orange-400">{stats.maxResponseTime}ms</p>
              </div>
            </div>
          </div>
        )}

        {results.length > 0 && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl p-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Results
            </h2>
            <div className="space-y-4">
              {results.map((result, index) => (
                <div
                  key={index}
                  className={`border rounded-lg p-4 ${getStatusColor(result)} border-opacity-50`}
                >
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-2">
                    <div className="flex-1">
                      <p className="font-medium text-sm break-all">{result.url}</p>
                      {result.error && (
                        <p className="text-xs mt-1 opacity-80">{result.error}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="text-xs opacity-70">Status</p>
                        <p className="font-semibold">{getStatusBadge(result)}</p>
                        {result.status > 0 && (
                          <p className="text-xs opacity-70">({result.status})</p>
                        )}
                      </div>
                      <div className="text-right">
                        <p className="text-xs opacity-70">Response Time</p>
                        <p className="text-xl font-bold">{result.responseTime}ms</p>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
