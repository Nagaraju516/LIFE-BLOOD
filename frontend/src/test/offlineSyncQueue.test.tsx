import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { offlineCache } from '../services/offlineCache';
import { I18nProvider } from '../i18n/I18nContext';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { EmergencySosPage } from '../pages/EmergencySosPage';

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

  it('queues confirmed Emergency SOS locally when offline and displays 108/112 helpline notice', () => {
    Object.defineProperty(navigator, 'onLine', { value: false, configurable: true });
    localStorage.setItem('lifeblood_language', 'en');

    render(
      <I18nProvider>
        <AccessibilityProvider>
          <EmergencySosPage />
        </AccessibilityProvider>
      </I18nProvider>
    );

    fireEvent.change(screen.getByPlaceholderText('Hospital Name'), { target: { value: 'NIMS Hospital' } });
    fireEvent.change(screen.getByPlaceholderText('District'), { target: { value: 'Hyderabad' } });
    fireEvent.change(screen.getByPlaceholderText('Phone Number'), { target: { value: '9911223344' } });

    fireEvent.click(screen.getByRole('button', { name: 'SEND EMERGENCY SOS' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm' }));

    expect(screen.getByRole('status')).toHaveTextContent(/108 or 112/i);
    expect(offlineCache.getQueue()).toHaveLength(1);
    expect(offlineCache.getQueue()[0].endpoint).toBe('/emergency/sos');

    Object.defineProperty(navigator, 'onLine', { value: true, configurable: true });
  });
});
