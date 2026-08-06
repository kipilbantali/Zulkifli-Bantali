import 'dotenv/config';
import express, { Request, Response } from 'express';
import path from 'path';
import { GoogleGenAI } from '@google/genai';
import {
  INITIAL_MARKETS,
  INITIAL_COMMODITIES,
  INITIAL_USERS,
  INITIAL_AUDIT_LOGS,
  generateSeedSurveys,
  generateTrendHistory,
} from './src/data/mockData';
import {
  Market,
  Commodity,
  PriceSurvey,
  CommodityPriceSummary,
  MatrixRow,
  TrendDataPoint,
  UserProfile,
  AuditLog,
} from './src/types';
import {
  isSupabaseConfigured,
  dbFetchMarkets,
  dbInsertMarket,
  dbUpdateMarket,
  dbDeleteMarket,
  dbFetchCommodities,
  dbInsertCommodity,
  dbUpdateCommodity,
  dbDeleteCommodity,
  dbFetchUsers,
  dbInsertUser,
  dbUpdateUser,
  dbDeleteUser,
  dbFetchSurveys,
  dbInsertSurvey,
  dbUpdateSurveyStatus,
  dbFetchAuditLogs,
  dbInsertAuditLog,
  dbCleanupOldPhotos,
} from './src/lib/serverSupabase';

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Middleware to ensure database state is synchronized before serving any request
app.use(async (req, res, next) => {
  try {
    await getSyncPromise();
  } catch (err) {
    console.error('Error ensuring Supabase state sync:', err);
  }
  next();
});

// Application data state with initial fallback defaults
let marketsState: Market[] = [...INITIAL_MARKETS];
let commoditiesState: Commodity[] = [...INITIAL_COMMODITIES];
let surveysState: PriceSurvey[] = generateSeedSurveys();
let trendHistoryState: TrendDataPoint[] = generateTrendHistory();
let usersState: UserProfile[] = [...INITIAL_USERS];
let auditLogsState: AuditLog[] = [...INITIAL_AUDIT_LOGS];

let lastSyncTime = 0;
let syncPromise: Promise<void> | null = null;
let hasRunCleanup = false;

// State sync function with Supabase database
async function syncStateFromSupabase() {
  if (!isSupabaseConfigured) return;
  try {
    const dbMarkets = await dbFetchMarkets();
    if (dbMarkets && dbMarkets.length > 0) {
      marketsState = dbMarkets;
    }

    const dbCommodities = await dbFetchCommodities();
    if (dbCommodities && dbCommodities.length > 0) {
      commoditiesState = dbCommodities;
    }

    const dbUsers = await dbFetchUsers();
    if (dbUsers && dbUsers.length > 0) {
      usersState = dbUsers;
    }

    const dbSurveys = await dbFetchSurveys(marketsState, commoditiesState);
    if (dbSurveys && dbSurveys.length > 0) {
      surveysState = dbSurveys;
    }

    const dbLogs = await dbFetchAuditLogs();
    if (dbLogs && dbLogs.length > 0) {
      auditLogsState = dbLogs;
    }
    lastSyncTime = Date.now();
  } catch (err) {
    console.error('Error syncing state from Supabase:', err);
  } finally {
    syncPromise = null;
  }
}

// Auto Photo Cleanup Lifecycle Policy (Delete/fallback photos older than 90 days)
async function runLifecyclePhotoCleanup() {
  const ninetyDaysAgo = new Date();
  ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);
  const cutoffDate = ninetyDaysAgo.toISOString().split('T')[0];

  let cleanedCount = 0;
  const placeholderPhoto = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';

  surveysState = surveysState.map((srv) => {
    if (srv.surveyDate && srv.surveyDate < cutoffDate) {
      if (srv.photoUrl && srv.photoUrl !== placeholderPhoto) {
        cleanedCount++;
        return { ...srv, photoUrl: placeholderPhoto };
      }
    }
    return srv;
  });

  if (isSupabaseConfigured) {
    try {
      await dbCleanupOldPhotos(cutoffDate);
    } catch (err) {
      console.error('Error executing DB photo lifecycle cleanup:', err);
    }
  }

  if (cleanedCount > 0) {
    console.log(`[Lifecycle Policy] Cleaned up ${cleanedCount} old photos older than 90 days (Cutoff: ${cutoffDate}).`);
  }
}

// Ensure database state is synchronized, with caching for performance (e.g. 5 seconds)
function getSyncPromise(force = false) {
  if (!isSupabaseConfigured) {
    return Promise.resolve();
  }

  const cacheDuration = 5000; // 5 seconds cache
  const isExpired = Date.now() - lastSyncTime > cacheDuration;

  if (force || lastSyncTime === 0 || isExpired) {
    if (!syncPromise) {
      syncPromise = syncStateFromSupabase().then(() => {
        if (!hasRunCleanup) {
          hasRunCleanup = true;
          return runLifecyclePhotoCleanup();
        }
      }).catch((err) => {
        console.error('Error during automatic state sync:', err);
      });
    }
    return syncPromise;
  }

  return Promise.resolve();
}

// Initial state sync on startup (and cleanup)
getSyncPromise().catch(() => {});

// Periodic background sync and photo cleanup (only if NOT running in serverless environment)
if (!process.env.VERCEL) {
  setInterval(() => {
    syncStateFromSupabase().catch(() => {});
  }, 10000);

  setInterval(() => {
    runLifecyclePhotoCleanup().catch(() => {});
  }, 12 * 60 * 60 * 1000);
}

// Helper to resolve request actor dynamically per device / request header
function getActorFromReq(req: Request) {
  const userId = (req.headers['x-user-id'] as string) || (req.query?.userId as string) || req.body?.userId;
  const userEmail = (req.headers['x-user-email'] as string) || (req.query?.userEmail as string) || req.body?.userEmail || req.body?.surveyorEmail;
  if (userId) {
    const found = usersState.find((u) => u.id === userId);
    if (found) {
      const { password, ...withoutPassword } = found;
      return withoutPassword;
    }
  }
  if (userEmail) {
    const found = usersState.find((u) => u.email.toLowerCase() === userEmail.trim().toLowerCase());
    if (found) {
      const { password, ...withoutPassword } = found;
      return withoutPassword;
    }
  }
  return null;
}


