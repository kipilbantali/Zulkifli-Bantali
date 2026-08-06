import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { Market, Commodity, PriceSurvey, UserProfile, AuditLog } from '../types';

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

export const isSupabaseConfigured = Boolean(
  supabaseUrl && supabaseKey && !supabaseUrl.includes('your-project-ref')
);

let supabaseInstance: SupabaseClient | null = null;
if (isSupabaseConfigured) {
  try {
    supabaseInstance = createClient(supabaseUrl, supabaseKey);
  } catch (err) {
    console.error('Failed to initialize server-side Supabase client:', err);
    supabaseInstance = null;
  }
}

export const supabase = supabaseInstance;

export function isValidUUID(str: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(str);
}

// ---------------- MARKETS ----------------
export async function dbFetchMarkets(): Promise<Market[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from('markets').select('*').order('name', { ascending: true });
    if (error || !data) return null;
    return data.map((row) => ({
      id: row.id,
      name: row.name,
      district: row.district || 'Kecamatan Pusat',
      address: row.address || '',
      latitude: Number(row.latitude) || -7.6298,
      longitude: Number(row.longitude) || 111.5239,
      createdAt: row.created_at || new Date().toISOString(),
    }));
  } catch (err) {
    console.error('dbFetchMarkets error:', err);
    return null;
  }
}

export async function dbInsertMarket(mkt: Market): Promise<Market | null> {
  if (!supabase) return null;
  try {
    const payload: any = {
      name: mkt.name,
      district: mkt.district,
      address: mkt.address,
      latitude: mkt.latitude,
      longitude: mkt.longitude,
    };
    if (isValidUUID(mkt.id)) {
      payload.id = mkt.id;
    }
    const { data, error } = await supabase.from('markets').insert(payload).select().single();
    if (error || !data) {
      console.error('dbInsertMarket error:', error);
      return null;
    }
    return {
      id: data.id,
      name: data.name,
      district: data.district || 'Kecamatan Pusat',
      address: data.address || '',
      latitude: Number(data.latitude) || -7.6298,
      longitude: Number(data.longitude) || 111.5239,
      createdAt: data.created_at || new Date().toISOString(),
    };
  } catch (err) {
    console.error('dbInsertMarket catch:', err);
    return null;
  }
}

export async function dbUpdateMarket(id: string, mkt: Partial<Market>): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload: any = {};
    if (mkt.name) payload.name = mkt.name;
    if (mkt.district) payload.district = mkt.district;
    if (mkt.address !== undefined) payload.address = mkt.address;
    if (mkt.latitude !== undefined) payload.latitude = mkt.latitude;
    if (mkt.longitude !== undefined) payload.longitude = mkt.longitude;

    const query = isValidUUID(id)
      ? supabase.from('markets').update(payload).eq('id', id)
      : supabase.from('markets').update(payload).eq('name', mkt.name || id);

    const { error } = await query;
    return !error;
  } catch (err) {
    return false;
  }
}

export async function dbDeleteMarket(id: string, name?: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const query = isValidUUID(id)
      ? supabase.from('markets').delete().eq('id', id)
      : supabase.from('markets').delete().eq('name', name || id);

    const { error } = await query;
    return !error;
  } catch (err) {
    return false;
  }
}

// ---------------- COMMODITIES ----------------
export async function dbFetchCommodities(): Promise<Commodity[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from('commodities').select('*').order('name', { ascending: true });
    if (error || !data) return null;
    return data.map((row) => ({
      id: row.id,
      name: row.name,
      category: row.category || 'Sembako',
      unit: row.unit || 'kg',
      minPriceThreshold: Number(row.min_price_threshold) || 5000,
      maxPriceThreshold: Number(row.max_price_threshold) || 100000,
      basePrice: Number(row.base_price) || Math.round((Number(row.min_price_threshold || 10000) + Number(row.max_price_threshold || 30000)) / 2),
      createdAt: row.created_at || new Date().toISOString(),
    }));
  } catch (err) {
    console.error('dbFetchCommodities error:', err);
    return null;
  }
}

