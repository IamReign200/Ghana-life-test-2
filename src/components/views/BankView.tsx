import React, { useState } from 'react';
import { GameState } from '../../types/game';
import { getNeighborhood, INVESTMENT_PRODUCTS, LOAN_PRODUCTS } from '../../data/accraData';
import { formatGhs } from '../../engine/simulationEngine';
import { ArrowLeftRight, Landmark, PiggyBank, TrendingUp, Wallet } from 'lucide-react';

interface BankViewProps {
  state: GameState;
  onBankTransfer: (
    action: 'deposit_cash' | 'withdraw_cash' | 'momo_to_bank' | 'bank_to_momo' | 'to_savings' | 'from_savings',
    amount: number
  ) => { ok: boolean; message: string };
  onInvest: (productId: string, amount: number) => { ok: boolean; message: string };
  onRedeemInvestment: (holdingId: string) => { ok: boolean; message: string };
  onApplyLoan: (loanProductId: string) => { ok: boolean; message: string };
  onRepayLoan: (loanId: string, amount: number) => { ok: boolean; message: string };
}

export const BankView: React.FC<BankViewProps> = ({
  state,
  onBankTransfer,
  onInvest,
  onRedeemInvestment,
  onApplyLoan,
  onRepayLoan,
}) => {
  const [tab, setTab] = useState<'accounts' | 'invest' | 'loans'>('accounts');
  const [amountStr, setAmountStr] = useState('200');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const hood = getNeighborhood(state.currentNeighborhoodId);
  const totalInvested = state.finance.investments.reduce(
    (sum, i) => sum + i.amountInvested + i.accruedReturn,
    0
  );
  const totalDebt = state.finance.loans.reduce((sum, l) => sum + l.remaining, 0);

  const handleAction = (
    action: 'deposit_cash' | 'withdraw_cash' | 'momo_to_bank' | 'bank_to_momo' | 'to_savings' | 'from_savings'
  ) => {
    const amt = Number(amountStr);
    if (!amt || amt <= 0) {
      setFeedback({ ok: false, text: 'Enter a valid GH₵ amount.' });
      return;
    }
    const res = onBankTransfer(action, amt);
    setFeedback({ ok: res.ok, text: res.message });
  };

  return (
    <div className="space-y-5">
      {/* Bright Emerald Bank Vault Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 border-2 border-emerald-300 rounded-2xl p-4 shadow-md text-white">
          <div className="text-xs text-emerald-100 flex items-center gap-1.5 font-bold">
            <Landmark className="w-3.5 h-3.5" /> Bank Account
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
            {formatGhs(state.finance.bank)}
          </div>
        </div>
        <div className="bg-gradient-to-br from-amber-400 to-orange-500 border-2 border-amber-200 rounded-2xl p-4 shadow-md text-[#1C1611]">
          <div className="text-xs flex items-center gap-1.5 font-bold">
            <PiggyBank className="w-3.5 h-3.5" /> Savings ({state.finance.savingsAprPercent}%/yr)
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums mt-1">
            {formatGhs(state.finance.savings)}
          </div>
        </div>
        <div className="bg-white border-2 border-sky-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-sky-700 font-bold flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5" /> Money Growing
          </div>
          <div className="text-xl font-extrabold font-mono tabular-nums text-[#1C1611] mt-1">
            {formatGhs(totalInvested)}
          </div>
        </div>
        <div className="bg-white border-2 border-rose-200 rounded-2xl p-4 shadow-sm">
          <div className="text-xs text-[#5C4F42] font-bold">Loans · Credit Score</div>
          <div className="text-xl font-extrabold font-mono tabular-nums text-rose-600 mt-1">
            {formatGhs(totalDebt)}
          </div>
          <div className="text-[11px] text-emerald-700 font-mono font-bold tabular-nums">
            Score: {state.finance.creditScore}/850
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-white border-2 border-emerald-200 rounded-2xl">
        {(
          [
            { id: 'accounts', label: 'Move Money & Save' },
            { id: 'invest', label: 'Grow Money' },
            { id: 'loans', label: 'Bank Loans' },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => {
              setTab(t.id);
              setFeedback(null);
            }}
            className={`game-press min-h-[44px] px-2 rounded-xl text-xs font-extrabold whitespace-nowrap transition-colors ${
              tab === t.id ? 'bg-emerald-500 text-white shadow-sm' : 'text-[#5C4F42] hover:bg-[#FBF6EC]'
            }`}
          >
            {t.label}
          </button>
        ))}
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

      {tab === 'accounts' && (
        <div className="bg-white border-2 border-emerald-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div>
            <h2 className="text-base font-extrabold text-[#1C1611]">Cash, MoMo & Savings</h2>
            <p className="text-xs text-[#5C4F42] mt-0.5">
              {hood.hasBankBranch
                ? `Bank branch and ATM open in ${hood.name} for Cash Deposit or Withdrawal.`
                : `No ATM in ${hood.name} — travel to a bigger area to deposit or withdraw cash, or move MoMo anytime.`}
            </p>
          </div>

          <div>
            <label className="block text-xs text-[#5C4F42] font-bold mb-1.5">Amount (GH₵)</label>
            <input
              type="number"
              min={1}
              value={amountStr}
              onChange={(e) => setAmountStr(e.target.value)}
              className="w-full sm:w-64 min-h-[44px] px-3.5 bg-[#FBF6EC] border border-emerald-300 rounded-xl text-sm font-mono font-bold tabular-nums text-[#1C1611]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            <button
              type="button"
              disabled={!hood.hasBankBranch}
              onClick={() => handleAction('deposit_cash')}
              className="game-press min-h-[48px] px-4 py-2.5 bg-[#FBF6EC] border-2 border-emerald-200 hover:border-emerald-400 disabled:opacity-45 rounded-xl text-xs font-bold text-[#1C1611] flex items-center justify-center gap-2"
            >
              <Wallet className="w-4 h-4 text-emerald-600" /> Put Cash in Bank
            </button>
            <button
              type="button"
              disabled={!hood.hasBankBranch}
              onClick={() => handleAction('withdraw_cash')}
              className="game-press min-h-[48px] px-4 py-2.5 bg-[#FBF6EC] border-2 border-amber-200 hover:border-amber-400 disabled:opacity-45 rounded-xl text-xs font-bold text-[#1C1611] flex items-center justify-center gap-2"
            >
              <Wallet className="w-4 h-4 text-amber-600" /> Take Cash at ATM
            </button>
            <button
              type="button"
              onClick={() => handleAction('momo_to_bank')}
              className="game-press min-h-[48px] px-4 py-2.5 bg-[#FBF6EC] border-2 border-sky-200 hover:border-sky-400 rounded-xl text-xs font-bold text-[#1C1611] flex items-center justify-center gap-2"
            >
              <ArrowLeftRight className="w-4 h-4 text-sky-600" /> MoMo → Bank
            </button>
            <button
              type="button"
              onClick={() => handleAction('bank_to_momo')}
              className="game-press min-h-[48px] px-4 py-2.5 bg-[#FBF6EC] border-2 border-amber-200 hover:border-amber-400 rounded-xl text-xs font-bold text-[#1C1611] flex items-center justify-center gap-2"
            >
              <ArrowLeftRight className="w-4 h-4 text-amber-600" /> Bank → MoMo
            </button>
            <button
              type="button"
              onClick={() => handleAction('to_savings')}
              className="game-press min-h-[48px] px-4 py-2.5 bg-emerald-50 border-2 border-emerald-300 hover:bg-emerald-100 rounded-xl text-xs font-bold text-emerald-900 flex items-center justify-center gap-2"
            >
              <PiggyBank className="w-4 h-4 text-emerald-600" /> Bank → Savings (14%)
            </button>
            <button
              type="button"
              onClick={() => handleAction('from_savings')}
              className="game-press min-h-[48px] px-4 py-2.5 bg-[#FBF6EC] border-2 border-stone-200 hover:border-stone-400 rounded-xl text-xs font-bold text-[#1C1611] flex items-center justify-center gap-2"
            >
              <PiggyBank className="w-4 h-4 text-[#5C4F42]" /> Savings → Bank
            </button>
          </div>
        </div>
      )}

      {tab === 'invest' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {INVESTMENT_PRODUCTS.map((prod) => (
              <div
                key={prod.id}
                className="bg-white border-2 border-sky-200 rounded-2xl p-4 flex flex-col justify-between gap-4 shadow-sm"
              >
                <div>
                  <div className="text-xs text-sky-700 font-bold">{prod.risk}</div>
                  <h3 className="text-sm font-extrabold text-[#1C1611] mt-1">{prod.name}</h3>
                  <p className="text-xs text-[#5C4F42] mt-1">{prod.description}</p>
                  <div className="mt-3 text-xs font-mono tabular-nums font-bold text-emerald-700">
                    {prod.annualRatePercent}% Profit/yr · Min {formatGhs(prod.minDepositGhs)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const amt = Math.max(prod.minDepositGhs, Number(amountStr) || prod.minDepositGhs);
                    const r = onInvest(prod.id, amt);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press w-full min-h-[44px] px-3 py-2 bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs rounded-xl"
                >
                  Invest {formatGhs(Math.max(prod.minDepositGhs, Number(amountStr) || prod.minDepositGhs))}
                </button>
              </div>
            ))}
          </div>

          <div className="bg-white border-2 border-emerald-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#1C1611] mb-3">Your Active Investments</h3>
            {state.finance.investments.length === 0 ? (
              <p className="text-xs text-[#5C4F42]">No money invested yet. Profits grow in real time even when closed.</p>
            ) : (
              <div className="space-y-2.5">
                {state.finance.investments.map((inv) => (
                  <div
                    key={inv.id}
                    className="bg-[#FBF6EC] border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-extrabold text-[#1C1611]">{inv.name}</div>
                      <div className="text-xs text-[#5C4F42] font-mono tabular-nums mt-0.5">
                        Put in: {formatGhs(inv.amountInvested)} · Profit: +{formatGhs(inv.accruedReturn)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const r = onRedeemInvestment(inv.id);
                        setFeedback({ ok: r.ok, text: r.message });
                      }}
                      className="game-press min-h-[44px] px-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-xs"
                    >
                      Cash Out
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {tab === 'loans' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {LOAN_PRODUCTS.map((lp) => {
              const eligible = state.finance.creditScore >= lp.minCreditScore;
              return (
                <div
                  key={lp.id}
                  className="bg-white border-2 border-amber-200 rounded-2xl p-4 flex flex-col justify-between gap-4 shadow-sm"
                >
                  <div>
                    <div className="text-xs text-amber-700 font-bold">{lp.lenderName}</div>
                    <h3 className="text-lg font-extrabold font-mono tabular-nums text-[#1C1611] mt-1">
                      {formatGhs(lp.amountGhs)}
                    </h3>
                    <p className="text-xs text-[#5C4F42] mt-1">{lp.description}</p>
                    <div className="mt-2 text-xs text-[#1C1611] font-mono font-bold tabular-nums">
                      {lp.interestRatePercent}% Interest · {lp.installments} payments
                    </div>
                    <div className="text-[11px] text-[#5C4F42] mt-1">
                      Min Credit Score: {lp.minCreditScore}
                    </div>
                  </div>
                  <button
                    type="button"
                    disabled={!eligible}
                    onClick={() => {
                      const r = onApplyLoan(lp.id);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press w-full min-h-[44px] px-3 py-2 bg-amber-400 hover:bg-amber-300 disabled:bg-stone-200 disabled:text-stone-400 text-[#1C1611] font-extrabold text-xs rounded-xl"
                  >
                    {eligible ? 'Take Loan Now' : `Need ${lp.minCreditScore} Score`}
                  </button>
                </div>
              );
            })}
          </div>

          <div className="bg-white border-2 border-amber-200 rounded-2xl p-5 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#1C1611] mb-3">Loan Payments</h3>
            {state.finance.loans.length === 0 ? (
              <p className="text-xs text-[#5C4F42]">No active loans.</p>
            ) : (
              <div className="space-y-2.5">
                {state.finance.loans.map((loan) => {
                  const minsLeft = Math.max(0, Math.ceil(loan.nextDueGameMinutes - state.gameTimeMinutes));
                  return (
                    <div
                      key={loan.id}
                      className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div>
                        <div className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
                          <span>{loan.lenderName}</span>
                          <span
                            className={`text-xs font-bold ${
                              loan.status === 'paid'
                                ? 'text-emerald-700'
                                : loan.status === 'overdue'
                                  ? 'text-rose-600'
                                  : 'text-amber-700'
                            }`}
                          >
                            · {loan.status.toUpperCase()}
                          </span>
                        </div>
                        <div className="text-xs text-[#5C4F42] font-mono tabular-nums mt-0.5">
                          Left: {formatGhs(loan.remaining)} · Next Pay: {formatGhs(loan.installmentAmount)}{' '}
                          {loan.status !== 'paid' && `(due in ${minsLeft}m)`}
                        </div>
                      </div>
                      {loan.status !== 'paid' && (
                        <button
                          type="button"
                          onClick={() => {
                            const r = onRepayLoan(loan.id, Math.min(loan.remaining, loan.installmentAmount));
                            setFeedback({ ok: r.ok, text: r.message });
                          }}
                          className="game-press min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-extrabold text-xs shrink-0"
                        >
                          Pay Now
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