// EventEmitter or SSE clients array for live real-time price broadcast
const sseClients: Response[] = [];

function broadcastRealtimeUpdate(type: string, data: any) {
  const payload = `data: ${JSON.stringify({ type, data, timestamp: new Date().toISOString() })}\n\n`;
  sseClients.forEach((client) => {
    try {
      client.write(payload);
    } catch (e) {
      // client disconnected
    }
  });
}

// Helper to compute commodity price summaries
function computeCommoditySummaries(month?: string, year?: string): CommodityPriceSummary[] {
  return commoditiesState.map((cmd) => {
    // Filter surveys for this commodity (only APPROVED surveys)
    const cmdSurveys = surveysState.filter(
      (s) => {
        const isApproved = s.status === 'APPROVED' || (s.isVerified && s.status !== 'PENDING' && s.status !== 'REJECTED');
        if (!isApproved) return false;
        if (s.commodityId !== cmd.id) return false;
        if (s.surveyDate) {
          const [sYear, sMonth] = s.surveyDate.split('-');
          if (year && sYear !== year) return false;
          if (month && sMonth !== month) return false;
        }
        return true;
      }
    );

    if (cmdSurveys.length === 0) {
      return {
        commodityId: cmd.id,
        commodityName: cmd.name,
        category: cmd.category,
        unit: cmd.unit,
        avgPrice: cmd.basePrice,
        prevAvgPrice: cmd.basePrice,
        changeAmount: 0,
        changePercent: 0,
        status: 'STABIL',
        lowestPrice: cmd.basePrice,
        lowestMarketName: 'Pasar Sentral',
        highestPrice: cmd.basePrice,
        highestMarketName: 'Pasar Sentral',
        minThreshold: cmd.minPriceThreshold,
        maxThreshold: cmd.maxPriceThreshold,
        alertLevel: 'NORMAL',
        surveyCount: 0,
        lastUpdated: new Date().toISOString(),
      };
    }

    const prices = cmdSurveys.map((s) => s.price);
    const avgPrice = Math.round(prices.reduce((a, b) => a + b, 0) / prices.length);
    
    // Average previous price
    const prevPrices = cmdSurveys.map((s) => s.previousPrice || s.price);
    const prevAvgPrice = Math.round(prevPrices.reduce((a, b) => a + b, 0) / prevPrices.length);

    const changeAmount = avgPrice - prevAvgPrice;
    const changePercent = prevAvgPrice > 0 ? Number(((changeAmount / prevAvgPrice) * 100).toFixed(1)) : 0;

    let status: 'NAIK' | 'TURUN' | 'STABIL' = 'STABIL';
    if (changePercent > 0.5) status = 'NAIK';
    else if (changePercent < -0.5) status = 'TURUN';

    // Find lowest & highest price markets
    let lowestPrice = prices[0];
    let lowestMarketName = cmdSurveys[0].marketName;
    let highestPrice = prices[0];
    let highestMarketName = cmdSurveys[0].marketName;

    cmdSurveys.forEach((s) => {
      if (s.price < lowestPrice) {
        lowestPrice = s.price;
        lowestMarketName = s.marketName;
      }
      if (s.price > highestPrice) {
        highestPrice = s.price;
        highestMarketName = s.marketName;
      }
    });

    // Alert level check against min/max threshold
    let alertLevel: 'NORMAL' | 'WASPADA' | 'ANOMALI_TINGGI' = 'NORMAL';
    if (avgPrice > cmd.maxPriceThreshold || avgPrice < cmd.minPriceThreshold) {
      alertLevel = 'ANOMALI_TINGGI';
    } else if (avgPrice > cmd.maxPriceThreshold * 0.9) {
      alertLevel = 'WASPADA';
    }

    const lastUpdated = cmdSurveys.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0].createdAt;

    return {
      commodityId: cmd.id,
      commodityName: cmd.name,
      category: cmd.category,
      unit: cmd.unit,
      avgPrice,
      prevAvgPrice,
      changeAmount,
      changePercent,
      status,
      lowestPrice,
      lowestMarketName,
      highestPrice,
      highestMarketName,
      minThreshold: cmd.minPriceThreshold,
      maxThreshold: cmd.maxPriceThreshold,
      alertLevel,
      surveyCount: cmdSurveys.length,
      lastUpdated,
    };
  });
}

// Matrix mapping: commodity x market grid
function computeMatrixRows(month?: string, year?: string): MatrixRow[] {
  return commoditiesState.map((cmd) => {
    const marketPrices: Record<string, number> = {};
    let lowestPrice = Infinity;
    let lowestMarketId = '';
    let highestPrice = -Infinity;
    let highestMarketId = '';

    marketsState.forEach((mkt) => {
      const match = surveysState.find(
        (s) => {
          const isApproved = s.status === 'APPROVED' || (s.isVerified && s.status !== 'PENDING' && s.status !== 'REJECTED');
          if (!isApproved) return false;
          if (s.commodityId !== cmd.id) return false;
          if (s.marketId !== mkt.id) return false;
          if (s.surveyDate) {
            const [sYear, sMonth] = s.surveyDate.split('-');
            if (year && sYear !== year) return false;
            if (month && sMonth !== month) return false;
          }
          return true;
        }
      );
      const price = match ? match.price : cmd.basePrice;
      marketPrices[mkt.id] = price;

      if (price < lowestPrice) {
        lowestPrice = price;
        lowestMarketId = mkt.id;
      }
      if (price > highestPrice) {
        highestPrice = price;
        highestMarketId = mkt.id;
      }
    });

    const allPrices = Object.values(marketPrices);
    const avgPrice = Math.round(allPrices.reduce((a, b) => a + b, 0) / (allPrices.length || 1));

    return {
      commodityId: cmd.id,
      commodityName: cmd.name,
      category: cmd.category,
      unit: cmd.unit,
      avgPrice,
      marketPrices,
      cheapestMarketId: lowestMarketId,
      mostExpensiveMarketId: highestMarketId,
    };
  });
}

// API Routes

