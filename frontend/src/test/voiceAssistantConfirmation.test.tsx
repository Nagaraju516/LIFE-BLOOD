import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider } from '../i18n/I18nContext';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { VoiceAssistantModal } from '../components/VoiceAssistantModal';

describe('Voice Assistant Confirmation & Touch Fallback', () => {
  beforeEach(() => {
    localStorage.clear();
    localStorage.setItem('lifeblood_language', 'te');
  });

  it('provides touch/keyboard fallback when microphone is unavailable and requires confirmation before submitting', () => {
    render(
      <I18nProvider>
        <AccessibilityProvider>
          <VoiceAssistantModal open={true} onClose={() => {}} onNavigateRoute={() => {}} />
        </AccessibilityProvider>
      </I18nProvider>
    );

    // Touch fallback visible even if SpeechRecognition is absent in jsdom
    expect(screen.getByText('నాకు రక్తం కావాలి')).toBeInTheDocument();
    fireEvent.click(screen.getByText('నాకు రక్తం కావాలి'));

    // Blood group selection leads to explicit YES/NO confirmation prompt
    fireEvent.click(screen.getByText('O+'));
    expect(screen.getByText(/O\+/)).toBeInTheDocument();
    expect(screen.getByText('అవును')).toBeInTheDocument();
    expect(screen.getByText('కాదు')).toBeInTheDocument();
  });
});
