/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import {
  BusinessStaffRole,
  CallRecord,
  CareerTrackId,
  CharacterProfile,
  GameNotification,
  GameState,
  GovernmentOfficeTier,
  MinistryId,
  NavSection,
  OutfitType,
  PoliticalNPC,
  SocialPost,
  TravelQuote,
} from './types/game';
import {
  BODYGUARD_CATALOG,
  BOUTIQUE_CATALOG,
  BUSINESS_CATALOG,
  FOOD_CATALOG,
  getNeighborhood,
  getPlayerRank,
  GYM_CATALOG,
  HANGOUT_CATALOG,
  HOSPITAL_CATALOG,
  HUSTLES_CATALOG,
  INVESTMENT_PRODUCTS,
  JOBS_CATALOG,
  LOAN_PRODUCTS,
  PHARMACY_CATALOG,
  PREMIER_LEAGUE_MATCHES,
  PROPERTY_CATALOG,
  VEHICLE_CATALOG,
} from './data/accraData';
import {
  CORPORATE_ACQUISITION_CATALOG,
  INDUSTRY_CATALOG,
} from './data/industriesData';
import {
  CAREER_TRACKS,
  EDUCATION_PROGRAMS,
  FURNITURE_CATALOG,
} from './data/expansionData';
import {
  advanceWorldState,
  clamp,
  createInitialGameState,
  formatGameTime,
  formatGhs,
  generateBusinessApplicants,
  initializeVehicleId,
  loadSavedGameState,
  migrateSavedGameState,
  STORAGE_KEY,
  saveGameState,
  uid,
} from './engine/simulationEngine';
import {
  generateNpcDialogue,
  getPromotedRelation,
} from './engine/npcEngine';
import {
  createDecisionForOffice,
  GOVERNMENT_OFFICE_TIERS,
  MINISTRIES,
} from './data/governmentData';
import {
  activateOfficeTerm,
  ensureGovernmentInitialized,
} from './engine/governmentEngine';
import { CharacterCreator } from './components/CharacterCreator';
import { TopStatusBar } from './components/TopStatusBar';
import { NotificationCenterModal } from './components/NotificationCenterModal';
import { PhoneAppId, SmartphoneOverlay } from './components/SmartphoneOverlay';
import {
  FloatingCashPopup,
  GameFeedbackOverlay,
  GameToast,
} from './components/GameFeedbackOverlay';
import { HomeScreenView } from './components/views/HomeScreenView';
import { ProfileView } from './components/views/ProfileView';
import { MapView } from './components/views/MapView';
import { EducationView } from './components/views/EducationView';
import { MoMoView } from './components/views/MoMoView';
import { BankView } from './components/views/BankView';
import { LifestyleFoodView } from './components/views/LifestyleFoodView';
import { WorkBusinessView } from './components/views/WorkBusinessView';
import { IndustriesView } from './components/views/IndustriesView';
import { AssetsBoutiqueView } from './components/views/AssetsBoutiqueView';
import { SocialCityView } from './components/views/SocialCityView';
import { SocialRelationsView } from './components/views/SocialRelationsView';
import { SocialMediaGistView } from './components/views/SocialMediaGistView';
import { PhoneAppsView } from './components/views/PhoneAppsView';

