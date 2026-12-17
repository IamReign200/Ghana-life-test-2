import React from 'react';
import { GameState, NavSection } from '../types/game';
import { getNeighborhood } from '../data/accraData';
import { formatGameTime } from '../engine/simulationEngine';
import {
  Activity,
  Bell,
  Clock,
  Home,
  Landmark,
  Map,
  MapPin,
  Navigation,
  Smartphone,
  User,
} from 'lucide-react';

interface TopStatusBarProps {
  state: GameState;
  nowMs: number;
  activeSection: NavSection;
  phoneOpen: boolean;
  unreadNotifications: number;
  phoneAlertBadge: number;
  onNavigateMain: (section: 'home' | 'map' | 'bank' | 'profile') => void;
  onTogglePhone: () => void;
  onOpenNotifications: () => void;
}

export const TopStatusBar: React.FC<TopStatusBarProps> = ({
  state,
  nowMs,
  activeSection,
  phoneOpen,
  unreadNotifications,
  phoneAlertBadge,
  onNavigateMain,
  onTogglePhone,
  onOpenNotifications,
}) => {
  const hood = getNeighborhood(state.currentNeighborhoodId);
  const clock = formatGameTime(state.gameTimeMinutes);

  const travelRemainingSec = state.activeTravel
    ? Math.max(0, Math.ceil((state.activeTravel.arrivalAtMs - nowMs) / 1000))
    : 0;
  const activityRemainingSec = state.activeActivity
    ? Math.max(0, Math.ceil((state.activeActivity.endsAtMs - nowMs) / 1000))
    : 0;

  const bottomTabs: {
    id: 'map' | 'home' | 'bank' | 'profile';
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: 'map', label: 'Accra Map', icon: Map },
    { id: 'home', label: 'Home', icon: Home },
    { id: 'bank', label: 'Bank', icon: Landmark },
    { id: 'profile', label: 'Character', icon: User },
  ];

  return (
    <>
      {/* TOP BAR: Warm Ivory / Dark-Brown Bar with Accra Clock, Zone, Bell & Top-Right Phone Launcher */}
      <header className="sticky top-0 z-30 h-[58px] px-3 sm:px-6 bg-[#FFFDF8]/95 backdrop-blur-xl border-b-2 border-amber-300/60 text-[#1C1611] shadow-sm flex items-center justify-between gap-2">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <div className="flex items-center gap-1.5 font-mono tabular-nums text-xs sm:text-sm font-extrabold text-[#1C1611] shrink-0">
            <Clock className="w-4 h-4 text-amber-600" />
            <span>{clock.clockStr}</span>
            <span className="text-[11px] font-bold text-amber-800 bg-amber-100 border border-amber-300/70 px-1.5 py-0.5 rounded-md">
              D{clock.day}
            </span>
            {state.speedMultiplier !== 1 && (
              <span
                className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                  state.speedMultiplier < 1
                    ? 'text-sky-800 bg-sky-100'
                    : 'text-orange-800 bg-orange-100'
                }`}
              >
                {state.speedMultiplier}x
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateMain('map')}
            className="game-press min-h-[38px] px-2.5 py-1 rounded-xl bg-amber-50 border border-amber-300/80 hover:border-sky-500 flex items-center gap-1.5 text-xs text-[#1C1611] truncate max-w-[130px] sm:max-w-[200px]"
          >
            <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
            <span className="truncate font-bold">{hood.name}</span>
          </button>

          {state.government.electedOffice && !state.activeTravel && !state.activeActivity && (
            <span className="hidden lg:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-extrabold truncate max-w-[210px]">
              <Landmark className="w-3.5 h-3.5 text-amber-700 shrink-0" />
              <span className="truncate">{state.government.electedOffice}</span>
            </span>
          )}

          {state.activeTravel && (
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-100 border border-sky-300 text-sky-900 text-[11px] font-mono font-bold tabular-nums">
              <Navigation className="w-3 h-3" />
              {getNeighborhood(state.activeTravel.toId).name} ({travelRemainingSec}s)
            </span>
          )}
          {state.activeActivity && (
            <span className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-900 text-[11px] font-mono font-bold tabular-nums">
              <Activity className="w-3 h-3" />
              {state.activeActivity.label} ({activityRemainingSec}s)
            </span>
          )}
        </div>

        {/* Right Controls: Notification Bell + Glowing Smartphone Button */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label="Open Notifications"
            className="game-press relative min-h-[42px] min-w-[42px] rounded-xl bg-amber-50 hover:bg-amber-100 border border-amber-300/80 flex items-center justify-center text-[#1C1611]"
          >
            <Bell className={`w-4.5 h-4.5 ${unreadNotifications > 0 ? 'text-orange-600' : 'text-[#5C4F42]'}`} />
            {unreadNotifications > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 border-2 border-[#FFFDF8] text-white text-[10px] font-mono font-bold tabular-nums flex items-center justify-center">
                {unreadNotifications > 9 ? '9+' : unreadNotifications}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={onTogglePhone}
            aria-label={phoneOpen ? 'Close Phone' : 'Open Smartphone OS'}
            className={`game-press relative min-h-[42px] px-3.5 rounded-2xl border-2 flex items-center gap-2 font-extrabold text-xs transition-all ${
              phoneOpen
                ? 'bg-amber-400 text-[#1C1611] border-amber-500 shadow-[0_3px_0_0_rgba(180,83,9,0.75)]'
                : 'bg-gradient-to-r from-amber-400 to-orange-500 text-zinc-950 border-amber-300 shadow-[0_3px_0_0_rgba(194,65,12,0.8)] hover:brightness-105'
            }`}
          >
            <Smartphone className="w-4 h-4 shrink-0" />
            <span>{phoneOpen ? 'Close' : 'Phone'}</span>
            {!phoneOpen && phoneAlertBadge > 0 && (
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-rose-600 text-white text-[10px] font-mono font-bold tabular-nums flex items-center justify-center border border-white">
                {phoneAlertBadge > 9 ? '9+' : phoneAlertBadge}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Fixed 4-Button Bottom Navigation Bar (Accra Map, Home, Bank, Character) */}
      {!phoneOpen && (
        <nav
          aria-label="Main Life Navigation"
          className="fixed bottom-0 left-0 right-0 z-30 h-[62px] bg-[#FFFDF8]/95 backdrop-blur-xl border-t-2 border-amber-300/60 px-2 sm:px-6 grid grid-cols-4 gap-1.5 shadow-[0_-6px_22px_rgba(28,22,17,0.1)]"
        >
          {bottomTabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeSection === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => onNavigateMain(tab.id)}
                className={`game-press min-h-[46px] my-1.5 rounded-2xl flex flex-col items-center justify-center gap-0.5 transition-all whitespace-nowrap ${
                  active
                    ? tab.id === 'bank'
                      ? 'bg-emerald-600 text-white shadow-sm ring-1 ring-emerald-300/60'
                      : tab.id === 'map'
                        ? 'bg-sky-600 text-white shadow-sm ring-1 ring-sky-300/60'
                        : tab.id === 'profile'
                          ? 'bg-orange-500 text-white shadow-sm ring-1 ring-amber-300/60'
                          : 'bg-amber-500 text-zinc-950 shadow-sm ring-1 ring-amber-200'
                    : 'text-[#5C4F42] hover:text-[#1C1611] hover:bg-amber-100/70'
                }`}
              >
                <Icon className="w-4.5 h-4.5" />
                <span className="text-[11px] font-extrabold leading-none">{tab.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </>
  );
};
