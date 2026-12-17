import React from 'react';
import { GameState } from '../../types/game';
import { getNeighborhood, getPlayerRank, PROPERTY_CATALOG } from '../../data/accraData';
import { CAREER_TRACKS, EDUCATION_PROGRAMS } from '../../data/expansionData';
import { formatGhs } from '../../engine/simulationEngine';
import { CharacterAvatar } from '../CharacterAvatar';
import { CoinStackSvg } from '../GameArt';
import {
  Award,
  BookOpen,
  Crown,
  GraduationCap,
  Heart,
  MapPin,
  ShieldCheck,
  Sparkles,
  UserCheck,
  Wallet,
} from 'lucide-react';

interface ProfileViewProps {
  state: GameState;
  onDismissOfflineSummary: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  state,
  onDismissOfflineSummary,
}) => {
  const hood = getNeighborhood(state.currentNeighborhoodId);
  const prop = PROPERTY_CATALOG.find((p) => p.id === state.residence.propertyId);
  const careerTrack = state.career ? CAREER_TRACKS.find((t) => t.id === state.career!.trackId) : null;
  const careerRole = careerTrack?.levels.find((l) => l.level === state.career?.level);
  const enrolledProgram = state.education.enrolledProgramId
    ? EDUCATION_PROGRAMS.find((p) => p.id === state.education.enrolledProgramId)
    : null;

  const investmentsTotal = state.finance.investments.reduce(
    (sum, i) => sum + i.amountInvested + i.accruedReturn,
    0
  );
  const debtTotal = state.finance.loans.reduce((sum, l) => sum + l.remaining, 0);
  const netWorth =
    state.finance.cash +
    state.finance.momo +
    state.finance.bank +
    state.finance.savings +
    investmentsTotal -
    debtTotal;

  const rank = getPlayerRank(netWorth, state.businesses.length, state.industries.length);

  const skillEntries = [
    { label: 'Street Smarts', val: state.profile.skills.streetSmarts },
    { label: 'Business Know-How', val: state.profile.skills.businessAcumen },
    { label: 'Tech Skills', val: state.profile.skills.techLiteracy },
    { label: 'Charm & People', val: state.profile.skills.charisma },
    { label: 'Stamina & Energy', val: state.profile.skills.stamina },
    { label: 'Driving Skill', val: state.profile.skills.driving },
  ];

  const bgLabel =
    state.profile.background === 'dada_ba'
      ? 'Dada Ba (Rich Home)'
      : state.profile.background === 'middle_class'
        ? 'Middle-Class Home'
        : 'Ohiani Ba (Street Hustler)';

  const spouse = state.spouseNpcId
    ? state.livingNpcs.find((n) => n.id === state.spouseNpcId)
    : null;

  return (
    <div className="space-y-5">
      {state.offlineSummary && (
        <div className="bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div>
            <div className="text-sm font-extrabold text-emerald-900">
              While you were away ({state.offlineSummary.elapsedGameMinutes} Accra mins passed)
            </div>
            <div className="text-xs text-emerald-800 mt-1 flex flex-wrap gap-3 font-medium">
              <span>Shop Profits: +{formatGhs(state.offlineSummary.businessEarnedGhs)}</span>
              {(state.offlineSummary.fleetAndRentEarnedGhs ?? 0) > 0 && (
                <span>· Trotros & Rent: +{formatGhs(state.offlineSummary.fleetAndRentEarnedGhs || 0)}</span>
              )}
              <span>· Bank Interest: +{formatGhs(state.offlineSummary.interestEarnedGhs)}</span>
              <span>· Bills Paid: {formatGhs(state.offlineSummary.rentOrLoanPaidGhs)}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onDismissOfflineSummary}
            className="game-press min-h-[44px] px-5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shrink-0 shadow-sm"
          >
            Got It
          </button>
        </div>
      )}

      {/* Bright Sunlit Character Banner */}
      <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 border-2 border-amber-300 rounded-3xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-lg text-white">
        <div className="flex items-center gap-4">
          <div className="p-1 rounded-2xl bg-white/95 shadow-md">
            <CharacterAvatar appearance={state.profile.appearance} gender={state.profile.gender} size="lg" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-white text-amber-900 font-extrabold text-[11px] shadow-sm">
                <Crown className="w-3.5 h-3.5 text-amber-600" />
                Lv.{rank.level} · {rank.title}
              </span>
              <span className="text-xs font-bold text-amber-100">
                {bgLabel}
                {state.government.electedOffice ? ` · ${state.government.electedOffice}` : ''}
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white mt-1 drop-shadow-sm">
              {state.profile.firstName} {state.profile.surname}
            </h1>
            <div className="text-xs text-amber-50 mt-0.5 font-medium">
              {state.profile.gender} · Age {state.profile.age} · {state.profile.phoneNumber}
            </div>
            <div className="text-xs text-white mt-1 font-semibold flex items-center gap-1.5 flex-wrap">
              <MapPin className="w-3.5 h-3.5 text-amber-100" />
              <span>{hood.name}</span>
              <span>·</span>
              <span>{careerRole ? `${careerRole.title} (${careerTrack?.name})` : 'Working for Yourself'}</span>
            </div>
          </div>
        </div>

        <div className="w-full sm:w-auto bg-white text-[#1C1611] border-2 border-amber-200 rounded-2xl p-4 sm:text-right shadow-md">
          <div className="text-xs font-bold text-[#5C4F42] flex items-center sm:justify-end gap-1.5">
            <CoinStackSvg className="w-4 h-4" /> Total Money (Net Worth)
          </div>
          <div className="text-2xl font-extrabold font-mono tabular-nums text-emerald-700 mt-0.5">
            {formatGhs(netWorth)}
          </div>
          <div className="text-[11px] text-[#5C4F42] mt-1 font-mono tabular-nums font-semibold">
            Fame {state.profile.reputation}/100 · Followers {state.profile.followers} · Credit {state.finance.creditScore}
          </div>
        </div>
      </div>

      {/* Personal Bio, Appearance, Traits & Certificates */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-3 shadow-sm">
          <h2 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-amber-600" /> Your Look & Home
          </h2>
          <dl className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#FBF6EC] rounded-xl p-2.5 border border-amber-200/70">
              <dt className="text-[#5C4F42] text-[11px] font-semibold">Home</dt>
              <dd className="text-[#1C1611] font-bold truncate mt-0.5">{prop?.name || 'Accra Home'}</dd>
            </div>
            <div className="bg-[#FBF6EC] rounded-xl p-2.5 border border-amber-200/70">
              <dt className="text-[#5C4F42] text-[11px] font-semibold">Outfit</dt>
              <dd className="text-[#1C1611] font-bold truncate mt-0.5">{state.profile.appearance.outfit}</dd>
            </div>
            <div className="bg-[#FBF6EC] rounded-xl p-2.5 border border-amber-200/70">
              <dt className="text-[#5C4F42] text-[11px] font-semibold">Hair & Beard</dt>
              <dd className="text-[#1C1611] font-bold truncate mt-0.5">
                {state.profile.appearance.hairstyle} · {state.profile.appearance.facialHair}
              </dd>
            </div>
            <div className="bg-[#FBF6EC] rounded-xl p-2.5 border border-amber-200/70">
              <dt className="text-[#5C4F42] text-[11px] font-semibold">Body & Face</dt>
              <dd className="text-[#1C1611] font-bold truncate mt-0.5">
                {state.profile.appearance.bodyType} · {state.profile.appearance.facialFeature}
              </dd>
            </div>
          </dl>

          <div>
            <div className="text-[11px] font-bold text-[#5C4F42] mb-1.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" /> Personality
            </div>
            <div className="flex flex-wrap gap-1.5">
              {state.profile.traits.map((trait) => (
                <span
                  key={trait}
                  className="px-2.5 py-1 rounded-lg bg-amber-100 border border-amber-300 text-amber-900 text-xs font-bold"
                >
                  {trait}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Certificates & Police Record */}
        <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-3 shadow-sm">
          <h2 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
            <GraduationCap className="w-4 h-4 text-indigo-600" /> Certificates & Police Record
          </h2>

          <div className="bg-[#FBF6EC] rounded-xl p-3 border border-amber-200/70 text-xs space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[#5C4F42] font-semibold">Finished School</span>
              <span className="font-mono font-extrabold text-indigo-700 text-right">
                {state.education.completedDegrees.length > 0
                  ? state.education.completedDegrees.map((d) => d.toUpperCase()).join(', ')
                  : 'None yet'}
              </span>
            </div>
            {enrolledProgram ? (
              <div className="pt-1.5 border-t border-amber-200/70 flex items-center justify-between text-emerald-700 font-bold">
                <span className="flex items-center gap-1.5 truncate">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{enrolledProgram.title}</span>
                </span>
                <span className="font-mono tabular-nums shrink-0">
                  {state.education.lecturesCompleted}/{enrolledProgram.lecturesRequired} Classes
                </span>
              </div>
            ) : (
              <div className="pt-1.5 border-t border-amber-200/70 text-[#5C4F42]">
                Not taking any classes right now.
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="bg-[#FBF6EC] rounded-xl p-2.5 border border-amber-200/70">
              <div className="text-[#5C4F42] text-[11px] font-semibold flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Police Record
              </div>
              <div className={`font-bold mt-0.5 ${state.police.cleanRecord ? 'text-emerald-700' : 'text-rose-700'}`}>
                {state.police.cleanRecord
                  ? 'Clean Record'
                  : `${state.police.fines.filter((f) => !f.paid).length} Unpaid Ticket(s)`}
              </div>
            </div>
            <div className="bg-[#FBF6EC] rounded-xl p-2.5 border border-amber-200/70">
              <div className="text-[#5C4F42] text-[11px] font-semibold flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-500" /> Family
              </div>
              <div className="text-[#1C1611] font-bold mt-0.5 truncate">
                {spouse ? `Married to ${spouse.name}` : 'Single'} · {state.children.length} Kid(s)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Skills & Life Log Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-amber-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-base font-extrabold text-[#1C1611] flex items-center gap-2">
            <Award className="w-4 h-4 text-amber-600" /> Personal Skills
          </h2>
          <div className="space-y-3">
            {skillEntries.map((sk) => (
              <div key={sk.label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-[#1C1611] font-semibold">{sk.label}</span>
                  <span className="font-mono tabular-nums font-bold text-amber-700">Lv. {sk.val}/10</span>
                </div>
                <div className="h-2.5 bg-[#FBF6EC] rounded-full overflow-hidden border border-amber-200/80">
                  <div
                    className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, sk.val * 10)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-amber-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-base font-extrabold text-[#1C1611] flex items-center gap-2">
            <Wallet className="w-4 h-4 text-emerald-600" /> Life Log
          </h2>
          <div className="divide-y divide-amber-100 max-h-72 overflow-y-auto pr-1">
            {state.lifeLogs.slice(0, 15).map((log) => (
              <div key={log.id} className="py-2.5 flex items-start justify-between gap-3 text-xs">
                <span className="text-[#1C1611] font-medium">{log.text}</span>
                <span className="text-[#5C4F42] font-mono tabular-nums shrink-0">{log.gameTimeLabel}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