// Realtime SSE endpoint
app.get('/api/stream', (req: Request, res: Response) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders();

  sseClients.push(res);

  req.on('close', () => {
    const idx = sseClients.indexOf(res);
    if (idx !== -1) sseClients.splice(idx, 1);
  });
});

// Authentication Endpoints
app.get('/api/auth/me', (req: Request, res: Response) => {
  const actor = getActorFromReq(req);
  res.json({ success: true, data: actor });
});

app.post('/api/auth/logout', (req: Request, res: Response) => {
  res.json({ success: true, message: 'Berhasil keluar' });
});

app.post('/api/auth/login', async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    res.status(400).json({ success: false, error: 'Email dan kata sandi wajib diisi' });
    return;
  }

  const user = usersState.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (!user || user.password !== password) {
    res.status(401).json({ success: false, error: 'Email atau kata sandi tidak cocok / salah' });
    return;
  }

  // Check user authorization
  if (!user.isAuthorized) {
    res.status(403).json({
      success: false,
      error: 'Akun Anda terdaftar tetapi BELUM DIBERI IZIN / OTORISASI oleh Admin 1 atau Admin 2. Hubungi Admin untuk meminta izin akses.',
    });
    return;
  }

  const { password: _, ...userWithoutPassword } = user;

  // Record login audit log
  const loginAuditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: user.id,
    userEmail: user.email,
    userName: user.name,
    userRole: user.role,
    actionType: 'LOGIN',
    actionDetails: `Pengguna ${user.name} (${user.role}) berhasil masuk ke dalam sistem`,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(loginAuditLog);
  await dbInsertAuditLog(loginAuditLog);

  res.json({ success: true, data: userWithoutPassword });
});

// PUT /api/profile/update (Update profile details: name, nip, work location)
app.put('/api/profile/update', async (req: Request, res: Response) => {
  const { userId, name, nip, workLocation } = req.body;
  if (!userId) {
    res.status(400).json({ success: false, error: 'User ID wajib disertakan' });
    return;
  }

  const userIdx = usersState.findIndex((u) => u.id === userId);
  if (userIdx === -1) {
    res.status(404).json({ success: false, error: 'Pengguna tidak ditemukan' });
    return;
  }

  if (name) usersState[userIdx].name = name.trim();
  if (nip !== undefined) usersState[userIdx].nip = nip.trim();
  if (workLocation !== undefined) {
    usersState[userIdx].workLocation = workLocation.trim();
    usersState[userIdx].assignedDistrict = workLocation.trim();
  }

  const { password: _, ...userWithoutPassword } = usersState[userIdx];

  // Record Audit Log
  const auditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: userWithoutPassword.id,
    userEmail: userWithoutPassword.email,
    userName: userWithoutPassword.name,
    userRole: userWithoutPassword.role,
    actionType: 'UPDATE_USER_PERMISSIONS',
    actionDetails: `Pengguna ${userWithoutPassword.name} memperbarui profil (Lokasi Kerja: ${workLocation || 'SPPG'})`,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(auditLog);

  await dbUpdateUser(userId, { name, nip, workLocation });
  await dbInsertAuditLog(auditLog);
  await syncStateFromSupabase();

  res.json({ success: true, data: userWithoutPassword, message: 'Profil berhasil diperbarui' });
});

// PUT /api/profile/change-password (Change password)
app.put('/api/profile/change-password', async (req: Request, res: Response) => {
  const { userId, currentPassword, newPassword } = req.body;
  if (!userId || !currentPassword || !newPassword) {
    res.status(400).json({ success: false, error: 'Semua field kata sandi wajib diisi' });
    return;
  }

  if (newPassword.length < 6) {
    res.status(400).json({ success: false, error: 'Kata sandi baru minimal 6 karakter' });
    return;
  }

  const userIdx = usersState.findIndex((u) => u.id === userId);
  if (userIdx === -1) {
    res.status(404).json({ success: false, error: 'Pengguna tidak ditemukan' });
    return;
  }

  if (usersState[userIdx].password !== currentPassword) {
    res.status(400).json({ success: false, error: 'Kata sandi saat ini tidak cocok / salah' });
    return;
  }

  usersState[userIdx].password = newPassword;

  const { password: _, ...userWithoutPassword } = usersState[userIdx];

  // Record Audit Log
  const auditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: userWithoutPassword.id,
    userEmail: userWithoutPassword.email,
    userName: userWithoutPassword.name,
    userRole: userWithoutPassword.role,
    actionType: 'UPDATE_USER_PERMISSIONS',
    actionDetails: `Pengguna ${userWithoutPassword.name} berhasil mengubah kata sandi akun`,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(auditLog);

  await dbUpdateUser(userId, { password: newPassword });
  await dbInsertAuditLog(auditLog);
  await syncStateFromSupabase();

  res.json({ success: true, message: 'Kata sandi berhasil diperbarui' });
});

// GET /api/audit-logs
app.get('/api/audit-logs', (req: Request, res: Response) => {
  res.json({ success: true, data: auditLogsState });
});

