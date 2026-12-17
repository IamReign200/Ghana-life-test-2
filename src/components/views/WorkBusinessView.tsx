import React, { useEffect, useState } from 'react';
import { BusinessGroup, BusinessStaffRole, CareerTrackId, GameState } from '../../types/game';
import {
  BUSINESS_CATALOG,
  getNeighborhood,
  getRarityTier,
  HUSTLES_CATALOG,
  JOBS_CATALOG,
  NEIGHBORHOODS,
} from '../../data/accraData';
import { CAREER_TRACKS } from '../../data/expansionData';
import { formatGhs } from '../../engine/simulationEngine';
import { NpcAvatar } from '../NpcAvatar';
import { BusinessArt, RarityBadge } from '../GameArt';
import {
  AlertTriangle,
  ArrowUpRight,
  Award,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  DollarSign,
  Flame,
  Gift,
  MapPin,
  PackageCheck,
  Plus,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Star,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  UserX,
  Zap,
} from 'lucide-react';

interface WorkBusinessViewProps {
  mode: 'jobs' | 'hustle' | 'business';
  state: GameState;
  onApplyCareer: (trackId: CareerTrackId) => { ok: boolean; message: string };
  onWorkCareerShift: () => { ok: boolean; message: string };
  onRequestPromotion: () => { ok: boolean; message: string };
  onStartJobShift: (jobId: string) => { ok: boolean; message: string };
  onDoHustle: (hustleId: string) => { ok: boolean; message: string };
  onLaunchBusiness: (
    templateId: string,
    customName: string,
    buyPremises: boolean
  ) => { ok: boolean; message: string };
  onManageBusiness: (
    bizId: string,
    action: 'restock' | 'upgrade' | 'open_branch' | 'buy_premises' | 'set_pricing' | 'rename',
    payload?: string
  ) => { ok: boolean; message: string };
  onInterviewApplicant: (bizId: string, applicantId: string) => { ok: boolean; message: string };
  onHireApplicant: (
    bizId: string,
    applicantId: string,
    role: BusinessStaffRole
  ) => { ok: boolean; message: string };
  onRefreshApplicants: (bizId: string) => { ok: boolean; message: string };
  onManageEmployee: (
    bizId: string,
    empId: string,
    action: 'set_role' | 'raise_wage' | 'cut_wage' | 'bonus' | 'fire',
    payload?: string
  ) => { ok: boolean; message: string };
  onResolveWorkplaceEvent: (
    bizId: string,
    eventId: string,
    choice: 'primary' | 'secondary'
  ) => { ok: boolean; message: string };
}

const STAFF_ROLES: BusinessStaffRole[] = ['Cashier', 'Driver', 'Security', 'Manager'];

const ROLE_BADGE_STYLE: Record<BusinessStaffRole, string> = {
  Manager: 'bg-amber-100 text-amber-900 border-amber-300',
  Cashier: 'bg-emerald-100 text-emerald-900 border-emerald-300',
  Driver: 'bg-sky-100 text-sky-900 border-sky-300',
  Security: 'bg-indigo-100 text-indigo-900 border-indigo-300',
};

const ROLE_PERK_LABEL: Record<BusinessStaffRole, string> = {
  Manager: '+25% Sales & Auto-Restock',
  Cashier: '+16% Faster Sales',
  Driver: '+12% Sales & -10% Costs',
  Security: '+8% Safety & Catches Theft',
};

const BIZ_CATEGORY_TABS: { id: 'all' | BusinessGroup; label: string }[] = [
  { id: 'all', label: 'All Shops' },
  { id: 'retail', label: 'Retail & Shops' },
  { id: 'food_nightlife', label: 'Food & Nightlife' },
  { id: 'services', label: 'Services' },
  { id: 'transport_energy', label: 'Transport & Energy' },
];

