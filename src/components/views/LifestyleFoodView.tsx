import React, { useState } from 'react';
import { GameState } from '../../types/game';
import {
  BODYGUARD_CATALOG,
  FOOD_CATALOG,
  getNeighborhood,
  GYM_CATALOG,
  HANGOUT_CATALOG,
  HOSPITAL_CATALOG,
  PHARMACY_CATALOG,
  PREMIER_LEAGUE_MATCHES,
} from '../../data/accraData';
import { formatGhs } from '../../engine/simulationEngine';
import { BodyguardArt, FoodArt } from '../GameArt';
import {
  Clock,
  Dumbbell,
  HeartPulse,
  PartyPopper,
  Pill,
  ShieldCheck,
  Smartphone,
  Trophy,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';

interface LifestyleFoodViewProps {
  state: GameState;
  onBuyFood: (foodId: string, method: 'cash' | 'momo') => { ok: boolean; message: string };
  onDoGym: (gymId: string, method: 'cash' | 'momo') => { ok: boolean; message: string };
  onBuyPharmacy: (itemId: string, method: 'cash' | 'momo') => { ok: boolean; message: string };
  onVisitHospital: (serviceId: string, method: 'cash' | 'momo') => { ok: boolean; message: string };
  onHireBodyguard: (tierId: string) => { ok: boolean; message: string };
  onDismissBodyguard: () => { ok: boolean; message: string };
  onWeekendHangout: (hangoutId: string) => { ok: boolean; message: string };
  onPlaceFootballBet: (matchId: string, pick: string, odds: number, stakeGhs: number) => { ok: boolean; message: string };
}

export const LifestyleFoodView: React.FC<LifestyleFoodViewProps> = ({
  state,
  onBuyFood,
  onDoGym,
  onBuyPharmacy,
  onVisitHospital,
  onHireBodyguard,
  onDismissBodyguard,
  onWeekendHangout,
  onPlaceFootballBet,
}) => {
  const [tab, setTab] = useState<'food' | 'fun' | 'guards' | 'gym' | 'pharmacy' | 'hospital'>('food');
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'momo'>('momo');
  const [betStake, setBetStake] = useState<number>(50);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const hood = getNeighborhood(state.currentNeighborhoodId);
  const priceMult = hood.foodMultiplier;
  const isBusy = Boolean(state.activeActivity || state.activeTravel);
  const pendingBets = state.footballBets || [];

  return (
    <div className="space-y-5">
      {/* Bright Accra Chop, Fun & Safety Header */}
      <div className="bg-gradient-to-br from-orange-500 via-amber-500 to-rose-500 border-2 border-orange-300 rounded-3xl p-5 shadow-lg text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-xs text-amber-100 font-bold">
            {hood.name} · Local Prices {priceMult.toFixed(2)}x
          </p>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold mt-0.5">
            Chop, Fun, Football & Safety
          </h1>
          <p className="text-xs text-orange-50 mt-1">
            Eat good Ghanaian food, chill at Labadi or Osu, bet on Ghana football, hire bodyguards, or visit the clinic.
          </p>
        </div>
        <div className="flex gap-1 p-1 bg-white/20 border border-white/30 rounded-xl self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setPaymentMethod('momo')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 ${
              paymentMethod === 'momo' ? 'bg-white text-[#1C1611]' : 'text-white'
            }`}
          >
            <Smartphone className="w-3.5 h-3.5" /> MoMo
          </button>
          <button
            type="button"
            onClick={() => setPaymentMethod('cash')}
            className={`min-h-[38px] px-3 rounded-lg text-xs font-extrabold inline-flex items-center gap-1.5 ${
              paymentMethod === 'cash' ? 'bg-white text-[#1C1611]' : 'text-white'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" /> Cash
          </button>
        </div>
      </div>

      {/* Section Tabs */}
      <div className="flex gap-1.5 p-1.5 bg-white border-2 border-amber-200 rounded-2xl overflow-x-auto">
        {(
          [
            { id: 'food', label: 'Chop & Food', icon: UtensilsCrossed },
            { id: 'fun', label: 'Fun & Football', icon: PartyPopper },
            { id: 'guards', label: 'Bodyguards', icon: ShieldCheck },
            { id: 'gym', label: 'Gym', icon: Dumbbell },
            { id: 'pharmacy', label: 'Pharmacy', icon: Pill },
            { id: 'hospital', label: 'Hospital', icon: HeartPulse },
          ] as const
        ).map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                setTab(t.id);
                setFeedback(null);
              }}
              className={`game-press min-h-[44px] px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                tab === t.id ? 'bg-amber-400 text-[#1C1611] shadow-sm' : 'text-[#5C4F42] hover:bg-[#FBF6EC]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {isBusy && (
        <div className="bg-amber-50 border-2 border-amber-300 rounded-2xl px-4 py-2.5 text-xs font-semibold text-amber-900 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600 shrink-0" />
          <span>
            {state.activeTravel
              ? 'You are on the road right now. Eating, gym, and hospital open once you arrive.'
              : `${state.activeActivity?.label} is running right now.`}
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

      {tab === 'food' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {FOOD_CATALOG.map((item) => {
            const localPrice = Math.max(5, Math.round(item.basePriceGhs * priceMult));
            return (
              <div
                key={item.id}
                className="bg-white border-2 border-amber-200 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <FoodArt foodId={item.id} className="w-12 h-12" />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-[11px] text-amber-700 font-bold">{item.vendorType}</div>
                        <h3 className="text-sm font-extrabold text-[#1C1611] mt-0.5">{item.name}</h3>
                      </div>
                      <span className="font-mono tabular-nums text-sm font-extrabold text-emerald-700 shrink-0">
                        {formatGhs(localPrice)}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C4F42] mt-1">{item.description}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 pt-2 border-t border-amber-100">
                  <div className="text-[11px] text-[#5C4F42] font-semibold">
                    +{item.hungerGain} Food · +{item.energyGain} Energy · +{item.mentalDelta} Mood
                  </div>
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => {
                      const r = onBuyFood(item.id, paymentMethod);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:bg-stone-200 disabled:text-stone-400 text-[#1C1611] font-extrabold text-xs shrink-0"
                  >
                    {isBusy ? 'Busy...' : 'Order & Eat (5s)'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'fun' && (
        <div className="space-y-5">
          {/* Hangout Spots */}
          <div className="space-y-3">
            <h2 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
              <PartyPopper className="w-4 h-4 text-pink-600" /> Weekend Hangouts & Accra Nightlife
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
              {HANGOUT_CATALOG.map((spot) => {
                const readyAt = state.hangoutCooldowns?.[spot.id] || 0;
                const waitLeft = Math.max(0, Math.ceil(readyAt - state.gameTimeMinutes));
                return (
                  <div
                    key={spot.id}
                    className="bg-white border-2 border-pink-200 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-bold text-pink-700">{spot.locationLabel}</span>
                        <span className="font-mono tabular-nums text-xs font-extrabold text-amber-700">
                          {formatGhs(spot.costGhs)}
                        </span>
                      </div>
                      <h3 className="text-sm font-extrabold text-[#1C1611] mt-1">{spot.title}</h3>
                      <p className="text-xs text-[#5C4F42] mt-1">{spot.description}</p>
                      <div className="text-[11px] font-bold text-emerald-700 mt-2">
                        +{spot.mentalGain} Mood · +{spot.reputationGain} Respect · +{spot.followersGain} Followers
                      </div>
                    </div>
                    <button
                      type="button"
                      disabled={waitLeft > 0}
                      onClick={() => {
                        const r = onWeekendHangout(spot.id);
                        setFeedback({ ok: r.ok, text: r.message });
                      }}
                      className="game-press w-full min-h-[44px] rounded-xl bg-pink-500 hover:bg-pink-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs"
                    >
                      {waitLeft > 0 ? `Wait ${waitLeft}s` : 'Go Hangout'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Ghana Premier League Football Betting */}
          <div className="bg-white border-2 border-emerald-300 rounded-3xl p-4 sm:p-5 space-y-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#1C1611] flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-500" /> Ghana Premier League Football
                </h2>
                <p className="text-xs text-[#5C4F42]">
                  Pick a match winner and stake MoMo or Cash. Results settle live in 45 seconds!
                </p>
              </div>
              <div className="flex items-center gap-1.5 bg-[#FBF6EC] p-1 rounded-xl border border-amber-200">
                <span className="text-[11px] font-bold text-[#5C4F42] px-2">Stake:</span>
                {[20, 50, 150, 500].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setBetStake(amt)}
                    className={`min-h-[34px] px-2.5 rounded-lg text-xs font-mono font-extrabold ${
                      betStake === amt ? 'bg-emerald-500 text-white' : 'text-[#1C1611] hover:bg-amber-100'
                    }`}
                  >
                    ₵{amt}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {PREMIER_LEAGUE_MATCHES.map((m) => (
                <div key={m.id} className="bg-[#FBF6EC] border border-amber-200 rounded-2xl p-3.5 space-y-2.5">
                  <div className="text-xs font-extrabold text-[#1C1611]">{m.matchLabel}</div>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(
                      [
                        { label: m.homePick, odds: m.homeOdds },
                        { label: m.drawPick, odds: m.drawOdds },
                        { label: m.awayPick, odds: m.awayOdds },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => {
                          const r = onPlaceFootballBet(m.id, opt.label, opt.odds, betStake);
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className="game-press min-h-[48px] px-1.5 rounded-xl bg-white border border-emerald-300 hover:bg-emerald-50 text-center"
                      >
                        <div className="text-[10px] font-bold text-[#1C1611] truncate">{opt.label}</div>
                        <div className="text-xs font-mono font-extrabold text-emerald-700">{opt.odds}x</div>
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {pendingBets.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-amber-100">
                <div className="text-xs font-extrabold text-[#1C1611]">Active Match Tickets ({pendingBets.length})</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {pendingBets.map((b) => {
                    const secLeft = Math.max(
                      0,
                      Math.ceil((b.resolvesAtGameMinutes - state.gameTimeMinutes) / Math.max(0.5, state.speedMultiplier))
                    );
                    return (
                      <div
                        key={b.id}
                        className="bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 text-xs flex items-center justify-between gap-2"
                      >
                        <div>
                          <div className="font-bold text-[#1C1611]">{b.matchLabel}</div>
                          <div className="text-[11px] text-[#5C4F42]">
                            {b.pick} · Stake {formatGhs(b.stakeGhs)} → Win {formatGhs(b.potentialWinGhs)}
                          </div>
                        </div>
                        <span className="font-mono tabular-nums font-extrabold text-emerald-700 shrink-0">
                          {secLeft}s
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'guards' && (
        <div className="space-y-4">
          <div className="bg-white border-2 border-sky-300 rounded-3xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
            <div className="flex items-start gap-3">
              <BodyguardArt active={Boolean(state.bodyguard)} className="w-12 h-12" />
              <div>
                <div className="text-xs font-bold text-sky-700">Street Safety & Protection</div>
                <h2 className="text-base font-extrabold text-[#1C1611]">
                  {state.bodyguard ? `Protected by ${state.bodyguard.name}` : 'No Bodyguard Hired'}
                </h2>
                <p className="text-xs text-[#5C4F42] mt-0.5">
                  {state.bodyguard
                    ? `Blocks ${state.bodyguard.protectionPercent}% of street pickpockets when you carry GH₵ 500+ cash. Pay: ${formatGhs(state.bodyguard.feePerCycleGhs)} per cycle.`
                    : 'Carrying plenty cash in rough areas puts you at risk of pickpockets. Hire a guard below!'}
                </p>
              </div>
            </div>
            {state.bodyguard && (
              <button
                type="button"
                onClick={() => {
                  const r = onDismissBodyguard();
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[44px] px-4 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 font-bold text-xs shrink-0"
              >
                Release Guard
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {BODYGUARD_CATALOG.map((tier) => {
              const isCurrent = state.bodyguard?.tierId === tier.id;
              return (
                <div
                  key={tier.id}
                  className={`bg-white border-2 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm ${
                    isCurrent ? 'border-emerald-400 bg-emerald-50/40' : 'border-amber-200'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-sky-700">
                        {tier.protectionPercent}% Safe
                      </span>
                      <span className="font-mono tabular-nums text-xs font-extrabold text-amber-700">
                        {formatGhs(tier.feePerCycleGhs)}/cycle
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-[#1C1611] mt-1">{tier.name}</h3>
                    <p className="text-xs text-[#5C4F42] mt-1">{tier.description}</p>
                    <div className="text-[11px] font-bold text-emerald-700 mt-2">
                      +{tier.respectBonus} Respect when hired
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={isCurrent}
                    onClick={() => {
                      const r = onHireBodyguard(tier.id);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press w-full min-h-[44px] rounded-xl bg-sky-500 hover:bg-sky-400 disabled:bg-emerald-100 disabled:text-emerald-800 text-white font-extrabold text-xs"
                  >
                    {isCurrent ? 'On Duty Now' : `Hire Guard · ${formatGhs(tier.feePerCycleGhs)}`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'gym' && (
        <div className="space-y-3">
          <div className="text-xs text-[#5C4F42]">
            Nearby Gym: <strong className="text-[#1C1611]">{hood.gymName}</strong>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            {GYM_CATALOG.map((gym) => {
              const price = gym.basePriceGhs === 0 ? 0 : Math.round(gym.basePriceGhs * priceMult);
              return (
                <div
                  key={gym.id}
                  className="bg-white border-2 border-teal-200 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-extrabold text-[#1C1611]">{gym.name}</h3>
                      <span className="font-mono tabular-nums text-sm font-extrabold text-teal-700">
                        {price === 0 ? 'Free' : formatGhs(price)}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C4F42] mt-1">{gym.description}</p>
                  </div>
                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-teal-100">
                    <div className="text-[11px] text-[#5C4F42] font-semibold">
                      +{gym.fitnessGain} Fitness · +{gym.mentalGain} Mood · -{gym.energyCost} Energy
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        const r = onDoGym(gym.id, paymentMethod);
                        setFeedback({ ok: r.ok, text: r.message });
                      }}
                      className="game-press min-h-[44px] px-4 rounded-xl bg-teal-500 hover:bg-teal-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs shrink-0"
                    >
                      {isBusy ? 'Busy...' : 'Work Out (15s)'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {tab === 'pharmacy' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {PHARMACY_CATALOG.map((med) => {
            const price = Math.round(med.basePriceGhs * (0.85 + priceMult * 0.15));
            return (
              <div
                key={med.id}
                className="bg-white border-2 border-sky-200 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-[#1C1611]">{med.name}</h3>
                    <span className="font-mono tabular-nums text-sm font-extrabold text-sky-700">
                      {formatGhs(price)}
                    </span>
                  </div>
                  <p className="text-xs text-[#5C4F42] mt-1">{med.description}</p>
                </div>
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-sky-100">
                  <div className="text-[11px] text-[#5C4F42] font-semibold">
                    +{med.healthGain} Health · +{med.hygieneGain} Clean · +{med.energyGain} Energy
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const r = onBuyPharmacy(med.id, paymentMethod);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[44px] px-4 rounded-xl bg-sky-500 hover:bg-sky-400 text-white font-extrabold text-xs shrink-0"
                  >
                    Buy & Use
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'hospital' && (
        <div className="space-y-3">
          <div className="bg-white border-2 border-rose-200 rounded-2xl px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-[#5C4F42]">
              Nearest Clinic: <strong className="text-[#1C1611]">{hood.hospitalName}</strong>
            </span>
            <span className={state.government.nhisActive ? 'text-emerald-700 font-extrabold' : 'text-[#5C4F42]'}>
              {state.government.nhisActive
                ? 'NHIS Card Active (Half Price!)'
                : 'No NHIS Card (Get one in Government for 50% off)'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {HOSPITAL_CATALOG.map((svc) => {
              const raw = Math.round(svc.basePriceGhs * (0.8 + priceMult * 0.25));
              const finalPrice = state.government.nhisActive ? Math.round(raw * 0.5) : raw;
              return (
                <div
                  key={svc.id}
                  className="bg-white border-2 border-rose-200 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm"
                >
                  <div>
                    <h3 className="text-sm font-extrabold text-[#1C1611]">{svc.name}</h3>
                    <div className="font-mono tabular-nums text-base font-extrabold text-rose-600 mt-1">
                      {formatGhs(finalPrice)}
                    </div>
                    <p className="text-xs text-[#5C4F42] mt-1">{svc.description}</p>
                  </div>
                  <div className="space-y-2 pt-2 border-t border-rose-100">
                    <div className="text-[11px] text-[#5C4F42] font-semibold">
                      +{svc.healthGain} Health · +{svc.mentalGain} Mood · +{svc.energyGain} Energy
                    </div>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => {
                        const r = onVisitHospital(svc.id, paymentMethod);
                        setFeedback({ ok: r.ok, text: r.message });
                      }}
                      className="game-press w-full min-h-[44px] rounded-xl bg-rose-500 hover:bg-rose-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs"
                    >
                      {isBusy ? 'Busy...' : 'See Doctor (25s)'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
