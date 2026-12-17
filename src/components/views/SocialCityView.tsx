import React, { useState } from 'react';
import { GameState, MinistryId } from '../../types/game';
import { getNeighborhood } from '../../data/accraData';
import { formatGhs } from '../../engine/simulationEngine';
import { GovernmentOfficeView } from './GovernmentOfficeView';
import {
  AlertTriangle,
  Download,
  FileText,
  Gavel,
  Landmark,
  Moon,
  RotateCcw,
  Scale,
  Settings as SettingsIcon,
  ShieldAlert,
  Sun,
  Upload,
} from 'lucide-react';

interface SocialCityViewProps {
  mode: 'government' | 'police' | 'settings';
  state: GameState;
  onGovAction: (
    doc: 'ghana_card' | 'passport' | 'nhis' | 'tin' | 'business_reg' | 'license' | 'pay_tax'
  ) => { ok: boolean; message: string };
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
  onPayFine: (fineId: string) => { ok: boolean; message: string };
  onContestFine: (fineId: string) => { ok: boolean; message: string };
  onFileReportOrDispute: (
    type: 'Police Report' | 'Court Dispute',
    title: string,
    targetName: string,
    details: string
  ) => { ok: boolean; message: string };
  onSetSpeed: (speed: 0.5 | 1 | 2 | 5) => void;
  onSetUiTheme?: (theme: 'light' | 'dark') => void;
  onSetPhoneWallpaper?: (wallpaper: 'accra_skyline' | 'gold_kente' | 'night_lagoon') => void;
  onImportSave: (jsonText: string) => { ok: boolean; message: string };
  onResetGame: () => void;
}

