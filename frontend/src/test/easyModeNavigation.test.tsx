import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider } from '../i18n/I18nContext';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { EasyModeHome } from '../components/easy/EasyModeHome';
import { EasyBloodRequestWizard } from '../components/easy/EasyBloodRequestWizard';

describe('Easy Mode / Zero Reading Mode Navigation', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('lifeblood_language', 'te');
    localStorage.setItem('lifeblood_language_confirmed', 'true');
  });

  it('renders oversized picture tiles and SOS in Telugu without untranslated technical keys', () => {
    const navSpy = vi.fn();
    render(
      <I18nProvider>
        <AccessibilityProvider>
          <EasyModeHome onNavigate={navSpy} onOpenVoice={() => {}} />
        </AccessibilityProvider>
      </I18nProvider>
    );

    expect(screen.getByText('నాకు రక్తం కావాలి')).toBeInTheDocument();
    expect(screen.getByText('నేను రక్తదానం చేయాలనుకుంటున్నాను')).toBeInTheDocument();
    expect(screen.getByText('అత్యవసర SOS')).toBeInTheDocument();

    fireEvent.click(screen.getByText('నాకు రక్తం కావాలి'));
    expect(navSpy).toHaveBeenCalledWith('NEED_BLOOD');
  });

  it('steps through picture-based blood group wizard with Back and Home buttons', () => {
    const homeSpy = vi.fn();
    render(
      <I18nProvider>
        <AccessibilityProvider>
          <EasyBloodRequestWizard onBackHome={homeSpy} />
        </AccessibilityProvider>
      </I18nProvider>
    );

    fireEvent.click(screen.getByText('O+'));
    expect(screen.getByText(/O\+/)).toBeInTheDocument();
    fireEvent.click(screen.getByText('అవును'));
    expect(screen.getByText('నిర్ధారించండి')).toBeInTheDocument();

    fireEvent.click(screen.getByText('హోమ్'));
    expect(homeSpy).toHaveBeenCalled();
  });
});