// POST /api/admin/cleanup-photos (Manual run of the auto-cleanup photo policy)
app.post('/api/admin/cleanup-photos', async (req: Request, res: Response) => {
  try {
    await runLifecyclePhotoCleanup();
    res.json({ success: true, message: 'Kebijakan siklus penghapusan otomatis foto (>90 hari) berhasil dijalankan!' });
  } catch (err: any) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// User Management Endpoints
// GET /api/users
app.get('/api/users', (req: Request, res: Response) => {
  const sanitizedUsers = usersState.map(({ password, ...u }) => u);
  res.json({ success: true, data: sanitizedUsers });
});

// POST /api/users (Add new user by Admin)
app.post('/api/users', async (req: Request, res: Response) => {
  const { email, password, name, nip, assignedDistrict, role, isAuthorized } = req.body;
  if (!email || !password || !name) {
    res.status(400).json({ success: false, error: 'Email, kata sandi, dan nama pengguna wajib diisi' });
    return;
  }

  const existing = usersState.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  if (existing) {
    res.status(400).json({ success: false, error: 'Pengguna dengan email ini sudah terdaftar' });
    return;
  }

  const newUser = {
    id: `usr-${Date.now()}`,
    email: email.trim().toLowerCase(),
    password,
    name,
    nip: nip || '',
    assignedDistrict: assignedDistrict || 'Kabupaten Pusat',
    workLocation: assignedDistrict || 'SPPG (Satuan Pelayanan Pemenuhan Gizi)',
    role: role || 'PETUGAS',
    isAuthorized: isAuthorized !== undefined ? Boolean(isAuthorized) : true,
    createdAt: new Date().toISOString(),
  };

  usersState.push(newUser);
  await dbInsertUser(newUser);
  await syncStateFromSupabase();

  const { password: _, ...userWithoutPassword } = newUser;
  res.json({ success: true, data: userWithoutPassword });
});

// PUT /api/users/:id/authorize (Toggle/update permission status by Admin)
app.put('/api/users/:id/authorize', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { isAuthorized, role } = req.body;

  const userIndex = usersState.findIndex((u) => u.id === id);
  if (userIndex === -1) {
    res.status(404).json({ success: false, error: 'Pengguna tidak ditemukan' });
    return;
  }

  const userToUpdate = usersState[userIndex];
  if (userToUpdate.role === 'ADMIN_1') {
    if (isAuthorized === false) {
      res.status(400).json({ success: false, error: 'Akses ditolak: Akun Admin 1 Utama tidak dapat dibekukan.' });
      return;
    }
    if (role && role !== 'ADMIN_1') {
      res.status(400).json({ success: false, error: 'Akses ditolak: Role Admin 1 Utama tidak dapat diubah.' });
      return;
    }
  }

  if (isAuthorized !== undefined) {
    usersState[userIndex].isAuthorized = Boolean(isAuthorized);
  }
  if (role) {
    usersState[userIndex].role = role;
  }

  const { password: _, ...userWithoutPassword } = usersState[userIndex];
  // Record audit log for permission update
  const actor = getActorFromReq(req);
  const adminName = actor?.name || 'Admin';
  const adminEmail = actor?.email || 'admin@pantauharga.go.id';
  const adminRole = actor?.role || 'ADMIN_1';
  const statusTxt = userWithoutPassword.isAuthorized ? 'MEMBERIKAN IZIN' : 'MEMBEKUKAN IZIN';

  const permAuditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actor?.id,
    userEmail: adminEmail,
    userName: adminName,
    userRole: adminRole,
    actionType: 'UPDATE_USER_PERMISSIONS',
    actionDetails: `${adminName} (${adminRole}) ${statusTxt} survei lapangan untuk akun ${userWithoutPassword.name} (${userWithoutPassword.email})`,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(permAuditLog);

  await dbUpdateUser(id, { isAuthorized, role, email: userWithoutPassword.email });
  await dbInsertAuditLog(permAuditLog);
  await syncStateFromSupabase();

  res.json({ success: true, data: userWithoutPassword });
});

// DELETE /api/users/:id (Delete user by Admin)
app.delete('/api/users/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const userToDelete = usersState.find((u) => u.id === id);

  if (!userToDelete) {
    res.status(404).json({ success: false, error: 'Pengguna tidak ditemukan' });
    return;
  }

  // Protect Admin 1 from accidental deletion
  if (userToDelete.role === 'ADMIN_1') {
    res.status(400).json({ success: false, error: 'Admin 1 Utama tidak dapat dihapus' });
    return;
  }

  usersState = usersState.filter((u) => u.id !== id);
  await dbDeleteUser(id, userToDelete.email);
  await syncStateFromSupabase();

  res.json({ success: true, message: 'Pengguna berhasil dihapus' });
});


// GET /api/markets
app.get('/api/markets', (req: Request, res: Response) => {
  res.json({ success: true, data: marketsState });
});

// POST /api/markets (Add Target Market Location)
app.post('/api/markets', async (req: Request, res: Response) => {
  const { name, district, address, latitude, longitude } = req.body;
  if (!name || !district) {
    res.status(400).json({ success: false, error: 'Nama pasar dan kecamatan wajib diisi' });
    return;
  }
  const newMarket: Market = {
    id: `mkt-${Date.now()}`,
    name,
    district,
    address: address || '',
    latitude: Number(latitude) || -7.6298,
    longitude: Number(longitude) || 111.5239,
    createdAt: new Date().toISOString(),
  };
  marketsState.push(newMarket);

  // Audit log entry
  const actor = getActorFromReq(req);
  const actorName = actor?.name || 'Admin';
  const actorEmail = actor?.email || 'admin@pantauharga.go.id';
  const actorRole = actor?.role || 'ADMIN_1';
  const marketAuditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actor?.id,
    userEmail: actorEmail,
    userName: actorName,
    userRole: actorRole,
    actionType: 'UPDATE_USER_PERMISSIONS',
    actionDetails: `${actorName} (${actorRole}) menambahkan lokasi target pasar baru: ${name} (${district})`,
    targetMarket: name,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(marketAuditLog);

  const dbMkt = await dbInsertMarket(newMarket);
  if (dbMkt) newMarket.id = dbMkt.id;
  await dbInsertAuditLog(marketAuditLog);
  await syncStateFromSupabase();

  broadcastRealtimeUpdate('NEW_MARKET', newMarket);
  res.json({ success: true, data: newMarket });
});

