import React, { useEffect, useState } from 'react';
import { GameState } from '../types/game';
import {
  APP_THEMES,
  PHONE_DOCK_APPS,
  PHONE_FOLDERS,
  PHONE_MAIN_GRID_APPS,
  PhoneFolderDef,
  SmartphoneAppId,
} from '../data/appThemes';
import { getNeighborhood } from '../data/accraData';
import { formatGameTime } from '../engine/simulationEngine';
import accraWallpaper from '../assets/images/accra_phone_wallpaper_1797388715149.jpg';
import {
  Activity,
  ArrowLeft,
  BatteryCharging,
  Clock,
  Grid,
  Navigation,
  Signal,
  Wifi,
  X,
} from 'lucide-react';

export type PhoneAppId = SmartphoneAppId;

interface SmartphoneOverlayProps {
  open: boolean;
  activeApp: PhoneAppId | null;
  state: GameState;
  nowMs: number;
  unreadMessages: number;
  unpaidFines: number;
  pendingBizEvents: number;
  onSelectApp: (app: PhoneAppId) => void;
  onPhoneHome: () => void;
  onClosePhone: () => void;
  children?: React.ReactNode;
}

const COMPACT_PHONE_APPS = new Set<PhoneAppId>([
  'calls',
  'messages',
  'contacts',
  'momo',
  'browser',
  'shopping',
  'entertainment',
  'gist',
  'settings',
]);

