import React from 'react';
import { Bell, X, Check } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext';

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  category: string;
  read: boolean;
  createdAt: string;
}

interface Props {
  open: boolean;
  items: NotificationItem[];
  onClose: () => void;
  onMarkRead: (id: number) => void;
}

export const NotificationDrawer: React.FC<Props> = ({ open, items, onClose, onMarkRead }) => {
  const { formatDateTime } = useI18n();
  if (!open) return null;

  return (
    <div role="dialog" aria-modal="true" aria-label="Notifications" className="fixed inset-0 z-50 flex justify-end bg-slate-950/50">
      <div className="h-full w-full max-w-md bg-white p-5 shadow-2xl overflow-y-auto dark:bg-slate-900">
        <div className="flex items-center justify-between border-b pb-3 mb-4 dark:border-slate-700">
          <h2 className="text-lg font-black flex items-center gap-2">
            <Bell className="h-5 w-5 text-blood-600" />
            <span>Notifications ({items.length})</span>
          </h2>
          <button type="button" onClick={onClose} aria-label="Close notifications" className="rounded-lg p-1.5 border">
            <X className="h-5 w-5" />
          </button>
        </div>
        {items.length === 0 ? (
          <p className="text-sm text-slate-500">No notifications yet.</p>
        ) : (
          <ul className="space-y-3">
            {items.map((n) => (
              <li key={n.id} className={`rounded-xl border p-3 text-xs ${n.read ? 'bg-slate-50 dark:bg-slate-800' : 'border-blood-400 bg-blood-50 dark:bg-rose-950/30'}`}>
                <div className="flex justify-between gap-2 font-black">
                  <span>{n.title}</span>
                  {!n.read && (
                    <button type="button" onClick={() => onMarkRead(n.id)} className="inline-flex items-center gap-1 text-humanity-700">
                      <Check className="h-3.5 w-3.5" /> Read
                    </button>
                  )}
                </div>
                <p className="mt-1 text-slate-700 dark:text-slate-200">{n.message}</p>
                <p className="mt-1 text-[10px] text-slate-500">{formatDateTime(n.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};
