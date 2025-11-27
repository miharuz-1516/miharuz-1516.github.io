import { LensStatus, LensStatusType } from "../types";

export const FALLBACK_IMAGE_URL = 'https://placehold.co/400x300/EBE5E0/A39284?text=No+Image&font=playfair-display';

export function getLensStatus(expiryDateStr: string): LensStatus {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  // Safely parse YYYY-MM-DD
  const parts = expiryDateStr.split('-');
  let expiryDate = new Date();
  
  if (parts.length === 3) {
    // Note: Month is 0-indexed in JS Date
    expiryDate = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
  } else {
    // Fallback
    expiryDate = new Date(expiryDateStr);
  }
  
  expiryDate.setHours(0, 0, 0, 0);

  const diffTime = expiryDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

  if (diffDays < 0) {
    return { 
      type: LensStatusType.EXPIRED,
      text: '已過期', 
      days: diffDays, 
      colorClass: 'text-white', 
      bgClass: 'bg-status-danger',
      borderClass: 'border-status-danger',
      iconName: 'zap' 
    };
  } else if (diffDays <= 30) {
    return { 
      type: LensStatusType.WARNING,
      text: diffDays === 0 ? '今天到期' : `剩 ${diffDays} 天`, 
      days: diffDays, 
      colorClass: 'text-status-danger', 
      bgClass: 'bg-red-50',
      borderClass: 'border-status-danger/30',
      iconName: 'alert-triangle' 
    };
  } else if (diffDays <= 90) {
    return { 
      type: LensStatusType.SOON,
      text: `剩 ${diffDays} 天`, 
      days: diffDays, 
      colorClass: 'text-yellow-700', 
      bgClass: 'bg-yellow-50',
      borderClass: 'border-yellow-200',
      iconName: 'clock' 
    };
  } else {
    return { 
      type: LensStatusType.GOOD,
      text: '良好', 
      days: diffDays, 
      colorClass: 'text-morandi-600', 
      bgClass: 'bg-morandi-100',
      borderClass: 'border-morandi-200',
      iconName: 'check-circle' 
    };
  }
}

export function generatePlaceholderUrl(fileName: string): string {
    // 使用深莫蘭迪色文字與淺色背景
    return `https://placehold.co/400x300/EBE5E0/736255?text=${encodeURIComponent(fileName || 'Selected')}&font=playfair-display`;
}