export const SocialCityView: React.FC<SocialCityViewProps> = ({
  mode,
  state,
  onGovAction,
  onElectionAction,
  onGovDecisionChoice,
  onGovScheduleAttend,
  onGovProjectStart,
  onGovMinistrySelect,
  onGovNpcAction,
  onPayFine,
  onContestFine,
  onFileReportOrDispute,
  onSetSpeed,
  onSetUiTheme,
  onSetPhoneWallpaper,
  onImportSave,
  onResetGame,
}) => {
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);
  const [importText, setImportText] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [govSection, setGovSection] = useState<'office' | 'docs'>(
    state.government.officeTier || state.government.electedOffice ? 'office' : 'docs'
  );

  // Police / Court form
  const [caseType, setCaseType] = useState<'Police Report' | 'Court Dispute'>('Police Report');
  const [caseTitle, setCaseTitle] = useState('');
  const [caseTarget, setCaseTarget] = useState('');
  const [caseDetails, setCaseDetails] = useState('');

  if (mode === 'government') {
    const activeEvents = state.activeWorldEvents || [];

    return (
      <div className="space-y-4">
        {/* Vibrant Government Header */}
        <div className="bg-gradient-to-r from-[#2D231B] via-[#7A4B16] to-[#B47A14] rounded-3xl p-5 text-white shadow-lg border-2 border-amber-300/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
              <Scale className="w-5 h-5 text-amber-200" /> Republic of Ghana · Government
            </h1>
            <p className="text-xs text-amber-100 mt-1">
              {state.government.officeTier
                ? `Serving as ${state.government.electedOffice} · Manage policy, projects, Cabinet & civil records.`
                : 'Get your Ghana Card, Passport, NHIS, TIN, clear GRA taxes, or run for Accra public office.'}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-1.5 bg-black/25 p-1 rounded-2xl border border-amber-300/30 shrink-0">
            <button
              type="button"
              onClick={() => setGovSection('office')}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
                govSection === 'office'
                  ? 'bg-amber-400 text-zinc-950'
                  : 'text-amber-100 hover:bg-white/10'
              }`}
            >
              <Landmark className="w-3.5 h-3.5" />
              {state.government.officeTier ? 'My Office' : 'Elections'}
            </button>
            <button
              type="button"
              onClick={() => setGovSection('docs')}
              className={`px-3 py-2 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 transition-colors ${
                govSection === 'docs'
                  ? 'bg-amber-400 text-zinc-950'
                  : 'text-amber-100 hover:bg-white/10'
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              IDs & Taxes
            </button>
          </div>
        </div>

        {feedback && (
          <div
            className={`rounded-xl px-4 py-3 text-xs font-semibold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-rose-50 border-rose-300 text-rose-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {govSection === 'office' ? (
          <GovernmentOfficeView
            state={state}
            onFeedback={(r) => setFeedback({ ok: r.ok, text: r.message })}
            onElectionAction={onElectionAction}
            onGovDecisionChoice={onGovDecisionChoice}
            onGovScheduleAttend={onGovScheduleAttend}
            onGovProjectStart={onGovProjectStart}
            onGovMinistrySelect={onGovMinistrySelect}
            onGovNpcAction={onGovNpcAction}
          />
        ) : (
          <>
            {/* Active City News / Conditions */}
            <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-2.5 shadow-sm">
              <div className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-600" /> What’s Happening in Accra Now
              </div>
              {activeEvents.length === 0 ? (
                <p className="text-xs text-[#5C4F42]">
                  All Accra roads and services are calm right now. Check back here for road works, fuel shifts, ECG dumsor alerts, or festivals.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {activeEvents.map((ev) => (
                    <div key={ev.id} className="bg-amber-50 border border-amber-300 rounded-xl p-3">
                      <div className="text-xs font-extrabold text-amber-900">{ev.title}</div>
                      <p className="text-xs text-[#1C1611] mt-1">{ev.description}</p>
                      <div className="text-[11px] text-[#5C4F42] mt-1">Started {ev.startedGameTimeLabel}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

        {/* Official IDs & Tax Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-3 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-sm font-extrabold text-[#1C1611]">NIA Ghana Card</div>
              <div className="text-xs text-[#5C4F42] font-mono mt-1">
                {state.government.ghanaCardIssued
                  ? `Active · ${state.government.ghanaCardNumber}`
                  : 'Needed for Passport, Business Papers & Elections'}
              </div>
            </div>
            <button
              type="button"
              disabled={state.government.ghanaCardIssued}
              onClick={() => {
                const r = onGovAction('ghana_card');
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-bold text-xs shadow-sm"
            >
              {state.government.ghanaCardIssued ? 'Card Ready' : 'Get Ghana Card (GH₵ 60)'}
            </button>
          </div>

          <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-3 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-sm font-extrabold text-[#1C1611]">Ghana Passport</div>
              <div className="text-xs text-[#5C4F42] font-mono mt-1">
                {state.government.passportIssued
                  ? `Active · ${state.government.passportNumber}`
                  : 'Great for high-level jobs and travel status'}
              </div>
            </div>
            <button
              type="button"
              disabled={state.government.passportIssued || !state.government.ghanaCardIssued}
              onClick={() => {
                const r = onGovAction('passport');
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-bold text-xs shadow-sm"
            >
              {state.government.passportIssued
                ? 'Passport Ready'
                : !state.government.ghanaCardIssued
                  ? 'Get Ghana Card First'
                  : 'Apply Passport (GH₵ 420)'}
            </button>
          </div>

          <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-3 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-sm font-extrabold text-[#1C1611]">DVLA Driver’s License</div>
              <div className="text-xs text-[#5C4F42] mt-1">
                {state.government.driversLicense
                  ? 'Valid License · Safe at Accra police checks'
                  : 'No License · Risk GH₵ 240 police fines on the road'}
              </div>
            </div>
            <button
              type="button"
              disabled={state.government.driversLicense}
              onClick={() => {
                const r = onGovAction('license');
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-bold text-xs shadow-sm"
            >
              {state.government.driversLicense ? 'License Active' : 'Get Driver’s License (GH₵ 380)'}
            </button>
          </div>

          <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-3 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-sm font-extrabold text-[#1C1611]">GRA Tax Number (TIN)</div>
              <div className="text-xs text-[#5C4F42] font-mono mt-1">
                {state.government.graTinIssued
                  ? `Active · ${state.government.graTinNumber}`
                  : 'Needed for formal jobs and big shops'}
              </div>
            </div>
            <button
              type="button"
              disabled={state.government.graTinIssued}
              onClick={() => {
                const r = onGovAction('tin');
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-bold text-xs shadow-sm"
            >
              {state.government.graTinIssued ? 'TIN Ready' : 'Get Tax Number (GH₵ 80)'}
            </button>
          </div>

          <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-3 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-sm font-extrabold text-[#1C1611]">Business Registration</div>
              <div className="text-xs text-[#5C4F42] font-mono mt-1">
                {state.government.businessRegIssued
                  ? `Registered · ${state.government.businessRegNumber}`
                  : 'Needed for Supermarkets, Hotels & Big Firms'}
              </div>
            </div>
            <button
              type="button"
              disabled={state.government.businessRegIssued || !state.government.graTinIssued}
              onClick={() => {
                const r = onGovAction('business_reg');
                setFeedback({ ok: r.ok, text: r.message });
              }}
              className="game-press w-full min-h-[44px] rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-bold text-xs shadow-sm"
            >
              {state.government.businessRegIssued
                ? 'Papers Ready'
                : !state.government.graTinIssued
                  ? 'Get Tax Number First'
                  : 'Register Business (GH₵ 320)'}
            </button>
          </div>

          <div className="bg-white border border-amber-200/80 rounded-2xl p-4 space-y-3 shadow-sm flex flex-col justify-between">
            <div>
              <div className="text-sm font-extrabold text-[#1C1611]">NHIS Health Card & Taxes</div>
              <div className="text-xs text-[#5C4F42] mt-1">
                NHIS: <strong className="text-[#1C1611]">{state.government.nhisActive ? 'On (50% Hospital off)' : 'Off'}</strong> · Taxes Owed:{' '}
                <strong className="text-rose-700 font-mono tabular-nums">{formatGhs(state.government.taxBalanceDueGhs)}</strong>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={state.government.nhisActive}
                onClick={() => {
                  const r = onGovAction('nhis');
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[44px] rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-stone-200 disabled:text-stone-500 text-white font-bold text-xs shadow-sm"
              >
                {state.government.nhisActive ? 'NHIS Active' : 'NHIS (GH₵ 95)'}
              </button>
              <button
                type="button"
                disabled={state.government.taxBalanceDueGhs <= 0}
                onClick={() => {
                  const r = onGovAction('pay_tax');
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[44px] rounded-xl bg-[#FBF6EC] border border-amber-300 hover:border-amber-500 disabled:opacity-40 text-[#1C1611] font-bold text-xs"
              >
                Pay Tax
              </button>
            </div>
          </div>
        </div>
          </>
        )}
      </div>
    );
  }

  if (mode === 'police') {
    const hood = getNeighborhood(state.currentNeighborhoodId);
    const unpaid = state.police.fines.filter((f) => !f.paid);
    const reports = state.police.reports || [];

    const handleSubmitCase = (e: React.FormEvent) => {
      e.preventDefault();
      if (!caseTitle.trim() || !caseTarget.trim() || !caseDetails.trim()) return;
      const r = onFileReportOrDispute(caseType, caseTitle.trim(), caseTarget.trim(), caseDetails.trim());
      setFeedback({ ok: r.ok, text: r.message });
      if (r.ok) {
        setCaseTitle('');
        setCaseTarget('');
        setCaseDetails('');
      }
    };

    return (
      <div className="space-y-5">
        {/* Police & Court Header */}
        <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-red-600 rounded-3xl p-5 text-white shadow-lg border-2 border-red-300/60">
          <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-200" /> Police Station & Court
          </h1>
          <p className="text-xs text-blue-100 mt-1">
            Safety Score in {hood.name}: <strong className="text-white">{hood.safetyIndex}/100</strong> · Pay or fight tickets, file police reports, and settle court issues.
          </p>
        </div>

        {feedback && (
          <div
            className={`rounded-xl px-4 py-3 text-xs font-semibold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-rose-50 border-rose-300 text-rose-800'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Tickets & Fines */}
        <div className="bg-white border border-amber-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-[#1C1611]">Police Tickets & Fines</h2>
            <span className={`text-xs font-extrabold ${unpaid.length === 0 ? 'text-emerald-700' : 'text-rose-700'}`}>
              {unpaid.length === 0 ? 'Clean Record' : `${unpaid.length} Unpaid Ticket(s)`}
            </span>
          </div>

          {state.police.fines.length === 0 ? (
            <p className="text-xs text-[#5C4F42]">
              No police tickets right now. Always carry a valid Driver’s License and Car Insurance when driving!
            </p>
          ) : (
            <div className="space-y-2.5">
              {state.police.fines.map((fine) => (
                <div
                  key={fine.id}
                  className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="text-sm font-bold text-[#1C1611]">{fine.reason}</div>
                    <div className="text-xs text-[#5C4F42] mt-0.5">
                      {fine.neighborhoodName} · {fine.issuedGameTime}
                    </div>
                  </div>
                  {fine.paid ? (
                    <span className="text-xs text-emerald-700 font-extrabold">Cleared</span>
                  ) : (
                    <div className="flex gap-2 shrink-0">
                      <button
                        type="button"
                        disabled={Boolean(fine.contested)}
                        onClick={() => {
                          const r = onContestFine(fine.id);
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className="game-press min-h-[44px] px-3 rounded-xl bg-white border border-amber-300 hover:border-amber-500 disabled:opacity-40 text-xs font-bold text-[#1C1611] inline-flex items-center gap-1"
                      >
                        <Gavel className="w-3.5 h-3.5 text-amber-600" /> Fight in Court (GH₵ 70)
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const r = onPayFine(fine.id);
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className="game-press min-h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow-sm"
                      >
                        Pay {formatGhs(fine.amountGhs)}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* File Police Report or Court Case */}
        <form onSubmit={handleSubmitCase} className="bg-white border border-amber-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#1C1611] flex items-center gap-2">
              <Gavel className="w-4 h-4 text-amber-600" /> File a Police Report or Court Case
            </h2>
            <div className="flex gap-1 bg-[#FBF6EC] p-1 rounded-xl border border-amber-200">
              {(['Police Report', 'Court Dispute'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setCaseType(t)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 ${
                    caseType === t ? 'bg-amber-500 text-zinc-950 shadow-sm' : 'text-[#5C4F42]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="text"
              value={caseTitle}
              onChange={(e) => setCaseTitle(e.target.value)}
              placeholder="What happened? (e.g. Unpaid Debt / Scam)"
              className="min-h-[44px] px-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs text-[#1C1611] placeholder:text-[#8A7B6A]"
            />
            <input
              type="text"
              value={caseTarget}
              onChange={(e) => setCaseTarget(e.target.value)}
              placeholder="Person or shop name"
              className="min-h-[44px] px-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs text-[#1C1611] placeholder:text-[#8A7B6A]"
            />
          </div>

          <textarea
            value={caseDetails}
            onChange={(e) => setCaseDetails(e.target.value)}
            rows={2}
            placeholder="Write the full story..."
            className="w-full p-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs text-[#1C1611] placeholder:text-[#8A7B6A]"
          />

          <button
            type="submit"
            disabled={!caseTitle.trim() || !caseTarget.trim() || !caseDetails.trim()}
            className="game-press min-h-[44px] px-5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-bold text-xs shadow-sm"
          >
            Send {caseType} ({caseType === 'Court Dispute' ? 'GH₵ 180 Fee' : 'Free'})
          </button>
        </form>

        {/* Filed Cases Log */}
        {reports.length > 0 && (
          <div className="bg-white border border-amber-200/80 rounded-2xl p-5 space-y-2.5 shadow-sm">
            <h2 className="text-sm font-extrabold text-[#1C1611]">Your Police & Court Files ({reports.length})</h2>
            {reports.map((rep) => (
              <div key={rep.id} className="bg-[#FBF6EC] border border-amber-200 rounded-xl p-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-[#1C1611]">
                    {rep.type}: {rep.title} (vs. {rep.targetName})
                  </span>
                  <span className="text-emerald-700 font-extrabold">{rep.status}</span>
                </div>
                <p className="text-[#5C4F42] mt-1">{rep.details}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // Settings
  const handleDownloadSave = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ghana-life-${state.profile.firstName.toLowerCase()}-save.json`;
    a.click();
    URL.revokeObjectURL(url);
    setFeedback({ ok: true, text: 'Save file downloaded to your device.' });
  };

  return (
    <div className="space-y-5">
      {/* Settings Header */}
      <div className="bg-gradient-to-r from-stone-700 via-slate-700 to-stone-800 rounded-3xl p-5 text-white shadow-lg border-2 border-stone-400/50">
        <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
          <SettingsIcon className="w-5 h-5 text-amber-300" /> Game Speed & Saves
        </h1>
        <p className="text-xs text-stone-200 mt-1">
          Everything saves automatically right on your phone—no internet needed.
        </p>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-4 py-3 text-xs font-semibold border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border-rose-300 text-rose-800'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Real-time Game Clock Speed */}
      <div className="bg-white border border-amber-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
        <h2 className="text-sm font-extrabold text-[#1C1611]">Game Clock Speed</h2>
        <p className="text-xs text-[#5C4F42]">
          Time keeps moving in real time. Pick <strong>Slow 0.5x</strong> to slow down the clock, hunger/energy decay, and bills while keeping your business &amp; bank payouts at full 1x speed!
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {([0.5, 1, 2, 5] as const).map((sp) => (
            <button
              key={sp}
              type="button"
              onClick={() => onSetSpeed(sp)}
              className={`game-press min-h-[44px] px-2 rounded-xl text-xs font-bold border transition-colors ${
                state.speedMultiplier === sp
                  ? 'bg-amber-500 text-zinc-950 border-amber-500 shadow-sm'
                  : 'bg-[#FBF6EC] text-[#1C1611] border-amber-200 hover:border-amber-400'
              }`}
            >
              {sp === 0.5
                ? 'Slow 0.5x (2s = 1m)'
                : sp === 1
                  ? 'Normal 1x (1s = 1m)'
                  : sp === 2
                    ? 'Fast 2x (1s = 2m)'
                    : 'Super Fast 5x (1s = 5m)'}
            </button>
          ))}
        </div>
      </div>

      {/* Light / Dark Theme Mode */}
      {onSetUiTheme && (
        <div className="bg-white border border-amber-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-sm font-extrabold text-[#1C1611]">Display Mode (Light / Dark)</h2>
          <p className="text-xs text-[#5C4F42]">
            Switch between warm sunlit Accra Light Mode and night-friendly Dark Mode across the whole app.
          </p>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onSetUiTheme('light');
                setFeedback({ ok: true, text: 'Switched to Light Mode.' });
              }}
              className={`game-press min-h-[44px] px-3 rounded-xl text-xs font-extrabold border inline-flex items-center justify-center gap-2 transition-colors ${
                (state.uiTheme || 'light') === 'light'
                  ? 'bg-amber-400 text-[#1C1611] border-amber-500 shadow-sm'
                  : 'bg-[#FBF6EC] text-[#1C1611] border-amber-200 hover:border-amber-400'
              }`}
            >
              <Sun className="w-4 h-4" /> Light Mode
            </button>
            <button
              type="button"
              onClick={() => {
                onSetUiTheme('dark');
                setFeedback({ ok: true, text: 'Switched to Dark Mode.' });
              }}
              className={`game-press min-h-[44px] px-3 rounded-xl text-xs font-extrabold border inline-flex items-center justify-center gap-2 transition-colors ${
                state.uiTheme === 'dark'
                  ? 'bg-amber-400 text-[#1C1611] border-amber-500 shadow-sm'
                  : 'bg-[#FBF6EC] text-[#1C1611] border-amber-200 hover:border-amber-400'
              }`}
            >
              <Moon className="w-4 h-4" /> Dark Mode
            </button>
          </div>
        </div>
      )}

      {/* Phone Wallpaper Selector */}
      {onSetPhoneWallpaper && (
        <div className="bg-white border border-amber-200/80 rounded-2xl p-5 space-y-3 shadow-sm">
          <h2 className="text-sm font-extrabold text-[#1C1611]">Smartphone Wallpaper</h2>
          <p className="text-xs text-[#5C4F42]">
            Customize the background on your in-game GoldLink phone home screen.
          </p>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                {
                  id: 'accra_skyline',
                  label: 'Accra Skyline',
                  swatch: 'from-amber-500 via-orange-600 to-stone-900',
                },
                {
                  id: 'gold_kente',
                  label: 'Gold Kente',
                  swatch: 'from-amber-700 via-emerald-800 to-stone-900',
                },
                {
                  id: 'night_lagoon',
                  label: 'Night Lagoon',
                  swatch: 'from-indigo-800 via-purple-900 to-slate-950',
                },
              ] as const
            ).map((wp) => {
              const active = (state.phoneWallpaper || 'accra_skyline') === wp.id;
              return (
                <button
                  key={wp.id}
                  type="button"
                  onClick={() => {
                    onSetPhoneWallpaper(wp.id);
                    setFeedback({ ok: true, text: `Phone wallpaper changed to ${wp.label}.` });
                  }}
                  className={`game-press rounded-xl p-2.5 border text-left transition-all ${
                    active
                      ? 'border-amber-500 ring-2 ring-amber-400/50 bg-amber-50'
                      : 'border-amber-200 bg-[#FBF6EC] hover:border-amber-400'
                  }`}
                >
                  <div className={`h-8 rounded-lg bg-gradient-to-br ${wp.swatch} mb-1.5`} />
                  <div className="text-[11px] font-extrabold text-[#1C1611] truncate">{wp.label}</div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Offline Backup Export/Import */}
      <div className="bg-white border border-amber-200/80 rounded-2xl p-5 space-y-4 shadow-sm">
        <h2 className="text-sm font-extrabold text-[#1C1611]">Back Up or Load Save</h2>
        <button
          type="button"
          onClick={handleDownloadSave}
          className="game-press min-h-[44px] px-4 rounded-xl bg-[#FBF6EC] border border-amber-300 hover:border-amber-500 text-xs font-bold text-[#1C1611] inline-flex items-center gap-2"
        >
          <Download className="w-4 h-4 text-amber-600" /> Download Save File
        </button>

        <div className="space-y-2 pt-2 border-t border-amber-100">
          <label className="block text-xs font-semibold text-[#5C4F42]">Load From Saved Text</label>
          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={3}
            placeholder="Paste your saved game text here..."
            className="w-full p-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs font-mono text-[#1C1611] placeholder:text-[#8A7B6A]"
          />
          <button
            type="button"
            disabled={!importText.trim()}
            onClick={() => {
              const r = onImportSave(importText);
              setFeedback({ ok: r.ok, text: r.message });
              if (r.ok) setImportText('');
            }}
            className="game-press min-h-[44px] px-4 rounded-xl bg-sky-600 hover:bg-sky-500 disabled:bg-stone-200 disabled:text-stone-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-sm"
          >
            <Upload className="w-4 h-4" /> Load Save
          </button>
        </div>
      </div>

      {/* Start New Life */}
      <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-5 space-y-3 shadow-sm">
        <h2 className="text-sm font-extrabold text-rose-800">Start Over With a New Character</h2>
        <p className="text-xs text-rose-700">
          This erases your current life and takes you back to Create Character.
        </p>
        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="game-press min-h-[44px] px-4 rounded-xl bg-white border border-rose-300 hover:border-rose-500 text-rose-700 text-xs font-bold inline-flex items-center gap-2 shadow-sm"
          >
            <RotateCcw className="w-4 h-4" /> Start New Life
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onResetGame}
              className="game-press min-h-[44px] px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold shadow-sm"
            >
              Yes, Erase & Restart
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="game-press min-h-[44px] px-4 rounded-xl bg-white border border-stone-300 text-[#1C1611] text-xs font-bold"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
