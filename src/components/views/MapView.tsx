import React, { useState } from 'react';
import { GameState, NavSection, NeighborhoodTier, TravelQuote } from '../../types/game';
import {
  calculateTravelOptions,
  getNeighborhood,
  getNeighborhoodHighlights,
  isRushHour,
  NEIGHBORHOODS,
  PROPERTY_CATALOG,
} from '../../data/accraData';
import { formatGameTime } from '../../engine/simulationEngine';
import { NpcAvatar } from '../NpcAvatar';
import {
  Bike,
  Briefcase,
  Building2,
  Bus,
  Car,
  Clock,
  Dumbbell,
  Footprints,
  Home as HomeIcon,
  Hospital,
  MapPin,
  MessageSquare,
  Navigation,
  Search,
  Shield,
  Smartphone,
  Sparkles,
  UserPlus,
  Users,
  Utensils,
  Wallet,
} from 'lucide-react';

interface MapViewProps {
  state: GameState;
  nowMs: number;
  onStartTravel: (toId: string, quote: TravelQuote, paymentMethod: 'cash' | 'momo') => void;
  onOpenSection?: (section: NavSection) => void;
  onQuickMeetNpc?: (npcId: string) => void;
  onOpenChatWithNpc?: (npcId: string) => void;
}

const TIER_LABELS: Record<NeighborhoodTier, { title: string; subtitle: string; dotColor: string }> = {
  wealthy: {
    title: 'Rich Areas',
    subtitle: 'Big houses · Offices · Safe streets',
    dotColor: '#D97706',
  },
  middle: {
    title: 'Middle Areas',
    subtitle: 'Good estates · Busy shops',
    dotColor: '#0284C7',
  },
  high_density: {
    title: 'Busy Hustle Areas',
    subtitle: 'Cheap chop & rent · High energy',
    dotColor: '#16A34A',
  },
};

