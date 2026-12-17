import React, { useState } from 'react';
import { GameState } from '../../types/game';
import { formatGhs } from '../../engine/simulationEngine';
import { GeneratorArt } from '../GameArt';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Fuel,
  Phone,
  Receipt,
  Send,
  Smartphone,
  Wifi,
  Zap,
} from 'lucide-react';

interface MoMoViewProps {
  state: GameState;
  onSendMoMo: (recipientName: string, amount: number, note: string) => { ok: boolean; message: string };
  onRequestMoney: (contactId: string, amount: number) => { ok: boolean; message: string };
  onBuyAirtimeOrData: (kind: 'airtime' | 'data', amountGhs: number, dataMb?: number) => { ok: boolean; message: string };
  onPayUtility: (billType: 'ecg' | 'water' | 'rent', amountGhs: number) => { ok: boolean; message: string };
  onBuyGenerator: () => { ok: boolean; message: string };
  onRefuelGenerator: () => { ok: boolean; message: string };
}

export const MoMoView: React.FC<MoMoViewProps> = ({
  state,
  onSendMoMo,
  onRequestMoney,
  onBuyAirtimeOrData,
  onPayUtility,
  onBuyGenerator,
  onRefuelGenerator,
}) => {
  const [tab, setTab] = useState<'send' | 'bills' | 'airtime' | 'history'>('send');
  const [recipientMode, setRecipientMode] = useState<'contact' | 'custom'>('contact');
  const [selectedContactId, setSelectedContactId] = useState<string>(state.contacts[0]?.id || '');
  const [customNumber, setCustomNumber] = useState('');
  const [sendAmount, setSendAmount] = useState('50');
  const [sendNote, setSendNote] = useState('Upkeep');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [txFilter, setTxFilter] = useState<'all' | 'in' | 'out'>('all');

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(sendAmount);
    if (!amt || amt <= 0) {
      setFeedback({ ok: false, text: 'Enter a valid GH₵ amount.' });
      return;
    }
    const targetName =
      recipientMode === 'contact'
        ? state.contacts.find((c) => c.id === selectedContactId)?.name || 'Contact'
        : customNumber.trim() || 'Merchant MoMo';
    const res = onSendMoMo(targetName, amt, sendNote.trim() || 'MoMo Transfer');
    setFeedback({ ok: res.ok, text: res.message });
  };

  const handleRequest = () => {
    const amt = Number(sendAmount) || 100;
    const res = onRequestMoney(selectedContactId, amt);
    setFeedback({ ok: res.ok, text: res.message });
  };

  const filteredTx = state.finance.transactions.filter((tx) =>
    txFilter === 'all' ? true : tx.direction === txFilter
  );

  const dumsorActive =
    state.finance.ecgPrepaidUnits <= 0 ||
    (state.activeWorldEvents || []).some((e) => e.type === 'power_outage');
  const genFuel = Math.round(state.generatorFuelPercent || 0);
  const genRunning = Boolean(dumsorActive && state.generatorOwned && genFuel > 0);

  return (
    <div className="space-y-5">
      {/* Bright Yellow MoMo Card */}
      <div className="bg-gradient-to-br from-yellow-400 via-amber-400 to-yellow-500 text-[#1C1611] rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg border-2 border-yellow-200">
        <div>
          <div className="flex items-center gap-2 text-xs font-extrabold">
            <Smartphone className="w-4 h-4" />
            <span>Ghana MoMo Wallet · {state.profile.phoneNumber}</span>
          </div>
          <div className="text-3xl font-extrabold font-mono tabular-nums mt-1.5">
            {formatGhs(state.finance.momo)}
          </div>
          <div className="text-xs mt-1 flex flex-wrap gap-3 font-bold">
            <span>Credit: <strong className="tabular-nums">{formatGhs(state.finance.airtimeGhs)}</strong></span>
            <span>·</span>
            <span>Data: <strong className="tabular-nums">{state.finance.dataMb} MB</strong></span>
            <span>·</span>
            <span>ECG Units: <strong className="tabular-nums">{state.finance.ecgPrepaidUnits} kWh</strong></span>
          </div>
        </div>
        <div className="text-xs bg-white/45 border border-amber-700/20 rounded-2xl px-3.5 py-2.5 font-bold">
          <div>1% E-Levy on transfers over GH₵ 100</div>
          <div className="text-[#5C4F42] mt-0.5">Works offline anytime</div>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="grid grid-cols-4 gap-1.5 p-1 bg-white border-2 border-amber-200 rounded-2xl">
        {(
          [
            { id: 'send', label: 'Send / Ask' },
            { id: 'bills', label: 'Bills & Power' },
            { id: 'airtime', label: 'Credit / Data' },
            { id: 'history', label: 'History' },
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
              tab === t.id ? 'bg-yellow-400 text-[#1C1611] shadow-sm' : 'text-[#5C4F42] hover:bg-[#FBF6EC]'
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

      {tab === 'send' && (
        <form onSubmit={handleSend} className="bg-white border-2 border-amber-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <h2 className="text-base font-extrabold text-[#1C1611]">Send or Ask for Money</h2>
            <div className="flex gap-1 p-1 bg-[#FBF6EC] rounded-xl border border-amber-200">
              <button
                type="button"
                onClick={() => setRecipientMode('contact')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  recipientMode === 'contact' ? 'bg-amber-400 text-[#1C1611]' : 'text-[#5C4F42]'
                }`}
              >
                Contacts
              </button>
              <button
                type="button"
                onClick={() => setRecipientMode('custom')}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                  recipientMode === 'custom' ? 'bg-amber-400 text-[#1C1611]' : 'text-[#5C4F42]'
                }`}
              >
                Phone Number
              </button>
            </div>
          </div>

          {recipientMode === 'contact' ? (
            <div>
              <label className="block text-xs text-[#5C4F42] font-bold mb-1.5">Pick Person</label>
              <select
                value={selectedContactId}
                onChange={(e) => setSelectedContactId(e.target.value)}
                className="w-full min-h-[44px] px-3 bg-[#FBF6EC] border border-amber-300 rounded-xl text-sm text-[#1C1611] font-semibold"
              >
                {state.contacts.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.relation}) · {c.phoneNumber}
                  </option>
                ))}
              </select>
            </div>
          ) : (
            <div>
              <label className="block text-xs text-[#5C4F42] font-bold mb-1.5">MoMo Number or Shop ID</label>
              <input
                type="text"
                value={customNumber}
                onChange={(e) => setCustomNumber(e.target.value)}
                placeholder="e.g. 024 555 1234"
                className="w-full min-h-[44px] px-3.5 bg-[#FBF6EC] border border-amber-300 rounded-xl text-sm text-[#1C1611]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-[#5C4F42] font-bold mb-1.5">Amount (GH₵)</label>
              <input
                type="number"
                min={1}
                step="1"
                value={sendAmount}
                onChange={(e) => setSendAmount(e.target.value)}
                className="w-full min-h-[44px] px-3.5 bg-[#FBF6EC] border border-amber-300 rounded-xl text-sm font-mono tabular-nums font-bold text-[#1C1611]"
              />
            </div>
            <div>
              <label className="block text-xs text-[#5C4F42] font-bold mb-1.5">Note</label>
              <input
                type="text"
                value={sendNote}
                onChange={(e) => setSendNote(e.target.value)}
                placeholder="e.g. Lunch, Upkeep"
                className="w-full min-h-[44px] px-3.5 bg-[#FBF6EC] border border-amber-300 rounded-xl text-sm text-[#1C1611]"
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-3 pt-1">
            <button
              type="submit"
              className="game-press flex-1 min-h-[46px] px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-sm rounded-xl inline-flex items-center justify-center gap-2"
            >
              <Send className="w-4 h-4" /> Send Money
            </button>
            {recipientMode === 'contact' && (
              <button
                type="button"
                onClick={handleRequest}
                className="game-press flex-1 min-h-[46px] px-4 py-2.5 bg-[#FBF6EC] border-2 border-emerald-400 hover:bg-emerald-50 text-emerald-800 font-extrabold text-sm rounded-xl inline-flex items-center justify-center gap-2"
              >
                <ArrowDownLeft className="w-4 h-4 text-emerald-600" /> Ask for Money
              </button>
            )}
          </div>
        </form>
      )}

      {tab === 'bills' && (
        <div className="space-y-4">
          {/* Standby Generator Card (Beats Dumsor!) */}
          <div
            className={`bg-white border-2 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm ${
              genRunning ? 'border-emerald-400' : 'border-amber-300'
            }`}
          >
            <div className="flex items-start gap-3.5">
              <GeneratorArt running={genRunning} className="w-14 h-14" />
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="text-base font-extrabold text-[#1C1611]">Standby Diesel Generator</h3>
                  <span
                    className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase ${
                      state.generatorOwned
                        ? genRunning
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                        : 'bg-stone-100 text-[#5C4F42]'
                    }`}
                  >
                    {state.generatorOwned
                      ? genRunning
                        ? 'Running Now'
                        : `Ready (${genFuel}% Diesel)`
                      : 'Not Bought'}
                  </span>
                </div>
                <p className="text-xs text-[#5C4F42]">
                  {state.generatorOwned
                    ? 'When Dumsor hits or ECG runs out, your generator keeps all shops and factories running at full 100% speed.'
                    : 'Buy a backup generator so Dumsor power cuts never slow your businesses down by 50%.'}
                </p>
                {state.generatorOwned && (
                  <div className="max-w-xs pt-1">
                    <div className="h-2 rounded-full bg-amber-100 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${genFuel < 25 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                        style={{ width: `${genFuel}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>

            {!state.generatorOwned ? (
              <button
                type="button"
                onClick={() => {
                  const r = onBuyGenerator();
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[46px] px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs font-mono shrink-0"
              >
                Buy Generator · GH₵ 4,500
              </button>
            ) : (
              <button
                type="button"
                disabled={genFuel >= 98}
                onClick={() => {
                  const r = onRefuelGenerator();
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[46px] px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-200 disabled:text-stone-500 text-white font-extrabold text-xs inline-flex items-center justify-center gap-1.5 shrink-0"
              >
                <Fuel className="w-4 h-4" /> {genFuel >= 98 ? 'Diesel Full' : 'Fill Diesel · GH₵ 220'}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white border-2 border-amber-200 rounded-2xl p-4 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#1C1611]">
                <Zap className="w-4 h-4 text-amber-500" /> ECG Prepaid Light
              </div>
              <p className="text-xs text-[#5C4F42]">
                Units left: <strong className="text-[#1C1611] tabular-nums">{state.finance.ecgPrepaidUnits} kWh</strong>
              </p>
              <div className="grid grid-cols-2 gap-2">
                {[50, 150].map((amt) => (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => {
                      const r = onPayUtility('ecg', amt);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[44px] bg-amber-100 hover:bg-amber-200 border border-amber-300 rounded-xl text-xs font-mono font-extrabold text-[#1C1611]"
                  >
                    Buy GH₵ {amt}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border-2 border-sky-200 rounded-2xl p-4 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#1C1611]">
                <Receipt className="w-4 h-4 text-sky-600" /> Water Bill
              </div>
              <p className="text-xs text-[#5C4F42]">
                Amount due: <strong className="text-[#1C1611] tabular-nums">{formatGhs(state.finance.waterBillDueGhs)}</strong>
              </p>
              <button
                type="button"
                disabled={state.finance.waterBillDueGhs <= 0}
                onClick={() => {
                  const r = onPayUtility('water', state.finance.waterBillDueGhs);
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press w-full min-h-[44px] bg-sky-500 hover:bg-sky-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs rounded-xl"
              >
                {state.finance.waterBillDueGhs > 0 ? 'Pay Water Bill' : 'No Water Bill'}
              </button>
            </div>

            <div className="bg-white border-2 border-emerald-200 rounded-2xl p-4 space-y-3 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-extrabold text-[#1C1611]">
                <Receipt className="w-4 h-4 text-emerald-600" /> House Rent
              </div>
              <p className="text-xs text-[#5C4F42]">
                {state.residence.isFamilyHome || state.residence.owned
                  ? 'You pay GH₵ 0 rent right now.'
                  : `Rent amount: ${formatGhs(state.residence.weeklyRentGhs)}`}
              </p>
              <button
                type="button"
                disabled={state.residence.isFamilyHome || state.residence.owned || state.residence.weeklyRentGhs <= 0}
                onClick={() => {
                  const r = onPayUtility('rent', state.residence.weeklyRentGhs);
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press w-full min-h-[44px] bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs rounded-xl"
              >
                Pay Rent Now
              </button>
            </div>
          </div>
        </div>
      )}

      {tab === 'airtime' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="bg-white border-2 border-amber-200 rounded-2xl p-5 space-y-3 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
              <Phone className="w-4 h-4 text-amber-600" /> Buy Call Credit
            </h3>
            <p className="text-xs text-[#5C4F42]">Used to call friends, family, and business contacts.</p>
            <div className="grid grid-cols-3 gap-2">
              {[10, 25, 50].map((amt) => (
                <button
                  key={amt}
                  type="button"
                  onClick={() => {
                    const r = onBuyAirtimeOrData('airtime', amt);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press min-h-[44px] bg-[#FBF6EC] border border-amber-300 hover:bg-amber-100 rounded-xl text-xs font-mono font-extrabold text-[#1C1611]"
                >
                  GH₵ {amt}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white border-2 border-sky-200 rounded-2xl p-5 space-y-3 shadow-sm">
            <h3 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
              <Wifi className="w-4 h-4 text-sky-600" /> Buy Data Bundles
            </h3>
            <p className="text-xs text-[#5C4F42]">Used for ride apps and online street hustles.</p>
            <div className="grid grid-cols-3 gap-2">
              {[
                { ghs: 15, mb: 1500, label: '1.5 GB' },
                { ghs: 40, mb: 5000, label: '5 GB' },
                { ghs: 95, mb: 15000, label: '15 GB' },
              ].map((pack) => (
                <button
                  key={pack.label}
                  type="button"
                  onClick={() => {
                    const r = onBuyAirtimeOrData('data', pack.ghs, pack.mb);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press min-h-[48px] bg-[#FBF6EC] border border-sky-300 hover:bg-sky-50 rounded-xl p-1.5 text-center"
                >
                  <div className="text-xs font-extrabold text-[#1C1611]">{pack.label}</div>
                  <div className="text-[11px] font-mono font-bold text-sky-700">GH₵ {pack.ghs}</div>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {tab === 'history' && (
        <div className="bg-white border-2 border-amber-200 rounded-2xl p-5 space-y-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-extrabold text-[#1C1611]">MoMo & Cash History</h2>
            <div className="flex gap-1 p-1 bg-[#FBF6EC] rounded-xl border border-amber-200">
              {(['all', 'in', 'out'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTxFilter(f)}
                  className={`px-3 py-1 rounded-lg text-xs font-bold ${
                    txFilter === f ? 'bg-amber-400 text-[#1C1611]' : 'text-[#5C4F42]'
                  }`}
                >
                  {f === 'all' ? 'All' : f === 'in' ? 'Money In' : 'Money Out'}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-amber-100">
            {filteredTx.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#5C4F42]">No money records yet.</p>
            ) : (
              filteredTx.slice(0, 30).map((tx) => (
                <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        tx.direction === 'in' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                      }`}
                    >
                      {tx.direction === 'in' ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-[#1C1611] truncate">{tx.counterParty}</div>
                      <div className="text-[11px] text-[#5C4F42] truncate">
                        {tx.note} · {tx.gameTimeLabel}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums shrink-0">
                    <div
                      className={`text-sm font-extrabold ${
                        tx.direction === 'in' ? 'text-emerald-700' : 'text-rose-600'
                      }`}
                    >
                      {tx.direction === 'in' ? '+' : '-'}
                      {formatGhs(tx.amount)}
                    </div>
                    {tx.fee > 0 && (
                      <div className="text-[10px] text-[#8C7A68]">Fee GH₵ {tx.fee.toFixed(2)}</div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
