import {
  GistPost,
  GovernmentDocs,
  GovernmentOfficeTier,
  GovernmentProject,
  GovernmentScheduleItem,
  LifeEventLog,
  MinistryId,
  MoMoTransaction,
  GameNotification,
  PoliticalNPC,
} from '../types/game';
import {
  createDecisionForOffice,
  GOVERNMENT_OFFICE_TIERS,
  GOVERNMENT_PROJECTS_CATALOG,
  INITIAL_POLITICAL_NPCS,
  MINISTRIES,
  SCHEDULE_TEMPLATES,
} from '../data/governmentData';

function clamp(v: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, v));
}

function uid(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
}

export function inferOfficeTierFromTitle(title: string | null | undefined): GovernmentOfficeTier | null {
  if (!title) return null;
  const lower = title.toLowerCase();
  if (lower.includes('president') && !lower.includes('vice')) return 'president';
  if (lower.includes('vice president')) return 'vice_president';
  if (lower.includes('minister')) return 'minister';
  if (lower.includes('parliament') || lower.includes('mp')) return 'mp';
  return 'assembly_mayor';
}

export function buildScheduleForTier(tier: GovernmentOfficeTier): GovernmentScheduleItem[] {
  const templates = SCHEDULE_TEMPLATES[tier] || SCHEDULE_TEMPLATES.assembly_mayor;
  return templates.map((t, idx) => ({
    ...t,
    id: `gsched_${tier}_${idx}_${Math.random().toString(36).slice(2, 5)}`,
    status: 'pending',
  }));
}

export function buildProjectsForGovernment(existing?: GovernmentProject[]): GovernmentProject[] {
  const byId = new Map((existing || []).map((p) => [p.id, p]));
  return GOVERNMENT_PROJECTS_CATALOG.map((tpl) => {
    const prev = byId.get(tpl.id);
    if (prev) return prev;
    return {
      ...tpl,
      progressPercent: 0,
      status: 'available',
    };
  });
}

export function ensureGovernmentInitialized(
  gov: GovernmentDocs,
  nowGameMinutes: number,
  gameTimeLabel: string
): GovernmentDocs {
  const inferredTier = gov.officeTier ?? inferOfficeTierFromTitle(gov.electedOffice);
  const tierDef = inferredTier ? GOVERNMENT_OFFICE_TIERS[inferredTier] : null;
  const npcs =
    gov.politicalNpcs && gov.politicalNpcs.length > 0
      ? gov.politicalNpcs
      : INITIAL_POLITICAL_NPCS.map((n) => ({ ...n }));
  const projects = buildProjectsForGovernment(gov.activeProjects);
  const ministryId: MinistryId | null =
    inferredTier === 'minister' ? gov.ministryId || 'finance' : gov.ministryId ?? null;

  const scheduleItems =
    gov.scheduleItems && gov.scheduleItems.length > 0
      ? gov.scheduleItems
      : inferredTier
        ? buildScheduleForTier(inferredTier)
        : [];

  return {
    ...gov,
    officeTier: inferredTier,
    ministryId,
    termCount: gov.termCount ?? (inferredTier ? 1 : 0),
    publicApproval: gov.publicApproval ?? (inferredTier ? 62 : 50),
    politicalCapital: gov.politicalCapital ?? (inferredTier ? 55 : 25),
    governmentBudgetGhs: gov.governmentBudgetGhs ?? (tierDef ? tierDef.baseBudgetGhs : 0),
    governancePerformance: gov.governancePerformance ?? (inferredTier ? 60 : 50),
    riskStrikes: gov.riskStrikes ?? 0,
    lastSalaryPaidGameMinutes: gov.lastSalaryPaidGameMinutes ?? nowGameMinutes,
    lastPoliticalTickGameMinutes: gov.lastPoliticalTickGameMinutes ?? nowGameMinutes,
    politicalNpcs: npcs,
    activeProjects: projects,
    scheduleItems,
    activeDecision:
      gov.activeDecision ??
      (inferredTier ? createDecisionForOffice(inferredTier, ministryId, npcs, gameTimeLabel) : null),
    recentDecisions: gov.recentDecisions ?? [],
  };
}

