import React, { useState } from 'react';
import { GameState, IndustryCategory } from '../../types/game';
import { getRarityTier } from '../../data/accraData';
import { CORPORATE_ACQUISITION_CATALOG, INDUSTRY_CATALOG } from '../../data/industriesData';
import { formatGhs, isIndustryOperational } from '../../engine/simulationEngine';
import { IndustryArt, RarityBadge } from '../GameArt';
import {
  Anchor,
  Building,
  CheckCircle2,
  Clock,
  Cog,
  Factory,
  Lock,
  Pickaxe,
  RefreshCw,
  Search,
  ShieldCheck,
  Sprout,
  TrendingUp,
  Zap,
} from 'lucide-react';

interface IndustriesViewProps {
  state: GameState;
  onAcquireIndustry: (templateId: string) => { ok: boolean; message: string };
  onBuyIndustryRequirement: (
    industryId: string,
    requirementId: string
  ) => { ok: boolean; message: string };
  onAcquireCorporateShares: (
    corporationId: string,
    targetPercent: 25 | 51 | 100
  ) => { ok: boolean; message: string };
}

type IndustryTab = IndustryCategory | 'acquisitions';

export const IndustriesView: React.FC<IndustriesViewProps> = ({
  state,
  onAcquireIndustry,
  onBuyIndustryRequirement,
  onAcquireCorporateShares,
}) => {
  const [activeTab, setActiveTab] = useState<IndustryTab>('farm');
  const [searchQuery, setSearchQuery] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const tabs: { id: IndustryTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'farm', label: 'Farms', icon: Sprout },
    { id: 'mining', label: 'Mining', icon: Pickaxe },
    { id: 'factory', label: 'Factories', icon: Cog },
    { id: 'port', label: 'Ports', icon: Anchor },
    { id: 'acquisitions', label: 'Companies', icon: Building },
  ];

  const ownedIndustries = state.industries || [];
  const corporateStakes = state.corporateStakes || [];

  const totalIndustrialValue =
    ownedIndustries.reduce((s, i) => s + i.totalEarnedGhs, 0) +
    corporateStakes.reduce((s, c) => s + c.totalDividendsGhs, 0);

  const activeOpsCount = ownedIndustries.filter((ind) => {
    const tpl = INDUSTRY_CATALOG.find((t) => t.id === ind.templateId);
    return tpl ? isIndustryOperational(ind, tpl) : false;
  }).length;

  const dumsorActive =
    state.finance.ecgPrepaidUnits <= 0 ||
    (state.activeWorldEvents || []).some((e) => e.type === 'power_outage');
  const genRunning = Boolean(
    dumsorActive && state.generatorOwned && (state.generatorFuelPercent || 0) > 0
  );

  const q = searchQuery.trim().toLowerCase();

  return (
    <div className="space-y-5">
      {/* Bright Orange Industrial Header */}
      <div className="bg-gradient-to-br from-orange-500 via-amber-500 to-orange-600 border-2 border-orange-300 rounded-3xl p-5 shadow-lg text-white space-y-4">
        <div>
          <div className="text-xs font-bold text-orange-100 flex items-center gap-1.5">
            <Factory className="w-4 h-4" /> Big Production & Company Ownership
          </div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold mt-0.5">
            Ghana Big Industries
          </h1>
          <p className="text-xs text-orange-50 mt-1">
            Own big farms, gold mines, factories, and ports, or buy shares in top Ghanaian companies. Get all needed tools and permits so your sites keep paying out!
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2.5 text-xs">
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-3">
            <div className="text-orange-100 text-[11px] font-semibold">Running Sites</div>
            <div className="font-mono tabular-nums font-extrabold text-sm sm:text-base text-white mt-0.5">
              {activeOpsCount} / {ownedIndustries.length} Active
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-3">
            <div className="text-orange-100 text-[11px] font-semibold">Companies</div>
            <div className="font-mono tabular-nums font-extrabold text-sm sm:text-base text-white mt-0.5">
              {corporateStakes.length} Owned
            </div>
          </div>
          <div className="bg-white/20 backdrop-blur-sm border border-white/30 rounded-2xl p-3">
            <div className="text-orange-100 text-[11px] font-semibold">Total Earned</div>
            <div className="font-mono tabular-nums font-extrabold text-sm sm:text-base text-white mt-0.5">
              {formatGhs(totalIndustrialValue)}
            </div>
          </div>
        </div>
      </div>

      {dumsorActive && (
        <div
          className={`rounded-2xl p-3.5 border-2 flex items-center gap-2 text-xs font-semibold ${
            genRunning
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <Zap className={`w-4 h-4 shrink-0 ${genRunning ? 'text-emerald-600' : 'text-rose-600'}`} />
          <span>
            {genRunning
              ? 'Standby Generator is backing up your factories and mines at 100% power!'
              : 'Dumsor / Low ECG Power: Your Farms, Mines & Factories are running at half speed (50%). Top up ECG or buy a Generator in MoMo.'}
          </span>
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

      {/* Search + Category Tabs */}
      <div className="bg-white border-2 border-orange-200 rounded-2xl p-3 space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8C7A68] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search farms, mines, factories, ports, or companies..."
            className="w-full min-h-[42px] pl-9 pr-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs text-[#1C1611]"
          />
        </div>

        <div className="grid grid-cols-5 gap-1.5 bg-[#FBF6EC] p-1 rounded-2xl border border-amber-200">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`game-press min-h-[44px] px-1 rounded-xl text-[11px] sm:text-xs font-extrabold flex flex-col sm:flex-row items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'bg-orange-500 text-white shadow'
                    : 'text-[#5C4F42] hover:bg-white'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'acquisitions' ? (
        <div className="space-y-4">
          <div className="text-xs text-[#5C4F42] font-medium">
            Buy 25%, 51%, or 100% of big Ghanaian companies. Profits drop straight into your Bank every cycle.
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {CORPORATE_ACQUISITION_CATALOG.filter(
              (c) =>
                !q ||
                c.name.toLowerCase().includes(q) ||
                c.sector.toLowerCase().includes(q) ||
                c.description.toLowerCase().includes(q)
            ).map((corp) => {
              const ownedStake = corporateStakes.find((s) => s.corporationId === corp.id);
              const currentPct = ownedStake?.ownershipPercent || 0;
              const cycleMin = corp.cycleDurationGameMinutes;
              const cycleProg = ownedStake?.cycleProgressGameMinutes || 0;
              const cyclePct = Math.min(100, Math.round((cycleProg / cycleMin) * 100));
              const secLeft = Math.max(0, Math.ceil((cycleMin - cycleProg) / Math.max(1, state.speedMultiplier)));
              const currentDividend = Math.round(corp.baseDividendCycleGhs * (currentPct / 100));
              const rarity = getRarityTier(corp.valuationGhs);

              return (
                <div
                  key={corp.id}
                  className={`bg-white ${rarity.cardBorderClass} rounded-3xl p-5 flex flex-col justify-between gap-4`}
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <IndustryArt category="corp" className="w-12 h-12" />
                        <div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <RarityBadge priceGhs={corp.valuationGhs} />
                            <span className="text-xs text-orange-700 font-bold">{corp.sector}</span>
                          </div>
                          <h2 className="text-base font-extrabold text-[#1C1611] mt-1">{corp.name}</h2>
                        </div>
                      </div>
                      <div className="text-right font-mono tabular-nums text-xs shrink-0">
                        <div className="text-[#5C4F42]">Company Price</div>
                        <div className="text-amber-700 font-extrabold">{formatGhs(corp.valuationGhs)}</div>
                      </div>
                    </div>

                    <p className="text-xs text-[#5C4F42]">{corp.description}</p>

                    <div className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3 text-xs flex items-center justify-between">
                      <span className="text-[#1C1611]">
                        Full Profit: <strong className="text-emerald-700 font-mono">{formatGhs(corp.baseDividendCycleGhs)}</strong>
                      </span>
                      <span className="text-[#5C4F42] font-mono tabular-nums font-bold">
                        Every {Math.round(cycleMin / 60)}m
                      </span>
                    </div>

                    {currentPct > 0 && (
                      <div className="bg-orange-50 border border-orange-300 rounded-xl p-3 space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-orange-900">
                            Your Share: {currentPct}% ({formatGhs(currentDividend)}/cycle)
                          </span>
                          <span className="font-mono tabular-nums text-[#1C1611] font-bold">{secLeft}s</span>
                        </div>
                        <div className="h-2 rounded-full bg-orange-100 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-orange-500 to-amber-400 rounded-full transition-all duration-300"
                            style={{ width: `${cyclePct}%` }}
                          />
                        </div>
                        <div className="text-[11px] font-mono tabular-nums text-emerald-700 font-bold">
                          Total Earned: {formatGhs(ownedStake?.totalDividendsGhs || 0)}
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    {([25, 51, 100] as const).map((tier) => {
                      const alreadyAtOrAbove = currentPct >= tier;
                      const deltaPct = Math.max(0, tier - currentPct);
                      const cost = Math.round(corp.valuationGhs * (deltaPct / 100));
                      return (
                        <button
                          key={tier}
                          type="button"
                          disabled={alreadyAtOrAbove}
                          onClick={() => {
                            const r = onAcquireCorporateShares(corp.id, tier);
                            setFeedback({ ok: r.ok, text: r.message });
                          }}
                          className="game-press min-h-[46px] px-2 rounded-xl bg-orange-500 hover:bg-orange-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-[11px] flex flex-col items-center justify-center"
                        >
                          <span>{alreadyAtOrAbove ? `${tier}% Owned` : `Buy ${tier}%`}</span>
                          {!alreadyAtOrAbove && (
                            <span className="font-mono tabular-nums text-[10px] opacity-90">
                              {formatGhs(cost)}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-5">
          {(() => {
            const categoryTemplates = INDUSTRY_CATALOG.filter(
              (t) =>
                t.category === activeTab &&
                (!q ||
                  t.name.toLowerCase().includes(q) ||
                  t.locationLabel.toLowerCase().includes(q) ||
                  t.description.toLowerCase().includes(q))
            );
            const ownedInTab = ownedIndustries.filter((ind) =>
              categoryTemplates.some((t) => t.id === ind.templateId)
            );
            const unownedTemplates = categoryTemplates.filter(
              (tpl) => !ownedIndustries.some((ind) => ind.templateId === tpl.id)
            );

            return (
              <>
                {ownedInTab.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-orange-700">
                      Your Sites ({ownedInTab.length})
                    </h2>
                    <div className="space-y-4">
                      {ownedInTab.map((ind) => {
                        const tpl = INDUSTRY_CATALOG.find((t) => t.id === ind.templateId)!;
                        const operational = isIndustryOperational(ind, tpl);
                        const netCycle = tpl.cyclePayoutGhs - tpl.cycleUpkeepGhs;
                        const cyclePct = operational
                          ? Math.min(100, Math.round((ind.cycleProgressGameMinutes / tpl.cycleDurationGameMinutes) * 100))
                          : 0;
                        const secLeft = Math.max(
                          0,
                          Math.ceil((tpl.cycleDurationGameMinutes - ind.cycleProgressGameMinutes) / Math.max(1, state.speedMultiplier))
                        );

                        return (
                          <div
                            key={ind.id}
                            className={`bg-white border-2 rounded-3xl p-4 sm:p-5 space-y-4 shadow-md ${
                              operational ? 'border-emerald-400' : 'border-rose-400'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                              <div className="flex items-start gap-3">
                                <IndustryArt category={tpl.category} className="w-12 h-12" />
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <span
                                      className={`px-2.5 py-0.5 rounded-lg text-[11px] font-bold flex items-center gap-1 ${
                                        operational
                                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                                          : 'bg-rose-100 text-rose-800 border border-rose-300'
                                      }`}
                                    >
                                      {operational ? (
                                        <>
                                          <TrendingUp className="w-3.5 h-3.5" /> Running
                                        </>
                                      ) : (
                                        <>
                                          <Lock className="w-3.5 h-3.5" /> Paused — Needs Items Below
                                        </>
                                      )}
                                    </span>
                                    <span className="text-xs text-[#5C4F42] font-semibold">{tpl.locationLabel}</span>
                                  </div>
                                  <h3 className="text-lg font-extrabold text-[#1C1611] mt-1">{ind.name}</h3>
                                </div>
                              </div>

                              <div className="text-left sm:text-right font-mono tabular-nums text-xs">
                                <div className="text-emerald-700 font-extrabold text-sm">
                                  +{formatGhs(netCycle)} / payout
                                </div>
                                <div className="text-[#5C4F42]">
                                  {ind.cyclesCompleted} payouts · Total {formatGhs(ind.totalEarnedGhs)}
                                </div>
                              </div>
                            </div>

                            <div className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-3 space-y-1.5">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-[#1C1611] font-bold flex items-center gap-1.5">
                                  <Clock className="w-3.5 h-3.5 text-orange-600" />
                                  {operational
                                    ? `Work Cycle (${Math.round(tpl.cycleDurationGameMinutes / 60)}m)`
                                    : 'Buy all items below to start earning'}
                                </span>
                                <span className="font-mono tabular-nums font-extrabold text-orange-700">
                                  {operational ? `${secLeft}s (${cyclePct}%)` : '0%'}
                                </span>
                              </div>
                              <div className="h-2.5 rounded-full bg-amber-100 overflow-hidden">
                                <div
                                  className={`h-full rounded-full transition-all duration-300 ${
                                    operational
                                      ? 'bg-gradient-to-r from-orange-500 to-emerald-500'
                                      : 'bg-stone-300'
                                  }`}
                                  style={{ width: `${cyclePct}%` }}
                                />
                              </div>
                            </div>

                            <div className="space-y-2">
                              <div className="text-xs font-extrabold text-[#1C1611] flex items-center gap-1.5">
                                <ShieldCheck className="w-4 h-4 text-orange-600" /> Tools, Supplies & Permits Needed
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                                {tpl.requirements.map((req) => {
                                  const isConsumable = req.kind === 'consumable';
                                  const cyclesLeft = isConsumable
                                    ? ind.consumableCyclesLeft[req.id] || 0
                                    : 0;
                                  const ready = isConsumable
                                    ? cyclesLeft > 0
                                    : ind.purchasedRequirementIds.includes(req.id);

                                  return (
                                    <div
                                      key={req.id}
                                      className={`rounded-2xl p-3 border-2 flex items-center justify-between gap-2 ${
                                        ready
                                          ? 'bg-emerald-50 border-emerald-300'
                                          : 'bg-rose-50 border-rose-300'
                                      }`}
                                    >
                                      <div className="min-w-0">
                                        <div className="flex items-center gap-1.5 text-xs font-extrabold text-[#1C1611]">
                                          {ready ? (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                                          ) : (
                                            <Lock className="w-4 h-4 text-rose-600 shrink-0" />
                                          )}
                                          <span className="truncate">{req.label}</span>
                                        </div>
                                        <div className="text-[11px] text-[#5C4F42] mt-0.5">
                                          {isConsumable
                                            ? ready
                                              ? `${cyclesLeft} cycle(s) stocked`
                                              : `Empty — refill for ${req.supplyCycles || 3} cycles`
                                            : ready
                                              ? 'Ready'
                                              : req.description}
                                        </div>
                                      </div>

                                      {(!ready || (isConsumable && cyclesLeft <= 1)) && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            const r = onBuyIndustryRequirement(ind.id, req.id);
                                            setFeedback({ ok: r.ok, text: r.message });
                                          }}
                                          className="game-press min-h-[38px] px-3 rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-[11px] font-mono tabular-nums shrink-0 flex items-center gap-1"
                                        >
                                          {isConsumable && ready && <RefreshCw className="w-3 h-3" />}
                                          {isConsumable ? 'Refill' : 'Buy'} {formatGhs(req.costGhs)}
                                        </button>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {unownedTemplates.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#5C4F42]">
                      Available {tabs.find((t) => t.id === activeTab)?.label} Licenses
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {unownedTemplates.map((tpl) => {
                        const netCycle = tpl.cyclePayoutGhs - tpl.cycleUpkeepGhs;
                        const setupTotal =
                          tpl.licenseCostGhs +
                          tpl.requirements.reduce((sum, r) => sum + r.costGhs, 0);
                        const rarity = getRarityTier(tpl.licenseCostGhs);
                        return (
                          <div
                            key={tpl.id}
                            className={`bg-white ${rarity.cardBorderClass} rounded-3xl p-5 flex flex-col justify-between gap-4`}
                          >
                            <div className="space-y-2.5">
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-3">
                                  <IndustryArt category={tpl.category} className="w-12 h-12" />
                                  <div>
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <RarityBadge priceGhs={tpl.licenseCostGhs} />
                                      <span className="text-xs text-orange-700 font-bold">
                                        {tpl.locationLabel}
                                      </span>
                                    </div>
                                    <h3 className="text-base font-extrabold text-[#1C1611] mt-1">{tpl.name}</h3>
                                  </div>
                                </div>
                                <div className="text-right font-mono tabular-nums text-xs shrink-0">
                                  <div className="text-emerald-700 font-extrabold">
                                    +{formatGhs(netCycle)}/payout
                                  </div>
                                  <div className="text-[#5C4F42]">
                                    Every {Math.round(tpl.cycleDurationGameMinutes / 60)}m
                                  </div>
                                </div>
                              </div>

                              <p className="text-xs text-[#5C4F42]">{tpl.description}</p>

                              <div className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-3 space-y-1.5">
                                <div className="text-[11px] font-extrabold text-[#1C1611]">
                                  Things Needed to Start:
                                </div>
                                <ul className="text-[11px] text-[#5C4F42] space-y-1">
                                  {tpl.requirements.map((r) => (
                                    <li key={r.id} className="flex items-center justify-between gap-2">
                                      <span className="truncate">• {r.label}</span>
                                      <span className="font-mono tabular-nums text-[#1C1611] font-bold shrink-0">
                                        {formatGhs(r.costGhs)}
                                      </span>
                                    </li>
                                  ))}
                                </ul>
                                <div className="pt-1.5 border-t border-amber-200 flex justify-between text-[11px] font-mono tabular-nums text-amber-800">
                                  <span>Full Cost (Site + Tools):</span>
                                  <strong>{formatGhs(setupTotal)}</strong>
                                </div>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                const r = onAcquireIndustry(tpl.id);
                                setFeedback({ ok: r.ok, text: r.message });
                              }}
                              className="game-press w-full min-h-[44px] rounded-xl bg-orange-500 hover:bg-orange-400 text-white font-extrabold text-xs font-mono tabular-nums shadow-[0_3px_0_0_rgba(154,52,18,0.45)]"
                            >
                              Buy License · {formatGhs(tpl.licenseCostGhs)}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
};
