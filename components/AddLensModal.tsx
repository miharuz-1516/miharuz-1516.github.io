
import React, { useState, useEffect } from 'react';
import { X, Image as ImageIcon, PlusCircle, CheckCircle2, Link as LinkIcon } from 'lucide-react';
import { Lens } from '../types';

interface AddLensModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: Omit<Lens, 'id' | 'createdAt' | 'isFavorite' | 'review' | 'rating'>) => Promise<void>;
}

const AddLensModal: React.FC<AddLensModalProps> = ({ isOpen, onClose, onSubmit }) => {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState('');

  useEffect(() => {
    if (!isOpen) {
      setImageUrl('');
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    
    // Construct simplified data object
    const data = {
        brand: formData.get('brand') as string,
        style: formData.get('style') as string,
        color: formData.get('color') as string,
        lensType: formData.get('lensType') as string,
        power: formData.get('power') as string,
        expiryDate: formData.get('expiryDate') as string,
        imageUrl: (formData.get('imageUrl') as string).trim()
    };

    try {
      await onSubmit(data);
      onClose();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-morandi-900/40 backdrop-blur-sm z-50 flex items-center justify-center md:p-4">
      <div 
        className="bg-white md:rounded-3xl shadow-2xl w-full h-full md:h-auto md:max-w-lg md:max-h-[90vh] relative animate-slide-up overflow-hidden flex flex-col"
      >
        <div className="flex justify-between items-center px-6 py-5 border-b border-morandi-50 flex-shrink-0 bg-white">
            <h3 className="text-xl md:text-2xl font-bold text-morandi-800 flex items-center">
            <PlusCircle className="mr-2 text-morandi-400" /> 新增記錄
            </h3>
            <button onClick={onClose} className="p-2 -mr-2 rounded-full hover:bg-morandi-50 text-morandi-400 hover:text-morandi-600 transition active:bg-morandi-100">
            <X size={24} />
            </button>
        </div>

        <div className="overflow-y-auto px-6 py-4 flex-1">
            <form id="add-lens-form" onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-5 pb-6">
            
            <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-semibold text-morandi-500 mb-2 uppercase tracking-wide">品牌</label>
                <input name="brand" placeholder="例如：博士倫" required className="input-field" />
            </div>
            
            <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-semibold text-morandi-500 mb-2 uppercase tracking-wide">款式</label>
                <input name="style" placeholder="例如：蕾絲系列" required className="input-field" />
            </div>

            <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-semibold text-morandi-500 mb-2 uppercase tracking-wide">顏色</label>
                <input name="color" placeholder="例如：棕色" required className="input-field" />
            </div>
            
            <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-semibold text-morandi-500 mb-2 uppercase tracking-wide">類型</label>
                <select name="lensType" required className="input-field bg-white appearance-none" defaultValue="">
                    <option value="" disabled>請選擇</option>
                    <option value="日拋 (Daily)">日拋</option>
                    <option value="雙週拋 (Bi-Weekly)">雙週拋</option>
                    <option value="月拋 (Monthly)">月拋</option>
                    <option value="年拋 (Yearly)">年拋</option>
                </select>
            </div>

            <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-semibold text-morandi-500 mb-2 uppercase tracking-wide">度數</label>
                <input name="power" placeholder="-3.50" required className="input-field" />
            </div>

            <div className="col-span-2 md:col-span-1">
                <label className="block text-xs font-semibold text-morandi-500 mb-2 uppercase tracking-wide">到期日</label>
                <input type="date" name="expiryDate" required className="input-field text-morandi-600" />
            </div>

            <div className="col-span-2 mt-2">
                <label className="text-xs font-semibold text-morandi-500 mb-2 flex items-center uppercase tracking-wide">
                <LinkIcon size={14} className="mr-1.5" /> 圖片連結
                </label>
                
                <input 
                    name="imageUrl" 
                    placeholder="https://example.com/image.jpg" 
                    className="input-field mb-3"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                />
                
                {imageUrl ? (
                    <div className="relative w-full h-48 bg-morandi-50 rounded-2xl overflow-hidden border border-morandi-200 group">
                        <img 
                            src={imageUrl} 
                            alt="Preview" 
                            className="w-full h-full object-contain"
                            onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = 'https://placehold.co/400x300/EBE5E0/A39284?text=Invalid+Link&font=playfair-display';
                            }}
                        />
                        <div className="absolute inset-0 flex items-end justify-center p-2 pointer-events-none">
                             <span className="bg-black/50 text-white text-xs px-2 py-1 rounded backdrop-blur-sm opacity-0 group-hover:opacity-100 transition-opacity">預覽模式</span>
                        </div>
                    </div>
                ) : (
                    <div className="w-full h-24 bg-morandi-50 rounded-2xl border border-dashed border-morandi-200 flex flex-col items-center justify-center text-morandi-400 gap-2">
                        <ImageIcon size={20} className="text-morandi-300" />
                        <span className="text-xs">輸入連結以預覽圖片</span>
                    </div>
                )}
            </div>
            </form>
        </div>

        <div className="p-4 md:p-6 border-t border-morandi-100 flex-shrink-0 bg-white pb-safe">
            <button 
                type="submit" 
                form="add-lens-form"
                disabled={loading}
                className="w-full bg-morandi-400 text-white font-bold py-4 rounded-xl hover:bg-morandi-500 active:scale-[0.98] transition-all shadow-md shadow-morandi-200/50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-lg md:text-base"
            >
                {loading ? (
                    <span className="inline-block w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2"></span>
                ) : (
                    <CheckCircle2 size={20} className="mr-2" />
                )}
                {loading ? '處理中...' : '確認新增'}
            </button>
        </div>
      </div>
      <style>{`
        .input-field {
          @apply w-full px-4 py-3.5 bg-morandi-50 border border-morandi-200 rounded-xl focus:ring-2 focus:ring-morandi-200 focus:border-morandi-400 outline-none transition-all duration-200 text-morandi-800 placeholder-morandi-300 text-base;
        }
        /* Handle iPhone safe area bottom */
        .pb-safe {
            padding-bottom: env(safe-area-inset-bottom, 16px);
        }
      `}</style>
    </div>
  );
};

export default AddLensModal;
