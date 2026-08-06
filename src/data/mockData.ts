import { Market, Commodity, PriceSurvey, TrendDataPoint } from '../types';

export const INITIAL_MARKETS: Market[] = [
  {
    id: 'mkt-1',
    name: 'Pasar Sentral Induk',
    district: 'Kecamatan Tilamuta',
    address: 'Jl. Merdeka No. 45, Pusat Kota',
    latitude: -7.6298,
    longitude: 111.5239,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mkt-2',
    name: 'Pasar Tradisional Wonoasri',
    district: 'Kecamatan Wonosari',
    address: 'Jl. Raya Madiun-Surabaya Km 12',
    latitude: -7.5812,
    longitude: 111.6012,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mkt-3',
    name: 'Pasar Baru Caruban',
    district: 'Kecamatan Paguyaman',
    address: 'Jl. Panglima Sudirman No. 88, Caruban',
    latitude: -7.5489,
    longitude: 111.6521,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mkt-4',
    name: 'Pasar Legi Dolopo',
    district: 'Kecamatan Dulupi',
    address: 'Jl. Raya Ponorogo-Madiun No. 12',
    latitude: -7.7210,
    longitude: 111.5120,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'mkt-5',
    name: 'Pasar Pagi Jiwan',
    district: 'Kecamatan Botumoito',
    address: 'Jl. Solo-Madiun No. 34',
    latitude: -7.6180,
    longitude: 111.4890,
    createdAt: new Date().toISOString(),
  },
];

export const INITIAL_COMMODITIES: Commodity[] = [
  {
    id: 'cmd-1',
    name: 'Beras Medium',
    category: 'Sembako',
    unit: 'kg',
    minPriceThreshold: 10000,
    maxPriceThreshold: 16000,
    basePrice: 12800,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-2',
    name: 'Beras Premium',
    category: 'Sembako',
    unit: 'kg',
    minPriceThreshold: 13000,
    maxPriceThreshold: 18500,
    basePrice: 15200,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-3',
    name: 'Cabai Rawit Merah',
    category: 'Bumbu Dapur',
    unit: 'kg',
    minPriceThreshold: 20000,
    maxPriceThreshold: 85000,
    basePrice: 62000,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-4',
    name: 'Cabai Merah Besar',
    category: 'Bumbu Dapur',
    unit: 'kg',
    minPriceThreshold: 18000,
    maxPriceThreshold: 60000,
    basePrice: 38000,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-5',
    name: 'Bawang Merah',
    category: 'Bumbu Dapur',
    unit: 'kg',
    minPriceThreshold: 15000,
    maxPriceThreshold: 45000,
    basePrice: 28000,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-6',
    name: 'Bawang Putih Honan',
    category: 'Bumbu Dapur',
    unit: 'kg',
    minPriceThreshold: 20000,
    maxPriceThreshold: 48000,
    basePrice: 35000,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-7',
    name: 'Daging Sapi Fresh (Paha Depan)',
    category: 'Daging & Unggas',
    unit: 'kg',
    minPriceThreshold: 100000,
    maxPriceThreshold: 150000,
    basePrice: 125000,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-8',
    name: 'Daging Ayam Ras',
    category: 'Daging & Unggas',
    unit: 'kg',
    minPriceThreshold: 25000,
    maxPriceThreshold: 42000,
    basePrice: 34000,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-9',
    name: 'Telur Ayam Ras',
    category: 'Daging & Unggas',
    unit: 'kg',
    minPriceThreshold: 22000,
    maxPriceThreshold: 34000,
    basePrice: 27500,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-10',
    name: 'Minyak Goreng Sawit Kemasan',
    category: 'Minyak & Gula',
    unit: 'liter',
    minPriceThreshold: 13500,
    maxPriceThreshold: 22000,
    basePrice: 16500,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-11',
    name: 'Gula Pasir Kristal Putih',
    category: 'Minyak & Gula',
    unit: 'kg',
    minPriceThreshold: 13000,
    maxPriceThreshold: 20000,
    basePrice: 17200,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'cmd-12',
    name: 'Tepung Terigu Protein Sedang',
    category: 'Sayuran & Lainnya',
    unit: 'kg',
    minPriceThreshold: 9000,
    maxPriceThreshold: 15000,
    basePrice: 11500,
    createdAt: new Date().toISOString(),
  },
];

