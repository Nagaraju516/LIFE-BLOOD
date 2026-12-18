import React from 'react';
import { HeartHandshake } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export const ZeroMoneyBanner: React.FC = () => {
  const { t } = useI18n();
  return (
    <div
      role="note"
      className="no-print flex items-center justify-center gap-2 bg-blood-700 px-4 py-2 text-center text-xs sm:text-sm font-extrabold text-white"
    >
      <HeartHandshake className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{t('policy.zeroMoney')}</span>
    </div>
  );
};
