import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider } from '../i18n/I18nContext';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { ZeroMoneyBanner } from '../components/ZeroMoneyBanner';
import { EmergencySosPage } from '../pages/EmergencySosPage';

describe('Zero Money Policy & Emergency SOS Guard UI', () => {
  it('displays explicit Zero Money Policy banner without any payment UI', () => {
    render(
      <I18nProvider>
        <ZeroMoneyBanner />
      </I18nProvider>
    );
    expect(screen.getByText(/NO MONEY – ONLY HUMANITY/i)).toBeInTheDocument();
    expect(document.body.textContent).not.toMatch(/UPI|Pay Now|Wallet|Subscription/i);
  });

  it('requires explicit confirmation modal before dispatching Emergency SOS', () => {
    render(
      <I18nProvider>
        <AccessibilityProvider>
          <EmergencySosPage />
        </AccessibilityProvider>
      </I18nProvider>
    );

    fireEvent.change(screen.getByPlaceholderText('Hospital Name'), { target: { value: 'Gandhi Hospital' } });
    fireEvent.change(screen.getByPlaceholderText('District'), { target: { value: 'Hyderabad' } });
    fireEvent.change(screen.getByPlaceholderText('Phone Number'), { target: { value: '9876543210' } });

    fireEvent.click(screen.getByText('SEND EMERGENCY SOS'));
    expect(screen.getByText('Confirm Emergency SOS')).toBeInTheDocument();
  });
});
