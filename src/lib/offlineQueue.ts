// Offline Queue Utilities using browser IndexedDB for PantauHarga Survey Inputs

const DB_NAME = 'PantauHargaOfflineDB';
const STORE_NAME = 'survey_queue';
const DB_VERSION = 1;

export interface OfflineSurveyItem {
  id: string;
  marketId: string;
  commodityId: string;
  price: number;
  surveyorName: string;
  surveyorEmail?: string;
  photoUrl?: string;
  stockStatus: 'Melimpah' | 'Cukup' | 'Terbatas' | 'Langka';
  notes?: string;
  surveyDate: string;
  createdAt: string;
}

export function initDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onerror = () => {
      reject(new Error('Gagal membuka database offline IndexedDB.'));
    };

    request.onsuccess = (event: any) => {
      resolve(event.target.result);
    };

    request.onupgradeneeded = (event: any) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id' });
      }
    };
  });
}

export async function addToQueue(item: Omit<OfflineSurveyItem, 'id' | 'createdAt'>): Promise<OfflineSurveyItem> {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);

    const fullItem: OfflineSurveyItem = {
      ...item,
      id: `off-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      createdAt: new Date().toISOString(),
    };

    const request = store.add(fullItem);

    request.onsuccess = () => {
      resolve(fullItem);
    };

    request.onerror = () => {
      reject(new Error('Gagal menyimpan data survei ke antrean offline IndexedDB.'));
    };
  });
}

export async function getQueue(): Promise<OfflineSurveyItem[]> {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readonly');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.getAll();

    request.onsuccess = (event: any) => {
      resolve(event.target.result || []);
    };

    request.onerror = () => {
      reject(new Error('Gagal memuat antrean offline dari IndexedDB.'));
    };
  });
}

export async function removeFromQueue(id: string): Promise<void> {
  const db = await initDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction([STORE_NAME], 'readwrite');
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);

    request.onsuccess = () => {
      resolve();
    };

    request.onerror = () => {
      reject(new Error(`Gagal menghapus item ${id} dari antrean offline IndexedDB.`));
    };
  });
}

export function isOnline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine;
}