// Helper to generate seed surveys across markets
export function generateSeedSurveys(): PriceSurvey[] {
  const surveys: PriceSurvey[] = [];
  let idCounter = 1;

  INITIAL_COMMODITIES.forEach((cmd) => {
    INITIAL_MARKETS.forEach((mkt, idx) => {
      // Vary price slightly per market
      const variationFactor = 1 + (idx - 2) * 0.02 + (Math.sin(idCounter) * 0.015);
      const price = Math.round((cmd.basePrice * variationFactor) / 100) * 100;
      const prevPrice = Math.round((price * (1 + (Math.cos(idCounter) * 0.03))) / 100) * 100;
      const changeAmount = price - prevPrice;
      const changePercent = Number(((changeAmount / prevPrice) * 100).toFixed(1));

      surveys.push({
        id: `srv-${idCounter++}`,
        marketId: mkt.id,
        marketName: mkt.name,
        district: mkt.district,
        commodityId: cmd.id,
        commodityName: cmd.name,
        category: cmd.category,
        unit: cmd.unit,
        surveyorId: `usr-${(idx % 3) + 1}`,
        surveyorName: idx % 2 === 0 ? 'Budi Santoso (Petugas Lapangan)' : 'Dewi Lestari (Petugas Lapangan)',
        price: price,
        previousPrice: prevPrice,
        changePercent: changePercent,
        stockStatus: idx === 1 ? 'Melimpah' : idx === 3 ? 'Terbatas' : 'Cukup',
        surveyDate: `2026-07-${String(10 + (idx % 15)).padStart(2, '0')}`,
        status: 'APPROVED',
        isVerified: true,
        createdAt: `2026-07-${String(10 + (idx % 15)).padStart(2, '0')}T08:00:00.000Z`,
        photoUrl: `https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80`,
      });
    });
  });

  // Add 2 initial sample PENDING surveys for Admin approval testing
  const sampleMkt = INITIAL_MARKETS[0];
  const sampleCmd1 = INITIAL_COMMODITIES[3]; // Cabai Merah Besar
  const sampleCmd2 = INITIAL_COMMODITIES[4]; // Bawang Merah

  surveys.unshift(
    {
      id: `srv-pending-1`,
      marketId: sampleMkt.id,
      marketName: sampleMkt.name,
      district: sampleMkt.district,
      commodityId: sampleCmd1.id,
      commodityName: sampleCmd1.name,
      category: sampleCmd1.category,
      unit: sampleCmd1.unit,
      surveyorId: 'usr-3',
      surveyorName: 'Budi Santoso (Petugas Lapangan)',
      price: 42000,
      previousPrice: 38000,
      changePercent: 10.5,
      stockStatus: 'Terbatas',
      notes: 'Laporan kenaikan harga pasokan dari distributor pasar utama.',
      surveyDate: '2026-07-28',
      status: 'PENDING',
      isVerified: false,
      createdAt: '2026-07-28T10:00:00.000Z',
      photoUrl: 'https://images.unsplash.com/photo-1588880331179-bc9b93a8cb5e?auto=format&fit=crop&w=400&q=80',
    },
    {
      id: `srv-pending-2`,
      marketId: INITIAL_MARKETS[1].id,
      marketName: INITIAL_MARKETS[1].name,
      district: INITIAL_MARKETS[1].district,
      commodityId: sampleCmd2.id,
      commodityName: sampleCmd2.name,
      category: sampleCmd2.category,
      unit: sampleCmd2.unit,
      surveyorId: 'usr-4',
      surveyorName: 'Dewi Lestari (Petugas Lapangan)',
      price: 29500,
      previousPrice: 28000,
      changePercent: 5.4,
      stockStatus: 'Cukup',
      notes: 'Pantauan lapangan rutin pagi hari.',
      surveyDate: '2026-07-29',
      status: 'PENDING',
      isVerified: false,
      createdAt: '2026-07-29T09:30:00.000Z',
      photoUrl: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cf?auto=format&fit=crop&w=400&q=80',
    }
  );

  return surveys;
}

