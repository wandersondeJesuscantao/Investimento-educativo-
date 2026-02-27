import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  BookOpen, 
  Newspaper, 
  Globe, 
  Bitcoin, 
  Plus,
  ChevronRight,
  Search,
  Menu,
  X,
  Coins
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { NewsArticle, EducationTerm, MarketData } from './types';
import { formatDistanceToNow, format } from 'date-fns';
import { ptBR } from 'date-fns/locale';

export default function App() {
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [eduTerms, setEduTerms] = useState<EducationTerm[]>([]);
  const [marketData, setMarketData] = useState<MarketData[]>([
    // Top 10 Cryptos
    { symbol: 'BTC', name: 'Bitcoin', price: 64230.50, change: 2.4, type: 'crypto' },
    { symbol: 'ETH', name: 'Ethereum', price: 3450.20, change: -1.2, type: 'crypto' },
    { symbol: 'USDT', name: 'Tether', price: 1.00, change: 0.01, type: 'crypto' },
    { symbol: 'BNB', name: 'BNB', price: 580.40, change: 1.5, type: 'crypto' },
    { symbol: 'SOL', name: 'Solana', price: 145.30, change: 5.2, type: 'crypto' },
    { symbol: 'XRP', name: 'XRP', price: 0.62, change: -0.5, type: 'crypto' },
    { symbol: 'USDC', name: 'USDC', price: 1.00, change: 0.0, type: 'crypto' },
    { symbol: 'ADA', name: 'Cardano', price: 0.45, change: 1.2, type: 'crypto' },
    { symbol: 'AVAX', name: 'Avalanche', price: 35.20, change: -2.1, type: 'crypto' },
    { symbol: 'DOGE', name: 'Dogecoin', price: 0.16, change: 3.4, type: 'crypto' },
    // Top 10 US Stocks
    { symbol: 'MSFT', name: 'Microsoft', price: 420.50, change: 0.8, type: 'stock' },
    { symbol: 'AAPL', name: 'Apple', price: 175.20, change: -0.4, type: 'stock' },
    { symbol: 'NVDA', name: 'NVIDIA', price: 880.10, change: 2.1, type: 'stock' },
    { symbol: 'GOOGL', name: 'Alphabet', price: 155.30, change: 1.1, type: 'stock' },
    { symbol: 'AMZN', name: 'Amazon', price: 180.40, change: 0.5, type: 'stock' },
    { symbol: 'META', name: 'Meta', price: 510.20, change: 1.4, type: 'stock' },
    { symbol: 'BRK.B', name: 'Berkshire', price: 410.50, change: -0.2, type: 'stock' },
    { symbol: 'LLY', name: 'Eli Lilly', price: 760.30, change: 0.9, type: 'stock' },
    { symbol: 'AVGO', name: 'Broadcom', price: 1320.40, change: 1.2, type: 'stock' },
    { symbol: 'TSLA', name: 'Tesla', price: 175.50, change: -1.5, type: 'stock' },
  ]);
  const [marketTab, setMarketTab] = useState<'crypto' | 'stock'>('crypto');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'feed' | 'edu' | 'admin'>('feed');
  const [adminType, setAdminType] = useState<'news' | 'edu'>('news');
  const [adminMode, setAdminMode] = useState<'create' | 'manage'>('create');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [newArticle, setNewArticle] = useState({ title: '', content: '', category: 'Mercado' });
  const [newTerm, setNewTerm] = useState({ term: '', definition: '', category: 'Básico' });
  const [eduSearch, setEduSearch] = useState('');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);

  useEffect(() => {
    fetchNews();
    fetchEducation();
  }, []);

  const fetchNews = async () => {
    try {
      const res = await fetch('/api/news');
      const data = await res.json();
      setNews(data);
    } catch (e) {
      console.error("Failed to fetch news", e);
    }
  };

  const fetchEducation = async () => {
    try {
      const res = await fetch('/api/education');
      const data = await res.json();
      setEduTerms(data);
    } catch (e) {
      console.error("Failed to fetch education", e);
    }
  };

  const handleAddNews = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/news/${editingId}` : '/api/news';
    const method = editingId ? 'PUT' : 'POST';
    
    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newArticle),
    });
    setNewArticle({ title: '', content: '', category: 'Mercado' });
    setEditingId(null);
    setAdminMode('manage');
    fetchNews();
  };

  const handleAddTerm = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `/api/education/${editingId}` : '/api/education';
    const method = editingId ? 'PUT' : 'POST';

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newTerm),
    });
    setNewTerm({ term: '', definition: '', category: 'Básico' });
    setEditingId(null);
    setAdminMode('manage');
    fetchEducation();
  };

  const handleDeleteNews = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir esta notícia?')) return;
    await fetch(`/api/news/${id}`, { method: 'DELETE' });
    fetchNews();
  };

  const handleDeleteTerm = async (id: number) => {
    if (!confirm('Tem certeza que deseja excluir este termo?')) return;
    await fetch(`/api/education/${id}`, { method: 'DELETE' });
    fetchEducation();
  };

  const startEditingNews = (article: NewsArticle) => {
    setNewArticle({ title: article.title, content: article.content, category: article.category });
    setEditingId(article.id);
    setAdminMode('create');
  };

  const startEditingTerm = (term: EducationTerm) => {
    setNewTerm({ term: term.term, definition: term.definition, category: term.category });
    setEditingId(term.id);
    setAdminMode('create');
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    // Simple password check as per user's "only me" requirement
    if (adminPassword === 'admin123') {
      setIsAdminLoggedIn(true);
      setAdminPassword('');
    } else {
      alert('Senha incorreta');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-black/5 backdrop-blur-md bg-white/80">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-black rounded-lg flex items-center justify-center">
              <TrendingUp className="text-white w-5 h-5" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">Investimento Educativo</h1>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <button 
              onClick={() => setActiveTab('feed')}
              className={`text-sm font-medium transition-colors ${activeTab === 'feed' ? 'text-black' : 'text-black/50 hover:text-black'}`}
            >
              Feed de Notícias
            </button>
            <button 
              onClick={() => setActiveTab('edu')}
              className={`text-sm font-medium transition-colors ${activeTab === 'edu' ? 'text-black' : 'text-black/50 hover:text-black'}`}
            >
              Educação
            </button>
            <button 
              onClick={() => setActiveTab('admin')}
              className={`text-sm font-medium transition-colors ${activeTab === 'admin' ? 'text-black' : 'text-black/50 hover:text-black'}`}
            >
              Publicar
            </button>
          </nav>

          <div className="flex items-center gap-4">
            <button className="p-2 hover:bg-black/5 rounded-full transition-colors">
              <Search className="w-5 h-5" />
            </button>
            <button className="md:hidden p-2 hover:bg-black/5 rounded-full transition-colors" onClick={() => setIsSidebarOpen(true)}>
              <Menu className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Market Ticker */}
      <div className="bg-black text-white overflow-hidden py-2 whitespace-nowrap border-b border-white/10">
        <div className="flex animate-marquee gap-8 px-4">
          {[...marketData, ...marketData].map((item, i) => (
            <div key={i} className="flex items-center gap-3 text-sm font-mono">
              <span className="opacity-60">{item.symbol}</span>
              <span>${item.price.toLocaleString()}</span>
              <span className={item.change >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
                {item.change >= 0 ? '+' : ''}{item.change}%
              </span>
            </div>
          ))}
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left Column: Main Content */}
          <div className="lg:col-span-8 space-y-8">
            
            <AnimatePresence mode="wait">
              {activeTab === 'feed' && (
                <motion.div 
                  key="feed"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-3xl font-serif font-bold italic">Notícias do Dia</h2>
                    <div className="flex gap-2">
                      <span className="px-3 py-1 bg-black text-white text-xs font-bold rounded-full cursor-pointer">Tudo</span>
                      <span className="px-3 py-1 bg-black/5 text-black/60 text-xs font-bold rounded-full hover:bg-black/10 cursor-pointer transition-colors">Cripto</span>
                      <span className="px-3 py-1 bg-black/5 text-black/60 text-xs font-bold rounded-full hover:bg-black/10 cursor-pointer transition-colors">Bolsa</span>
                    </div>
                  </div>

                  <div className="grid gap-8">
                    {news.map((article, index) => (
                      <article 
                        key={article.id} 
                        className={`group bg-white rounded-3xl border border-black/5 hover:shadow-2xl hover:shadow-black/5 transition-all cursor-pointer overflow-hidden ${index === 0 ? 'md:col-span-2' : ''}`}
                      >
                        <div className={index === 0 ? 'md:flex' : ''}>
                          {index === 0 && (
                            <div className="md:w-1/2 h-64 md:h-auto bg-black/5 relative overflow-hidden">
                              <img 
                                src="https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=800&h=600" 
                                alt={article.title}
                                className="w-full h-full object-cover opacity-80 group-hover:scale-105 transition-transform duration-700"
                                referrerPolicy="no-referrer"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent md:hidden" />
                            </div>
                          )}
                          <div className={`p-8 ${index === 0 ? 'md:w-1/2' : ''}`}>
                            <div className="flex items-center justify-between mb-4">
                              <div className="flex gap-2">
                                <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded">
                                  {article.category}
                                </span>
                                {index === 0 && (
                                  <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded">
                                    Destaque
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-black/30 font-medium">
                                {formatDistanceToNow(new Date(article.published_at), { addSuffix: true, locale: ptBR })}
                              </span>
                            </div>
                            <h3 className={`font-serif font-bold mb-4 group-hover:text-indigo-600 transition-colors leading-tight ${index === 0 ? 'text-3xl' : 'text-xl'}`}>
                              {article.title}
                            </h3>
                            <p className="text-black/50 leading-relaxed line-clamp-3 text-sm mb-6">
                              {article.content}
                            </p>
                            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest group-hover:gap-4 transition-all">
                              Continuar lendo <ChevronRight className="w-4 h-4" />
                            </div>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                </motion.div>
              )}

              {activeTab === 'edu' && (
                <motion.div 
                  key="edu"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="space-y-6"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <h2 className="text-2xl font-bold flex items-center gap-2">
                      <BookOpen className="w-6 h-6" /> Guia Educativo
                    </h2>
                    <div className="relative w-full md:w-64">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-black/30" />
                      <input 
                        type="text"
                        placeholder="Buscar termos..."
                        value={eduSearch}
                        onChange={(e) => setEduSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white border border-black/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-black/5 transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {eduTerms
                      .filter(t => 
                        t.term.toLowerCase().includes(eduSearch.toLowerCase()) || 
                        t.definition.toLowerCase().includes(eduSearch.toLowerCase())
                      )
                      .map((term) => (
                        <div key={term.id} className="bg-white p-6 rounded-2xl border border-black/5 hover:border-black/10 transition-colors">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="w-2 h-2 rounded-full bg-indigo-500" />
                            <h4 className="font-bold text-lg">{term.term}</h4>
                          </div>
                          <p className="text-black/60 text-sm leading-relaxed">
                            {term.definition}
                          </p>
                          <div className="mt-4 text-[10px] font-bold uppercase tracking-widest text-black/30">
                            Categoria: {term.category}
                          </div>
                        </div>
                      ))}
                    {eduTerms.filter(t => 
                      t.term.toLowerCase().includes(eduSearch.toLowerCase()) || 
                      t.definition.toLowerCase().includes(eduSearch.toLowerCase())
                    ).length === 0 && (
                      <div className="col-span-full py-12 text-center text-black/40">
                        Nenhum termo encontrado para "{eduSearch}"
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              {activeTab === 'admin' && (
                <motion.div 
                  key="admin"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-white p-8 rounded-3xl border border-black/5"
                >
                  {!isAdminLoggedIn ? (
                    <div className="max-w-sm mx-auto py-12 text-center">
                      <div className="w-16 h-16 bg-black/5 rounded-2xl flex items-center justify-center mx-auto mb-6">
                        <Globe className="w-8 h-8 text-black/20" />
                      </div>
                      <h2 className="text-2xl font-bold mb-2">Acesso Restrito</h2>
                      <p className="text-black/40 text-sm mb-8">
                        Apenas o administrador pode publicar novas notícias e termos.
                      </p>
                      <form onSubmit={handleAdminLogin} className="space-y-4">
                        <input 
                          type="password" 
                          placeholder="Senha de acesso"
                          value={adminPassword}
                          onChange={(e) => setAdminPassword(e.target.value)}
                          className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all text-center"
                        />
                        <button 
                          type="submit"
                          className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-black/90 transition-all"
                        >
                          Entrar no Painel
                        </button>
                      </form>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center justify-between mb-8">
                        <div>
                          <h2 className="text-2xl font-bold">Painel do Editor</h2>
                          <p className="text-xs text-black/40 mt-1">Bem-vindo de volta, Administrador.</p>
                        </div>
                        <div className="flex bg-black/5 p-1 rounded-xl">
                          <button 
                            onClick={() => { setAdminType('news'); setAdminMode('manage'); }}
                            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${adminType === 'news' ? 'bg-white shadow-sm text-black' : 'text-black/40 hover:text-black/60'}`}
                          >
                            Notícias
                          </button>
                          <button 
                            onClick={() => { setAdminType('edu'); setAdminMode('manage'); }}
                            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-lg transition-all ${adminType === 'edu' ? 'bg-white shadow-sm text-black' : 'text-black/40 hover:text-black/60'}`}
                          >
                            Educação
                          </button>
                        </div>
                      </div>

                      <div className="flex gap-4 mb-8 border-b border-black/5 pb-4">
                        <button 
                          onClick={() => { setAdminMode('create'); setEditingId(null); setNewArticle({ title: '', content: '', category: 'Mercado' }); setNewTerm({ term: '', definition: '', category: 'Básico' }); }}
                          className={`text-sm font-bold ${adminMode === 'create' ? 'text-black' : 'text-black/30'}`}
                        >
                          {editingId ? 'Editar Item' : 'Novo Item'}
                        </button>
                        <button 
                          onClick={() => setAdminMode('manage')}
                          className={`text-sm font-bold ${adminMode === 'manage' ? 'text-black' : 'text-black/30'}`}
                        >
                          Gerenciar Existentes
                        </button>
                      </div>

                      {adminMode === 'create' ? (
                        adminType === 'news' ? (
                          <form onSubmit={handleAddNews} className="space-y-4">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-widest text-black/40 mb-2">Título da Notícia</label>
                              <input 
                                type="text" 
                                required
                                value={newArticle.title}
                                onChange={(e) => setNewArticle({...newArticle, title: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all"
                                placeholder="Ex: Novo recorde do S&P 500"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-widest text-black/40 mb-2">Categoria</label>
                              <select 
                                value={newArticle.category}
                                onChange={(e) => setNewArticle({...newArticle, category: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all"
                              >
                                <option value="Mercado">Mercado</option>
                                <option value="Cripto">Cripto</option>
                                <option value="Bolsa">Bolsa</option>
                                <option value="Educação">Educação</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-widest text-black/40 mb-2">Conteúdo</label>
                              <textarea 
                                required
                                rows={6}
                                value={newArticle.content}
                                onChange={(e) => setNewArticle({...newArticle, content: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all resize-none"
                                placeholder="Escreva os detalhes da notícia aqui..."
                              />
                            </div>
                            <div className="flex gap-4">
                              <button 
                                type="submit"
                                className="flex-1 bg-black text-white py-4 rounded-xl font-bold hover:bg-black/90 transition-all flex items-center justify-center gap-2"
                              >
                                <Plus className="w-5 h-5" /> {editingId ? 'Salvar Alterações' : 'Publicar Notícia'}
                              </button>
                              <button 
                                type="button"
                                onClick={() => setIsAdminLoggedIn(false)}
                                className="px-6 bg-black/5 text-black/60 py-4 rounded-xl font-bold hover:bg-black/10 transition-all"
                              >
                                Sair
                              </button>
                            </div>
                          </form>
                        ) : (
                          <form onSubmit={handleAddTerm} className="space-y-4">
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-widest text-black/40 mb-2">Termo</label>
                              <input 
                                type="text" 
                                required
                                value={newTerm.term}
                                onChange={(e) => setNewTerm({...newTerm, term: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all"
                                placeholder="Ex: Selic"
                              />
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-widest text-black/40 mb-2">Categoria</label>
                              <select 
                                value={newTerm.category}
                                onChange={(e) => setNewTerm({...newTerm, category: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all"
                              >
                                <option value="Básico">Básico</option>
                                <option value="Cripto">Cripto</option>
                                <option value="Ações">Ações</option>
                                <option value="Avançado">Avançado</option>
                                <option value="Macroeconomia">Macroeconomia</option>
                              </select>
                            </div>
                            <div>
                              <label className="block text-xs font-bold uppercase tracking-widest text-black/40 mb-2">Definição</label>
                              <textarea 
                                required
                                rows={6}
                                value={newTerm.definition}
                                onChange={(e) => setNewTerm({...newTerm, definition: e.target.value})}
                                className="w-full px-4 py-3 rounded-xl border border-black/10 focus:outline-none focus:ring-2 focus:ring-black/5 transition-all resize-none"
                                placeholder="Explique o termo de forma simples..."
                              />
                            </div>
                            <div className="flex gap-4">
                              <button 
                                type="submit"
                                className="flex-1 bg-indigo-600 text-white py-4 rounded-xl font-bold hover:bg-indigo-700 transition-all flex items-center justify-center gap-2"
                              >
                                <Plus className="w-5 h-5" /> {editingId ? 'Salvar Alterações' : 'Adicionar Termo'}
                              </button>
                              <button 
                                type="button"
                                onClick={() => setIsAdminLoggedIn(false)}
                                className="px-6 bg-black/5 text-black/60 py-4 rounded-xl font-bold hover:bg-black/10 transition-all"
                              >
                                Sair
                              </button>
                            </div>
                          </form>
                        )
                      ) : (
                        <div className="space-y-4">
                          {adminType === 'news' ? (
                            news.map(article => (
                              <div key={article.id} className="flex items-center justify-between p-4 bg-black/5 rounded-2xl">
                                <div className="flex-1 min-w-0 pr-4">
                                  <h4 className="font-bold text-sm truncate">{article.title}</h4>
                                  <p className="text-[10px] text-black/40">{new Date(article.published_at).toLocaleDateString()}</p>
                                </div>
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => startEditingNews(article)}
                                    className="px-3 py-1.5 bg-black text-white text-[10px] font-bold rounded-lg"
                                  >
                                    Editar
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteNews(article.id)}
                                    className="px-3 py-1.5 bg-rose-500 text-white text-[10px] font-bold rounded-lg"
                                  >
                                    Excluir
                                  </button>
                                </div>
                              </div>
                            ))
                          ) : (
                            eduTerms.map(term => (
                              <div key={term.id} className="flex items-center justify-between p-4 bg-black/5 rounded-2xl">
                                <div className="flex-1 min-w-0 pr-4">
                                  <h4 className="font-bold text-sm truncate">{term.term}</h4>
                                  <p className="text-[10px] text-black/40">{term.category}</p>
                                </div>
                                <div className="flex gap-2">
                                  <button 
                                    onClick={() => startEditingTerm(term)}
                                    className="px-3 py-1.5 bg-black text-white text-[10px] font-bold rounded-lg"
                                  >
                                    Editar
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteTerm(term.id)}
                                    className="px-3 py-1.5 bg-rose-500 text-white text-[10px] font-bold rounded-lg"
                                  >
                                    Excluir
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                          <button 
                            onClick={() => setIsAdminLoggedIn(false)}
                            className="w-full mt-8 bg-black/5 text-black/60 py-4 rounded-xl font-bold hover:bg-black/10 transition-all"
                          >
                            Sair do Painel
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Right Column: Sidebar */}
          <aside className="lg:col-span-4 space-y-8">
            
            {/* Market Sentiment Widget */}
            <div className="bg-white p-8 rounded-3xl border border-black/5">
              <h4 className="font-serif font-bold italic text-xl mb-6">Sentimento do Mercado</h4>
              <div className="relative h-4 bg-black/5 rounded-full overflow-hidden mb-4">
                <div className="absolute inset-0 bg-gradient-to-r from-rose-500 via-amber-400 to-emerald-500" />
                <motion.div 
                  initial={{ left: '50%' }}
                  animate={{ left: '65%' }}
                  className="absolute top-0 bottom-0 w-1 bg-white shadow-lg z-10"
                />
              </div>
              <div className="flex justify-between text-[10px] font-bold uppercase tracking-widest text-black/40">
                <span>Medo Extremo</span>
                <span className="text-black">Ganância (65)</span>
                <span>Ganância Extrema</span>
              </div>
              <p className="mt-6 text-xs text-black/50 leading-relaxed italic">
                "O mercado demonstra otimismo moderado com a estabilização das taxas de juros americanas."
              </p>
            </div>

            {/* Trending Section */}
            <div className="bg-white p-8 rounded-3xl border border-black/5">
              <h4 className="font-serif font-bold italic text-xl mb-6">Mais Lidas</h4>
              <div className="space-y-6">
                {news.slice(0, 3).map((item, i) => (
                  <div key={item.id} className="flex gap-4 group cursor-pointer">
                    <span className="text-2xl font-serif font-bold italic text-black/10 group-hover:text-indigo-600 transition-colors">
                      0{i + 1}
                    </span>
                    <div>
                      <h5 className="font-bold text-sm leading-tight group-hover:text-indigo-600 transition-colors">
                        {item.title}
                      </h5>
                      <div className="flex items-center gap-2 mt-2">
                        <span className="text-[10px] text-black/30 uppercase font-bold tracking-widest block">
                          {item.category}
                        </span>
                        <span className="text-[10px] text-black/20 font-medium">
                          • {formatDistanceToNow(new Date(item.published_at), { addSuffix: true, locale: ptBR })}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Assets List */}
            <div className="bg-white p-6 rounded-3xl border border-black/5">
              <div className="flex items-center justify-between mb-6">
                <h4 className="font-bold flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-500" /> Top 10 Ativos
                </h4>
                <div className="flex bg-black/5 p-1 rounded-xl">
                  <button 
                    onClick={() => setMarketTab('crypto')}
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${marketTab === 'crypto' ? 'bg-white shadow-sm text-black' : 'text-black/40 hover:text-black/60'}`}
                  >
                    Cripto
                  </button>
                  <button 
                    onClick={() => setMarketTab('stock')}
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all ${marketTab === 'stock' ? 'bg-white shadow-sm text-black' : 'text-black/40 hover:text-black/60'}`}
                  >
                    Ações
                  </button>
                </div>
              </div>
              <div className="space-y-2">
                {marketData.filter(m => m.type === marketTab).map((asset, index) => (
                  <div key={asset.symbol} className="flex items-center justify-between p-3 hover:bg-black/5 rounded-xl transition-colors cursor-pointer group">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-black/5 rounded-lg flex items-center justify-center text-[10px] font-bold text-black/40 group-hover:bg-black/10 transition-colors">
                        {index + 1}
                      </div>
                      <div>
                        <div className="font-bold text-sm">{asset.name}</div>
                        <div className="text-[10px] text-black/40 uppercase font-bold tracking-widest">{asset.symbol}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-bold text-sm">${asset.price.toLocaleString(undefined, { minimumFractionDigits: 2 })}</div>
                      <div className={`text-[10px] font-bold ${asset.change >= 0 ? 'text-emerald-500' : 'text-rose-500'}`}>
                        {asset.change >= 0 ? '+' : ''}{asset.change}%
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Newsletter */}
            <div className="bg-black text-white p-8 rounded-3xl">
              <h4 className="font-bold text-lg mb-2">Newsletter Semanal</h4>
              <p className="text-white/60 text-sm mb-6">
                Receba as melhores análises e explicações diretamente no seu e-mail.
              </p>
              <div className="flex gap-2">
                <input 
                  type="email" 
                  placeholder="Seu e-mail"
                  className="bg-white/10 border border-white/10 rounded-xl px-4 py-2 text-sm w-full focus:outline-none focus:ring-1 focus:ring-white/30"
                />
                <button className="bg-white text-black px-4 py-2 rounded-xl font-bold text-sm hover:bg-white/90 transition-all">
                  OK
                </button>
              </div>
            </div>

          </aside>
        </div>
      </main>

      {/* News Detail Modal */}
      <AnimatePresence>
        {selectedArticle && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 md:p-8">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedArticle(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative w-full max-w-4xl bg-white rounded-[2.5rem] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]"
            >
              <button 
                onClick={() => setSelectedArticle(null)}
                className="absolute right-6 top-6 z-20 p-2 bg-black/5 hover:bg-black/10 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="overflow-y-auto">
                <div className="h-64 md:h-96 bg-black/5 relative">
                  <img 
                    src="https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&q=80&w=1200&h=800" 
                    alt={selectedArticle.title}
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-white via-transparent to-transparent" />
                </div>

                <div className="p-8 md:p-12 -mt-12 relative z-10">
                  <div className="flex items-center gap-4 mb-6">
                    <span className="text-xs uppercase tracking-[0.2em] font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-lg">
                      {selectedArticle.category}
                    </span>
                    <span className="text-xs text-black/30 font-medium">
                      {format(new Date(selectedArticle.published_at), "dd 'de' MMMM, yyyy", { locale: ptBR })}
                    </span>
                  </div>

                  <h2 className="text-3xl md:text-5xl font-serif font-bold mb-8 leading-tight">
                    {selectedArticle.title}
                  </h2>

                  <div className="prose prose-indigo max-w-none">
                    <p className="text-lg text-black/70 leading-relaxed whitespace-pre-wrap">
                      {selectedArticle.content}
                    </p>
                  </div>

                  <div className="mt-12 pt-8 border-t border-black/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center">
                        <TrendingUp className="text-white w-5 h-5" />
                      </div>
                      <div>
                        <div className="text-sm font-bold">Investimento Educativo</div>
                        <div className="text-xs text-black/40">Equipe Editorial</div>
                      </div>
                    </div>
                    
                    <button 
                      onClick={() => setSelectedArticle(null)}
                      className="bg-black text-white px-8 py-3 rounded-xl font-bold hover:bg-black/90 transition-all"
                    >
                      Fechar
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Mobile Sidebar */}
      <AnimatePresence>
        {isSidebarOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSidebarOpen(false)}
              className="fixed inset-0 bg-black/60 z-[60] backdrop-blur-sm"
            />
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed right-0 top-0 bottom-0 w-80 bg-white z-[70] p-8"
            >
              <div className="flex justify-between items-center mb-12">
                <h2 className="font-bold text-xl">Menu</h2>
                <button onClick={() => setIsSidebarOpen(false)} className="p-2 hover:bg-black/5 rounded-full">
                  <X className="w-6 h-6" />
                </button>
              </div>
              <nav className="space-y-6">
                <button 
                  onClick={() => { setActiveTab('feed'); setIsSidebarOpen(false); }}
                  className="flex items-center gap-4 text-lg font-bold w-full text-left"
                >
                  <Newspaper className="w-6 h-6" /> Feed de Notícias
                </button>
                <button 
                  onClick={() => { setActiveTab('edu'); setIsSidebarOpen(false); }}
                  className="flex items-center gap-4 text-lg font-bold w-full text-left"
                >
                  <BookOpen className="w-6 h-6" /> Educação
                </button>
                <button 
                  onClick={() => { setActiveTab('admin'); setIsSidebarOpen(false); }}
                  className="flex items-center gap-4 text-lg font-bold w-full text-left"
                >
                  <Plus className="w-6 h-6" /> Publicar Notícia
                </button>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <footer className="border-t border-black/5 py-12 mt-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-6 h-6 bg-black rounded flex items-center justify-center">
              <TrendingUp className="text-white w-4 h-4" />
            </div>
            <span className="font-bold tracking-tight">Investimento Educativo</span>
          </div>
          <p className="text-black/40 text-sm max-w-md mx-auto">
            Seu portal educativo de investimentos. Aprenda, acompanhe e evolua seu patrimônio com inteligência.
          </p>
          <div className="mt-8 flex justify-center gap-6 text-black/40 text-xs font-bold uppercase tracking-widest">
            <a href="#" className="hover:text-black transition-colors">Termos</a>
            <a href="#" className="hover:text-black transition-colors">Privacidade</a>
            <a href="#" className="hover:text-black transition-colors">Contato</a>
          </div>
          <div className="mt-8 text-[10px] text-black/20">
            © 2024 Investimento Educativo. Todos os direitos reservados.
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          display: flex;
          animation: marquee 30s linear infinite;
          width: max-content;
        }
      `}</style>
    </div>
  );
}