export async function dbInsertCommodity(cmd: Commodity): Promise<Commodity | null> {
  if (!supabase) return null;
  try {
    const payload: any = {
      name: cmd.name,
      category: cmd.category,
      unit: cmd.unit,
      min_price_threshold: cmd.minPriceThreshold,
      max_price_threshold: cmd.maxPriceThreshold,
    };
    if (isValidUUID(cmd.id)) {
      payload.id = cmd.id;
    }
    const { data, error } = await supabase.from('commodities').insert(payload).select().single();
    if (error || !data) {
      console.error('dbInsertCommodity error:', error);
      return null;
    }
    return {
      id: data.id,
      name: data.name,
      category: data.category || 'Sembako',
      unit: data.unit || 'kg',
      minPriceThreshold: Number(data.min_price_threshold) || 5000,
      maxPriceThreshold: Number(data.max_price_threshold) || 100000,
      basePrice: cmd.basePrice,
      createdAt: data.created_at || new Date().toISOString(),
    };
  } catch (err) {
    console.error('dbInsertCommodity catch:', err);
    return null;
  }
}

export async function dbUpdateCommodity(id: string, cmd: Partial<Commodity>): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload: any = {};
    if (cmd.name) payload.name = cmd.name;
    if (cmd.category) payload.category = cmd.category;
    if (cmd.unit) payload.unit = cmd.unit;
    if (cmd.minPriceThreshold !== undefined) payload.min_price_threshold = cmd.minPriceThreshold;
    if (cmd.maxPriceThreshold !== undefined) payload.max_price_threshold = cmd.maxPriceThreshold;

    const query = isValidUUID(id)
      ? supabase.from('commodities').update(payload).eq('id', id)
      : supabase.from('commodities').update(payload).eq('name', cmd.name || id);

    const { error } = await query;
    return !error;
  } catch (err) {
    return false;
  }
}

export async function dbDeleteCommodity(id: string, name?: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const query = isValidUUID(id)
      ? supabase.from('commodities').delete().eq('id', id)
      : supabase.from('commodities').delete().eq('name', name || id);

    const { error } = await query;
    return !error;
  } catch (err) {
    return false;
  }
}

// ---------------- USER PROFILES ----------------
export async function dbFetchUsers(): Promise<UserProfile[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from('user_profiles').select('*').order('created_at', { ascending: true });
    if (error || !data) return null;
    return data.map((row) => ({
      id: row.id,
      email: row.email,
      password: row.password || 'admin123',
      name: row.name,
      nip: row.nip || '',
      assignedDistrict: row.assigned_district || 'Kabupaten Pusat',
      workLocation: row.assigned_district || 'SPPG (Satuan Pelayanan Pemenuhan Gizi)',
      role: row.role || 'PETUGAS',
      isAuthorized: row.is_authorized !== false,
      createdAt: row.created_at || new Date().toISOString(),
    }));
  } catch (err) {
    console.error('dbFetchUsers error:', err);
    return null;
  }
}

export async function dbInsertUser(usr: UserProfile): Promise<UserProfile | null> {
  if (!supabase) return null;
  try {
    const payload: any = {
      email: usr.email,
      password: usr.password || 'admin123',
      name: usr.name,
      nip: usr.nip,
      assigned_district: usr.assignedDistrict || usr.workLocation,
      role: usr.role,
      is_authorized: usr.isAuthorized,
    };
    if (isValidUUID(usr.id)) {
      payload.id = usr.id;
    }
    let { data, error } = await supabase.from('user_profiles').insert(payload).select().single();
    if (error && (error.code === '42703' || error.message?.includes('password'))) {
      delete payload.password;
      const retry = await supabase.from('user_profiles').insert(payload).select().single();
      data = retry.data;
      error = retry.error;
    }
    if (error || !data) {
      console.error('dbInsertUser error:', error);
      return null;
    }
    return {
      id: data.id,
      email: data.email,
      password: data.password || usr.password || 'admin123',
      name: data.name,
      nip: data.nip || '',
      assignedDistrict: data.assigned_district || 'Kabupaten Pusat',
      workLocation: data.assigned_district || 'SPPG',
      role: data.role,
      isAuthorized: data.is_authorized !== false,
      createdAt: data.created_at || new Date().toISOString(),
    };
  } catch (err) {
    return null;
  }
}

