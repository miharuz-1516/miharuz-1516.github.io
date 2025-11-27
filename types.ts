
export type LensTypeStr = '日拋 (Daily)' | '雙週拋 (Bi-Weekly)' | '月拋 (Monthly)' | '季拋 (Quarterly)' | '年拋 (Yearly)';

export interface Lens {
  id: string;
  brand: string;
  style: string;
  color: string;
  lensType: string;
  power: string;
  expiryDate: string;
  imageUrl: string;
  isFavorite: boolean;
  review: string;
  rating?: number; // 0-5 stars
  createdAt: number; // Unix timestamp in milliseconds
  updatedAt?: number;
}

export interface DashboardStats {
  totalLenses: number;
  favoriteCount: number;
  nextExpiry: {
    date: Date;
    brand: string;
  } | null;
}

export enum LensStatusType {
  EXPIRED = 'expired',
  WARNING = 'warning',
  SOON = 'soon',
  GOOD = 'good'
}

export interface LensStatus {
  type: LensStatusType;
  text: string;
  days: number;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  iconName: string;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'info';
  message: string;
}

export interface SourceLink {
  title: string;
  url: string;
}

export interface AnalysisResult {
  content: string;
  sources: SourceLink[];
}
