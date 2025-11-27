
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Menu, Plus, Search, Heart, AlertCircle, X, CheckCircle2, AlertTriangle, Info, ExternalLink } from 'lucide-react';
import { 
  subscribeToLenses, 
  addLens, 
  updateLens, 
  deleteLens 
} from './services/storage';
import { analyzeCollection } from './services/gemini';
import { Lens, DashboardStats, Notification, AnalysisResult } from './types';
import { getLensStatus } from './utils/lensUtils';

// Components
import Sidebar from './components/Sidebar';
import LensCard from './components/LensCard';
import AddLensModal from './components/AddLensModal';
import DetailModal from './components/DetailModal';

// --- Toast Component (Internal) ---
const ToastContainer: React.FC<{ notifications: Notification[]; remove: (id: string) => void }> = ({ notifications, remove }) => (
    <div className="fixed top-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none w-full max-w-[calc(100%-2rem)] md:w-auto md:max-w-sm mx-auto md:mx-0 left-4 md:left-auto">
        {notifications.map(n => (
            <div key={n.id} className={`
                pointer-events-auto flex items-center p-4 rounded-xl shadow-lg border animate-slide-up backdrop-blur-md
                ${n.type === 'success' ? 'bg-white/95 border-green-200 text-green-800' : 
                  n.type === 'error' ? 'bg-white/95 border-red-200 text-red-800' : 
                  'bg-white/95 border-morandi-200 text-morandi-800'}
            `}>
                {n.type === 'success' && <CheckCircle2 size={20} className="mr-3 text-green-500 flex-shrink-0" />}
                {n.type === 'error' && <AlertTriangle size={20} className="mr-3 text-red-500 flex-shrink-0" />}
                {n.type === 'info' && <Info size={20} className="mr-3 text-morandi-500 flex-shrink-0" />}
                <p className="text-sm font-medium">{n.message}</p>
            </div>
        ))}
    </div>
);

