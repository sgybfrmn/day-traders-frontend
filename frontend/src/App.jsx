import React, { useState, useEffect, useRef } from 'react';
import { 
  TrendingUp, Gift, CreditCard, MessageSquare, Brain, 
  Zap, DollarSign, Users, BarChart3, RefreshCw, Send,
  Copy, CheckCircle, AlertCircle, Clock, ChevronRight,
  Sparkles, Target, Shield, Globe, Mail
} from 'lucide-react';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [aiMemory, setAiMemory] = useState(null);
  const [opportunities, setOpportunities] = useState([]);
  const [generatedContent, setGeneratedContent] = useState([]);
  const [metrics, setMetrics] = useState({});
  const [affiliateLinks, setAffiliateLinks] = useState({});
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', text: "Hey! I'm your AI trading assistant. I can help you find free stock offers, generate content, and track opportunities. What would you like to do?" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [idleTime, setIdleTime] = useState(0);
  const [isAutonomous, setIsAutonomous] = useState(false);
  const [notification, setNotification] = useState(null);
  const idleTimerRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => { fetchData(); const iv = setInterval(fetchData, 30000); return () => clearInterval(iv); }, []);

  useEffect(() => {
    const resetIdle = () => setIdleTime(0);
    ['mousemove','keydown','click','scroll'].forEach(e => window.addEventListener(e, resetIdle));
    idleTimerRef.current = setInterval(() => {
      setIdleTime(prev => { const n = prev + 1; if (n >= 60 && !isAutonomous) { setIsAutonomous(true); showNotification('AI switched to autonomous mode', 'info'); } return n; });
    }, 1000);
    return () => { ['mousemove','keydown','click','scroll'].forEach(e => window.removeEventListener(e, resetIdle)); clearInterval(idleTimerRef.current); };
  }, [isAutonomous]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [chatMessages]);

  const showNotification = (message, type = 'info') => { setNotification({ message, type }); setTimeout(() => setNotification(null), 4000); };

  const fetchData = async () => {
    try {
      const [memRes, oppRes, contentRes, metricsRes, linksRes] = await Promise.all([
        fetch(`${API_URL}/api/ai-memory`).catch(() => null),
        fetch(`${API_URL}/api/opportunities?limit=5`).catch(() => null),
        fetch(`${API_URL}/api/content?limit=5`).catch(() => null),
        fetch(`${API_URL}/api/metrics`).catch(() => null),
        fetch(`${API_URL}/api/affiliate-links`).catch(() => null),
      ]);
      if (memRes?.ok) setAiMemory(await memRes.json());
      if (oppRes?.ok) { const d = await oppRes.json(); setOpportunities(d.opportunities || []); }
      if (contentRes?.ok) { const d = await contentRes.json(); setGeneratedContent(d.content || []); }
      if (metricsRes?.ok) setMetrics(await metricsRes.json());
      if (linksRes?.ok) setAffiliateLinks(await linksRes.json());
    } catch (err) { console.log('API not connected:', err.message); }
  };

  const handleChat = async () => {
    if (!chatInput.trim()) return;
    const userMsg = chatInput.trim();
    setChatMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setChatInput('');
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/chat`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: userMsg }) });
      const data = await res.json();
      setChatMessages(prev => [...prev, { role: 'ai', text: data.reply || "I'm processing that..." }]);
    } catch (err) { setChatMessages(prev => [...prev, { role: 'ai', text: 'Backend not connected. Make sure server is running at ' + API_URL }]); }
    setIsLoading(false);
  };

  const generateContent = async (type, topic) => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/generate-content`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ type, topic }) });
      const data = await res.json();
      if (data.success) { showNotification(`${type} content generated!`, 'success'); fetchData(); }
      else showNotification('Generation failed', 'error');
    } catch (err) { showNotification('Backend not connected', 'error'); }
    setIsLoading(false);
  };

  const findOpportunities = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/find-opportunities`);
      const data = await res.json();
      if (data.success) { showNotification('Found new opportunities!', 'success'); fetchData(); }
    } catch (err) { showNotification('Backend not connected', 'error'); }
    setIsLoading(false);
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'opportunities', label: 'Opportunities', icon: Target },
    { id: 'content', label: 'Content', icon: Sparkles },
    { id: 'chat', label: 'AI Chat', icon: MessageSquare },
    { id: 'settings', label: 'Settings', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {notification && (
        <div className={`fixed top-4 right-4 z-50 px-6 py-3 rounded-lg shadow-2xl border ${
          notification.type === 'success' ? 'bg-emerald-900/90 border-emerald-500/50 text-emerald-100' :
          notification.type === 'error' ? 'bg-red-900/90 border-red-500/50 text-red-100' :
          'bg-blue-900/90 border-blue-500/50 text-blue-100'
        }`}>{notification.message}</div>
      )}
      <header className="sticky top-0 z-40 bg-slate-900/80 backdrop-blur-xl border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <TrendingUp className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">Day Traders Dashboard</h1>
                <p className="text-xs text-slate-400">AI-Powered Passive Income</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isAutonomous && (
                <div className="flex items-center gap-2 px-3 py-1.5 bg-purple-900/50 border border-purple-500/30 rounded-full text-xs text-purple-300 animate-pulse">
                  <Brain className="w-3.5 h-3.5" />Autonomous Mode
                </div>
              )}
              <div className="hidden sm:flex items-center gap-2 text-xs text-slate-400"><Clock className="w-3.5 h-3.5" />Idle: {idleTime}s</div>
              <div className="w-8 h-8 bg-slate-800 rounded-full flex items-center justify-center border border-slate-700"><Users className="w-4 h-4 text-slate-400" /></div>
            </div>
          </div>
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <nav className="lg:w-64 flex-shrink-0">
            <div className="bg-slate-900/50 rounded-2xl border border-slate-800 p-2 space-y-1 sticky top-24">
              {tabs.map(tab => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${
                    activeTab === tab.id ? 'bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 text-emerald-300 border border-emerald-500/30 shadow-lg shadow-emerald-500/10' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}>
                  <tab.icon className="w-5 h-5" />{tab.label}
                </button>
              ))}
            </div>
            <div className="mt-4 bg-slate-900/50 rounded-2xl border border-slate-800 p-4">
              <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">AI Memory</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between"><span className="text-sm text-slate-400">Tasks</span><span className="text-sm font-bold text-emerald-400">{aiMemory?.tasksCompleted || 0}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-slate-400">Opportunities</span><span className="text-sm font-bold text-cyan-400">{aiMemory?.opportunitiesFound || 0}</span></div>
                <div className="flex items-center justify-between"><span className="text-sm text-slate-400">Earnings</span><span className="text-sm font-bold text-amber-400">${aiMemory?.earnings || 0}</span></div>
              </div>
            </div>
          </nav>
          <main className="flex-1 min-w-0">
            {activeTab === 'overview' && <OverviewPanel aiMemory={aiMemory} metrics={metrics} opportunities={opportunities} affiliateLinks={affiliateLinks} />}
            {activeTab === 'opportunities' && <OpportunitiesPanel opportunities={opportunities} onFindOpportunities={findOpportunities} isLoading={isLoading} />}
            {activeTab === 'content' && <ContentPanel generatedContent={generatedContent} onGenerate={generateContent} isLoading={isLoading} />}
            {activeTab === 'chat' && <ChatPanel messages={chatMessages} input={chatInput} setInput={setChatInput} onSend={handleChat} isLoading={isLoading} chatEndRef={chatEndRef} />}
            {activeTab === 'settings' && <SettingsPanel affiliateLinks={affiliateLinks} />}
          </main>
        </div>
      </div>
    </div>
  );
}

function OverviewPanel({ aiMemory, metrics, opportunities, affiliateLinks }) {
  const stats = [
    { label: 'Total Users', value: metrics?.totalUsers || 0, icon: Users, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
    { label: 'Daily Active', value: metrics?.dailyActiveUsers || 0, icon: Globe, color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
    { label: 'Conversion Rate', value: `${metrics?.conversionRate || 0}%`, icon: Target, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
    { label: 'Revenue', value: `$${metrics?.revenue || 0}`, icon: DollarSign, color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
  ];
  const activeStreams = aiMemory?.activeStreams || ['Free Stocks', 'Cashback', 'Trading Alerts', 'Content Gen', 'Ad Network'];
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className={`${stat.bg} border ${stat.border} rounded-2xl p-5 backdrop-blur-sm`}>
            <div className="flex items-center justify-between mb-2"><stat.icon className={`w-5 h-5 ${stat.color}`} /><TrendingUp className="w-4 h-4 text-slate-600" /></div>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-slate-500 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2"><Zap className="w-5 h-5 text-amber-400" />Active Income Streams</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          {activeStreams.map((stream, i) => (
            <div key={i} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 text-center hover:border-emerald-500/30 transition-colors">
              <div className="w-10 h-10 mx-auto mb-2 bg-gradient-to-br from-emerald-500/20 to-cyan-500/20 rounded-lg flex items-center justify-center"><DollarSign className="w-5 h-5 text-emerald-400" /></div>
              <div className="text-sm font-medium text-slate-200">{stream}</div>
              <div className="text-xs text-slate-500 mt-1">Active</div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2"><Gift className="w-5 h-5 text-cyan-400" />Latest Opportunities</h2>
        {opportunities.length === 0 ? (
          <div className="text-center py-8 text-slate-500"><Target className="w-12 h-12 mx-auto mb-3 opacity-30" /><p>No opportunities found yet. Click "Find Opportunities" to scan.</p></div>
        ) : (
          <div className="space-y-3">
            {opportunities.slice(0, 3).map((opp, i) => (
              <div key={i} className="bg-slate-800/30 border border-slate-700/50 rounded-xl p-4 flex items-center justify-between hover:border-cyan-500/30 transition-colors">
                <div>
                  <div className="text-sm font-medium text-slate-200">{opp.freeStocks?.[0]?.broker || opp.bankBonuses?.[0]?.bank || 'New Opportunity'}</div>
                  <div className="text-xs text-slate-500 mt-1">{opp.freeStocks?.[0]?.value || opp.bankBonuses?.[0]?.bonus || 'Check details'}</div>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-600" />
              </div>
            ))}
          </div>
        )}
      </div>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
        <h2 className="text-lg font-semibold text-slate-100 mb-4 flex items-center gap-2"><CreditCard className="w-5 h-5 text-purple-400" />Quick Affiliate Links</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Object.entries(affiliateLinks).map(([key, url]) => (
            <a key={key} href={url} target="_blank" rel="noopener noreferrer" className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex items-center gap-3 hover:border-purple-500/30 hover:bg-slate-800 transition-all group">
              <div className="w-10 h-10 bg-purple-500/10 rounded-lg flex items-center justify-center group-hover:bg-purple-500/20 transition-colors">
                <svg className="w-5 h-5 text-purple-400" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-slate-200 capitalize">{key}</div>
                <div className="text-xs text-slate-500 truncate">{url}</div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-600 group-hover:text-purple-400 transition-colors" />
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}

function OpportunitiesPanel({ opportunities, onFindOpportunities, isLoading }) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-100">Opportunity Scanner</h2>
        <button onClick={onFindOpportunities} disabled={isLoading} className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:opacity-50 rounded-xl font-medium text-white shadow-lg shadow-emerald-500/20 transition-all">
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />{isLoading ? 'Scanning...' : 'Find Opportunities'}
        </button>
      </div>
      {opportunities.length === 0 ? (
        <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center">
          <Target className="w-16 h-16 mx-auto mb-4 text-slate-700" />
          <h3 className="text-lg font-semibold text-slate-300 mb-2">No Opportunities Yet</h3>
          <p className="text-slate-500 max-w-md mx-auto mb-6">Click "Find Opportunities" to have the AI scan for free stock offers, bank bonuses, and cashback deals.</p>
          <button onClick={onFindOpportunities} disabled={isLoading} className="px-6 py-3 bg-emerald-500/20 border border-emerald-500/50 text-emerald-300 rounded-xl font-medium hover:bg-emerald-500/30 transition-colors">Start Scanning</button>
        </div>
      ) : (
        <div className="space-y-4">
          {opportunities.map((opp, i) => (
            <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-4"><Clock className="w-4 h-4 text-slate-500" /><span className="text-xs text-slate-500">{new Date(opp.discoveredAt).toLocaleString()}</span></div>
              {opp.freeStocks?.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-emerald-400 mb-2 flex items-center gap-2"><Gift className="w-4 h-4" />Free Stock Offers</h4>
                  <div className="space-y-2">{opp.freeStocks.map((stock, j) => (
                    <div key={j} className="bg-slate-800/50 rounded-lg p-3 flex items-center justify-between">
                      <div><div className="text-sm font-medium text-slate-200">{stock.broker}</div><div className="text-xs text-slate-500">{stock.status}</div></div>
                      <div className="text-sm font-bold text-emerald-400">{stock.value}</div>
                    </div>
                  ))}</div>
                </div>
              )}
              {opp.bankBonuses?.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-sm font-semibold text-cyan-400 mb-2 flex items-center gap-2"><CreditCard className="w-4 h-4" />Bank Bonuses</h4>
                  <div className="space-y-2">{opp.bankBonuses.map((bank, j) => (
                    <div key={j} className="bg-slate-800/50 rounded-lg p-3 flex items-center justify-between">
                      <div><div className="text-sm font-medium text-slate-200">{bank.bank}</div><div className="text-xs text-slate-500">{bank.requirements}</div></div>
                      <div className="text-sm font-bold text-cyan-400">{bank.bonus}</div>
                    </div>
                  ))}</div>
                </div>
              )}
              {opp.cashbackDeals?.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-amber-400 mb-2 flex items-center gap-2"><DollarSign className="w-4 h-4" />Cashback Deals</h4>
                  <div className="space-y-2">{opp.cashbackDeals.map((deal, j) => (
                    <div key={j} className="bg-slate-800/50 rounded-lg p-3 flex items-center justify-between">
                      <div><div className="text-sm font-medium text-slate-200">{deal.platform}</div><div className="text-xs text-slate-500">Traffic: {deal.traffic}</div></div>
                      <div className="text-sm font-bold text-amber-400">{deal.rate}</div>
                    </div>
                  ))}</div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function ContentPanel({ generatedContent, onGenerate, isLoading }) {
  const [selectedType, setSelectedType] = useState('reddit');
  const [topic, setTopic] = useState('');
  const contentTypes = [
    { id: 'reddit', label: 'Reddit Post', icon: MessageSquare, color: 'text-orange-400', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
    { id: 'twitter', label: 'Twitter Thread', icon: Mail, color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/30' },
    { id: 'tiktok', label: 'TikTok Script', icon: Zap, color: 'text-pink-400', bg: 'bg-pink-500/10', border: 'border-pink-500/30' },
    { id: 'email', label: 'Newsletter', icon: Mail, color: 'text-purple-400', bg: 'bg-purple-500/10', border: 'border-purple-500/30' },
  ];
  const handleGenerate = () => { if (!topic.trim()) return; onGenerate(selectedType, topic); setTopic(''); };
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-100">AI Content Generator</h2>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {contentTypes.map(type => (
          <button key={type.id} onClick={() => setSelectedType(type.id)} className={`p-4 rounded-xl border transition-all ${selectedType === type.id ? `${type.bg} ${type.border} ${type.color} shadow-lg` : 'bg-slate-900/50 border-slate-800 text-slate-400 hover:border-slate-700'}`}>
            <type.icon className="w-6 h-6 mx-auto mb-2" /><div className="text-sm font-medium">{type.label}</div>
          </button>
        ))}
      </div>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
        <label className="block text-sm font-medium text-slate-300 mb-2">What topic should I write about?</label>
        <div className="flex gap-3">
          <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && handleGenerate()} placeholder="e.g., free stock offers for beginners, cashback hacks..." className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30" />
          <button onClick={handleGenerate} disabled={isLoading || !topic.trim()} className="px-6 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:opacity-50 rounded-xl font-medium text-white shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2">
            <Sparkles className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />{isLoading ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>
      <div className="space-y-4">
        <h3 className="text-lg font-semibold text-slate-200">Generated Content</h3>
        {generatedContent.length === 0 ? (
          <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-12 text-center"><Sparkles className="w-16 h-16 mx-auto mb-4 text-slate-700" /><h3 className="text-lg font-semibold text-slate-300 mb-2">No Content Yet</h3><p className="text-slate-500">Generate your first piece of content above.</p></div>
        ) : (
          generatedContent.map((item, i) => (
            <div key={i} className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6 hover:border-slate-700 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-xs font-medium ${item.type === 'reddit' ? 'bg-orange-500/20 text-orange-300' : item.type === 'twitter' ? 'bg-blue-500/20 text-blue-300' : item.type === 'tiktok' ? 'bg-pink-500/20 text-pink-300' : 'bg-purple-500/20 text-purple-300'}`}>{item.type.toUpperCase()}</span>
                  <span className="text-xs text-slate-500">{item.topic}</span>
                </div>
                <span className="text-xs text-slate-600">{new Date(item.generatedAt).toLocaleString()}</span>
              </div>
              <div className="bg-slate-800/50 rounded-xl p-4 text-sm text-slate-300 whitespace-pre-wrap font-mono leading-relaxed">{typeof item.content === 'string' ? item.content : JSON.stringify(item.content, null, 2)}</div>
              <div className="flex items-center gap-2 mt-3"><CopyButton text={typeof item.content === 'string' ? item.content : JSON.stringify(item.content)} /></div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => { navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <button onClick={handleCopy} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-xs text-slate-400 hover:text-slate-200 transition-colors">
      {copied ? <CheckCircle className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}{copied ? 'Copied!' : 'Copy'}
    </button>
  );
}