export async function dbUpdateUser(id: string, updates: any): Promise<boolean> {
  if (!supabase) return false;
  try {
    const payload: any = {};
    if (updates.name) payload.name = updates.name;
    if (updates.password) payload.password = updates.password;
    if (updates.nip !== undefined) payload.nip = updates.nip;
    if (updates.assignedDistrict || updates.workLocation) {
      payload.assigned_district = updates.assignedDistrict || updates.workLocation;
    }
    if (updates.role) payload.role = updates.role;
    if (updates.isAuthorized !== undefined) payload.is_authorized = Boolean(updates.isAuthorized);

    const runUpdate = (p: any) =>
      isValidUUID(id)
        ? supabase!.from('user_profiles').update(p).eq('id', id)
        : supabase!.from('user_profiles').update(p).eq('email', updates.email || id);

    let { error } = await runUpdate(payload);
    if (error && (error.code === '42703' || error.message?.includes('password'))) {
      delete payload.password;
      const retryRes = await runUpdate(payload);
      error = retryRes.error;
    }
    return !error;
  } catch (err) {
    return false;
  }
}

export async function dbDeleteUser(id: string, email?: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const query = isValidUUID(id)
      ? supabase.from('user_profiles').delete().eq('id', id)
      : supabase.from('user_profiles').delete().eq('email', email || id);

    const { error } = await query;
    return !error;
  } catch (err) {
    return false;
  }
}

// ---------------- PRICE SURVEYS ----------------
export async function dbFetchSurveys(markets: Market[], commodities: Commodity[]): Promise<PriceSurvey[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from('price_surveys').select('*').order('created_at', { ascending: false });
    if (error || !data) return null;

    return data.map((row) => {
      const market = markets.find((m) => m.id === row.market_id);
      const commodity = commodities.find((c) => c.id === row.commodity_id);

      return {
        id: row.id,
        marketId: row.market_id,
        marketName: market?.name || 'Pasar Utama',
        district: market?.district || 'Kecamatan Pusat',
        commodityId: row.commodity_id,
        commodityName: commodity?.name || 'Komoditas',
        category: commodity?.category || 'Sembako',
        unit: commodity?.unit || 'kg',
        surveyorId: row.surveyor_id || 'usr-surveyor',
        surveyorName: row.surveyor_name || 'Petugas Lapangan',
        price: Number(row.price),
        previousPrice: Number(row.price),
        changePercent: 0,
        photoUrl: row.photo_url || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
        stockStatus: row.stock_status || 'Cukup',
        notes: row.notes || '',
        surveyDate: row.survey_date || (row.created_at ? row.created_at.split('T')[0] : new Date().toISOString().split('T')[0]),
        status: row.status || (row.is_verified ? 'APPROVED' : 'PENDING'),
        isVerified: row.is_verified !== false,
        createdAt: row.created_at || new Date().toISOString(),
        approvedAt: row.approved_at || undefined,
        approvedBy: row.approved_by || undefined,
        rejectedReason: row.rejected_reason || undefined,
      };
    });
  } catch (err) {
    console.error('dbFetchSurveys error:', err);
    return null;
  }
}