export const SmartphoneOverlay: React.FC<SmartphoneOverlayProps> = ({
  open,
  activeApp,
  state,
  nowMs,
  unreadMessages,
  unpaidFines,
  pendingBizEvents,
  onSelectApp,
  onPhoneHome,
  onClosePhone,
  children,
}) => {
  const [openFolder, setOpenFolder] = useState<PhoneFolderDef | null>(null);

  useEffect(() => {
    if (!open) {
      setOpenFolder(null);
      return;
    }
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (openFolder) {
        setOpenFolder(null);
      } else if (activeApp) {
        onPhoneHome();
      } else {
        onClosePhone();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, openFolder, activeApp, onPhoneHome, onClosePhone]);

  if (!open) return null;

  const clock = formatGameTime(state.gameTimeMinutes);
  const hood = getNeighborhood(state.currentNeighborhoodId);
  const theme = activeApp ? APP_THEMES[activeApp] : null;
  const AppIcon = theme?.icon;
  const isLightHeader = activeApp === 'momo';
  const wallpaper = state.phoneWallpaper || 'accra_skyline';

  const isCompactFrame = !activeApp || COMPACT_PHONE_APPS.has(activeApp);
  const energyPct = Math.max(1, Math.min(100, Math.round(state.needs.energy)));

  const travelRemainingSec = state.activeTravel
    ? Math.max(0, Math.ceil((state.activeTravel.arrivalAtMs - nowMs) / 1000))
    : 0;
  const activityRemainingSec = state.activeActivity
    ? Math.max(0, Math.ceil((state.activeActivity.endsAtMs - nowMs) / 1000))
    : 0;

  const getBadge = (id: PhoneAppId): number => {
    if (id === 'messages') return unreadMessages;
    if (id === 'police') return unpaidFines;
    if (id === 'business') return pendingBizEvents;
    if (id === 'calls') {
      return (state.callLogs || []).filter((c) => c.direction === 'missed').length;
    }
    return 0;
  };

  const getFolderBadge = (folder: PhoneFolderDef): number =>
    folder.apps.reduce((sum, appId) => sum + getBadge(appId), 0);

  const renderAppTile = (id: PhoneAppId, darkText = false) => {
    const app = APP_THEMES[id];
    const Icon = app.icon;
    const badge = getBadge(id);
    return (
      <button
        key={id}
        type="button"
        onClick={() => {
          setOpenFolder(null);
          onSelectApp(id);
        }}
        className="game-press group relative flex flex-col items-center gap-1.5 py-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        <div
          className={`w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-2xl flex items-center justify-center border-2 border-white/60 transition-transform group-hover:-translate-y-0.5 ${app.iconTileBg}`}
        >
          <Icon className="w-6 h-6" />
        </div>
        <span
          className={`text-[11px] font-bold text-center leading-tight truncate w-full px-0.5 ${
            darkText
              ? 'text-[#1C1611]'
              : 'text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]'
          }`}
        >
          {app.label}
        </span>
        {badge > 0 && (
          <span className="absolute top-0 right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-rose-600 border-2 border-white text-white text-[10px] font-mono font-bold tabular-nums flex items-center justify-center shadow-md">
            {badge > 9 ? '9+' : badge}
          </span>
        )}
      </button>
    );
  };

  const renderWallpaper = () => {
    if (wallpaper === 'gold_kente') {
      return (
        <div className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-br from-amber-500 via-orange-600 to-emerald-800">
          <div
            className="absolute inset-0 opacity-25"
            style={{
              backgroundImage:
                'repeating-linear-gradient(45deg, #FACC15 0, #FACC15 6px, transparent 6px, transparent 22px), repeating-linear-gradient(-45deg, #047857 0, #047857 6px, transparent 6px, transparent 22px)',
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/60" />
        </div>
      );
    }
    if (wallpaper === 'night_lagoon') {
      return (
        <div className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-b from-[#0F172A] via-[#1E1B4B] to-[#064E3B]">
          <div className="absolute top-12 right-10 w-24 h-24 rounded-full bg-amber-300/20 blur-2xl" />
          <div className="absolute bottom-24 left-8 w-32 h-32 rounded-full bg-cyan-400/20 blur-2xl" />
        </div>
      );
    }
    return (
      <div className="absolute inset-0 z-0 pointer-events-none bg-gradient-to-b from-sky-500 via-amber-400 to-orange-500">
        <img
          src={accraWallpaper}
          alt="Accra Independence Arch skyline"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-bottom opacity-55"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-sky-950/55 via-amber-900/25 to-[#1C1611]/75" />
      </div>
    );
  };

  return (
    <div
      className="fixed inset-0 z-40 sm:bg-black/60 sm:backdrop-blur-sm flex items-center justify-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Ghana Life Smartphone OS"
    >
      {/* Realistic Smartphone Chassis on Desktop/Tablet, Fullscreen on Mobile */}
      <div
        className={`animate-phone-in relative w-full h-full sm:h-[min(92vh,840px)] flex flex-col overflow-hidden bg-[#111318] sm:rounded-[2.5rem] sm:border-[6px] sm:border-[#232732] sm:shadow-[0_24px_70px_rgba(0,0,0,0.65)] transition-[max-width] duration-200 ${
          isCompactFrame ? 'sm:max-w-[460px]' : 'sm:max-w-[920px]'
        }`}
      >
        {/* Top Phone Hardware Notch / Speaker Bar (visible on sm+ frame) */}
        <div className="hidden sm:flex items-center justify-center pt-2 pb-1 bg-black/90 text-zinc-400 shrink-0 relative">
          <div className="w-24 h-4 rounded-full bg-[#1C1E26] border border-white/10 flex items-center justify-between px-2.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400/80" />
            <span className="w-8 h-1 rounded-full bg-zinc-700" />
            <span className="w-2 h-2 rounded-full bg-sky-900 border border-sky-400/40" />
          </div>
        </div>

        {/* PHONE HOME SCREEN */}
        {!activeApp ? (
          <div className="relative flex-1 flex flex-col overflow-hidden">
            {renderWallpaper()}

            {/* Realistic Phone Status Bar */}
            <header className="relative z-10 h-11 px-4 bg-black/25 backdrop-blur-md border-b border-white/15 text-white flex items-center justify-between text-[11px] font-mono tabular-nums shrink-0">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-extrabold text-white">{clock.clockStr}</span>
                <span className="inline-flex items-center gap-1 text-emerald-300 font-sans font-semibold">
                  <Signal className="w-3 h-3" /> GoldLink
                </span>
                <span className="hidden sm:inline text-white/75 font-sans truncate max-w-[105px]">
                  {hood.name}
                </span>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <span className="inline-flex items-center gap-1 text-sky-200 font-bold">
                  <Wifi className="w-3 h-3" />
                  {Math.round(state.finance.dataMb)}MB
                </span>
                <span
                  className={`inline-flex items-center gap-1 font-bold ${
                    energyPct < 25 ? 'text-rose-300' : 'text-yellow-200'
                  }`}
                >
                  <BatteryCharging className="w-3.5 h-3.5" />
                  {energyPct}%
                </span>
                <button
                  type="button"
                  onClick={onClosePhone}
                  aria-label="Put Away Phone"
                  className="ml-1 px-2 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-sans font-bold text-[10px]"
                >
                  Put Away
                </button>
              </div>
            </header>

            {/* Home Screen Content: Clock Widget + Balance Glance + Grid + Folders */}
            <main className="relative z-10 flex-1 overflow-y-auto px-4 pt-4 pb-4 space-y-4">
              {/* Top Phone Clock & Weather/City Widget */}
              <div className="bg-black/30 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3 text-white flex items-center justify-between gap-3">
                <div>
                  <div className="text-2xl font-display font-extrabold tracking-tight leading-none">
                    {clock.clockStr}
                  </div>
                  <div className="text-[11px] text-amber-200 font-semibold mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    Day {clock.day} · {hood.name}
                  </div>
                </div>
                <div className="text-right font-mono tabular-nums text-[11px] space-y-0.5">
                  <div className="text-amber-300 font-bold">
                    MoMo GH₵ {Math.round(state.finance.momo).toLocaleString()}
                  </div>
                  <div className="text-emerald-300 font-semibold">
                    Bank GH₵ {Math.round(state.finance.bank).toLocaleString()}
                  </div>
                  <div className="text-white/80 text-[10px]">{state.profile.phoneNumber}</div>
                </div>
              </div>

              {/* Active App Icons + Folders Grid */}
              <div className="grid grid-cols-4 gap-x-2.5 gap-y-3.5">
                {PHONE_MAIN_GRID_APPS.map((id) => renderAppTile(id))}

                {/* Interactive App Folders with 2x2 Mini Icons */}
                {PHONE_FOLDERS.map((folder) => {
                  const folderBadge = getFolderBadge(folder);
                  return (
                    <button
                      key={folder.id}
                      type="button"
                      onClick={() => setOpenFolder(folder)}
                      className="game-press group relative flex flex-col items-center gap-1.5 py-1 rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
                    >
                      <div className="w-[52px] h-[52px] sm:w-14 sm:h-14 rounded-2xl bg-white/25 backdrop-blur-md border-2 border-white/50 p-1.5 grid grid-cols-2 gap-1 shadow-md">
                        {folder.apps.slice(0, 4).map((subId) => {
                          const SubIcon = APP_THEMES[subId].icon;
                          return (
                            <div
                              key={subId}
                              className={`rounded-md flex items-center justify-center ${APP_THEMES[subId].iconTileBg}`}
                            >
                              <SubIcon className="w-2.5 h-2.5" />
                            </div>
                          );
                        })}
                      </div>
                      <span className="text-[11px] font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)] text-center leading-tight truncate w-full px-0.5">
                        {folder.label}
                      </span>
                      {folderBadge > 0 && (
                        <span className="absolute top-0 right-1 min-w-[19px] h-[19px] px-1 rounded-full bg-rose-600 border-2 border-white text-white text-[10px] font-mono font-bold tabular-nums flex items-center justify-center shadow-md">
                          {folderBadge > 9 ? '9+' : folderBadge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </main>

            {/* Glass Folder Popup Modal */}
            {openFolder && (
              <div
                className="absolute inset-0 z-20 bg-black/50 backdrop-blur-sm flex items-center justify-center p-5"
                onClick={() => setOpenFolder(null)}
              >
                <div
                  onClick={(e) => e.stopPropagation()}
                  className="animate-folder-pop w-full max-w-[340px] bg-white/95 backdrop-blur-xl border-2 border-amber-300 rounded-3xl p-5 shadow-2xl space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-extrabold text-[#1C1611]">{openFolder.label}</h2>
                    <button
                      type="button"
                      onClick={() => setOpenFolder(null)}
                      aria-label="Close Folder"
                      className="w-7 h-7 rounded-full bg-amber-100 text-[#1C1611] flex items-center justify-center"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-3">
                    {openFolder.apps.map((appId) => renderAppTile(appId, true))}
                  </div>
                </div>
              </div>
            )}

            {/* Smartphone Bottom Dock (Calls, Messages, MoMo, Internet) */}
            <div className="relative z-10 px-3 pb-2 shrink-0">
              <div className="bg-white/25 backdrop-blur-xl border border-white/35 rounded-3xl px-3 py-2 grid grid-cols-4 gap-2 shadow-lg">
                {PHONE_DOCK_APPS.map((id) => renderAppTile(id))}
              </div>
            </div>

            {/* Bottom Home Gesture / Exit Bar */}
            <footer className="relative z-10 h-11 bg-black/35 backdrop-blur-md px-4 flex items-center justify-center shrink-0">
              <button
                type="button"
                onClick={onClosePhone}
                className="game-press px-6 py-1.5 rounded-full bg-white/90 hover:bg-white text-[#1C1611] font-extrabold text-[11px] inline-flex items-center gap-1.5 shadow-sm"
              >
                <X className="w-3.5 h-3.5" /> Return to Accra
              </button>
            </footer>
          </div>
        ) : (
          /* ACTIVE PHONE APP INSIDE DEVICE FRAME */
          <div className="flex-1 flex flex-col overflow-hidden bg-[#FBF6EC] text-[#1C1611]">
            {/* Mini Phone Status Bar inside active app */}
            <div className="h-7 px-4 bg-[#111318] text-white flex items-center justify-between text-[10px] font-mono tabular-nums shrink-0">
              <div className="flex items-center gap-2">
                <span className="font-bold">{clock.clockStr}</span>
                <span className="text-emerald-300 font-sans">GoldLink 4G</span>
              </div>
              <div className="flex items-center gap-2.5">
                <span className="text-sky-300">{Math.round(state.finance.dataMb)}MB</span>
                <span className={energyPct < 25 ? 'text-rose-300' : 'text-yellow-300'}>
                  {energyPct}%
                </span>
              </div>
            </div>

            {/* App Header */}
            <header
              className={`h-[52px] px-3 sm:px-5 flex items-center justify-between gap-2 shrink-0 ${
                theme?.headerGradient || 'bg-amber-500 text-white border-b border-amber-300'
              }`}
            >
              <div className="flex items-center gap-2 min-w-0">
                <button
                  type="button"
                  onClick={onPhoneHome}
                  aria-label="Back to Phone Home"
                  className={`game-press min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center ${
                    isLightHeader
                      ? 'bg-zinc-950/15 text-zinc-950 hover:bg-zinc-950/25'
                      : 'bg-white/20 text-white hover:bg-white/30'
                  }`}
                >
                  <ArrowLeft className="w-4.5 h-4.5" />
                </button>

                {AppIcon && theme && (
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border border-white/40 ${theme.iconTileBg}`}
                  >
                    <AppIcon className="w-4 h-4" />
                  </div>
                )}

                <div className="min-w-0">
                  <div
                    className={`font-display font-extrabold text-sm leading-tight truncate ${
                      isLightHeader ? 'text-zinc-950' : 'text-white'
                    }`}
                  >
                    {theme?.label}
                  </div>
                  <div
                    className={`text-[10px] leading-tight truncate hidden sm:block ${
                      isLightHeader ? 'text-zinc-900/80 font-semibold' : 'text-white/90 font-medium'
                    }`}
                  >
                    {theme?.subtitle}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClosePhone}
                className={`game-press min-h-[36px] px-2.5 rounded-xl text-[11px] font-bold flex items-center gap-1 shrink-0 ${
                  isLightHeader
                    ? 'bg-zinc-950/15 text-zinc-950 hover:bg-zinc-950/25'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                <X className="w-3.5 h-3.5" />
                <span>Close</span>
              </button>
            </header>

            {/* Compact Phone App Balances & Live Timer Bar */}
            <div className="bg-[#FFFDF8] border-b border-amber-900/12 px-3 sm:px-5 py-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px] shrink-0">
              <div className="flex items-center gap-3 font-mono tabular-nums">
                <span className="text-[#5C4F42]">
                  Cash <strong className="text-[#1C1611]">₵{Math.round(state.finance.cash).toLocaleString()}</strong>
                </span>
                <span className="text-amber-800">
                  MoMo <strong>₵{Math.round(state.finance.momo).toLocaleString()}</strong>
                </span>
                <span className="text-emerald-700">
                  Bank <strong>₵{Math.round(state.finance.bank).toLocaleString()}</strong>
                </span>
              </div>

              {(state.activeTravel || state.activeActivity) && (
                <div className="flex flex-wrap items-center gap-2 text-[11px]">
                  {state.activeTravel && (
                    <span className="inline-flex items-center gap-1 text-sky-700 font-bold font-mono">
                      <Navigation className="w-3 h-3" /> {travelRemainingSec}s
                    </span>
                  )}
                  {state.activeActivity && (
                    <span className="inline-flex items-center gap-1 text-emerald-700 font-bold font-mono">
                      <Activity className="w-3 h-3" /> {activityRemainingSec}s
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Active App Content */}
            <main className="flex-1 overflow-y-auto px-3 sm:px-5 pt-3.5 pb-6 bg-[#FBF6EC]">
              <div className="max-w-4xl mx-auto">{children}</div>
            </main>

            {/* Phone Bottom Navigation Bar */}
            <footer className="h-[50px] bg-[#FFFDF8] border-t border-amber-900/15 px-4 flex items-center justify-between shrink-0">
              <button
                type="button"
                onClick={onPhoneHome}
                className="game-press min-h-[36px] px-4 rounded-xl bg-gradient-to-r from-amber-400 to-orange-500 text-zinc-950 font-extrabold text-xs flex items-center gap-1.5 shadow-xs"
              >
                <Grid className="w-3.5 h-3.5" /> Home Screen
              </button>

              <button
                type="button"
                onClick={onClosePhone}
                className="game-press min-h-[36px] px-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-[#1C1611] font-bold text-xs flex items-center gap-1.5"
              >
                <X className="w-3.5 h-3.5" /> Put Away
              </button>
            </footer>
          </div>
        )}
      </div>
    </div>
  );
};