// Generate 14-day trend points
export function generateTrendHistory(): TrendDataPoint[] {
  const dates: TrendDataPoint[] = [];
  const now = new Date();

  for (let i = 13; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const formattedDate = `${d.getDate()}/${d.getMonth() + 1}`;

    const point: TrendDataPoint = {
      date: dateStr,
      formattedDate,
      'Beras Medium': Math.round((12500 + Math.sin(i) * 200 + i * 30) / 100) * 100,
      'Cabai Rawit Merah': Math.round((55000 + Math.sin(i * 0.8) * 6000 + i * 400) / 100) * 100,
      'Bawang Merah': Math.round((29000 - Math.cos(i) * 1500) / 100) * 100,
      'Daging Ayam Ras': Math.round((33000 + Math.sin(i * 1.2) * 1200) / 100) * 100,
      'Minyak Goreng Sawit Kemasan': Math.round((16200 + (i % 3) * 100) / 100) * 100,
      'Gula Pasir Kristal Putih': Math.round((17000 + i * 20) / 100) * 100,
    };

    dates.push(point);
  }

  return dates;
}

export const INITIAL_USERS = [
  {
    id: 'usr-admin-1',
    email: 'admin1@pantauharga.go.id',
    password: 'admin123password',
    name: 'Bambang S. (Admin 1 Utama)',
    nip: '197508121998031001',
    assignedDistrict: 'Kabupaten Boalemo',
    workLocation: 'SPPG (Satuan Pelayanan Pemenuhan Gizi)',
    role: 'ADMIN_1' as const,
    isAuthorized: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr-admin-2',
    email: 'admin2@pantauharga.go.id',
    password: 'admin234password',
    name: 'Siti R. (Admin 2 Pengawas)',
    nip: '198004152003122002',
    assignedDistrict: 'Kabupaten Boalemo',
    workLocation: 'SPPG (Satuan Pelayanan Pemenuhan Gizi)',
    role: 'ADMIN_2' as const,
    isAuthorized: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr-petugas-1',
    email: 'budi.santoso@pantauharga.go.id',
    password: 'petugas123password',
    name: 'Budi Santoso',
    nip: '198501122010011001',
    assignedDistrict: 'Kecamatan Tilamuta',
    workLocation: 'SPPG (Satuan Pelayanan Pemenuhan Gizi)',
    role: 'PETUGAS' as const,
    isAuthorized: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr-petugas-2',
    email: 'dewi.lestari@pantauharga.go.id',
    password: 'petugas123password',
    name: 'Dewi Lestari',
    nip: '198903152014022003',
    assignedDistrict: 'Kecamatan Wonosari',
    workLocation: 'SPPG (Satuan Pelayanan Pemenuhan Gizi)',
    role: 'PETUGAS' as const,
    isAuthorized: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'usr-petugas-3',
    email: 'ahmad.fauzi@pantauharga.go.id',
    password: 'petugas123password',
    name: 'Ahmad Fauzi',
    nip: '199107222016031002',
    assignedDistrict: 'Kecamatan Dulupi',
    workLocation: 'SPPG (Satuan Pelayanan Pemenuhan Gizi)',
    role: 'PETUGAS' as const,
    isAuthorized: false, // Menunggu persetujuan / izin dari Admin 1 / Admin 2
    createdAt: new Date().toISOString(),
  },
];

