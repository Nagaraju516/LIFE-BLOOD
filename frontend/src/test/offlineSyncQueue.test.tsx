import { describe, it, expect, beforeEach } from 'vitest';
import { offlineCache } from '../services/offlineCache';

describe('Offline Cache & Reconnection Sync Queue', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('caches verified hospital contacts with timestamps and queues offline actions for sync', () => {
    offlineCache.saveHospitals([
      {
        id: 1,
        name: '[DEMO] Gandhi Hospital',
        city: 'Hyderabad',
        district: 'Hyderabad',
        emergencyPhone: '040-27505566',
        verificationStatus: 'VERIFIED',
        lastUpdatedAt: '2026-12-15T10:00:00Z',
      },
    ]);

    const cached = offlineCache.getCachedHospitals();
    expect(cached.items).toHaveLength(1);
    expect(cached.updatedAt).toBeTruthy();

    const helplines = offlineCache.getCachedHelplines();
    expect(helplines.some((h) => h.phoneNumber === '108')).toBe(true);

    offlineCache.enqueueAction({
      endpoint: '/feedback',
      method: 'POST',
      payload: { rating: 5, message: 'Offline feedback draft' },
    });
    expect(offlineCache.getQueue()).toHaveLength(1);
  });
});
