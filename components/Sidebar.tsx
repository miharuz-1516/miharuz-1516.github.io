import React from 'react';
import { Package, Heart, CalendarCheck, Sparkles, X, User as UserIcon } from 'lucide-react';
import { DashboardStats, LensStatusType } from '../types';
import { getLensStatus } from '../utils/lensUtils';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  stats: DashboardStats;
  userId: string;
  onAnalyze: () => void;
  isAnalyzing: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose, stats, userId, onAnalyze, isAnalyzing }) => {
  const nextExpiryStatus = stats.nextExpiry 
    ? getLensStatus(stats.nextExpiry.date.toISOString()) 
    : null;

  return (
    <aside 
      className={`
        fixed md:sticky top-0 left-0 h-full w-80 bg-[#FAF9F7] p-6 border-r border-morandi-200/60
        transform transition-transform duration-300 cubic-bezier(0.4, 0, 0.2, 1) z-40 flex flex-col
        ${isOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full md:translate-x-0 md:shadow-none'}
      `}
    >
      <div className="flex justify-between items-center mb-10 pl-1">
        <h2 className="text-xl font-bold text-morandi-800 tracking-wider flex items-center">
            <span className="w-2 h-6 bg-morandi-400 rounded-full mr-3"></span>
            數據儀表板
        </h2>
        <button onClick={onClose} className="md:hidden p-2 text-morandi-400 hover:bg-morandi-100 rounded-full transition">
          <X size={20} />
        </button>
      </div>

      <div className="space-y-4 flex-1">
        {/* Stats Cards */}
        <StatCard 
            icon={<Package className="text-morandi-500" size={24} />}
            label="總庫存"
            value={stats.totalLenses}
            colorClass="bg-white"
        />

        <StatCard 
            icon={<Heart className="text-rose-400 fill-rose-50" size={24} />}
            label="最愛款式"
            value={stats.favoriteCount}
            colorClass="bg-white"
        />

        {/* Expiry Card */}
        <div className={`p-5 rounded-2xl shadow-sm border transition-colors relative overflow-hidden group
            ${nextExpiryStatus && nextExpiryStatus.type !== LensStatusType.GOOD ? 'bg-red-50 border-red-100' : 'bg-white border-morandi-100'}
        `}>
          <div className="flex items-center justify-between mb-3 relative z-10">
             <div className="flex items-center text-sm font-medium text-morandi-500">
                <CalendarCheck size={16} className="mr-2" />
                <span>最近到期</span>
             </div>
             {nextExpiryStatus && (
                 <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${nextExpiryStatus.bgClass} ${nextExpiryStatus.colorClass}`}>
                     {nextExpiryStatus.text}
                 </span>
             )}
          </div>
          
          {stats.nextExpiry ? (
            <div className="relative z-10">
              <p className={`text-2xl font-bold tracking-tight mb-1 ${nextExpiryStatus && nextExpiryStatus.type !== LensStatusType.GOOD ? 'text-red-700' : 'text-morandi-800'}`}>
                {stats.nextExpiry.date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
              </p>
              <p className="text-xs text-morandi-500 truncate font-medium">
                {stats.nextExpiry.brand}
              </p>
            </div>
          ) : (
             <div className="relative z-10">
               <p className="text-xl font-bold text-morandi-300">N/A</p>
               <p className="text-xs text-morandi-400 mt-1">目前無庫存</p>
             </div>
          )}
        </div>

        {/* AI Advisor Button */}
        <button 
          onClick={onAnalyze}
          disabled={isAnalyzing}
          className="w-full mt-8 relative overflow-hidden group bg-morandi-800 text-white p-4 rounded-2xl shadow-lg shadow-morandi-800/20 hover:shadow-xl transition-all hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed disabled:transform-none"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-morandi-700 to-morandi-900"></div>
          <div className="absolute inset-0 opacity-0 group-hover:opacity-20 bg-[radial-gradient(circle_at_50%_120%,rgba(255,255,255,0.8),transparent)] transition-opacity duration-500"></div>
          
          <div className="relative flex items-center justify-center">
            {isAnalyzing ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-3"></div>
            ) : (
                <Sparkles className="w-5 h-5 mr-3 text-yellow-200 group-hover:scale-110 transition-transform duration-300" />
            )}
            <span className="font-bold tracking-wide">AI 庫存分析顧問</span>
          </div>
        </button>
      </div>

      <div className="mt-6 pt-6 border-t border-morandi-200">
        <div className="flex items-center px-2">
            <div className="w-8 h-8 rounded-full bg-morandi-200 flex items-center justify-center text-morandi-600 mr-3">
                <UserIcon size={14} />
            </div>
            <div className="overflow-hidden">
                <p className="text-[10px] font-bold text-morandi-400 uppercase tracking-widest mb-0.5">User ID</p>
                <p className="text-xs font-mono text-morandi-600 truncate">{userId}</p>
            </div>
        </div>
      </div>
    </aside>
  );
};

const StatCard = ({ icon, label, value, colorClass }: any) => (
    <div className={`${colorClass} p-5 rounded-2xl shadow-sm border border-morandi-100 flex items-center transition-transform hover:scale-[1.02]`}>
      <div className="p-3 bg-morandi-50 rounded-xl mr-4">
        {icon}
      </div>
      <div>
        <p className="text-xs font-medium text-morandi-400 uppercase tracking-wide">{label}</p>
        <p className="text-2xl font-bold text-morandi-800">{value}</p>
      </div>
    </div>
);

export default Sidebar;