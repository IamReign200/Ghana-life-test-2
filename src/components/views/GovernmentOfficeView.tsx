import React, { useState } from 'react';
import { GameState, GovernmentOfficeTier, MinistryId } from '../../types/game';
import {
  GOVERNMENT_OFFICE_TIERS,
  MINISTRIES,
} from '../../data/governmentData';
import { formatGhs } from '../../engine/simulationEngine';
import {
  AlertTriangle,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Crown,
  Flame,
  Gavel,
  Hammer,
  Landmark,
  Megaphone,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  UserCheck,
  UserMinus,
  Users,
} from 'lucide-react';

interface GovernmentOfficeViewProps {
  state: GameState;
  onFeedback: (res: { ok: boolean; message: string }) => void;
  onElectionAction: (
    action: 'campaign' | 'claim_office',
    options?: { ministryId?: MinistryId }
  ) => { ok: boolean; message: string };
  onGovDecisionChoice?: (optionId: string) => { ok: boolean; message: string };
  onGovScheduleAttend?: (scheduleId: string) => { ok: boolean; message: string };
  onGovProjectStart?: (projectId: string) => { ok: boolean; message: string };
  onGovMinistrySelect?: (ministryId: MinistryId) => { ok: boolean; message: string };
  onGovNpcAction?: (
    npcId: string,
    action: 'negotiate' | 'appoint_minister' | 'dismiss' | 'counter_rival'
  ) => { ok: boolean; message: string };
}

const TIER_ORDER: GovernmentOfficeTier[] = [
  'assembly_mayor',
  'mp',
  'minister',
  'vice_president',
  'president',
];