export const WorkBusinessView: React.FC<WorkBusinessViewProps> = ({
  mode,
  state,
  onApplyCareer,
  onWorkCareerShift,
  onRequestPromotion,
  onStartJobShift,
  onDoHustle,
  onLaunchBusiness,
  onManageBusiness,
  onInterviewApplicant,
  onHireApplicant,
  onRefreshApplicants,
  onManageEmployee,
  onResolveWorkplaceEvent,
}) => {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [customBizName, setCustomBizName] = useState('');
  const [buyPremisesOnLaunch, setBuyPremisesOnLaunch] = useState(false);
  const [selectedBizId, setSelectedBizId] = useState<string | null>(
    state.businesses[0]?.id ?? null
  );
  const [bizTab, setBizTab] = useState<'operations' | 'staff'>('operations');
  const [showLaunchCatalog, setShowLaunchCatalog] = useState(state.businesses.length === 0);
  const [bizGroupFilter, setBizGroupFilter] = useState<'all' | BusinessGroup>('all');
  const [bizSearch, setBizSearch] = useState('');
  const [renameInputs, setRenameInputs] = useState<Record<string, string>>({});
  const [branchTargets, setBranchTargets] = useState<Record<string, string>>({});
  const [applicantRoles, setApplicantRoles] = useState<Record<string, BusinessStaffRole>>({});

  useEffect(() => {
    if (state.businesses.length > 0 && (!selectedBizId || !state.businesses.some((b) => b.id === selectedBizId))) {
      setSelectedBizId(state.businesses[0].id);
    }
  }, [state.businesses, selectedBizId]);

  const hood = getNeighborhood(state.currentNeighborhoodId);

  if (mode === 'jobs') {
    const activeTrack = state.career
      ? CAREER_TRACKS.find((t) => t.id === state.career!.trackId) || null
      : null;
    const activeLevel = activeTrack?.levels.find((l) => l.level === state.career?.level) || null;
    const nextLevel = activeTrack?.levels.find((l) => l.level === (state.career?.level || 0) + 1) || null;

    const canPromote =
      Boolean(state.career && activeTrack && nextLevel) &&
      state.career!.shiftsCompleted >= nextLevel!.shiftsRequiredForPromo &&
      state.profile.skills[activeTrack!.primarySkill] >= nextLevel!.minSkillLevel &&
      (!nextLevel!.requiresDegree || state.education.completedDegrees.includes(nextLevel!.requiresDegree));

    return (
      <div className="space-y-5">
        <div className="bg-gradient-to-br from-sky-500 to-blue-600 border-2 border-sky-300 rounded-3xl p-5 shadow-lg text-white">
          <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
            <Briefcase className="w-6 h-6 text-amber-200" /> Accra Jobs & Careers
          </h1>
          <p className="text-xs text-sky-50 mt-1">
            Apply for steady Ghanaian jobs, work shifts in real time, and climb to senior positions.
          </p>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {state.career && activeTrack && activeLevel && (
          <div className="bg-white border-2 border-sky-300 rounded-3xl p-5 space-y-4 shadow-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="text-xs text-sky-700 font-bold">
                  Your Current Job · {activeTrack.employer} ({getNeighborhood(activeTrack.neighborhoodId).name})
                </div>
                <h2 className="text-lg font-extrabold text-[#1C1611] mt-0.5">
                  Level {activeLevel.level}: {activeLevel.title}
                </h2>
                <div className="text-xs text-[#5C4F42] mt-0.5">
                  {activeTrack.scheduleLabel} · Pay:{' '}
                  <strong className="text-emerald-700 font-mono tabular-nums">
                    {formatGhs(activeLevel.shiftPayGhs)}/shift
                  </strong>
                </div>
              </div>
              <div className="text-left sm:text-right font-mono tabular-nums text-xs">
                <div className="text-[#5C4F42]">
                  Shifts Done: <strong className="text-[#1C1611]">{state.career.shiftsCompleted}</strong>
                  {nextLevel ? ` / ${nextLevel.shiftsRequiredForPromo} for next rank` : ' (Top Rank)'}
                </div>
                <div className="text-emerald-700 font-bold mt-0.5">
                  Work Score: {Math.round(state.career.performance)}%
                </div>
              </div>
            </div>

            {nextLevel && (
              <div className="space-y-1.5">
                <div className="h-2.5 rounded-full bg-amber-100 overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(
                        100,
                        Math.round((state.career.shiftsCompleted / Math.max(1, nextLevel.shiftsRequiredForPromo)) * 100)
                      )}%`,
                    }}
                  />
                </div>
                <div className="text-xs text-[#5C4F42] bg-[#FBF6EC] border border-amber-200 rounded-xl p-3">
                  Next Promotion: <strong className="text-[#1C1611]">{nextLevel.title}</strong> ({formatGhs(nextLevel.shiftPayGhs)}/shift) · Needs{' '}
                  {nextLevel.shiftsRequiredForPromo} shifts, {activeTrack.primarySkill} Lv.{nextLevel.minSkillLevel}
                  {nextLevel.requiresDegree ? `, & ${nextLevel.requiresDegree.toUpperCase()} certificate` : ''}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                disabled={Boolean(state.activeActivity) || Boolean(state.activeTravel)}
                onClick={() => {
                  const r = onWorkCareerShift();
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[44px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-200 disabled:text-stone-400 text-[#1C1611] font-extrabold text-xs shadow-[0_3px_0_0_rgba(180,83,9,0.45)]"
              >
                {state.activeActivity ? 'Busy Right Now...' : `Work Shift (${activeTrack.shiftDurationGameMinutes}s)`}
              </button>

              {nextLevel && (
                <button
                  type="button"
                  disabled={!canPromote}
                  onClick={() => {
                    const r = onRequestPromotion();
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-bold text-xs inline-flex items-center gap-1.5"
                >
                  <Award className="w-4 h-4" /> Ask for Promotion ({nextLevel.title})
                </button>
              )}
            </div>
          </div>
        )}

        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#1C1611]">10 Full Accra Careers</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CAREER_TRACKS.map((track) => {
              const isCurrent = state.career?.trackId === track.id;
              const entry = track.levels[0];
              const top = track.levels[track.levels.length - 1];
              const hasDegree = !track.entryDegree || state.education.completedDegrees.includes(track.entryDegree);
              const hasTin = !track.requiresTin || state.government.graTinIssued;
              const hasClean = !track.requiresCleanRecord || state.police.cleanRecord;
              const hasSkill = state.profile.skills[track.primarySkill] >= entry.minSkillLevel;
              const qualified = hasDegree && hasTin && hasClean && hasSkill;

              return (
                <div
                  key={track.id}
                  className={`bg-white border-2 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm ${
                    isCurrent ? 'border-sky-400 bg-sky-50/40' : 'border-amber-200/80'
                  }`}
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-xs text-sky-700 font-bold">
                          {track.employer} · {getNeighborhood(track.neighborhoodId).name}
                        </div>
                        <h3 className="text-base font-extrabold text-[#1C1611] mt-0.5">{track.name}</h3>
                      </div>
                      <div className="text-right font-mono tabular-nums text-xs text-emerald-700 font-bold shrink-0">
                        {formatGhs(entry.shiftPayGhs)} → {formatGhs(top.shiftPayGhs)}
                      </div>
                    </div>

                    <p className="text-xs text-[#5C4F42] mt-1.5">{track.description}</p>
                    <div className="text-[11px] text-[#5C4F42] mt-2">
                      Path: {track.levels.map((l) => l.title).join(' → ')}
                    </div>

                    <div className="mt-2.5 text-[11px] font-semibold flex flex-wrap gap-2">
                      <span className={hasSkill ? 'text-emerald-700' : 'text-rose-600'}>
                        {track.primarySkill} Lv.{entry.minSkillLevel}
                      </span>
                      {track.entryDegree && (
                        <>
                          <span>·</span>
                          <span className={hasDegree ? 'text-emerald-700' : 'text-rose-600'}>
                            {track.entryDegree.toUpperCase()}
                          </span>
                        </>
                      )}
                      {track.requiresTin && (
                        <>
                          <span>·</span>
                          <span className={hasTin ? 'text-emerald-700' : 'text-rose-600'}>GRA TIN</span>
                        </>
                      )}
                      {track.requiresCleanRecord && (
                        <>
                          <span>·</span>
                          <span className={hasClean ? 'text-emerald-700' : 'text-rose-600'}>Clean Police Record</span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isCurrent || !qualified}
                    onClick={() => {
                      const r = onApplyCareer(track.id);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-200 disabled:text-stone-400 text-[#1C1611] font-extrabold text-xs"
                  >
                    {isCurrent
                      ? `Current Job (Rank ${state.career?.level})`
                      : qualified
                        ? `Apply as ${entry.title}`
                        : 'Missing Requirements'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <h2 className="text-sm font-extrabold text-[#1C1611]">Quick Daily Jobs (Cash Right Away)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {JOBS_CATALOG.map((job) => {
              const jobHood = getNeighborhood(job.neighborhoodId);
              const hasTin = !job.requiresTin || state.government.graTinIssued;
              const hasSkill = !job.minSkill || state.profile.skills[job.minSkill.key] >= job.minSkill.level;
              const eligible = hasTin && hasSkill;
              return (
                <div
                  key={job.id}
                  className="bg-white border-2 border-amber-200/80 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-amber-700 font-bold">{job.employer} · {jobHood.name}</div>
                        <h3 className="text-sm font-extrabold text-[#1C1611]">{job.title}</h3>
                      </div>
                      <span className="font-mono tabular-nums text-xs font-extrabold text-emerald-700">
                        {formatGhs(job.shiftPayGhs)}
                      </span>
                    </div>
                    <div className="mt-2 text-[11px] text-[#5C4F42] flex items-center gap-1.5">
                      <Clock className="w-3 h-3" /> {job.shiftDurationGameMinutes}s · -{job.energyCost} Energy
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!eligible || Boolean(state.activeActivity) || Boolean(state.activeTravel)}
                    onClick={() => {
                      const r = onStartJobShift(job.id);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press w-full min-h-[44px] rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 disabled:opacity-45 text-[#1C1611] font-bold text-xs"
                  >
                    Start Shift
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'hustle') {
    const hustleEventMult = (state.activeWorldEvents || []).reduce((acc, ev) => acc * ev.hustleModifier, 1);

    return (
      <div className="space-y-5">
        <div className="bg-gradient-to-br from-orange-500 to-amber-500 border-2 border-orange-300 rounded-3xl p-5 shadow-lg text-white">
          <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
            <Flame className="w-6 h-6 text-yellow-200" /> Street Hustles in {hood.name}
          </h1>
          <p className="text-xs text-orange-50 mt-1">
            Fast ways to make cash in {hood.name} ({hood.hustleMultiplier.toFixed(2)}x area bonus).
            {hustleEventMult > 1 && ` Festival Boost Active: +${Math.round((hustleEventMult - 1) * 100)}%!`}
          </p>
        </div>

        {feedback && (
          <div
            className={`rounded-2xl px-4 py-3 text-xs font-semibold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {HUSTLES_CATALOG.map((h) => {
            const readyAt = state.hustleCooldowns[h.id] || 0;
            const cooldownLeft = Math.max(0, Math.ceil(readyAt - state.gameTimeMinutes));
            const hasData = !h.requiresDataMb || state.finance.dataMb >= h.requiresDataMb;
            const hasCapital = !h.capitalRequiredGhs || state.finance.momo + state.finance.cash >= h.capitalRequiredGhs;
            const canRun = cooldownLeft === 0 && hasData && hasCapital;

            return (
              <div
                key={h.id}
                className="bg-white border-2 border-orange-200 rounded-2xl p-5 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-xs text-orange-700 font-bold">{h.category} Hustle</div>
                      <h2 className="text-base font-extrabold text-[#1C1611] mt-0.5">{h.title}</h2>
                    </div>
                    <span className="font-mono tabular-nums text-xs font-extrabold text-emerald-700 shrink-0 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      GH₵ {h.payoutMin}–{h.payoutMax}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C4F42] mt-1.5">{h.description}</p>
                  <div className="mt-2.5 text-[11px] font-semibold text-[#5C4F42] flex flex-wrap gap-2">
                    <span>-{h.energyCost} Energy</span>
                    <span>·</span>
                    <span>-{h.hygieneCost} Cleanliness</span>
                    {h.capitalRequiredGhs && (
                      <>
                        <span>·</span>
                        <span className={hasCapital ? 'text-amber-700' : 'text-rose-600'}>
                          Money Needed: {formatGhs(h.capitalRequiredGhs)}
                        </span>
                      </>
                    )}
                    {!hasData && <span className="text-rose-600">· Need {h.requiresDataMb} MB data</span>}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={!canRun}
                  onClick={() => {
                    const r = onDoHustle(h.id);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press w-full min-h-[44px] rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:brightness-105 disabled:from-stone-200 disabled:to-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs shadow-[0_3px_0_0_rgba(180,83,9,0.45)]"
                >
                  {cooldownLeft > 0 ? `Wait ${cooldownLeft}s` : 'Start Hustle'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- MY BUSINESS ---
  const dumsorActive =
    state.finance.ecgPrepaidUnits <= 0 ||
    (state.activeWorldEvents || []).some((e) => e.type === 'power_outage');
  const genRunning = Boolean(
    dumsorActive && state.generatorOwned && (state.generatorFuelPercent || 0) > 0
  );
  const powerMult = dumsorActive && !genRunning ? 0.5 : 1;

  const computeBizMetrics = (biz: GameState['businesses'][number]) => {
    const branches = biz.branches || [biz.neighborhoodId];
    const employees = biz.employees || [];
    const managers = employees.filter((e) => e.role === 'Manager');
    const cashiers = employees.filter((e) => e.role === 'Cashier');
    const drivers = employees.filter((e) => e.role === 'Driver');
    const security = employees.filter((e) => e.role === 'Security');
    const avgEmpSkill =
      employees.length > 0 ? employees.reduce((s, e) => s + e.skillLevel, 0) / employees.length : 0;
    const avgEthic =
      employees.length > 0 ? employees.reduce((s, e) => s + (e.workEthic ?? 70), 0) / employees.length : 60;

    const roleBoost =
      1 +
      managers.length * 0.25 +
      cashiers.length * 0.16 +
      drivers.length * 0.12 +
      security.length * 0.08 +
      avgEmpSkill * 0.035 +
      ((avgEthic - 60) / 100) * 0.2;

    const upkeepDiscount = Math.max(0.7, 1 - drivers.length * 0.1);
    const pricingMult = biz.pricingTier === 'premium' ? 1.2 : biz.pricingTier === 'budget' ? 0.88 : 1.0;
    const hasManager = managers.length > 0;
    const efficiency =
      biz.stockHealth > 10 ? 0.58 + (biz.stockHealth / 100) * 0.42 : hasManager ? 0.55 : 0.22;

    const grossHr =
      biz.hourlyGrossGhs *
      branches.length *
      roleBoost *
      pricingMult *
      efficiency *
      powerMult *
      (1 + (biz.level - 1) * 0.25);
    const wagesHr = employees.reduce((s, e) => s + e.hourlyWageGhs, 0);
    const rentHr = biz.ownsPremises ? 0 : (biz.hourlyPremisesRentGhs || 0) * branches.length;
    const upkeepHr = biz.hourlyUpkeepGhs * branches.length * upkeepDiscount + wagesHr + rentHr;
    const estNetHr = Math.round(grossHr - upkeepHr);

    const tpl = BUSINESS_CATALOG.find((t) => t.id === biz.templateId);
    const cycleDuration = biz.cycleDurationGameMinutes || tpl?.cycleDurationGameMinutes || 180;
    const cycleProgress = biz.cycleProgressGameMinutes || 0;
    const cyclePct = Math.min(100, Math.round((cycleProgress / cycleDuration) * 100));
    const cycleSecondsLeft = Math.max(
      0,
      Math.ceil((cycleDuration - cycleProgress) / Math.max(1, state.speedMultiplier))
    );
    const estCyclePayout = Math.round(estNetHr * (cycleDuration / 60));

    return {
      branches,
      employees,
      hasManager,
      roleBoost,
      wagesHr,
      estNetHr,
      cycleDuration,
      cycleProgress,
      cyclePct,
      cycleSecondsLeft,
      estCyclePayout,
    };
  };

  const totalPortfolioNetHr = state.businesses.reduce(
    (sum, b) => sum + computeBizMetrics(b).estNetHr,
    0
  );
  const totalAlerts = state.businesses.reduce(
    (sum, b) => sum + (b.pendingEvents?.length || 0),
    0
  );

  const selectedBiz =
    state.businesses.find((b) => b.id === selectedBizId) || state.businesses[0] || null;
  const selectedMetrics = selectedBiz ? computeBizMetrics(selectedBiz) : null;
  const selectedTpl = selectedBiz
    ? BUSINESS_CATALOG.find((t) => t.id === selectedBiz.templateId)
    : null;

  const filteredCatalog = BUSINESS_CATALOG.filter((tpl) => {
    const groupOk = bizGroupFilter === 'all' || tpl.businessGroup === bizGroupFilter;
    const q = bizSearch.trim().toLowerCase();
    const searchOk =
      !q ||
      tpl.name.toLowerCase().includes(q) ||
      tpl.category.toLowerCase().includes(q) ||
      tpl.description.toLowerCase().includes(q);
    return groupOk && searchOk;
  });

  return (
    <div className="space-y-5">
      {/* Bright Gold & Blue Business Header */}
      <div className="bg-gradient-to-br from-amber-500 via-orange-500 to-amber-600 border-2 border-amber-300 rounded-3xl p-5 shadow-lg text-white space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-bold text-amber-100 flex items-center gap-1.5">
              <Building2 className="w-4 h-4" /> My Shops & Companies
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold mt-0.5">
              My Business ({state.businesses.length})
            </h1>
            <p className="text-xs text-amber-50 mt-1">
              Open shops across Accra, hire good workers, keep stock full, and collect steady profit in MoMo.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowLaunchCatalog((v) => !v)}
            className="game-press min-h-[44px] px-4 rounded-2xl bg-white hover:bg-amber-50 text-[#1C1611] font-extrabold text-xs flex items-center gap-1.5 shadow-md shrink-0"
          >
            <Plus className="w-4 h-4 text-amber-600" />
            {showLaunchCatalog ? 'Hide Shop Store' : 'Open New Shop'}
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-3">
            <div className="text-amber-100 text-[11px] font-semibold">Profit Flow</div>
            <div className="font-mono tabular-nums font-extrabold text-sm sm:text-base mt-0.5 text-white">
              {totalPortfolioNetHr >= 0 ? `+${formatGhs(totalPortfolioNetHr)}` : formatGhs(totalPortfolioNetHr)}/hr
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-3">
            <div className="text-amber-100 text-[11px] font-semibold">Workers</div>
            <div className="font-mono tabular-nums font-extrabold text-sm sm:text-base text-white mt-0.5">
              {state.businesses.reduce((s, b) => s + (b.employees?.length || 0), 0)} Active
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-3">
            <div className="text-amber-100 text-[11px] font-semibold">Staff Issues</div>
            <div className="font-mono tabular-nums font-extrabold text-sm sm:text-base text-white mt-0.5">
              {totalAlerts} Pending
            </div>
          </div>
        </div>
      </div>

      {/* Dumsor / Power Status Banner */}
      {dumsorActive && (
        <div
          className={`rounded-2xl p-3.5 border-2 flex items-center justify-between gap-3 text-xs ${
            genRunning
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            <Zap className={`w-4 h-4 shrink-0 ${genRunning ? 'text-emerald-600' : 'text-rose-600'}`} />
            <span>
              {genRunning
                ? `ECG Light is off, but your Standby Generator is running (${Math.round(state.generatorFuelPercent || 0)}% diesel) — Full 100% shop speed!`
                : 'Dumsor / Low ECG Prepaid! Your shops are running at half speed (50%). Buy ECG units or a Generator in MoMo -> Bills.'}
            </span>
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`rounded-2xl px-4 py-3 text-xs font-semibold border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Owned Businesses Interactive Command Workspace */}
      {state.businesses.length > 0 && selectedBiz && selectedMetrics && (
        <div className="space-y-4">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {state.businesses.map((biz) => {
              const m = computeBizMetrics(biz);
              const alerts = biz.pendingEvents?.length || 0;
              const active = biz.id === selectedBiz.id;
              const tpl = BUSINESS_CATALOG.find((t) => t.id === biz.templateId);
              const rarity = getRarityTier(tpl?.startupCostGhs || 3000);
              return (
                <button
                  key={biz.id}
                  type="button"
                  onClick={() => setSelectedBizId(biz.id)}
                  className={`game-press min-h-[54px] px-4 py-2 rounded-2xl border-2 text-left shrink-0 transition-all flex items-center gap-2.5 ${
                    active
                      ? 'bg-amber-50 border-amber-500 shadow-md'
                      : `bg-white ${rarity.cardBorderClass} hover:bg-amber-50/40`
                  }`}
                >
                  <BusinessArt category={tpl?.category || ''} className="w-8 h-8" />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold text-[#1C1611]">{biz.name}</span>
                      {alerts > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-mono font-bold">
                          {alerts}
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] font-mono tabular-nums text-emerald-700 font-bold mt-0.5">
                      {m.estNetHr >= 0 ? `+${formatGhs(m.estNetHr)}` : formatGhs(m.estNetHr)}/hr · {m.employees.length} staff
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          <div
            className={`bg-white ${getRarityTier(selectedTpl?.startupCostGhs || 3000).cardBorderClass} rounded-3xl p-4 sm:p-5 space-y-4`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-start gap-3">
                <BusinessArt category={selectedTpl?.category || ''} className="w-12 h-12" />
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <RarityBadge priceGhs={selectedTpl?.startupCostGhs || 3000} />
                    <span className="text-xs font-bold text-amber-700">
                      Lv.{selectedBiz.level} · {selectedMetrics.branches.length} Branch(es)
                    </span>
                    <span className="text-[11px] px-2 py-0.5 rounded-lg bg-amber-100 text-amber-900 font-semibold">
                      {selectedBiz.ownsPremises ? 'Own Building' : 'Paying Rent'}
                    </span>
                    {selectedMetrics.hasManager && (
                      <span className="text-[11px] px-2 py-0.5 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold">
                        Manager On Duty
                      </span>
                    )}
                  </div>
                  <h2 className="text-lg sm:text-xl font-display font-extrabold text-[#1C1611] mt-1">
                    {selectedBiz.name}
                  </h2>
                  <div className="text-xs text-[#5C4F42] flex items-center gap-1 mt-0.5 flex-wrap">
                    <MapPin className="w-3.5 h-3.5 text-amber-600" />
                    {selectedMetrics.branches.map((bid) => getNeighborhood(bid).name).join(' · ')}
                  </div>
                </div>
              </div>

              <div className="text-left sm:text-right font-mono tabular-nums">
                <div className="text-[11px] text-[#5C4F42]">
                  Profit per Payout ({Math.round(selectedMetrics.cycleDuration / 60)}m cycle)
                </div>
                <div
                  className={`text-lg font-extrabold ${
                    selectedMetrics.estCyclePayout >= 0 ? 'text-emerald-700' : 'text-rose-600'
                  }`}
                >
                  {selectedMetrics.estCyclePayout >= 0
                    ? `+${formatGhs(selectedMetrics.estCyclePayout)}`
                    : formatGhs(selectedMetrics.estCyclePayout)}
                </div>
                <div className="text-[11px] text-[#5C4F42]">
                  Team Boost: <strong className="text-amber-700">{selectedMetrics.roleBoost.toFixed(2)}x</strong> · Earned{' '}
                  {formatGhs(selectedBiz.totalEarnedGhs)}
                </div>
              </div>
            </div>

            <div className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-3 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#1C1611] font-bold flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-amber-600" />
                  Next MoMo Payout (~{formatGhs(Math.max(0, selectedMetrics.estCyclePayout))})
                </span>
                <span className="font-mono tabular-nums font-extrabold text-emerald-700">
                  {selectedMetrics.cycleSecondsLeft}s ({selectedMetrics.cyclePct}%)
                </span>
              </div>
              <div className="h-2.5 rounded-full bg-amber-100 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-amber-500 to-emerald-500 transition-all duration-300"
                  style={{ width: `${selectedMetrics.cyclePct}%` }}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 bg-[#FBF6EC] p-1.5 rounded-2xl border border-amber-200">
              <button
                type="button"
                onClick={() => setBizTab('operations')}
                className={`game-press min-h-[44px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-colors ${
                  bizTab === 'operations'
                    ? 'bg-amber-400 text-[#1C1611] shadow'
                    : 'text-[#5C4F42] hover:bg-white'
                }`}
              >
                <TrendingUp className="w-4 h-4" /> Shop Controls
              </button>
              <button
                type="button"
                onClick={() => setBizTab('staff')}
                className={`game-press min-h-[44px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition-colors ${
                  bizTab === 'staff'
                    ? 'bg-amber-400 text-[#1C1611] shadow'
                    : 'text-[#5C4F42] hover:bg-white'
                }`}
              >
                <Users className="w-4 h-4" /> Workers & Hiring ({selectedMetrics.employees.length})
                {(selectedBiz.pendingEvents?.length || 0) > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-mono">
                    {selectedBiz.pendingEvents!.length}
                  </span>
                )}
              </button>
            </div>

            {bizTab === 'operations' ? (
              <div className="space-y-4">
                {(() => {
                  const restockCost = Math.max(180, Math.round(selectedBiz.hourlyUpkeepGhs * 1.1));
                  const upgradeCost = selectedBiz.level * 2400;
                  return (
                    <>
                      <div className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-4 space-y-2.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-[#1C1611] flex items-center gap-1.5">
                            <PackageCheck className="w-4 h-4 text-amber-600" /> Shop Stock
                          </span>
                          <span className="font-mono tabular-nums font-extrabold text-[#1C1611]">
                            {Math.round(selectedBiz.stockHealth)}%
                          </span>
                        </div>
                        <div className="h-3 rounded-full bg-amber-100 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-300 ${
                              selectedBiz.stockHealth < 30
                                ? 'bg-rose-500'
                                : selectedBiz.stockHealth < 60
                                  ? 'bg-amber-400'
                                  : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.round(selectedBiz.stockHealth)}%` }}
                          />
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#5C4F42]">
                          <span>
                            {selectedMetrics.hasManager
                              ? 'Your Manager refills stock automatically when it goes under 45% (GH₵ 180).'
                              : 'Hire a Manager in Workers & Hiring to refill stock while you are away.'}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const r = onManageBusiness(selectedBiz.id, 'restock');
                              setFeedback({ ok: r.ok, text: r.message });
                            }}
                            className="game-press min-h-[40px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs"
                          >
                            Refill Stock ({formatGhs(restockCost)})
                          </button>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="text-xs font-extrabold text-[#1C1611]">Your Prices</div>
                        <div className="grid grid-cols-3 gap-2">
                          {(
                            [
                              { id: 'budget', label: 'Cheap Prices', sub: 'Fast sales (0.88x)' },
                              { id: 'fair', label: 'Normal Prices', sub: 'Balanced (1.00x)' },
                              { id: 'premium', label: 'VIP Prices', sub: 'Higher profit (1.20x)' },
                            ] as const
                          ).map((tier) => (
                            <button
                              key={tier.id}
                              type="button"
                              onClick={() => {
                                const r = onManageBusiness(selectedBiz.id, 'set_pricing', tier.id);
                                setFeedback({ ok: r.ok, text: r.message });
                              }}
                              className={`game-press min-h-[54px] rounded-2xl p-2.5 border-2 text-left transition-all ${
                                selectedBiz.pricingTier === tier.id
                                  ? 'bg-amber-400 text-[#1C1611] border-amber-500 font-bold'
                                  : 'bg-white text-[#1C1611] border-amber-200 hover:border-amber-400'
                              }`}
                            >
                              <div className="text-xs font-extrabold">{tier.label}</div>
                              <div className="text-[10px] text-[#5C4F42] mt-0.5">{tier.sub}</div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <button
                          type="button"
                          onClick={() => {
                            const r = onManageBusiness(selectedBiz.id, 'upgrade');
                            setFeedback({ ok: r.ok, text: r.message });
                          }}
                          className="game-press min-h-[46px] px-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs flex items-center justify-center gap-2 shadow-[0_3px_0_0_rgba(180,83,9,0.4)]"
                        >
                          <TrendingUp className="w-4 h-4" /> Upgrade to Lv.{selectedBiz.level + 1} (
                          {formatGhs(upgradeCost)})
                        </button>

                        {!selectedBiz.ownsPremises && selectedTpl ? (
                          <button
                            type="button"
                            onClick={() => {
                              const r = onManageBusiness(selectedBiz.id, 'buy_premises');
                              setFeedback({ ok: r.ok, text: r.message });
                            }}
                            className="game-press min-h-[46px] px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-xs flex items-center justify-center gap-2"
                          >
                            <CheckCircle2 className="w-4 h-4" /> Buy Building ({formatGhs(selectedTpl.premisesBuyExtraGhs)})
                          </button>
                        ) : (
                          <div className="min-h-[46px] px-4 rounded-2xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs flex items-center justify-center gap-2">
                            <CheckCircle2 className="w-4 h-4" /> You Own This Building (GH₵ 0 Rent)
                          </div>
                        )}
                      </div>
                    </>
                  );
                })()}

                {/* Branch Expansion Across Accra */}
                {(() => {
                  const availableBranchHoods = NEIGHBORHOODS.filter(
                    (n) => !selectedMetrics.branches.includes(n.id)
                  );
                  const chosenHoodId =
                    branchTargets[selectedBiz.id] &&
                    availableBranchHoods.some((n) => n.id === branchTargets[selectedBiz.id])
                      ? branchTargets[selectedBiz.id]
                      : availableBranchHoods[0]?.id || '';
                  const branchCost = Math.round((selectedTpl?.startupCostGhs || 1500) * 0.7);

                  return (
                    <div className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-3.5 space-y-2.5">
                      <div className="text-xs font-extrabold text-[#1C1611] flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5">
                          <ArrowUpRight className="w-4 h-4 text-emerald-600" /> Open New Branch in Accra
                        </span>
                        <span className="font-mono tabular-nums text-emerald-700 font-bold">
                          {formatGhs(branchCost)}
                        </span>
                      </div>
                      {availableBranchHoods.length === 0 ? (
                        <div className="text-xs text-emerald-700 font-semibold">
                          You already have a branch in every Accra neighborhood!
                        </div>
                      ) : (
                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            value={chosenHoodId}
                            onChange={(e) =>
                              setBranchTargets((p) => ({ ...p, [selectedBiz.id]: e.target.value }))
                            }
                            className="flex-1 min-h-[44px] px-3 rounded-xl bg-white border border-amber-300 text-xs text-[#1C1611] font-semibold"
                          >
                            {availableBranchHoods.map((n) => (
                              <option key={n.id} value={n.id}>
                                {n.name} ({n.tier})
                              </option>
                            ))}
                          </select>
                          <button
                            type="button"
                            onClick={() => {
                              const r = onManageBusiness(selectedBiz.id, 'open_branch', chosenHoodId);
                              setFeedback({ ok: r.ok, text: r.message });
                            }}
                            className="game-press min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-xs shrink-0"
                          >
                            Open Branch
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })()}

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={renameInputs[selectedBiz.id] ?? ''}
                    onChange={(e) => setRenameInputs((p) => ({ ...p, [selectedBiz.id]: e.target.value }))}
                    placeholder={`New name for ${selectedBiz.name}...`}
                    className="flex-1 min-h-[44px] px-3.5 bg-white border border-amber-300 rounded-xl text-xs text-[#1C1611]"
                  />
                  <button
                    type="button"
                    disabled={!renameInputs[selectedBiz.id]?.trim()}
                    onClick={() => {
                      const r = onManageBusiness(
                        selectedBiz.id,
                        'rename',
                        renameInputs[selectedBiz.id].trim()
                      );
                      setFeedback({ ok: r.ok, text: r.message });
                      if (r.ok) setRenameInputs((p) => ({ ...p, [selectedBiz.id]: '' }));
                    }}
                    className="game-press min-h-[44px] px-4 rounded-xl bg-amber-100 hover:bg-amber-200 disabled:opacity-40 text-xs font-extrabold text-[#1C1611]"
                  >
                    Rename
                  </button>
                </div>
              </div>
            ) : (
              /* WORKERS & HIRING TAB */
              <div className="space-y-5">
                {(selectedBiz.pendingEvents?.length || 0) > 0 && (
                  <div className="space-y-2.5">
                    <div className="text-xs font-extrabold text-rose-700 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-rose-600" /> Staff Updates & Alerts
                    </div>
                    {selectedBiz.pendingEvents!.map((ev) => (
                      <div
                        key={ev.id}
                        className={`rounded-2xl p-4 border-2 space-y-3 ${
                          ev.type === 'manager_boost'
                            ? 'bg-emerald-50 border-emerald-300'
                            : ev.type === 'dishonest_worker'
                              ? 'bg-rose-50 border-rose-300'
                              : 'bg-amber-50 border-amber-300'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="text-sm font-extrabold text-[#1C1611] flex items-center gap-1.5">
                              {ev.type === 'manager_boost' && <Sparkles className="w-4 h-4 text-emerald-600" />}
                              {ev.type === 'dishonest_worker' && <Shield className="w-4 h-4 text-rose-600" />}
                              {ev.type === 'raise_request' && <DollarSign className="w-4 h-4 text-amber-600" />}
                              {ev.title}
                            </div>
                            <p className="text-xs text-[#5C4F42] mt-1">{ev.description}</p>
                          </div>
                          <span className="text-[10px] text-[#5C4F42] shrink-0">{ev.createdGameTimeLabel}</span>
                        </div>

                        <div className="flex flex-wrap gap-2">
                          {ev.type === 'manager_boost' && (
                            <button
                              type="button"
                              onClick={() => {
                                const r = onResolveWorkplaceEvent(selectedBiz.id, ev.id, 'primary');
                                setFeedback({ ok: r.ok, text: r.message });
                              }}
                              className="game-press min-h-[40px] px-4 rounded-xl bg-emerald-500 text-white font-bold text-xs"
                            >
                              Collect +{formatGhs(ev.amountGhs)} Bonus
                            </button>
                          )}

                          {ev.type === 'raise_request' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const r = onResolveWorkplaceEvent(selectedBiz.id, ev.id, 'primary');
                                  setFeedback({ ok: r.ok, text: r.message });
                                }}
                                className="game-press min-h-[40px] px-4 rounded-xl bg-amber-400 text-[#1C1611] font-bold text-xs"
                              >
                                Give +GH₵ {ev.amountGhs}/hr Raise
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const r = onResolveWorkplaceEvent(selectedBiz.id, ev.id, 'secondary');
                                  setFeedback({ ok: r.ok, text: r.message });
                                }}
                                className="game-press min-h-[40px] px-4 rounded-xl bg-white border border-amber-300 text-[#1C1611] font-semibold text-xs"
                              >
                                Say No
                              </button>
                            </>
                          )}

                          {ev.type === 'dishonest_worker' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  const r = onResolveWorkplaceEvent(selectedBiz.id, ev.id, 'primary');
                                  setFeedback({ ok: r.ok, text: r.message });
                                }}
                                className="game-press min-h-[40px] px-4 rounded-xl bg-rose-500 text-white font-bold text-xs"
                              >
                                Fire & Take Back {formatGhs(ev.amountGhs)}
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  const r = onResolveWorkplaceEvent(selectedBiz.id, ev.id, 'secondary');
                                  setFeedback({ ok: r.ok, text: r.message });
                                }}
                                className="game-press min-h-[40px] px-4 rounded-xl bg-white border border-rose-300 text-[#1C1611] font-semibold text-xs"
                              >
                                Cut Pay & Warn
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#1C1611] flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-amber-600" /> Your Workers ({selectedMetrics.employees.length})
                    </span>
                    <span className="font-mono tabular-nums text-[#5C4F42]">
                      Worker Pay: <strong className="text-amber-700">{formatGhs(selectedMetrics.wagesHr)}/hr</strong>
                    </span>
                  </div>

                  {selectedMetrics.employees.length === 0 ? (
                    <div className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-4 text-xs text-[#5C4F42]">
                      No workers yet. Interview and hire Ghanaian workers below to grow your sales!
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {selectedMetrics.employees.map((emp) => {
                        const stars = emp.starRating ?? Math.min(5, Math.max(1, Math.round(emp.skillLevel / 2)));
                        const ethic = Math.round(emp.workEthic ?? 75);
                        const loyalty = Math.round(emp.loyalty ?? 75);

                        return (
                          <div
                            key={emp.id}
                            className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-4 space-y-3"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-3 min-w-0">
                                <NpcAvatar seed={emp.npcId} gender={emp.gender} size="md" />
                                <div className="min-w-0">
                                  <div className="text-sm font-extrabold text-[#1C1611] truncate">{emp.name}</div>
                                  <div className="flex items-center gap-1 mt-0.5">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-3.5 h-3.5 ${
                                          i < stars ? 'text-amber-500 fill-amber-400' : 'text-stone-300'
                                        }`}
                                      />
                                    ))}
                                    <span className="text-[11px] font-mono text-[#5C4F42] ml-1">
                                      Lv.{emp.skillLevel}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <span
                                className={`px-2 py-1 rounded-lg border text-[11px] font-bold shrink-0 ${
                                  ROLE_BADGE_STYLE[emp.role]
                                }`}
                              >
                                {emp.role}
                              </span>
                            </div>

                            <div className="grid grid-cols-2 gap-2 text-[11px]">
                              <div>
                                <div className="flex justify-between text-[#5C4F42] mb-1">
                                  <span>Hard Work</span>
                                  <span className="font-mono text-[#1C1611] font-bold">{ethic}%</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-amber-100 overflow-hidden">
                                  <div className="h-full bg-amber-500 rounded-full" style={{ width: `${ethic}%` }} />
                                </div>
                              </div>
                              <div>
                                <div className="flex justify-between text-[#5C4F42] mb-1">
                                  <span>Loyalty</span>
                                  <span className="font-mono text-[#1C1611] font-bold">{loyalty}%</span>
                                </div>
                                <div className="h-1.5 rounded-full bg-amber-100 overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${loyalty < 40 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                                    style={{ width: `${loyalty}%` }}
                                  />
                                </div>
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                              <span className="text-[#5C4F42] font-semibold">Role:</span>
                              <div className="flex gap-1 flex-wrap">
                                {STAFF_ROLES.map((r) => (
                                  <button
                                    key={r}
                                    type="button"
                                    onClick={() => {
                                      const res = onManageEmployee(selectedBiz.id, emp.id, 'set_role', r);
                                      setFeedback({ ok: res.ok, text: res.message });
                                    }}
                                    className={`px-2 py-1 rounded-lg font-bold transition-colors ${
                                      emp.role === r
                                        ? 'bg-amber-400 text-[#1C1611]'
                                        : 'bg-white border border-amber-200 text-[#5C4F42]'
                                    }`}
                                  >
                                    {r}
                                  </button>
                                ))}
                              </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-amber-200">
                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onManageEmployee(selectedBiz.id, emp.id, 'cut_wage');
                                    setFeedback({ ok: res.ok, text: res.message });
                                  }}
                                  className="game-press min-h-[36px] px-2.5 rounded-lg bg-white border border-amber-200 text-xs font-mono font-bold text-[#1C1611]"
                                >
                                  -GH₵ 2
                                </button>
                                <span className="font-mono tabular-nums text-xs font-extrabold text-emerald-700 px-1">
                                  {formatGhs(emp.hourlyWageGhs)}/hr
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onManageEmployee(selectedBiz.id, emp.id, 'raise_wage');
                                    setFeedback({ ok: res.ok, text: res.message });
                                  }}
                                  className="game-press min-h-[36px] px-2.5 rounded-lg bg-white border border-amber-200 text-xs font-mono font-bold text-[#1C1611]"
                                >
                                  +GH₵ 2
                                </button>
                              </div>

                              <div className="flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onManageEmployee(selectedBiz.id, emp.id, 'bonus');
                                    setFeedback({ ok: res.ok, text: res.message });
                                  }}
                                  className="game-press min-h-[36px] px-3 rounded-lg bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-bold flex items-center gap-1"
                                >
                                  <Gift className="w-3.5 h-3.5" /> +GH₵ 50
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const res = onManageEmployee(selectedBiz.id, emp.id, 'fire');
                                    setFeedback({ ok: res.ok, text: res.message });
                                  }}
                                  className="game-press min-h-[36px] px-3 rounded-lg bg-rose-100 border border-rose-300 text-rose-800 text-xs font-bold flex items-center gap-1"
                                >
                                  <UserX className="w-3.5 h-3.5" /> Fire
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Job Applicant Board */}
                <div className="space-y-3 pt-2 border-t border-amber-200">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5">
                        <UserPlus className="w-4 h-4 text-sky-600" /> People Looking for Work
                      </div>
                      <div className="text-[11px] text-[#5C4F42]">
                        Interview workers first to check Honesty and agree on 15% lower pay.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const res = onRefreshApplicants(selectedBiz.id);
                        setFeedback({ ok: res.ok, text: res.message });
                      }}
                      className="game-press min-h-[40px] px-3.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-xs font-bold text-[#1C1611] flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5 text-amber-700" /> Find New People (GH₵ 30)
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {(selectedBiz.applicants || []).map((app) => {
                      const chosenRole = applicantRoles[app.id] || app.preferredRole;
                      const effectiveWage = app.interviewed
                        ? Math.max(10, Math.round(app.requestedWageGhs * 0.85))
                        : app.requestedWageGhs;
                      const signOnFee = effectiveWage * 2;

                      return (
                        <div
                          key={app.id}
                          className="bg-[#FBF6EC] border border-sky-200 rounded-2xl p-4 flex flex-col justify-between gap-3"
                        >
                          <div className="space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-3 min-w-0">
                                <NpcAvatar seed={app.npcId} gender={app.gender} size="md" />
                                <div className="min-w-0">
                                  <div className="text-sm font-extrabold text-[#1C1611] truncate">{app.name}</div>
                                  <div className="text-[11px] text-[#5C4F42] truncate">{app.occupation}</div>
                                  <div className="flex items-center gap-1 mt-0.5">
                                    {Array.from({ length: 5 }).map((_, i) => (
                                      <Star
                                        key={i}
                                        className={`w-3.5 h-3.5 ${
                                          i < app.starRating ? 'text-amber-500 fill-amber-400' : 'text-stone-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </div>
                              </div>
                              <div className="text-right font-mono tabular-nums shrink-0">
                                <div className="text-xs font-extrabold text-emerald-700">
                                  {formatGhs(effectiveWage)}/hr
                                </div>
                                {app.interviewed && (
                                  <div className="text-[10px] text-amber-700 font-bold">Pay -15%</div>
                                )}
                              </div>
                            </div>

                            <div className="grid grid-cols-3 gap-2 text-[11px] bg-white border border-amber-200 rounded-xl p-2">
                              <div>
                                <span className="text-[#5C4F42]">Work:</span>{' '}
                                <strong className="font-mono text-[#1C1611]">{app.workEthic}%</strong>
                              </div>
                              <div>
                                <span className="text-[#5C4F42]">Loyalty:</span>{' '}
                                <strong className="font-mono text-[#1C1611]">{app.loyalty}%</strong>
                              </div>
                              <div>
                                <span className="text-[#5C4F42]">Honest:</span>{' '}
                                <strong
                                  className={`font-mono ${
                                    !app.interviewed
                                      ? 'text-[#8C7A68]'
                                      : app.honesty < 55
                                        ? 'text-rose-600'
                                        : 'text-emerald-700'
                                  }`}
                                >
                                  {app.interviewed ? `${app.honesty}%` : 'Hidden'}
                                </strong>
                              </div>
                            </div>

                            {app.interviewed && (
                              <div className="rounded-xl bg-sky-50 border border-sky-200 p-2.5 text-[11px] text-sky-900">
                                <strong>Interview Note:</strong> {app.interviewNote}
                              </div>
                            )}

                            <div className="space-y-1">
                              <div className="text-[11px] text-[#5C4F42] font-semibold">
                                Role ({ROLE_PERK_LABEL[chosenRole]})
                              </div>
                              <div className="grid grid-cols-4 gap-1">
                                {STAFF_ROLES.map((r) => (
                                  <button
                                    key={r}
                                    type="button"
                                    onClick={() => setApplicantRoles((p) => ({ ...p, [app.id]: r }))}
                                    className={`py-1.5 rounded-lg text-[11px] font-bold ${
                                      chosenRole === r
                                        ? 'bg-sky-500 text-white'
                                        : 'bg-white border border-amber-200 text-[#5C4F42]'
                                    }`}
                                  >
                                    {r}
                                  </button>
                                ))}
                              </div>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 pt-1">
                            <button
                              type="button"
                              disabled={app.interviewed}
                              onClick={() => {
                                const res = onInterviewApplicant(selectedBiz.id, app.id);
                                setFeedback({ ok: res.ok, text: res.message });
                              }}
                              className="game-press min-h-[42px] rounded-xl bg-white border border-sky-300 hover:bg-sky-50 disabled:opacity-45 text-[#1C1611] font-bold text-xs flex items-center justify-center gap-1.5"
                            >
                              <UserCheck className="w-3.5 h-3.5 text-sky-600" />
                              {app.interviewed ? 'Interviewed' : 'Interview'}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                const res = onHireApplicant(selectedBiz.id, app.id, chosenRole);
                                setFeedback({ ok: res.ok, text: res.message });
                              }}
                              className="game-press min-h-[42px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs flex items-center justify-center gap-1.5"
                            >
                              Hire ({formatGhs(signOnFee)})
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Open New Business Catalog with Search & Category Filters */}
      {(showLaunchCatalog || state.businesses.length === 0) && (
        <div className="space-y-3 pt-1">
          <div className="bg-white border-2 border-amber-200 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h2 className="text-sm font-extrabold text-[#1C1611]">Open a New Shop in {hood.name}</h2>
              <div className="flex flex-wrap gap-3 items-center">
                <input
                  type="text"
                  value={customBizName}
                  onChange={(e) => setCustomBizName(e.target.value)}
                  placeholder="Give your shop a name (optional)"
                  className="min-h-[42px] px-3 bg-[#FBF6EC] border border-amber-300 rounded-xl text-xs text-[#1C1611] w-56"
                />
                <label className="inline-flex items-center gap-2 text-xs text-[#5C4F42] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={buyPremisesOnLaunch}
                    onChange={(e) => setBuyPremisesOnLaunch(e.target.checked)}
                  />
                  Buy Building Too (No Rent)
                </label>
              </div>
            </div>

            {/* Search + Category Tabs */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8C7A68] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={bizSearch}
                  onChange={(e) => setBizSearch(e.target.value)}
                  placeholder="Search shops (e.g. Waakye, Salon, Trotro, Fuel)..."
                  className="w-full min-h-[42px] pl-9 pr-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs text-[#1C1611]"
                />
              </div>
              <div className="flex gap-1.5 overflow-x-auto pb-0.5">
                {BIZ_CATEGORY_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setBizGroupFilter(tab.id)}
                    className={`min-h-[40px] px-3 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 border transition-colors ${
                      bizGroupFilter === tab.id
                        ? 'bg-amber-400 border-amber-500 text-[#1C1611]'
                        : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42] hover:bg-amber-50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredCatalog.map((tpl) => {
              const tinOk = !tpl.requiresTin || state.government.graTinIssued;
              const regOk = !tpl.requiresBusinessReg || state.government.businessRegIssued;
              const totalCost = tpl.startupCostGhs + (buyPremisesOnLaunch ? tpl.premisesBuyExtraGhs : 0);
              const rarity = getRarityTier(tpl.startupCostGhs);

              const estCycleNet = Math.round(
                (tpl.hourlyGrossGhs - tpl.hourlyUpkeepGhs - (buyPremisesOnLaunch ? 0 : tpl.hourlyPremisesRentGhs)) *
                  (tpl.cycleDurationGameMinutes / 60)
              );

              return (
                <div
                  key={tpl.id}
                  className={`bg-white ${rarity.cardBorderClass} rounded-2xl p-4 flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start gap-3">
                      <BusinessArt category={tpl.category} className="w-12 h-12" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-1.5 flex-wrap">
                          <RarityBadge priceGhs={tpl.startupCostGhs} />
                          <span className="text-[11px] text-[#5C4F42] font-semibold">
                            {Math.round(tpl.cycleDurationGameMinutes / 60)}m Payout
                          </span>
                        </div>
                        <h3 className="text-sm font-extrabold text-[#1C1611] mt-1">{tpl.name}</h3>
                        <div className="text-[11px] text-amber-700 font-semibold">{tpl.category}</div>
                      </div>
                    </div>

                    <p className="text-xs text-[#5C4F42]">{tpl.description}</p>

                    <div className="text-xs font-mono tabular-nums text-emerald-700 font-extrabold bg-emerald-50 border border-emerald-200 rounded-xl px-3 py-1.5">
                      Profit: +{formatGhs(estCycleNet)} / {Math.round(tpl.cycleDurationGameMinutes / 60)}m
                    </div>

                    {!tinOk && <div className="text-[11px] text-rose-600 font-semibold">Needs GRA TIN (Government)</div>}
                    {!regOk && (
                      <div className="text-[11px] text-rose-600 font-semibold">
                        Needs Business Paper (Government)
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    disabled={!tinOk || !regOk}
                    onClick={() => {
                      const r = onLaunchBusiness(
                        tpl.id,
                        customBizName.trim() || tpl.name,
                        buyPremisesOnLaunch
                      );
                      setFeedback({ ok: r.ok, text: r.message });
                      if (r.ok) {
                        setCustomBizName('');
                        setShowLaunchCatalog(false);
                      }
                    }}
                    className="game-press w-full min-h-[44px] rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-200 disabled:text-stone-400 text-[#1C1611] font-extrabold text-xs font-mono tabular-nums shadow-[0_3px_0_0_rgba(180,83,9,0.4)]"
                  >
                    Open Shop · {formatGhs(totalCost)}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
