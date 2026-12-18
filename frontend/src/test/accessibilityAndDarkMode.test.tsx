import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nProvider } from '../i18n/I18nContext';
import { AccessibilityProvider } from '../context/AccessibilityContext';
import { AccessibilityToolbar } from '../components/AccessibilityToolbar';
import { EasyVisualProcessGuide } from '../components/EasyVisualProcessGuide';

describe('Accessibility Toolbar & Visual Process Diagram', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  it('toggles High Contrast, Dark Mode, Slow Voice, and renders Visual Process Diagram', () => {
    render(
      <I18nProvider>
        <AccessibilityProvider>
          <AccessibilityToolbar onOpenLanguagePicker={() => {}} />
          <EasyVisualProcessGuide />
        </AccessibilityProvider>
      </I18nProvider>
    );

    fireEvent.click(screen.getByText('High Contrast'));
    expect(document.documentElement.classList.contains('high-contrast')).toBe(true);

    fireEvent.click(screen.getByText('Dark Mode'));
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    const slowBtn = screen.getByText('Slow Voice').closest('button')!;
    fireEvent.click(slowBtn);
    expect(slowBtn).toHaveAttribute('aria-pressed', 'true');

    expect(screen.getByLabelText('Visual Emergency Process Diagram')).toBeInTheDocument();
  });
});