export function activateOfficeTerm(
  gov: GovernmentDocs,
  tier: GovernmentOfficeTier,
  ministryId: MinistryId | null,
  nowGameMinutes: number,
  gameTimeLabel: string
): GovernmentDocs {
  const tierDef = GOVERNMENT_OFFICE_TIERS[tier];
  const resolvedMinistry: MinistryId | null =
    tier === 'minister' ? ministryId || gov.ministryId || 'finance' : null;
  const officialTitle =
    tier === 'minister' && resolvedMinistry
      ? `Minister (${MINISTRIES[resolvedMinistry].shortName})`
      : tierDef.title;

  const base = ensureGovernmentInitialized(
    {
      ...gov,
      electedOffice: officialTitle,
      officeTier: tier,
      ministryId: resolvedMinistry,
      electionCampaignProgress: 0,
      termCount: (gov.termCount || 0) + 1,
      publicApproval: clamp(Math.max(58, gov.publicApproval || 58)),
      politicalCapital: clamp(Math.max(54, gov.politicalCapital || 54)),
      governmentBudgetGhs: Math.max(gov.governmentBudgetGhs || 0, tierDef.baseBudgetGhs),
      governancePerformance: clamp(Math.max(60, gov.governancePerformance || 60)),
      riskStrikes: 0,
      lastSalaryPaidGameMinutes: nowGameMinutes,
      lastPoliticalTickGameMinutes: nowGameMinutes,
      scheduleItems: buildScheduleForTier(tier),
    },
    nowGameMinutes,
    gameTimeLabel
  );

  return {
    ...base,
    activeDecision: createDecisionForOffice(tier, resolvedMinistry, base.politicalNpcs || [], gameTimeLabel),
  };
}

export interface GovTickOutput {
  gov: GovernmentDocs;
  salaryEarnedGhs: number;
  newTransactions: MoMoTransaction[];
  newNotifications: GameNotification[];
  newGistPosts: GistPost[];
  newLogs: LifeEventLog[];
}