// PUT /api/markets/:id (Edit Target Market Location)
app.put('/api/markets/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const { name, district, address, latitude, longitude } = req.body;

  const marketIndex = marketsState.findIndex((m) => m.id === id);
  if (marketIndex === -1) {
    res.status(404).json({ success: false, error: 'Pasar tidak ditemukan' });
    return;
  }

  const oldMarket = marketsState[marketIndex];
  const updatedMarket: Market = {
    ...oldMarket,
    name: name || oldMarket.name,
    district: district || oldMarket.district,
    address: address !== undefined ? address : oldMarket.address,
    latitude: latitude !== undefined ? Number(latitude) : oldMarket.latitude,
    longitude: longitude !== undefined ? Number(longitude) : oldMarket.longitude,
  };

  marketsState[marketIndex] = updatedMarket;

  // Audit log entry
  const actorPut = getActorFromReq(req);
  const actorNamePut = actorPut?.name || 'Admin';
  const actorEmailPut = actorPut?.email || 'admin@pantauharga.go.id';
  const actorRolePut = actorPut?.role || 'ADMIN_1';
  const marketAuditLogPut: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actorPut?.id,
    userEmail: actorEmailPut,
    userName: actorNamePut,
    userRole: actorRolePut,
    actionType: 'UPDATE_USER_PERMISSIONS',
    actionDetails: `${actorNamePut} (${actorRolePut}) memperbarui data lokasi pasar: ${updatedMarket.name} (${updatedMarket.district})`,
    targetMarket: updatedMarket.name,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(marketAuditLogPut);

  await dbUpdateMarket(id, updatedMarket);
  await dbInsertAuditLog(marketAuditLogPut);
  await syncStateFromSupabase();

  broadcastRealtimeUpdate('UPDATE_MARKET', updatedMarket);
  res.json({ success: true, data: updatedMarket });
});

// DELETE /api/markets/:id (Delete Target Market Location)
app.delete('/api/markets/:id', async (req: Request, res: Response) => {
  const { id } = req.params;
  const marketToDelete = marketsState.find((m) => m.id === id);
  if (!marketToDelete) {
    res.status(404).json({ success: false, error: 'Pasar tidak ditemukan' });
    return;
  }

  marketsState = marketsState.filter((m) => m.id !== id);

  // Audit log entry
  const actorDel = getActorFromReq(req);
  const actorNameDel = actorDel?.name || 'Admin';
  const actorEmailDel = actorDel?.email || 'admin@pantauharga.go.id';
  const actorRoleDel = actorDel?.role || 'ADMIN_1';
  const marketAuditLogDel: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actorDel?.id,
    userEmail: actorEmailDel,
    userName: actorNameDel,
    userRole: actorRoleDel,
    actionType: 'UPDATE_USER_PERMISSIONS',
    actionDetails: `${actorNameDel} (${actorRoleDel}) menghapus lokasi target pasar: ${marketToDelete.name} (${marketToDelete.district})`,
    targetMarket: marketToDelete.name,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(marketAuditLogDel);

  await dbDeleteMarket(id, marketToDelete.name);
  await dbInsertAuditLog(marketAuditLogDel);
  await syncStateFromSupabase();

  res.json({ success: true, message: 'Lokasi pasar berhasil dihapus' });
});

// GET /api/commodities
app.get('/api/commodities', (req: Request, res: Response) => {
  res.json({ success: true, data: commoditiesState });
});

// POST /api/commodities (Add Food Commodity Type)
app.post('/api/commodities', async (req: Request, res: Response) => {
  const actor = getActorFromReq(req);
  if (!actor) {
    res.status(401).json({
      success: false,
      error: 'Akses ditolak: Penginputan atau perubahan jenis komoditas dikunci hanya untuk role Admin dan User/Petugas terautentikasi.',
    });
    return;
  }

  const { name, category, unit, minPriceThreshold, maxPriceThreshold, basePrice } = req.body;
  if (!name || !unit) {
    res.status(400).json({ success: false, error: 'Nama komoditas dan satuan wajib diisi' });
    return;
  }
  const newCommodity: Commodity = {
    id: `cmd-${Date.now()}`,
    name,
    category: category || 'Sembako',
    unit,
    minPriceThreshold: Number(minPriceThreshold) || 5000,
    maxPriceThreshold: Number(maxPriceThreshold) || 100000,
    basePrice: Number(basePrice) || 20000,
    createdAt: new Date().toISOString(),
  };
  commoditiesState.push(newCommodity);

  // Audit log entry
  const actorName = actor?.name || 'Petugas Lapangan';
  const actorEmail = actor?.email || 'petugas@pantauharga.go.id';
  const actorRole = actor?.role || 'PETUGAS';
  const cmdAuditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actor?.id,
    userEmail: actorEmail,
    userName: actorName,
    userRole: actorRole,
    actionType: 'INPUT_SURVEY',
    actionDetails: `${actorName} (${actorRole}) menginput jenis komoditas pangan baru: ${name} (${category}, Satuan: ${unit})`,
    targetCommodity: name,
    priceRecorded: Number(basePrice) || undefined,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(cmdAuditLog);

  const dbCmd = await dbInsertCommodity(newCommodity);
  if (dbCmd) newCommodity.id = dbCmd.id;
  await dbInsertAuditLog(cmdAuditLog);
  await syncStateFromSupabase();

  broadcastRealtimeUpdate('NEW_COMMODITY', newCommodity);
  res.json({ success: true, data: newCommodity });
});

// PUT /api/commodities/:id (Edit Food Commodity Type)
app.put('/api/commodities/:id', async (req: Request, res: Response) => {
  const actorPut = getActorFromReq(req);
  if (!actorPut) {
    res.status(401).json({
      success: false,
      error: 'Akses ditolak: Penginputan atau perubahan jenis komoditas dikunci hanya untuk role Admin dan User/Petugas terautentikasi.',
    });
    return;
  }

  const { id } = req.params;
  const { name, category, unit, minPriceThreshold, maxPriceThreshold, basePrice } = req.body;

  const cmdIndex = commoditiesState.findIndex((c) => c.id === id);
  if (cmdIndex === -1) {
    res.status(404).json({ success: false, error: 'Komoditas tidak ditemukan' });
    return;
  }

  const oldCmd = commoditiesState[cmdIndex];
  const updatedCmd: Commodity = {
    ...oldCmd,
    name: name || oldCmd.name,
    category: category || oldCmd.category,
    unit: unit || oldCmd.unit,
    minPriceThreshold: minPriceThreshold !== undefined ? Number(minPriceThreshold) : oldCmd.minPriceThreshold,
    maxPriceThreshold: maxPriceThreshold !== undefined ? Number(maxPriceThreshold) : oldCmd.maxPriceThreshold,
    basePrice: basePrice !== undefined ? Number(basePrice) : oldCmd.basePrice,
  };

  commoditiesState[cmdIndex] = updatedCmd;

  // Audit log entry
  const actorNamePut = actorPut?.name || 'Petugas Lapangan';
  const actorEmailPut = actorPut?.email || 'petugas@pantauharga.go.id';
  const actorRolePut = actorPut?.role || 'PETUGAS';
  const cmdAuditLogPut: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actorPut?.id,
    userEmail: actorEmailPut,
    userName: actorNamePut,
    userRole: actorRolePut,
    actionType: 'UPDATE_PRICE',
    actionDetails: `${actorNamePut} (${actorRolePut}) memperbarui data komoditas pangan: ${updatedCmd.name} (${updatedCmd.category})`,
    targetCommodity: updatedCmd.name,
    priceRecorded: updatedCmd.basePrice,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(cmdAuditLogPut);

  await dbUpdateCommodity(id, updatedCmd);
  await dbInsertAuditLog(cmdAuditLogPut);
  await syncStateFromSupabase();

  broadcastRealtimeUpdate('UPDATE_COMMODITY', updatedCmd);
  res.json({ success: true, data: updatedCmd });
});

