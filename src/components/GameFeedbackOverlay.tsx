import React from 'react';
import { GameNotification } from '../types/game';
import { CoinStackSvg } from './GameArt';
import {
  AlertTriangle,
  Bell,
  Building2,
  CheckCircle2,
  Factory,
  MessageSquare,
  Navigation,
  X,
} from 'lucide-react';

export interface FloatingCashPopup {
  id: string;
  amountGhs: number;
}

export interface GameToast {
  id: string;
  title: string;
  body?: string;
  kind: 'success' | 'warning' | 'event';
  notifType?: GameNotification['type'];
  targetSection?: GameNotification['targetSection'];
}

interface GameFeedbackOverlayProps {
  cashPopups: FloatingCashPopup[];
  toasts: GameToast[];
  onDismissToast: (id: string) => void;
  onTapToast?: (toast: GameToast) => void;
}

export const GameFeedbackOverlay: React.FC<GameFeedbackOverlayProps> = ({
  cashPopups,
  toasts,
  onDismissToast,
  onTapToast,
}) => {
  const renderIcon = (t: GameToast) => {
    if (t.kind === 'warning' || t.notifType === 'warning') {
      return <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />;
    }
    if (t.notifType === 'business') {
      return <Building2 className="w-4 h-4 text-amber-600 shrink-0" />;
    }
    if (t.notifType === 'industry') {
      return <Factory className="w-4 h-4 text-orange-600 shrink-0" />;
    }
    if (t.notifType === 'message') {
      return <MessageSquare className="w-4 h-4 text-emerald-600 shrink-0" />;
    }
    if (t.notifType === 'travel') {
      return <Navigation className="w-4 h-4 text-sky-600 shrink-0" />;
    }
    if (t.notifType === 'action' || t.kind === 'success') {
      return <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />;
    }
    return <Bell className="w-4 h-4 text-amber-600 shrink-0" />;
  };

  return (
    <>
      {/* Floating +GH₵ Cash Popups with Coin Stack SVG */}
      {cashPopups.length > 0 && (
        <div className="fixed top-16 right-4 sm:right-8 z-[60] pointer-events-none flex flex-col items-end gap-1.5">
          {cashPopups.map((p) => (
            <div
              key={p.id}
              className="animate-float-cash px-3.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 text-white font-mono font-extrabold text-xs sm:text-sm tabular-nums shadow-lg border-2 border-yellow-300 flex items-center gap-1.5"
            >
              <CoinStackSvg className="w-4 h-4" />
              <span>+GH₵ {p.amountGhs.toLocaleString('en-GH', { maximumFractionDigits: 0 })}</span>
            </div>
          ))}
        </div>
      )}

      {/* Bright Tactile Slide-Down In-Game Notification Banners */}
      {toasts.length > 0 && (
        <div className="fixed top-[60px] left-1/2 -translate-x-1/2 z-[60] w-[calc(100vw-20px)] max-w-md pointer-events-none flex flex-col gap-2">
          {toasts.slice(0, 2).map((t) => (
            <div
              key={t.id}
              className={`animate-toast-in pointer-events-auto rounded-2xl px-3.5 py-2.5 border-2 shadow-xl flex items-start justify-between gap-3 text-xs ${
                t.kind === 'warning'
                  ? 'bg-rose-50 border-rose-400 text-rose-950'
                  : t.kind === 'event'
                    ? 'bg-amber-50 border-amber-400 text-amber-950'
                    : 'bg-emerald-50 border-emerald-400 text-emerald-950'
              }`}
            >
              <button
                type="button"
                onClick={() => {
                  if (onTapToast) onTapToast(t);
                  onDismissToast(t.id);
                }}
                className="flex items-start gap-2.5 min-w-0 flex-1 text-left"
              >
                <div className="mt-0.5">{renderIcon(t)}</div>
                <div className="min-w-0">
                  <div className="font-extrabold text-[#1C1611] truncate">{t.title}</div>
                  {t.body && (
                    <div className="text-[11px] text-[#4A3F34] line-clamp-2 mt-0.5">{t.body}</div>
                  )}
                </div>
              </button>
              <button
                type="button"
                onClick={() => onDismissToast(t.id)}
                aria-label="Dismiss notification"
                className="p-1.5 rounded-lg hover:bg-black/5 text-[#5C4F42] shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </>
  );
};
