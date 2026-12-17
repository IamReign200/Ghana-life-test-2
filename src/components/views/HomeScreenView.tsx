import React, { useMemo } from 'react';
import { GameState, LivingNPC, NavSection } from '../../types/game';
import { getNeighborhood, getPlayerRank, PROPERTY_CATALOG } from '../../data/accraData';
import { CAREER_TRACKS, EDUCATION_PROGRAMS, FURNITURE_CATALOG } from '../../data/expansionData';
import { formatGameTime, formatGhs } from '../../engine/simulationEngine';
import { CharacterAvatar } from '../CharacterAvatar';
import { NpcAvatar } from '../NpcAvatar';
import { AccraSkylineScene } from '../AccraSkylineScene';
import { CoinStackSvg } from '../GameArt';
import {
  Activity,
  AlertTriangle,
  Armchair,
  Award,
  Bath,
  BedDouble,
  Brain,
  Briefcase,
  Building2,
  Car,
  Coffee,
  Crown,
  Droplets,
  Dumbbell,
  Flame,
  GraduationCap,
  Heart,
  Home as HomeIcon,
  Landmark,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Radio,
  ShieldCheck,
  Smartphone,
  Sparkles,
  UserPlus,
  Users,
  Utensils,
  Wallet,
  Zap,
} from 'lucide-react';

interface HomeScreenViewProps {
  state: GameState;
  nowMs: number;
  onDismissOfflineSummary: () => void;
  onSleep: () => void;
  onShower: () => void;
  onOpenPhoneApp: (section: Exclude<NavSection, 'home' | 'map' | 'profile'> | null) => void;
  onOpenMap?: () => void;
  onOpenBank?: () => void;
  onOpenProfile?: () => void;
  onQuickNpcAction?: (npcId: string, action: 'meet' | 'hangout' | 'call') => void;
  onOpenChatWithNpc?: (npcId: string) => void;
}