// DELETE /api/commodities/:id (Delete Food Commodity Type)
app.delete('/api/commodities/:id', async (req: Request, res: Response) => {
  const actorDel = getActorFromReq(req);
  if (!actorDel) {
    res.status(401).json({
      success: false,
      error: 'Akses ditolak: Penginputan atau perubahan jenis komoditas dikunci hanya untuk role Admin dan User/Petugas terautentikasi.',
    });
    return;
  }

  const { id } = req.params;
  const cmdToDelete = commoditiesState.find((c) => c.id === id);
  if (!cmdToDelete) {
    res.status(404).json({ success: false, error: 'Komoditas tidak ditemukan' });
    return;
  }

  commoditiesState = commoditiesState.filter((c) => c.id !== id);

  // Audit log entry
  const actorNameDel = actorDel?.name || 'Petugas Lapangan';
  const actorEmailDel = actorDel?.email || 'petugas@pantauharga.go.id';
  const actorRoleDel = actorDel?.role || 'PETUGAS';
  const cmdAuditLogDel: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actorDel?.id,
    userEmail: actorEmailDel,
    userName: actorNameDel,
    userRole: actorRoleDel,
    actionType: 'UPDATE_PRICE',
    actionDetails: `${actorNameDel} (${actorRoleDel}) menghapus komoditas pangan: ${cmdToDelete.name}`,
    targetCommodity: cmdToDelete.name,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(cmdAuditLogDel);

  await dbDeleteCommodity(id, cmdToDelete.name);
  await dbInsertAuditLog(cmdAuditLogDel);
  await syncStateFromSupabase();

  res.json({ success: true, message: 'Komoditas pangan berhasil dihapus' });
});

// GET /api/surveys
app.get('/api/surveys', (req: Request, res: Response) => {
  res.json({ success: true, data: surveysState });
});

// POST /api/surveys (New Survey Input by Surveyor)
app.post('/api/surveys', async (req: Request, res: Response) => {
  const actor = getActorFromReq(req);
  if (
    actor &&
    (actor.role === 'ADMIN_1' || actor.role === 'ADMIN_2')
  ) {
    res.status(403).json({
      success: false,
      error: 'Akses ditolak: Admin tidak diperbolehkan menginput data survei. Penginputan survei hanya khusus untuk User/Petugas Lapangan.',
    });
    return;
  }

  const { marketId, commodityId, price, surveyorName, surveyorEmail, photoUrl, stockStatus, notes, surveyDate } = req.body;

  // Verify surveyor authorization if surveyorEmail is provided
  if (surveyorEmail) {
    const user = usersState.find((u) => u.email.toLowerCase() === surveyorEmail.trim().toLowerCase());
    if (user && !user.isAuthorized) {
      res.status(403).json({
        success: false,
        error: 'Akses ditolak: Akun Anda belum mendapatkan izin/otorisasi dari Admin 1 atau Admin 2.',
      });
      return;
    }
  }

  const market = marketsState.find((m) => m.id === marketId);
  const commodity = commoditiesState.find((c) => c.id === commodityId);

  if (!market || !commodity || !price) {
    res.status(400).json({ success: false, error: 'Pasar, komoditas, dan harga wajib diisi' });
    return;
  }

  const numericPrice = Number(price);

  // Find previous approved price for this commodity & market
  const existingApprovedSurvey = surveysState.find(
    (s) => s.commodityId === commodityId && s.marketId === marketId && s.status === 'APPROVED'
  );
  const previousPrice = existingApprovedSurvey ? existingApprovedSurvey.price : commodity.basePrice;
  const changeAmount = numericPrice - previousPrice;
  const changePercent = previousPrice > 0 ? Number(((changeAmount / previousPrice) * 100).toFixed(1)) : 0;

  const surveyDateToUse = surveyDate || new Date().toISOString().split('T')[0];

  const newSurvey: PriceSurvey = {
    id: `srv-${Date.now()}`,
    marketId: market.id,
    marketName: market.name,
    district: market.district,
    commodityId: commodity.id,
    commodityName: commodity.name,
    category: commodity.category,
    unit: commodity.unit,
    surveyorId: actor?.id || 'usr-surveyor-active',
    surveyorName: surveyorName || actor?.name || 'Petugas Lapangan',
    price: numericPrice,
    previousPrice,
    changePercent,
    photoUrl: photoUrl || 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80',
    stockStatus: stockStatus || 'Cukup',
    notes: notes || '',
    surveyDate: surveyDateToUse,
    status: 'PENDING', // Menunggu ACC Admin
    isVerified: false,
    createdAt: new Date().toISOString(),
  };

  // Add new survey at top of survey history list
  surveysState = [newSurvey, ...surveysState];

  // Record audit log entry for survey input
  const surveyAuditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actor?.id || 'usr-surveyor-active',
    userEmail: surveyorEmail || actor?.email || 'petugas@pantauharga.go.id',
    userName: surveyorName || actor?.name || 'Petugas Lapangan',
    userRole: actor?.role || 'PETUGAS',
    actionType: 'INPUT_SURVEY',
    actionDetails: `Petugas ${surveyorName || 'Lapangan'} mengajukan survei harga ${commodity.name} sebesar Rp ${numericPrice.toLocaleString('id-ID')}/${commodity.unit} di ${market.name} (Tgl: ${surveyDateToUse}, Status: MENUNGGU ACC ADMIN)`,
    targetMarket: market.name,
    targetCommodity: commodity.name,
    priceRecorded: numericPrice,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(surveyAuditLog);

  // Save to Supabase if configured
  const insertedSurvey = await dbInsertSurvey({
    marketId: market.id,
    commodityId: commodity.id,
    surveyorId: actor?.id,
    surveyorName: surveyorName || actor?.name || 'Petugas Lapangan',
    price: numericPrice,
    photoUrl,
    stockStatus,
    notes,
    surveyDate: surveyDateToUse,
    status: 'PENDING',
    isVerified: false,
  });
  if (insertedSurvey && insertedSurvey.id) {
    newSurvey.id = insertedSurvey.id;
  }
  await dbInsertAuditLog(surveyAuditLog);

  // Broadcast realtime update to notify Admin of pending survey
  broadcastRealtimeUpdate('PENDING_SURVEY_ADDED', {
    survey: newSurvey,
    message: `Survei baru dikirim oleh ${newSurvey.surveyorName} untuk ${commodity.name} di ${market.name} dan memerlukan persetujuan Admin.`,
  });

  res.json({
    success: true,
    data: newSurvey,
    message: 'Data survei berhasil disimpan dengan status MENUNGGU ACC ADMIN. Data akan ditampilkan di dasbor publik setelah disetujui.',
  });
});

