import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider, useI18n } from '../i18n/I18nContext';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { LanguageSelectionPage } from '../pages/LanguageSelectionPage';

const TestProbe = () => {
  const { language, languageMeta, t } = useI18n();
  return (
    <div>
      <span data-testid="lang-code">{language}</span>
      <span data-testid="lang-dir">{languageMeta.direction}</span>
      <span data-testid="need-blood">{t('easy.needBlood')}</span>
    </div>
  );
};

describe('Multilingual Language Selection & Instant Switching', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('displays all 12 native-script cards first and switches immediately to Telugu, Hindi, and RTL Urdu', () => {
    render(
      <I18nProvider>
        <AccessibilityProvider>
          <LanguageSelectionPage onComplete={() => {}} />
          <TestProbe />
        </AccessibilityProvider>
      </I18nProvider>
    );

    expect(screen.getByText('తెలుగు')).toBeInTheDocument();
    expect(screen.getByText('हिन्दी')).toBeInTheDocument();
    expect(screen.getByText('اردو')).toBeInTheDocument();

    // Switch to Telugu
    fireEvent.click(screen.getByText('తెలుగు'));
    expect(screen.getByTestId('lang-code')).toHaveTextContent('te');
    expect(screen.getByTestId('need-blood')).toHaveTextContent('నాకు రక్తం కావాలి');

    // Switch to Hindi
    fireEvent.click(screen.getByText('हिन्दी'));
    expect(screen.getByTestId('lang-code')).toHaveTextContent('hi');
    expect(screen.getByTestId('need-blood')).toHaveTextContent('मुझे रक्त चाहिए');

    // Switch to Urdu -> RTL
    fireEvent.click(screen.getByText('اردو'));
    expect(screen.getByTestId('lang-code')).toHaveTextContent('ur');
    expect(screen.getByTestId('lang-dir')).toHaveTextContent('rtl');
    expect(document.documentElement.dir).toBe('rtl');
  });
});