export const MapView: React.FC<MapViewProps> = ({
  state,
  nowMs,
  onStartTravel,
  onOpenSection,
  onQuickMeetNpc,
  onOpenChatWithNpc,
}) => {
  const [tierFilter, setTierFilter] = useState<NeighborhoodTier | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string>(state.currentNeighborhoodId);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'momo'>('momo');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currentHood = getNeighborhood(state.currentNeighborhoodId);
  const selectedHood = getNeighborhood(selectedId);
  const selectedHighlights = getNeighborhoodHighlights(selectedId);
  const clock = formatGameTime(state.gameTimeMinutes);
  const rush = isRushHour(clock.hour);

  const homeProp = PROPERTY_CATALOG.find((p) => p.id === state.residence.propertyId);
  const homeHoodId = homeProp?.neighborhoodId || state.profile.startingNeighborhoodId;

  const npcsInSelected = (state.livingNpcs || []).filter(
    (n) => n.group !== 'family' && n.currentNeighborhoodId === selectedId
  );

  const activeVehicle = state.vehicles.find((v) => v.id === state.activeVehicleId) || state.vehicles[0] || null;
  const extraTraffic = (state.activeWorldEvents || []).reduce((acc, ev) => acc + ev.trafficModifier, 0);
  const fuelPriceMult = (state.activeWorldEvents || []).reduce((acc, ev) => acc * ev.fuelPriceMultiplier, 1);

  const filteredNeighborhoods = NEIGHBORHOODS.filter((n) => {
    const tierOk = tierFilter === 'all' || n.tier === tierFilter;
    const q = searchQuery.trim().toLowerCase();
    const searchOk =
      !q ||
      n.name.toLowerCase().includes(q) ||
      n.tagline.toLowerCase().includes(q);
    return tierOk && searchOk;
  });

  const quotes =
    selectedId !== state.currentNeighborhoodId
      ? calculateTravelOptions(
          state.currentNeighborhoodId,
          selectedId,
          clock.hour,
          activeVehicle ? activeVehicle.category : null,
          activeVehicle ? activeVehicle.fuelPercent : 0,
          state.finance.dataMb,
          extraTraffic,
          fuelPriceMult
        )
      : [];

  const getModeIcon = (mode: TravelQuote['mode']) => {
    switch (mode) {
      case 'walking':
        return Footprints;
      case 'trotro':
        return Bus;
      case 'okada':
        return Bike;
      case 'ride_hailing':
        return Smartphone;
      case 'taxi':
      case 'private_vehicle':
      default:
        return Car;
    }
  };

  const handleBook = (quote: TravelQuote) => {
    setErrorMsg(null);
    if (!quote.available) return;
    if (state.activeTravel) {
      setErrorMsg('You are already on the road to another area.');
      return;
    }
    if (state.activeActivity) {
      setErrorMsg('Finish what you are doing before traveling.');
      return;
    }
    if (quote.fareGhs > 0) {
      const bal = paymentMethod === 'cash' ? state.finance.cash : state.finance.momo;
      if (bal < quote.fareGhs) {
        setErrorMsg(`Not enough ${paymentMethod === 'cash' ? 'Cash' : 'MoMo'} for this ride.`);
        return;
      }
    }
    onStartTravel(selectedId, quote, paymentMethod);
  };

  const travelRemainingSec = state.activeTravel
    ? Math.max(0, Math.ceil((state.activeTravel.arrivalAtMs - nowMs) / 1000))
    : 0;

  return (
    <div className="space-y-5">
      {/* Bright Accra Transit Header */}
      <div className="bg-gradient-to-br from-sky-500 to-cyan-600 border-2 border-sky-300 rounded-3xl p-5 shadow-lg text-white flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs text-sky-100 font-bold">
            Accra Roads · {rush ? 'Heavy Rush Hour Traffic' : 'Smooth Traffic'}
          </p>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold mt-0.5">
            You are in {currentHood.name}
          </h1>
        </div>
        <div className="text-xs font-bold bg-white/20 px-3 py-1.5 rounded-xl">
          23 Accra Areas · Pick where to go
        </div>
      </div>

      {state.activeTravel && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Navigation className="w-5 h-5 text-amber-600 shrink-0" />
            <div>
              <div className="text-sm font-extrabold text-[#1C1611]">
                Going to {getNeighborhood(state.activeTravel.toId).name}
              </div>
              <div className="text-xs text-[#5C4F42]">
                Ride: {state.activeTravel.mode.replace('_', ' ')} · Fare: GH₵ {state.activeTravel.fareGhs}
              </div>
            </div>
          </div>
          <div className="text-right font-mono tabular-nums">
            <div className="text-lg font-extrabold text-amber-700">{travelRemainingSec}s</div>
            <div className="text-[11px] text-[#5C4F42]">Arriving</div>
          </div>
        </div>
      )}

      {/* Tier Filter Tabs & Quick Area Search */}
      <div className="flex flex-col md:flex-row gap-2.5">
        <div className="flex gap-1.5 p-1.5 bg-white border-2 border-sky-200 rounded-2xl overflow-x-auto flex-1">
          {(
            [
              { id: 'all', label: 'All 23 Areas' },
              { id: 'wealthy', label: 'Rich Areas (8)' },
              { id: 'middle', label: 'Middle (7)' },
              { id: 'high_density', label: 'Busy Areas (8)' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setTierFilter(tab.id)}
              className={`min-h-[42px] flex-1 px-3 py-2 rounded-xl text-xs font-extrabold whitespace-nowrap shrink-0 transition-colors ${
                tierFilter === tab.id
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'text-[#5C4F42] hover:bg-[#FBF6EC]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="relative md:w-64">
          <Search className="w-4 h-4 text-[#8C7A68] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Find area (e.g. Osu, Labone)..."
            className="w-full min-h-[46px] pl-9 pr-3 bg-white border-2 border-sky-200 rounded-2xl text-xs text-[#1C1611]"
          />
        </div>
      </div>

      {/* Interactive Bright Accra Map + Destination Sheet */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border-2 border-sky-200 rounded-2xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
              <h2 className="text-sm font-extrabold text-[#1C1611]">Accra City Map</h2>
              <div className="flex items-center gap-3 text-[11px] font-bold text-[#5C4F42]">
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-600" /> Rich
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-sky-600" /> Middle
                </span>
                <span className="flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-600" /> Busy
                </span>
              </div>
            </div>

            <div className="relative w-full aspect-[16/10] bg-[#E9F4E3] rounded-2xl border-2 border-sky-200 overflow-hidden">
              <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
                {/* Gulf of Guinea Ocean */}
                <path
                  d="M0 90 Q35 84 65 78 T100 72 L100 100 L0 100 Z"
                  fill="#60A5FA"
                  opacity="0.7"
                />
                {/* Major Accra Roads */}
                <path
                  d="M8 74 Q32 45 51 42 T86 27"
                  fill="none"
                  stroke="#D97706"
                  strokeOpacity="0.4"
                  strokeWidth="1.2"
                  strokeDasharray="2 1.5"
                />
                <path
                  d="M34 63 Q45 66 66 63 T89 69"
                  fill="none"
                  stroke="#94A3B8"
                  strokeWidth="1"
                />
                {selectedId !== state.currentNeighborhoodId && (
                  <line
                    x1={currentHood.coords.x}
                    y1={currentHood.coords.y}
                    x2={selectedHood.coords.x}
                    y2={selectedHood.coords.y}
                    stroke="#EA580C"
                    strokeWidth="1.2"
                    strokeDasharray="2.5 1.5"
                  />
                )}
              </svg>

              {filteredNeighborhoods.map((hood) => {
                const isHere = hood.id === state.currentNeighborhoodId;
                const isSelected = hood.id === selectedId;
                const color = TIER_LABELS[hood.tier].dotColor;
                return (
                  <button
                    key={hood.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(hood.id);
                      setErrorMsg(null);
                    }}
                    style={{
                      left: `${hood.coords.x}%`,
                      top: `${hood.coords.y}%`,
                    }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center focus:outline-none"
                    title={hood.name}
                  >
                    <span
                      className={`w-3.5 h-3.5 rounded-full border-2 transition-transform ${
                        isHere
                          ? 'scale-125 border-white ring-4 ring-amber-400/60'
                          : isSelected
                            ? 'scale-125 border-white ring-2 ring-sky-500'
                            : 'border-white group-hover:scale-125'
                      }`}
                      style={{ backgroundColor: color }}
                    />
                    <span
                      className={`mt-0.5 px-1.5 py-0.5 rounded text-[9px] leading-tight whitespace-nowrap shadow-sm ${
                        isHere || isSelected
                          ? 'bg-[#1C1611] text-white font-bold'
                          : 'text-[#1C1611] bg-white/90 font-semibold'
                      }`}
                    >
                      {hood.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Neighborhood List */}
          <div className="bg-white border-2 border-sky-200 rounded-2xl p-4 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#1C1611] mb-3">Pick Where to Go</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {filteredNeighborhoods.map((hood) => {
                const isHere = hood.id === state.currentNeighborhoodId;
                const isSelected = hood.id === selectedId;
                const isHome = hood.id === homeHoodId;
                const bizCount = state.businesses.filter(
                  (b) => b.neighborhoodId === hood.id || b.branches.includes(hood.id)
                ).length;
                return (
                  <button
                    key={hood.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(hood.id);
                      setErrorMsg(null);
                    }}
                    className={`min-h-[54px] px-3.5 py-2.5 rounded-xl border-2 text-left transition-colors flex items-center justify-between gap-2 ${
                      isSelected
                        ? 'bg-amber-50 border-amber-500'
                        : 'bg-[#FBF6EC] border-amber-200/70 hover:border-sky-400'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-extrabold text-[#1C1611] flex items-center gap-1.5 truncate">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: TIER_LABELS[hood.tier].dotColor }}
                        />
                        <span className="truncate">{hood.name}</span>
                        {isHome && (
                          <HomeIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" aria-label="Home" />
                        )}
                        {bizCount > 0 && (
                          <span className="px-1.5 py-0.5 rounded bg-amber-200/80 text-[9px] font-extrabold text-amber-900 shrink-0">
                            {bizCount} Biz
                          </span>
                        )}
                      </div>
                      <div className="text-[11px] text-[#5C4F42] truncate mt-0.5">{hood.tagline}</div>
                    </div>
                    {isHere && (
                      <span className="text-[11px] text-amber-700 font-extrabold shrink-0">Here</span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Destination Info, Local Venues & Transport Mode Booking */}
        <div className="lg:col-span-5 bg-white border-2 border-amber-200 rounded-2xl p-5 space-y-4 lg:sticky lg:top-16 shadow-sm">
          <div>
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-extrabold text-[#1C1611] flex items-center gap-2">
                <MapPin className="w-4 h-4 text-amber-600" />
                {selectedHood.name}
              </h2>
              <span className="px-2 py-0.5 rounded-lg bg-amber-100 text-[11px] font-bold text-amber-900">
                {selectedHighlights.vibeBadge}
              </span>
            </div>
            <p className="text-xs text-[#5C4F42] mt-1.5 leading-relaxed">{selectedHood.description}</p>
            <div className="text-[11px] text-sky-800 font-semibold mt-1.5">
              Known for: {selectedHighlights.localSpecialty}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 text-xs">
            <div className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-2.5">
              <div className="text-[#5C4F42]">Safety</div>
              <div className="font-mono tabular-nums font-extrabold text-[#1C1611] mt-0.5 flex items-center gap-1">
                <Shield className="w-3 h-3 text-emerald-600" /> {selectedHood.safetyIndex}/100
              </div>
            </div>
            <div className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-2.5">
              <div className="text-[#5C4F42]">Waakye Meal</div>
              <div className="font-mono tabular-nums font-extrabold text-[#1C1611] mt-0.5">
                GH₵ {Math.round(38 * selectedHood.foodMultiplier)}
              </div>
            </div>
            <div className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-2.5">
              <div className="text-[#5C4F42]">Hustle Pay</div>
              <div className="font-mono tabular-nums font-extrabold text-emerald-700 mt-0.5">
                {selectedHood.hustleMultiplier.toFixed(2)}x
              </div>
            </div>
          </div>

          {/* Local Landmarks & Venues */}
          <div className="bg-[#FBF6EC] border border-amber-200/80 rounded-xl p-3 space-y-2 text-[11px]">
            <div className="font-extrabold text-[#1C1611] flex items-center justify-between">
              <span>Local Spots & Services</span>
              <span className="text-amber-700">
                {selectedHood.hasBankBranch ? 'Bank & ATM Available' : 'MoMo Vendors Only'}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {selectedHighlights.landmarks.map((lm) => (
                <span
                  key={lm}
                  className="px-2 py-0.5 rounded-md bg-white border border-amber-200 font-semibold text-[#1C1611]"
                >
                  {lm}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-2 pt-1 text-[#5C4F42]">
              <div className="flex items-center gap-1 truncate">
                <Hospital className="w-3 h-3 text-rose-600 shrink-0" />
                <span className="truncate">{selectedHood.hospitalName}</span>
              </div>
              <div className="flex items-center gap-1 truncate">
                <Dumbbell className="w-3 h-3 text-sky-600 shrink-0" />
                <span className="truncate">{selectedHood.gymName}</span>
              </div>
            </div>
          </div>

          {/* People Spotted Here */}
          <div className="bg-white border border-amber-200 rounded-xl p-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-[#1C1611] flex items-center gap-1.5">
                <Users className="w-3.5 h-3.5 text-pink-600" />
                People in {selectedHood.name} ({npcsInSelected.length})
              </span>
              {selectedId === state.currentNeighborhoodId && onOpenSection && (
                <button
                  type="button"
                  onClick={() => onOpenSection('friends')}
                  className="text-[11px] font-bold text-pink-700 hover:underline"
                >
                  See All →
                </button>
              )}
            </div>
            {npcsInSelected.length === 0 ? (
              <p className="text-[11px] text-[#5C4F42]">Streets are quiet in this area right now.</p>
            ) : (
              <div className="space-y-1.5">
                {npcsInSelected.slice(0, 3).map((npc) => (
                  <div
                    key={npc.id}
                    className="flex items-center justify-between gap-2 bg-[#FBF6EC] border border-amber-200/70 rounded-lg px-2.5 py-1.5"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <NpcAvatar
                        seed={npc.id}
                        gender={npc.gender}
                        tier={npc.wealthTier}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-[#1C1611] truncate">{npc.name}</div>
                        <div className="text-[10px] text-[#5C4F42] truncate">
                          {npc.occupation} · {npc.scheduleActivity}
                        </div>
                      </div>
                    </div>
                    {selectedId === state.currentNeighborhoodId && (
                      <div className="flex gap-1 shrink-0">
                        {npc.playerRelation === 'Stranger' ? (
                          onQuickMeetNpc && (
                            <button
                              type="button"
                              onClick={() => onQuickMeetNpc(npc.id)}
                              className="game-press px-2 py-1 rounded-lg bg-amber-400 text-[#1C1611] text-[10px] font-extrabold inline-flex items-center gap-1"
                            >
                              <UserPlus className="w-3 h-3" /> Hi
                            </button>
                          )
                        ) : (
                          onOpenChatWithNpc && (
                            <button
                              type="button"
                              onClick={() => onOpenChatWithNpc(npc.id)}
                              className="game-press px-2 py-1 rounded-lg bg-white border border-amber-300 text-[#1C1611] text-[10px] font-bold inline-flex items-center gap-1"
                            >
                              <MessageSquare className="w-3 h-3 text-emerald-600" /> Chat
                            </button>
                          )
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedId === state.currentNeighborhoodId ? (
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl p-4 space-y-3">
              <div>
                <div className="text-sm font-extrabold text-amber-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-amber-600" /> You Are Here in {selectedHood.name}
                </div>
                <p className="text-xs text-[#5C4F42] mt-0.5">
                  Jump into local activities right here, or pick another area on the map to travel.
                </p>
              </div>
              {onOpenSection && (
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenSection('food')}
                    className="game-press min-h-[40px] px-3 rounded-xl bg-white border border-amber-300 hover:border-amber-500 text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5"
                  >
                    <Utensils className="w-3.5 h-3.5 text-orange-600" /> Chop & Gym
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSection('hustle')}
                    className="game-press min-h-[40px] px-3 rounded-xl bg-white border border-amber-300 hover:border-amber-500 text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-emerald-600" /> Local Hustle
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSection('friends')}
                    className="game-press min-h-[40px] px-3 rounded-xl bg-white border border-amber-300 hover:border-amber-500 text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5"
                  >
                    <Users className="w-3.5 h-3.5 text-pink-600" /> Meet People
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenSection('houses')}
                    className="game-press min-h-[40px] px-3 rounded-xl bg-white border border-amber-300 hover:border-amber-500 text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5"
                  >
                    <Building2 className="w-3.5 h-3.5 text-sky-600" /> Homes ({selectedHood.rentMultiplier.toFixed(1)}x)
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber-100">
                <span className="text-xs text-[#5C4F42] font-bold">Pay Fare With</span>
                <div className="grid grid-cols-2 gap-1 p-1 bg-[#FBF6EC] border border-amber-200 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('momo')}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 ${
                      paymentMethod === 'momo' ? 'bg-amber-400 text-[#1C1611]' : 'text-[#5C4F42]'
                    }`}
                  >
                    <Smartphone className="w-3.5 h-3.5" /> MoMo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMethod('cash')}
                    className={`min-h-[36px] px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 ${
                      paymentMethod === 'cash' ? 'bg-amber-400 text-[#1C1611]' : 'text-[#5C4F42]'
                    }`}
                  >
                    <Wallet className="w-3.5 h-3.5" /> Cash
                  </button>
                </div>
              </div>

              {errorMsg && (
                <div className="bg-rose-50 border border-rose-300 rounded-xl px-3 py-2 text-xs font-semibold text-rose-800">
                  {errorMsg}
                </div>
              )}

              <div className="space-y-2.5">
                {quotes.map((q) => {
                  const Icon = getModeIcon(q.mode);
                  return (
                    <div
                      key={q.mode}
                      className={`rounded-xl p-3.5 border-2 ${
                        q.available
                          ? 'bg-[#FBF6EC] border-amber-200'
                          : 'bg-stone-100 border-stone-200 opacity-65'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl bg-white border border-amber-300 flex items-center justify-center shrink-0">
                            <Icon className="w-4 h-4 text-amber-600" />
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-extrabold text-[#1C1611]">{q.label}</div>
                            <div className="text-[11px] text-[#5C4F42] mt-0.5">{q.safetyNote}</div>
                            <div className="text-[11px] text-[#5C4F42] mt-1 flex flex-wrap items-center gap-2 font-semibold">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3 text-[#8C7A68]" />
                                {q.realSeconds}s trip
                              </span>
                              <span>·</span>
                              <span
                                className={
                                  q.trafficLabel === 'Heavy Gridlock'
                                    ? 'text-rose-600'
                                    : q.trafficLabel === 'Moderate'
                                      ? 'text-amber-700'
                                      : 'text-emerald-700'
                                }
                              >
                                {q.trafficLabel}
                              </span>
                            </div>
                          </div>
                        </div>

                        <button
                          type="button"
                          disabled={!q.available || Boolean(state.activeTravel) || Boolean(state.activeActivity)}
                          onClick={() => handleBook(q)}
                          className="game-press min-h-[44px] px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-200 disabled:text-stone-400 text-[#1C1611] font-extrabold text-xs font-mono tabular-nums shrink-0"
                        >
                          {!q.available
                            ? 'Locked'
                            : state.activeTravel || state.activeActivity
                              ? 'Busy'
                              : q.fareGhs === 0
                                ? 'Free · Go'
                                : `GH₵ ${q.fareGhs}`}
                        </button>
                      </div>
                      {!q.available && q.unavailableReason && (
                        <div className="mt-2 text-[11px] text-rose-700 font-semibold">{q.unavailableReason}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
