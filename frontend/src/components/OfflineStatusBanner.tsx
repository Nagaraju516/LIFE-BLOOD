import React, { useEffect, useState } from 'react';
import { Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';
import { offlineCache } from '../services/offlineCache';
import { apiRequest } from '../services/apiClient';

export const OfflineStatusBanner: React.FC = () => {
  const { t } = useI18n();
  const [online, setOnline] = useState<boolean>(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [pendingCount, setPendingCount] = useState<number>(() => offlineCache.getQueue().length);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const flushQueue = async () => {
    const queue = offlineCache.getQueue();
    setPendingCount(queue.length);
    if (!navigator.onLine || queue.length === 0) return;

    const remaining = [];
    let synced = 0;
    for (const item of queue) {
      try {
        await apiRequest(item.endpoint, {
          method: item.method,
          body: JSON.stringify(item.payload),
        });
        synced += 1;
      } catch {
        remaining.push(item);
      }
    }
    offlineCache.setQueue(remaining);
    setPendingCount(remaining.length);
    if (synced > 0) {
      setSyncMessage(`Synced ${synced} pending item(s).`);
      window.setTimeout(() => setSyncMessage(null), 4000);
    }
  };

  useEffect(() => {
    const onOnline = () => {
      setOnline(true);
      void flushQueue();
    };
    const onOffline = () => {
      setOnline(false);
      setPendingCount(offlineCache.getQueue().length);
    };

    const onQueueUpdated = () => {
      setPendingCount(offlineCache.getQueue().length);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('lifeblood:queue-updated', onQueueUpdated);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('lifeblood:queue-updated', onQueueUpdated);
    };
  }, []);

  if (online && !syncMessage && pendingCount === 0) {
    return null;
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={`no-print px-4 py-2.5 text-sm font-bold ${
        online
          ? 'bg-emerald-700 text-white'
          : 'bg-amber-400 text-slate-950 border-b-2 border-amber-700'
      }`}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {online ? <Wifi className="h-4 w-4" /> : <WifiOff className="h-5 w-5 shrink-0" />}
          <span>
            {online ? syncMessage || t('common.online') : `${t('common.offline')}: ${t('common.offlineWarning')}`}
          </span>
        </div>
        {pendingCount > 0 && online && (
          <button
            type="button"
            onClick={() => void flushQueue()}
            className="inline-flex items-center gap-1 rounded-lg bg-white px-3 py-1 text-xs font-extrabold text-emerald-900"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Sync ({pendingCount})</span>
          </button>
        )}
      </div>
    </div>
  );
};