export default function App() {
  const [state, setState] = useState<GameState | null>(() => loadSavedGameState());
  const [activeSection, setActiveSection] = useState<'home' | 'map' | 'bank' | 'profile'>('home');
  const [phoneOpen, setPhoneOpen] = useState(false);
  const [phoneActiveApp, setPhoneActiveApp] = useState<PhoneAppId | null>(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [activeChatNpcId, setActiveChatNpcId] = useState<string | null>(null);
  const [cashPopups, setCashPopups] = useState<FloatingCashPopup[]>([]);
  const [toasts, setToasts] = useState<GameToast[]>([]);

  const prevLiquidRef = useRef<number | null>(null);
  const seenWorldEventsRef = useRef<Set<string>>(new Set());
  const seenBizEventsRef = useRef<Set<string>>(new Set());
  const seenNotificationsRef = useRef<Set<string>>(new Set());
  const toastInitRef = useRef(false);

  const pushToast = (
    title: string,
    kind: GameToast['kind'] = 'event',
    extra?: {
      body?: string;
      notifType?: GameNotification['type'];
      targetSection?: NavSection;
    }
  ) => {
    const id = uid('toast');
    setToasts((prev) =>
      [
        {
          id,
          title,
          kind,
          body: extra?.body,
          notifType: extra?.notifType,
          targetSection: extra?.targetSection,
        },
        ...prev,
      ].slice(0, 3)
    );
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const navigateTo = (next: NavSection) => {
    if (next === 'home' || next === 'map' || next === 'bank' || next === 'profile') {
      setPhoneOpen(false);
      setPhoneActiveApp(null);
      setActiveSection(next);
      return;
    }
    setPhoneOpen(true);
    setPhoneActiveApp(next as PhoneAppId);
  };

  const handleNavigateMain = (section: 'home' | 'map' | 'bank' | 'profile') => {
    setPhoneOpen(false);
    setPhoneActiveApp(null);
    setActiveSection(section);
  };

  const handleTogglePhone = () => {
    setPhoneOpen((prev) => {
      const next = !prev;
      if (!next) {
        setPhoneActiveApp(null);
      }
      return next;
    });
  };

  const handleOpenPhoneApp = (app: PhoneAppId | null) => {
    setPhoneOpen(true);
    setPhoneActiveApp(app);
  };

  // Persist to localStorage whenever state updates
  useEffect(() => {
    if (state) {
      saveGameState(state);
    }
  }, [state]);

  // Sync Dark / Light mode class on document root
  useEffect(() => {
    const isDark = state?.uiTheme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
  }, [state?.uiTheme]);

  // Continuous real-time simulation loop (no turn-based/next-day buttons)
  useEffect(() => {
    if (!state?.initialized) return;

    const tick = () => {
      const current = Date.now();
      setNowMs(current);
      setState((prev) => (prev ? advanceWorldState(prev, current) : prev));
    };

    const interval = window.setInterval(tick, 1000);
    const onFocus = () => tick();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') tick();
    };

    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [state?.initialized]);

  // Track live GH₵ income gains for floating "+GH₵" popups and world/in-game notifications
  useEffect(() => {
    if (!state?.initialized) {
      prevLiquidRef.current = null;
      toastInitRef.current = false;
      seenWorldEventsRef.current.clear();
      seenBizEventsRef.current.clear();
      seenNotificationsRef.current.clear();
      return;
    }

    const totalLiquid =
      state.finance.cash + state.finance.momo + state.finance.bank + state.finance.savings;
    if (prevLiquidRef.current !== null) {
      const diff = totalLiquid - prevLiquidRef.current;
      if (diff >= 1) {
        const popupId = uid('cashpop');
        setCashPopups((prev) => [...prev.slice(-3), { id: popupId, amountGhs: Math.round(diff) }]);
        window.setTimeout(() => {
          setCashPopups((prev) => prev.filter((p) => p.id !== popupId));
        }, 1650);
      }
    }
    prevLiquidRef.current = totalLiquid;

    const currentWorldIds = (state.activeWorldEvents || []).map((e) => e.id);
    const currentBizEvents = state.businesses.flatMap((b) => b.pendingEvents || []);
    const currentNotifications = state.notifications || [];

    if (!toastInitRef.current) {
      currentWorldIds.forEach((id) => seenWorldEventsRef.current.add(id));
      currentBizEvents.forEach((ev) => seenBizEventsRef.current.add(ev.id));
      currentNotifications.forEach((n) => seenNotificationsRef.current.add(n.id));
      toastInitRef.current = true;
    } else {
      for (const notif of currentNotifications.slice(0, 6)) {
        if (!seenNotificationsRef.current.has(notif.id)) {
          seenNotificationsRef.current.add(notif.id);
          const kind: GameToast['kind'] =
            notif.type === 'warning'
              ? 'warning'
              : notif.type === 'business' || notif.type === 'industry' || notif.type === 'action'
                ? 'success'
                : 'event';
          pushToast(notif.title, kind, {
            body: notif.body,
            notifType: notif.type,
            targetSection: notif.targetSection,
          });
        }
      }
      for (const ev of state.activeWorldEvents || []) {
        if (!seenWorldEventsRef.current.has(ev.id)) {
          seenWorldEventsRef.current.add(ev.id);
          pushToast(`Accra Alert: ${ev.title}`, 'event', { body: ev.description });
        }
      }
      for (const bev of currentBizEvents) {
        if (!seenBizEventsRef.current.has(bev.id)) {
          seenBizEventsRef.current.add(bev.id);
          pushToast(
            `${bev.businessName}: ${bev.title}`,
            bev.type === 'dishonest_worker' ? 'warning' : 'success',
            { targetSection: 'business' }
          );
        }
      }

      const currentRank = getPlayerRank(
        totalLiquid,
        state.businesses.length,
        state.industries.length
      );
      if (state.lastPlayerRankTitle && currentRank.title !== state.lastPlayerRankTitle) {
        pushToast(`Rank Up! You are now: ${currentRank.title}`, 'success', {
          body: `Level ${currentRank.level} unlocked across Accra!`,
          targetSection: 'profile',
        });
        setState((prev) =>
          prev
            ? {
                ...prev,
                lastPlayerRankTitle: currentRank.title,
                notifications: [
                  {
                    id: uid('notif'),
                    title: `Rank Up: ${currentRank.title}`,
                    body: `Your Accra status rose to Level ${currentRank.level}!`,
                    type: 'action' as const,
                    timestamp: Date.now(),
                    gameTimeLabel: formatGameTime(prev.gameTimeMinutes).dayTimeLabel,
                    read: false,
                    targetSection: 'profile' as const,
                  },
                  ...(prev.notifications || []),
                ].slice(0, 40),
              }
            : prev
        );
      } else if (!state.lastPlayerRankTitle) {
        setState((prev) => (prev ? { ...prev, lastPlayerRankTitle: currentRank.title } : prev));
      }
    }
  }, [state]);

  const handleCreateCharacter = (profile: CharacterProfile) => {
    const initial = initializeVehicleId(createInitialGameState(profile));
    saveGameState(initial);
    setState(initial);
    setPhoneOpen(false);
    setPhoneActiveApp(null);
    setActiveSection('home');
  };

  if (!state || !state.initialized) {
    return <CharacterCreator onCreate={handleCreateCharacter} />;
  }

  const currentClock = formatGameTime(state.gameTimeMinutes);

  // --- TRAVEL ---
  const handleStartTravel = (
    toId: string,
    quote: TravelQuote,
    paymentMethod: 'cash' | 'momo'
  ) => {
    const now = Date.now();
    const durationMs = quote.realSeconds * 1000;
    const dest = getNeighborhood(toId);

    setState((prev) => {
      if (!prev) return prev;
      const finance = { ...prev.finance, transactions: [...prev.finance.transactions] };
      if (quote.fareGhs > 0) {
        if (paymentMethod === 'cash') {
          finance.cash = Math.round((finance.cash - quote.fareGhs) * 100) / 100;
        } else {
          finance.momo = Math.round((finance.momo - quote.fareGhs) * 100) / 100;
        }
        finance.transactions.unshift({
          id: uid('tx'),
          type: 'transport',
          direction: 'out',
          amount: quote.fareGhs,
          fee: 0,
          counterParty: `${quote.label} to ${dest.name}`,
          note: `Transit fare from ${getNeighborhood(prev.currentNeighborhoodId).name}`,
          timestamp: now,
          gameTimeLabel: currentClock.dayTimeLabel,
          method: paymentMethod,
        });
      }
      if (quote.mode === 'ride_hailing') {
        finance.dataMb = Math.max(0, finance.dataMb - 5);
      }

      return {
        ...prev,
        finance,
        activeTravel: {
          fromId: prev.currentNeighborhoodId,
          toId,
          mode: quote.mode,
          startedAtMs: now,
          arrivalAtMs: now + durationMs,
          fareGhs: quote.fareGhs,
          paymentMethod,
          energyDelta: quote.energyDelta,
          hygieneDelta: quote.hygieneDelta,
          mentalDelta: quote.mentalDelta,
        },
      };
    });
  };

  // --- MOMO ---
  const handleSendMoMo = (recipientName: string, amount: number, note: string) => {
    const eLevy = amount > 100 ? Math.round(amount * 0.01 * 100) / 100 : 0;
    const total = amount + eLevy;
    if (state.finance.momo < total) {
      return { ok: false, message: `Insufficient MoMo balance. Need ${formatGhs(total)} (incl. E-Levy).` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: {
          ...prev.finance,
          momo: Math.round((prev.finance.momo - total) * 100) / 100,
          transactions: [
            {
              id: uid('tx'),
              type: 'send',
              direction: 'out',
              amount,
              fee: eLevy,
              counterParty: recipientName,
              note,
              timestamp: now,
              gameTimeLabel: currentClock.dayTimeLabel,
              method: 'momo',
            },
            ...prev.finance.transactions,
          ],
        },
      };
    });
    return {
      ok: true,
      message: `Sent ${formatGhs(amount)} to ${recipientName}${eLevy > 0 ? ` (E-Levy ${formatGhs(eLevy)})` : ''}.`,
    };
  };

  const handleRequestMoney = (contactId: string, amount: number) => {
    const contact = state.contacts.find((c) => c.id === contactId);
    if (!contact) return { ok: false, message: 'Select a valid contact.' };
    if (contact.affection < 55) {
      return { ok: false, message: `${contact.name} feels your relationship isn't close enough right now.` };
    }
    const maxCap = contact.wealthTier === 'wealthy' ? 800 : contact.wealthTier === 'middle' ? 250 : 80;
    const granted = Math.min(amount, maxCap);
    const now = Date.now();

    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: {
          ...prev.finance,
          momo: Math.round((prev.finance.momo + granted) * 100) / 100,
          transactions: [
            {
              id: uid('tx'),
              type: 'receive',
              direction: 'in',
              amount: granted,
              fee: 0,
              counterParty: contact.name,
              note: `MoMo support from ${contact.relation}`,
              timestamp: now,
              gameTimeLabel: currentClock.dayTimeLabel,
              method: 'momo',
            },
            ...prev.finance.transactions,
          ],
        },
        contacts: prev.contacts.map((c) =>
          c.id === contactId ? { ...c, affection: clamp(c.affection - 5, 10, 100) } : c
        ),
      };
    });
    return { ok: true, message: `${contact.name} sent ${formatGhs(granted)} to your MoMo!` };
  };

  const handleBuyAirtimeOrData = (kind: 'airtime' | 'data', amountGhs: number, dataMb = 0) => {
    if (state.finance.momo < amountGhs) {
      return { ok: false, message: 'Insufficient MoMo balance.' };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: {
          ...prev.finance,
          momo: Math.round((prev.finance.momo - amountGhs) * 100) / 100,
          airtimeGhs: kind === 'airtime' ? prev.finance.airtimeGhs + amountGhs : prev.finance.airtimeGhs,
          dataMb: kind === 'data' ? prev.finance.dataMb + dataMb : prev.finance.dataMb,
          transactions: [
            {
              id: uid('tx'),
              type: kind,
              direction: 'out',
              amount: amountGhs,
              fee: 0,
              counterParty: kind === 'airtime' ? 'MoMo Airtime' : 'MoMo Data Bundle',
              note: kind === 'airtime' ? `Recharged ${formatGhs(amountGhs)} airtime` : `Bought ${dataMb} MB data`,
              timestamp: now,
              gameTimeLabel: currentClock.dayTimeLabel,
              method: 'momo',
            },
            ...prev.finance.transactions,
          ],
        },
      };
    });
    return {
      ok: true,
      message: kind === 'airtime' ? `Recharged ${formatGhs(amountGhs)} airtime.` : `Activated ${dataMb} MB data bundle.`,
    };
  };

  const handlePayUtility = (billType: 'ecg' | 'water' | 'rent', amountGhs: number) => {
    if (amountGhs <= 0) return { ok: false, message: 'Nothing due.' };
    if (state.finance.momo < amountGhs) return { ok: false, message: 'Insufficient MoMo balance.' };
    const now = Date.now();

    setState((prev) => {
      if (!prev) return prev;
      const finance = { ...prev.finance };
      const residence = { ...prev.residence };
      finance.momo = Math.round((finance.momo - amountGhs) * 100) / 100;

      if (billType === 'ecg') {
        finance.ecgPrepaidUnits += Math.round(amountGhs * 0.9);
      } else if (billType === 'water') {
        finance.waterBillDueGhs = Math.max(0, finance.waterBillDueGhs - amountGhs);
      } else if (billType === 'rent') {
        residence.rentNextDueGameMinutes = (residence.rentNextDueGameMinutes || prev.gameTimeMinutes) + 720;
      }

      finance.transactions = [
        {
          id: uid('tx'),
          type: 'utility',
          direction: 'out',
          amount: amountGhs,
          fee: 0,
          counterParty:
            billType === 'ecg' ? 'ECG Prepaid' : billType === 'water' ? 'GWCL Water' : 'Landlord Rent',
          note: `Paid ${billType.toUpperCase()} bill`,
          timestamp: now,
          gameTimeLabel: currentClock.dayTimeLabel,
          method: 'momo',
        },
        ...finance.transactions,
      ];

      return { ...prev, finance, residence };
    });

    return { ok: true, message: `Paid ${formatGhs(amountGhs)} via MoMo.` };
  };

  // --- BANK ---
  const handleBankTransfer = (
    action: 'deposit_cash' | 'withdraw_cash' | 'momo_to_bank' | 'bank_to_momo' | 'to_savings' | 'from_savings',
    amount: number
  ) => {
    const f = state.finance;
    if (action === 'deposit_cash' && f.cash < amount) return { ok: false, message: 'Not enough Physical Cash.' };
    if (action === 'withdraw_cash' && f.bank < amount) return { ok: false, message: 'Insufficient Bank balance.' };
    if (action === 'momo_to_bank' && f.momo < amount) return { ok: false, message: 'Insufficient MoMo balance.' };
    if (action === 'bank_to_momo' && f.bank < amount) return { ok: false, message: 'Insufficient Bank balance.' };
    if (action === 'to_savings' && f.bank < amount) return { ok: false, message: 'Insufficient Bank balance.' };
    if (action === 'from_savings' && f.savings < amount) return { ok: false, message: 'Insufficient Savings balance.' };

    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      if (action === 'deposit_cash') {
        fin.cash -= amount;
        fin.bank += amount;
      } else if (action === 'withdraw_cash') {
        fin.bank -= amount;
        fin.cash += amount;
      } else if (action === 'momo_to_bank') {
        fin.momo -= amount;
        fin.bank += amount;
      } else if (action === 'bank_to_momo') {
        fin.bank -= amount;
        fin.momo += amount;
      } else if (action === 'to_savings') {
        fin.bank -= amount;
        fin.savings += amount;
      } else if (action === 'from_savings') {
        fin.savings -= amount;
        fin.bank += amount;
      }

      fin.cash = Math.round(fin.cash * 100) / 100;
      fin.momo = Math.round(fin.momo * 100) / 100;
      fin.bank = Math.round(fin.bank * 100) / 100;
      fin.savings = Math.round(fin.savings * 100) / 100;

      fin.transactions.unshift({
        id: uid('tx'),
        type: 'bank',
        direction: action === 'bank_to_momo' ? 'in' : 'out',
        amount,
        fee: 0,
        counterParty: 'Accra Bank Transfer',
        note: action.replace(/_/g, ' '),
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'bank',
      });

      return { ...prev, finance: fin };
    });
    return { ok: true, message: `Completed transfer of ${formatGhs(amount)}.` };
  };

  const handleInvest = (productId: string, amount: number) => {
    const prod = INVESTMENT_PRODUCTS.find((p) => p.id === productId);
    if (!prod) return { ok: false, message: 'Product unavailable.' };
    if (state.finance.bank < amount) return { ok: false, message: 'Insufficient Bank Checking balance.' };

    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: {
          ...prev.finance,
          bank: Math.round((prev.finance.bank - amount) * 100) / 100,
          investments: [
            ...prev.finance.investments,
            {
              id: uid('inv'),
              productId: prod.id,
              name: prod.name,
              amountInvested: amount,
              accruedReturn: 0,
              annualRatePercent: prod.annualRatePercent,
              startedAtGameMinutes: prev.gameTimeMinutes,
            },
          ],
        },
      };
    });
    return { ok: true, message: `Invested ${formatGhs(amount)} in ${prod.name}.` };
  };

  const handleRedeemInvestment = (holdingId: string) => {
    const holding = state.finance.investments.find((i) => i.id === holdingId);
    if (!holding) return { ok: false, message: 'Investment not found.' };
    const total = Math.round((holding.amountInvested + holding.accruedReturn) * 100) / 100;
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: {
          ...prev.finance,
          bank: Math.round((prev.finance.bank + total) * 100) / 100,
          investments: prev.finance.investments.filter((i) => i.id !== holdingId),
        },
      };
    });
    return { ok: true, message: `Redeemed ${formatGhs(total)} to Bank Checking.` };
  };

  const handleApplyLoan = (loanProductId: string) => {
    const lp = LOAN_PRODUCTS.find((l) => l.id === loanProductId);
    if (!lp) return { ok: false, message: 'Loan product unavailable.' };
    if (state.finance.creditScore < lp.minCreditScore) {
      return { ok: false, message: `Need credit score ${lp.minCreditScore}+.` };
    }
    const totalRepay = Math.round(lp.amountGhs * (1 + lp.interestRatePercent / 100) * 100) / 100;
    const installment = Math.round((totalRepay / lp.installments) * 100) / 100;

    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: {
          ...prev.finance,
          bank: Math.round((prev.finance.bank + lp.amountGhs) * 100) / 100,
          loans: [
            ...prev.finance.loans,
            {
              id: uid('loan'),
              lenderName: lp.lenderName,
              principal: lp.amountGhs,
              remaining: totalRepay,
              interestRatePercent: lp.interestRatePercent,
              installmentAmount: installment,
              nextDueGameMinutes: prev.gameTimeMinutes + 240,
              intervalGameMinutes: 240,
              overdueCount: 0,
              status: 'active',
            },
          ],
        },
      };
    });
    return { ok: true, message: `Disbursed ${formatGhs(lp.amountGhs)} to your Bank Account.` };
  };

  const handleRepayLoan = (loanId: string, amount: number) => {
    const loan = state.finance.loans.find((l) => l.id === loanId);
    if (!loan) return { ok: false, message: 'Loan not found.' };
    const pay = Math.min(loan.remaining, amount);
    if (state.finance.bank < pay && state.finance.momo < pay) {
      return { ok: false, message: `Need ${formatGhs(pay)} in Bank or MoMo.` };
    }
    const useBank = state.finance.bank >= pay;
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      if (useBank) fin.bank = Math.round((fin.bank - pay) * 100) / 100;
      else fin.momo = Math.round((fin.momo - pay) * 100) / 100;

      fin.creditScore = clamp(fin.creditScore + 10, 300, 850);
      fin.loans = fin.loans.map((l) => {
        if (l.id !== loanId) return l;
        const rem = Math.max(0, Math.round((l.remaining - pay) * 100) / 100);
        return {
          ...l,
          remaining: rem,
          status: rem <= 0 ? 'paid' : 'active',
        };
      });
      return { ...prev, finance: fin };
    });
    return { ok: true, message: `Repaid ${formatGhs(pay)} on loan.` };
  };

  // --- FOOD, GYM, PHARMACY, HOSPITAL ---
  const chargeWallet = (
    method: 'cash' | 'momo',
    amount: number,
    counterParty: string,
    note: string
  ): boolean => {
    if (amount <= 0) return true;
    const bal = method === 'cash' ? state.finance.cash : state.finance.momo;
    if (bal < amount) return false;
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      if (method === 'cash') fin.cash = Math.round((fin.cash - amount) * 100) / 100;
      else fin.momo = Math.round((fin.momo - amount) * 100) / 100;
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'merchant',
        direction: 'out',
        amount,
        fee: 0,
        counterParty,
        note,
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method,
      });
      return { ...prev, finance: fin };
    });
    return true;
  };

  const handleBuyFood = (foodId: string, method: 'cash' | 'momo') => {
    if (state.activeActivity || state.activeTravel) {
      return { ok: false, message: 'Finish your current activity or travel before dining.' };
    }
    const item = FOOD_CATALOG.find((f) => f.id === foodId);
    if (!item) return { ok: false, message: 'Meal unavailable.' };
    const hood = getNeighborhood(state.currentNeighborhoodId);
    const price = Math.max(5, Math.round(item.basePriceGhs * hood.foodMultiplier));
    if (!chargeWallet(method, price, item.vendorType, `Bought ${item.name}`)) {
      return { ok: false, message: `Insufficient ${method} balance (${formatGhs(price)}).` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        activeActivity: {
          type: 'eat',
          label: `Eating ${item.name}`,
          startedAtMs: now,
          endsAtMs: now + 5000,
          payloadId: item.id,
        },
      };
    });
    return { ok: true, message: `Serving ${item.name} in ${hood.name} (5s)...` };
  };

  const handleDoGym = (gymId: string, method: 'cash' | 'momo') => {
    if (state.activeActivity || state.activeTravel) {
      return { ok: false, message: 'Finish your current activity or travel before training.' };
    }
    const gym = GYM_CATALOG.find((g) => g.id === gymId);
    if (!gym) return { ok: false, message: 'Gym unavailable.' };
    if (state.needs.energy < gym.energyCost) {
      return { ok: false, message: 'Too tired to train! Eat or rest at home first.' };
    }
    const hood = getNeighborhood(state.currentNeighborhoodId);
    const price = gym.basePriceGhs === 0 ? 0 : Math.round(gym.basePriceGhs * hood.foodMultiplier);
    if (price > 0 && !chargeWallet(method, price, hood.gymName, gym.name)) {
      return { ok: false, message: `Insufficient ${method} balance (${formatGhs(price)}).` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        needs: {
          ...prev.needs,
          energy: clamp(prev.needs.energy - gym.energyCost),
        },
        activeActivity: {
          type: 'gym',
          label: `${gym.name} · ${hood.gymName}`,
          startedAtMs: now,
          endsAtMs: now + 15000,
          payloadId: gym.id,
        },
      };
    });
    return { ok: true, message: `Training at ${hood.gymName} (15s)...` };
  };

  const handleBuyPharmacy = (itemId: string, method: 'cash' | 'momo') => {
    const med = PHARMACY_CATALOG.find((m) => m.id === itemId);
    if (!med) return { ok: false, message: 'Item unavailable.' };
    const hood = getNeighborhood(state.currentNeighborhoodId);
    const price = Math.round(med.basePriceGhs * (0.85 + hood.foodMultiplier * 0.15));
    if (!chargeWallet(method, price, 'Accra Pharmacy', med.name)) {
      return { ok: false, message: `Insufficient ${method} balance.` };
    }
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        needs: {
          ...prev.needs,
          health: clamp(prev.needs.health + med.healthGain),
          hygiene: clamp(prev.needs.hygiene + med.hygieneGain),
          energy: clamp(prev.needs.energy + med.energyGain),
          mentalWellbeing: clamp(prev.needs.mentalWellbeing + med.mentalGain),
        },
      };
    });
    return { ok: true, message: `Used ${med.name}.` };
  };

  const handleVisitHospital = (serviceId: string, method: 'cash' | 'momo') => {
    if (state.activeActivity || state.activeTravel) {
      return { ok: false, message: 'Finish your current activity or travel first.' };
    }
    const svc = HOSPITAL_CATALOG.find((h) => h.id === serviceId);
    if (!svc) return { ok: false, message: 'Service unavailable.' };
    const hood = getNeighborhood(state.currentNeighborhoodId);
    const raw = Math.round(svc.basePriceGhs * (0.8 + hood.foodMultiplier * 0.25));
    const price = state.government.nhisActive ? Math.round(raw * 0.5) : raw;

    if (!chargeWallet(method, price, hood.hospitalName, svc.name)) {
      return { ok: false, message: `Insufficient ${method} balance (${formatGhs(price)}).` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        activeActivity: {
          type: 'hospital',
          label: `${svc.name} · ${hood.hospitalName}`,
          startedAtMs: now,
          endsAtMs: now + 25000,
          payloadId: svc.id,
        },
      };
    });
    return { ok: true, message: `Receiving treatment at ${hood.hospitalName} (25s)...` };
  };

  // --- EDUCATION ---
  const handleEnrollEducation = (programId: string, withHostel: boolean) => {
    const prog = EDUCATION_PROGRAMS.find((p) => p.id === programId);
    if (!prog) return { ok: false, message: 'Program not found.' };
    if (state.education.enrolledProgramId) {
      return { ok: false, message: 'Complete your current academic program first.' };
    }
    if (state.education.graduatedPrograms.includes(prog.id)) {
      return { ok: false, message: `You already hold ${prog.title}.` };
    }
    if (prog.prerequisite && !state.education.completedDegrees.includes(prog.prerequisite)) {
      return { ok: false, message: `Requires ${prog.prerequisite.toUpperCase()} qualification first.` };
    }
    const totalFee = prog.tuitionGhs + (withHostel ? prog.hostelFeePerCycleGhs : 0);
    if (state.finance.bank + state.finance.momo < totalFee) {
      return { ok: false, message: `Need ${formatGhs(totalFee)} combined in Bank or MoMo.` };
    }

    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      let rem = totalFee;
      if (fin.bank >= rem) fin.bank -= rem;
      else {
        rem -= fin.bank;
        fin.bank = 0;
        fin.momo -= rem;
      }
      fin.bank = Math.round(fin.bank * 100) / 100;
      fin.momo = Math.round(fin.momo * 100) / 100;
      return {
        ...prev,
        finance: fin,
        education: {
          ...prev.education,
          enrolledProgramId: prog.id,
          hostelActive: withHostel,
          hostelNextDueGameMinutes: withHostel ? prev.gameTimeMinutes + 720 : null,
          lecturesCompleted: 0,
        },
      };
    });
    return {
      ok: true,
      message: `Admitted to ${prog.institution}${withHostel ? ' with campus hostel!' : '!'}`,
    };
  };

  const handleAttendLecture = () => {
    const prog = state.education.enrolledProgramId
      ? EDUCATION_PROGRAMS.find((p) => p.id === state.education.enrolledProgramId)
      : null;
    if (!prog) return { ok: false, message: 'Not currently enrolled.' };
    if (state.activeActivity || state.activeTravel) return { ok: false, message: 'Finish your current activity or travel first.' };
    if (state.education.lecturesCompleted >= prog.lecturesRequired) {
      return { ok: false, message: 'All lectures completed! Register for your final exam.' };
    }
    if (state.needs.energy < 12) return { ok: false, message: 'Too tired for lectures! Rest or eat first.' };

    const now = Date.now();
    setState((prev) =>
      prev
        ? {
            ...prev,
            needs: { ...prev.needs, energy: clamp(prev.needs.energy - 12) },
            activeActivity: {
              type: 'lecture',
              label: `Lecture: ${prog.title}`,
              startedAtMs: now,
              endsAtMs: now + 10000,
              educationProgramId: prog.id,
            },
          }
        : prev
    );
    return { ok: true, message: `Attending live lecture at ${prog.institution}...` };
  };

  const handleSitExam = () => {
    const prog = state.education.enrolledProgramId
      ? EDUCATION_PROGRAMS.find((p) => p.id === state.education.enrolledProgramId)
      : null;
    if (!prog) return { ok: false, message: 'Not currently enrolled.' };
    if (state.activeActivity || state.activeTravel) return { ok: false, message: 'Finish your current activity or travel first.' };
    if (state.education.lecturesCompleted < prog.lecturesRequired) {
      return { ok: false, message: 'Finish all required lectures before sitting the exam.' };
    }
    if (state.finance.momo + state.finance.bank < prog.examFeeGhs) {
      return { ok: false, message: `Need ${formatGhs(prog.examFeeGhs)} exam registration fee.` };
    }
    if (state.needs.energy < 16) return { ok: false, message: 'Rest before writing your exam.' };

    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      let rem = prog.examFeeGhs;
      if (fin.momo >= rem) fin.momo -= rem;
      else {
        rem -= fin.momo;
        fin.momo = 0;
        fin.bank -= rem;
      }
      fin.momo = Math.round(fin.momo * 100) / 100;
      fin.bank = Math.round(fin.bank * 100) / 100;
      return {
        ...prev,
        finance: fin,
        needs: { ...prev.needs, energy: clamp(prev.needs.energy - 16) },
        activeActivity: {
          type: 'exam',
          label: `Final Exam: ${prog.title}`,
          startedAtMs: now,
          endsAtMs: now + 14000,
          educationProgramId: prog.id,
        },
      };
    });
    return { ok: true, message: `Writing final exam for ${prog.title}!` };
  };

  const handleToggleHostel = () => {
    const prog = state.education.enrolledProgramId
      ? EDUCATION_PROGRAMS.find((p) => p.id === state.education.enrolledProgramId)
      : null;
    if (!prog) return { ok: false, message: 'Enroll in a program first.' };

    if (!state.education.hostelActive) {
      if (state.finance.momo < prog.hostelFeePerCycleGhs) {
        return { ok: false, message: `Need ${formatGhs(prog.hostelFeePerCycleGhs)} in MoMo for campus hostel.` };
      }
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: {
                ...prev.finance,
                momo: Math.round((prev.finance.momo - prog.hostelFeePerCycleGhs) * 100) / 100,
              },
              education: {
                ...prev.education,
                hostelActive: true,
                hostelNextDueGameMinutes: prev.gameTimeMinutes + 720,
              },
            }
          : prev
      );
      return { ok: true, message: `Checked into ${prog.institution} campus hostel!` };
    }

    setState((prev) =>
      prev
        ? {
            ...prev,
            education: {
              ...prev.education,
              hostelActive: false,
              hostelNextDueGameMinutes: null,
            },
          }
        : prev
    );
    return { ok: true, message: 'Checked out of campus hostel.' };
  };

  // --- CAREERS, JOBS, HUSTLES, BUSINESSES ---
  const handleApplyCareer = (trackId: CareerTrackId) => {
    const track = CAREER_TRACKS.find((t) => t.id === trackId);
    if (!track) return { ok: false, message: 'Career track unavailable.' };
    if (track.requiresTin && !state.government.graTinIssued) {
      return { ok: false, message: 'Requires GRA TIN from Government Office.' };
    }
    if (track.requiresCleanRecord && !state.police.cleanRecord) {
      return { ok: false, message: 'Requires a clean Ghana Police record (clear unpaid fines).' };
    }
    if (track.entryDegree && !state.education.completedDegrees.includes(track.entryDegree)) {
      return { ok: false, message: `Requires ${track.entryDegree.toUpperCase()} qualification from Education.` };
    }
    const entry = track.levels[0];
    if (state.profile.skills[track.primarySkill] < entry.minSkillLevel) {
      return {
        ok: false,
        message: `Requires ${track.primarySkill} skill level ${entry.minSkillLevel}+.`,
      };
    }

    setState((prev) =>
      prev
        ? {
            ...prev,
            career: {
              trackId: track.id,
              level: 1,
              shiftsCompleted: 0,
              performance: 72,
            },
            government:
              track.id === 'politics' && !prev.government.officeTier
                ? activateOfficeTerm(
                    prev.government,
                    'assembly_mayor',
                    null,
                    prev.gameTimeMinutes,
                    currentClock.dayTimeLabel
                  )
                : prev.government,
            profile: {
              ...prev.profile,
              reputation: Math.min(100, prev.profile.reputation + 2),
            },
          }
        : prev
    );
    return { ok: true, message: `Passed interview! Appointed ${entry.title} at ${track.employer}.` };
  };

  const handleWorkCareerShift = () => {
    if (!state.career) return { ok: false, message: 'Apply for a career track first.' };
    if (state.activeActivity || state.activeTravel) return { ok: false, message: 'Finish your current activity or travel first.' };
    const track = CAREER_TRACKS.find((t) => t.id === state.career!.trackId);
    if (!track) return { ok: false, message: 'Career track not found.' };
    const lvl = track.levels.find((l) => l.level === state.career!.level) || track.levels[0];
    if (state.needs.energy < track.energyCost) {
      return { ok: false, message: `Need ${track.energyCost}% Energy for this shift.` };
    }

    const now = Date.now();
    setState((prev) =>
      prev
        ? {
            ...prev,
            needs: { ...prev.needs, energy: clamp(prev.needs.energy - track.energyCost) },
            activeActivity: {
              type: 'work_shift',
              label: `${lvl.title} · ${track.employer}`,
              startedAtMs: now,
              endsAtMs: now + track.shiftDurationGameMinutes * 1000,
              rewardGhs: lvl.shiftPayGhs,
              careerTrackId: track.id,
            },
          }
        : prev
    );
    return { ok: true, message: `On duty as ${lvl.title}! Pay (${formatGhs(lvl.shiftPayGhs)}) sends to MoMo.` };
  };

  const handleRequestPromotion = () => {
    if (!state.career) return { ok: false, message: 'No active career.' };
    const track = CAREER_TRACKS.find((t) => t.id === state.career!.trackId);
    if (!track) return { ok: false, message: 'Career not found.' };
    const curr = track.levels.find((l) => l.level === state.career!.level);
    const next = track.levels.find((l) => l.level === state.career!.level + 1);
    if (!curr || !next) return { ok: false, message: 'Already at the top rank in this career!' };
    if (state.career.shiftsCompleted < curr.shiftsRequiredForPromo) {
      return {
        ok: false,
        message: `Need ${curr.shiftsRequiredForPromo - state.career.shiftsCompleted} more shifts before promotion.`,
      };
    }
    if (state.profile.skills[track.primarySkill] < next.minSkillLevel) {
      return { ok: false, message: `Need ${track.primarySkill} level ${next.minSkillLevel}+.` };
    }
    if (next.requiresDegree && !state.education.completedDegrees.includes(next.requiresDegree)) {
      return { ok: false, message: `Requires ${next.requiresDegree.toUpperCase()} qualification.` };
    }

    const hoodName = getNeighborhood(track.neighborhoodId).name;
    setState((prev) => {
      if (!prev || !prev.career) return prev;
      let nextGov = prev.government;
      if (track.id === 'politics') {
        const mappedTier: GovernmentOfficeTier =
          next.level === 4 ? 'minister' : next.level === 3 ? 'mp' : 'assembly_mayor';
        nextGov = activateOfficeTerm(
          prev.government,
          mappedTier,
          mappedTier === 'minister' ? prev.government.ministryId || 'finance' : null,
          prev.gameTimeMinutes,
          currentClock.dayTimeLabel
        );
      }
      return {
        ...prev,
        career: {
          ...prev.career,
          level: next.level,
          shiftsCompleted: 0,
          performance: clamp(prev.career.performance + 10, 10, 100),
        },
        government: nextGov,
        profile: {
          ...prev.profile,
          reputation: Math.min(100, prev.profile.reputation + 5),
          followers: (prev.profile.followers || 0) + next.level * 18,
        },
        gistPosts:
          next.level >= 3
            ? [
                {
                  id: uid('gist'),
                  headline: `${prev.profile.firstName} ${prev.profile.surname} Promoted to ${next.title}!`,
                  body: `Career milestone at ${track.employer} (${hoodName}) earns cheers across Accra professional circles.`,
                  category: 'Economy',
                  neighborhoodName: hoodName,
                  gameTimeLabel: currentClock.dayTimeLabel,
                  likes: 39,
                  likedByPlayer: false,
                },
                ...prev.gistPosts,
              ]
            : prev.gistPosts,
      };
    });
    return { ok: true, message: `Promoted to ${next.title} (${formatGhs(next.shiftPayGhs)}/shift)!` };
  };

  const handleStartJobShift = (jobId: string) => {
    const job = JOBS_CATALOG.find((j) => j.id === jobId);
    if (!job) return { ok: false, message: 'Job not found.' };
    if (state.activeActivity || state.activeTravel) return { ok: false, message: 'Finish your current activity or travel first.' };
    if (state.needs.energy < job.energyCost) {
      return { ok: false, message: 'Not enough Energy for this shift.' };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        currentJobId: job.id,
        needs: { ...prev.needs, energy: clamp(prev.needs.energy - job.energyCost) },
        activeActivity: {
          type: 'work_shift',
          label: `${job.title} (${job.employer})`,
          startedAtMs: now,
          endsAtMs: now + job.shiftDurationGameMinutes * 1000,
          rewardGhs: job.shiftPayGhs,
        },
      };
    });
    return { ok: true, message: `Clocked in at ${job.employer}. Salary pays to MoMo when shift ends.` };
  };

  const handleDoHustle = (hustleId: string) => {
    const h = HUSTLES_CATALOG.find((x) => x.id === hustleId);
    if (!h) return { ok: false, message: 'Hustle unavailable.' };
    if (state.needs.energy < h.energyCost) {
      return { ok: false, message: 'Not enough Energy. Eat or sleep first.' };
    }
    if (h.requiresDataMb && state.finance.dataMb < h.requiresDataMb) {
      return { ok: false, message: `Need ${h.requiresDataMb} MB data bundle on MoMo.` };
    }
    const capital = h.capitalRequiredGhs || 0;
    if (capital > 0 && state.finance.momo < capital) {
      return { ok: false, message: `Need ${formatGhs(capital)} upfront stock capital in MoMo.` };
    }

    const hood = getNeighborhood(state.currentNeighborhoodId);
    const festivalBoost = (state.activeWorldEvents || []).reduce((acc, ev) => acc * ev.hustleModifier, 1);
    const hasDeliveryVeh = h.id === 'parcel_delivery' && state.vehicles.some((v) => v.category !== 'bicycle');
    const vehicleBonus = hasDeliveryVeh ? 1.25 : 1;
    const raw = h.payoutMin + Math.random() * (h.payoutMax - h.payoutMin);
    const streetBonus = 1 + state.profile.skills.streetSmarts * 0.05;
    const payout = Math.round(raw * hood.hustleMultiplier * streetBonus * festivalBoost * vehicleBonus);
    const now = Date.now();

    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        needs: {
          ...prev.needs,
          energy: clamp(prev.needs.energy - h.energyCost),
          hygiene: clamp(prev.needs.hygiene - h.hygieneCost),
        },
        finance: {
          ...prev.finance,
          momo: Math.round((prev.finance.momo - capital + payout) * 100) / 100,
          dataMb: h.requiresDataMb ? Math.max(0, prev.finance.dataMb - h.requiresDataMb) : prev.finance.dataMb,
          transactions: [
            {
              id: uid('tx'),
              type: 'receive',
              direction: 'in',
              amount: payout,
              fee: 0,
              counterParty: h.title,
              note: `Hustle payout in ${hood.name}${capital > 0 ? ` (after GH₵ ${capital} stock)` : ''}`,
              timestamp: now,
              gameTimeLabel: currentClock.dayTimeLabel,
              method: 'momo',
            },
            ...prev.finance.transactions,
          ],
        },
        hustleCooldowns: {
          ...prev.hustleCooldowns,
          [h.id]: prev.gameTimeMinutes + h.cooldownGameMinutes,
        },
        profile: {
          ...prev.profile,
          skills: {
            ...prev.profile.skills,
            streetSmarts: Math.min(10, prev.profile.skills.streetSmarts + (Math.random() < 0.25 ? 1 : 0)),
          },
        },
      };
    });
    return { ok: true, message: `Earned ${formatGhs(payout)} via ${h.title}!` };
  };

  const handleLaunchBusiness = (templateId: string, customName: string, buyPremises: boolean) => {
    const tpl = BUSINESS_CATALOG.find((b) => b.id === templateId);
    if (!tpl) return { ok: false, message: 'Business template unavailable.' };
    if (tpl.requiresTin && !state.government.graTinIssued) {
      return { ok: false, message: 'Requires GRA TIN from Government Office.' };
    }
    if (tpl.requiresBusinessReg && !state.government.businessRegIssued) {
      return { ok: false, message: 'Requires RGD Business Registration Certificate.' };
    }
    const totalCost = tpl.startupCostGhs + (buyPremises ? tpl.premisesBuyExtraGhs : 0);
    if (state.finance.bank + state.finance.momo < totalCost) {
      return { ok: false, message: `Need ${formatGhs(totalCost)} in Bank or MoMo.` };
    }
    const hood = getNeighborhood(state.currentNeighborhoodId);
    const bizName = customName.trim() || `${state.profile.firstName}'s ${tpl.name}`;

    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      let remainingCost = totalCost;
      if (fin.bank >= remainingCost) {
        fin.bank -= remainingCost;
      } else {
        remainingCost -= fin.bank;
        fin.bank = 0;
        fin.momo -= remainingCost;
      }
      fin.bank = Math.round(fin.bank * 100) / 100;
      fin.momo = Math.round(fin.momo * 100) / 100;

      return {
        ...prev,
        finance: fin,
        businesses: [
          ...prev.businesses,
          {
            id: uid('biz'),
            templateId: tpl.id,
            name: bizName,
            neighborhoodId: prev.currentNeighborhoodId,
            branches: [prev.currentNeighborhoodId],
            ownsPremises: buyPremises,
            pricingTier: 'fair',
            employees: [],
            applicants: generateBusinessApplicants(prev.livingNpcs, [], 5),
            pendingEvents: [],
            level: 1,
            stockHealth: 100,
            hourlyGrossGhs: tpl.hourlyGrossGhs,
            hourlyUpkeepGhs: tpl.hourlyUpkeepGhs,
            hourlyPremisesRentGhs: buyPremises ? 0 : tpl.hourlyPremisesRentGhs,
            cycleDurationGameMinutes: tpl.cycleDurationGameMinutes,
            cycleProgressGameMinutes: 0,
            lastCyclePayoutGhs: 0,
            totalEarnedGhs: 0,
            lastPayoutGameMinutes: prev.gameTimeMinutes,
          },
        ],
        profile: {
          ...prev.profile,
          reputation: Math.min(100, prev.profile.reputation + 4),
          followers: (prev.profile.followers || 0) + 35,
        },
        gistPosts: [
          {
            id: uid('gist'),
            headline: `${prev.profile.firstName} ${prev.profile.surname} Opens "${bizName}" in ${hood.name}`,
            body: `Accra business watchers noted the grand opening of ${bizName} (${tpl.name}) in ${hood.name}, expanding local employment and MoMo trade.`,
            category: 'Economy',
            neighborhoodName: hood.name,
            gameTimeLabel: currentClock.dayTimeLabel,
            likes: 18,
            likedByPlayer: false,
          },
          ...prev.gistPosts,
        ],
      };
    });
    return { ok: true, message: `Launched ${bizName} in ${hood.name}! Earning passive MoMo now.` };
  };

  const handleManageBusiness = (
    bizId: string,
    action: 'restock' | 'upgrade' | 'open_branch' | 'buy_premises' | 'set_pricing' | 'rename',
    payload?: string
  ) => {
    const biz = state.businesses.find((b) => b.id === bizId);
    if (!biz) return { ok: false, message: 'Business not found.' };
    const tpl = BUSINESS_CATALOG.find((t) => t.id === biz.templateId);

    if (action === 'set_pricing' && payload) {
      const tier = payload as 'budget' | 'fair' | 'premium';
      setState((prev) =>
        prev
          ? {
              ...prev,
              businesses: prev.businesses.map((b) =>
                b.id === bizId ? { ...b, pricingTier: tier } : b
              ),
            }
          : prev
      );
      return { ok: true, message: `${biz.name} pricing set to ${tier.toUpperCase()}.` };
    }

    if (action === 'rename' && payload) {
      const clean = payload.trim();
      if (!clean) return { ok: false, message: 'Enter a valid business name.' };
      setState((prev) =>
        prev
          ? {
              ...prev,
              businesses: prev.businesses.map((b) => (b.id === bizId ? { ...b, name: clean } : b)),
            }
          : prev
      );
      return { ok: true, message: `Renamed business to ${clean}.` };
    }

    if (action === 'open_branch' && payload) {
      if ((biz.branches || [biz.neighborhoodId]).includes(payload)) {
        return { ok: false, message: 'Branch already exists in that neighborhood.' };
      }
      const branchCost = Math.round((tpl?.startupCostGhs || 1500) * 0.7);
      if (state.finance.bank + state.finance.momo < branchCost) {
        return { ok: false, message: `Need ${formatGhs(branchCost)} combined in Bank/MoMo.` };
      }
      const hoodName = getNeighborhood(payload).name;
      setState((prev) => {
        if (!prev) return prev;
        const fin = { ...prev.finance };
        let rem = branchCost;
        if (fin.bank >= rem) fin.bank -= rem;
        else {
          rem -= fin.bank;
          fin.bank = 0;
          fin.momo -= rem;
        }
        fin.bank = Math.round(fin.bank * 100) / 100;
        fin.momo = Math.round(fin.momo * 100) / 100;
        return {
          ...prev,
          finance: fin,
          businesses: prev.businesses.map((b) =>
            b.id === bizId
              ? { ...b, branches: [...(b.branches || [b.neighborhoodId]), payload] }
              : b
          ),
          profile: {
            ...prev.profile,
            reputation: Math.min(100, prev.profile.reputation + 3),
            followers: (prev.profile.followers || 0) + 25,
          },
          gistPosts: [
            {
              id: uid('gist'),
              headline: `${biz.name} Expands with New Branch in ${hoodName}`,
              body: `${prev.profile.firstName}'s growing Accra brand opened another outlet in ${hoodName}, hiring local talent.`,
              category: 'Economy',
              neighborhoodName: hoodName,
              gameTimeLabel: currentClock.dayTimeLabel,
              likes: 24,
              likedByPlayer: false,
            },
            ...prev.gistPosts,
          ],
        };
      });
      return { ok: true, message: `Opened new ${biz.name} branch in ${hoodName}!` };
    }

    if (action === 'buy_premises') {
      if (biz.ownsPremises) return { ok: false, message: 'Premises already owned.' };
      const deedCost = tpl?.premisesBuyExtraGhs || 2800;
      if (state.finance.bank + state.finance.momo < deedCost) {
        return { ok: false, message: `Need ${formatGhs(deedCost)} combined in Bank/MoMo.` };
      }
      setState((prev) => {
        if (!prev) return prev;
        const fin = { ...prev.finance };
        let rem = deedCost;
        if (fin.bank >= rem) fin.bank -= rem;
        else {
          rem -= fin.bank;
          fin.bank = 0;
          fin.momo -= rem;
        }
        fin.bank = Math.round(fin.bank * 100) / 100;
        fin.momo = Math.round(fin.momo * 100) / 100;
        return {
          ...prev,
          finance: fin,
          businesses: prev.businesses.map((b) =>
            b.id === bizId ? { ...b, ownsPremises: true, hourlyPremisesRentGhs: 0 } : b
          ),
        };
      });
      return { ok: true, message: `Purchased commercial deed for ${biz.name}! No more premises rent.` };
    }

    const cost =
      action === 'restock'
        ? Math.max(180, Math.round(biz.hourlyUpkeepGhs * 1.1))
        : biz.level * 2400;
    if (state.finance.momo + state.finance.bank < cost) {
      return { ok: false, message: `Need ${formatGhs(cost)} in MoMo or Bank.` };
    }
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      let rem = cost;
      if (fin.momo >= rem) fin.momo -= rem;
      else {
        rem -= fin.momo;
        fin.momo = 0;
        fin.bank -= rem;
      }
      fin.momo = Math.round(fin.momo * 100) / 100;
      fin.bank = Math.round(fin.bank * 100) / 100;
      return {
        ...prev,
        finance: fin,
        businesses: prev.businesses.map((b) =>
          b.id === bizId
            ? {
                ...b,
                stockHealth: action === 'restock' ? 100 : b.stockHealth,
                level: action === 'upgrade' ? b.level + 1 : b.level,
              }
            : b
        ),
      };
    });
    return {
      ok: true,
      message: action === 'restock' ? `${biz.name} restocked to 100%.` : `${biz.name} upgraded to Level ${biz.level + 1}!`,
    };
  };

  const handleInterviewApplicant = (bizId: string, applicantId: string) => {
    const biz = state.businesses.find((b) => b.id === bizId);
    const app = biz?.applicants?.find((a) => a.id === applicantId);
    if (!biz || !app) return { ok: false, message: 'Applicant not found.' };
    if (app.interviewed) return { ok: false, message: `${app.name} has already been interviewed.` };

    setState((prev) =>
      prev
        ? {
            ...prev,
            businesses: prev.businesses.map((b) =>
              b.id === bizId
                ? {
                    ...b,
                    applicants: (b.applicants || []).map((a) =>
                      a.id === applicantId ? { ...a, interviewed: true } : a
                    ),
                  }
                : b
            ),
          }
        : prev
    );
    return {
      ok: true,
      message: `Interviewed ${app.name}: Honesty ${app.honesty}% revealed & 15% starting wage discount negotiated!`,
    };
  };

  const handleHireApplicant = (bizId: string, applicantId: string, role: BusinessStaffRole) => {
    const biz = state.businesses.find((b) => b.id === bizId);
    const app = biz?.applicants?.find((a) => a.id === applicantId);
    if (!biz || !app) return { ok: false, message: 'Business or applicant not found.' };
    if ((biz.employees || []).some((e) => e.npcId === app.npcId)) {
      return { ok: false, message: `${app.name} already works at ${biz.name}.` };
    }

    const effectiveWage = app.interviewed
      ? Math.max(10, Math.round(app.requestedWageGhs * 0.85))
      : app.requestedWageGhs;
    const signOnFee = effectiveWage * 2;
    if (state.finance.momo < signOnFee) {
      return { ok: false, message: `Need ${formatGhs(signOnFee)} MoMo hiring advance.` };
    }

    setState((prev) =>
      prev
        ? {
            ...prev,
            finance: { ...prev.finance, momo: Math.round((prev.finance.momo - signOnFee) * 100) / 100 },
            businesses: prev.businesses.map((b) => {
              if (b.id !== bizId) return b;
              const nextEmployees = [
                ...(b.employees || []),
                {
                  id: uid('emp'),
                  npcId: app.npcId,
                  name: app.name,
                  gender: app.gender,
                  role,
                  skillLevel: app.skillLevel,
                  starRating: app.starRating,
                  workEthic: app.workEthic,
                  loyalty: app.loyalty,
                  honesty: app.honesty,
                  hourlyWageGhs: effectiveWage,
                  requestedWageGhs: app.requestedWageGhs,
                  bonusTotalGhs: 0,
                },
              ];
              const remainingApplicants = (b.applicants || []).filter((a) => a.id !== applicantId);
              const excluded = [
                ...nextEmployees.map((e) => e.npcId),
                ...remainingApplicants.map((a) => a.npcId),
              ];
              const refill =
                remainingApplicants.length < 3
                  ? generateBusinessApplicants(prev.livingNpcs, excluded, 5 - remainingApplicants.length)
                  : [];
              return {
                ...b,
                employees: nextEmployees,
                applicants: [...remainingApplicants, ...refill],
              };
            }),
            livingNpcs: prev.livingNpcs.map((n) =>
              n.id === app.npcId
                ? {
                    ...n,
                    affection: clamp(n.affection + 15, -100, 100),
                    memories: [`Hired as ${role} at ${biz.name}`, ...n.memories].slice(0, 6),
                  }
                : n
            ),
          }
        : prev
    );
    return {
      ok: true,
      message: `Hired ${app.name} (${app.starRating}★) as ${role} for ${formatGhs(effectiveWage)}/hr!`,
    };
  };

  const handleRefreshApplicants = (bizId: string) => {
    const biz = state.businesses.find((b) => b.id === bizId);
    if (!biz) return { ok: false, message: 'Business not found.' };
    if (state.finance.momo < 30) {
      return { ok: false, message: 'Need GH₵ 30 MoMo to post a new Accra recruitment ad.' };
    }
    setState((prev) =>
      prev
        ? {
            ...prev,
            finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 30) * 100) / 100 },
            businesses: prev.businesses.map((b) =>
              b.id === bizId
                ? {
                    ...b,
                    applicants: generateBusinessApplicants(
                      prev.livingNpcs,
                      (b.employees || []).map((e) => e.npcId),
                      5
                    ),
                  }
                : b
            ),
          }
        : prev
    );
    return { ok: true, message: 'Posted job listing! 5 fresh Accra candidates applied.' };
  };

  const handleManageEmployee = (
    bizId: string,
    empId: string,
    action: 'set_role' | 'raise_wage' | 'cut_wage' | 'bonus' | 'fire',
    payload?: string
  ) => {
    const biz = state.businesses.find((b) => b.id === bizId);
    const emp = biz?.employees.find((e) => e.id === empId);
    if (!biz || !emp) return { ok: false, message: 'Staff member not found.' };

    if (action === 'bonus') {
      if (state.finance.momo < 50) return { ok: false, message: 'Need GH₵ 50 MoMo to pay a staff bonus.' };
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 50) * 100) / 100 },
              businesses: prev.businesses.map((b) =>
                b.id === bizId
                  ? {
                      ...b,
                      employees: b.employees.map((e) =>
                        e.id === empId
                          ? {
                              ...e,
                              loyalty: clamp((e.loyalty ?? 70) + 14, 10, 100),
                              workEthic: clamp((e.workEthic ?? 70) + 5, 25, 100),
                              bonusTotalGhs: (e.bonusTotalGhs ?? 0) + 50,
                            }
                          : e
                      ),
                    }
                  : b
              ),
            }
          : prev
      );
      return { ok: true, message: `Sent GH₵ 50 bonus to ${emp.name}! Loyalty & Work Ethic boosted.` };
    }

    if (action === 'fire') {
      setState((prev) =>
        prev
          ? {
              ...prev,
              businesses: prev.businesses.map((b) =>
                b.id === bizId
                  ? {
                      ...b,
                      employees: b.employees.filter((e) => e.id !== empId),
                      pendingEvents: (b.pendingEvents || []).filter((ev) => ev.employeeId !== empId),
                    }
                  : b
              ),
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === emp.npcId
                  ? {
                      ...n,
                      affection: clamp(n.affection - 20, -100, 100),
                      memories: [`Dismissed from ${biz.name}`, ...n.memories].slice(0, 6),
                    }
                  : n
              ),
            }
          : prev
      );
      return { ok: true, message: `Dismissed ${emp.name} from ${biz.name}.` };
    }

    setState((prev) =>
      prev
        ? {
            ...prev,
            businesses: prev.businesses.map((b) =>
              b.id === bizId
                ? {
                    ...b,
                    employees: b.employees.map((e) => {
                      if (e.id !== empId) return e;
                      if (action === 'set_role' && payload) {
                        return { ...e, role: payload as BusinessStaffRole };
                      }
                      if (action === 'raise_wage') {
                        return {
                          ...e,
                          hourlyWageGhs: e.hourlyWageGhs + 2,
                          loyalty: clamp((e.loyalty ?? 70) + 6, 10, 100),
                        };
                      }
                      if (action === 'cut_wage') {
                        return {
                          ...e,
                          hourlyWageGhs: Math.max(8, e.hourlyWageGhs - 2),
                          loyalty: clamp((e.loyalty ?? 70) - 9, 10, 100),
                        };
                      }
                      return e;
                    }),
                  }
                : b
            ),
          }
        : prev
    );

    if (action === 'set_role' && payload) {
      return { ok: true, message: `Assigned ${emp.name} to ${payload} duties.` };
    }
    return {
      ok: true,
      message:
        action === 'raise_wage'
          ? `Increased ${emp.name}'s pay by +GH₵ 2/hr.`
          : `Reduced ${emp.name}'s pay by -GH₵ 2/hr.`,
    };
  };

  const handleResolveWorkplaceEvent = (
    bizId: string,
    eventId: string,
    choice: 'primary' | 'secondary'
  ) => {
    const biz = state.businesses.find((b) => b.id === bizId);
    const ev = biz?.pendingEvents?.find((e) => e.id === eventId);
    if (!biz || !ev) return { ok: false, message: 'Event already resolved.' };

    if (ev.type === 'manager_boost') {
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: {
                ...prev.finance,
                momo: Math.round((prev.finance.momo + ev.amountGhs) * 100) / 100,
              },
              businesses: prev.businesses.map((b) =>
                b.id === bizId
                  ? {
                      ...b,
                      totalEarnedGhs: Math.round((b.totalEarnedGhs + ev.amountGhs) * 100) / 100,
                      pendingEvents: (b.pendingEvents || []).filter((x) => x.id !== eventId),
                    }
                  : b
              ),
              messages: prev.messages.map((m) =>
                m.workplaceEventPayload?.eventId === eventId
                  ? { ...m, read: true, replies: [], archived: true }
                  : m
              ),
            }
          : prev
      );
      return { ok: true, message: `Collected +${formatGhs(ev.amountGhs)} profit surge from ${ev.employeeName}!` };
    }

    if (ev.type === 'raise_request') {
      const approved = choice === 'primary';
      setState((prev) =>
        prev
          ? {
              ...prev,
              businesses: prev.businesses.map((b) =>
                b.id === bizId
                  ? {
                      ...b,
                      employees: b.employees.map((e) =>
                        e.id === ev.employeeId
                          ? {
                              ...e,
                              hourlyWageGhs: approved ? e.hourlyWageGhs + ev.amountGhs : e.hourlyWageGhs,
                              loyalty: clamp((e.loyalty ?? 70) + (approved ? 15 : -14), 10, 100),
                            }
                          : e
                      ),
                      pendingEvents: (b.pendingEvents || []).filter((x) => x.id !== eventId),
                    }
                  : b
              ),
              messages: prev.messages.map((m) =>
                m.workplaceEventPayload?.eventId === eventId
                  ? { ...m, read: true, replies: [], archived: true }
                  : m
              ),
            }
          : prev
      );
      return {
        ok: true,
        message: approved
          ? `Approved +GH₵ ${ev.amountGhs}/hr raise for ${ev.employeeName}!`
          : `Declined raise for ${ev.employeeName}.`,
      };
    }

    // dishonest_worker
    const fireAndRecover = choice === 'primary';
    setState((prev) =>
      prev
        ? {
            ...prev,
            finance: fireAndRecover
              ? {
                  ...prev.finance,
                  momo: Math.round((prev.finance.momo + ev.amountGhs) * 100) / 100,
                }
              : prev.finance,
            businesses: prev.businesses.map((b) =>
              b.id === bizId
                ? {
                    ...b,
                    employees: fireAndRecover
                      ? b.employees.filter((e) => e.id !== ev.employeeId)
                      : b.employees.map((e) =>
                          e.id === ev.employeeId
                            ? {
                                ...e,
                                hourlyWageGhs: Math.max(8, e.hourlyWageGhs - 3),
                                honesty: clamp((e.honesty ?? 60) + 18, 25, 99),
                              }
                            : e
                        ),
                    pendingEvents: (b.pendingEvents || []).filter((x) => x.id !== eventId),
                  }
                : b
            ),
            messages: prev.messages.map((m) =>
              m.workplaceEventPayload?.eventId === eventId
                ? { ...m, read: true, replies: [], archived: true }
                : m
            ),
          }
        : prev
    );
    return {
      ok: true,
      message: fireAndRecover
        ? `Fired ${ev.employeeName} and recovered ${formatGhs(ev.amountGhs)} to MoMo!`
        : `Docked ${ev.employeeName}'s pay by GH₵ 3/hr and issued a stern warning.`,
    };
  };

  // --- HOUSES, VEHICLES, BOUTIQUE ---
  const handleHomeAction = (action: 'sleep' | 'shower') => {
    if (state.activeActivity || state.activeTravel) {
      return { ok: false, message: 'Finish your current activity or travel first.' };
    }
    if (action === 'shower') {
      setState((prev) =>
        prev
          ? {
              ...prev,
              needs: {
                ...prev.needs,
                hygiene: 100,
                mentalWellbeing: clamp(prev.needs.mentalWellbeing + 6),
              },
            }
          : prev
      );
      return { ok: true, message: 'Showered and refreshed (Hygiene 100%).' };
    }
    const now = Date.now();
    setState((prev) =>
      prev
        ? {
            ...prev,
            activeActivity: {
              type: 'sleep',
              label: 'Resting at home',
              startedAtMs: now,
              endsAtMs: now + 25000,
            },
          }
        : prev
    );
    return { ok: true, message: 'Sleeping at home (25s) — Energy is recovering rapidly.' };
  };

  const handleLeaseOrBuyProperty = (
    propertyId: string,
    action: 'rent' | 'buy' | 'move_in' | 'sell' | 'lease_npc' | 'end_lease'
  ) => {
    const prop = PROPERTY_CATALOG.find((p) => p.id === propertyId);
    if (!prop) return { ok: false, message: 'Property unavailable.' };

    if (action === 'move_in') {
      if (!state.ownedProperties.includes(propertyId)) {
        return { ok: false, message: 'You do not own this property.' };
      }
      setState((prev) =>
        prev
          ? {
              ...prev,
              currentNeighborhoodId: prop.neighborhoodId,
              propertyLeases: (prev.propertyLeases || []).filter((l) => l.propertyId !== propertyId),
              residence: {
                propertyId: prop.id,
                owned: true,
                weeklyRentGhs: 0,
                rentNextDueGameMinutes: null,
                isFamilyHome: false,
              },
            }
          : prev
      );
      return { ok: true, message: `Moved into your owned ${prop.name}!` };
    }

    if (action === 'sell') {
      if (!state.ownedProperties.includes(propertyId)) return { ok: false, message: 'Property not owned.' };
      if (state.residence.propertyId === propertyId) {
        return { ok: false, message: 'Move into another residence before selling your current home.' };
      }
      const salePrice = Math.round(prop.buyPriceGhs * 0.85);
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: {
                ...prev.finance,
                bank: Math.round((prev.finance.bank + salePrice) * 100) / 100,
              },
              ownedProperties: prev.ownedProperties.filter((id) => id !== propertyId),
              propertyLeases: (prev.propertyLeases || []).filter((l) => l.propertyId !== propertyId),
            }
          : prev
      );
      return { ok: true, message: `Sold ${prop.name} for ${formatGhs(salePrice)} (deposited to Bank)!` };
    }

    if (action === 'lease_npc') {
      if (!state.ownedProperties.includes(propertyId)) return { ok: false, message: 'Own property first.' };
      if (state.residence.propertyId === propertyId) {
        return { ok: false, message: 'Move out first before leasing this property to an NPC tenant.' };
      }
      if ((state.propertyLeases || []).some((l) => l.propertyId === propertyId)) {
        return { ok: false, message: 'Already leased to a tenant.' };
      }
      const tenant =
        state.livingNpcs.find(
          (n) => n.group === 'city' && !(state.propertyLeases || []).some((l) => l.tenantNpcId === n.id)
        ) || state.livingNpcs[0];
      const rentPerCycle = Math.round(prop.weeklyRentGhs * 1.1);

      setState((prev) =>
        prev
          ? {
              ...prev,
              propertyLeases: [
                ...(prev.propertyLeases || []),
                {
                  propertyId: prop.id,
                  tenantNpcId: tenant?.id || 'tenant',
                  tenantName: tenant?.name || 'Accra Tenant',
                  rentPerCycleGhs: rentPerCycle,
                  nextDueGameMinutes: prev.gameTimeMinutes + 360,
                  totalCollectedGhs: 0,
                },
              ],
            }
          : prev
      );
      return {
        ok: true,
        message: `Leased ${prop.name} to ${tenant?.name || 'tenant'} for ${formatGhs(rentPerCycle)}/cycle!`,
      };
    }

    if (action === 'end_lease') {
      setState((prev) =>
        prev
          ? {
              ...prev,
              propertyLeases: (prev.propertyLeases || []).filter((l) => l.propertyId !== propertyId),
            }
          : prev
      );
      return { ok: true, message: `Ended tenant lease for ${prop.name}.` };
    }

    const cost = action === 'rent' ? prop.weeklyRentGhs : prop.buyPriceGhs;
    if (state.finance.bank + state.finance.momo < cost) {
      return { ok: false, message: `Need ${formatGhs(cost)} combined in Bank/MoMo.` };
    }

    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      let rem = cost;
      if (fin.bank >= rem) {
        fin.bank -= rem;
      } else {
        rem -= fin.bank;
        fin.bank = 0;
        fin.momo -= rem;
      }
      return {
        ...prev,
        finance: {
          ...fin,
          bank: Math.round(fin.bank * 100) / 100,
          momo: Math.round(fin.momo * 100) / 100,
        },
        currentNeighborhoodId: prop.neighborhoodId,
        residence: {
          propertyId: prop.id,
          owned: action === 'buy',
          weeklyRentGhs: action === 'buy' ? 0 : prop.weeklyRentGhs,
          rentNextDueGameMinutes: action === 'buy' ? null : prev.gameTimeMinutes + 720,
          isFamilyHome: false,
        },
        ownedProperties:
          action === 'buy' && !prev.ownedProperties.includes(prop.id)
            ? [...prev.ownedProperties, prop.id]
            : prev.ownedProperties,
      };
    });
    return {
      ok: true,
      message: action === 'buy' ? `Purchased & moved into ${prop.name}!` : `Rented & moved into ${prop.name}!`,
    };
  };

  const handleBuyFurniture = (furnitureId: string) => {
    const item = FURNITURE_CATALOG.find((f) => f.id === furnitureId);
    if (!item) return { ok: false, message: 'Furniture not found.' };
    if ((state.ownedFurnitureIds || []).includes(item.id)) {
      return { ok: false, message: `Already own ${item.name}.` };
    }
    if (state.finance.bank + state.finance.momo < item.priceGhs) {
      return { ok: false, message: `Need ${formatGhs(item.priceGhs)} in Bank or MoMo.` };
    }

    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      let rem = item.priceGhs;
      if (fin.momo >= rem) fin.momo -= rem;
      else {
        rem -= fin.momo;
        fin.momo = 0;
        fin.bank -= rem;
      }
      fin.momo = Math.round(fin.momo * 100) / 100;
      fin.bank = Math.round(fin.bank * 100) / 100;
      return {
        ...prev,
        finance: fin,
        ownedFurnitureIds: [...(prev.ownedFurnitureIds || []), item.id],
        needs: {
          ...prev.needs,
          mentalWellbeing: clamp(prev.needs.mentalWellbeing + Math.round(item.comfortBonus * 0.5)),
        },
        profile: {
          ...prev.profile,
          reputation: Math.min(100, prev.profile.reputation + Math.round(item.statusBonus * 0.4)),
        },
      };
    });
    return {
      ok: true,
      message: `Delivered ${item.name} (+${item.comfortBonus}% Comfort, +${item.statusBonus} Status)!`,
    };
  };

  const handleBuyVehicle = (optionId: string) => {
    const opt = VEHICLE_CATALOG.find((v) => v.id === optionId);
    if (!opt) return { ok: false, message: 'Vehicle unavailable.' };
    if (state.finance.bank + state.finance.momo < opt.priceGhs) {
      return { ok: false, message: `Need ${formatGhs(opt.priceGhs)} in Bank or MoMo.` };
    }
    const newId = uid('veh');
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      let rem = opt.priceGhs;
      if (fin.bank >= rem) fin.bank -= rem;
      else {
        rem -= fin.bank;
        fin.bank = 0;
        fin.momo -= rem;
      }
      return {
        ...prev,
        finance: {
          ...fin,
          bank: Math.round(fin.bank * 100) / 100,
          momo: Math.round(fin.momo * 100) / 100,
        },
        vehicles: [
          ...prev.vehicles,
          {
            id: newId,
            optionId: opt.id,
            name: opt.name,
            category: opt.category,
            vehicleGroup: opt.vehicleGroup,
            conditionLabel: opt.conditionLabel,
            fuelPercent: 100,
            conditionPercent: opt.initialConditionPercent,
            insured: false,
            assignedDriverNpcId: null,
            assignedDriverName: null,
            driverHourlyWageGhs: 0,
            commercialHourlyGrossGhs: opt.commercialHourlyGrossGhs,
            cycleProgressGameMinutes: 0,
            lastCyclePayoutGhs: 0,
            totalFleetEarnedGhs: 0,
          },
        ],
        activeVehicleId: newId,
      };
    });
    return { ok: true, message: `Purchased ${opt.name} (${opt.conditionLabel})!` };
  };

  const handleMaintainVehicle = (
    vehicleId: string,
    action: 'refuel' | 'repair' | 'insure' | 'activate' | 'assign_driver' | 'remove_driver'
  ) => {
    if (action === 'activate') {
      setState((prev) => (prev ? { ...prev, activeVehicleId: vehicleId } : prev));
      return { ok: true, message: 'Active personal vehicle updated.' };
    }

    if (action === 'assign_driver') {
      const driver =
        state.livingNpcs.find(
          (n) =>
            !state.vehicles.some((v) => v.assignedDriverNpcId === n.id) &&
            n.id !== state.spouseNpcId
        ) || state.livingNpcs[0];
      if (!driver) return { ok: false, message: 'No available drivers in Accra right now.' };

      setState((prev) =>
        prev
          ? {
              ...prev,
              vehicles: prev.vehicles.map((v) =>
                v.id === vehicleId
                  ? {
                      ...v,
                      assignedDriverNpcId: driver.id,
                      assignedDriverName: driver.name,
                      driverHourlyWageGhs: 14,
                    }
                  : v
              ),
            }
          : prev
      );
      return { ok: true, message: `Assigned ${driver.name} to operate fleet sales (GH₵ 14/hr wage).` };
    }

    if (action === 'remove_driver') {
      setState((prev) =>
        prev
          ? {
              ...prev,
              vehicles: prev.vehicles.map((v) =>
                v.id === vehicleId
                  ? {
                      ...v,
                      assignedDriverNpcId: null,
                      assignedDriverName: null,
                      driverHourlyWageGhs: 0,
                    }
                  : v
              ),
            }
          : prev
      );
      return { ok: true, message: 'Recalled vehicle from commercial driver.' };
    }

    const fuelMult = (state.activeWorldEvents || []).reduce((a, e) => a * e.fuelPriceMultiplier, 1);
    const cost = action === 'refuel' ? Math.round(120 * fuelMult) : action === 'repair' ? 180 : 350;
    if (state.finance.momo < cost) return { ok: false, message: `Need ${formatGhs(cost)} in MoMo.` };

    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: { ...prev.finance, momo: Math.round((prev.finance.momo - cost) * 100) / 100 },
        vehicles: prev.vehicles.map((v) =>
          v.id === vehicleId
            ? {
                ...v,
                fuelPercent: action === 'refuel' ? 100 : v.fuelPercent,
                conditionPercent: action === 'repair' ? 100 : v.conditionPercent,
                insured: action === 'insure' ? true : v.insured,
              }
            : v
        ),
      };
    });
    return { ok: true, message: `Vehicle ${action} completed (${formatGhs(cost)}).` };
  };

  const handleBuyOrEquipBoutique = (itemId: string) => {
    const item = BOUTIQUE_CATALOG.find((b) => b.id === itemId);
    if (!item) return { ok: false, message: 'Item unavailable.' };
    if (state.finance.momo < item.priceGhs) return { ok: false, message: 'Insufficient MoMo balance.' };

    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: { ...prev.finance, momo: Math.round((prev.finance.momo - item.priceGhs) * 100) / 100 },
        ownedBoutiqueIds: [...prev.ownedBoutiqueIds, item.id],
        needs: {
          ...prev.needs,
          mentalWellbeing: clamp(prev.needs.mentalWellbeing + item.mentalBoost),
          hygiene: item.category === 'Grooming' ? 100 : prev.needs.hygiene,
        },
        profile: {
          ...prev.profile,
          appearance: item.outfitValue
            ? { ...prev.profile.appearance, outfit: item.outfitValue }
            : prev.profile.appearance,
          skills: {
            ...prev.profile.skills,
            charisma: Math.min(10, prev.profile.skills.charisma + item.charismaBoost),
          },
        },
      };
    });
    return { ok: true, message: `Purchased and equipped ${item.name}!` };
  };

  const handleSetOutfit = (outfit: OutfitType) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            profile: { ...prev.profile, appearance: { ...prev.profile.appearance, outfit } },
          }
        : prev
    );
  };

  // --- LIVING NPCs, DATING, FAMILY, MESSAGING & SOCIAL ---
  const handleNpcAction = (
    npcId: string,
    action:
      | 'meet'
      | 'call'
      | 'hangout'
      | 'gift'
      | 'date'
      | 'propose'
      | 'betray'
      | 'peace'
      | 'argue'
      | 'pitch_biz'
      | 'apologize'
  ) => {
    const npc = state.livingNpcs.find((n) => n.id === npcId);
    if (!npc) return { ok: false, message: 'Person not found.' };

    if (action === 'meet') {
      const hoodName = getNeighborhood(state.currentNeighborhoodId).name;
      const startFriend = state.profile.skills.charisma >= 4 || npc.personality === 'Charismatic';
      const nextAff = clamp(npc.affection + 25, -100, 100);
      const nextRel = startFriend ? 'Friend' : getPromotedRelation({ ...npc, playerRelation: 'Acquaintance' }, nextAff);
      setState((prev) =>
        prev
          ? {
              ...prev,
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === npcId
                  ? {
                      ...n,
                      playerRelation: nextRel,
                      affection: nextAff,
                      trust: clamp(n.trust + 12),
                      memories: [`Met you in ${hoodName} (${n.occupation})`, ...n.memories].slice(0, 6),
                    }
                  : n
              ),
            }
          : prev
      );
      return {
        ok: true,
        message: `Connected with ${npc.name} (${npc.personality} ${npc.occupation}) — now ${nextRel}!`,
      };
    }

    if (action === 'call') {
      if (state.finance.airtimeGhs < 2) return { ok: false, message: 'Need at least GH₵ 2 airtime.' };
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, airtimeGhs: Math.round((prev.finance.airtimeGhs - 2) * 100) / 100 },
              needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing + 4) },
              livingNpcs: prev.livingNpcs.map((n) => {
                if (n.id !== npcId) return n;
                const nextAff = clamp(n.affection + 6, -100, 100);
                return {
                  ...n,
                  affection: nextAff,
                  trust: clamp(n.trust + 4),
                  playerRelation: getPromotedRelation(n, nextAff),
                  memories: [`Had a warm phone catch-up`, ...n.memories].slice(0, 6),
                };
              }),
            }
          : prev
      );
      return { ok: true, message: `Called ${npc.name} (Bond +6%).` };
    }

    if (action === 'hangout') {
      if (state.finance.momo < 35) return { ok: false, message: 'Need GH₵ 35 MoMo.' };
      const nextAffPreview = clamp(npc.affection + 12, -100, 100);
      const promotedRel = getPromotedRelation(npc, nextAffPreview);
      const promotedMsg =
        promotedRel !== npc.playerRelation ? ` You are now ${promotedRel}s!` : '';
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 35) * 100) / 100 },
              needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing + 8) },
              livingNpcs: prev.livingNpcs.map((n) => {
                if (n.id !== npcId) return n;
                const nextAff = clamp(n.affection + 12, -100, 100);
                return {
                  ...n,
                  affection: nextAff,
                  trust: clamp(n.trust + 8),
                  playerRelation: getPromotedRelation(n, nextAff),
                  memories: [`Hung out over drinks & suya`, ...n.memories].slice(0, 6),
                };
              }),
            }
          : prev
      );
      return { ok: true, message: `Hung out with ${npc.name}!${promotedMsg}` };
    }

    if (action === 'gift') {
      if (state.finance.momo < 50) return { ok: false, message: 'Need GH₵ 50 MoMo.' };
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 50) * 100) / 100 },
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === npcId
                  ? {
                      ...n,
                      affection: clamp(n.affection + 15, -100, 100),
                      memories: [`Sent generous GH₵ 50 MoMo gift`, ...n.memories].slice(0, 6),
                    }
                  : n
              ),
            }
          : prev
      );
      return { ok: true, message: `Sent GH₵ 50 MoMo gift to ${npc.name}!` };
    }

    if (action === 'date') {
      if (npc.relationshipStatus === 'Married' && npc.partnerId !== 'player') {
        return { ok: false, message: `${npc.name} is already married and turned down the date.` };
      }
      if (state.finance.momo < 95) return { ok: false, message: 'Need GH₵ 95 MoMo for a proper Accra date.' };
      const hoodName = getNeighborhood(state.currentNeighborhoodId).name;
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 95) * 100) / 100 },
              needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing + 12) },
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === npcId
                  ? {
                      ...n,
                      playerRelation: 'Dating',
                      relationshipStatus: 'Dating',
                      partnerId: 'player',
                      affection: clamp(n.affection + 14, -100, 100),
                      romance: clamp(n.romance + 24, 0, 100),
                      memories: [`Memorable dinner date in ${hoodName}`, ...n.memories].slice(0, 6),
                    }
                  : n
              ),
            }
          : prev
      );
      return { ok: true, message: `Went on a romantic date with ${npc.name} in ${hoodName}!` };
    }

    if (action === 'propose') {
      if (state.spouseNpcId) return { ok: false, message: 'You are already married!' };
      if (state.finance.momo < 450) return { ok: false, message: 'Need GH₵ 450 MoMo for engagement ring & ceremony.' };
      const hoodName = getNeighborhood(state.currentNeighborhoodId).name;
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 450) * 100) / 100 },
              spouseNpcId: npc.id,
              profile: {
                ...prev.profile,
                reputation: Math.min(100, prev.profile.reputation + 8),
                followers: (prev.profile.followers || 0) + 120,
              },
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === npcId
                  ? {
                      ...n,
                      playerRelation: 'Spouse',
                      relationshipStatus: 'Married',
                      partnerId: 'player',
                      affection: 95,
                      romance: 95,
                      memories: [`Said YES to your marriage proposal in ${hoodName}!`, ...n.memories].slice(0, 6),
                    }
                  : n
              ),
              gistPosts: [
                {
                  id: uid('gist'),
                  headline: `Society Wedding: ${prev.profile.firstName} ${prev.profile.surname} Marries ${npc.name}!`,
                  body: `Kente, champagne, and live highlife music lit up ${hoodName} as ${prev.profile.firstName} and ${npc.name} celebrated their union.`,
                  category: 'Society',
                  neighborhoodName: hoodName,
                  gameTimeLabel: currentClock.dayTimeLabel,
                  likes: 94,
                  likedByPlayer: false,
                },
                ...prev.gistPosts,
              ],
            }
          : prev
      );
      return { ok: true, message: `${npc.name} said YES! Congratulations on your marriage!` };
    }

    if (action === 'betray') {
      const hoodName = getNeighborhood(state.currentNeighborhoodId).name;
      setState((prev) =>
        prev
          ? {
              ...prev,
              profile: { ...prev.profile, reputation: Math.max(5, prev.profile.reputation - 6) },
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === npcId
                  ? {
                      ...n,
                      playerRelation: 'Rival',
                      affection: -55,
                      romance: 0,
                      trust: 0,
                      memories: [`You betrayed their trust in ${hoodName}`, ...n.memories].slice(0, 6),
                    }
                  : n
              ),
              gistPosts: [
                {
                  id: uid('gist'),
                  headline: `Accra Feud Brewing Between ${prev.profile.firstName} & ${npc.name}`,
                  body: `Insiders in ${hoodName} say a bitter fallout turned ${npc.name} into an outspoken rival of ${prev.profile.firstName}.`,
                  category: 'Scandal',
                  neighborhoodName: hoodName,
                  gameTimeLabel: currentClock.dayTimeLabel,
                  likes: 51,
                  likedByPlayer: false,
                },
                ...prev.gistPosts,
              ],
            }
          : prev
      );
      return { ok: false, message: `You burned bridges with ${npc.name}. They are now your Rival!` };
    }

    if (action === 'pitch_biz') {
      if (npc.affection < 30 || npc.playerRelation === 'Rival') {
        return { ok: false, message: `${npc.name} does not trust you enough yet for a joint business venture.` };
      }
      const stake =
        npc.wealthTier === 'wealthy' ? 700 : npc.wealthTier === 'middle' ? 350 : 150;
      if (state.finance.momo < stake) {
        return { ok: false, message: `Need ${formatGhs(stake)} MoMo to co-fund a ${npc.occupation} hustle with ${npc.name}.` };
      }
      const baseChance =
        npc.personality === 'Scheming'
          ? 0.52
          : ['Ambitious', 'Loyal', 'Frugal'].includes(npc.personality)
            ? 0.84
            : 0.74;
      const skillBoost = Math.min(0.14, state.profile.skills.businessAcumen * 0.02);
      const success = Math.random() < baseChance + skillBoost;
      const multiplier = success ? (npc.wealthTier === 'wealthy' ? 1.65 : 1.5) : 0.4;
      const payout = Math.round(stake * multiplier);
      const hoodName = getNeighborhood(npc.homeNeighborhoodId).name;
      const now = Date.now();

      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: {
                ...prev.finance,
                momo: Math.round((prev.finance.momo - stake + payout) * 100) / 100,
                transactions: [
                  {
                    id: uid('tx'),
                    type: 'business',
                    direction: success ? 'in' : 'out',
                    amount: success ? payout - stake : stake - payout,
                    fee: 0,
                    counterParty: npc.name,
                    note: `Joint ${npc.occupation} hustle in ${hoodName}`,
                    timestamp: now,
                    gameTimeLabel: currentClock.dayTimeLabel,
                    method: 'momo',
                  },
                  ...prev.finance.transactions,
                ],
              },
              livingNpcs: prev.livingNpcs.map((n) => {
                if (n.id !== npcId) return n;
                const nextAff = clamp(n.affection + (success ? 10 : -14), -100, 100);
                return {
                  ...n,
                  wealthGhs: Math.max(80, n.wealthGhs + (success ? Math.round((payout - stake) * 0.6) : -80)),
                  affection: nextAff,
                  trust: clamp(n.trust + (success ? 10 : -16)),
                  playerRelation: getPromotedRelation(n, nextAff),
                  memories: [
                    success
                      ? `Split profitable GH₵ ${payout} ${npc.occupation} deal`
                      : `Lost money on rough ${hoodName} deal`,
                    ...n.memories,
                  ].slice(0, 6),
                };
              }),
            }
          : prev
      );
      return {
        ok: success,
        message: success
          ? `Joint venture with ${npc.name} paid off! Put in ${formatGhs(stake)} and cleared ${formatGhs(payout)} back!`
          : `Supplier delay in ${hoodName} hit the deal with ${npc.name} — recovered ${formatGhs(payout)} of ${formatGhs(stake)}.`,
      };
    }

    if (action === 'argue') {
      const hoodName = getNeighborhood(state.currentNeighborhoodId).name;
      const nextAffPreview = clamp(npc.affection - 18, -100, 100);
      const becameRival = nextAffPreview <= -20;
      setState((prev) =>
        prev
          ? {
              ...prev,
              needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing - 6) },
              livingNpcs: prev.livingNpcs.map((n) => {
                if (n.id !== npcId) return n;
                const nextAff = clamp(n.affection - 18, -100, 100);
                return {
                  ...n,
                  affection: nextAff,
                  trust: clamp(n.trust - 14),
                  romance: clamp(n.romance - 12),
                  playerRelation: getPromotedRelation(n, nextAff),
                  memories: [`Had a heated argument in ${hoodName}`, ...n.memories].slice(0, 6),
                };
              }),
            }
          : prev
      );
      return {
        ok: false,
        message: becameRival
          ? `Argument turned ugly — ${npc.name} now considers you a Rival!`
          : `Heated disagreement with ${npc.name} in ${hoodName} (Bond -18%).`,
      };
    }

    if (action === 'apologize') {
      const nextAffPreview = clamp(npc.affection + 14, -100, 100);
      const nextRel = getPromotedRelation(npc, nextAffPreview);
      setState((prev) =>
        prev
          ? {
              ...prev,
              livingNpcs: prev.livingNpcs.map((n) => {
                if (n.id !== npcId) return n;
                const nextAff = clamp(n.affection + 14, -100, 100);
                return {
                  ...n,
                  affection: nextAff,
                  trust: clamp(n.trust + 8),
                  playerRelation: getPromotedRelation(n, nextAff),
                  memories: [`Accepted your sincere apology`, ...n.memories].slice(0, 6),
                };
              }),
            }
          : prev
      );
      return {
        ok: true,
        message: `Cleared the air with ${npc.name}! Relationship is now ${nextRel} (Bond +14%).`,
      };
    }

    // peace
    if (state.finance.momo < 100) return { ok: false, message: 'Need GH₵ 100 MoMo to settle the beef.' };
    setState((prev) =>
      prev
        ? {
            ...prev,
            finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 100) * 100) / 100 },
            livingNpcs: prev.livingNpcs.map((n) =>
              n.id === npcId
                ? {
                    ...n,
                    playerRelation: 'Acquaintance',
                    affection: 25,
                    trust: 45,
                    memories: [`Made peace and settled past differences`, ...n.memories].slice(0, 6),
                  }
                : n
            ),
          }
        : prev
    );
    return { ok: true, message: `Settled differences with ${npc.name}.` };
  };

  const handleFamilyAction = (
    action: 'date_spouse' | 'have_child' | 'divorce' | 'pay_child_fee' | 'play_child',
    childId?: string
  ) => {
    const spouse = state.spouseNpcId
      ? state.livingNpcs.find((n) => n.id === state.spouseNpcId)
      : null;

    if (action === 'date_spouse') {
      if (!spouse) return { ok: false, message: 'Not married.' };
      if (state.finance.momo < 120) return { ok: false, message: 'Need GH₵ 120 MoMo.' };
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 120) * 100) / 100 },
              needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing + 14) },
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === spouse.id
                  ? {
                      ...n,
                      affection: clamp(n.affection + 10, -100, 100),
                      romance: clamp(n.romance + 15, 0, 100),
                      memories: [`Special anniversary date night`, ...n.memories].slice(0, 6),
                    }
                  : n
              ),
            }
          : prev
      );
      return { ok: true, message: `Enjoyed a lovely date night with ${spouse.name}!` };
    }

    if (action === 'have_child') {
      if (!spouse) return { ok: false, message: 'Must be married first.' };
      if (state.finance.momo < 350) return { ok: false, message: 'Need GH₵ 350 MoMo for maternity care.' };
      const isBoy = Math.random() < 0.5;
      const boyNames = ['Kofi', 'Kwame', 'Nii', 'Yaw', 'Edem'];
      const girlNames = ['Ama', 'Abena', 'Efya', 'Naana', 'Dzifa'];
      const first = isBoy
        ? boyNames[Math.floor(Math.random() * boyNames.length)]
        : girlNames[Math.floor(Math.random() * girlNames.length)];
      const childName = `${first} ${state.profile.surname}`;
      const hoodName = getNeighborhood(state.currentNeighborhoodId).name;

      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, momo: Math.round((prev.finance.momo - 350) * 100) / 100 },
              children: [
                ...(prev.children || []),
                {
                  id: uid('child'),
                  name: childName,
                  gender: isBoy ? 'Boy' : 'Girl',
                  ageYears: 0.1,
                  happiness: 95,
                  health: 95,
                  schoolFeeDueGhs: 0,
                  otherParentName: spouse.name,
                },
              ],
              gistPosts: [
                {
                  id: uid('gist'),
                  headline: `${prev.profile.firstName} & ${spouse.name} Welcome Baby ${childName}!`,
                  body: `Warm congratulations poured in across ${hoodName} after the couple welcomed their newborn ${isBoy ? 'son' : 'daughter'}.`,
                  category: 'Society',
                  neighborhoodName: hoodName,
                  gameTimeLabel: currentClock.dayTimeLabel,
                  likes: 62,
                  likedByPlayer: false,
                },
                ...prev.gistPosts,
              ],
            }
          : prev
      );
      return { ok: true, message: `Welcome to the world, ${childName}!` };
    }

    if (action === 'divorce') {
      if (!spouse) return { ok: false, message: 'Not married.' };
      const settlement = Math.round((state.finance.bank + state.finance.momo) * 0.25 * 100) / 100;
      const hoodName = getNeighborhood(state.currentNeighborhoodId).name;
      setState((prev) => {
        if (!prev) return prev;
        const fin = { ...prev.finance };
        let rem = settlement;
        if (fin.bank >= rem) fin.bank -= rem;
        else {
          rem -= fin.bank;
          fin.bank = 0;
          fin.momo = Math.max(0, fin.momo - rem);
        }
        return {
          ...prev,
          spouseNpcId: null,
          finance: {
            ...fin,
            bank: Math.round(fin.bank * 100) / 100,
            momo: Math.round(fin.momo * 100) / 100,
          },
          needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing - 18) },
          livingNpcs: prev.livingNpcs.map((n) =>
            n.id === spouse.id
              ? {
                  ...n,
                  playerRelation: 'Ex',
                  relationshipStatus: 'Divorced',
                  partnerId: null,
                  affection: -30,
                  romance: 0,
                  memories: [`Divorced after irreconcilable differences`, ...n.memories].slice(0, 6),
                }
              : n
          ),
          gistPosts: [
            {
              id: uid('gist'),
              headline: `High-Profile Split: ${prev.profile.firstName} & ${spouse.name} Finalize Divorce`,
              body: `Word around ${hoodName} confirms the marriage ended with a ${formatGhs(settlement)} settlement.`,
              category: 'Scandal',
              neighborhoodName: hoodName,
              gameTimeLabel: currentClock.dayTimeLabel,
              likes: 78,
              likedByPlayer: false,
            },
            ...prev.gistPosts,
          ],
        };
      });
      return { ok: true, message: `Divorced ${spouse.name}. Settlement paid: ${formatGhs(settlement)}.` };
    }

    if (action === 'play_child' && childId) {
      setState((prev) =>
        prev
          ? {
              ...prev,
              needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing + 7) },
              children: prev.children.map((ch) =>
                ch.id === childId ? { ...ch, happiness: clamp(ch.happiness + 18) } : ch
              ),
            }
          : prev
      );
      return { ok: true, message: 'Spent joyful quality time with your child!' };
    }

    if (action === 'pay_child_fee' && childId) {
      const ch = state.children.find((c) => c.id === childId);
      if (!ch || ch.schoolFeeDueGhs <= 0) return { ok: false, message: 'No fees due.' };
      if (state.finance.momo < ch.schoolFeeDueGhs) return { ok: false, message: 'Insufficient MoMo.' };
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: {
                ...prev.finance,
                momo: Math.round((prev.finance.momo - ch.schoolFeeDueGhs) * 100) / 100,
              },
              children: prev.children.map((c) =>
                c.id === childId ? { ...c, schoolFeeDueGhs: 0, happiness: clamp(c.happiness + 10) } : c
              ),
            }
          : prev
      );
      return { ok: true, message: `Paid school & care fees for ${ch.name}.` };
    }

    return { ok: false, message: 'Action unavailable.' };
  };

  const handleReplyMessage = (
    msgId: string,
    effect:
      | 'positive'
      | 'ask_help'
      | 'dismiss'
      | 'accept_deal'
      | 'accept_invite'
      | 'workplace_primary'
      | 'workplace_secondary'
  ) => {
    const msg = state.messages.find((m) => m.id === msgId);
    if (!msg) return { ok: false, message: 'Message not found.' };

    if ((effect === 'workplace_primary' || effect === 'workplace_secondary') && msg.workplaceEventPayload) {
      const res = handleResolveWorkplaceEvent(
        msg.workplaceEventPayload.businessId,
        msg.workplaceEventPayload.eventId,
        effect === 'workplace_primary' ? 'primary' : 'secondary'
      );
      setState((prev) =>
        prev
          ? {
              ...prev,
              messages: prev.messages.map((m) =>
                m.id === msgId ? { ...m, read: true, replies: [], archived: true } : m
              ),
            }
          : prev
      );
      return res;
    }

    if (effect === 'accept_invite' && msg.invitePayload) {
      const cost = msg.invitePayload.costGhs;
      if (state.finance.momo < cost) return { ok: false, message: `Need ${formatGhs(cost)} MoMo to attend.` };
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: { ...prev.finance, momo: Math.round((prev.finance.momo - cost) * 100) / 100 },
              needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing + 10) },
              profile: { ...prev.profile, reputation: Math.min(100, prev.profile.reputation + 4) },
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === msg.senderId
                  ? {
                      ...n,
                      affection: clamp(n.affection + 15, -100, 100),
                      memories: [`Attended their ${msg.invitePayload!.eventType} in ${msg.invitePayload!.neighborhoodName}`, ...n.memories].slice(0, 6),
                    }
                  : n
              ),
              messages: prev.messages.map((m) =>
                m.id === msgId ? { ...m, read: true, replies: [], archived: true } : m
              ),
            }
          : prev
      );
      return { ok: true, message: `Attended ${msg.invitePayload.eventType}! Handled & cleared from inbox.` };
    }

    if (effect === 'accept_deal' && msg.dealPayload) {
      const { costGhs, potentialReturnGhs } = msg.dealPayload;
      if (state.finance.momo < costGhs) return { ok: false, message: `Need ${formatGhs(costGhs)} MoMo.` };
      const sender = state.livingNpcs.find((n) => n.id === msg.senderId);
      const success = sender?.personality === 'Scheming' ? Math.random() < 0.55 : Math.random() < 0.85;
      const payout = success ? potentialReturnGhs : Math.round(costGhs * 0.3);

      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: {
                ...prev.finance,
                momo: Math.round((prev.finance.momo - costGhs + payout) * 100) / 100,
              },
              livingNpcs: prev.livingNpcs.map((n) =>
                n.id === msg.senderId
                  ? {
                      ...n,
                      affection: clamp(n.affection + (success ? 12 : -15), -100, 100),
                      memories: [
                        success ? `Completed profitable GH₵ ${payout} deal together` : `Deal underperformed`,
                        ...n.memories,
                      ].slice(0, 6),
                    }
                  : n
              ),
              messages: prev.messages.map((m) =>
                m.id === msgId ? { ...m, read: true, replies: [], archived: true } : m
              ),
            }
          : prev
      );
      return {
        ok: success,
        message: success
          ? `Deal succeeded! Paid ${formatGhs(costGhs)} and received ${formatGhs(payout)} back!`
          : `Deal hit customs delays — recovered only ${formatGhs(payout)}.`,
      };
    }

    const selectedReply = msg.replies?.find((r) => r.effect === effect);
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      if (effect === 'ask_help') {
        fin.momo = Math.round((fin.momo + 100) * 100) / 100;
      }
      return {
        ...prev,
        finance: fin,
        livingNpcs: prev.livingNpcs.map((n) => {
          if (n.id !== msg.senderId) return n;
          const nextAff = clamp(
            n.affection + (effect === 'positive' ? 6 : effect === 'dismiss' ? -8 : 0),
            -100,
            100
          );
          return {
            ...n,
            affection: nextAff,
            trust: clamp(n.trust + (effect === 'positive' ? 4 : effect === 'dismiss' ? -5 : 0)),
            playerRelation: getPromotedRelation(n, nextAff),
          };
        }),
        messages: prev.messages.map((m) =>
          m.id === msgId
            ? {
                ...m,
                read: true,
                replies: [],
                archived: true,
                history: [
                  ...(m.history || []),
                  ...(selectedReply
                    ? [
                        {
                          id: uid('h'),
                          from: 'player' as const,
                          text: selectedReply.label,
                          gameTimeLabel: currentClock.dayTimeLabel,
                        },
                      ]
                    : []),
                ],
              }
            : m
        ),
      };
    });
    return {
      ok: true,
      message:
        effect === 'ask_help'
          ? 'Received GH₵ 100 support via MoMo & cleared message!'
          : 'Reply sent & cleared from inbox.',
    };
  };

  const handleSendCustomText = (
    npcId: string,
    text: string,
    tone: 'friendly' | 'flirt' | 'negotiate' | 'confront'
  ) => {
    const npc = state.livingNpcs.find((n) => n.id === npcId);
    if (!npc) return { ok: false, message: 'Recipient not found.' };
    if (state.finance.dataMb < 1) return { ok: false, message: 'Need at least 1 MB data to send WhatsApp message.' };

    const { replyText, affDelta, romDelta, trustDelta } = generateNpcDialogue(npc, {
      tone,
      playerName: state.profile.firstName,
      currentHoodName: getNeighborhood(state.currentNeighborhoodId).name,
    });

    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        finance: { ...prev.finance, dataMb: Math.max(0, prev.finance.dataMb - 1) },
        livingNpcs: prev.livingNpcs.map((n) => {
          if (n.id !== npcId) return n;
          const nextAff = clamp(n.affection + affDelta, -100, 100);
          return {
            ...n,
            affection: nextAff,
            romance: clamp(n.romance + romDelta, 0, 100),
            trust: clamp(n.trust + trustDelta),
            playerRelation: getPromotedRelation(n, nextAff),
            memories: [`Texted (${tone}): "${text.slice(0, 35)}"`, ...n.memories].slice(0, 6),
          };
        }),
        messages: [
          {
            id: uid('msg'),
            senderId: npc.id,
            senderName: npc.name,
            senderRole: npc.playerRelation,
            category: tone === 'confront' ? 'rival' : 'chat',
            text: replyText,
            history: [
              { id: uid('h'), from: 'player', text, gameTimeLabel: currentClock.dayTimeLabel },
            ],
            timestamp: now,
            gameTimeLabel: currentClock.dayTimeLabel,
            read: true,
          },
          ...prev.messages,
        ],
      };
    });
    return { ok: true, message: `${npc.name} replied to your message!` };
  };

  const handleMarkMessageRead = (msgId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            messages: prev.messages.map((m) => (m.id === msgId ? { ...m, read: true } : m)),
          }
        : prev
    );
  };

  const handleMarkThreadRead = (senderId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            messages: prev.messages.map((m) =>
              m.senderId === senderId && !m.read ? { ...m, read: true } : m
            ),
          }
        : prev
    );
  };

  const handleMakePhoneCall = (npcId: string) => {
    const npc = state.livingNpcs.find((n) => n.id === npcId);
    if (!npc) return { ok: false, message: 'Subscriber could not be reached.' };
    if (state.finance.airtimeGhs < 2) {
      return { ok: false, message: 'Insufficient airtime! Need at least GH₵ 2 on GoldLink.' };
    }

    const npcHood = getNeighborhood(npc.currentNeighborhoodId).name;
    let spokenLine = '';
    if (npc.affection < 0 || npc.playerRelation === 'Rival') {
      spokenLine = `Why are you calling my line, ${state.profile.firstName}? Keep it brief, I am busy in ${npcHood}.`;
    } else if (npc.playerRelation === 'Spouse' || npc.playerRelation === 'Dating') {
      spokenLine = `Hey love! I was just thinking about you while ${npc.scheduleActivity.toLowerCase()} in ${npcHood}. Let's link up soon.`;
    } else if (npc.group === 'family') {
      spokenLine = `${state.profile.firstName}! Have you eaten well today? Remember to watch traffic around ${npcHood} and stay sharp.`;
    } else if (npc.personality === 'Ambitious' || npc.personality === 'Scheming') {
      spokenLine = `Chale ${state.profile.firstName}, always on the move as a ${npc.occupation}! Let me know when you want to talk serious business.`;
    } else {
      spokenLine = `Charlie ${state.profile.firstName}! Good hearing from you. I'm currently ${npc.scheduleActivity.toLowerCase()} around ${npcHood}.`;
    }

    const callRecord: CallRecord = {
      id: uid('call'),
      npcId: npc.id,
      name: npc.name,
      phoneNumber: npc.phoneNumber,
      direction: 'outgoing',
      durationSec: 28 + Math.floor(Math.random() * 85),
      summary: spokenLine,
      gameTimeLabel: currentClock.dayTimeLabel,
      timestamp: Date.now(),
    };

    setState((prev) =>
      prev
        ? {
            ...prev,
            finance: {
              ...prev.finance,
              airtimeGhs: Math.round((prev.finance.airtimeGhs - 2) * 100) / 100,
            },
            needs: { ...prev.needs, mentalWellbeing: clamp(prev.needs.mentalWellbeing + 4) },
            livingNpcs: prev.livingNpcs.map((n) =>
              n.id === npcId
                ? {
                    ...n,
                    affection: clamp(n.affection + 6, -100, 100),
                    memories: [`Had a GoldLink voice call (${npcHood})`, ...n.memories].slice(0, 6),
                  }
                : n
            ),
            callLogs: [callRecord, ...(prev.callLogs || [])].slice(0, 40),
          }
        : prev
    );

    return {
      ok: true,
      message: `Spoke with ${npc.name} (Bond +6%).`,
      callRecord,
      spokenLine,
    };
  };

  // --- SOCIAL MEDIA & REACTIVE GHANA GIST ---
  const handleCreatePost = (text: string, tag: SocialPost['tag']) => {
    if (state.finance.dataMb < 2) return { ok: false, message: 'Need 2 MB data to post.' };
    const hood = getNeighborhood(state.currentNeighborhoodId);
    const isControversial = tag === 'Drama' || tag === 'Hot Take';
    const followerGain = isControversial ? 25 + Math.floor(Math.random() * 45) : 10 + Math.floor(Math.random() * 18);
    const commenters = state.livingNpcs.slice(6, 9);

    const newPost: SocialPost = {
      id: uid('sp'),
      authorId: 'player',
      authorName: `${state.profile.firstName} ${state.profile.surname}`,
      authorHandle: `@${state.profile.firstName.toLowerCase()}`,
      authorHood: hood.name,
      text,
      tag,
      likes: 8 + Math.floor(Math.random() * 25),
      likedByPlayer: false,
      isControversial,
      comments: commenters.map((c, i) => ({
        id: uid('cmt'),
        authorId: c.id,
        authorName: c.name,
        text: isControversial
          ? i === 0
            ? 'Eii this post is going to start an Accra war!'
            : 'Speak your truth chale!'
          : 'Looking sharp! Keep pushing.',
        gameTimeLabel: currentClock.dayTimeLabel,
      })),
      gameTimeLabel: currentClock.dayTimeLabel,
    };

    setState((prev) => {
      if (!prev) return prev;
      const nextGist = isControversial
        ? [
            {
              id: uid('gist'),
              headline: `Viral Accra Debate Sparked by ${prev.profile.firstName} in ${hood.name}`,
              body: `"${text.slice(0, 90)}" drew dozens of heated replies across social timelines tonight.`,
              category: 'Lifestyle' as const,
              neighborhoodName: hood.name,
              gameTimeLabel: currentClock.dayTimeLabel,
              likes: 31,
              likedByPlayer: false,
            },
            ...prev.gistPosts,
          ]
        : prev.gistPosts;

      return {
        ...prev,
        finance: { ...prev.finance, dataMb: Math.max(0, prev.finance.dataMb - 2) },
        profile: { ...prev.profile, followers: (prev.profile.followers || 0) + followerGain },
        socialPosts: [newPost, ...(prev.socialPosts || [])],
        gistPosts: nextGist,
      };
    });
    return { ok: true, message: `Posted! Gained +${followerGain} followers.` };
  };

  const handleLikeSocialPost = (postId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            socialPosts: (prev.socialPosts || []).map((p) =>
              p.id === postId
                ? { ...p, likedByPlayer: !p.likedByPlayer, likes: p.likedByPlayer ? p.likes - 1 : p.likes + 1 }
                : p
            ),
          }
        : prev
    );
  };

  const handleCommentSocialPost = (postId: string, stance: 'hype' | 'debate' | 'troll') => {
    const post = (state.socialPosts || []).find((p) => p.id === postId);
    if (!post) return { ok: false, message: 'Post not found.' };
    const commentText =
      stance === 'hype'
        ? '100% facts! Big respect.'
        : stance === 'troll'
          ? 'Stop capping for clout on here!'
          : 'Valid point, though Accra prices say otherwise.';

    setState((prev) => {
      if (!prev) return prev;
      const isTroll = stance === 'troll';
      return {
        ...prev,
        profile: {
          ...prev.profile,
          followers: (prev.profile.followers || 0) + (isTroll ? 15 : 4),
        },
        livingNpcs: prev.livingNpcs.map((n) =>
          n.id === post.authorId
            ? {
                ...n,
                affection: clamp(n.affection + (isTroll ? -25 : 8), -100, 100),
                playerRelation: isTroll && n.affection - 25 < 0 ? 'Rival' : n.playerRelation,
                memories: [
                  isTroll ? `Trolled their post online` : `Supported their social post`,
                  ...n.memories,
                ].slice(0, 6),
              }
            : n
        ),
        socialPosts: (prev.socialPosts || []).map((p) =>
          p.id === postId
            ? {
                ...p,
                isControversial: isTroll ? true : p.isControversial,
                comments: [
                  {
                    id: uid('cmt'),
                    authorId: 'player',
                    authorName: `${prev.profile.firstName} ${prev.profile.surname}`,
                    text: commentText,
                    gameTimeLabel: currentClock.dayTimeLabel,
                  },
                  ...p.comments,
                ],
              }
            : p
        ),
      };
    });
    return {
      ok: true,
      message: stance === 'troll' ? 'Sparked online controversy! (+15 followers, author offended)' : 'Comment posted!',
    };
  };

  const handleLikeGist = (gistId: string) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            gistPosts: prev.gistPosts.map((g) =>
              g.id === gistId
                ? {
                    ...g,
                    likedByPlayer: !g.likedByPlayer,
                    likes: g.likedByPlayer ? g.likes - 1 : g.likes + 1,
                  }
                : g
            ),
          }
        : prev
    );
  };

  const handleGovAction = (
    doc: 'ghana_card' | 'passport' | 'nhis' | 'tin' | 'business_reg' | 'license' | 'pay_tax'
  ) => {
    const fees: Record<typeof doc, number> = {
      ghana_card: 60,
      passport: 550,
      nhis: 95,
      tin: 80,
      business_reg: 320,
      license: 380,
      pay_tax: state.government.taxBalanceDueGhs,
    };
    const fee = fees[doc];
    if (doc === 'pay_tax' && fee <= 0) return { ok: false, message: 'No GRA tax balance due.' };
    if (doc === 'passport' && !state.government.ghanaCardIssued) {
      return { ok: false, message: 'Ghana Card is required before applying for a Ghanaian Passport.' };
    }
    if (doc === 'business_reg' && !state.government.graTinIssued) {
      return { ok: false, message: 'GRA TIN is required before RGD Business Registration.' };
    }
    if (state.finance.momo + state.finance.bank < fee) {
      return { ok: false, message: `Need ${formatGhs(fee)} in MoMo or Bank.` };
    }

    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance };
      let rem = fee;
      if (fin.momo >= rem) fin.momo -= rem;
      else {
        rem -= fin.momo;
        fin.momo = 0;
        fin.bank -= rem;
      }
      fin.momo = Math.round(fin.momo * 100) / 100;
      fin.bank = Math.round(fin.bank * 100) / 100;

      const gov = { ...prev.government };
      if (doc === 'ghana_card') {
        gov.ghanaCardIssued = true;
        gov.ghanaCardNumber = `GHA-${Math.floor(100000000 + Math.random() * 899999999)}-1`;
      } else if (doc === 'passport') {
        gov.passportIssued = true;
        gov.passportNumber = `G${Math.floor(1000000 + Math.random() * 8999999)}`;
      } else if (doc === 'nhis') {
        gov.nhisActive = true;
        gov.nhisExpiresGameMinutes = prev.gameTimeMinutes + 4320;
      } else if (doc === 'tin') {
        gov.graTinIssued = true;
        gov.graTinNumber = `P00${Math.floor(10000000 + Math.random() * 89999999)}`;
      } else if (doc === 'business_reg') {
        gov.businessRegIssued = true;
        gov.businessRegNumber = `CS${Math.floor(100000000 + Math.random() * 899999999)}`;
      } else if (doc === 'license') {
        gov.driversLicense = true;
      } else if (doc === 'pay_tax') {
        gov.taxBalanceDueGhs = 0;
      }

      return {
        ...prev,
        finance: fin,
        government: gov,
      };
    });
    return {
      ok: true,
      message: doc === 'pay_tax' ? `Cleared ${formatGhs(fee)} GRA tax balance!` : 'Government registration completed!',
    };
  };

  const handleElectionAction = (
    action: 'campaign' | 'claim_office',
    options?: { ministryId?: MinistryId }
  ) => {
    if (!state.government.ghanaCardIssued) {
      return { ok: false, message: 'Obtain your Ghana Card before entering Accra public elections.' };
    }
    const currentTier = state.government.officeTier || null;
    const nextTier: GovernmentOfficeTier | null = !currentTier
      ? 'assembly_mayor'
      : GOVERNMENT_OFFICE_TIERS[currentTier]?.nextTier || null;

    if (!nextTier) {
      return { ok: false, message: 'You already hold the highest office in Ghana — the Presidency!' };
    }

    const targetDef = GOVERNMENT_OFFICE_TIERS[nextTier];

    if (action === 'campaign') {
      if (state.activeActivity || state.activeTravel) return { ok: false, message: 'Finish your current activity or travel first.' };
      if (!state.police.cleanRecord) return { ok: false, message: 'Clean Police Record required to campaign.' };
      if (state.profile.reputation < targetDef.minReputation && currentTier) {
        return {
          ok: false,
          message: `Need Reputation ${targetDef.minReputation}+ to run for ${targetDef.shortTitle}.`,
        };
      }
      if (state.finance.momo < targetDef.campaignFeeGhs) {
        return { ok: false, message: `Need ${formatGhs(targetDef.campaignFeeGhs)} MoMo for rally logistics.` };
      }
      if (state.needs.energy < 15) return { ok: false, message: 'Rest before campaigning.' };
      const now = Date.now();
      setState((prev) =>
        prev
          ? {
              ...prev,
              finance: {
                ...prev.finance,
                momo: Math.round((prev.finance.momo - targetDef.campaignFeeGhs) * 100) / 100,
              },
              needs: { ...prev.needs, energy: clamp(prev.needs.energy - 15) },
              activeActivity: {
                type: 'campaign',
                label: `${targetDef.shortTitle} Campaign Rally`,
                startedAtMs: now,
                endsAtMs: now + 12000,
              },
            }
          : prev
      );
      return { ok: true, message: `Campaigning for ${targetDef.shortTitle}! Support rising...` };
    }

    if ((state.government.electionCampaignProgress || 0) < 100) {
      return { ok: false, message: 'Reach 100% campaign support before claiming office.' };
    }

    const hoodName = getNeighborhood(state.currentNeighborhoodId).name;
    const chosenMinistry: MinistryId | null =
      nextTier === 'minister' ? options?.ministryId || 'finance' : null;
    const officeTitle =
      nextTier === 'minister' && chosenMinistry
        ? `Minister (${MINISTRIES[chosenMinistry].shortName})`
        : targetDef.title;

    setState((prev) =>
      prev
        ? {
            ...prev,
            government: activateOfficeTerm(
              prev.government,
              nextTier,
              chosenMinistry,
              prev.gameTimeMinutes,
              currentClock.dayTimeLabel
            ),
            profile: {
              ...prev.profile,
              reputation: Math.min(100, prev.profile.reputation + 12),
              followers: (prev.profile.followers || 0) + 220,
            },
            gistPosts: [
              {
                id: uid('gist'),
                headline: `Sworn In: ${prev.profile.firstName} ${prev.profile.surname} Takes Office as ${officeTitle}!`,
                body: `Crowds cheered across ${hoodName} and ${targetDef.headquarters} as ${prev.profile.firstName} took the oath of office.`,
                category: 'Politics',
                neighborhoodName: hoodName,
                gameTimeLabel: currentClock.dayTimeLabel,
                likes: 124,
                likedByPlayer: false,
              },
              ...prev.gistPosts,
            ],
            lifeLogs: [
              {
                id: uid('log'),
                text: `Sworn in as ${officeTitle} (${targetDef.headquarters}).`,
                gameTimeLabel: currentClock.dayTimeLabel,
                category: 'city',
              },
              ...(prev.lifeLogs || []),
            ],
          }
        : prev
    );
    return { ok: true, message: `Sworn in as ${officeTitle}! Head to Government Office to govern.` };
  };

  const handleGovDecisionChoice = (optionId: string) => {
    const decision = state.government.activeDecision;
    if (!decision) return { ok: false, message: 'No active policy briefing awaits a decision.' };
    const option = decision.options.find((o) => o.id === optionId);
    if (!option) return { ok: false, message: 'Invalid decision option.' };

    const currentBudget = state.government.governmentBudgetGhs || 0;
    if (option.budgetDeltaGhs < 0 && currentBudget + option.budgetDeltaGhs < 0) {
      return {
        ok: false,
        message: `Public treasury short (${formatGhs(currentBudget)} available, needs ${formatGhs(-option.budgetDeltaGhs)}).`,
      };
    }

    setState((prev) => {
      if (!prev) return prev;
      const gov = ensureGovernmentInitialized(
        prev.government,
        prev.gameTimeMinutes,
        currentClock.dayTimeLabel
      );
      const nextBudget = Math.max(0, (gov.governmentBudgetGhs || 0) + option.budgetDeltaGhs);
      const nextApproval = clamp((gov.publicApproval || 60) + option.approvalDelta);
      const nextCapital = clamp((gov.politicalCapital || 55) + option.politicalCapitalDelta);
      const nextPerformance = clamp((gov.governancePerformance || 60) + option.performanceDelta);
      const nextStrikes = Math.max(0, Math.min(3, (gov.riskStrikes || 0) + (option.riskStrikeDelta || 0)));

      const nextNpcs = (gov.politicalNpcs || []).map((n): PoliticalNPC => {
        if (decision.sourceNpcId && n.id === decision.sourceNpcId && option.npcLoyaltyDelta) {
          const loyalty = clamp(n.loyalty + option.npcLoyaltyDelta);
          const standing = clamp(n.standingWithPlayer + option.npcLoyaltyDelta * 1.4, -100, 100);
          const nextAlliance: PoliticalNPC['allianceState'] =
            n.allianceState === 'Resigned'
              ? 'Resigned'
              : standing >= 20
                ? 'Ally'
                : standing <= -20
                  ? 'Rival'
                  : 'Neutral';
          return {
            ...n,
            loyalty,
            standingWithPlayer: standing,
            allianceState: nextAlliance,
            lastActionSummary:
              option.npcLoyaltyDelta >= 0
                ? 'Pleased with your policy decision.'
                : 'Frustrated by the outcome of your directive.',
          };
        }
        return n;
      });

      const nextGist = option.gistHeadline
        ? [
            {
              id: uid('gist'),
              headline: option.gistHeadline,
              body: option.outcomeText,
              category: 'Politics' as const,
              neighborhoodName: getNeighborhood(prev.currentNeighborhoodId).name,
              gameTimeLabel: currentClock.dayTimeLabel,
              likes: 48,
              likedByPlayer: false,
            },
            ...prev.gistPosts,
          ]
        : prev.gistPosts;

      const momoBonus = option.personalWealthDeltaGhs || 0;
      const repDelta = option.reputationDelta || 0;

      return {
        ...prev,
        finance: {
          ...prev.finance,
          momo: Math.round((prev.finance.momo + momoBonus) * 100) / 100,
        },
        profile: {
          ...prev.profile,
          reputation: clamp(prev.profile.reputation + repDelta),
        },
        government: {
          ...gov,
          governmentBudgetGhs: nextBudget,
          publicApproval: nextApproval,
          politicalCapital: nextCapital,
          governancePerformance: nextPerformance,
          riskStrikes: nextStrikes,
          politicalNpcs: nextNpcs,
          activeDecision: null,
          recentDecisions: [
            `${decision.title}: ${option.label}`,
            ...(gov.recentDecisions || []),
          ].slice(0, 12),
        },
        gistPosts: nextGist,
        lifeLogs: [
          {
            id: uid('log'),
            text: `Gov Decision: ${option.outcomeText}`,
            gameTimeLabel: currentClock.dayTimeLabel,
            category: 'city',
          },
          ...(prev.lifeLogs || []),
        ],
      };
    });

    if (option.personalWealthDeltaGhs && option.personalWealthDeltaGhs > 0) {
      pushToast(`+${formatGhs(option.personalWealthDeltaGhs)} credited to MoMo`, 'success');
    }

    return { ok: true, message: option.outcomeText };
  };

  const handleGovScheduleAttend = (scheduleId: string) => {
    const gov = state.government;
    if (!gov.officeTier) return { ok: false, message: 'Hold public office first.' };
    const item = (gov.scheduleItems || []).find((s) => s.id === scheduleId);
    if (!item || item.status === 'completed') {
      return { ok: false, message: 'Schedule item already handled.' };
    }
    if (state.needs.energy < 8) {
      return { ok: false, message: 'Need at least 8% Energy to chair this official session.' };
    }

    setState((prev) => {
      if (!prev) return prev;
      const g = ensureGovernmentInitialized(
        prev.government,
        prev.gameTimeMinutes,
        currentClock.dayTimeLabel
      );
      const updatedSchedule = (g.scheduleItems || []).map((s) =>
        s.id === scheduleId ? { ...s, status: 'completed' as const } : s
      );
      const shouldSpawnDecision = !g.activeDecision && g.officeTier;
      return {
        ...prev,
        needs: { ...prev.needs, energy: clamp(prev.needs.energy - 8) },
        government: {
          ...g,
          politicalCapital: clamp((g.politicalCapital || 55) + 5),
          governancePerformance: clamp((g.governancePerformance || 60) + 4),
          publicApproval: clamp((g.publicApproval || 60) + 2),
          scheduleItems: updatedSchedule,
          activeDecision: shouldSpawnDecision
            ? createDecisionForOffice(
                g.officeTier!,
                g.ministryId,
                g.politicalNpcs || [],
                currentClock.dayTimeLabel
              )
            : g.activeDecision,
          recentDecisions: [
            `Attended: ${item.title} (+5 Capital, +4 Performance)`,
            ...(g.recentDecisions || []),
          ].slice(0, 12),
        },
        lifeLogs: [
          {
            id: uid('log'),
            text: `Official duty completed: ${item.title}.`,
            gameTimeLabel: currentClock.dayTimeLabel,
            category: 'city',
          },
          ...(prev.lifeLogs || []),
        ],
      };
    });

    return { ok: true, message: `Completed "${item.title}" (+5 Political Capital, +4 Performance).` };
  };

  const handleGovProjectStart = (projectId: string) => {
    const gov = state.government;
    if (!gov.officeTier) return { ok: false, message: 'Hold public office to authorize public projects.' };
    const project = (gov.activeProjects || []).find((p) => p.id === projectId);
    if (!project) return { ok: false, message: 'Project not found.' };
    if (project.status !== 'available') return { ok: false, message: 'Project already active or delivered.' };
    if ((gov.governmentBudgetGhs || 0) < project.budgetCostGhs) {
      return {
        ok: false,
        message: `Need ${formatGhs(project.budgetCostGhs)} public treasury budget.`,
      };
    }

    setState((prev) => {
      if (!prev) return prev;
      const g = ensureGovernmentInitialized(
        prev.government,
        prev.gameTimeMinutes,
        currentClock.dayTimeLabel
      );
      return {
        ...prev,
        government: {
          ...g,
          governmentBudgetGhs: Math.max(0, (g.governmentBudgetGhs || 0) - project.budgetCostGhs),
          activeProjects: (g.activeProjects || []).map((p) =>
            p.id === projectId
              ? {
                  ...p,
                  status: 'active',
                  progressPercent: 2,
                  startedAtGameMinutes: prev.gameTimeMinutes,
                }
              : p
          ),
        },
        lifeLogs: [
          {
            id: uid('log'),
            text: `Authorized public project: ${project.title}.`,
            gameTimeLabel: currentClock.dayTimeLabel,
            category: 'city',
          },
          ...(prev.lifeLogs || []),
        ],
      };
    });

    return { ok: true, message: `Launched ${project.title}! Progress runs live with Accra time.` };
  };

  const handleGovMinistrySelect = (ministryId: MinistryId) => {
    if (state.government.officeTier !== 'minister') {
      return { ok: false, message: 'Switch portfolio is available when serving as a Cabinet Minister.' };
    }
    const minDef = MINISTRIES[ministryId];
    setState((prev) => {
      if (!prev) return prev;
      const g = ensureGovernmentInitialized(
        prev.government,
        prev.gameTimeMinutes,
        currentClock.dayTimeLabel
      );
      return {
        ...prev,
        government: {
          ...g,
          ministryId,
          electedOffice: `Minister (${minDef.shortName})`,
          activeDecision: createDecisionForOffice(
            'minister',
            ministryId,
            g.politicalNpcs || [],
            currentClock.dayTimeLabel
          ),
        },
      };
    });
    return { ok: true, message: `Portfolio switched to ${minDef.name}!` };
  };

  const handleGovNpcAction = (
    npcId: string,
    action: 'negotiate' | 'appoint_minister' | 'dismiss' | 'counter_rival'
  ) => {
    const gov = state.government;
    if (!gov.officeTier) return { ok: false, message: 'Hold public office to manage government stakeholders.' };
    const npc = (gov.politicalNpcs || []).find((n) => n.id === npcId);
    if (!npc) return { ok: false, message: 'Political figure not found.' };

    if (action === 'negotiate') {
      if ((gov.politicalCapital || 0) < 6) {
        return { ok: false, message: 'Need 6 Political Capital to negotiate coalition alignment.' };
      }
      setState((prev) => {
        if (!prev) return prev;
        const g = ensureGovernmentInitialized(
          prev.government,
          prev.gameTimeMinutes,
          currentClock.dayTimeLabel
        );
        return {
          ...prev,
          government: {
            ...g,
            politicalCapital: clamp((g.politicalCapital || 0) - 6),
            politicalNpcs: (g.politicalNpcs || []).map((n) => {
              if (n.id !== npcId) return n;
              const nextLoyalty = clamp(n.loyalty + 14);
              const nextStanding = clamp(n.standingWithPlayer + 18, -100, 100);
              return {
                ...n,
                loyalty: nextLoyalty,
                standingWithPlayer: nextStanding,
                allianceState: nextStanding >= 15 ? 'Ally' : n.allianceState === 'Resigned' ? 'Neutral' : 'Neutral',
                lastActionSummary: 'Agreed to support shared legislative priorities after talks.',
              };
            }),
          },
        };
      });
      return { ok: true, message: `Constructive negotiation with ${npc.name} boosted loyalty & standing!` };
    }

    if (action === 'counter_rival') {
      if ((gov.politicalCapital || 0) < 8) {
        return { ok: false, message: 'Need 8 Political Capital to run a media counter-briefing.' };
      }
      setState((prev) => {
        if (!prev) return prev;
        const g = ensureGovernmentInitialized(
          prev.government,
          prev.gameTimeMinutes,
          currentClock.dayTimeLabel
        );
        return {
          ...prev,
          government: {
            ...g,
            politicalCapital: clamp((g.politicalCapital || 0) - 8),
            publicApproval: clamp((g.publicApproval || 60) + 5),
            politicalNpcs: (g.politicalNpcs || []).map((n) =>
              n.id === npcId
                ? {
                    ...n,
                    influence: clamp(n.influence - 8),
                    lastActionSummary: `Put on the defensive by ${prev.profile.firstName}'s public facts rebuttal.`,
                  }
                : n
            ),
          },
        };
      });
      return { ok: true, message: `Countered ${npc.name}'s radio campaign (+5% Approval)!` };
    }

    if (action === 'appoint_minister') {
      if (gov.officeTier !== 'president' && gov.officeTier !== 'vice_president') {
        return { ok: false, message: 'Only the President or Vice President can appoint Cabinet Ministers.' };
      }
      setState((prev) => {
        if (!prev) return prev;
        const g = ensureGovernmentInitialized(
          prev.government,
          prev.gameTimeMinutes,
          currentClock.dayTimeLabel
        );
        return {
          ...prev,
          government: {
            ...g,
            publicApproval: clamp((g.publicApproval || 60) + 3),
            politicalNpcs: (g.politicalNpcs || []).map((n) =>
              n.id === npcId
                ? {
                    ...n,
                    tier: 'minister',
                    officeTitle: n.ministryId
                      ? `Minister of ${MINISTRIES[n.ministryId].shortName}`
                      : 'Cabinet Minister-at-Large',
                    loyalty: clamp(n.loyalty + 20),
                    standingWithPlayer: clamp(n.standingWithPlayer + 25, -100, 100),
                    allianceState: 'Ally',
                    lastActionSummary: `Sworn into Cabinet by ${prev.profile.firstName} ${prev.profile.surname}.`,
                  }
                : n
            ),
          },
        };
      });
      return { ok: true, message: `Appointed ${npc.name} to Cabinet!` };
    }

    // dismiss
    if (gov.officeTier !== 'president') {
      return { ok: false, message: 'Only the President can dismiss a Cabinet Minister.' };
    }
    setState((prev) => {
      if (!prev) return prev;
      const g = ensureGovernmentInitialized(
        prev.government,
        prev.gameTimeMinutes,
        currentClock.dayTimeLabel
      );
      return {
        ...prev,
        government: {
          ...g,
          politicalCapital: clamp((g.politicalCapital || 55) + 4),
          politicalNpcs: (g.politicalNpcs || []).map((n) =>
            n.id === npcId
              ? {
                  ...n,
                  allianceState: 'Resigned',
                  loyalty: 10,
                  standingWithPlayer: -45,
                  lastActionSummary: `Dismissed from office by Presidential directive.`,
                }
              : n
          ),
        },
      };
    });
    return { ok: true, message: `Relieved ${npc.name} of Cabinet duties.` };
  };

  const handlePayFine = (fineId: string) => {
    const fine = state.police.fines.find((f) => f.id === fineId);
    if (!fine || fine.paid) return { ok: false, message: 'Fine already cleared.' };
    if (state.finance.momo < fine.amountGhs) return { ok: false, message: 'Insufficient MoMo balance.' };
    setState((prev) => {
      if (!prev) return prev;
      const fines = prev.police.fines.map((f) => (f.id === fineId ? { ...f, paid: true } : f));
      return {
        ...prev,
        finance: { ...prev.finance, momo: Math.round((prev.finance.momo - fine.amountGhs) * 100) / 100 },
        police: { ...prev.police, fines, cleanRecord: fines.every((f) => f.paid) },
      };
    });
    return { ok: true, message: 'Police citation paid.' };
  };

  const handleContestFine = (fineId: string) => {
    const fine = state.police.fines.find((f) => f.id === fineId);
    if (!fine || fine.paid || fine.contested) return { ok: false, message: 'Citation cannot be contested.' };
    const winChance = 0.45 + state.profile.skills.charisma * 0.04;
    const won = Math.random() < winChance;

    setState((prev) => {
      if (!prev) return prev;
      const fines = prev.police.fines.map((f) =>
        f.id === fineId ? { ...f, contested: true, paid: won ? true : f.paid } : f
      );
      return {
        ...prev,
        police: {
          ...prev.police,
          fines,
          cleanRecord: fines.every((f) => f.paid),
        },
      };
    });
    return {
      ok: won,
      message: won
        ? 'Magistrate dismissed the fine in your favor!'
        : 'Court upheld the citation — settle the fine via MoMo.',
    };
  };

  const handleFileReportOrDispute = (
    type: 'Police Report' | 'Court Dispute',
    title: string,
    targetName: string,
    details: string
  ) => {
    if (!title.trim() || !targetName.trim() || !details.trim()) {
      return { ok: false, message: 'Fill in title, party involved, and incident details.' };
    }
    const fee = type === 'Court Dispute' ? 60 : 0;
    if (fee > 0 && state.finance.momo < fee) {
      return { ok: false, message: `Need GH₵ ${fee} MoMo for court docket filing.` };
    }
    const wonDispute = type === 'Court Dispute' && Math.random() < 0.55 + state.profile.skills.charisma * 0.03;
    const award = wonDispute ? 320 : 0;

    setState((prev) =>
      prev
        ? {
            ...prev,
            finance: {
              ...prev.finance,
              momo: Math.round((prev.finance.momo - fee + award) * 100) / 100,
            },
            police: {
              ...prev.police,
              reports: [
                {
                  id: uid('rep'),
                  type,
                  title: title.trim(),
                  targetName: targetName.trim(),
                  details: details.trim(),
                  status: type === 'Court Dispute' ? (wonDispute ? 'Resolved Won' : 'Settled') : 'Filed',
                  filedGameTime: currentClock.dayTimeLabel,
                },
                ...(prev.police.reports || []),
              ],
            },
          }
        : prev
    );
    return {
      ok: true,
      message:
        type === 'Court Dispute'
          ? wonDispute
            ? `Court ruled in your favor! Awarded ${formatGhs(award)} damages.`
            : 'Court dispute mediated and settled.'
          : 'Police incident report filed at Accra Regional Command.',
    };
  };

  // --- INDUSTRIES & CORPORATE ACQUISITIONS ---
  const handleAcquireIndustry = (templateId: string) => {
    const tpl = INDUSTRY_CATALOG.find((t) => t.id === templateId);
    if (!tpl) return { ok: false, message: 'Industry concession unavailable.' };
    if ((state.industries || []).some((ind) => ind.templateId === templateId)) {
      return { ok: false, message: `You already own ${tpl.name}.` };
    }
    if (state.finance.bank + state.finance.momo < tpl.licenseCostGhs) {
      return { ok: false, message: `Need ${formatGhs(tpl.licenseCostGhs)} in Bank or MoMo.` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      let rem = tpl.licenseCostGhs;
      if (fin.bank >= rem) {
        fin.bank -= rem;
      } else {
        rem -= fin.bank;
        fin.bank = 0;
        fin.momo -= rem;
      }
      fin.bank = Math.round(fin.bank * 100) / 100;
      fin.momo = Math.round(fin.momo * 100) / 100;
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'business',
        direction: 'out',
        amount: tpl.licenseCostGhs,
        fee: 0,
        counterParty: tpl.name,
        note: 'Acquired industrial license & site',
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'bank',
      });

      return {
        ...prev,
        finance: fin,
        industries: [
          ...(prev.industries || []),
          {
            id: uid('ind'),
            templateId: tpl.id,
            name: tpl.name,
            category: tpl.category,
            purchasedRequirementIds: [],
            consumableCyclesLeft: {},
            cycleProgressGameMinutes: 0,
            cyclesCompleted: 0,
            totalEarnedGhs: 0,
            lastCyclePayoutGhs: 0,
          },
        ],
        profile: {
          ...prev.profile,
          reputation: Math.min(100, prev.profile.reputation + 5),
          followers: (prev.profile.followers || 0) + 60,
        },
      };
    });
    return {
      ok: true,
      message: `Acquired ${tpl.name}! Purchase all required assets & permits below to start production.`,
    };
  };

  const handleBuyIndustryRequirement = (industryId: string, requirementId: string) => {
    const ind = (state.industries || []).find((i) => i.id === industryId);
    const tpl = ind ? INDUSTRY_CATALOG.find((t) => t.id === ind.templateId) : null;
    const req = tpl?.requirements.find((r) => r.id === requirementId);
    if (!ind || !tpl || !req) return { ok: false, message: 'Requirement not found.' };

    if (req.kind !== 'consumable' && ind.purchasedRequirementIds.includes(req.id)) {
      return { ok: false, message: `${req.label} is already active.` };
    }
    if (state.finance.bank + state.finance.momo < req.costGhs) {
      return { ok: false, message: `Need ${formatGhs(req.costGhs)} in Bank or MoMo.` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      let rem = req.costGhs;
      if (fin.bank >= rem) {
        fin.bank -= rem;
      } else {
        rem -= fin.bank;
        fin.bank = 0;
        fin.momo -= rem;
      }
      fin.bank = Math.round(fin.bank * 100) / 100;
      fin.momo = Math.round(fin.momo * 100) / 100;
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'business',
        direction: 'out',
        amount: req.costGhs,
        fee: 0,
        counterParty: ind.name,
        note: `${req.kind === 'consumable' ? 'Restocked' : 'Acquired'} ${req.label}`,
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'bank',
      });

      return {
        ...prev,
        finance: fin,
        industries: (prev.industries || []).map((item) => {
          if (item.id !== industryId) return item;
          if (req.kind === 'consumable') {
            return {
              ...item,
              consumableCyclesLeft: {
                ...item.consumableCyclesLeft,
                [req.id]: (item.consumableCyclesLeft[req.id] || 0) + (req.supplyCycles || 3),
              },
            };
          }
          return {
            ...item,
            purchasedRequirementIds: [...item.purchasedRequirementIds, req.id],
          };
        }),
      };
    });
    return {
      ok: true,
      message:
        req.kind === 'consumable'
          ? `Restocked ${req.label} (+${req.supplyCycles || 3} cycles)!`
          : `Acquired ${req.label} for ${ind.name}!`,
    };
  };

  const handleAcquireCorporateShares = (corporationId: string, targetPercent: 25 | 51 | 100) => {
    const corp = CORPORATE_ACQUISITION_CATALOG.find((c) => c.id === corporationId);
    if (!corp) return { ok: false, message: 'Corporation unavailable.' };
    const existing = (state.corporateStakes || []).find((s) => s.corporationId === corporationId);
    const currentPct = existing?.ownershipPercent || 0;
    if (currentPct >= targetPercent) {
      return { ok: false, message: `Already hold ${currentPct}% of ${corp.name}.` };
    }
    const deltaPct = targetPercent - currentPct;
    const cost = Math.round(corp.valuationGhs * (deltaPct / 100));
    if (state.finance.bank + state.finance.momo < cost) {
      return { ok: false, message: `Need ${formatGhs(cost)} in Bank or MoMo.` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      let rem = cost;
      if (fin.bank >= rem) {
        fin.bank -= rem;
      } else {
        rem -= fin.bank;
        fin.bank = 0;
        fin.momo -= rem;
      }
      fin.bank = Math.round(fin.bank * 100) / 100;
      fin.momo = Math.round(fin.momo * 100) / 100;
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'business',
        direction: 'out',
        amount: cost,
        fee: 0,
        counterParty: corp.name,
        note: `Acquired ${targetPercent}% equity stake`,
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'bank',
      });

      const currentList = prev.corporateStakes || [];
      const updatedList = existing
        ? currentList.map((s) =>
            s.corporationId === corporationId ? { ...s, ownershipPercent: targetPercent } : s
          )
        : [
            ...currentList,
            {
              id: uid('corp'),
              corporationId: corp.id,
              name: corp.name,
              ownershipPercent: targetPercent,
              cycleProgressGameMinutes: 0,
              totalDividendsGhs: 0,
            },
          ];

      return {
        ...prev,
        finance: fin,
        corporateStakes: updatedList,
        profile: {
          ...prev.profile,
          reputation: Math.min(100, prev.profile.reputation + 6),
          followers: (prev.profile.followers || 0) + 90,
        },
        gistPosts: [
          {
            id: uid('gist'),
            headline: `${prev.profile.firstName} ${prev.profile.surname} Acquires ${targetPercent}% Stake in ${corp.name}`,
            body: `Accra market analysts react as ${prev.profile.firstName} completes a ${formatGhs(cost)} equity acquisition in ${corp.sector}.`,
            category: 'Economy',
            neighborhoodName: getNeighborhood(prev.currentNeighborhoodId).name,
            gameTimeLabel: currentClock.dayTimeLabel,
            likes: 85,
            likedByPlayer: false,
          },
          ...prev.gistPosts,
        ],
      };
    });
    return { ok: true, message: `Now own ${targetPercent}% of ${corp.name}!` };
  };

  // --- STANDBY GENERATOR, BODYGUARDS, HANGOUTS, FOOTBALL BETS, HOUSE PARTIES, GIFTS ---
  const payFromAvailable = (
    fin: GameState['finance'],
    amount: number,
    prefer: 'momo' | 'cash' = 'momo'
  ): boolean => {
    const total = fin.momo + fin.bank + fin.cash;
    if (total < amount) return false;
    let rem = amount;
    const order: Array<'momo' | 'bank' | 'cash'> =
      prefer === 'cash' ? ['cash', 'momo', 'bank'] : ['momo', 'bank', 'cash'];
    for (const key of order) {
      if (rem <= 0) break;
      const take = Math.min(fin[key], rem);
      fin[key] = Math.round((fin[key] - take) * 100) / 100;
      rem = Math.round((rem - take) * 100) / 100;
    }
    return true;
  };

  const handleBuyGenerator = () => {
    if (state.generatorOwned) return { ok: false, message: 'You already own a standby generator.' };
    const cost = 4500;
    if (state.finance.momo + state.finance.bank + state.finance.cash < cost) {
      return { ok: false, message: `Need ${formatGhs(cost)} to buy a Standby Generator.` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      payFromAvailable(fin, cost, 'momo');
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'utility',
        direction: 'out',
        amount: cost,
        fee: 0,
        counterParty: 'Accra Power Hardware',
        note: 'Bought Standby Diesel Generator',
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });
      return {
        ...prev,
        finance: fin,
        generatorOwned: true,
        generatorFuelPercent: 100,
      };
    });
    return { ok: true, message: 'Standby Generator installed with 100% diesel! Dumsor will not slow your businesses.' };
  };

  const handleRefuelGenerator = () => {
    if (!state.generatorOwned) return { ok: false, message: 'Buy a Standby Generator first.' };
    const currentFuel = state.generatorFuelPercent ?? 0;
    if (currentFuel >= 98) return { ok: false, message: 'Generator diesel tank is already full.' };
    const cost = 220;
    if (state.finance.momo + state.finance.bank + state.finance.cash < cost) {
      return { ok: false, message: `Need ${formatGhs(cost)} for diesel refill.` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      payFromAvailable(fin, cost, 'momo');
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'utility',
        direction: 'out',
        amount: cost,
        fee: 0,
        counterParty: 'GOIL Fuel Station',
        note: 'Standby generator diesel refill',
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });
      return {
        ...prev,
        finance: fin,
        generatorFuelPercent: 100,
      };
    });
    return { ok: true, message: 'Generator fueled to 100%!' };
  };

  const handleHireBodyguard = (tierId: string) => {
    const tier = BODYGUARD_CATALOG.find((t) => t.id === tierId);
    if (!tier) return { ok: false, message: 'Guard plan not found.' };
    if (state.finance.momo + state.finance.bank + state.finance.cash < tier.feePerCycleGhs) {
      return { ok: false, message: `Need ${formatGhs(tier.feePerCycleGhs)} to hire ${tier.name}.` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      payFromAvailable(fin, tier.feePerCycleGhs, 'momo');
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'merchant',
        direction: 'out',
        amount: tier.feePerCycleGhs,
        fee: 0,
        counterParty: tier.name,
        note: 'Hired personal bodyguard',
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });
      return {
        ...prev,
        finance: fin,
        bodyguard: {
          tierId: tier.id,
          name: tier.name,
          feePerCycleGhs: tier.feePerCycleGhs,
          protectionPercent: tier.protectionPercent,
          respectBonus: tier.respectBonus,
          nextDueGameMinutes: prev.gameTimeMinutes + 360,
        },
        profile: {
          ...prev.profile,
          reputation: clamp(prev.profile.reputation + tier.respectBonus, 0, 100),
        },
      };
    });
    return { ok: true, message: `${tier.name} is now protecting your cash across Accra!` };
  };

  const handleDismissBodyguard = () => {
    if (!state.bodyguard) return { ok: false, message: 'No active bodyguard.' };
    const name = state.bodyguard.name;
    setState((prev) => (prev ? { ...prev, bodyguard: null } : prev));
    return { ok: true, message: `Released ${name} from guard duty.` };
  };

  const handleWeekendHangout = (hangoutId: string) => {
    const spot = HANGOUT_CATALOG.find((h) => h.id === hangoutId);
    if (!spot) return { ok: false, message: 'Hangout spot not found.' };
    const readyAt = state.hangoutCooldowns?.[hangoutId] || 0;
    if (state.gameTimeMinutes < readyAt) {
      return { ok: false, message: `${spot.title} is cooling down. Try again soon.` };
    }
    if (state.needs.energy < spot.energyCost) {
      return { ok: false, message: `Need at least ${spot.energyCost} Energy to go out.` };
    }
    if (state.finance.momo + state.finance.bank + state.finance.cash < spot.costGhs) {
      return { ok: false, message: `Need ${formatGhs(spot.costGhs)} for ${spot.title}.` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      payFromAvailable(fin, spot.costGhs, 'momo');
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'merchant',
        direction: 'out',
        amount: spot.costGhs,
        fee: 0,
        counterParty: spot.locationLabel,
        note: `Hangout: ${spot.title}`,
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });
      return {
        ...prev,
        finance: fin,
        needs: {
          ...prev.needs,
          energy: clamp(prev.needs.energy - spot.energyCost, 0, 100),
          mentalWellbeing: clamp(prev.needs.mentalWellbeing + spot.mentalGain, 0, 100),
        },
        profile: {
          ...prev.profile,
          reputation: clamp(prev.profile.reputation + spot.reputationGain, 0, 100),
          followers: (prev.profile.followers || 0) + spot.followersGain,
        },
        hangoutCooldowns: {
          ...(prev.hangoutCooldowns || {}),
          [hangoutId]: prev.gameTimeMinutes + spot.cooldownGameMinutes,
        },
      };
    });
    return { ok: true, message: `Great vibes at ${spot.title}! Mood +${spot.mentalGain}, +${spot.followersGain} followers.` };
  };

  const handlePlaceFootballBet = (matchId: string, pick: string, odds: number, stakeGhs: number) => {
    const match = PREMIER_LEAGUE_MATCHES.find((m) => m.id === matchId);
    if (!match) return { ok: false, message: 'Match not found.' };
    if (!Number.isFinite(stakeGhs) || stakeGhs < 10) {
      return { ok: false, message: 'Minimum bet is GH₵ 10.' };
    }
    if (state.finance.momo + state.finance.cash < stakeGhs) {
      return { ok: false, message: `Need ${formatGhs(stakeGhs)} in MoMo or Cash.` };
    }
    const now = Date.now();
    const potentialWinGhs = Math.round(stakeGhs * odds * 100) / 100;
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      if (fin.momo >= stakeGhs) {
        fin.momo = Math.round((fin.momo - stakeGhs) * 100) / 100;
      } else {
        const rem = stakeGhs - fin.momo;
        fin.momo = 0;
        fin.cash = Math.round((fin.cash - rem) * 100) / 100;
      }
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'merchant',
        direction: 'out',
        amount: stakeGhs,
        fee: 0,
        counterParty: 'Accra Football Slip',
        note: `${match.matchLabel} (${pick} @ ${odds}x)`,
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });
      return {
        ...prev,
        finance: fin,
        footballBets: [
          ...(prev.footballBets || []),
          {
            id: uid('bet'),
            matchLabel: match.matchLabel,
            pick,
            odds,
            stakeGhs,
            potentialWinGhs,
            resolvesAtGameMinutes: prev.gameTimeMinutes + 45,
          },
        ],
      };
    });
    return { ok: true, message: `Placed ${formatGhs(stakeGhs)} on ${pick} (${odds}x)! Result settles in ~45s.` };
  };

  const handleHostHouseParty = () => {
    if (state.residence.isFamilyHome && state.ownedProperties.length === 0) {
      return { ok: false, message: 'Rent or buy your own place first before hosting a house party.' };
    }
    const cost = 350;
    if (state.finance.momo + state.finance.bank + state.finance.cash < cost) {
      return { ok: false, message: `Need ${formatGhs(cost)} for drinks, suya, and DJ setup.` };
    }
    if (state.needs.energy < 15) {
      return { ok: false, message: 'Too tired to host a party. Take a rest first.' };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      payFromAvailable(fin, cost, 'momo');
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'merchant',
        direction: 'out',
        amount: cost,
        fee: 0,
        counterParty: 'Accra House Party',
        note: 'Hosted friends & neighbors at home',
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });
      let boosted = 0;
      const livingNpcs = (prev.livingNpcs || []).map((n) => {
        if (n.group !== 'family' && n.playerRelation !== 'Stranger' && boosted < 4) {
          boosted += 1;
          return {
            ...n,
            affection: clamp(n.affection + 8, -100, 100),
            memories: [`Had a blast at ${prev.profile.firstName}'s Accra house party!`, ...n.memories].slice(0, 6),
          };
        }
        return n;
      });
      return {
        ...prev,
        finance: fin,
        livingNpcs,
        needs: {
          ...prev.needs,
          energy: clamp(prev.needs.energy - 14, 0, 100),
          mentalWellbeing: clamp(prev.needs.mentalWellbeing + 22, 0, 100),
        },
        profile: {
          ...prev.profile,
          reputation: clamp(prev.profile.reputation + 6, 0, 100),
          followers: (prev.profile.followers || 0) + 55,
        },
      };
    });
    return { ok: true, message: 'House party was loud & lively! Mood +22, +55 followers, friends loved it.' };
  };

  const handleSendGiftToNpc = (npcId: string, giftCostGhs: number) => {
    const npc = (state.livingNpcs || []).find((n) => n.id === npcId);
    if (!npc) return { ok: false, message: 'Person not found.' };
    if (state.finance.momo + state.finance.bank + state.finance.cash < giftCostGhs) {
      return { ok: false, message: `Need ${formatGhs(giftCostGhs)} to buy this gift.` };
    }
    const now = Date.now();
    setState((prev) => {
      if (!prev) return prev;
      const fin = { ...prev.finance, transactions: [...prev.finance.transactions] };
      payFromAvailable(fin, giftCostGhs, 'momo');
      fin.transactions.unshift({
        id: uid('tx'),
        type: 'send',
        direction: 'out',
        amount: giftCostGhs,
        fee: 0,
        counterParty: npc.name,
        note: 'Sent thoughtful gift',
        timestamp: now,
        gameTimeLabel: currentClock.dayTimeLabel,
        method: 'momo',
      });
      return {
        ...prev,
        finance: fin,
        livingNpcs: (prev.livingNpcs || []).map((n) =>
          n.id === npcId
            ? {
                ...n,
                affection: clamp(n.affection + 12, -100, 100),
                romance:
                  n.playerRelation === 'Dating' || n.playerRelation === 'Spouse'
                    ? clamp(n.romance + 10, 0, 100)
                    : n.romance,
                memories: [`Gifted me ${formatGhs(giftCostGhs)} — very thoughtful!`, ...n.memories].slice(0, 6),
              }
            : n
        ),
        messages: [
          {
            id: uid('msg'),
            senderId: npcId,
            senderName: npc.name,
            senderRole: npc.playerRelation,
            category: npc.group === 'family' ? 'family' : 'chat',
            text: `Chale thank you so much for the ${formatGhs(giftCostGhs)} gift! You really made my day.`,
            timestamp: now,
            gameTimeLabel: currentClock.dayTimeLabel,
            read: false,
            replies: [],
          },
          ...prev.messages,
        ],
      };
    });
    return { ok: true, message: `Sent ${formatGhs(giftCostGhs)} gift to ${npc.name}!` };
  };

  // --- IN-GAME NOTIFICATIONS ---
  const handleMarkAllNotifsRead = () => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            notifications: (prev.notifications || []).map((n) => ({ ...n, read: true })),
          }
        : prev
    );
  };

  const handleClearNotifs = () => {
    setState((prev) => (prev ? { ...prev, notifications: [] } : prev));
  };

  const handleSelectNotification = (notif: GameNotification) => {
    setState((prev) =>
      prev
        ? {
            ...prev,
            notifications: (prev.notifications || []).map((n) =>
              n.id === notif.id ? { ...n, read: true } : n
            ),
          }
        : prev
    );
    setNotifOpen(false);
    if (notif.targetSection) {
      navigateTo(notif.targetSection);
    }
  };

  const handleSetSpeed = (speed: 0.5 | 1 | 2 | 5) => {
    setState((prev) => (prev ? { ...prev, speedMultiplier: speed } : prev));
  };

  const handleSetUiTheme = (uiTheme: 'light' | 'dark') => {
    setState((prev) => (prev ? { ...prev, uiTheme } : prev));
  };

  const handleSetPhoneWallpaper = (
    phoneWallpaper: 'accra_skyline' | 'gold_kente' | 'night_lagoon'
  ) => {
    setState((prev) => (prev ? { ...prev, phoneWallpaper } : prev));
  };

  const handleImportSave = (jsonText: string) => {
    try {
      const parsed = JSON.parse(jsonText) as GameState;
      if (!parsed || !parsed.initialized || !parsed.profile) {
        return { ok: false, message: 'Invalid GHANA LIFE save file.' };
      }
      const synced = advanceWorldState(migrateSavedGameState(parsed), Date.now());
      saveGameState(synced);
      setState(synced);
      return { ok: true, message: 'Save imported and synced to current time!' };
    } catch {
      return { ok: false, message: 'Could not parse JSON save data.' };
    }
  };

  const handleResetGame = () => {
    localStorage.removeItem(STORAGE_KEY);
    setPhoneOpen(false);
    setPhoneActiveApp(null);
    setNotifOpen(false);
    setActiveChatNpcId(null);
    setActiveSection('home');
    setState(null);
  };

  const unreadMessages = state.messages.filter((m) => !m.read && !m.archived).length;
  const unpaidFines = state.police.fines.filter((f) => !f.paid).length;
  const pendingBizEvents = state.businesses.reduce(
    (sum, b) => sum + (b.pendingEvents?.length || 0),
    0
  );
  const unreadNotifications = (state.notifications || []).filter((n) => !n.read).length;
  const phoneAlertBadge = unreadMessages + unpaidFines + pendingBizEvents;

  return (
    <div className="min-h-screen bg-[#FBF6EC] text-[#1C1611] flex flex-col">
      <GameFeedbackOverlay
        cashPopups={cashPopups}
        toasts={toasts}
        onDismissToast={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
        onTapToast={(t) => {
          if (t.targetSection) navigateTo(t.targetSection);
        }}
      />

      <TopStatusBar
        state={state}
        nowMs={nowMs}
        activeSection={activeSection}
        phoneOpen={phoneOpen}
        unreadNotifications={unreadNotifications}
        phoneAlertBadge={phoneAlertBadge}
        onNavigateMain={handleNavigateMain}
        onTogglePhone={handleTogglePhone}
        onOpenNotifications={() => setNotifOpen(true)}
      />

      <NotificationCenterModal
        open={notifOpen}
        notifications={state.notifications || []}
        onClose={() => setNotifOpen(false)}
        onMarkAllRead={handleMarkAllNotifsRead}
        onClearAll={handleClearNotifs}
        onSelectNotification={handleSelectNotification}
      />

      {/* MAIN LIFE HUB / BOTTOM-BAR SCREENS */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3 sm:px-6 pt-4 pb-24">
        {activeSection === 'home' && (
          <HomeScreenView
            state={state}
            nowMs={nowMs}
            onDismissOfflineSummary={() =>
              setState((prev) => (prev ? { ...prev, offlineSummary: null } : prev))
            }
            onSleep={() => {
              const r = handleHomeAction('sleep');
              pushToast(r.message, r.ok ? 'success' : 'warning');
            }}
            onShower={() => {
              const r = handleHomeAction('shower');
              pushToast(r.message, r.ok ? 'success' : 'warning');
            }}
            onOpenPhoneApp={(app) => handleOpenPhoneApp(app as PhoneAppId | null)}
            onOpenMap={() => handleNavigateMain('map')}
            onOpenBank={() => handleNavigateMain('bank')}
            onOpenProfile={() => handleNavigateMain('profile')}
            onQuickNpcAction={(npcId, action) => {
              const r = handleNpcAction(npcId, action);
              pushToast(r.message, r.ok ? 'success' : 'warning');
            }}
            onOpenChatWithNpc={(npcId) => {
              setActiveChatNpcId(npcId);
              navigateTo('messages');
            }}
          />
        )}

        {activeSection === 'map' && (
          <MapView
            state={state}
            nowMs={nowMs}
            onStartTravel={handleStartTravel}
            onOpenSection={(section) => navigateTo(section)}
            onQuickMeetNpc={(npcId) => {
              const r = handleNpcAction(npcId, 'meet');
              pushToast(r.message, r.ok ? 'success' : 'warning');
            }}
            onOpenChatWithNpc={(npcId) => {
              setActiveChatNpcId(npcId);
              navigateTo('messages');
            }}
          />
        )}

        {activeSection === 'bank' && (
          <BankView
            state={state}
            onBankTransfer={handleBankTransfer}
            onInvest={handleInvest}
            onRedeemInvestment={handleRedeemInvestment}
            onApplyLoan={handleApplyLoan}
            onRepayLoan={handleRepayLoan}
          />
        )}

        {activeSection === 'profile' && (
          <ProfileView
            state={state}
            onDismissOfflineSummary={() =>
              setState((prev) => (prev ? { ...prev, offlineSummary: null } : prev))
            }
          />
        )}
      </main>

      {/* FULL-SCREEN SMARTPHONE OS OVERLAY (17 APPS) */}
      <SmartphoneOverlay
        open={phoneOpen}
        activeApp={phoneActiveApp}
        state={state}
        nowMs={nowMs}
        unreadMessages={unreadMessages}
        unpaidFines={unpaidFines}
        pendingBizEvents={pendingBizEvents}
        onSelectApp={(app) => setPhoneActiveApp(app)}
        onPhoneHome={() => setPhoneActiveApp(null)}
        onClosePhone={() => {
          setPhoneOpen(false);
          setPhoneActiveApp(null);
        }}
      >
        {phoneActiveApp === 'industries' && (
          <IndustriesView
            state={state}
            onAcquireIndustry={handleAcquireIndustry}
            onBuyIndustryRequirement={handleBuyIndustryRequirement}
            onAcquireCorporateShares={handleAcquireCorporateShares}
          />
        )}

        {phoneActiveApp === 'education' && (
          <EducationView
            state={state}
            onEnroll={handleEnrollEducation}
            onAttendLecture={handleAttendLecture}
            onSitExam={handleSitExam}
            onToggleHostel={handleToggleHostel}
          />
        )}

        {phoneActiveApp === 'momo' && (
          <MoMoView
            state={state}
            onSendMoMo={handleSendMoMo}
            onRequestMoney={handleRequestMoney}
            onBuyAirtimeOrData={handleBuyAirtimeOrData}
            onPayUtility={handlePayUtility}
            onBuyGenerator={handleBuyGenerator}
            onRefuelGenerator={handleRefuelGenerator}
          />
        )}

        {phoneActiveApp === 'food' && (
          <LifestyleFoodView
            state={state}
            onBuyFood={handleBuyFood}
            onDoGym={handleDoGym}
            onBuyPharmacy={handleBuyPharmacy}
            onVisitHospital={handleVisitHospital}
            onHireBodyguard={handleHireBodyguard}
            onDismissBodyguard={handleDismissBodyguard}
            onWeekendHangout={handleWeekendHangout}
            onPlaceFootballBet={handlePlaceFootballBet}
          />
        )}

        {(phoneActiveApp === 'jobs' ||
          phoneActiveApp === 'hustle' ||
          phoneActiveApp === 'business') && (
          <WorkBusinessView
            mode={phoneActiveApp}
            state={state}
            onApplyCareer={handleApplyCareer}
            onWorkCareerShift={handleWorkCareerShift}
            onRequestPromotion={handleRequestPromotion}
            onStartJobShift={handleStartJobShift}
            onDoHustle={handleDoHustle}
            onLaunchBusiness={handleLaunchBusiness}
            onManageBusiness={handleManageBusiness}
            onInterviewApplicant={handleInterviewApplicant}
            onHireApplicant={handleHireApplicant}
            onRefreshApplicants={handleRefreshApplicants}
            onManageEmployee={handleManageEmployee}
            onResolveWorkplaceEvent={handleResolveWorkplaceEvent}
          />
        )}

        {(phoneActiveApp === 'houses' ||
          phoneActiveApp === 'vehicles' ||
          phoneActiveApp === 'boutique') && (
          <AssetsBoutiqueView
            mode={phoneActiveApp}
            state={state}
            onHomeAction={handleHomeAction}
            onLeaseOrBuyProperty={handleLeaseOrBuyProperty}
            onBuyFurniture={handleBuyFurniture}
            onBuyVehicle={handleBuyVehicle}
            onMaintainVehicle={handleMaintainVehicle}
            onBuyOrEquipBoutique={handleBuyOrEquipBoutique}
            onSetOutfit={handleSetOutfit}
            onHostHouseParty={handleHostHouseParty}
          />
        )}

        {phoneActiveApp === 'bank' && (
          <BankView
            state={state}
            onBankTransfer={handleBankTransfer}
            onInvest={handleInvest}
            onRedeemInvestment={handleRedeemInvestment}
            onApplyLoan={handleApplyLoan}
            onRepayLoan={handleRepayLoan}
          />
        )}

        {(phoneActiveApp === 'contacts' ||
          phoneActiveApp === 'calls' ||
          phoneActiveApp === 'browser' ||
          phoneActiveApp === 'shopping' ||
          phoneActiveApp === 'entertainment') && (
          <PhoneAppsView
            mode={phoneActiveApp}
            state={state}
            onNpcAction={handleNpcAction}
            onMakePhoneCall={handleMakePhoneCall}
            onOpenChatWithNpc={(npcId) => {
              setActiveChatNpcId(npcId);
              navigateTo('messages');
            }}
            onOpenApp={(app) => setPhoneActiveApp(app)}
            onOpenMap={() => handleNavigateMain('map')}
            onBuyFood={handleBuyFood}
            onBuyPharmacy={handleBuyPharmacy}
            onBuyOrEquipBoutique={handleBuyOrEquipBoutique}
            onBuyFurniture={handleBuyFurniture}
            onWeekendHangout={handleWeekendHangout}
            onPlaceFootballBet={handlePlaceFootballBet}
            onLikeGist={handleLikeGist}
          />
        )}

        {(phoneActiveApp === 'friends' ||
          phoneActiveApp === 'family' ||
          phoneActiveApp === 'messages') && (
          <SocialRelationsView
            mode={phoneActiveApp}
            state={state}
            initialChatNpcId={activeChatNpcId}
            onNpcAction={handleNpcAction}
            onOpenChatWithNpc={(npcId) => {
              setActiveChatNpcId(npcId);
              navigateTo('messages');
            }}
            onFamilyAction={handleFamilyAction}
            onReplyMessage={handleReplyMessage}
            onSendCustomText={handleSendCustomText}
            onMarkMessageRead={handleMarkMessageRead}
            onMarkThreadRead={handleMarkThreadRead}
            onCallNpc={(npcId) => {
              const res = handleMakePhoneCall(npcId);
              if (!res.ok) return res;
              return { ok: true, message: `${res.message} "${res.spokenLine}"` };
            }}
            onSendGift={handleSendGiftToNpc}
          />
        )}

        {phoneActiveApp === 'gist' && (
          <SocialMediaGistView
            state={state}
            onCreatePost={handleCreatePost}
            onLikeSocialPost={handleLikeSocialPost}
            onCommentSocialPost={handleCommentSocialPost}
            onLikeGist={handleLikeGist}
          />
        )}

        {(phoneActiveApp === 'government' ||
          phoneActiveApp === 'police' ||
          phoneActiveApp === 'settings') && (
          <SocialCityView
            mode={phoneActiveApp}
            state={state}
            onGovAction={handleGovAction}
            onElectionAction={handleElectionAction}
            onGovDecisionChoice={handleGovDecisionChoice}
            onGovScheduleAttend={handleGovScheduleAttend}
            onGovProjectStart={handleGovProjectStart}
            onGovMinistrySelect={handleGovMinistrySelect}
            onGovNpcAction={handleGovNpcAction}
            onPayFine={handlePayFine}
            onContestFine={handleContestFine}
            onFileReportOrDispute={handleFileReportOrDispute}
            onSetSpeed={handleSetSpeed}
            onSetUiTheme={handleSetUiTheme}
            onSetPhoneWallpaper={handleSetPhoneWallpaper}
            onImportSave={handleImportSave}
            onResetGame={handleResetGame}
          />
        )}
      </SmartphoneOverlay>
    </div>
  );
}
