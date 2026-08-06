export interface Market {
  id: string;
  name: string;
  district: string;
  address: string;
  latitude: number;
  longitude: number;
  createdAt: string;
}

export interface Commodity {
  id: string;
  name: string;
  category: 'Sembako' | 'Bumbu Dapur' | 'Daging & Unggas' | 'Minyak & Gula' | 'Sayuran & Lainnya';
  unit: string;
  minPriceThreshold: number;
  maxPriceThreshold: number;
  basePrice: number; // Historical standard price
  iconUrl?: string;
  createdAt: string;
}

export interface PriceSurvey {
  id: string;
  marketId: string;
  marketName: string;
  district: string;
  commodityId: string;
  commodityName: string;
  category: string;
  unit: string;
  surveyorId: string;
  surveyorName: string;
  price: number;
  previousPrice: number;
  changePercent: number;
  photoUrl?: string;
  stockStatus: 'Melimpah' | 'Cukup' | 'Terbatas' | 'Langka';
  notes?: string;
  surveyDate: string; // Tanggal pelaksanaan survei (YYYY-MM-DD)
  status: 'PENDING' | 'APPROVED' | 'REJECTED'; // Status persetujuan/Acc Admin
  isVerified: boolean;
  createdAt: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectedReason?: string;
}

export interface CommodityPriceSummary {
  commodityId: string;
  commodityName: string;
  category: string;
  unit: string;
  avgPrice: number;
  prevAvgPrice: number;
  changeAmount: number;
  changePercent: number;
  status: 'NAIK' | 'TURUN' | 'STABIL';
  lowestPrice: number;
  lowestMarketName: string;
  highestPrice: number;
  highestMarketName: string;
  minThreshold: number;
  maxThreshold: number;
  alertLevel: 'NORMAL' | 'WASPADA' | 'ANOMALI_TINGGI';
  surveyCount: number;
  lastUpdated: string;
}

export interface MatrixRow {
  commodityId: string;
  commodityName: string;
  category: string;
  unit: string;
  avgPrice: number;
  marketPrices: Record<string, number>; // marketId -> price
  cheapestMarketId: string;
  mostExpensiveMarketId: string;
}

export interface TrendDataPoint {
  date: string;
  formattedDate: string;
  [key: string]: string | number; // commodity or market price mapping
}

export interface AiAnalysisResult {
  headline: string;
  summary: string;
  topSpikes: Array<{ name: string; change: string; reason: string }>;
  topDrops: Array<{ name: string; change: string; reason: string }>;
  policyRecommendations: string[];
  riskLevel: 'RENDAH' | 'SEDANG' | 'TINGGI' | 'KRITIS';
  generatedAt: string;
}

export interface UserProfile {
  id: string;
  email: string;
  password?: string;
  name: string;
  nip?: string;
  assignedDistrict?: string;
  workLocation?: string;
  role: 'ADMIN_1' | 'ADMIN_2' | 'PETUGAS';
  isAuthorized: boolean; // Managed by Admin 1 & Admin 2
  createdAt: string;
}

export interface AuthState {
  isLoggedIn: boolean;
  user: UserProfile | null;
}

export interface SurveyorUser {
  id: string;
  name: string;
  nip: string;
  assignedDistrict: string;
  role: 'PETUGAS' | 'ADMIN_1' | 'ADMIN_2';
}

export interface AuditLog {
  id: string;
  userId?: string;
  userEmail: string;
  userName: string;
  userRole: string;
  actionType: 'INPUT_SURVEY' | 'UPDATE_PRICE' | 'VERIFY_SURVEY' | 'UPDATE_USER_PERMISSIONS' | 'LOGIN' | 'APPROVE_SURVEY' | 'REJECT_SURVEY';
  actionDetails: string;
  targetMarket?: string;
  targetCommodity?: string;
  priceRecorded?: number;
  ipAddress?: string;
  createdAt: string;
}