export async function dbInsertSurvey(srv: {
  marketId: string;
  commodityId: string;
  surveyorId?: string;
  surveyorName?: string;
  price: number;
  photoUrl?: string;
  stockStatus?: string;
  notes?: string;
  surveyDate?: string;
  status?: string;
  isVerified?: boolean;
}): Promise<any | null> {
  if (!supabase) return null;
  try {
    const payload: any = {
      price: srv.price,
      surveyor_name: srv.surveyorName || 'Petugas Lapangan',
      photo_url: srv.photoUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
      stock_status: srv.stockStatus || 'Cukup',
      notes: srv.notes || '',
      status: srv.status || 'PENDING',
      is_verified: srv.isVerified !== undefined ? srv.isVerified : false,
      survey_date: srv.surveyDate || new Date().toISOString().split('T')[0],
    };

    if (isValidUUID(srv.marketId)) payload.market_id = srv.marketId;
    if (isValidUUID(srv.commodityId)) payload.commodity_id = srv.commodityId;
    if (srv.surveyorId && isValidUUID(srv.surveyorId)) payload.surveyor_id = srv.surveyorId;

    const { data, error } = await supabase.from('price_surveys').insert(payload).select().single();
    if (error) {
      console.error('dbInsertSurvey error:', error);
      return null;
    }
    return data;
  } catch (err) {
    console.error('dbInsertSurvey catch:', err);
    return null;
  }
}

export async function dbUpdateSurveyStatus(
  id: string,
  updates: {
    status: 'APPROVED' | 'REJECTED';
    isVerified: boolean;
    approvedAt?: string;
    approvedBy?: string;
    rejectedReason?: string;
  }
): Promise<boolean> {
  if (!supabase) return false;
  try {
    if (!isValidUUID(id)) return false;
    const payload: any = {
      status: updates.status,
      is_verified: updates.isVerified,
    };
    if (updates.approvedAt) payload.approved_at = updates.approvedAt;
    if (updates.approvedBy) payload.approved_by = updates.approvedBy;
    if (updates.rejectedReason !== undefined) payload.rejected_reason = updates.rejectedReason;

    const { error } = await supabase.from('price_surveys').update(payload).eq('id', id);
    if (error) {
      console.error('dbUpdateSurveyStatus error:', error);
      return false;
    }
    return true;
  } catch (err) {
    console.error('dbUpdateSurveyStatus catch:', err);
    return false;
  }
}

export async function dbCleanupOldPhotos(cutoffDate: string): Promise<boolean> {
  if (!supabase) return false;
  try {
    const { error } = await supabase
      .from('price_surveys')
      .update({ photo_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80' })
      .lt('survey_date', cutoffDate);
    return !error;
  } catch (err) {
    console.error('dbCleanupOldPhotos error:', err);
    return false;
  }
}

// ---------------- AUDIT LOGS ----------------
export async function dbFetchAuditLogs(): Promise<AuditLog[] | null> {
  if (!supabase) return null;
  try {
    const { data, error } = await supabase.from('audit_logs').select('*').order('created_at', { ascending: false });
    if (error || !data) return null;

    return data.map((row) => ({
      id: row.id,
      userId: row.user_id || 'usr-anon',
      userEmail: row.user_email || 'sistem@pantauharga.go.id',
      userName: row.user_name || 'Pengguna',
      userRole: row.user_role || 'PETUGAS',
      actionType: row.action_type || 'SYSTEM',
      actionDetails: row.action_details || '',
      targetMarket: row.target_market,
      targetCommodity: row.target_commodity,
      priceRecorded: row.price_recorded ? Number(row.price_recorded) : undefined,
      ipAddress: row.ip_address || '127.0.0.1',
      createdAt: row.created_at || new Date().toISOString(),
    }));
  } catch (err) {
    return null;
  }
}

export async function dbInsertAuditLog(log: AuditLog): Promise<void> {
  if (!supabase) return;
  try {
    const payload: any = {
      user_email: log.userEmail,
      user_name: log.userName,
      user_role: log.userRole,
      action_type: log.actionType,
      action_details: log.actionDetails,
      target_market: log.targetMarket,
      targetCommodity: log.targetCommodity,
      price_recorded: log.priceRecorded,
      ip_address: log.ipAddress || '127.0.0.1',
    };
    if (log.userId && isValidUUID(log.userId)) {
      payload.user_id = log.userId;
    }
    await supabase.from('audit_logs').insert(payload);
  } catch (err) {
    // Ignore if audit_logs table isn't created yet in user's Supabase instance
  }
}