export const INITIAL_AUDIT_LOGS = [
  {
    id: 'log-001',
    userId: 'usr-petugas-1',
    userEmail: 'budi.santoso@pantauharga.go.id',
    userName: 'Budi Santoso',
    userRole: 'PETUGAS',
    actionType: 'INPUT_SURVEY' as const,
    actionDetails: 'Menginput survei harga Beras Medium sebesar Rp 14.500/kg di Pasar Sentral Induk',
    targetMarket: 'Pasar Sentral Induk',
    targetCommodity: 'Beras Medium',
    priceRecorded: 14500,
    ipAddress: '180.252.12.88',
    createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: 'log-002',
    userId: 'usr-petugas-2',
    userEmail: 'dewi.lestari@pantauharga.go.id',
    userName: 'Dewi Lestari',
    userRole: 'PETUGAS',
    actionType: 'INPUT_SURVEY' as const,
    actionDetails: 'Menginput survei harga Cabai Rawit Merah sebesar Rp 72.000/kg di Pasar Tradisional Wonoasri',
    targetMarket: 'Pasar Tradisional Wonoasri',
    targetCommodity: 'Cabai Rawit Merah',
    priceRecorded: 72000,
    ipAddress: '180.252.44.12',
    createdAt: new Date(Date.now() - 1000 * 60 * 120).toISOString(),
  },
  {
    id: 'log-003',
    userId: 'usr-admin-1',
    userEmail: 'admin1@pantauharga.go.id',
    userName: 'Bambang S. (Admin 1 Utama)',
    userRole: 'ADMIN_1',
    actionType: 'UPDATE_USER_PERMISSIONS' as const,
    actionDetails: 'Memberikan izin resmi survei lapangan kepada akun Budi Santoso (budi.santoso@pantauharga.go.id)',
    ipAddress: '180.252.100.1',
    createdAt: new Date(Date.now() - 1000 * 60 * 300).toISOString(),
  },
];