// PUT /api/surveys/:id/approve (Admin ACC / Approve Survey)
app.put('/api/surveys/:id/approve', async (req: Request, res: Response) => {
  const actor = getActorFromReq(req);
  if (
    !actor ||
    !(actor.role === 'ADMIN_1' || actor.role === 'ADMIN_2')
  ) {
    res.status(403).json({
      success: false,
      error: 'Akses ditolak: Hanya Admin yang diperbolehkan menyetujui (ACC) data survei harga.',
    });
    return;
  }

  const { id } = req.params;
  const surveyIndex = surveysState.findIndex((s) => s.id === id);
  if (surveyIndex === -1) {
    res.status(404).json({ success: false, error: 'Data survei tidak ditemukan' });
    return;
  }

  const survey = surveysState[surveyIndex];
  survey.status = 'APPROVED';
  survey.isVerified = true;
  survey.approvedAt = new Date().toISOString();
  survey.approvedBy = actor.name;

  // Record audit log
  const approveAuditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actor.id,
    userEmail: actor.email,
    userName: actor.name,
    userRole: actor.role,
    actionType: 'APPROVE_SURVEY',
    actionDetails: `Admin ${actor.name} menyetujui (ACC) hasil survei harga ${survey.commodityName} di ${survey.marketName} (Rp ${survey.price.toLocaleString('id-ID')}) Tgl Survei: ${survey.surveyDate}`,
    targetMarket: survey.marketName,
    targetCommodity: survey.commodityName,
    priceRecorded: survey.price,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(approveAuditLog);

  // Save to Supabase if configured
  await dbUpdateSurveyStatus(survey.id, {
    status: 'APPROVED',
    isVerified: true,
    approvedAt: survey.approvedAt,
    approvedBy: survey.approvedBy,
  });
  await dbInsertAuditLog(approveAuditLog);

  // Broadcast realtime update for approved survey
  const commodity = commoditiesState.find((c) => c.id === survey.commodityId);
  let thresholdAlert = false;
  let thresholdMsg = '';
  if (commodity) {
    if (survey.price > commodity.maxPriceThreshold) {
      thresholdAlert = true;
      thresholdMsg = `PERINGATAN HET: Harga ${survey.commodityName} di ${survey.marketName} (Rp ${survey.price.toLocaleString('id-ID')}) MENGELEBIHI Batas HET Maksimum!`;
    } else if (survey.price < commodity.minPriceThreshold) {
      thresholdAlert = true;
      thresholdMsg = `PERINGATAN HAP: Harga ${survey.commodityName} di ${survey.marketName} (Rp ${survey.price.toLocaleString('id-ID')}) DI BAWAH Batas HAP Minimum!`;
    }
  }

  broadcastRealtimeUpdate('SURVEY_APPROVED', {
    survey,
    summaries: computeCommoditySummaries(),
    matrix: computeMatrixRows(),
    thresholdAlert,
    thresholdMsg,
  });

  res.json({
    success: true,
    data: survey,
    message: 'Data survei berhasil disetujui (ACC) dan telah dipublikasikan ke dasbor!',
  });
});

// PUT /api/surveys/:id/reject (Admin Reject Survey)
app.put('/api/surveys/:id/reject', async (req: Request, res: Response) => {
  const actor = getActorFromReq(req);
  if (
    !actor ||
    !(actor.role === 'ADMIN_1' || actor.role === 'ADMIN_2')
  ) {
    res.status(403).json({
      success: false,
      error: 'Akses ditolak: Hanya Admin yang diperbolehkan menolak data survei.',
    });
    return;
  }

  const { id } = req.params;
  const { reason } = req.body;
  const surveyIndex = surveysState.findIndex((s) => s.id === id);
  if (surveyIndex === -1) {
    res.status(404).json({ success: false, error: 'Data survei tidak ditemukan' });
    return;
  }

  const survey = surveysState[surveyIndex];
  survey.status = 'REJECTED';
  survey.isVerified = false;
  survey.rejectedReason = reason || 'Data survei ditolak oleh Admin.';

  const rejectAuditLog: AuditLog = {
    id: `log-${Date.now()}`,
    userId: actor.id,
    userEmail: actor.email,
    userName: actor.name,
    userRole: actor.role,
    actionType: 'REJECT_SURVEY',
    actionDetails: `Admin ${actor.name} MENOLAK survei harga ${survey.commodityName} di ${survey.marketName}. Alasan: ${survey.rejectedReason}`,
    targetMarket: survey.marketName,
    targetCommodity: survey.commodityName,
    priceRecorded: survey.price,
    ipAddress: (req.headers['x-forwarded-for'] as string) || req.socket.remoteAddress || '127.0.0.1',
    createdAt: new Date().toISOString(),
  };
  auditLogsState.unshift(rejectAuditLog);

  // Save to Supabase if configured
  await dbUpdateSurveyStatus(survey.id, {
    status: 'REJECTED',
    isVerified: false,
    rejectedReason: survey.rejectedReason,
  });
  await dbInsertAuditLog(rejectAuditLog);

  res.json({
    success: true,
    data: survey,
    message: 'Data survei telah ditolak.',
  });
});