export const HomeScreenView: React.FC<HomeScreenViewProps> = ({
  state,
  nowMs,
  onDismissOfflineSummary,
  onSleep,
  onShower,
  onOpenPhoneApp,
  onOpenMap,
  onOpenBank,
  onOpenProfile,
  onQuickNpcAction,
  onOpenChatWithNpc,
}) => {
  const hood = getNeighborhood(state.currentNeighborhoodId);
  const clock = formatGameTime(state.gameTimeMinutes);
  const prop = PROPERTY_CATALOG.find((p) => p.id === state.residence.propertyId);
  const homeHood = prop ? getNeighborhood(prop.neighborhoodId) : hood;
  const careerTrack = state.career ? CAREER_TRACKS.find((t) => t.id === state.career!.trackId) : null;
  const careerRole = careerTrack?.levels.find((l) => l.level === state.career?.level);
  const activeProgram = state.education?.enrolledProgramId
    ? EDUCATION_PROGRAMS.find((p) => p.id === state.education.enrolledProgramId)
    : null;
  const activeVehicle = state.activeVehicleId
    ? state.vehicles.find((v) => v.id === state.activeVehicleId)
    : null;
  const spouse = state.spouseNpcId
    ? (state.livingNpcs || []).find((n) => n.id === state.spouseNpcId)
    : null;

  const liquidWorth =
    state.finance.cash + state.finance.momo + state.finance.bank + state.finance.savings;
  const rank = getPlayerRank(
    liquidWorth,
    state.businesses.length,
    state.industries.length
  );

  const dumsorEventActive = (state.activeWorldEvents || []).some((e) => e.type === 'power_outage');
  const powerOut = state.finance.ecgPrepaidUnits <= 0 || dumsorEventActive;
  const generatorRunning = Boolean(
    powerOut && state.generatorOwned && (state.generatorFuelPercent || 0) > 0
  );

  // Derived Comfort (Residence + Furniture) and Social (Close circle affection) — reuses existing state cleanly
  const furnitureBonus = (state.ownedFurnitureIds || []).reduce((sum, fid) => {
    const f = FURNITURE_CATALOG.find((x) => x.id === fid);
    return sum + (f?.comfortBonus || 0);
  }, 0);
  const comfortScore = Math.min(
    100,
    Math.max(18, Math.round(24 + (prop?.energyRegenBonus || 0) * 1.4 + furnitureBonus))
  );

  const closeCircle = (state.livingNpcs || []).filter((n) => n.playerRelation !== 'Stranger');
  const socialScore =
    closeCircle.length > 0
      ? Math.min(
          100,
          Math.max(
            15,
            Math.round(
              closeCircle.reduce((acc, n) => acc + Math.max(0, n.affection), 0) /
                Math.max(1, closeCircle.length)
            )
          )
        )
      : Math.min(100, Math.round((state.needs.mentalWellbeing + state.profile.reputation) / 2));

  const needItems = [
    { label: 'Health', value: state.needs.health, icon: Heart, bar: 'bg-rose-500', text: 'text-rose-600' },
    { label: 'Energy', value: state.needs.energy, icon: Zap, bar: 'bg-amber-500', text: 'text-amber-600' },
    { label: 'Hunger', value: state.needs.hunger, icon: Utensils, bar: 'bg-emerald-500', text: 'text-emerald-600' },
    { label: 'Hygiene', value: state.needs.hygiene, icon: Droplets, bar: 'bg-sky-500', text: 'text-sky-600' },
    { label: 'Mood', value: state.needs.mentalWellbeing, icon: Brain, bar: 'bg-indigo-500', text: 'text-indigo-600' },
    { label: 'Fitness', value: state.needs.fitness, icon: Dumbbell, bar: 'bg-teal-500', text: 'text-teal-600' },
    { label: 'Social', value: socialScore, icon: Users, bar: 'bg-purple-500', text: 'text-purple-600' },
    { label: 'Comfort', value: comfortScore, icon: Armchair, bar: 'bg-orange-500', text: 'text-orange-600' },
  ];

  const isBusy = Boolean(state.activeTravel || state.activeActivity);

  const travelRemainingSec = state.activeTravel
    ? Math.max(0, Math.ceil((state.activeTravel.arrivalAtMs - nowMs) / 1000))
    : 0;
  const travelTotalMs = state.activeTravel
    ? Math.max(1000, state.activeTravel.arrivalAtMs - state.activeTravel.startedAtMs)
    : 1;
  const travelPct = state.activeTravel
    ? Math.min(100, Math.max(4, Math.round(((nowMs - state.activeTravel.startedAtMs) / travelTotalMs) * 100)))
    : 0;

  const activityRemainingSec = state.activeActivity
    ? Math.max(0, Math.ceil((state.activeActivity.endsAtMs - nowMs) / 1000))
    : 0;
  const activityTotalMs = state.activeActivity
    ? Math.max(1000, state.activeActivity.endsAtMs - state.activeActivity.startedAtMs)
    : 1;
  const activityPct = state.activeActivity
    ? Math.min(100, Math.max(4, Math.round(((nowMs - state.activeActivity.startedAtMs) / activityTotalMs) * 100)))
    : 0;

  const criticalNeed = state.needs.health < 30 || state.needs.hunger < 25;

  const timeGreeting =
    clock.hour >= 5 && clock.hour < 12
      ? 'Good morning'
      : clock.hour >= 12 && clock.hour < 17
        ? 'Good afternoon'
        : clock.hour >= 17 && clock.hour < 21
          ? 'Good evening'
          : 'Late night';

  const dailyVibe =
    clock.hour >= 5 && clock.hour < 9
      ? 'Trotros are filling up and waakye joints are steaming.'
      : clock.hour >= 9 && clock.hour < 16
        ? 'Markets, offices, and shops are in full motion across town.'
        : clock.hour >= 16 && clock.hour < 20
          ? 'Evening rush hour — street grills and traffic are picking up.'
          : 'Night breeze over Accra — lounges are lively while streets quiet down.';

  // Nearby NPCs actually present in this neighborhood (prioritizing known circle + a couple locals to meet)
  const nearbyNpcs = useMemo<LivingNPC[]>(() => {
    const locals = (state.livingNpcs || []).filter(
      (n) => n.currentNeighborhoodId === state.currentNeighborhoodId
    );
    const known = locals
      .filter((n) => n.playerRelation !== 'Stranger')
      .sort((a, b) => Math.abs(b.affection) - Math.abs(a.affection));
    const strangers = locals.filter((n) => n.playerRelation === 'Stranger');
    return [...known.slice(0, 2), ...strangers.slice(0, 4 - Math.min(2, known.length))].slice(0, 4);
  }, [state.livingNpcs, state.currentNeighborhoodId]);

  const pendingBizAlerts = state.businesses.reduce(
    (sum, b) => sum + (b.pendingEvents?.length || 0),
    0
  );
  const unreadMsgs = state.messages.filter((m) => !m.read).length;
  const topGist = state.gistPosts[0];
  const recentLogs = (state.lifeLogs || []).slice(0, 3);

  return (
    <div className="space-y-4">
      {/* 1. LIVING ACCRA SCENE + TIME-OF-DAY CONTEXT */}
      <div className="space-y-2">
        <AccraSkylineScene
          gameHour={clock.hour}
          neighborhoodId={state.currentNeighborhoodId}
          dumsorActive={powerOut}
          generatorRunning={generatorRunning}
        />
        <div className="bg-white/90 border border-amber-300/70 rounded-2xl px-4 py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shadow-xs">
          <div className="flex items-center gap-2 text-xs min-w-0">
            <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
            <span className="font-extrabold text-[#1C1611] shrink-0">
              {timeGreeting}, {state.profile.firstName}.
            </span>
            <span className="text-[#5C4F42] truncate">{dailyVibe}</span>
          </div>
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[#5C4F42] shrink-0">
            {activeVehicle && (
              <span className="px-2 py-0.5 rounded-lg bg-sky-50 border border-sky-200 text-sky-900 inline-flex items-center gap-1">
                <Car className="w-3 h-3" /> {activeVehicle.name}
              </span>
            )}
            <span className="px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
              Safety {hood.safetyIndex}%
            </span>
          </div>
        </div>
      </div>

      {/* Offline Catch-Up Banner */}
      {state.offlineSummary && (
        <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-md">
          <div>
            <div className="text-sm font-extrabold text-emerald-900 flex items-center gap-1.5">
              <CoinStackSvg className="w-5 h-5" />
              While you were away ({state.offlineSummary.elapsedGameMinutes} Accra mins)
            </div>
            <div className="text-xs text-emerald-950 mt-1 flex flex-wrap gap-3 font-mono tabular-nums font-semibold">
              <span>Shops: +{formatGhs(state.offlineSummary.businessEarnedGhs)}</span>
              {(state.offlineSummary.fleetAndRentEarnedGhs ?? 0) > 0 && (
                <span>Fleet/Ind/Rent: +{formatGhs(state.offlineSummary.fleetAndRentEarnedGhs || 0)}</span>
              )}
              <span>Bank: +{formatGhs(state.offlineSummary.interestEarnedGhs)}</span>
              <span>Bills: -{formatGhs(state.offlineSummary.rentOrLoanPaidGhs)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissOfflineSummary}
            className="game-press min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shrink-0 shadow-sm"
          >
            Collect & Continue
          </button>
        </div>
      )}

      {/* Critical Low Health / Hunger Quick Action Prompt */}
      {criticalNeed && (
        <div className="bg-rose-50 border-2 border-rose-400 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <AlertTriangle className="w-5 h-5 text-rose-600 shrink-0" />
            <div className="text-xs font-semibold text-rose-950">
              {state.needs.health < 30
                ? 'Health is very low! Visit a clinic or pharmacy before collapsing.'
                : 'You are getting very hungry! Grab a hot meal at a local chop bar.'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenPhoneApp('food')}
            className="game-press min-h-[40px] px-3.5 rounded-xl bg-rose-600 text-white font-bold text-xs shrink-0"
          >
            Eat / Clinic
          </button>
        </div>
      )}

      {/* Power / Dumsor Quick Warning */}
      {powerOut && !generatorRunning && (state.businesses.length > 0 || state.industries.length > 0) && (
        <div className="bg-amber-50 border-2 border-amber-400 rounded-2xl px-4 py-3 flex items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <Zap className="w-5 h-5 text-orange-600 shrink-0" />
            <div className="text-xs font-semibold text-amber-950">
              {state.finance.ecgPrepaidUnits <= 0
                ? 'ECG Prepaid finished! Top up units or fuel your generator to restore full output.'
                : 'Dumsor power cut! Fuel a Standby Generator in MoMo to keep production at 100%.'}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenPhoneApp('momo')}
            className="game-press min-h-[40px] px-3.5 rounded-xl bg-amber-500 text-zinc-950 font-extrabold text-xs shrink-0"
          >
            MoMo Power
          </button>
        </div>
      )}

      {/* Active Travel or Timed Action Progress Bar */}
      {(state.activeTravel || state.activeActivity) && (
        <div className="bg-sky-50 border-2 border-sky-300 rounded-2xl p-3.5 space-y-2 shadow-sm">
          {state.activeTravel && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 text-sky-900 font-bold">
                  <Navigation className="w-3.5 h-3.5 text-sky-600" />
                  In transit to {getNeighborhood(state.activeTravel.toId).name} (
                  {state.activeTravel.mode.replace('_', ' ')})
                </span>
                <span className="font-mono tabular-nums font-extrabold text-sky-700">
                  {travelRemainingSec}s left
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-sky-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-500 to-blue-600 transition-all duration-300"
                  style={{ width: `${travelPct}%` }}
                />
              </div>
            </div>
          )}

          {state.activeActivity && (
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="flex items-center gap-1.5 text-emerald-900 font-bold">
                  <Activity className="w-3.5 h-3.5 text-emerald-600" />
                  {state.activeActivity.label}
                </span>
                <span className="font-mono tabular-nums font-extrabold text-emerald-700">
                  {activityRemainingSec}s left
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-emerald-200 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-green-600 transition-all duration-300"
                  style={{ width: `${activityPct}%` }}
                />
              </div>
            </div>
          )}
        </div>
      )}

      {/* 2. CHARACTER LIFE CARD & COMPACT POCKET HUD */}
      <section className="bg-white border-2 border-amber-300/85 rounded-3xl p-4 sm:p-5 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={onOpenProfile}
            className="flex items-center gap-3.5 text-left group min-w-0"
          >
            <CharacterAvatar
              appearance={state.profile.appearance}
              gender={state.profile.gender}
              size="lg"
              className="border-2 border-amber-400 shadow-md group-hover:scale-[1.02] transition-transform"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1 shadow-xs ${rank.badgeColor}`}>
                  <Award className="w-3 h-3" /> Lv.{rank.level} {rank.title}
                </span>
                {state.government.electedOffice && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-extrabold inline-flex items-center gap-1 shadow-xs">
                    <Crown className="w-3 h-3" /> {state.government.electedOffice}
                  </span>
                )}
                {state.bodyguard && (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 border border-emerald-400 text-emerald-800 text-[10px] font-extrabold inline-flex items-center gap-1">
                    <ShieldCheck className="w-3 h-3" /> Guarded
                  </span>
                )}
              </div>
              <h1 className="text-xl sm:text-2xl font-display font-extrabold text-[#1C1611] truncate mt-1">
                {state.profile.firstName} {state.profile.surname}
              </h1>
              <div className="text-xs font-semibold text-[#5C4F42] mt-0.5 truncate">
                {careerRole
                  ? `${careerRole.title} · ${careerTrack?.employer}`
                  : state.government.electedOffice
                    ? `Public Leader · Approval ${Math.round(state.government.publicApproval ?? 60)}%`
                    : state.businesses.length > 0
                      ? `Business Owner (${state.businesses.length} shop${state.businesses.length > 1 ? 's' : ''})`
                      : 'Independent Hustler'}
              </div>
              <div className="text-[11px] text-[#6B5B4B] mt-1 flex items-center gap-2 flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <HomeIcon className="w-3.5 h-3.5 text-teal-600 shrink-0" />
                  <span>{prop?.name || 'Home'} ({homeHood.name})</span>
                </span>
                {spouse && (
                  <>
                    <span>·</span>
                    <span className="text-rose-700 font-semibold">
                      Married to {spouse.name}
                      {(state.children?.length || 0) > 0 ? ` (${state.children.length} kid${state.children.length > 1 ? 's' : ''})` : ''}
                    </span>
                  </>
                )}
              </div>
            </div>
          </button>

          {/* Compact Pocket Wallet Strip */}
          <div className="grid grid-cols-3 gap-2 shrink-0 sm:w-auto">
            <div className="bg-[#FBF6EC] border border-amber-300/80 rounded-2xl px-3 py-2 text-center sm:text-left">
              <div className="text-[10px] font-bold uppercase tracking-wide text-[#6B5B4B] flex items-center justify-center sm:justify-start gap-1">
                <Wallet className="w-3 h-3 text-amber-700" /> Cash
              </div>
              <div className="text-xs sm:text-sm font-mono font-extrabold tabular-nums text-[#1C1611] mt-0.5">
                {formatGhs(state.finance.cash)}
              </div>
            </div>

            <button
              type="button"
              onClick={() => onOpenPhoneApp('momo')}
              className="game-press bg-yellow-100 hover:bg-yellow-200 border border-yellow-400 rounded-2xl px-3 py-2 text-center sm:text-left"
            >
              <div className="text-[10px] font-bold uppercase tracking-wide text-amber-900 flex items-center justify-center sm:justify-start gap-1">
                <Smartphone className="w-3 h-3 text-amber-800" /> MoMo
              </div>
              <div className="text-xs sm:text-sm font-mono font-extrabold tabular-nums text-[#1C1611] mt-0.5">
                {formatGhs(state.finance.momo)}
              </div>
            </button>

            <button
              type="button"
              onClick={onOpenBank}
              className="game-press bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-2xl px-3 py-2 text-center sm:text-left"
            >
              <div className="text-[10px] font-bold uppercase tracking-wide text-emerald-800 flex items-center justify-center sm:justify-start gap-1">
                <Landmark className="w-3 h-3 text-emerald-700" /> Bank
              </div>
              <div className="text-xs sm:text-sm font-mono font-extrabold tabular-nums text-emerald-950 mt-0.5">
                {formatGhs(state.finance.bank)}
              </div>
            </button>
          </div>
        </div>

        {/* Compact Vitals HUD (8 Life Metrics) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
          {needItems.map((n) => {
            const Icon = n.icon;
            const pct = Math.round(n.value);
            const low = pct < 25;
            return (
              <div
                key={n.label}
                className={`rounded-xl px-2.5 py-2 border ${
                  low ? 'bg-rose-50 border-rose-400' : 'bg-[#FBF6EC] border-amber-200/80'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] mb-1">
                  <span className="flex items-center gap-1 text-[#1C1611] font-bold">
                    <Icon className={`w-3 h-3 shrink-0 ${low ? 'text-rose-600' : n.text}`} />
                    <span>{n.label}</span>
                  </span>
                  <span className={`font-mono tabular-nums font-extrabold ${low ? 'text-rose-600' : 'text-[#1C1611]'}`}>
                    {pct}%
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-amber-900/10 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${low ? 'bg-rose-500' : n.bar}`}
                    style={{ width: `${pct}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Government Office Briefing Strip (if serving in office) */}
        {state.government.officeTier && (
          <button
            type="button"
            onClick={() => onOpenPhoneApp('government')}
            className="game-press w-full text-left bg-amber-50 hover:bg-amber-100 border border-amber-300 rounded-2xl px-3.5 py-2.5 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-amber-900 flex items-center gap-1.5">
                <Landmark className="w-3.5 h-3.5 shrink-0" />
                {state.government.activeDecision
                  ? `Urgent Decision: ${state.government.activeDecision.title}`
                  : `${state.government.electedOffice} Desk · Approval ${Math.round(state.government.publicApproval ?? 60)}%`}
              </div>
              <div className="text-[11px] text-[#5C4F42] truncate mt-0.5">
                Treasury GH₵ {Math.round(state.government.governmentBudgetGhs || 0).toLocaleString()} · Political Capital {Math.round(state.government.politicalCapital ?? 55)}
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-xl bg-amber-500 text-zinc-950 font-extrabold text-[11px] shrink-0">
              Open Office →
            </span>
          </button>
        )}

        {/* Slim Status Footer: Rank Goal + Utilities */}
        <div className="bg-amber-50/80 border border-amber-200 rounded-xl px-3 py-1.5 flex items-center justify-between gap-3 text-[11px]">
          <span className="font-bold text-amber-900 shrink-0">
            Rank {rank.progressPercent}%
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-amber-200/70 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-orange-500 transition-all duration-500"
              style={{ width: `${rank.progressPercent}%` }}
            />
          </div>
          <span className="font-mono tabular-nums font-semibold text-[#5C4F42] shrink-0">
            ECG {Math.round(state.finance.ecgPrepaidUnits)}u · {Math.round(state.finance.dataMb)}MB
          </span>
        </div>
      </section>

      {/* 3. TODAY'S LIFE & CONTEXTUAL DAILY ACTIONS */}
      <section className="bg-white border-2 border-amber-200/80 rounded-3xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-extrabold text-[#1C1611]">Daily Routine & Actions</h2>
            <p className="text-[11px] text-[#5C4F42]">
              Live your day in {hood.name} — rest, earn, study, eat, or hit the streets
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenPhoneApp(null)}
            className="game-press min-h-[36px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs inline-flex items-center gap-1.5 shadow-xs"
          >
            <Smartphone className="w-3.5 h-3.5" />
            <span>Phone Apps</span>
            {(unreadMsgs > 0 || pendingBizAlerts > 0) && (
              <span className="px-1.5 py-0.2 rounded-full bg-rose-600 text-white text-[10px] font-mono">
                {unreadMsgs + pendingBizAlerts}
              </span>
            )}
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          {/* Rest at Home */}
          <button
            type="button"
            disabled={isBusy}
            onClick={onSleep}
            className="game-press text-left rounded-2xl p-3 bg-indigo-50 hover:bg-indigo-100 disabled:opacity-45 border border-indigo-200 flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-indigo-500 text-white flex items-center justify-center shrink-0">
              <BedDouble className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-indigo-950">Rest at Home</div>
              <div className="text-[11px] text-indigo-700 truncate">Recover Energy (25s)</div>
            </div>
          </button>

          {/* Take Bath */}
          <button
            type="button"
            disabled={isBusy}
            onClick={onShower}
            className="game-press text-left rounded-2xl p-3 bg-sky-50 hover:bg-sky-100 disabled:opacity-45 border border-sky-200 flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0">
              <Bath className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-sky-950">Freshen Up</div>
              <div className="text-[11px] text-sky-700 truncate">Shower · Hygiene 100%</div>
            </div>
          </button>

          {/* Contextual Work or Hustle */}
          <button
            type="button"
            onClick={() => onOpenPhoneApp(careerTrack ? 'jobs' : 'hustle')}
            className="game-press text-left rounded-2xl p-3 bg-amber-50 hover:bg-amber-100 border border-amber-300 flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
              {careerTrack ? <Briefcase className="w-4.5 h-4.5" /> : <Flame className="w-4.5 h-4.5" />}
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-[#1C1611] truncate">
                {careerTrack ? 'Go to Work' : 'Street Hustle'}
              </div>
              <div className="text-[11px] text-amber-800 truncate">
                {careerRole ? `${careerRole.title} (${formatGhs(careerRole.shiftPayGhs)})` : 'Fast cash & jobs'}
              </div>
            </div>
          </button>

          {/* Local Food, Gym & Hangouts */}
          <button
            type="button"
            onClick={() => onOpenPhoneApp('food')}
            className="game-press text-left rounded-2xl p-3 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center shrink-0">
              <Coffee className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-emerald-950 truncate">Chop & Chill</div>
              <div className="text-[11px] text-emerald-800 truncate">
                {hood.name} food ({hood.foodMultiplier.toFixed(1)}x) · Clinic
              </div>
            </div>
          </button>

          {/* Study / Businesses */}
          {activeProgram ? (
            <button
              type="button"
              onClick={() => onOpenPhoneApp('education')}
              className="game-press text-left rounded-2xl p-3 bg-purple-50 hover:bg-purple-100 border border-purple-200 flex items-start gap-2.5"
            >
              <div className="w-9 h-9 rounded-xl bg-purple-600 text-white flex items-center justify-center shrink-0">
                <GraduationCap className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-purple-950 truncate">Attend Class</div>
                <div className="text-[11px] text-purple-800 truncate">
                  {state.education.lecturesCompleted}/{activeProgram.lecturesRequired} lectures
                </div>
              </div>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => onOpenPhoneApp('business')}
              className="game-press text-left rounded-2xl p-3 bg-orange-50 hover:bg-orange-100 border border-orange-200 flex items-start gap-2.5"
            >
              <div className="w-9 h-9 rounded-xl bg-orange-500 text-white flex items-center justify-center shrink-0">
                <Building2 className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-orange-950 truncate">
                  {state.businesses.length > 0 ? 'My Shops' : 'Start Business'}
                </div>
                <div className="text-[11px] text-orange-800 truncate">
                  {pendingBizAlerts > 0
                    ? `${pendingBizAlerts} staff alert(s)!`
                    : state.businesses.length > 0
                      ? `${state.businesses.length} shop(s) running`
                      : 'Open a shop in Accra'}
                </div>
              </div>
            </button>
          )}

          {/* Travel Across Accra */}
          <button
            type="button"
            onClick={onOpenMap}
            className="game-press text-left rounded-2xl p-3 bg-teal-50 hover:bg-teal-100 border border-teal-200 flex items-start gap-2.5"
          >
            <div className="w-9 h-9 rounded-xl bg-teal-600 text-white flex items-center justify-center shrink-0">
              <MapPin className="w-4.5 h-4.5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-extrabold text-teal-950 truncate">Move Around</div>
              <div className="text-[11px] text-teal-800 truncate">
                Explore 23 Accra zones
              </div>
            </div>
          </button>
        </div>
      </section>

      {/* 4. PEOPLE AROUND YOU IN THIS NEIGHBORHOOD */}
      <section className="bg-white border-2 border-amber-200/80 rounded-3xl p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-orange-600" />
              People in {hood.name}
            </h2>
            <p className="text-[11px] text-[#5C4F42]">
              Say hi to neighbors, catch up with friends, or message contacts directly
            </p>
          </div>
          <button
            type="button"
            onClick={() => onOpenPhoneApp('friends')}
            className="text-xs font-extrabold text-orange-700 hover:text-orange-600 shrink-0"
          >
            All Contacts →
          </button>
        </div>

        {nearbyNpcs.length === 0 ? (
          <div className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-3 text-xs text-[#5C4F42]">
            The street is quiet right now — check back shortly or visit another Accra neighborhood on the Map.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {nearbyNpcs.map((npc) => {
              const isStranger = npc.playerRelation === 'Stranger';
              const isRival = npc.playerRelation === 'Rival';
              return (
                <div
                  key={npc.id}
                  className="bg-[#FBF6EC] border border-amber-200/90 rounded-2xl p-3 flex items-center justify-between gap-2.5"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <NpcAvatar seed={npc.id} gender={npc.gender} tier={hood.tier} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-xs font-extrabold text-[#1C1611] truncate">
                          {npc.name}
                        </span>
                        <span
                          className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold ${
                            isRival
                              ? 'bg-rose-100 text-rose-800'
                              : isStranger
                                ? 'bg-stone-200 text-stone-700'
                                : 'bg-emerald-100 text-emerald-800'
                          }`}
                        >
                          {npc.playerRelation}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#5C4F42] truncate">
                        {npc.occupation} · <span className="text-[#7C6D5E]">{npc.scheduleActivity}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {isStranger ? (
                      <button
                        type="button"
                        onClick={() => onQuickNpcAction?.(npc.id, 'meet')}
                        className="game-press min-h-[34px] px-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] text-[11px] font-extrabold inline-flex items-center gap-1"
                      >
                        <UserPlus className="w-3.5 h-3.5" /> Say Hi
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => onOpenChatWithNpc?.(npc.id)}
                          aria-label={`Message ${npc.name}`}
                          className="game-press min-h-[34px] px-2.5 rounded-xl bg-white hover:bg-amber-50 border border-amber-300 text-[#1C1611] text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <MessageSquare className="w-3.5 h-3.5 text-emerald-600" /> Text
                        </button>
                        <button
                          type="button"
                          onClick={() => onQuickNpcAction?.(npc.id, 'call')}
                          aria-label={`Call ${npc.name}`}
                          className="game-press min-h-[34px] px-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white text-[11px] font-bold inline-flex items-center gap-1"
                        >
                          <Phone className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* 5. ACCRA STREET NEWS & RECENT LIFE MOMENTS */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={() => onOpenPhoneApp('gist')}
          className="text-left bg-white hover:bg-amber-50/40 border-2 border-amber-200/80 rounded-2xl p-4 space-y-2.5 shadow-sm transition-colors"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#5C4F42] flex items-center gap-1.5">
              <Radio className="w-3.5 h-3.5 text-orange-600" /> Accra Street News
            </h2>
            <span className="text-[11px] font-bold text-orange-700">Open Gist →</span>
          </div>
          {state.activeWorldEvents && state.activeWorldEvents.length > 0 ? (
            <div className="space-y-2">
              {state.activeWorldEvents.slice(0, 2).map((ev) => (
                <div
                  key={ev.id}
                  className="bg-amber-50 border border-amber-300 rounded-xl p-2.5 text-xs"
                >
                  <div className="font-bold text-amber-950">{ev.title}</div>
                  <div className="text-[#5C4F42] text-[11px] mt-0.5">{ev.description}</div>
                </div>
              ))}
            </div>
          ) : topGist ? (
            <div className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3 text-xs">
              <div className="font-bold text-[#1C1611]">{topGist.headline}</div>
              <div className="text-[#5C4F42] text-[11px] mt-1 line-clamp-2">{topGist.body}</div>
            </div>
          ) : (
            <div className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3 text-xs text-[#4A3F34]">
              {hood.description}
            </div>
          )}
        </button>

        <div className="bg-white border-2 border-amber-200/80 rounded-2xl p-4 space-y-2.5 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#5C4F42]">
              Recent Life Moments
            </h2>
            <span className="text-[11px] font-semibold text-[#7C6D5E]">{clock.dayTimeLabel}</span>
          </div>
          {recentLogs.length > 0 ? (
            <div className="space-y-1.5">
              {recentLogs.map((log) => (
                <div
                  key={log.id}
                  className="bg-[#FBF6EC] border border-amber-200/70 rounded-xl px-3 py-2 flex items-start justify-between gap-2 text-xs"
                >
                  <span className="text-[#1C1611] font-medium leading-snug">{log.text}</span>
                  <span className="text-[10px] font-mono text-[#7C6D5E] shrink-0">{log.gameTimeLabel}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3 text-xs text-[#4A3F34]">
              {hood.description}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