export const SUPABASE_SQL_SCRIPT = `-- ============================================================
-- SKRIP DATABASE SUPABASE UNTUK APLIKASI "PANTAU HARGA"
-- Sistem Pemantauan & Input Hasil Survei Harga Bahan Pokok
-- Dilengkapi Tabel Log Audit Aktivitas Petugas & RLS
-- ============================================================

-- 1. Tabel Profil Pengguna & Otorisasi Admin (user_profiles)
CREATE TABLE IF NOT EXISTS public.user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(150) UNIQUE NOT NULL,
  password VARCHAR(255) DEFAULT 'admin123', -- Kolom Kata Sandi Pengguna
  name VARCHAR(100) NOT NULL,
  nip VARCHAR(30),
  assigned_district VARCHAR(100),
  role VARCHAR(20) NOT NULL DEFAULT 'PETUGAS', -- 'ADMIN_1', 'ADMIN_2', 'PETUGAS'
  is_authorized BOOLEAN DEFAULT FALSE, -- Hanya pengguna yang disetujui Admin 1 / Admin 2 yang bisa input survei
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Migrasi jika tabel user_profiles sudah dibuat sebelumnya di Supabase
ALTER TABLE public.user_profiles ADD COLUMN IF NOT EXISTS password VARCHAR(255) DEFAULT 'admin123';

-- 2. Tabel Pasar (markets)
CREATE TABLE IF NOT EXISTS public.markets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  district VARCHAR(100) NOT NULL,
  address TEXT,
  latitude NUMERIC(10,8),
  longitude NUMERIC(11,8),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 3. Tabel Komoditas (commodities)
CREATE TABLE IF NOT EXISTS public.commodities (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  category VARCHAR(50) NOT NULL, -- Sembako, Bumbu Dapur, Daging & Unggas, Minyak & Gula, Sayuran & Lainnya
  unit VARCHAR(20) NOT NULL, -- kg, liter, ikat, dll
  min_price_threshold NUMERIC DEFAULT 0,
  max_price_threshold NUMERIC DEFAULT 1000000,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Tabel Survei Harga (price_surveys)
CREATE TABLE IF NOT EXISTS public.price_surveys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  market_id UUID REFERENCES public.markets(id) ON DELETE CASCADE,
  commodity_id UUID REFERENCES public.commodities(id) ON DELETE CASCADE,
  surveyor_id UUID REFERENCES public.user_profiles(id),
  surveyor_name VARCHAR(100),
  price NUMERIC NOT NULL,
  photo_url TEXT,
  stock_status VARCHAR(50) DEFAULT 'Cukup',
  notes TEXT,
  is_verified BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Tabel Log Audit Aktivitas Petugas (audit_logs)
CREATE TABLE IF NOT EXISTS public.audit_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES public.user_profiles(id) ON DELETE SET NULL,
  user_email VARCHAR(150) NOT NULL,
  user_name VARCHAR(100) NOT NULL,
  user_role VARCHAR(20) NOT NULL DEFAULT 'PETUGAS',
  action_type VARCHAR(50) NOT NULL, -- 'INPUT_SURVEY', 'UPDATE_PRICE', 'VERIFY_SURVEY', 'UPDATE_USER_PERMISSIONS', 'LOGIN'
  action_details TEXT NOT NULL,
  target_market VARCHAR(100),
  target_commodity VARCHAR(100),
  price_recorded NUMERIC,
  ip_address VARCHAR(45),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Index untuk mempercepat query log audit berdasarkan rentang waktu dan pengguna
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON public.audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_email ON public.audit_logs(user_email);

-- 6. Trigger Otomatis Log Audit Aktivitas Setiap Input/Perubahan Survei Harga
CREATE OR REPLACE FUNCTION public.fn_log_survey_activity()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.audit_logs (
    user_id,
    user_email,
    user_name,
    user_role,
    action_type,
    action_details,
    target_market,
    target_commodity,
    price_recorded,
    created_at
  )
  VALUES (
    NEW.surveyor_id,
    COALESCE((SELECT email FROM public.user_profiles WHERE id = NEW.surveyor_id), 'petugas@pantauharga.go.id'),
    COALESCE(NEW.surveyor_name, 'Petugas Lapangan'),
    'PETUGAS',
    'INPUT_SURVEY',
    CONCAT('Input hasil survei harga sebesar Rp ', NEW.price, ' (Stok: ', NEW.stock_status, ')'),
    (SELECT name FROM public.markets WHERE id = NEW.market_id),
    (SELECT name FROM public.commodities WHERE id = NEW.commodity_id),
    NEW.price,
    NOW()
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_audit_price_survey ON public.price_surveys;
CREATE TRIGGER trg_audit_price_survey
AFTER INSERT ON public.price_surveys
FOR EACH ROW EXECUTE FUNCTION public.fn_log_survey_activity();

-- 7. Aktifkan Supabase Realtime Engine
ALTER PUBLICATION supabase_realtime ADD TABLE price_surveys;
ALTER PUBLICATION supabase_realtime ADD TABLE audit_logs;

-- 8. Kebijakan Keamanan Row Level Security (RLS)
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.markets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.commodities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.price_surveys ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- Hak Akses PUBLIK (Tanpa Login):
CREATE POLICY "Publik dapat membaca data pasar" ON public.markets FOR SELECT USING (true);
CREATE POLICY "Publik dapat membaca data komoditas" ON public.commodities FOR SELECT USING (true);
CREATE POLICY "Publik dapat membaca hasil survei harga" ON public.price_surveys FOR SELECT USING (true);
CREATE POLICY "Publik dan Admin dapat membaca log audit" ON public.audit_logs FOR SELECT USING (true);

-- Hak Akses PETUGAS (Dengan Login & Izin Admin):
CREATE POLICY "Pengguna terotorisasi dapat menambah survei" ON public.price_surveys 
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE user_profiles.id = auth.uid()
      AND user_profiles.is_authorized = TRUE
  )
);

CREATE POLICY "Pengguna terotorisasi dapat membuat log audit" ON public.audit_logs
FOR INSERT WITH CHECK (true);

-- Hak Akses ADMIN (Admin 1 & Admin 2):
CREATE POLICY "Admin dapat mengelola seluruh pengguna" ON public.user_profiles
FOR ALL USING (
  EXISTS (
    SELECT 1 FROM public.user_profiles
    WHERE user_profiles.id = auth.uid()
      AND user_profiles.role IN ('ADMIN_1', 'ADMIN_2')
  )
);

-- 9. SEED DATA AWAL PENGGUNA (Admin 1, Admin 2 & Petugas)
INSERT INTO public.user_profiles (email, password, name, nip, assigned_district, role, is_authorized) VALUES
('admin1@pantauharga.go.id', 'admin123', 'Bambang S. (Admin 1 Utama)', '197508121998031001', 'Kabupaten Pusat', 'ADMIN_1', TRUE),
('admin2@pantauharga.go.id', 'admin123', 'Siti R. (Admin 2 Pengawas)', '198004152003122002', 'Kabupaten Pusat', 'ADMIN_2', TRUE),
('budi.santoso@pantauharga.go.id', 'admin123', 'Budi Santoso', '198501122010011001', 'Kecamatan Kota', 'PETUGAS', TRUE),
('dewi.lestari@pantauharga.go.id', 'admin123', 'Dewi Lestari', '198903152014022003', 'Kecamatan Wonoasri', 'PETUGAS', TRUE),
('ahmad.fauzi@pantauharga.go.id', 'admin123', 'Ahmad Fauzi', '199107222016031002', 'Kecamatan Dolopo', 'PETUGAS', FALSE)
ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password;

-- 10. SEED DATA AWAL PASAR
INSERT INTO public.markets (name, district, address, latitude, longitude) VALUES
('Pasar Sentral Induk', 'Kecamatan Kota', 'Jl. Merdeka No. 45, Pusat Kota', -7.6298, 111.5239),
('Pasar Tradisional Wonoasri', 'Kecamatan Wonoasri', 'Jl. Raya Madiun-Surabaya Km 12', -7.5812, 111.6012),
('Pasar Baru Caruban', 'Kecamatan Mejayan', 'Jl. Panglima Sudirman No. 88', -7.5489, 111.6521),
('Pasar Legi Dolopo', 'Kecamatan Dolopo', 'Jl. Raya Ponorogo-Madiun No. 12', -7.7210, 111.5120),
('Pasar Pagi Jiwan', 'Kecamatan Jiwan', 'Jl. Solo-Madiun No. 34', -7.6180, 111.4890);

-- 11. SEED DATA AWAL KOMODITAS
INSERT INTO public.commodities (name, category, unit, min_price_threshold, max_price_threshold) VALUES
('Beras Medium', 'Sembako', 'kg', 10000, 16000),
('Beras Premium', 'Sembako', 'kg', 13000, 18500),
('Cabai Rawit Merah', 'Bumbu Dapur', 'kg', 20000, 85000),
('Cabai Merah Besar', 'Bumbu Dapur', 'kg', 18000, 60000),
('Bawang Merah', 'Bumbu Dapur', 'kg', 15000, 45000),
('Bawang Putih Honan', 'Bumbu Dapur', 'kg', 20000, 48000),
('Daging Sapi Fresh', 'Daging & Unggas', 'kg', 100000, 150000),
('Daging Ayam Ras', 'Daging & Unggas', 'kg', 25000, 42000),
('Telur Ayam Ras', 'Daging & Unggas', 'kg', 22000, 34000),
('Minyak Goreng Sawit', 'Minyak & Gula', 'liter', 13500, 22000),
('Gula Pasir Kristal Putih', 'Minyak & Gula', 'kg', 13000, 20000);

-- 12. SEED DATA LOG AUDIT AWAL
INSERT INTO public.audit_logs (user_email, user_name, user_role, action_type, action_details, target_market, target_commodity, price_recorded) VALUES
('budi.santoso@pantauharga.go.id', 'Budi Santoso', 'PETUGAS', 'INPUT_SURVEY', 'Menginput survei harga Beras Medium sebesar Rp 14.500/kg di Pasar Sentral Induk', 'Pasar Sentral Induk', 'Beras Medium', 14500),
('dewi.lestari@pantauharga.go.id', 'Dewi Lestari', 'PETUGAS', 'INPUT_SURVEY', 'Menginput survei harga Cabai Rawit Merah sebesar Rp 72.000/kg di Pasar Tradisional Wonoasri', 'Pasar Tradisional Wonoasri', 'Cabai Rawit Merah', 72000),
('admin1@pantauharga.go.id', 'Bambang S. (Admin 1 Utama)', 'ADMIN_1', 'UPDATE_USER_PERMISSIONS', 'Memberikan izin resmi survei lapangan kepada Budi Santoso', NULL, NULL, NULL);
`;


