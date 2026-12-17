import React from 'react';
import { NavSection } from '../types/game';
import {
  Briefcase,
  Building2,
  Car,
  Flame,
  Home,
  Landmark,
  Map,
  Menu,
  MessageSquare,
  Newspaper,
  Settings,
  ShieldAlert,
  Shirt,
  Smartphone,
  User,
  Users,
  HeartHandshake,
  UtensilsCrossed,
  GraduationCap,
  Scale,
  X,
} from 'lucide-react';

interface NavItem {
  id: NavSection;
  label: string;
  group: string;
  icon: React.ComponentType<{ className?: string }>;
}

export const NAV_ITEMS: NavItem[] = [
  { id: 'profile', label: 'Profile', group: 'Core', icon: User },
  { id: 'map', label: 'Map', group: 'Core', icon: Map },
  { id: 'food', label: 'Food', group: 'Core', icon: UtensilsCrossed },
  { id: 'education', label: 'Education', group: 'Work & Trade', icon: GraduationCap },
  { id: 'jobs', label: 'Careers', group: 'Work & Trade', icon: Briefcase },
  { id: 'hustle', label: 'Hustle', group: 'Work & Trade', icon: Flame },
  { id: 'business', label: 'My Business', group: 'Work & Trade', icon: Building2 },
  { id: 'momo', label: 'MoMo', group: 'Finance', icon: Smartphone },
  { id: 'bank', label: 'Bank', group: 'Finance', icon: Landmark },
  { id: 'houses', label: 'Houses', group: 'Assets', icon: Home },
  { id: 'vehicles', label: 'Vehicles', group: 'Assets', icon: Car },
  { id: 'boutique', label: 'Boutique', group: 'Assets', icon: Shirt },
  { id: 'friends', label: 'Friends', group: 'Social & City', icon: Users },
  { id: 'family', label: 'Family', group: 'Social & City', icon: HeartHandshake },
  { id: 'messages', label: 'Messages', group: 'Social & City', icon: MessageSquare },
  { id: 'gist', label: 'Ghana Gist', group: 'Social & City', icon: Newspaper },
  { id: 'government', label: 'Government', group: 'Civic', icon: Scale },
  { id: 'police', label: 'Police', group: 'Civic', icon: ShieldAlert },
  { id: 'settings', label: 'Settings', group: 'Civic', icon: Settings },
];

interface NavigationDrawerProps {
  activeSection: NavSection;
  onSelect: (section: NavSection) => void;
  drawerOpen: boolean;
  onCloseDrawer: () => void;
  onOpenDrawer: () => void;
  unreadMessages: number;
  unpaidFines: number;
}

export const NavigationDrawer: React.FC<NavigationDrawerProps> = ({
  activeSection,
  onSelect,
  drawerOpen,
  onCloseDrawer,
  onOpenDrawer,
  unreadMessages,
  unpaidFines,
}) => {
  const groups = ['Core', 'Work & Trade', 'Finance', 'Assets', 'Social & City', 'Civic'];

  const renderLinks = (closeOnClick: boolean) => (
    <div className="space-y-5 pb-6">
      {groups.map((group) => (
        <div key={group}>
          <div className="px-3 mb-1.5 text-[11px] font-semibold tracking-wider text-zinc-500">
            {group}
          </div>
          <div className="space-y-1">
            {NAV_ITEMS.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const isActive = activeSection === item.id;
              const count =
                item.id === 'messages'
                  ? unreadMessages
                  : item.id === 'police'
                    ? unpaidFines
                    : 0;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.id);
                    if (closeOnClick) onCloseDrawer();
                  }}
                  className={`w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between text-sm transition-colors ${
                    isActive
                      ? 'bg-amber-500 text-zinc-950 font-semibold'
                      : 'text-zinc-300 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  <span className="flex items-center gap-3 whitespace-nowrap">
                    <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-zinc-950' : 'text-zinc-400'}`} />
                    <span>{item.label}</span>
                  </span>
                  {count > 0 && (
                    <span
                      className={`text-xs font-mono tabular-nums px-1.5 py-0.5 rounded-md ${
                        isActive ? 'bg-zinc-950/20 text-zinc-950' : 'bg-amber-500/20 text-amber-300'
                      }`}
                    >
                      {count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <>
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 border-r border-white/[0.08] bg-[#0D0F14] min-h-screen p-4">
        <div className="mb-5 px-3 pt-1">
          <div className="font-display text-xl font-bold text-white tracking-tight">GHANA LIFE</div>
          <div className="text-xs text-zinc-400 mt-0.5">Accra City Menu</div>
        </div>
        {renderLinks(false)}
      </aside>

      {/* Mobile Slide-Over Drawer */}
      {drawerOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={onCloseDrawer}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] bg-[#0D0F14] border-r border-white/10 h-full overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-5 px-2">
              <div>
                <div className="font-display text-lg font-bold text-white">GHANA LIFE</div>
                <div className="text-xs text-zinc-400">All 18 City Sections</div>
              </div>
              <button
                type="button"
                onClick={onCloseDrawer}
                aria-label="Close Menu"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-zinc-400 hover:text-white hover:bg-white/[0.06]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderLinks(true)}
          </aside>
        </div>
      )}

      {/* Mobile Fixed Bottom Thumb-Zone Bar (60px height) */}
      <nav
        aria-label="Primary Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 h-16 bg-[#0D0F14]/95 backdrop-blur-md border-t border-white/[0.08] grid grid-cols-5 items-center px-1"
      >
        {(
          [
            { id: 'profile', label: 'Profile', icon: User },
            { id: 'map', label: 'Map', icon: Map },
            { id: 'momo', label: 'MoMo', icon: Smartphone },
            { id: 'food', label: 'Food', icon: UtensilsCrossed },
          ] as const
        ).map((tab) => {
          const Icon = tab.icon;
          const active = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onSelect(tab.id)}
              className={`min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl transition-colors ${
                active ? 'text-amber-400 font-semibold' : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] tracking-tight whitespace-nowrap">{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={onOpenDrawer}
          className="min-h-[44px] flex flex-col items-center justify-center gap-0.5 rounded-xl text-zinc-300 hover:text-white relative"
        >
          <Menu className="w-5 h-5" />
          <span className="text-[10px] tracking-tight whitespace-nowrap">Menu</span>
          {unreadMessages > 0 && (
            <span className="absolute top-2 right-5 w-2 h-2 rounded-full bg-amber-400" />
          )}
        </button>
      </nav>
    </>
  );
};