// GET /api/prices/summary
app.get('/api/prices/summary', (req: Request, res: Response) => {
  const { month, year } = req.query;
  const summaries = computeCommoditySummaries(month as string, year as string);
  res.json({ success: true, data: summaries });
});

// GET /api/prices/matrix
app.get('/api/prices/matrix', (req: Request, res: Response) => {
  const { month, year } = req.query;
  const matrix = computeMatrixRows(month as string, year as string);
  res.json({ success: true, data: matrix, markets: marketsState });
});

// GET /api/prices/trends
app.get('/api/prices/trends', (req: Request, res: Response) => {
  res.json({ success: true, data: trendHistoryState });
});

// POST /api/ai/analyze (Gemini AI Market Intelligence)
app.post('/api/ai/analyze', async (req: Request, res: Response) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const { month, year } = req.body;
    const summaries = computeCommoditySummaries(month as string, year as string);

    if (!apiKey) {
      // Fallback structured AI response if API key is missing
      const topSpike = summaries.slice().sort((a, b) => b.changePercent - a.changePercent)[0];
      const topDrop = summaries.slice().sort((a, b) => a.changePercent - b.changePercent)[0];

      res.json({
        success: true,
        data: {
          headline: 'Analisis Stabilitas Harga Bahan Pokok Kabupaten',
          summary: `Berdasarkan ${surveysState.length} data survei pasar terkini, sebagian besar komoditas dalam kondisi relatif stabil. ${topSpike ? `Peningkatan tertinggi tercatat pada ${topSpike.commodityName} sebesar ${topSpike.changePercent}%.` : ''}`,
          topSpikes: summaries
            .filter((s) => s.changePercent > 0)
            .sort((a, b) => b.changePercent - a.changePercent)
            .slice(0, 3)
            .map((s) => ({
              name: s.commodityName,
              change: `+${s.changePercent}%`,
              reason: `Harga rata-rata Rp ${s.avgPrice.toLocaleString('id-ID')}/${s.unit}. Termahal di ${s.highestMarketName}.`,
            })),
          topDrops: summaries
            .filter((s) => s.changePercent < 0)
            .sort((a, b) => a.changePercent - b.changePercent)
            .slice(0, 3)
            .map((s) => ({
              name: s.commodityName,
              change: `${s.changePercent}%`,
              reason: `Harga rata-rata Rp ${s.avgPrice.toLocaleString('id-ID')}/${s.unit}. Termurah di ${s.lowestMarketName}.`,
            })),
          policyRecommendations: [
            'Lakukan Operasi Pasar Murah Khusus komoditas dengan kenaikan > 5%.',
            'Koordinasi dengan distributor daerah untuk memperlancar rantai pasok ke pasar-pasar dengan harga tertinggi.',
            'Monitoring rutin harian pada komoditas bumbu dapur menjelang akhir pekan.',
          ],
          riskLevel: topSpike && topSpike.changePercent > 8 ? 'WASPADA' : 'SEDANG',
          generatedAt: new Date().toISOString(),
        },
      });
      return;
    }

    const ai = new GoogleGenAI({ apiKey });

    const dataPrompt = JSON.stringify(
      summaries.map((s) => ({
        komoditas: s.commodityName,
        kategori: s.category,
        hargaRataRata: `Rp ${s.avgPrice.toLocaleString('id-ID')}/${s.unit}`,
        perubahanPersen: `${s.changePercent}%`,
        pasarTermurah: `${s.lowestMarketName} (Rp ${s.lowestPrice.toLocaleString('id-ID')})`,
        pasarTermahal: `${s.highestMarketName} (Rp ${s.highestPrice.toLocaleString('id-ID')})`,
        statusAmbang: s.alertLevel,
      })),
      null,
      2
    );

    const prompt = `Anda adalah Analis Ekonomi & Pangan Pemda Kabupaten.
Analisis data survei harga komoditas pasar berikut ini:

${dataPrompt}

Berikan respons JSON murni tanpa markdown triple backticks dengan skema berikut:
{
  "headline": "Judul singkat eksekutif analisis pasar",
  "summary": "Ringkasan situasi inflasi dan harga pasar saat ini dalam 2-3 kalimat",
  "topSpikes": [
    { "name": "Nama Komoditas", "change": "+X%", "reason": "Penjelasan penyebab/situasi" }
  ],
  "topDrops": [
    { "name": "Nama Komoditas", "change": "-X%", "reason": "Penjelasan situasi" }
  ],
  "policyRecommendations": [
    "Rekomendasi langkah taktis pemerintah daerah 1",
    "Rekomendasi langkah taktis 2",
    "Rekomendasi langkah taktis 3"
  ],
  "riskLevel": "RENDAH" | "SEDANG" | "TINGGI" | "KRITIS"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
      },
    });

    const responseText = response.text || '';
    let parsedResult;
    try {
      parsedResult = JSON.parse(responseText);
    } catch (e) {
      parsedResult = {
        headline: 'Hasil Ringkasan Pemantauan Pasar',
        summary: responseText,
        topSpikes: [],
        topDrops: [],
        policyRecommendations: ['Lakukan pengecekan stok di pergudangan.'],
        riskLevel: 'SEDANG',
      };
    }

    res.json({
      success: true,
      data: {
        ...parsedResult,
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (err: any) {
    console.error('Gemini AI error:', err);
    res.status(500).json({ success: false, error: err?.message || 'Gagal menghasilkan analisis AI' });
  }
});

// Export app for serverless platforms like Vercel
export default app;

// Start Server Setup with Vite (only if NOT running in serverless environment)
async function startServer() {
  if (process.env.VERCEL) {
    console.log('Running in Vercel serverless environment. Port listener skipped.');
    return;
  }

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`PantauHarga Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
