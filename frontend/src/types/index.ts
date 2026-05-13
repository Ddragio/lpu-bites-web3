/* ===== LPU Bites — Type Definitions ===== */

export type UserRole = 'student' | 'faculty' | 'vendor' | 'admin' | 'visitor';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  favoriteOutlets: string[];
  createdAt: string;
}

export interface Outlet {
  id: string;
  name: string;
  zone: string;
  zoneId: string;
  cuisine: string[];
  lat: number;
  lng: number;
  photos: OutletPhoto[];
  aiScore: number;
  aiConfidence: number;
  lastScanned: string;
  userRating: UserRatingBreakdown;
  totalReviews: number;
  recommendYes: number;
  recommendNo: number;
  trendingDish: string;
  isOpen: boolean;
  hours: string;
  status: 'verified' | 'under_review' | 'flagged';
  vendorId?: string;
  menuItems: MenuItem[];
  scoreHistory: ScoreDataPoint[];
}

export interface OutletPhoto {
  id: string;
  url: string;
  uploadedAt: string;
  uploadedBy: string;
}

export interface UserRatingBreakdown {
  foodTaste: number;
  staffBehavior: number;
  portionSize: number;
  valueForMoney: number;
  packagingQuality: number;
  overall: number;
}

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  category: string;
  isAvailable: boolean;
}

export interface Review {
  id: string;
  outletId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  ratings: UserRatingBreakdown;
  recommend: boolean;
  comment: string;
  createdAt: string;
  vendorReply?: string;
  vendorReplyAt?: string;
}

export interface ScoreDataPoint {
  date: string;
  score: number;
  confidence: number;
}

export interface AIScoreResult {
  score: number;
  confidence: number;
  grade?: string;
  flagged: boolean;
  good_factors?: string[];
  bad_factors?: string[];
  summary?: string;
  analyzedAt: string;
}

export interface Notification {
  id: string;
  type: 'score_change' | 'review' | 'flag' | 'system';
  title: string;
  message: string;
  read: boolean;
  createdAt: string;
  outletId?: string;
}

export interface AdminAction {
  id: string;
  adminId: string;
  adminName: string;
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

export interface PendingAIScore {
  id: string;
  outletId: string;
  outletName: string;
  photo: string;
  aiScore: number;
  confidence: number;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
}