export function simulateGovernmentTick(params: {
  gov: GovernmentDocs;
  playerFirstName: string;
  playerSurname: string;
  deltaGameMinutes: number;
  newGameMinutes: number;
  gameTimeLabel: string;
  nowMs: number;
}): GovTickOutput {
  const {
    playerFirstName,
    playerSurname,
    deltaGameMinutes,
    newGameMinutes,
    gameTimeLabel,
    nowMs,
  } = params;

  let nextGov = ensureGovernmentInitialized(params.gov, newGameMinutes, gameTimeLabel);
  const newTransactions: MoMoTransaction[] = [];
  const newNotifications: GameNotification[] = [];
  const newGistPosts: GistPost[] = [];
  const newLogs: LifeEventLog[] = [];
  let salaryEarnedGhs = 0;

  const npcs = [...(nextGov.politicalNpcs || INITIAL_POLITICAL_NPCS)].map((n) => ({ ...n }));

  // 1. Advance active government projects (even while holding office)
  if (nextGov.activeProjects && nextGov.activeProjects.length > 0 && deltaGameMinutes > 0) {
    nextGov.activeProjects = nextGov.activeProjects.map((proj) => {
      if (proj.status !== 'active') return proj;
      const stepPct = (deltaGameMinutes / Math.max(60, proj.durationGameMinutes)) * 100;
      const nextPct = Math.min(100, Math.round(((proj.progressPercent || 0) + stepPct) * 10) / 10);
      if (nextPct >= 100) {
        nextGov.publicApproval = clamp((nextGov.publicApproval || 60) + proj.approvalImpact);
        nextGov.governancePerformance = clamp(
          (nextGov.governancePerformance || 60) + proj.performanceImpact
        );
        nextGov.recentDecisions = [
          `Delivered project: ${proj.title} (+${proj.approvalImpact}% Approval).`,
          ...(nextGov.recentDecisions || []),
        ].slice(0, 12);

        newGistPosts.push({
          id: uid('gist'),
          headline: `Completed: ${proj.title} Commissioned Under ${playerFirstName} ${playerSurname}`,
          body: `Accra residents welcomed the completion of ${proj.title}, raising government approval by ${proj.approvalImpact}%.`,
          category: 'Politics',
          neighborhoodName: 'Ridge',
          gameTimeLabel,
          likes: 54,
          likedByPlayer: false,
        });
        newNotifications.push({
          id: uid('notif'),
          type: 'city',
          title: `Government Project Delivered!`,
          body: `${proj.title} finished (+${proj.approvalImpact}% Public Approval).`,
          timestamp: nowMs,
          gameTimeLabel,
          read: false,
          targetSection: 'government',
        });
        newLogs.push({
          id: uid('log'),
          text: `Public project completed: ${proj.title} (+${proj.approvalImpact}% Approval).`,
          gameTimeLabel,
          category: 'city',
        });

        return {
          ...proj,
          progressPercent: 100,
          status: 'completed',
        };
      }
      return {
        ...proj,
        progressPercent: nextPct,
      };
    });
  }

  // 2. If player holds an active Government Office: salaries, schedule refresh, autonomous political NPC dynamics
  const tier = nextGov.officeTier;
  if (tier) {
    const tierDef = GOVERNMENT_OFFICE_TIERS[tier];

    // Salary payout every 360 game mins (6 Accra hours)
    const lastSalaryMin = nextGov.lastSalaryPaidGameMinutes ?? newGameMinutes;
    if (newGameMinutes - lastSalaryMin >= 360) {
      const cycles = Math.min(4, Math.floor((newGameMinutes - lastSalaryMin) / 360));
      salaryEarnedGhs = tierDef.salaryPerCycleGhs * cycles;
      nextGov.lastSalaryPaidGameMinutes = lastSalaryMin + cycles * 360;
      // Replenish monthly/cycle public budget allocation
      nextGov.governmentBudgetGhs = Math.round(
        (nextGov.governmentBudgetGhs || 0) + tierDef.baseBudgetGhs * 0.18 * cycles
      );

      newTransactions.push({
        id: uid('tx'),
        type: 'salary',
        direction: 'in',
        amount: salaryEarnedGhs,
        fee: 0,
        counterParty: 'Controller & Accountant-General',
        note: `Official stipend: ${nextGov.electedOffice || tierDef.shortTitle}`,
        timestamp: nowMs,
        gameTimeLabel,
        method: 'momo',
      });
      newLogs.push({
        id: uid('log'),
        text: `Received GH₵ ${salaryEarnedGhs.toLocaleString()} public office stipend to MoMo.`,
        gameTimeLabel,
        category: 'finance',
      });
    }

    // Autonomous Political NPC Tick every 150 game minutes
    const lastPolMin = nextGov.lastPoliticalTickGameMinutes ?? newGameMinutes;
    if (newGameMinutes - lastPolMin >= 150) {
      nextGov.lastPoliticalTickGameMinutes = newGameMinutes;

      // Refresh schedule if all done
      if (nextGov.scheduleItems && nextGov.scheduleItems.every((s) => s.status === 'completed')) {
        nextGov.scheduleItems = buildScheduleForTier(tier);
      }

      // Pick an active political NPC to act autonomously
      const activePool = npcs.filter((n) => n.allianceState !== 'Resigned');
      if (activePool.length > 0) {
        const actor = activePool[Math.floor(Math.random() * activePool.length)];
        const idx = npcs.findIndex((n) => n.id === actor.id);

        if (actor.personality === 'Hardliner' || actor.allianceState === 'Rival') {
          if (actor.ambition > 75 && Math.random() < 0.55) {
            nextGov.publicApproval = clamp((nextGov.publicApproval || 60) - 3);
            npcs[idx] = {
              ...actor,
              influence: clamp(actor.influence + 2),
              lastActionSummary: `Challenged ${playerFirstName}'s policy pace on Accra morning radio.`,
            };
            newGistPosts.push({
              id: uid('gist'),
              headline: `${actor.name} Questions Government Performance On Air`,
              body: `Citing high living costs, ${actor.name} (${actor.party}) rallied critics against ${nextGov.electedOffice || tierDef.shortTitle}.`,
              category: 'Politics',
              neighborhoodName: 'Osu',
              gameTimeLabel,
              likes: 41,
              likedByPlayer: false,
            });
          } else {
            npcs[idx] = {
              ...actor,
              ambition: clamp(actor.ambition + 2),
              lastActionSummary: 'Held closed-door caucus meeting with backbenchers.',
            };
          }
        } else if (actor.loyalty < 22 && actor.tier === 'minister' && Math.random() < 0.45) {
          // Autonomous Cabinet resignation!
          npcs[idx] = {
            ...actor,
            allianceState: 'Resigned',
            lastActionSummary: `Resigned as ${actor.officeTitle} citing irreconcilable differences.`,
          };
          nextGov.publicApproval = clamp((nextGov.publicApproval || 60) - 6);
          nextGov.politicalCapital = clamp((nextGov.politicalCapital || 55) - 7);
          newNotifications.push({
            id: uid('notif'),
            type: 'city',
            title: `Cabinet Resignation: ${actor.name}`,
            body: `${actor.officeTitle} resigned over policy tensions! Appoint a replacement in Government Office.`,
            timestamp: nowMs,
            gameTimeLabel,
            read: false,
            targetSection: 'government',
          });
          newGistPosts.push({
            id: uid('gist'),
            headline: `Breaking: ${actor.name} Resigns From Cabinet!`,
            body: `Shock resignation rocks Victoriaborg as ${actor.name} steps down over leadership disagreements.`,
            category: 'Politics',
            neighborhoodName: 'Ridge',
            gameTimeLabel,
            likes: 92,
            likedByPlayer: false,
          });
        } else if (actor.allianceState === 'Ally') {
          const boost = actor.personality === 'Technocrat' ? 3 : 2;
          nextGov.governancePerformance = clamp((nextGov.governancePerformance || 60) + boost);
          npcs[idx] = {
            ...actor,
            loyalty: clamp(actor.loyalty + 1),
            lastActionSummary: `Pushed key bipartisan support for ${playerFirstName}'s agenda.`,
          };
        } else {
          // Opportunist / Neutral moves independently
          const shift = Math.random() < 0.5 ? 3 : -3;
          npcs[idx] = {
            ...actor,
            standingWithPlayer: clamp(actor.standingWithPlayer + shift, -100, 100),
            lastActionSummary:
              shift > 0
                ? 'Signaled willingness to back upcoming budget estimates.'
                : 'Demanded extra regional concessions before voting.',
          };
        }
      }

      // Spawn a fresh interactive decision if none is currently awaiting player choice
      if (!nextGov.activeDecision) {
        nextGov.activeDecision = createDecisionForOffice(
          tier,
          nextGov.ministryId,
          npcs,
          gameTimeLabel
        );
      }

      // Accountability check: recall/impeachment if performance collapses & 3+ strikes
      if ((nextGov.publicApproval ?? 60) < 20) {
        nextGov.riskStrikes = Math.min(3, (nextGov.riskStrikes || 0) + 1);
      }
      if ((nextGov.riskStrikes || 0) >= 3 && (nextGov.publicApproval ?? 60) < 28) {
        const lostTitle = nextGov.electedOffice || tierDef.title;
        nextGov.electedOffice = null;
        nextGov.officeTier = null;
        nextGov.ministryId = null;
        nextGov.activeDecision = null;
        nextGov.riskStrikes = 0;
        newNotifications.push({
          id: uid('notif'),
          type: 'city',
          title: `Removed From Office: ${lostTitle}`,
          body: `Parliament & voters passed a no-confidence motion after repeated approval/audit failures.`,
          timestamp: nowMs,
          gameTimeLabel,
          read: false,
          targetSection: 'government',
        });
        newGistPosts.push({
          id: uid('gist'),
          headline: `Political Earthquake: ${playerFirstName} ${playerSurname} Voted Out of Office`,
          body: `After mounting controversies and falling approval, ${lostTitle} lost parliamentary backing.`,
          category: 'Politics',
          neighborhoodName: 'Cantonments',
          gameTimeLabel,
          likes: 128,
          likedByPlayer: false,
        });
      }
    }
  } else {
    // Even if player is not yet in office, political NPCs subtly shift Accra political backdrop
    const lastPolMin = nextGov.lastPoliticalTickGameMinutes ?? newGameMinutes;
    if (newGameMinutes - lastPolMin >= 360) {
      nextGov.lastPoliticalTickGameMinutes = newGameMinutes;
      const actor = npcs[Math.floor(Math.random() * npcs.length)];
      const idx = npcs.findIndex((n) => n.id === actor.id);
      npcs[idx] = {
        ...actor,
        influence: clamp(actor.influence + (Math.random() < 0.5 ? 2 : -1)),
        lastActionSummary: 'Campaigned across Greater Accra ahead of upcoming policy debates.',
      };
    }
  }

  nextGov.politicalNpcs = npcs;

  return {
    gov: nextGov,
    salaryEarnedGhs,
    newTransactions,
    newNotifications,
    newGistPosts,
    newLogs,
  };
}
