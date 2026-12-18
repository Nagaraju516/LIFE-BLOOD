export interface CachedHospitalItem {
  id: number;
  name: string;
  city: string;
  district: string;
  emergencyPhone: string;
  verificationStatus: string;
  lastUpdatedAt: string;
}

export interface PendingOfflineAction {
  id: string;
  endpoint: string;
  method: 'POST' | 'PUT';
  payload: unknown;
  createdAt: string;
}

const CACHE_HOSPITALS_KEY = 'lifeblood_cached_hospitals';
const CACHE_HELPLINES_KEY = 'lifeblood_cached_helplines';
const PENDING_QUEUE_KEY = 'lifeblood_pending_sync_queue';

export const DEFAULT_OFFLINE_HELPLINES = [
  { id: 1, title: 'National Emergency (Police / Fire / Medical)', phoneNumber: '112', category: 'EMERGENCY' },
  { id: 2, title: 'National Ambulance Emergency Service', phoneNumber: '108', category: 'AMBULANCE' },
  { id: 3, title: 'National Health & Blood Helpline', phoneNumber: '104', category: 'HEALTH_HELPLINE' },
  { id: 4, title: 'National Blood Transfusion Helpline', phoneNumber: '1800-11-4770', category: 'BLOOD_HELPLINE' },
  { id: 5, title: 'Disaster Management Helpline (NDMA)', phoneNumber: '1078', category: 'DISASTER' },
];

export const offlineCache = {
  saveHospitals(items: CachedHospitalItem[]): void {
    localStorage.setItem(
      CACHE_HOSPITALS_KEY,
      JSON.stringify({ updatedAt: new Date().toISOString(), items })
    );
  },

  getCachedHospitals(): { updatedAt: string | null; items: CachedHospitalItem[] } {
    try {
      const raw = localStorage.getItem(CACHE_HOSPITALS_KEY);
      return raw ? JSON.parse(raw) : { updatedAt: null, items: [] };
    } catch {
      return { updatedAt: null, items: [] };
    }
  },

  saveHelplines(items: typeof DEFAULT_OFFLINE_HELPLINES): void {
    localStorage.setItem(CACHE_HELPLINES_KEY, JSON.stringify(items));
  },

  getCachedHelplines(): typeof DEFAULT_OFFLINE_HELPLINES {
    try {
      const raw = localStorage.getItem(CACHE_HELPLINES_KEY);
      return raw ? JSON.parse(raw) : DEFAULT_OFFLINE_HELPLINES;
    } catch {
      return DEFAULT_OFFLINE_HELPLINES;
    }
  },

  enqueueAction(action: Omit<PendingOfflineAction, 'id' | 'createdAt'>): PendingOfflineAction[] {
    const current = this.getQueue();
    const next = [
      ...current,
      {
        ...action,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        createdAt: new Date().toISOString(),
      },
    ];
    localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(next));
    return next;
  },

  getQueue(): PendingOfflineAction[] {
    try {
      const raw = localStorage.getItem(PENDING_QUEUE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  },

  setQueue(items: PendingOfflineAction[]): void {
    localStorage.setItem(PENDING_QUEUE_KEY, JSON.stringify(items));
  },
};