function ChatPanel({ messages, input, setInput, onSend, isLoading, chatEndRef }) {
  return (
    <div className="flex flex-col h-[calc(100vh-12rem)] bg-slate-900/50 border border-slate-800 rounded-2xl overflow-hidden">
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.map((msg, i) => (
          <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`max-w-[80%] rounded-2xl px-5 py-3 ${msg.role === 'user' ? 'bg-gradient-to-r from-emerald-500 to-cyan-500 text-white' : 'bg-slate-800 border border-slate-700 text-slate-200'}`}>
              <div className="text-sm leading-relaxed">{msg.text}</div>
            </div>
          </div>
        ))}
        {isLoading && (
          <div className="flex justify-start">
            <div className="bg-slate-800 border border-slate-700 rounded-2xl px-5 py-3">
              <div className="flex items-center gap-2 text-slate-400"><Brain className="w-4 h-4 animate-pulse" /><span className="text-sm">AI is thinking...</span></div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </div>
      <div className="p-4 border-t border-slate-800 bg-slate-900/80 backdrop-blur">
        <div className="flex gap-3">
          <input type="text" value={input} onChange={(e) => setInput(e.target.value)} onKeyPress={(e) => e.key === 'Enter' && onSend()} placeholder="Ask me anything about trading, content, or opportunities..." className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 placeholder-slate-500 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30" />
          <button onClick={onSend} disabled={isLoading || !input.trim()} className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 disabled:opacity-50 rounded-xl text-white shadow-lg shadow-emerald-500/20 transition-all"><Send className="w-5 h-5" /></button>
        </div>
        <div className="flex items-center gap-4 mt-3 text-xs text-slate-500">
          <span className="flex items-center gap-1"><Zap className="w-3 h-3" />Try: "generate reddit post"</span>
          <span className="flex items-center gap-1"><Target className="w-3 h-3" />Try: "scan opportunities"</span>
          <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />Try: "show earnings"</span>
        </div>
      </div>
    </div>
  );
}