export const GovernmentOfficeView: React.FC<GovernmentOfficeViewProps> = ({
  state,
  onFeedback,
  onElectionAction,
  onGovDecisionChoice,
  onGovScheduleAttend,
  onGovProjectStart,
  onGovMinistrySelect,
  onGovNpcAction,
}) => {
  const [officeTab, setOfficeTab] = useState<'briefing' | 'projects' | 'cabinet' | 'ladder'>('briefing');
  const [selectedMinistry, setSelectedMinistry] = useState<MinistryId>(
    state.government.ministryId || 'finance'
  );

  const gov = state.government;
  const currentTier = gov.officeTier || null;
  const tierDef = currentTier ? GOVERNMENT_OFFICE_TIERS[currentTier] : null;
  const nextTier = !currentTier
    ? 'assembly_mayor'
    : GOVERNMENT_OFFICE_TIERS[currentTier]?.nextTier || null;
  const nextTierDef = nextTier ? GOVERNMENT_OFFICE_TIERS[nextTier] : null;

  const npcs = gov.politicalNpcs || [];
  const projects = gov.activeProjects || [];
  const schedule = gov.scheduleItems || [];
  const decision = gov.activeDecision || null;
  const ministryDef = gov.ministryId ? MINISTRIES[gov.ministryId] : null;

  const tierRank = (t: GovernmentOfficeTier) => TIER_ORDER.indexOf(t);

  const visibleProjects = projects.filter((p) => {
    if (!currentTier) return false;
    if (tierRank(p.tierRequired) > tierRank(currentTier)) return false;
    if (
      currentTier === 'minister' &&
      p.tierRequired === 'minister' &&
      p.ministryId &&
      gov.ministryId &&
      p.ministryId !== gov.ministryId
    ) {
      return false;
    }
    return true;
  });

  if (!currentTier || !tierDef) {
    return (
      <div className="bg-white border-2 border-amber-300 rounded-3xl p-5 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="text-xs font-extrabold uppercase tracking-wider text-amber-700 flex items-center gap-1.5">
              <Landmark className="w-4 h-4" /> Republic Public Office Ladder
            </div>
            <h2 className="text-lg font-display font-extrabold text-[#1C1611] mt-0.5">
              Run for Accra Mayor, Parliament, Cabinet & Presidency
            </h2>
            <p className="text-xs text-[#5C4F42] mt-0.5">
              Requires Ghana Card, Clean Police Record, and 100% Rally Support (or enter via Careers → Public Governance).
            </p>
          </div>
          <span className="font-mono tabular-nums text-sm font-extrabold text-amber-700 bg-amber-50 border border-amber-300 px-3 py-1.5 rounded-xl shrink-0">
            Support {gov.electionCampaignProgress || 0}%
          </span>
        </div>

        {/* Visual 5-Step Republic Career Progression */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
          {TIER_ORDER.map((tierId, idx) => {
            const def = GOVERNMENT_OFFICE_TIERS[tierId];
            return (
              <div
                key={tierId}
                className={`rounded-xl p-2.5 border text-left ${
                  idx === 0
                    ? 'bg-amber-50 border-amber-400'
                    : 'bg-[#FBF6EC] border-amber-200/80 opacity-85'
                }`}
              >
                <div className="text-[10px] font-mono font-bold text-amber-800">Step {idx + 1}</div>
                <div className="text-xs font-extrabold text-[#1C1611] truncate">{def.shortTitle}</div>
                <div className="text-[10px] text-[#5C4F42] mt-0.5 font-mono">
                  Rep {def.minReputation}+
                </div>
              </div>
            );
          })}
        </div>

        <div className="h-3 bg-[#FBF6EC] rounded-full overflow-hidden border border-amber-200">
          <div
            className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all"
            style={{ width: `${gov.electionCampaignProgress || 0}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={
              !gov.ghanaCardIssued ||
              !state.police.cleanRecord ||
              Boolean(state.activeActivity)
            }
            onClick={() => onFeedback(onElectionAction('campaign'))}
            className="game-press min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-extrabold text-xs inline-flex items-center gap-1.5 shadow-sm"
          >
            <Megaphone className="w-4 h-4" /> Hold Mayor Campaign Rally (GH₵ 250 · 12s)
          </button>

          {(gov.electionCampaignProgress || 0) >= 100 && (
            <button
              type="button"
              onClick={() => onFeedback(onElectionAction('claim_office'))}
              className="game-press min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-sm"
            >
              Take Seat as Mayor / MCE!
            </button>
          )}
        </div>

        {/* Snapshot of Active Accra Political Leaders */}
        {npcs.length > 0 && (
          <div className="pt-2 border-t border-amber-200/80 space-y-2">
            <div className="text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-amber-700" /> Current National Figures Watch
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {npcs.slice(0, 4).map((npc) => (
                <div
                  key={npc.id}
                  className="bg-[#FBF6EC] border border-amber-200/80 rounded-xl px-3 py-2 text-xs"
                >
                  <div className="font-extrabold text-[#1C1611]">{npc.name}</div>
                  <div className="text-[11px] text-amber-800 font-semibold">
                    {npc.officeTitle} · {npc.party}
                  </div>
                  <div className="text-[11px] text-[#5C4F42] mt-0.5 line-clamp-1">
                    {npc.lastActionSummary}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const approval = Math.round(gov.publicApproval ?? 60);
  const capital = Math.round(gov.politicalCapital ?? 55);
  const perf = Math.round(gov.governancePerformance ?? 60);
  const budget = Math.round(gov.governmentBudgetGhs ?? 0);
  const strikes = gov.riskStrikes ?? 0;

  return (
    <div className="space-y-4">
      {/* ACTIVE GOVERNMENT OFFICE COMMAND BANNER */}
      <div className="bg-gradient-to-br from-[#231B15] via-[#342519] to-[#4A3219] border-2 border-amber-400/70 rounded-3xl p-5 text-white shadow-lg space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400 text-zinc-950 text-[10px] font-extrabold uppercase tracking-wide inline-flex items-center gap-1">
                <Crown className="w-3 h-3" /> In Public Office · Term {gov.termCount || 1}
              </span>
              {strikes > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-extrabold inline-flex items-center gap-1">
                  <ShieldAlert className="w-3 h-3" /> Audit Strikes: {strikes}/3
                </span>
              )}
            </div>
            <h2 className="text-xl font-display font-extrabold text-amber-100 mt-1.5">
              {gov.electedOffice || tierDef.title}
            </h2>
            <div className="text-xs text-amber-200/90 flex items-center gap-1.5 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{tierDef.headquarters}</span>
              <span>·</span>
              <span className="font-mono text-emerald-300 font-bold">
                +{formatGhs(tierDef.salaryPerCycleGhs)}/cycle
              </span>
            </div>
          </div>

          {currentTier === 'minister' && onGovMinistrySelect && (
            <div className="bg-black/30 border border-amber-300/30 rounded-2xl p-2.5 shrink-0">
              <label className="block text-[10px] font-bold uppercase tracking-wide text-amber-200 mb-1">
                Active Ministry Portfolio
              </label>
              <select
                value={gov.ministryId || 'finance'}
                onChange={(e) => onFeedback(onGovMinistrySelect(e.target.value as MinistryId))}
                className="rounded-xl bg-[#1A1410] border border-amber-400/50 text-amber-100 text-xs font-bold px-2.5 py-1.5"
              >
                {(Object.keys(MINISTRIES) as MinistryId[]).map((mId) => (
                  <option key={mId} value={mId}>
                    {MINISTRIES[mId].name}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {/* Ministry Focus Pill */}
        {ministryDef && (
          <div className="bg-black/25 border border-amber-300/25 rounded-xl px-3 py-2 text-xs text-amber-100">
            <strong className="text-amber-300">{ministryDef.name}:</strong> {ministryDef.focus}
          </div>
        )}

        {/* 4 Core Governance KPIs */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className="bg-black/30 border border-amber-400/25 rounded-2xl px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase text-amber-200/80">Public Approval</div>
            <div className={`text-base font-mono font-extrabold tabular-nums mt-0.5 ${approval < 30 ? 'text-rose-400' : 'text-emerald-300'}`}>
              {approval}%
            </div>
          </div>
          <div className="bg-black/30 border border-amber-400/25 rounded-2xl px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase text-amber-200/80">Political Capital</div>
            <div className="text-base font-mono font-extrabold tabular-nums text-amber-300 mt-0.5">
              {capital}
            </div>
          </div>
          <div className="bg-black/30 border border-amber-400/25 rounded-2xl px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase text-amber-200/80">Performance</div>
            <div className="text-base font-mono font-extrabold tabular-nums text-sky-300 mt-0.5">
              {perf}%
            </div>
          </div>
          <div className="bg-black/30 border border-amber-400/25 rounded-2xl px-3 py-2.5">
            <div className="text-[10px] font-bold uppercase text-amber-200/80">Public Treasury</div>
            <div className="text-sm sm:text-base font-mono font-extrabold tabular-nums text-white mt-0.5">
              GH₵ {budget.toLocaleString()}
            </div>
          </div>
        </div>
      </div>

      {/* INTERNAL OFFICE SUB-NAVIGATION */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { id: 'briefing' as const, label: decision ? 'Briefings (!)' : 'Agenda & Duties', icon: Gavel },
          { id: 'projects' as const, label: `Projects (${visibleProjects.filter((p) => p.status === 'active').length})`, icon: Hammer },
          { id: 'cabinet' as const, label: 'Cabinet & Politicians', icon: Users },
          { id: 'ladder' as const, label: nextTier ? `Run: ${nextTierDef?.shortTitle}` : 'Highest Office', icon: TrendingUp },
        ].map((t) => {
          const Icon = t.icon;
          const active = officeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setOfficeTab(t.id)}
              className={`game-press min-h-[42px] px-3 rounded-2xl border font-extrabold text-xs flex items-center justify-center gap-1.5 ${
                active
                  ? 'bg-amber-500 border-amber-400 text-zinc-950 shadow-sm'
                  : 'bg-white border-amber-200 text-[#1C1611] hover:border-amber-400'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB 1: BRIEFINGS, INTERACTIVE DECISIONS & DAILY SCHEDULE */}
      {officeTab === 'briefing' && (
        <div className="space-y-4">
          {decision ? (
            <div className="bg-white border-2 border-amber-400 rounded-3xl p-5 space-y-3 shadow-md">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="px-2.5 py-0.5 rounded-full bg-orange-100 border border-orange-300 text-orange-900 text-[10px] font-extrabold uppercase">
                  {decision.category} Decision
                </span>
                <span className="text-[11px] font-mono text-[#5C4F42]">{decision.createdGameTimeLabel}</span>
              </div>
              <div>
                <h3 className="text-base font-display font-extrabold text-[#1C1611]">{decision.title}</h3>
                <div className="text-xs font-semibold text-amber-800 mt-0.5">
                  Raised by {decision.sourceName} ({decision.sourceRole})
                </div>
                <p className="text-xs text-[#5C4F42] mt-2 leading-relaxed">{decision.prompt}</p>
              </div>
              <div className="space-y-2 pt-1">
                {decision.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onGovDecisionChoice && onFeedback(onGovDecisionChoice(opt.id))}
                    className="game-press w-full text-left rounded-2xl bg-[#FBF6EC] hover:bg-amber-50 border border-amber-300 hover:border-amber-500 p-3.5 transition-colors"
                  >
                    <div className="text-xs font-extrabold text-[#1C1611]">{opt.label}</div>
                    <div className="text-[11px] font-mono font-semibold text-amber-800 mt-0.5">
                      {opt.summary}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="bg-white border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
              <Sparkles className="w-5 h-5 text-emerald-600 shrink-0" />
              <div className="text-xs text-[#5C4F42]">
                All urgent policy files on your desk are cleared right now! Attend a scheduled meeting below or let Accra time advance for new developments.
              </div>
            </div>
          )}

          {/* Daily Government Schedule */}
          <div className="bg-white border border-amber-200/80 rounded-3xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-amber-700" /> Official Schedule & Responsibilities
              </h3>
              <span className="text-[11px] font-semibold text-[#5C4F42]">
                {schedule.filter((s) => s.status === 'completed').length}/{schedule.length} Done
              </span>
            </div>
            <div className="space-y-2">
              {schedule.map((item) => {
                const done = item.status === 'completed';
                return (
                  <div
                    key={item.id}
                    className={`rounded-2xl border p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                      done
                        ? 'bg-emerald-50/70 border-emerald-200'
                        : 'bg-[#FBF6EC] border-amber-200/80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-md bg-amber-100 text-amber-900">
                          {item.timeSlotLabel}
                        </span>
                        <span className="text-xs font-extrabold text-[#1C1611]">{item.title}</span>
                      </div>
                      <p className="text-[11px] text-[#5C4F42] mt-1">{item.description}</p>
                    </div>
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onGovScheduleAttend && onFeedback(onGovScheduleAttend(item.id))}
                      className="game-press min-h-[38px] px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-emerald-100 disabled:text-emerald-800 text-zinc-950 font-extrabold text-xs shrink-0 inline-flex items-center gap-1"
                    >
                      {done ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Attended
                        </>
                      ) : (
                        'Chair Session (-8% Energy)'
                      )}
                    </button>
                  </div>
                );
              })}
            </div>

            <div className="pt-2 border-t border-amber-200/70">
              <div className="text-[11px] font-extrabold uppercase tracking-wide text-[#5C4F42] mb-1.5">
                Core Mandate of {tierDef.shortTitle}
              </div>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                {tierDef.responsibilities.map((r) => (
                  <li key={r} className="text-[11px] text-[#1C1611] flex items-start gap-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: PUBLIC PROJECTS & BUDGET ALLOCATION */}
      {officeTab === 'projects' && (
        <div className="bg-white border border-amber-200/80 rounded-3xl p-4 space-y-3 shadow-sm">
          <div>
            <h3 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-1.5">
              <Hammer className="w-4 h-4 text-orange-600" /> City, Ministry & National Projects
            </h3>
            <p className="text-[11px] text-[#5C4F42]">
              Allocate public treasury funds ({formatGhs(budget)} available) to deliver tangible improvements across Accra & Ghana.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {visibleProjects.map((proj) => {
              const active = proj.status === 'active';
              const done = proj.status === 'completed';
              return (
                <div
                  key={proj.id}
                  className={`rounded-2xl border p-4 flex flex-col justify-between gap-3 ${
                    done
                      ? 'bg-emerald-50 border-emerald-300'
                      : active
                        ? 'bg-sky-50 border-sky-300'
                        : 'bg-[#FBF6EC] border-amber-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 text-[10px] font-bold">
                        {proj.sector}
                      </span>
                      <span className="text-[11px] font-mono font-extrabold text-[#1C1611]">
                        {formatGhs(proj.budgetCostGhs)}
                      </span>
                    </div>
                    <h4 className="text-sm font-extrabold text-[#1C1611] mt-1.5">{proj.title}</h4>
                    <p className="text-xs text-[#5C4F42] mt-1">{proj.description}</p>
                    <div className="text-[11px] font-semibold text-emerald-700 mt-2">
                      +{proj.approvalImpact}% Public Approval · +{proj.performanceImpact}% Performance
                    </div>
                  </div>

                  {active ? (
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-bold text-sky-900">
                        <span>Under Construction</span>
                        <span className="font-mono">{Math.round(proj.progressPercent || 0)}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-sky-200 overflow-hidden">
                        <div
                          className="h-full bg-sky-600 rounded-full transition-all"
                          style={{ width: `${proj.progressPercent || 0}%` }}
                        />
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={done}
                      onClick={() => onGovProjectStart && onFeedback(onGovProjectStart(proj.id))}
                      className="game-press min-h-[40px] w-full rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-emerald-600 disabled:text-white text-zinc-950 font-extrabold text-xs"
                    >
                      {done ? 'Project Commissioned ✓' : 'Authorize & Fund Project'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 3: AUTONOMOUS POLITICAL NPCS & CABINET DYNAMICS */}
      {officeTab === 'cabinet' && (
        <div className="bg-white border border-amber-200/80 rounded-3xl p-4 space-y-3 shadow-sm">
          <div>
            <h3 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-1.5">
              <Users className="w-4 h-4 text-purple-600" /> Cabinet, Parliament & Political Figures
            </h3>
            <p className="text-[11px] text-[#5C4F42]">
              Politicians pursue their own ambitions independently — negotiate coalitions, counter media critics, or appoint Cabinet allies.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {npcs.map((npc) => {
              const badgeColor =
                npc.allianceState === 'Ally'
                  ? 'bg-emerald-100 text-emerald-900 border-emerald-300'
                  : npc.allianceState === 'Rival'
                    ? 'bg-rose-100 text-rose-900 border-rose-300'
                    : npc.allianceState === 'Resigned'
                      ? 'bg-stone-200 text-stone-700 border-stone-300'
                      : 'bg-sky-100 text-sky-900 border-sky-300';
              return (
                <div
                  key={npc.id}
                  className="bg-[#FBF6EC] border border-amber-200/90 rounded-2xl p-3.5 space-y-2.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-[#1C1611] truncate">{npc.name}</div>
                      <div className="text-[11px] font-semibold text-amber-800 truncate">
                        {npc.officeTitle}
                      </div>
                      <div className="text-[10px] text-[#5C4F42]">
                        {npc.party} · <span className="font-bold">{npc.personality}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full border text-[10px] font-extrabold shrink-0 ${badgeColor}`}>
                      {npc.allianceState}
                    </span>
                  </div>

                  <p className="text-[11px] text-[#1C1611] bg-white/80 border border-amber-200/70 rounded-xl px-2.5 py-1.5">
                    “{npc.lastActionSummary}”
                  </p>

                  <div className="grid grid-cols-3 gap-1.5 text-[10px] font-mono">
                    <div className="bg-white/80 rounded-lg px-2 py-1 border border-amber-200/60">
                      Loyalty <strong>{npc.loyalty}%</strong>
                    </div>
                    <div className="bg-white/80 rounded-lg px-2 py-1 border border-amber-200/60">
                      Ambition <strong>{npc.ambition}%</strong>
                    </div>
                    <div className="bg-white/80 rounded-lg px-2 py-1 border border-amber-200/60">
                      Clout <strong>{npc.influence}%</strong>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    <button
                      type="button"
                      onClick={() => onGovNpcAction && onFeedback(onGovNpcAction(npc.id, 'negotiate'))}
                      className="game-press px-2.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-extrabold text-[11px]"
                    >
                      Negotiate (-6 Capital)
                    </button>
                    {npc.allianceState === 'Rival' && (
                      <button
                        type="button"
                        onClick={() => onGovNpcAction && onFeedback(onGovNpcAction(npc.id, 'counter_rival'))}
                        className="game-press px-2.5 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-[11px] inline-flex items-center gap-1"
                      >
                        <Flame className="w-3 h-3" /> Counter Critic
                      </button>
                    )}
                    {(currentTier === 'president' || currentTier === 'vice_president') &&
                      (npc.allianceState === 'Resigned' || npc.tier !== 'minister') && (
                        <button
                          type="button"
                          onClick={() =>
                            onGovNpcAction && onFeedback(onGovNpcAction(npc.id, 'appoint_minister'))
                          }
                          className="game-press px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[11px] inline-flex items-center gap-1"
                        >
                          <UserCheck className="w-3 h-3" /> Appoint Minister
                        </button>
                      )}
                    {currentTier === 'president' &&
                      npc.tier === 'minister' &&
                      npc.allianceState !== 'Resigned' && (
                        <button
                          type="button"
                          onClick={() => onGovNpcAction && onFeedback(onGovNpcAction(npc.id, 'dismiss'))}
                          className="game-press px-2.5 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-[11px] inline-flex items-center gap-1"
                        >
                          <UserMinus className="w-3 h-3" /> Dismiss
                        </button>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: CLIMB HIGHER IN GHANA GOVERNMENT */}
      {officeTab === 'ladder' && (
        <div className="bg-white border-2 border-amber-300 rounded-3xl p-5 space-y-4 shadow-sm">
          {nextTier && nextTierDef ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="text-xs font-extrabold text-amber-700 uppercase">Next Republic Office</div>
                  <h3 className="text-lg font-display font-extrabold text-[#1C1611]">
                    Campaign for {nextTierDef.title}
                  </h3>
                  <p className="text-xs text-[#5C4F42] mt-0.5">
                    Requires Reputation {nextTierDef.minReputation}+ (you have {state.profile.reputation}), Clean Police Record, and {formatGhs(nextTierDef.campaignFeeGhs)} per rally.
                  </p>
                </div>
                <span className="font-mono tabular-nums text-sm font-extrabold text-amber-700">
                  Support {gov.electionCampaignProgress || 0}%
                </span>
              </div>

              {nextTier === 'minister' && (
                <div className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-3 space-y-1.5">
                  <label className="text-xs font-extrabold text-[#1C1611] block">
                    Target Ministry Portfolio When Confirmed:
                  </label>
                  <select
                    value={selectedMinistry}
                    onChange={(e) => setSelectedMinistry(e.target.value as MinistryId)}
                    className="w-full sm:w-auto rounded-xl bg-white border border-amber-300 px-3 py-2 text-xs font-bold text-[#1C1611]"
                  >
                    {(Object.keys(MINISTRIES) as MinistryId[]).map((mId) => (
                      <option key={mId} value={mId}>
                        {MINISTRIES[mId].name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="h-3 bg-[#FBF6EC] rounded-full overflow-hidden border border-amber-200">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-500 rounded-full transition-all"
                  style={{ width: `${gov.electionCampaignProgress || 0}%` }}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  disabled={Boolean(state.activeActivity) || !state.police.cleanRecord}
                  onClick={() => onFeedback(onElectionAction('campaign'))}
                  className="game-press min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-extrabold text-xs inline-flex items-center gap-1.5 shadow-sm"
                >
                  <Megaphone className="w-4 h-4" /> Hold National Rally ({formatGhs(nextTierDef.campaignFeeGhs)} · 12s)
                </button>
                {(gov.electionCampaignProgress || 0) >= 100 && (
                  <button
                    type="button"
                    onClick={() =>
                      onFeedback(
                        onElectionAction('claim_office', {
                          ministryId: nextTier === 'minister' ? selectedMinistry : undefined,
                        })
                      )
                    }
                    className="game-press min-h-[44px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-sm"
                  >
                    Accept & Swear In as {nextTierDef.shortTitle}!
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-start gap-3">
              <Crown className="w-7 h-7 text-amber-500 shrink-0" />
              <div>
                <h3 className="text-base font-display font-extrabold text-[#1C1611]">
                  Commander-in-Chief · President of Ghana
                </h3>
                <p className="text-xs text-[#5C4F42] mt-1">
                  You lead from Jubilee House! Keep public approval healthy, manage Cabinet loyalties, and deliver flagship national projects.
                </p>
              </div>
            </div>
          )}

          {strikes > 0 && (
            <div className="bg-rose-50 border border-rose-300 rounded-2xl p-3 flex items-center gap-2 text-xs text-rose-900 font-semibold">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
              Warning: {strikes}/3 governance risk strikes. Keep approval above 22% and avoid corrupt contracts to prevent removal!
            </div>
          )}
        </div>
      )}
    </div>
  );
};
