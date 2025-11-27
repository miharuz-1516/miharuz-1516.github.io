
import React from 'react';
import { Heart } from 'lucide-react';
import { Lens } from '../types';
import { getLensStatus, FALLBACK_IMAGE_URL } from '../utils/lensUtils';

interface LensCardProps {
  lens: Lens;
  onClick: (lens: Lens) => void;
}

const LensCard: React.FC<LensCardProps> = ({ lens, onClick }) => {
  const status = getLensStatus(lens.expiryDate);

  // Status dot color mapping
  const statusDotColor = {
    'expired': 'bg-status-danger',
    'warning': 'bg-status-danger',
    'soon': 'bg-status-warning',
    'good': 'bg-status-good'
  }[status.type] || 'bg-gray-300';

  return (
    <div 
      onClick={() => onClick(lens)}
      className={`
        group relative bg-white rounded-2xl shadow-sm border border-morandi-100 
        hover:shadow-xl hover:shadow-morandi-200/50 md:hover:-translate-y-1 
        active:scale-[0.98] transition-all duration-300 cursor-pointer overflow-hidden
        ${lens.isFavorite ? 'ring-2 ring-rose-200' : ''}
      `}
    >
      {/* Image Container - Using object-contain to show full image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-morandi-50">
        <img 
          src={lens.imageUrl || FALLBACK_IMAGE_URL} 
          alt={`${lens.brand} ${lens.style}`}
          loading="lazy"
          className="w-full h-full object-contain object-center transition-transform duration-700 group-hover:scale-105"
          onError={(e) => {
            const target = e.target as HTMLImageElement;
            if (target.src !== FALLBACK_IMAGE_URL) {
              target.src = FALLBACK_IMAGE_URL;
            }
          }}
        />
        
        {/* Status Badge (Top Left) */}
        <div className="absolute top-2 left-2 flex items-center bg-white/90 backdrop-blur-sm px-2 py-1 rounded-full shadow-sm z-10">
           <div className={`w-2 h-2 rounded-full mr-1.5 ${statusDotColor}`}></div>
           <span className="text-[10px] font-medium text-morandi-600 leading-none pb-[1px]">
             {status.days < 0 ? '已過期' : (status.days <= 90 ? `${status.days}天` : '良好')}
           </span>
        </div>

        {/* Favorite Indicator (Top Right) */}
        {lens.isFavorite && (
          <div className="absolute top-2 right-2 bg-white/90 p-1.5 rounded-full shadow-sm backdrop-blur-sm animate-fade-in z-10">
             <Heart size={14} className="fill-rose-400 text-rose-400" />
          </div>
        )}
        
        {/* Hover Overlay - Hidden on touch devices via media query typically, but harmless here */}
        <div className="absolute inset-0 bg-morandi-900/0 group-hover:bg-morandi-900/5 transition-colors duration-300 pointer-events-none"></div>
      </div>

      {/* Content */}
      <div className="p-3 md:p-4">
        <div className="flex justify-between items-start mb-1">
          <h3 className="text-sm md:text-base font-bold text-morandi-800 truncate pr-1 w-full">{lens.brand}</h3>
        </div>
        <p className="text-xs text-morandi-500 font-medium truncate mb-3">{lens.style}</p>
        
        <div className="flex justify-between items-center pt-3 border-t border-morandi-50">
           <span className="text-[10px] uppercase tracking-wider text-morandi-400 bg-morandi-50 px-2 py-0.5 rounded-md truncate max-w-[60%]">
             {lens.lensType.split(' ')[0]}
           </span>
           <span className="text-xs font-mono text-morandi-500 flex-shrink-0">{lens.power}</span>
        </div>
      </div>
    </div>
  );
};

export default LensCard;