function SettingsPanel({ affiliateLinks }) {
  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-100">Settings & Configuration</h2>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2"><Shield className="w-5 h-5 text-emerald-400" />API Connection</h3>
        <div className="space-y-3">
          <div className="flex items-center justify-between py-2 border-b border-slate-800"><span className="text-sm text-slate-400">Backend URL</span><span className="text-sm font-mono text-slate-300">{API_URL}</span></div>
          <div className="flex items-center justify-between py-2 border-b border-slate-800"><span className="text-sm text-slate-400">Claude AI</span><span className="text-sm text-emerald-400 flex items-center gap-1.5"><CheckCircle className="w-4 h-4" />Connected</span></div>
          <div className="flex items-center justify-between py-2"><span className="text-sm text-slate-400">Data Storage</span><span className="text-sm text-emerald-400 flex items-center gap-1.5"><CheckCircle className="w-4 h-4" />Local JSON</span></div>
        </div>
      </div>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2"><CreditCard className="w-5 h-5 text-purple-400" />Affiliate Links</h3>
        <p className="text-sm text-slate-500 mb-4">Update these in your backend <code className="bg-slate-800 px-1.5 py-0.5 rounded text-slate-300">.env</code> file</p>
        <div className="space-y-3">
          {Object.entries(affiliateLinks).map(([key, url]) => (
            <div key={key} className="bg-slate-800/50 rounded-xl p-4">
              <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">{key}</div>
              <div className="text-sm font-mono text-slate-300 break-all">{url}</div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-slate-900/50 border border-slate-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold text-slate-200 mb-4 flex items-center gap-2"><AlertCircle className="w-5 h-5 text-amber-400" />Required Environment Variables</h3>
        <div className="bg-slate-950 rounded-xl p-4 font-mono text-sm space-y-2">
          <div className="text-slate-500"># Backend .env</div>
          <div className="text-emerald-400">ANTHROPIC_API_KEY=sk-ant-your-key-here</div>
          <div className="text-cyan-400">PORT=3001</div>
          <div className="text-slate-500 mt-2"># Frontend (Vercel env vars)</div>
          <div className="text-purple-400">REACT_APP_API_URL=https://your-backend.vercel.app</div>
        </div>
      </div>
    </div>
  );
}
