import React, { useEffect, useMemo, useState } from 'react';
import { CallRecord, GameState, LivingNPC } from '../../types/game';
import {
  BOUTIQUE_CATALOG,
  FOOD_CATALOG,
  getNeighborhood,
  HANGOUT_CATALOG,
  INVESTMENT_PRODUCTS,
  LOAN_PRODUCTS,
  NEIGHBORHOODS,
  PHARMACY_CATALOG,
  PREMIER_LEAGUE_MATCHES,
  PROPERTY_CATALOG,
} from '../../data/accraData';
import { CAREER_TRACKS, FURNITURE_CATALOG } from '../../data/expansionData';
import { formatGameTime, formatGhs } from '../../engine/simulationEngine';
import { PhoneAppId } from '../SmartphoneOverlay';
import { NpcAvatar } from '../NpcAvatar';
import {
  Briefcase,
  Building2,
  Car,
  Compass,
  Delete,
  Flame,
  Gamepad2,
  Globe,
  Heart,
  Home as HomeIcon,
  Landmark,
  MapPin,
  MessageCircle,
  Newspaper,
  Phone,
  PhoneCall,
  PhoneIncoming,
  PhoneMissed,
  PhoneOff,
  PhoneOutgoing,
  Pill,
  Search,
  Shirt,
  ShoppingBag,
  Sparkles,
  ThumbsUp,
  Trophy,
  UserPlus,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';

interface PhoneAppsViewProps {
  mode: 'contacts' | 'calls' | 'browser' | 'shopping' | 'entertainment';
  state: GameState;
  onNpcAction: (
    npcId: string,
    action:
      | 'meet'
      | 'call'
      | 'hangout'
      | 'gift'
      | 'date'
      | 'propose'
      | 'betray'
      | 'peace'
      | 'argue'
      | 'pitch_biz'
      | 'apologize'
  ) => { ok: boolean; message: string };
  onMakePhoneCall: (npcId: string) => {
    ok: boolean;
    message: string;
    callRecord?: CallRecord;
    spokenLine?: string;
  };
  onOpenChatWithNpc: (npcId: string) => void;
  onOpenApp: (app: PhoneAppId) => void;
  onOpenMap: () => void;
  onBuyFood: (foodId: string, method: 'cash' | 'momo') => { ok: boolean; message: string };
  onBuyPharmacy: (itemId: string, method: 'cash' | 'momo') => { ok: boolean; message: string };
  onBuyOrEquipBoutique: (itemId: string) => { ok: boolean; message: string };
  onBuyFurniture: (furnitureId: string) => { ok: boolean; message: string };
  onWeekendHangout: (hangoutId: string) => { ok: boolean; message: string };
  onPlaceFootballBet: (
    matchId: string,
    pick: string,
    odds: number,
    stakeGhs: number
  ) => { ok: boolean; message: string };
  onLikeGist: (gistId: string) => void;
}

interface ActiveCallSession {
  npc: LivingNPC;
  status: 'dialing' | 'connected';
  spokenLine: string;
  startedAtMs: number;
}

export const PhoneAppsView: React.FC<PhoneAppsViewProps> = ({
  mode,
  state,
  onNpcAction,
  onMakePhoneCall,
  onOpenChatWithNpc,
  onOpenApp,
  onOpenMap,
  onBuyFood,
  onBuyPharmacy,
  onBuyOrEquipBoutique,
  onBuyFurniture,
  onWeekendHangout,
  onPlaceFootballBet,
  onLikeGist,
}) => {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Contacts state
  const [contactSearch, setContactSearch] = useState('');
  const [contactFilter, setContactFilter] = useState<'all' | 'family' | 'friends' | 'romance'>('all');

  // Calls state
  const [callTab, setCallTab] = useState<'recents' | 'speed' | 'keypad'>('recents');
  const [dialDigits, setDialDigits] = useState('');
  const [activeCall, setActiveCall] = useState<ActiveCallSession | null>(null);
  const [callElapsedSec, setCallElapsedSec] = useState(0);

  // Browser state
  const [browserTab, setBrowserTab] = useState<'accra_live' | 'cediwatch' | 'jobs_biz' | 'real_estate'>('accra_live');

  // Shopping state
  const [shopTab, setShopTab] = useState<'fashion' | 'chop' | 'pharmacy' | 'furniture'>('fashion');
  const [payMethod, setPayMethod] = useState<'momo' | 'cash'>('momo');

  // Entertainment state
  const [entTab, setEntTab] = useState<'hangouts' | 'football' | 'gist'>('hangouts');
  const [betStake, setBetStake] = useState(50);

  const livingNpcs = state.livingNpcs || [];
  const hood = getNeighborhood(state.currentNeighborhoodId);
  const clock = formatGameTime(state.gameTimeMinutes);

  // Live timer while active call overlay is open
  useEffect(() => {
    if (!activeCall) {
      setCallElapsedSec(0);
      return;
    }
    const connectTimer = window.setTimeout(() => {
      setActiveCall((prev) => (prev ? { ...prev, status: 'connected' } : prev));
    }, 950);
    const interval = window.setInterval(() => {
      setCallElapsedSec(Math.max(0, Math.floor((Date.now() - activeCall.startedAtMs) / 1000)));
    }, 500);
    return () => {
      window.clearTimeout(connectTimer);
      window.clearInterval(interval);
    };
  }, [activeCall?.npc.id, activeCall?.startedAtMs]);

  const startCall = (npc: LivingNPC) => {
    const res = onMakePhoneCall(npc.id);
    setFeedback({ ok: res.ok, text: res.message });
    if (res.ok) {
      setActiveCall({
        npc,
        status: 'dialing',
        spokenLine:
          res.spokenLine ||
          `Charlie ${state.profile.firstName}! Good hearing your voice. Things are moving steady in ${getNeighborhood(npc.currentNeighborhoodId).name}.`,
        startedAtMs: Date.now(),
      });
    }
  };

  const renderFeedback = () =>
    feedback && (
      <div
        className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border ${
          feedback.ok
            ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
            : 'bg-rose-50 border-rose-300 text-rose-800'
        }`}
      >
        {feedback.text}
      </div>
    );

  // Interactive In-Call Overlay shared by Contacts & Calls
  const renderActiveCallOverlay = () => {
    if (!activeCall) return null;
    const mins = Math.floor(callElapsedSec / 60);
    const secs = callElapsedSec % 60;
    const timerLabel = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    const npcHood = getNeighborhood(activeCall.npc.currentNeighborhoodId);

    return (
      <div className="rounded-3xl bg-gradient-to-b from-emerald-950 via-zinc-900 to-zinc-950 text-white p-5 border border-emerald-500/40 shadow-2xl space-y-4">
        <div className="flex items-center justify-between text-[11px] text-emerald-300 font-semibold">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            {activeCall.status === 'dialing' ? 'Ringing GoldLink HD...' : 'Connected · GoldLink HD'}
          </span>
          <span className="font-mono tabular-nums">{timerLabel}</span>
        </div>

        <div className="flex flex-col items-center text-center gap-2 py-2">
          <div className="p-1 rounded-full bg-emerald-500/20 border-2 border-emerald-400/60">
            <NpcAvatar seed={activeCall.npc.id} size="lg" />
          </div>
          <div>
            <div className="text-base font-extrabold">{activeCall.npc.name}</div>
            <div className="text-xs text-zinc-300">
              {activeCall.npc.playerRelation} · {activeCall.npc.occupation}
            </div>
            <div className="text-[11px] text-emerald-300 mt-0.5">
              {activeCall.npc.phoneNumber} · {npcHood.name}
            </div>
          </div>
        </div>

        <div className="bg-white/10 border border-white/15 rounded-2xl p-3.5 text-xs text-zinc-100 leading-relaxed">
          {activeCall.status === 'dialing' ? (
            <span className="text-emerald-200 italic">Dialing {activeCall.npc.name}…</span>
          ) : (
            <span>“{activeCall.spokenLine}”</span>
          )}
        </div>

        <div className="grid grid-cols-3 gap-2 pt-1">
          <button
            type="button"
            onClick={() => {
              const targetId = activeCall.npc.id;
              setActiveCall(null);
              onOpenChatWithNpc(targetId);
            }}
            className="game-press min-h-[42px] rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center justify-center gap-1"
          >
            <MessageCircle className="w-3.5 h-3.5" /> Text
          </button>
          <button
            type="button"
            onClick={() => {
              const r = onNpcAction(activeCall.npc.id, 'gift');
              setFeedback({ ok: r.ok, text: r.message });
            }}
            className="game-press min-h-[42px] rounded-xl bg-amber-500/20 hover:bg-amber-500/30 border border-amber-400/40 text-amber-200 text-xs font-bold flex items-center justify-center gap-1"
          >
            <Wallet className="w-3.5 h-3.5" /> MoMo ₵50
          </button>
          <button
            type="button"
            onClick={() => setActiveCall(null)}
            className="game-press min-h-[42px] rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold flex items-center justify-center gap-1 shadow-md"
          >
            <PhoneOff className="w-3.5 h-3.5" /> End Call
          </button>
        </div>
      </div>
    );
  };

  // =========================================================================
  // 1. CONTACTS APP
  // =========================================================================
  if (mode === 'contacts') {
    const knownContacts = livingNpcs.filter(
      (n) =>
        n.group === 'family' ||
        n.group === 'friends' ||
        n.playerRelation !== 'Stranger' ||
        n.partnerId === 'player'
    );

    const filtered = knownContacts.filter((n) => {
      const q = contactSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        n.name.toLowerCase().includes(q) ||
        n.occupation.toLowerCase().includes(q) ||
        n.phoneNumber.includes(q) ||
        getNeighborhood(n.homeNeighborhoodId).name.toLowerCase().includes(q);
      if (!matchesSearch) return false;
      if (contactFilter === 'family') return n.group === 'family';
      if (contactFilter === 'friends')
        return n.group === 'friends' || n.playerRelation === 'Friend' || n.playerRelation === 'Best Friend';
      if (contactFilter === 'romance')
        return n.playerRelation === 'Dating' || n.playerRelation === 'Spouse' || n.romance > 15;
      return true;
    });

    return (
      <div className="space-y-3.5">
        {renderActiveCallOverlay()}
        {renderFeedback()}

        {/* Address Book Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-4 text-white shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold flex items-center gap-1.5">
                <Users className="w-4 h-4 text-indigo-200" /> My Contacts
              </h2>
              <p className="text-[11px] text-indigo-100 mt-0.5">
                {knownContacts.length} saved numbers · Airtime: {formatGhs(state.finance.airtimeGhs)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenApp('friends')}
              className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-bold"
            >
              Meet People
            </button>
          </div>

          <div className="relative mt-3">
            <Search className="w-3.5 h-3.5 text-indigo-200 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={contactSearch}
              onChange={(e) => setContactSearch(e.target.value)}
              placeholder="Search name, number, job, or hood..."
              className="w-full min-h-[38px] pl-8 pr-3 rounded-xl bg-white/15 border border-white/25 text-xs text-white placeholder:text-indigo-200 focus:outline-none focus:bg-white/20"
            />
          </div>
        </div>

        {/* Category Filter */}
        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              { id: 'all', label: `All (${knownContacts.length})` },
              { id: 'family', label: 'Family' },
              { id: 'friends', label: 'Friends' },
              { id: 'romance', label: 'Romance' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setContactFilter(f.id)}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 ${
                contactFilter === f.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-[#5C4F42] border-amber-200'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Contact List */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-amber-200 rounded-2xl p-6 text-center space-y-2">
            <div className="text-xs font-bold text-[#1C1611]">No matching contacts</div>
            <p className="text-[11px] text-[#5C4F42]">
              Meet new people around {hood.name} or in Friends & Dating to grow your phonebook.
            </p>
            <button
              type="button"
              onClick={() => onOpenApp('friends')}
              className="game-press min-h-[36px] px-3.5 rounded-xl bg-indigo-600 text-white text-xs font-bold inline-flex items-center gap-1"
            >
              <UserPlus className="w-3.5 h-3.5" /> Meet People in Accra
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            {filtered.slice(0, 28).map((npc) => {
              const npcHood = getNeighborhood(npc.currentNeighborhoodId);
              return (
                <div
                  key={npc.id}
                  className="bg-white border border-amber-200/80 rounded-2xl p-3.5 space-y-2.5 shadow-sm"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <NpcAvatar seed={npc.id} size="sm" />
                      <div className="min-w-0">
                        <div className="text-sm font-extrabold text-[#1C1611] truncate">{npc.name}</div>
                        <div className="text-[11px] text-[#5C4F42] truncate">
                          {npc.occupation} · {npcHood.name}
                        </div>
                        <div className="text-[11px] font-mono text-indigo-700 mt-0.5">{npc.phoneNumber}</div>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span
                        className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                          npc.playerRelation === 'Rival'
                            ? 'bg-rose-100 text-rose-800'
                            : npc.playerRelation === 'Spouse' || npc.playerRelation === 'Dating'
                              ? 'bg-pink-100 text-pink-800'
                              : 'bg-indigo-50 text-indigo-700'
                        }`}
                      >
                        {npc.playerRelation}
                      </span>
                      <div className="text-[10px] font-mono font-bold text-[#5C4F42] mt-1">
                        Bond {npc.affection}%
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5">
                    <button
                      type="button"
                      onClick={() => startCall(npc)}
                      className="game-press min-h-[36px] rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <Phone className="w-3 h-3" /> Call
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenChatWithNpc(npc.id)}
                      className="game-press min-h-[36px] rounded-xl bg-[#FBF6EC] border border-amber-200 hover:border-amber-400 text-[#1C1611] text-[11px] font-bold flex items-center justify-center gap-1"
                    >
                      <MessageCircle className="w-3 h-3 text-emerald-600" /> Chat
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const r = onNpcAction(npc.id, 'hangout');
                        setFeedback({ ok: r.ok, text: r.message });
                      }}
                      className="game-press min-h-[36px] rounded-xl bg-[#FBF6EC] border border-amber-200 hover:border-amber-400 text-[#1C1611] text-[11px] font-bold"
                    >
                      Chill ₵35
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const r = onNpcAction(npc.id, 'gift');
                        setFeedback({ ok: r.ok, text: r.message });
                      }}
                      className="game-press min-h-[36px] rounded-xl bg-amber-100 border border-amber-300 text-amber-900 text-[11px] font-bold"
                    >
                      Gift ₵50
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 2. CALLS APP (RECENTS + SPEED DIAL + KEYPAD)
  // =========================================================================
  if (mode === 'calls') {
    const callLogs = state.callLogs || [];
    const speedContacts = livingNpcs
      .filter((n) => n.group === 'family' || n.partnerId === 'player' || n.affection >= 45)
      .slice(0, 8);

    const normalizedDial = dialDigits.replace(/\D/g, '');
    const keypadMatches =
      normalizedDial.length >= 2
        ? livingNpcs
            .filter((n) => n.phoneNumber.replace(/\D/g, '').includes(normalizedDial))
            .slice(0, 4)
        : [];

    const handleDialCall = () => {
      if (keypadMatches.length > 0) {
        startCall(keypadMatches[0]);
        return;
      }
      setFeedback({
        ok: false,
        text: normalizedDial
          ? `No Accra subscriber matched "${dialDigits}". Pick a contact from Speed Dial or Contacts.`
          : 'Enter digits or pick someone from Speed Dial to place a call.',
      });
    };

    return (
      <div className="space-y-3.5">
        {renderActiveCallOverlay()}
        {renderFeedback()}

        {/* Call Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-700 rounded-2xl p-4 text-white shadow-sm flex items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-extrabold flex items-center gap-1.5">
              <PhoneCall className="w-4 h-4 text-emerald-200" /> GoldLink Phone
            </h2>
            <p className="text-[11px] text-emerald-100 mt-0.5">
              Your No: {state.profile.phoneNumber} · Airtime: {formatGhs(state.finance.airtimeGhs)}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenApp('momo')}
            className="px-2.5 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-bold"
          >
            Top Up
          </button>
        </div>

        {/* Sub-Tabs */}
        <div className="grid grid-cols-3 gap-1 p-1 bg-white border border-amber-200 rounded-xl">
          {(
            [
              { id: 'recents', label: `Recents (${callLogs.length})` },
              { id: 'speed', label: 'Speed Dial' },
              { id: 'keypad', label: 'Keypad' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCallTab(t.id)}
              className={`min-h-[36px] rounded-lg text-xs font-bold ${
                callTab === t.id ? 'bg-emerald-600 text-white shadow-sm' : 'text-[#5C4F42]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {callTab === 'recents' && (
          <div className="space-y-2">
            {callLogs.length === 0 ? (
              <div className="bg-white border border-amber-200 rounded-2xl p-6 text-center space-y-2">
                <Phone className="w-6 h-6 text-emerald-600 mx-auto" />
                <div className="text-xs font-bold text-[#1C1611]">No recent calls yet</div>
                <p className="text-[11px] text-[#5C4F42]">
                  Call family, friends, or partners from Speed Dial or Keypad (GH₵ 2 airtime per call).
                </p>
                <button
                  type="button"
                  onClick={() => setCallTab('speed')}
                  className="game-press min-h-[36px] px-4 rounded-xl bg-emerald-600 text-white text-xs font-bold"
                >
                  Open Speed Dial
                </button>
              </div>
            ) : (
              callLogs.map((log) => {
                const npc = livingNpcs.find((n) => n.id === log.npcId);
                return (
                  <div
                    key={log.id}
                    className="bg-white border border-amber-200/80 rounded-2xl p-3 flex items-center justify-between gap-2 shadow-sm"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                          log.direction === 'missed'
                            ? 'bg-rose-100 text-rose-600'
                            : log.direction === 'incoming'
                              ? 'bg-sky-100 text-sky-600'
                              : 'bg-emerald-100 text-emerald-600'
                        }`}
                      >
                        {log.direction === 'missed' ? (
                          <PhoneMissed className="w-4 h-4" />
                        ) : log.direction === 'incoming' ? (
                          <PhoneIncoming className="w-4 h-4" />
                        ) : (
                          <PhoneOutgoing className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-[#1C1611] truncate">{log.name}</div>
                        <div className="text-[11px] text-[#5C4F42] truncate">{log.summary}</div>
                        <div className="text-[10px] text-[#8A7B6A] font-mono">
                          {log.phoneNumber} · {log.durationSec}s · {log.gameTimeLabel}
                        </div>
                      </div>
                    </div>
                    {npc && (
                      <button
                        type="button"
                        onClick={() => startCall(npc)}
                        className="game-press min-h-[36px] px-3 rounded-xl bg-emerald-600 text-white text-xs font-bold shrink-0 inline-flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3" /> Call
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        )}

        {callTab === 'speed' && (
          <div className="grid grid-cols-2 gap-2.5">
            {speedContacts.map((npc) => (
              <div
                key={npc.id}
                className="bg-white border border-amber-200/80 rounded-2xl p-3 flex flex-col justify-between gap-2 shadow-sm"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <NpcAvatar seed={npc.id} size="sm" />
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#1C1611] truncate">{npc.name}</div>
                    <div className="text-[10px] text-[#5C4F42] truncate">{npc.playerRelation}</div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => startCall(npc)}
                  className="game-press min-h-[36px] w-full rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Phone className="w-3 h-3" /> Call (₵2)
                </button>
              </div>
            ))}
          </div>
        )}

        {callTab === 'keypad' && (
          <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="bg-[#FBF6EC] border border-amber-200 rounded-xl px-3 py-2.5 flex items-center justify-between gap-2">
              <input
                type="text"
                readOnly
                value={dialDigits || 'Enter Accra number (e.g. 024...)'}
                className={`w-full bg-transparent text-center font-mono text-base font-bold focus:outline-none ${
                  dialDigits ? 'text-[#1C1611]' : 'text-[#8A7B6A] text-xs font-sans'
                }`}
              />
              {dialDigits && (
                <button
                  type="button"
                  onClick={() => setDialDigits((d) => d.slice(0, -1))}
                  className="p-1.5 rounded-lg hover:bg-amber-100 text-[#5C4F42]"
                  aria-label="Backspace"
                >
                  <Delete className="w-4 h-4" />
                </button>
              )}
            </div>

            {keypadMatches.length > 0 && (
              <div className="space-y-1.5">
                {keypadMatches.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => startCall(m)}
                    className="w-full flex items-center justify-between px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-left hover:bg-emerald-100"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-[#1C1611]">{m.name}</div>
                      <div className="text-[11px] font-mono text-emerald-700">{m.phoneNumber}</div>
                    </div>
                    <span className="text-[11px] font-bold text-emerald-700">Tap to Call</span>
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-3 gap-2">
              {['1', '2', '3', '4', '5', '6', '7', '8', '9', '*', '0', '#'].map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDialDigits((d) => (d.length < 13 ? d + k : d))}
                  className="game-press h-12 rounded-2xl bg-[#FBF6EC] hover:bg-amber-100 border border-amber-200 text-base font-extrabold text-[#1C1611] font-mono"
                >
                  {k}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleDialCall}
              className="game-press w-full min-h-[44px] rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm"
            >
              <Phone className="w-4 h-4" /> Call Now (GH₵ 2 Airtime)
            </button>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 3. ACCRANET BROWSER
  // =========================================================================
  if (mode === 'browser') {
    const urls: Record<typeof browserTab, string> = {
      accra_live: 'https://accra.live/city-pulse',
      cediwatch: 'https://cediwatch.gh/rates-tbills',
      jobs_biz: 'https://accrajobs.gh/openings',
      real_estate: 'https://accrahomes.gh/listings',
    };

    const activeEvents = state.activeWorldEvents || [];

    return (
      <div className="space-y-3.5">
        {/* Browser Chrome */}
        <div className="bg-white border border-sky-200 rounded-2xl p-3 shadow-sm space-y-2.5">
          <div className="flex items-center gap-2 bg-[#FBF6EC] border border-amber-200 rounded-xl px-3 py-2">
            <Globe className="w-4 h-4 text-sky-600 shrink-0" />
            <span className="text-xs font-mono text-[#1C1611] truncate flex-1">
              {urls[browserTab]}
            </span>
            <span className="text-[10px] font-bold text-emerald-700 shrink-0">
              {Math.round(state.finance.dataMb)} MB
            </span>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {(
              [
                { id: 'accra_live', label: 'Accra.live' },
                { id: 'cediwatch', label: 'CediWatch' },
                { id: 'jobs_biz', label: 'Careers' },
                { id: 'real_estate', label: 'Homes' },
              ] as const
            ).map((b) => (
              <button
                key={b.id}
                type="button"
                onClick={() => setBrowserTab(b.id)}
                className={`min-h-[34px] rounded-lg text-[11px] font-bold ${
                  browserTab === b.id
                    ? 'bg-sky-600 text-white shadow-sm'
                    : 'bg-[#FBF6EC] text-[#5C4F42] hover:text-[#1C1611]'
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {browserTab === 'accra_live' && (
          <div className="space-y-3">
            <div className="bg-gradient-to-r from-sky-600 to-cyan-600 rounded-2xl p-4 text-white shadow-sm">
              <div className="text-[11px] font-bold text-sky-100">{clock.dayTimeLabel}</div>
              <h3 className="text-base font-extrabold mt-0.5">Accra City Pulse · {hood.name}</h3>
              <p className="text-xs text-sky-100 mt-1">{hood.tagline}</p>
              <div className="grid grid-cols-3 gap-2 mt-3 text-[11px] bg-white/15 rounded-xl p-2">
                <div>
                  <div className="text-sky-100">Safety</div>
                  <div className="font-extrabold">{hood.safetyIndex}/100</div>
                </div>
                <div>
                  <div className="text-sky-100">Traffic</div>
                  <div className="font-extrabold">{Math.round(hood.trafficBase * 100)}%</div>
                </div>
                <div>
                  <div className="text-sky-100">Food Index</div>
                  <div className="font-extrabold">{hood.foodMultiplier.toFixed(2)}x</div>
                </div>
              </div>
            </div>

            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-2 shadow-sm">
              <div className="text-xs font-extrabold text-[#1C1611]">Live Road & Power Advisories</div>
              {activeEvents.length === 0 ? (
                <p className="text-xs text-[#5C4F42]">
                  No major ECG outages or fuel shifts reported across Greater Accra right now.
                </p>
              ) : (
                activeEvents.map((ev) => (
                  <div key={ev.id} className="bg-amber-50 border border-amber-200 rounded-xl p-2.5 text-xs">
                    <div className="font-extrabold text-amber-900">{ev.title}</div>
                    <p className="text-[#5C4F42] mt-0.5">{ev.description}</p>
                  </div>
                ))
              )}
              <button
                type="button"
                onClick={onOpenMap}
                className="game-press min-h-[38px] w-full rounded-xl bg-sky-600 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5"
              >
                <MapPin className="w-3.5 h-3.5" /> Open Accra Map & Transit
              </button>
            </div>

            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-2 shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-[#1C1611]">Top Ghana Gist Headline</span>
                <button
                  type="button"
                  onClick={() => onOpenApp('gist')}
                  className="text-[11px] font-bold text-sky-700"
                >
                  Open Feed →
                </button>
              </div>
              {state.gistPosts[0] && (
                <div className="text-xs">
                  <div className="font-bold text-[#1C1611]">{state.gistPosts[0].headline}</div>
                  <p className="text-[#5C4F42] mt-1">{state.gistPosts[0].body}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {browserTab === 'cediwatch' && (
          <div className="space-y-3">
            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5">
                  <Landmark className="w-4 h-4 text-sky-600" /> Bank of Ghana & Investment Yields
                </h3>
                <button
                  type="button"
                  onClick={() => onOpenApp('bank')}
                  className="text-[11px] font-bold text-sky-700"
                >
                  Open Bank →
                </button>
              </div>
              {INVESTMENT_PRODUCTS.map((p) => (
                <div key={p.id} className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-[#1C1611]">{p.name}</div>
                    <div className="text-[11px] text-[#5C4F42]">{p.risk} · Min {formatGhs(p.minDepositGhs)}</div>
                  </div>
                  <span className="text-xs font-mono font-extrabold text-emerald-700">{p.annualRatePercent}% APR</span>
                </div>
              ))}
            </div>

            <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-2 shadow-sm">
              <div className="text-xs font-extrabold text-[#1C1611]">Accra Loan Desk Rates</div>
              {LOAN_PRODUCTS.map((l) => (
                <div key={l.id} className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-2.5 flex items-center justify-between text-xs">
                  <div>
                    <div className="font-bold text-[#1C1611]">{l.lenderName}</div>
                    <div className="text-[11px] text-[#5C4F42]">Up to {formatGhs(l.amountGhs)} · Min Score {l.minCreditScore}</div>
                  </div>
                  <span className="font-mono font-bold text-amber-700">{l.interestRatePercent}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {browserTab === 'jobs_biz' && (
          <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5">
                <Briefcase className="w-4 h-4 text-amber-600" /> Featured Accra Career Tracks
              </h3>
              <button
                type="button"
                onClick={() => onOpenApp('jobs')}
                className="text-[11px] font-bold text-sky-700"
              >
                Apply Now →
              </button>
            </div>
            {CAREER_TRACKS.slice(0, 6).map((c) => (
              <div key={c.id} className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[#1C1611]">{c.name}</div>
                  <div className="text-[11px] text-[#5C4F42]">{c.employer} · {getNeighborhood(c.neighborhoodId).name}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-mono font-extrabold text-emerald-700">
                    {formatGhs(c.levels[0].shiftPayGhs)}/shift
                  </div>
                  <div className="text-[10px] text-[#5C4F42]">Up to {formatGhs(c.levels[c.levels.length - 1].shiftPayGhs)}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {browserTab === 'real_estate' && (
          <div className="bg-white border border-amber-200 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5">
                <HomeIcon className="w-4 h-4 text-emerald-600" /> Greater Accra Property Watch
              </h3>
              <button
                type="button"
                onClick={() => onOpenApp('houses')}
                className="text-[11px] font-bold text-sky-700"
              >
                View All →
              </button>
            </div>
            {PROPERTY_CATALOG.slice(0, 5).map((prop) => (
              <div key={prop.id} className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-[#1C1611]">{prop.name}</div>
                  <div className="text-[11px] text-[#5C4F42]">{getNeighborhood(prop.neighborhoodId).name} · {prop.type}</div>
                </div>
                <div className="text-right shrink-0 text-[11px] font-mono">
                  <div className="font-bold text-amber-800">{formatGhs(prop.weeklyRentGhs)}/wk</div>
                  <div className="text-[#5C4F42]">Buy {formatGhs(prop.buyPriceGhs)}</div>
                </div>
              </div>
            ))}
            <div className="text-[11px] text-[#5C4F42] pt-1">
              Tracking {NEIGHBORHOODS.length} Greater Accra neighborhoods live.
            </div>
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 4. ACCRAMALL SHOPPING APP
  // =========================================================================
  if (mode === 'shopping') {
    return (
      <div className="space-y-3.5">
        {renderFeedback()}

        <div className="bg-gradient-to-r from-orange-500 to-rose-500 rounded-2xl p-4 text-white shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold flex items-center gap-1.5">
                <ShoppingBag className="w-4 h-4 text-orange-100" /> AccraMall Shop
              </h2>
              <p className="text-[11px] text-orange-100 mt-0.5">
                Delivering to {hood.name} · MoMo {formatGhs(state.finance.momo)}
              </p>
            </div>
            <div className="flex gap-1 bg-white/20 p-1 rounded-xl">
              {(['momo', 'cash'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPayMethod(m)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase ${
                    payMethod === m ? 'bg-white text-orange-700' : 'text-white'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-3">
            <button
              type="button"
              onClick={() => onOpenApp('vehicles')}
              className="game-press min-h-[34px] rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-bold flex items-center justify-center gap-1"
            >
              <Car className="w-3.5 h-3.5" /> Car Showroom
            </button>
            <button
              type="button"
              onClick={() => onOpenApp('houses')}
              className="game-press min-h-[34px] rounded-xl bg-white/15 hover:bg-white/25 text-[11px] font-bold flex items-center justify-center gap-1"
            >
              <Building2 className="w-3.5 h-3.5" /> Real Estate
            </button>
          </div>
        </div>

        {/* Shop Categories */}
        <div className="grid grid-cols-4 gap-1 p-1 bg-white border border-amber-200 rounded-xl">
          {(
            [
              { id: 'fashion', label: 'Fashion', icon: Shirt },
              { id: 'chop', label: 'Chop', icon: Utensils },
              { id: 'pharmacy', label: 'Meds', icon: Pill },
              { id: 'furniture', label: 'Home', icon: Sparkles },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setShopTab(t.id)}
                className={`min-h-[36px] rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 ${
                  shopTab === t.id ? 'bg-orange-500 text-white shadow-sm' : 'text-[#5C4F42]'
                }`}
              >
                <Icon className="w-3 h-3" /> {t.label}
              </button>
            );
          })}
        </div>

        {shopTab === 'fashion' && (
          <div className="space-y-2.5">
            {BOUTIQUE_CATALOG.map((item) => {
              const owned = state.ownedBoutiqueIds.includes(item.id);
              const equipped = item.outfitValue && state.profile.appearance.outfit === item.outfitValue;
              return (
                <div key={item.id} className="bg-white border border-amber-200/80 rounded-2xl p-3.5 space-y-2 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold text-[#1C1611]">{item.name}</div>
                      <div className="text-[11px] text-[#5C4F42] mt-0.5">{item.description}</div>
                      <div className="text-[10px] font-bold text-orange-700 mt-1">
                        +{item.charismaBoost} Charisma · +{item.mentalBoost} Mood
                      </div>
                    </div>
                    <span className="font-mono text-xs font-extrabold text-[#1C1611] shrink-0">
                      {formatGhs(item.priceGhs)}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={Boolean(equipped)}
                    onClick={() => {
                      const r = onBuyOrEquipBoutique(item.id);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press w-full min-h-[38px] rounded-xl bg-orange-500 hover:bg-orange-400 disabled:bg-stone-200 disabled:text-stone-500 text-white font-bold text-xs"
                  >
                    {equipped ? 'Currently Wearing' : owned ? 'Wear Outfit' : `Order ${formatGhs(item.priceGhs)}`}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {shopTab === 'chop' && (
          <div className="space-y-2.5">
            {FOOD_CATALOG.map((item) => {
              const price = Math.max(5, Math.round(item.basePriceGhs * hood.foodMultiplier));
              return (
                <div key={item.id} className="bg-white border border-amber-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-sm">
                  <div className="min-w-0">
                    <div className="text-xs font-extrabold text-[#1C1611]">{item.name}</div>
                    <div className="text-[11px] text-[#5C4F42]">{item.vendorType}</div>
                    <div className="text-[10px] font-bold text-emerald-700 mt-0.5">
                      +{item.hungerGain} Food · +{item.energyGain} Energy
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const r = onBuyFood(item.id, payMethod);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[38px] px-3.5 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-bold text-xs shrink-0"
                  >
                    {formatGhs(price)}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {shopTab === 'pharmacy' && (
          <div className="space-y-2.5">
            {PHARMACY_CATALOG.map((med) => {
              const price = Math.round(med.basePriceGhs * (0.85 + hood.foodMultiplier * 0.15));
              return (
                <div key={med.id} className="bg-white border border-amber-200/80 rounded-2xl p-3.5 flex items-center justify-between gap-3 shadow-sm">
                  <div>
                    <div className="text-xs font-extrabold text-[#1C1611]">{med.name}</div>
                    <div className="text-[11px] text-[#5C4F42] mt-0.5">{med.description}</div>
                    <div className="text-[10px] font-bold text-emerald-700 mt-0.5">
                      +{med.healthGain} Health · +{med.hygieneGain} Freshness
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const r = onBuyPharmacy(med.id, payMethod);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[38px] px-3.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shrink-0"
                  >
                    {formatGhs(price)}
                  </button>
                </div>
              );
            })}
          </div>
        )}

        {shopTab === 'furniture' && (
          <div className="space-y-2.5">
            {FURNITURE_CATALOG.map((f) => {
              const owned = state.ownedFurnitureIds.includes(f.id);
              return (
                <div key={f.id} className="bg-white border border-amber-200/80 rounded-2xl p-3.5 space-y-2 shadow-sm">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold text-[#1C1611]">{f.name}</div>
                      <div className="text-[11px] text-[#5C4F42]">{f.description}</div>
                      <div className="text-[10px] font-bold text-amber-700 mt-0.5">
                        +{f.comfortBonus} Comfort · +{f.statusBonus} Status
                      </div>
                    </div>
                    <span className="font-mono text-xs font-extrabold text-[#1C1611] shrink-0">
                      {formatGhs(f.priceGhs)}
                    </span>
                  </div>
                  <button
                    type="button"
                    disabled={owned}
                    onClick={() => {
                      const r = onBuyFurniture(f.id);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press w-full min-h-[38px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-bold text-xs"
                  >
                    {owned ? 'Installed in Your Home' : `Buy & Deliver (${formatGhs(f.priceGhs)})`}
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // =========================================================================
  // 5. ENTERTAINMENT & VIBE APP (HANGOUTS + FOOTBALL BETS + TOP GIST)
  // =========================================================================
  const activeBets = state.footballBets || [];

  return (
    <div className="space-y-3.5">
      {renderFeedback()}

      <div className="bg-gradient-to-r from-violet-600 via-purple-600 to-fuchsia-600 rounded-2xl p-4 text-white shadow-sm">
        <h2 className="text-base font-extrabold flex items-center gap-1.5">
          <Gamepad2 className="w-4 h-4 text-fuchsia-200" /> Accra Vibe & Play
        </h2>
        <p className="text-[11px] text-purple-100 mt-0.5">
          Nightlife hangouts, Ghana Premier League match slips, and trending city gist.
        </p>
      </div>

      <div className="grid grid-cols-3 gap-1 p-1 bg-white border border-purple-200 rounded-xl">
        {(
          [
            { id: 'hangouts', label: 'Hangouts', icon: Compass },
            { id: 'football', label: `Footy (${activeBets.length})`, icon: Trophy },
            { id: 'gist', label: 'Hot Gist', icon: Flame },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setEntTab(t.id)}
              className={`min-h-[36px] rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 ${
                entTab === t.id ? 'bg-purple-600 text-white shadow-sm' : 'text-[#5C4F42]'
              }`}
            >
              <Icon className="w-3 h-3" /> {t.label}
            </button>
          );
        })}
      </div>

      {entTab === 'hangouts' && (
        <div className="space-y-2.5">
          {HANGOUT_CATALOG.map((spot) => {
            const readyAt = state.hangoutCooldowns?.[spot.id] || 0;
            const cooling = state.gameTimeMinutes < readyAt;
            const minsLeft = Math.max(0, Math.ceil(readyAt - state.gameTimeMinutes));
            return (
              <div key={spot.id} className="bg-white border border-purple-200/80 rounded-2xl p-3.5 space-y-2 shadow-sm">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-extrabold text-[#1C1611]">{spot.title}</div>
                    <div className="text-[11px] text-purple-700 font-semibold">{spot.locationLabel}</div>
                    <p className="text-[11px] text-[#5C4F42] mt-1">{spot.description}</p>
                    <div className="text-[10px] font-bold text-emerald-700 mt-1">
                      +{spot.mentalGain} Mood · +{spot.reputationGain} Fame · +{spot.followersGain} Followers
                    </div>
                  </div>
                  <span className="font-mono text-xs font-extrabold text-[#1C1611] shrink-0">
                    {formatGhs(spot.costGhs)}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={cooling}
                  onClick={() => {
                    const r = onWeekendHangout(spot.id);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press w-full min-h-[38px] rounded-xl bg-purple-600 hover:bg-purple-500 disabled:bg-stone-200 disabled:text-stone-500 text-white font-bold text-xs"
                >
                  {cooling ? `Back in ${minsLeft}m` : `Pull Up (${formatGhs(spot.costGhs)})`}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {entTab === 'football' && (
        <div className="space-y-3">
          <div className="bg-white border border-purple-200 rounded-2xl p-3 flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-[#1C1611]">Stake Amount:</span>
            <div className="flex gap-1">
              {[20, 50, 100, 250].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => setBetStake(amt)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-mono font-bold border ${
                    betStake === amt
                      ? 'bg-purple-600 text-white border-purple-600'
                      : 'bg-[#FBF6EC] text-[#1C1611] border-amber-200'
                  }`}
                >
                  ₵{amt}
                </button>
              ))}
            </div>
          </div>

          {PREMIER_LEAGUE_MATCHES.map((m) => (
            <div key={m.id} className="bg-white border border-purple-200/80 rounded-2xl p-3.5 space-y-2.5 shadow-sm">
              <div className="flex items-center justify-between">
                <div className="text-xs font-extrabold text-[#1C1611]">{m.matchLabel}</div>
                <span className="text-[10px] font-bold text-purple-700">Settles 45s</span>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { pick: m.homePick, odds: m.homeOdds },
                  { pick: m.drawPick, odds: m.drawOdds },
                  { pick: m.awayPick, odds: m.awayOdds },
                ].map((opt) => (
                  <button
                    key={opt.pick}
                    type="button"
                    onClick={() => {
                      const r = onPlaceFootballBet(m.id, opt.pick, opt.odds, betStake);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press py-2 px-2 rounded-xl bg-[#FBF6EC] hover:bg-purple-50 border border-amber-200 hover:border-purple-400 text-center"
                  >
                    <div className="text-[10px] font-bold text-[#1C1611] truncate">{opt.pick}</div>
                    <div className="text-xs font-mono font-extrabold text-purple-700">{opt.odds}x</div>
                  </button>
                ))}
              </div>
            </div>
          ))}

          {activeBets.length > 0 && (
            <div className="bg-white border border-emerald-200 rounded-2xl p-3.5 space-y-2">
              <div className="text-xs font-extrabold text-emerald-800">Active Match Slips</div>
              {activeBets.map((b) => (
                <div key={b.id} className="text-[11px] bg-emerald-50 border border-emerald-200 rounded-xl p-2 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-[#1C1611]">{b.matchLabel}</div>
                    <div className="text-[#5C4F42]">{b.pick} @ {b.odds}x · Stake {formatGhs(b.stakeGhs)}</div>
                  </div>
                  <div className="font-mono font-extrabold text-emerald-700">
                    Win {formatGhs(b.potentialWinGhs)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {entTab === 'gist' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-bold text-[#5C4F42]">Latest Accra Stories</span>
            <button
              type="button"
              onClick={() => onOpenApp('gist')}
              className="text-xs font-bold text-purple-700 inline-flex items-center gap-1"
            >
              <Newspaper className="w-3.5 h-3.5" /> Open Accra Feed →
            </button>
          </div>
          {state.gistPosts.slice(0, 6).map((g) => (
            <div key={g.id} className="bg-white border border-amber-200/80 rounded-2xl p-3.5 space-y-2 shadow-sm">
              <div className="flex items-center justify-between text-[10px] font-bold text-purple-700">
                <span>{g.category} · {g.neighborhoodName}</span>
                <span className="font-mono text-[#8A7B6A]">{g.gameTimeLabel}</span>
              </div>
              <div className="text-xs font-extrabold text-[#1C1611]">{g.headline}</div>
              <p className="text-[11px] text-[#5C4F42] leading-relaxed">{g.body}</p>
              <button
                type="button"
                onClick={() => onLikeGist(g.id)}
                className={`game-press min-h-[34px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                  g.likedByPlayer
                    ? 'bg-amber-100 border-amber-400 text-amber-900'
                    : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42]'
                }`}
              >
                <ThumbsUp className="w-3 h-3" /> {g.likes}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
