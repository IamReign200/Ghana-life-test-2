import React from 'react';
import { GameNotification } from '../types/game';
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCheck,
  CheckCircle2,
  Factory,
  MessageSquare,
  Navigation,
  Radio,
  Trash2,
  Users,
  X,
} from 'lucide-react';

interface NotificationCenterModalProps {
  open: boolean;
  notifications: GameNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
  onClearAll: () => void;
  onSelectNotification: (notif: GameNotification) => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  open,
  notifications,
  onClose,
  onMarkAllRead,
  onClearAll,
  onSelectNotification,
}) => {
  if (!open) return null;

  const getIcon = (type: GameNotification['type']) => {
    switch (type) {
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />;
      case 'business':
        return <Building2 className="w-4 h-4 text-amber-600 shrink-0" />;
      case 'industry':
        return <Factory className="w-4 h-4 text-orange-600 shrink-0" />;
      case 'staff':
        return <Users className="w-4 h-4 text-cyan-600 shrink-0" />;
      case 'message':
        return <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />;
      case 'travel':
        return <Navigation className="w-4 h-4 text-sky-600 shrink-0" />;
      case 'action':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />;
      default:
        return <Radio className="w-4 h-4 text-amber-600 shrink-0" />;
    }
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-start sm:items-center justify-center p-3 sm:p-6 pt-16"
      role="dialog"
      aria-modal="true"
      aria-label="Notification Center"
    >
      <div className="w-full max-w-lg bg-[#FFFDF8] border-2 border-amber-300 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[82vh] text-[#1C1611]">
        <div className="px-4 py-3.5 bg-gradient-to-r from-amber-500 to-orange-500 text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/20 border border-white/40 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-extrabold">Accra Alerts & Log</h2>
              <p className="text-[11px] text-white/90">
                {unreadCount > 0 ? `${unreadCount} unread alert(s)` : 'All caught up'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="game-press min-h-[36px] px-2.5 rounded-xl bg-white text-[#1C1611] hover:bg-amber-50 text-[11px] font-bold flex items-center gap-1"
              >
                <CheckCheck className="w-3.5 h-3.5 text-emerald-600" /> Mark Read
              </button>
            )}
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="game-press min-h-[36px] px-2.5 rounded-xl bg-white/20 hover:bg-rose-600 text-white text-[11px] font-bold flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Notifications"
              className="game-press min-h-[36px] min-w-[36px] rounded-xl bg-white/20 hover:bg-white/30 text-white flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto divide-y divide-amber-900/10 p-2">
          {notifications.length === 0 ? (
            <div className="py-12 px-4 text-center text-xs text-[#5C4F42]">
              No alerts yet. Trips, shop profits, health reminders, and friend messages show up here.
            </div>
          ) : (
            notifications.map((n) => (
              <button
                key={n.id}
                type="button"
                onClick={() => onSelectNotification(n)}
                className={`w-full text-left p-3 rounded-2xl transition-colors flex items-start gap-3 ${
                  !n.read ? 'bg-amber-100/70 hover:bg-amber-100' : 'hover:bg-amber-50'
                }`}
              >
                <div className="mt-0.5">{getIcon(n.type)}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-xs font-bold truncate ${!n.read ? 'text-[#1C1611]' : 'text-[#5C4F42]'}`}>
                      {n.title}
                    </span>
                    {!n.read && <span className="w-2 h-2 rounded-full bg-orange-500 shrink-0" />}
                  </div>
                  <p className="text-[11px] text-[#5C4F42] mt-0.5 leading-snug">{n.body}</p>
                  <div className="text-[10px] font-mono tabular-nums text-[#7C6D5E] mt-1 flex items-center justify-between">
                    <span>{n.gameTimeLabel}</span>
                    {n.targetSection && (
                      <span className="text-orange-700 font-sans font-bold">Tap to open →</span>
                    )}
                  </div>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