const App: React.FC = () => {
  // --- State ---
  const [loading, setLoading] = useState(true);
  const [lenses, setLenses] = useState<Lens[]>([]);
  
  // UI Control
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [isFavoriteFilter, setIsFavoriteFilter] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedLens, setSelectedLens] = useState<Lens | null>(null);
  
  // AI
  const [aiAnalysis, setAiAnalysis] = useState<AnalysisResult | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // --- Helpers ---
  const showToast = useCallback((message: string, type: 'success' | 'error' | 'info' = 'info') => {
      const id = Date.now().toString();
      setNotifications(prev => [...prev, { id, message, type }]);
      setTimeout(() => {
          setNotifications(prev => prev.filter(n => n.id !== id));
      }, 3000);
  }, []);

  // --- Effects ---
  useEffect(() => {
    // Subscribe to local storage data
    const unsubscribe = subscribeToLenses(
      (data) => {
        setLenses(data);
        setLoading(false);
      },
      (error) => {
        console.error("Data fetch error", error);
        showToast("資料讀取失敗", "error");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [showToast]);

  // --- Derived Data (Memoized) ---
  const stats: DashboardStats = useMemo(() => {
    const total = lenses.length;
    const favs = lenses.filter(l => l.isFavorite).length;
    
    let next: { date: Date, brand: string } | null = null;
    const todayTime = new Date().setHours(0,0,0,0);

    lenses.forEach(l => {
      // Use helper to parse date safely
      const parts = l.expiryDate.split('-');
      if (parts.length === 3) {
          const exp = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
          exp.setHours(0,0,0,0);
          
          if (exp.getTime() >= todayTime) {
            if (!next || exp.getTime() < next.date.getTime()) {
              next = { date: exp, brand: l.brand };
            }
          }
      }
    });

    return { totalLenses: total, favoriteCount: favs, nextExpiry: next };
  }, [lenses]);

  const expiringLensesCount = useMemo(() => {
    return lenses.filter(l => {
      const s = getLensStatus(l.expiryDate);
      // Warning (<= 30 days) and Expired (< 0)
      return s.days <= 30;
    }).length;
  }, [lenses]);

  const filteredLenses = useMemo(() => {
    let result = [...lenses];
    if (isFavoriteFilter) {
      result = result.filter(l => l.isFavorite);
    }
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      result = result.filter(l => 
        l.brand.toLowerCase().includes(lower) || 
        l.style.toLowerCase().includes(lower)
      );
    }
    
    // Optimized Sorting for Local Storage (Timestamps are numbers)
    result.sort((a, b) => {
      const timeA = a.createdAt || 0;
      const timeB = b.createdAt || 0;
      
      // Sort by time (Newest first)
      if (timeA !== timeB) {
        return timeB - timeA;
      }
      
      // Fallback to favorite
      if (a.isFavorite !== b.isFavorite) return a.isFavorite ? -1 : 1;
      
      return 0;
    });
    
    return result;
  }, [lenses, searchTerm, isFavoriteFilter]);

  // --- Handlers ---
  const handleAddLens = async (data: any) => {
    try {
        await addLens({ ...data, isFavorite: false, review: '', rating: 0 });
        showToast("新增成功！", "success");
        // Clear filters to ensure the new item is visible immediately
        setIsFavoriteFilter(false); 
        setSearchTerm(''); 
    } catch (e) {
        console.error(e);
        showToast("新增失敗，請重試", "error");
        throw e;
    }
  };

  const handleToggleFavorite = async (lens: Lens) => {
    const newState = !lens.isFavorite;
    // Optimistic update for modal
    if (selectedLens && selectedLens.id === lens.id) {
        setSelectedLens({ ...selectedLens, isFavorite: newState });
    }
    try {
        await updateLens(lens.id, { isFavorite: newState });
        showToast(newState ? "已加入收藏" : "已移除收藏", "info");
    } catch (e) {
        showToast("更新失敗", "error");
    }
  };

  const handleDelete = async (lensId: string) => {
    try {
      await deleteLens(lensId);
      setSelectedLens(null);
      showToast("記錄已刪除", "success");
    } catch (e) {
      showToast("刪除失敗", "error");
    }
  };

  const handleSaveReview = async (lensId: string, review: string, rating: number) => {
    try {
        await updateLens(lensId, { review, rating, isFavorite: true }); // Auto favorite on review
        
        // Optimistic update
        if (selectedLens && selectedLens.id === lensId) {
            setSelectedLens({ ...selectedLens, review, rating, isFavorite: true });
        }
        
        showToast("評價已儲存", "success");
    } catch (e) {
        showToast("儲存失敗", "error");
    }
  };

  const handleAIAnalyze = async () => {
    setIsAnalyzing(true);
    setAiAnalysis(null);
    try {
        const result = await analyzeCollection(lenses);
        setAiAnalysis(result);
        if(window.innerWidth < 768) setIsSidebarOpen(false); // Auto close sidebar on mobile
    } catch (e) {
        showToast("AI 分析發生錯誤", "error");
    } finally {
        setIsAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-morandi-50 flex items-center justify-center">
        <div className="flex flex-col items-center">
          <div className="w-16 h-16 border-4 border-morandi-200 border-t-morandi-400 rounded-full animate-spin mb-4"></div>
          <p className="text-morandi-500 font-medium tracking-wide animate-pulse">LENS LOG</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden font-sans bg-morandi-50">
      <ToastContainer notifications={notifications} remove={(id) => setNotifications(prev => prev.filter(n => n.id !== id))} />

      {/* Sidebar */}
      <Sidebar 
        isOpen={isSidebarOpen} 
        onClose={() => setIsSidebarOpen(false)} 
        stats={stats} 
        userId="Local User"
        onAnalyze={handleAIAnalyze}
        isAnalyzing={isAnalyzing}
      />
      
      {/* Overlay */}
      {isSidebarOpen && (
        <div className="fixed inset-0 bg-morandi-900/20 backdrop-blur-[2px] z-30 md:hidden" onClick={() => setIsSidebarOpen(false)} />
      )}

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-full overflow-hidden relative w-full">
        
        {/* Header */}
        <header className="px-5 py-4 md:px-10 md:py-6 flex justify-between items-center bg-morandi-50 z-10">
          <div className="flex items-center">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 mr-2 -ml-2 text-morandi-600 hover:bg-morandi-200 rounded-xl transition active:bg-morandi-300"
            >
              <Menu size={24} />
            </button>
            <div>
                <h1 className="text-xl md:text-3xl font-extrabold text-morandi-800 tracking-tight leading-none">隱眼圖鑑</h1>
                <p className="text-[10px] md:text-xs text-morandi-400 font-medium mt-1 tracking-wider hidden sm:block">YOUR LENS COLLECTION</p>
            </div>
          </div>
          
          {/* Desktop Add Button */}
          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="hidden md:flex group items-center bg-morandi-800 text-white pl-4 pr-5 py-3 rounded-2xl shadow-lg shadow-morandi-800/20 hover:bg-morandi-900 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300"
          >
            <Plus size={20} className="mr-2 group-hover:rotate-90 transition-transform duration-300" />
            <span className="font-bold text-sm tracking-wide">新增記錄</span>
          </button>
        </header>

        {/* AI Analysis Result */}
        {aiAnalysis && (
          <div className="mx-5 md:mx-10 mb-6 p-6 bg-gradient-to-br from-white to-morandi-50 rounded-2xl shadow-xl shadow-morandi-200/50 border border-white relative animate-slide-up">
             <button onClick={() => setAiAnalysis(null)} className="absolute top-4 right-4 p-2 text-morandi-300 hover:text-morandi-600 transition">
               <X size={20} />
             </button>
             
             {/* Analysis Content */}
             <div className="flex items-center mb-4">
                 <div className="bg-morandi-800 text-white p-2 rounded-lg mr-3">
                    <AlertCircle size={20} />
                 </div>
                 <h3 className="font-bold text-lg text-morandi-800">AI 庫存與趨勢分析</h3>
             </div>
             
             <div className="prose prose-sm prose-stone max-w-none text-morandi-700 leading-relaxed whitespace-pre-line bg-white/50 p-4 rounded-xl border border-morandi-100 mb-4">
                 {aiAnalysis.content}
             </div>

             {/* Grounding Sources */}
             {aiAnalysis.sources && aiAnalysis.sources.length > 0 && (
               <div className="animate-fade-in">
                 <h4 className="text-xs font-bold text-morandi-400 uppercase tracking-wider mb-2 flex items-center">
                    <Search size={12} className="mr-1" /> 參考來源 (由 Google 搜尋提供)
                 </h4>
                 <div className="flex flex-wrap gap-2">
                   {aiAnalysis.sources.map((source, idx) => (
                     <a 
                       key={idx} 
                       href={source.url} 
                       target="_blank" 
                       rel="noopener noreferrer"
                       className="flex items-center px-3 py-1.5 bg-white border border-morandi-200 rounded-full text-xs text-morandi-600 hover:bg-morandi-50 hover:border-morandi-300 hover:text-morandi-800 transition-all shadow-sm active:scale-95"
                     >
                       <span className="truncate max-w-[150px]">{source.title}</span>
                       <ExternalLink size={10} className="ml-1.5 opacity-50" />
                     </a>
                   ))}
                 </div>
               </div>
             )}
          </div>
        )}

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto px-5 md:px-10 pb-24 md:pb-10 scroll-smooth">
          
          {/* Status Bar */}
          {expiringLensesCount > 0 && (
            <div className="bg-red-50 border border-red-100 text-red-800 p-4 rounded-2xl mb-6 flex items-start md:items-center shadow-sm animate-fade-in">
              <div className="bg-red-100 p-2 rounded-full mr-3 mt-0.5 md:mt-0 flex-shrink-0">
                  <AlertCircle className="w-5 h-5 text-red-500" />
              </div>
              <span className="text-sm font-bold leading-relaxed">
                  注意：有 <span className="text-red-600 text-base mx-1">{expiringLensesCount}</span> 款隱眼需要關注（過期或即將到期）。
              </span>
            </div>
          )}

          {/* Controls */}
          <div className="flex flex-col md:flex-row gap-4 mb-6 md:mb-8">
            <div className="relative flex-1 group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-morandi-400 group-focus-within:text-morandi-600 transition-colors" size={20} />
              <input 
                type="text" 
                placeholder="搜尋品牌、款式..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3.5 bg-white border border-transparent focus:border-morandi-200 rounded-2xl shadow-sm focus:shadow-md focus:ring-0 outline-none transition-all placeholder-morandi-300 text-morandi-800 text-base"
              />
            </div>
            <button 
              onClick={() => setIsFavoriteFilter(!isFavoriteFilter)}
              className={`
                flex items-center justify-center px-6 py-3.5 rounded-2xl transition-all font-bold text-sm tracking-wide shadow-sm active:scale-95
                ${isFavoriteFilter 
                    ? 'bg-rose-50 text-rose-500 border border-rose-200 shadow-rose-100' 
                    : 'bg-white text-morandi-500 border border-transparent hover:bg-morandi-100'}
              `}
            >
              <Heart size={18} className={`mr-2 ${isFavoriteFilter ? 'fill-rose-500' : ''}`} />
              {isFavoriteFilter ? '只顯示收藏' : '顯示所有'}
            </button>
          </div>
          
          {/* Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4 md:gap-6">
            {filteredLenses.length > 0 ? (
              filteredLenses.map(lens => (
                <LensCard key={lens.id} lens={lens} onClick={setSelectedLens} />
              ))
            ) : (
              <div className="col-span-full py-20 text-center">
                <div className="w-24 h-24 bg-morandi-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Search className="text-morandi-300" size={40} />
                </div>
                <p className="text-morandi-400 font-medium text-lg">
                  {isFavoriteFilter ? '您還沒有任何收藏' : '沒有找到相關記錄'}
                </p>
                <p className="text-morandi-300 text-sm mt-2">
                  {isFavoriteFilter ? '點擊卡片上的愛心將隱眼加入收藏' : '試試其他關鍵字或新增一筆資料'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Floating Action Button (FAB) */}
        <button 
            onClick={() => setIsAddModalOpen(true)}
            className="md:hidden fixed bottom-6 right-6 w-14 h-14 bg-morandi-800 text-white rounded-full shadow-xl shadow-morandi-800/40 flex items-center justify-center active:scale-90 transition-transform z-40"
            aria-label="Add Lens"
        >
            <Plus size={28} />
        </button>

        {/* Modals */}
        <AddLensModal 
          isOpen={isAddModalOpen} 
          onClose={() => setIsAddModalOpen(false)} 
          onSubmit={handleAddLens} 
        />
        
        <DetailModal 
          lens={selectedLens} 
          isOpen={!!selectedLens} 
          onClose={() => setSelectedLens(null)}
          onToggleFavorite={handleToggleFavorite}
          onDelete={handleDelete}
          onSaveReview={handleSaveReview}
        />
      </main>
    </div>
  );
};

export default App;
