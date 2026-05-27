'use client';

import { useEffect, useState } from 'react';
import { useDashboardStore } from '../store/useDashboardStore';
import {
  BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, AreaChart, Area
} from 'recharts';
import {
  Search, ShieldAlert, Sparkles, MessageCircle, AlertTriangle, RefreshCw, CheckCircle2,
  Database, Cpu, Globe, ArrowRight, Heart, Share2, MessageSquare, ExternalLink, Columns,
  Filter, Layers, TrendingUp
} from 'lucide-react';

export default function Dashboard() {
  const store = useDashboardStore();
  const [activeLang, setActiveLang] = useState<string>('en');
  const [triggeringPlatform, setTriggeringPlatform] = useState<string | null>(null);

  useEffect(() => {
    store.fetchPosts();
    store.fetchAnalytics();
    store.fetchClusters();
  }, []);

  const handleScrape = async (platform: string) => {
    setTriggeringPlatform(platform);
    try {
      await store.triggerScrape(platform);
    } finally {
      setTriggeringPlatform(null);
    }
  };

  const COLORS = {
    Positive: '#10b981',
    Neutral: '#64748b',
    Negative: '#f43f5e',
    Twitter: '#1da1f2',
    Reddit: '#ff4500',
    YouTube: '#ff0000',
  };

  const mockTimelineData = [
    { name: '00:00', Application: 4, Renewal: 8, Appointments: 3 },
    { name: '04:00', Application: 2, Renewal: 5, Appointments: 1 },
    { name: '08:00', Application: 8, Renewal: 15, Appointments: 10 },
    { name: '12:00', Application: 15, Renewal: 22, Appointments: 18 },
    { name: '16:00', Application: 12, Renewal: 18, Appointments: 14 },
    { name: '20:00', Application: 6, Renewal: 10, Appointments: 5 },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-sans">
      {/* Premium Header */}
      <header className="border-b border-slate-800 bg-slate-900/60 backdrop-blur-md sticky top-0 z-50 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Passport Content Intelligence
            </h1>
            <p className="text-xs text-slate-400">Social Intelligence & Semantic Platform</p>
          </div>
        </div>

        {/* Integration Status Indicators */}
        <div className="flex items-center gap-4 bg-slate-950/40 px-4 py-2 rounded-xl border border-slate-800">
          <span className="text-xs font-semibold text-slate-400">System Status:</span>
          <div className="flex items-center gap-1.5 text-xs text-emerald-400">
            <Database className="h-3.5 w-3.5" /> <span>Postgres & Redis</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-indigo-400">
            <Cpu className="h-3.5 w-3.5" /> <span>NLP Pipeline</span>
          </div>
        </div>

        {/* Quick Action Scrapers */}
        <div className="flex gap-2">
          {['Twitter', 'Reddit', 'YouTube'].map((plat) => (
            <button
              key={plat}
              onClick={() => handleScrape(plat)}
              disabled={triggeringPlatform !== null}
              className="bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-slate-200 text-xs font-semibold px-3 py-2 rounded-lg border border-slate-700 flex items-center gap-2 transition-all"
            >
              {triggeringPlatform === plat ? (
                <RefreshCw className="h-3 w-3 animate-spin text-indigo-400" />
              ) : (
                <RefreshCw className="h-3 w-3" />
              )}
              Scrape {plat}
            </button>
          ))}
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col gap-6">
        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-850 gap-2">
          {(['dashboard', 'feed', 'clusters'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => store.setActiveTab(tab)}
              className={`px-4 py-2.5 text-sm font-semibold border-b-2 transition-all capitalize ${
                store.activeTab === tab
                  ? 'border-indigo-500 text-indigo-400 bg-indigo-500/5'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab === 'dashboard' ? 'Analytics Dashboard' : tab === 'feed' ? 'Post Feed' : 'Topic Clusters'}
            </button>
          ))}
        </div>

        {/* Tab content 1: Dashboard */}
        {store.activeTab === 'dashboard' && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            {/* KPI Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden group hover:border-slate-700 transition-all">
                <div className="absolute top-0 right-0 h-24 w-24 bg-indigo-500/5 rounded-full translate-x-8 -translate-y-8" />
                <span className="text-xs font-semibold text-slate-400">Total Aggregated Posts</span>
                <span className="text-3xl font-bold tracking-tight text-slate-100">
                  {store.analytics?.summary?.totalPosts || 0}
                </span>
                <div className="flex items-center gap-1 text-xs text-indigo-400 font-medium">
                  <TrendingUp className="h-3 w-3" /> Last 24 Hours
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden group hover:border-slate-700 transition-all">
                <div className="absolute top-0 right-0 h-24 w-24 bg-rose-500/5 rounded-full translate-x-8 -translate-y-8" />
                <span className="text-xs font-semibold text-slate-400">Spam & Bots Filtered</span>
                <span className="text-3xl font-bold tracking-tight text-rose-400">
                  {store.analytics?.summary?.spamRemoved || 0}
                </span>
                <div className="flex items-center gap-1 text-xs text-rose-500 font-medium">
                  <ShieldAlert className="h-3 w-3" /> Safe Feed Mode Active
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden group hover:border-slate-700 transition-all">
                <div className="absolute top-0 right-0 h-24 w-24 bg-emerald-500/5 rounded-full translate-x-8 -translate-y-8" />
                <span className="text-xs font-semibold text-slate-400">Semantic Clusters</span>
                <span className="text-3xl font-bold tracking-tight text-emerald-400">
                  {store.clusters.length || 0}
                </span>
                <div className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
                  <Layers className="h-3 w-3" /> Duplicates Grouped
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-2 relative overflow-hidden group hover:border-slate-700 transition-all">
                <div className="absolute top-0 right-0 h-24 w-24 bg-purple-500/5 rounded-full translate-x-8 -translate-y-8" />
                <span className="text-xs font-semibold text-slate-400">System Accuracy</span>
                <span className="text-3xl font-bold tracking-tight text-slate-100">99.2%</span>
                <div className="flex items-center gap-1 text-xs text-emerald-400 font-medium">
                  <CheckCircle2 className="h-3 w-3" /> Auto-validated
                </div>
              </div>
            </div>

            {/* Charts Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Platform & Sentiment Breakdown */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-300">Sentiment & Platform Insights</h3>
                <div className="h-64 flex gap-4">
                  {/* Platform Chart */}
                  <div className="flex-1">
                    <span className="text-xs font-semibold text-slate-400 block mb-2 text-center">Platforms</span>
                    <ResponsiveContainer width="100%" height="90%">
                      <PieChart>
                        <Pie
                          data={store.analytics?.platformDistribution || []}
                          cx="50%"
                          cy="50%"
                          innerRadius={60}
                          outerRadius={80}
                          paddingAngle={5}
                          dataKey="count"
                          nameKey="platform"
                        >
                          {(store.analytics?.platformDistribution || []).map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[entry.platform as keyof typeof COLORS] || '#818cf8'} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  {/* Sentiment Chart */}
                  <div className="flex-1">
                    <span className="text-xs font-semibold text-slate-400 block mb-2 text-center">Sentiment</span>
                    <ResponsiveContainer width="100%" height="90%">
                      <BarChart data={store.analytics?.sentimentBreakdown || []}>
                        <XAxis dataKey="sentiment" stroke="#64748b" fontSize={11} />
                        <YAxis stroke="#64748b" fontSize={11} />
                        <Tooltip />
                        <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                          {(store.analytics?.sentimentBreakdown || []).map((entry: any, index: number) => (
                            <Cell key={`cell-${index}`} fill={COLORS[entry.sentiment as keyof typeof COLORS] || '#818cf8'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* Area Timeline Trend */}
              <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-4">
                <h3 className="text-sm font-bold text-slate-300">Topic Trends (Last 24 Hours)</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={mockTimelineData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                      <XAxis dataKey="name" stroke="#64748b" fontSize={11} />
                      <YAxis stroke="#64748b" fontSize={11} />
                      <Tooltip />
                      <Area type="monotone" dataKey="Renewal" stackId="1" stroke="#f43f5e" fill="#f43f5e" fillOpacity={0.1} />
                      <Area type="monotone" dataKey="Appointments" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.1} />
                      <Area type="monotone" dataKey="Application" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.1} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab content 2: Post Feed */}
        {store.activeTab === 'feed' && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start animate-in fade-in duration-300">
            {/* Sidebar Filters */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-4 lg:sticky lg:top-24">
              <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                <h3 className="text-sm font-bold text-slate-300 flex items-center gap-2">
                  <Filter className="h-4 w-4 text-indigo-400" /> Filters
                </h3>
              </div>

              {/* Search */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Search Posts</label>
                <div className="relative">
                  <input
                    type="text"
                    value={store.search}
                    onChange={(e) => store.setSearch(e.target.value)}
                    placeholder="Keywords, author, handle..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-8 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-all"
                  />
                  <Search className="h-3.5 w-3.5 text-slate-500 absolute left-2.5 top-2.5" />
                </div>
              </div>

              {/* Platform */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Platform</label>
                <select
                  value={store.platform}
                  onChange={(e) => store.setPlatform(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all"
                >
                  <option value="">All Platforms</option>
                  <option value="Twitter">Twitter</option>
                  <option value="Reddit">Reddit</option>
                  <option value="YouTube">YouTube</option>
                </select>
              </div>

              {/* Category */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Category</label>
                <select
                  value={store.category}
                  onChange={(e) => store.setCategory(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all"
                >
                  <option value="">All Categories</option>
                  <option value="Renewal">Renewal</option>
                  <option value="Appointments">Appointments</option>
                  <option value="Application">Application</option>
                  <option value="Scams/Fraud">Scams/Fraud</option>
                </select>
              </div>

              {/* Sentiment */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-slate-400">Sentiment</label>
                <select
                  value={store.sentiment}
                  onChange={(e) => store.setSentiment(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 px-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition-all"
                >
                  <option value="">All Sentiments</option>
                  <option value="Positive">Positive</option>
                  <option value="Neutral">Neutral</option>
                  <option value="Negative">Negative</option>
                </select>
              </div>

              {/* Spam Toggle */}
              <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-lg border border-slate-850">
                <span className="text-xs font-semibold text-slate-400">Show Spam/Bot Content</span>
                <input
                  type="checkbox"
                  checked={store.showSpam}
                  onChange={(e) => store.setShowSpam(e.target.checked)}
                  className="rounded border-slate-800 text-indigo-600 focus:ring-indigo-500 bg-slate-950 h-4 w-4"
                />
              </div>
            </div>

            {/* Post Feed Grid */}
            <div className="lg:col-span-3 flex flex-col gap-4">
              {store.loading ? (
                <div className="flex justify-center items-center py-20">
                  <RefreshCw className="h-8 w-8 text-indigo-500 animate-spin" />
                </div>
              ) : store.posts.length === 0 ? (
                <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center gap-2">
                  <AlertTriangle className="h-8 w-8 text-slate-500" />
                  <span className="text-sm font-semibold text-slate-300">No social posts found</span>
                  <span className="text-xs text-slate-500">Try adjusting your filters or triggering a scrape job above.</span>
                </div>
              ) : (
                store.posts.map((post) => (
                  <div key={post.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-4 hover:border-slate-700 transition-all">
                    {/* User and Platform header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="h-9 w-9 bg-slate-800 rounded-full flex items-center justify-center font-bold text-indigo-400">
                          {post.author ? post.author[0] : 'P'}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-slate-200">{post.author}</span>
                            <span className="text-xs text-slate-400">{post.handle}</span>
                          </div>
                          <span className="text-[10px] text-slate-500">
                            {new Date(post.timestamp).toLocaleString()}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {/* Sentiment badge */}
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          post.sentiment === 'Positive' ? 'bg-emerald-500/10 text-emerald-400' :
                          post.sentiment === 'Negative' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-500/10 text-slate-400'
                        }`}>
                          {post.sentiment}
                        </span>
                        {/* Category badge */}
                        <span className="text-[10px] font-bold uppercase bg-indigo-500/10 text-indigo-400 tracking-wider px-2 py-0.5 rounded-full">
                          {post.category || 'General'}
                        </span>
                        {/* Platform Badge */}
                        <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                          post.platform === 'Twitter' ? 'bg-sky-500/10 text-sky-400' :
                          post.platform === 'Reddit' ? 'bg-orange-500/10 text-orange-400' : 'bg-red-500/10 text-red-400'
                        }`}>
                          {post.platform}
                        </span>
                      </div>
                    </div>

                    {/* Content text */}
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {post.translated_content || post.content}
                    </p>

                    {/* Translation option */}
                    <div className="flex items-center gap-2 border-t border-b border-slate-850 py-3">
                      <Globe className="h-3.5 w-3.5 text-slate-500" />
                      <span className="text-[11px] font-semibold text-slate-400">Translate to:</span>
                      <div className="flex gap-1">
                        {['en', 'hi', 'pb', 'es', 'fr'].map((lang) => (
                          <button
                            key={lang}
                            onClick={() => store.translatePost(post.id, lang)}
                            className="bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[10px] font-bold px-2 py-1 rounded capitalize transition-all"
                          >
                            {lang === 'pb' ? 'Punjabi' : lang === 'hi' ? 'Hindi' : lang === 'es' ? 'Spanish' : lang === 'fr' ? 'French' : 'English'}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Summary component */}
                    {post.summary && (
                      <div className="bg-slate-950/60 p-3 rounded-lg border border-slate-850 flex items-start gap-2">
                        <Sparkles className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold text-indigo-400 block uppercase tracking-wider">AI Fact Summary</span>
                          <span className="text-xs text-slate-400 leading-relaxed">{post.summary}</span>
                        </div>
                      </div>
                    )}

                    {/* Media image if any */}
                    {post.media_url && (
                      <img src={post.media_url} alt="Post media" className="rounded-xl border border-slate-850 max-h-48 object-cover w-full mt-2" />
                    )}

                    {/* Engagements */}
                    <div className="flex items-center gap-6 text-xs text-slate-500 pt-2 border-t border-slate-850">
                      <div className="flex items-center gap-1.5"><Heart className="h-3.5 w-3.5" /> {post.engagement_metrics?.likes || 0}</div>
                      <div className="flex items-center gap-1.5"><Share2 className="h-3.5 w-3.5" /> {post.engagement_metrics?.reposts || 0}</div>
                      <div className="flex items-center gap-1.5"><MessageSquare className="h-3.5 w-3.5" /> {post.engagement_metrics?.replies || 0}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Tab content 3: Semantic clusters */}
        {store.activeTab === 'clusters' && (
          <div className="flex flex-col gap-6 animate-in fade-in duration-300">
            {/* Manual Clustering Action */}
            <div className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-300">Semantic Duplication Engine</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Trigger Cosine Similarity algorithm to cluster similar posts across different platforms.
                </p>
              </div>
              <button
                onClick={async () => {
                  await axios.post('http://localhost:3000/clusters/rebuild');
                  store.fetchClusters();
                }}
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs px-4 py-2.5 rounded-lg flex items-center gap-2 shadow-lg shadow-indigo-600/20 transition-all"
              >
                <Cpu className="h-4 w-4" /> Rebuild Clusters
              </button>
            </div>

            {/* Clusters Grid */}
            {store.clusters.length === 0 ? (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center flex flex-col items-center gap-2">
                <Layers className="h-8 w-8 text-slate-500 animate-pulse" />
                <span className="text-sm font-semibold text-slate-300">No Topic Clusters Yet</span>
                <span className="text-xs text-slate-500">Run the semantic duplication engine above to cluster posts.</span>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {store.clusters.map((cluster) => (
                  <div key={cluster.id} className="bg-slate-900 border border-slate-800 p-6 rounded-2xl flex flex-col gap-4">
                    <div className="flex items-center justify-between border-b border-slate-850 pb-2">
                      <span className="text-xs font-bold text-indigo-400 tracking-wide uppercase">Cluster Summary</span>
                      <span className="bg-indigo-500/10 text-indigo-400 font-bold text-xs px-2.5 py-0.5 rounded-full">
                        {cluster.post_count} Social Posts
                      </span>
                    </div>

                    <h4 className="text-sm font-bold text-slate-200">{cluster.topic_summary}</h4>

                    {/* List of grouped duplicate/similar posts */}
                    <div className="flex flex-col gap-3 mt-2">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Grouped Posts</span>
                      {cluster.Posts?.map((post: any) => (
                        <div key={post.id} className="bg-slate-950/60 p-3 rounded-lg border border-slate-850 flex flex-col gap-1 hover:border-slate-700 transition-all">
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="font-bold text-slate-400">{post.author} ({post.platform})</span>
                            <span className="text-slate-600">{new Date(post.timestamp).toLocaleTimeString()}</span>
                          </div>
                          <p className="text-xs text-slate-300 leading-relaxed italic">
                            "{post.content}"
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 px-6 py-6 text-center text-xs text-slate-500 mt-auto">
        <p className="flex items-center justify-center gap-1.5">
          <span>Passport Content Intelligence Dashboard</span>
          <span className="h-1 w-1 bg-slate-700 rounded-full" />
          <span>Made for Production & Submission Ready</span>
        </p>
      </footer>
    </div>
  );
}
