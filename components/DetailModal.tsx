
import React, { useState, useEffect } from 'react';
import { X, Droplet, Eye, CalendarCheck, Clock, MessageSquare, RotateCcw, Check, PenLine, Heart, Trash2, Star } from 'lucide-react';
import { Lens } from '../types';
import { getLensStatus, FALLBACK_IMAGE_URL } from '../utils/lensUtils';

interface DetailModalProps {
  lens: Lens | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleFavorite: (lens: Lens) => void;
  onDelete: (lensId: string) => void;
  onSaveReview: (lensId: string, review: string, rating: number) => void;
}

const DetailModal: React.FC<DetailModalProps> = ({ 
  lens, isOpen, onClose, onToggleFavorite, onDelete, onSaveReview 
}) => {
  const [isEditingReview, setIsEditingReview] = useState(false);
  const [reviewText, setReviewText] = useState('');
  const [rating, setRating] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (lens) {
      setReviewText(lens.review || '');
      setRating(lens.rating || 0);
      setIsEditingReview(false);
      setIsDeleting(false);
    }
  }, [lens]);

  if (!isOpen || !lens) return null;

  const status = getLensStatus(lens.expiryDate);
  const imageUrl = lens.imageUrl || FALLBACK_IMAGE_URL;

  const handleSave = () => {
    onSaveReview(lens.id, reviewText, rating);
    setIsEditingReview(false);
  };

  if (isDeleting) {
    return (
      <div className="fixed inset-0 bg-morandi-900/40 backdrop-blur-md z-[60] flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full animate-bounce-subtle border border-red-100">
           <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mb-4 mx-auto">
                <Trash2 className="text-status-danger" size={24} />
           </div>
           <h3 className="text-lg font-bold mb-2 text-morandi-800 text-center">確認刪除</h3>
           <p className="text-morandi-600 mb-6 text-center text-sm">
               確定要刪除 <span className="font-bold">{lens.brand}</span> 嗎？<br/>此動作無法復原。
           </p>
           <div className="grid grid-cols-2 gap-3">
             <button onClick={() => setIsDeleting(false)} className="px-4 py-3 rounded-xl border border-morandi-200 hover:bg-morandi-50 text-morandi-600 text-sm font-medium transition active:scale-95">取消</button>
             <button onClick={() => { onDelete(lens.id); onClose(); }} className="px-4 py-3 bg-status-danger text-white rounded-xl hover:bg-red-500 shadow-lg shadow-red-200 text-sm font-medium transition active:scale-95">確認刪除</button>
           </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-morandi-900/30 backdrop-blur-sm z-50 flex items-center justify-center md:p-8">
      <div className="bg-white w-full h-full md:rounded-3xl md:h-auto md:max-w-5xl md:max-h-[90vh] overflow-hidden flex flex-col lg:flex-row animate-slide-up relative">
        
        <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/50 hover:bg-white rounded-full text-morandi-500 hover:text-morandi-800 z-20 transition backdrop-blur-sm shadow-sm lg:text-morandi-800 active:bg-morandi-100">
          <X size={24} />
        </button>

        {/* Mobile: Single Scrollable View, Desktop: Split View */}
        <div className="flex flex-col lg:flex-row h-full overflow-y-auto lg:overflow-hidden">
            
            {/* Image Section */}
            <div className="w-full lg:w-2/5 bg-morandi-50 p-6 lg:p-8 flex items-center justify-center border-b lg:border-b-0 lg:border-r border-morandi-100 min-h-[40vh] lg:min-h-full shrink-0">
                <img 
                    src={imageUrl} 
                    className="w-auto h-auto max-w-full max-h-[40vh] lg:max-h-full object-contain drop-shadow-xl transition-transform hover:scale-[1.02] duration-500" 
                    alt={`${lens.brand} ${lens.style}`} 
                    onError={(e) => {
                    const target = e.target as HTMLImageElement;
                    if (target.src !== FALLBACK_IMAGE_URL) {
                        target.src = FALLBACK_IMAGE_URL;
                    }
                    }}
                />
            </div>

            {/* Info & Actions */}
            <div className="w-full lg:w-3/5 p-6 lg:p-10 lg:overflow-y-auto bg-white flex flex-col scroll-smooth pb-20 lg:pb-10">
            
                {/* Header */}
                <div className="flex justify-between items-start mb-6">
                    <div>
                        <h2 className="text-2xl lg:text-3xl font-bold text-morandi-800 tracking-tight leading-tight">{lens.brand}</h2>
                        <p className="text-lg text-morandi-500 font-medium mt-1">{lens.style}</p>
                    </div>
                    <span className={`px-3 py-1 text-xs lg:text-sm font-bold rounded-full flex items-center shadow-sm whitespace-nowrap flex-shrink-0 ml-4 ${status.bgClass} ${status.colorClass} border ${status.borderClass}`}>
                        {status.text}
                    </span>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center gap-3 mb-8 border-b border-morandi-100 pb-6">
                    <button 
                    onClick={() => onToggleFavorite(lens)}
                    className={`flex-1 py-3.5 px-4 rounded-xl flex items-center justify-center transition-all font-bold tracking-wide text-sm shadow-sm group active:scale-[0.98]
                        ${lens.isFavorite 
                            ? 'bg-rose-50 text-rose-500 border border-rose-200 shadow-rose-100 hover:bg-rose-100' 
                            : 'bg-morandi-800 text-white border border-morandi-800 hover:bg-morandi-700 hover:shadow-lg hover:-translate-y-0.5'}`}
                    >
                    <Heart size={20} className={`mr-2 transition-transform group-hover:scale-110 ${lens.isFavorite ? 'fill-rose-500' : 'group-hover:fill-white/20'}`} />
                    {lens.isFavorite ? '已收藏' : '加入收藏'}
                    </button>
                    
                    <button 
                    onClick={() => setIsDeleting(true)}
                    className="w-14 h-14 flex items-center justify-center rounded-xl border border-morandi-200 bg-white text-morandi-400 hover:bg-red-50 hover:text-red-500 hover:border-red-200 transition-all shadow-sm group active:scale-[0.95]"
                    title="刪除"
                    >
                    <Trash2 size={22} className="group-hover:scale-110 transition-transform" />
                    </button>
                </div>

                {/* Grid Specs */}
                <div className="grid grid-cols-2 gap-3 lg:gap-4 mb-8">
                    <InfoItem icon={<Droplet size={18} />} label="顏色 / 類型" value={`${lens.color} / ${lens.lensType.split(' ')[0]}`} />
                    <InfoItem icon={<Eye size={18} />} label="度數" value={lens.power} />
                    <InfoItem icon={<CalendarCheck size={18} />} label="到期日" value={lens.expiryDate} isHighlight={status.days < 30} />
                    <InfoItem 
                    icon={<Clock size={18} />} 
                    label="記錄日期" 
                    value={lens.createdAt ? new Date(lens.createdAt).toLocaleDateString() : '-'} 
                    />
                </div>

                {/* Notes Section */}
                <div className="bg-morandi-50/30 rounded-2xl border border-morandi-100 overflow-hidden shadow-sm">
                    <div className="px-5 py-3 bg-morandi-100/30 border-b border-morandi-100 flex justify-between items-center">
                    <h4 className="font-bold text-morandi-700 flex items-center text-sm tracking-wide">
                        <MessageSquare size={16} className="mr-2 text-morandi-500" /> 私人筆記
                    </h4>
                    {!isEditingReview && (
                        <button 
                            onClick={() => setIsEditingReview(true)} 
                            className="flex items-center text-xs font-semibold text-morandi-500 hover:text-morandi-800 bg-white border border-morandi-200 hover:border-morandi-300 px-3 py-1.5 rounded-lg transition shadow-sm active:bg-morandi-50"
                        >
                        <PenLine size={14} className="mr-1.5" /> 編輯內容
                        </button>
                    )}
                    </div>
                    
                    <div className="p-5">
                        {isEditingReview ? (
                        <div className="space-y-4 animate-fade-in">
                            <textarea 
                            value={reviewText} 
                            onChange={(e) => setReviewText(e.target.value)}
                            className="w-full p-4 text-base border border-morandi-300 rounded-xl focus:ring-4 focus:ring-morandi-100 focus:border-morandi-400 focus:outline-none min-h-[160px] bg-white resize-none leading-relaxed text-morandi-800 shadow-inner"
                            placeholder="寫下配戴心得、舒適度、購買地點或任何備註..."
                            autoFocus
                            />
                            <div className="flex justify-end space-x-3">
                            <button 
                                onClick={() => { setIsEditingReview(false); setReviewText(lens.review); }} 
                                className="px-4 py-2 text-sm font-medium text-morandi-600 hover:bg-morandi-100 rounded-lg flex items-center transition active:bg-morandi-200"
                            >
                                <RotateCcw size={16} className="mr-1.5" /> 取消
                            </button>
                            <button 
                                onClick={handleSave} 
                                className="px-5 py-2 text-sm font-bold bg-morandi-600 text-white rounded-lg hover:bg-morandi-700 shadow-md shadow-morandi-200/50 flex items-center transition transform active:scale-95"
                            >
                                <Check size={16} className="mr-1.5" /> 儲存
                            </button>
                            </div>
                        </div>
                        ) : (
                        <div onClick={() => setIsEditingReview(true)} className="group cursor-pointer min-h-[60px]">
                            {lens.review ? (
                                <p className="text-sm leading-7 text-morandi-800 whitespace-pre-wrap group-hover:text-morandi-600 transition-colors">
                                    {lens.review}
                                </p>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-4 text-morandi-400 group-hover:text-morandi-500 transition-colors">
                                    <PenLine size={24} className="mb-2 opacity-50" />
                                    <p className="text-sm italic">點擊此處新增筆記...</p>
                                </div>
                            )}
                        </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

const InfoItem = ({ icon, label, value, isHighlight }: { icon: React.ReactNode, label: string, value: string, isHighlight?: boolean }) => (
  <div className={`p-4 rounded-2xl border transition-colors ${isHighlight ? 'bg-red-50 border-red-100' : 'bg-white border-morandi-50'}`}>
    <div className="flex items-center mb-1.5">
        <span className={`${isHighlight ? 'text-red-400' : 'text-morandi-400'} mr-2`}>{icon}</span>
        <span className={`text-[10px] md:text-xs font-bold uppercase tracking-wider ${isHighlight ? 'text-red-400' : 'text-morandi-400'}`}>{label}</span>
    </div>
    <p className={`text-base font-bold truncate pl-1 ${isHighlight ? 'text-red-600' : 'text-morandi-700'}`}>{value}</p>
  </div>
);

export default DetailModal;
