import React, { useEffect, useState } from 'react';
import { ChatMessage, GameState, LivingNPC } from '../../types/game';
import { getNeighborhood } from '../../data/accraData';
import { formatGhs } from '../../engine/simulationEngine';
import { getNpcFinancialDescriptor } from '../../engine/npcEngine';
import { NpcAvatar } from '../NpcAvatar';
import {
  Baby,
  Briefcase,
  Coffee,
  Gift,
  Heart,
  HeartCrack,
  HeartHandshake,
  MessageSquare,
  PhoneCall,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';

interface SocialRelationsViewProps {
  mode: 'friends' | 'family' | 'messages';
  state: GameState;
  initialChatNpcId?: string | null;
  onNpcAction: (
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
  ) => { ok: boolean; message: string };
  onOpenChatWithNpc: (npcId: string) => void;
  onFamilyAction: (
    action: 'date_spouse' | 'have_child' | 'divorce' | 'pay_child_fee' | 'play_child',
    childId?: string
  ) => { ok: boolean; message: string };
  onReplyMessage: (
    msgId: string,
    effect:
      | 'positive'
      | 'ask_help'
      | 'dismiss'
      | 'accept_deal'
      | 'accept_invite'
      | 'workplace_primary'
      | 'workplace_secondary'
  ) => { ok: boolean; message: string };
  onSendCustomText: (
    npcId: string,
    text: string,
    tone: 'friendly' | 'flirt' | 'negotiate' | 'confront'
  ) => { ok: boolean; message: string };
  onMarkMessageRead: (msgId: string) => void;
  onMarkThreadRead?: (senderId: string) => void;
  onCallNpc?: (npcId: string) => void;
  onSendGift: (npcId: string, giftCostGhs: number) => { ok: boolean; message: string };
}

type MsgFilterTab = 'all' | 'unread' | 'family' | 'friends_dates' | 'staff' | 'deals';

export const SocialRelationsView: React.FC<SocialRelationsViewProps> = ({
  mode,
  state,
  initialChatNpcId,
  onNpcAction,
  onOpenChatWithNpc,
  onFamilyAction,
  onReplyMessage,
  onSendCustomText,
  onMarkMessageRead,
  onMarkThreadRead,
  onCallNpc,
  onSendGift,
}) => {
  const [filterTab, setFilterTab] = useState<'nearby' | 'friends' | 'dating' | 'rivals' | 'all'>('nearby');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [encounterIndex, setEncounterIndex] = useState(0);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  // Messages state: inbox list vs open thread
  const [msgTab, setMsgTab] = useState<MsgFilterTab>('all');
  const [msgSearch, setMsgSearch] = useState('');
  const [openThreadId, setOpenThreadId] = useState<string | null>(initialChatNpcId || null);
  const [showNewChatPicker, setShowNewChatPicker] = useState(false);
  const [showResolvedArchive, setShowResolvedArchive] = useState(false);
  const [chatInput, setChatInput] = useState('');
  const [chatTone, setChatTone] = useState<'friendly' | 'flirt' | 'negotiate' | 'confront'>('friendly');

  useEffect(() => {
    if (initialChatNpcId) {
      setOpenThreadId(initialChatNpcId);
    }
  }, [initialChatNpcId]);

  useEffect(() => {
    setFeedback(null);
  }, [mode]);

  const currentHood = getNeighborhood(state.currentNeighborhoodId);
  const npcs = state.livingNpcs || [];

  if (mode === 'friends') {
    const nearbyCount = npcs.filter((n) => n.currentNeighborhoodId === state.currentNeighborhoodId).length;
    const filtered = npcs.filter((n) => {
      if (n.group === 'family') return false;
      if (filterTab === 'nearby' && n.currentNeighborhoodId !== state.currentNeighborhoodId) return false;
      if (
        filterTab === 'friends' &&
        !['Friend', 'Best Friend', 'Connection', 'Mentor', 'Acquaintance'].includes(n.playerRelation)
      ) {
        return false;
      }
      if (filterTab === 'dating' && !['Dating', 'Spouse'].includes(n.playerRelation)) return false;
      if (filterTab === 'rivals' && n.playerRelation !== 'Rival' && n.affection >= 0) return false;

      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          n.name.toLowerCase().includes(q) ||
          n.occupation.toLowerCase().includes(q) ||
          getNeighborhood(n.homeNeighborhoodId).name.toLowerCase().includes(q)
        );
      }
      return true;
    });

    const pageSize = 12;
    const pageItems = filtered.slice(page * pageSize, (page + 1) * pageSize);
    const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));

    const nearbyNpcs = npcs.filter(
      (n) => n.group !== 'family' && n.currentNeighborhoodId === state.currentNeighborhoodId
    );
    const encounterNpc =
      nearbyNpcs.length > 0 ? nearbyNpcs[encounterIndex % nearbyNpcs.length] : null;

    const renderNpcCard = (npc: LivingNPC) => {
      const homeHood = getNeighborhood(npc.homeNeighborhoodId);
      const isRival = npc.playerRelation === 'Rival' || npc.affection < 0;
      const isStranger = npc.playerRelation === 'Stranger';
      const isDatingOrSpouse = npc.playerRelation === 'Dating' || npc.playerRelation === 'Spouse';
      const finDesc = getNpcFinancialDescriptor(npc);
      const dealStake =
        npc.wealthTier === 'wealthy' ? 700 : npc.wealthTier === 'middle' ? 350 : 150;

      return (
        <div
          key={npc.id}
          className={`bg-white border-2 rounded-2xl p-4 flex flex-col justify-between gap-3 shadow-sm ${
            isRival
              ? 'border-rose-300'
              : isDatingOrSpouse
                ? 'border-pink-300'
                : 'border-amber-200/80'
          }`}
        >
          <div>
            <div className="flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-3 min-w-0">
                <NpcAvatar
                  seed={npc.id}
                  gender={npc.gender}
                  tier={npc.wealthTier}
                  size="sm"
                />
                <div className="min-w-0">
                  <div className="text-[11px] text-amber-700 font-bold truncate">
                    {npc.playerRelation} · {npc.personality} · {homeHood.name}
                  </div>
                  <h2 className="text-base font-extrabold text-[#1C1611] truncate mt-0.5">
                    {npc.name} <span className="text-xs font-medium text-[#5C4F42]">({npc.age})</span>
                  </h2>
                  <div className="text-xs text-[#5C4F42] mt-0.5 flex items-center gap-1.5 truncate">
                    <Briefcase className="w-3 h-3 text-[#8C7A68] shrink-0" />
                    <span className="truncate">
                      {npc.occupation} {npc.ownedBusinessName ? `· Owns ${npc.ownedBusinessName}` : ''}
                    </span>
                  </div>
                </div>
              </div>
              <div className="text-right font-mono tabular-nums shrink-0">
                <div className={`text-xs font-extrabold ${isRival ? 'text-rose-600' : 'text-emerald-700'}`}>
                  {npc.affection}% Bond
                </div>
                {npc.romance > 0 && (
                  <div className="text-[11px] text-pink-600 font-bold">{npc.romance}% Love</div>
                )}
              </div>
            </div>

            <div className="mt-2.5 pt-2.5 border-t border-amber-100 text-[11px] text-[#5C4F42] flex flex-wrap items-center gap-x-2 gap-y-1">
              <span className="text-sky-700 font-semibold">{npc.scheduleActivity}</span>
              <span>·</span>
              <span className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${finDesc.toneClass}`}>
                {finDesc.label}
              </span>
              <span>·</span>
              <span>Trust {Math.round(npc.trust)}%</span>
              <span>·</span>
              <span>{npc.relationshipStatus}</span>
              <span>·</span>
              <span className="font-mono tabular-nums">~{formatGhs(npc.wealthGhs)}</span>
            </div>

            {npc.memories.length > 0 && (
              <div className="mt-2 text-[11px] text-[#5C4F42] bg-[#FBF6EC] border border-amber-200 rounded-lg px-2.5 py-1.5">
                Remembers: {npc.memories[0]}
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {isStranger ? (
              <button
                type="button"
                onClick={() => {
                  const r = onNpcAction(npc.id, 'meet');
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press flex-1 min-h-[42px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs inline-flex items-center justify-center gap-1.5"
              >
                <UserPlus className="w-3.5 h-3.5" /> Say Hello & Meet
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenChatWithNpc(npc.id)}
                  className="game-press min-h-[42px] px-3 rounded-xl bg-[#FBF6EC] border border-amber-300 hover:bg-amber-50 text-xs font-bold text-[#1C1611] inline-flex items-center gap-1.5"
                >
                  <MessageSquare className="w-3.5 h-3.5 text-amber-600" /> Text
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const r = onNpcAction(npc.id, 'hangout');
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press min-h-[42px] px-3 rounded-xl bg-[#FBF6EC] border border-sky-300 hover:bg-sky-50 text-xs font-bold text-[#1C1611] inline-flex items-center gap-1.5"
                >
                  <Coffee className="w-3.5 h-3.5 text-sky-600" /> Hangout (GH₵ 35)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const r = onSendGift(npc.id, 120);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press min-h-[42px] px-3 rounded-xl bg-amber-100 border border-amber-300 hover:bg-amber-200 text-xs font-bold text-amber-900 inline-flex items-center gap-1.5"
                >
                  <Gift className="w-3.5 h-3.5 text-amber-700" /> Gift (GH₵ 120)
                </button>
                {npc.playerRelation !== 'Spouse' && (
                  <button
                    type="button"
                    onClick={() => {
                      const r = onNpcAction(npc.id, 'date');
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[42px] px-3 rounded-xl bg-pink-100 border border-pink-300 hover:bg-pink-200 text-pink-900 font-bold text-xs inline-flex items-center gap-1.5"
                  >
                    <Heart className="w-3.5 h-3.5 text-pink-600" /> Date (GH₵ 95)
                  </button>
                )}
                {npc.playerRelation === 'Dating' && npc.romance >= 55 && !state.spouseNpcId && (
                  <button
                    type="button"
                    onClick={() => {
                      const r = onNpcAction(npc.id, 'propose');
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[42px] px-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs inline-flex items-center gap-1.5"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> Propose (GH₵ 450)
                  </button>
                )}
                {npc.affection >= 30 && !isRival && (
                  <button
                    type="button"
                    onClick={() => {
                      const r = onNpcAction(npc.id, 'pitch_biz');
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[42px] px-3 rounded-xl bg-emerald-50 border border-emerald-300 hover:bg-emerald-100 text-emerald-900 font-bold text-xs inline-flex items-center gap-1"
                  >
                    <Briefcase className="w-3.5 h-3.5 text-emerald-700" /> Deal (₵{dealStake})
                  </button>
                )}
                {isRival ? (
                  <button
                    type="button"
                    onClick={() => {
                      const r = onNpcAction(npc.id, 'peace');
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[42px] px-3 rounded-xl bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs"
                  >
                    Make Peace (GH₵ 100)
                  </button>
                ) : (
                  <>
                    {npc.affection < 30 && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = onNpcAction(npc.id, 'apologize');
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className="game-press min-h-[42px] px-3 rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-800 font-bold text-xs"
                      >
                        Apologize
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const r = onNpcAction(npc.id, 'argue');
                        setFeedback({ ok: r.ok, text: r.message });
                      }}
                      className="game-press min-h-[42px] px-2.5 rounded-xl bg-white border border-stone-200 hover:border-rose-300 text-xs font-semibold text-[#5C4F42] hover:text-rose-700 inline-flex items-center gap-1"
                      title="Disagree or confront"
                    >
                      <ShieldAlert className="w-3.5 h-3.5 text-rose-500" /> Argue
                    </button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      );
    };

    return (
      <div className="space-y-5">
        <div className="bg-gradient-to-br from-pink-500 to-rose-500 border-2 border-pink-300 rounded-3xl p-5 shadow-lg text-white">
          <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
            <Users className="w-6 h-6 text-amber-200" /> Friends, Dates & Accra People
          </h1>
          <p className="text-xs text-pink-50 mt-1">
            {npcs.length} people living in Accra · {nearbyCount} around {currentHood.name} right now.
          </p>
        </div>

        {/* Live Street Encounter Card */}
        {encounterNpc && (
          <div className="bg-white border-2 border-amber-300 rounded-2xl p-4 shadow-sm space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold text-amber-700 uppercase tracking-wide">
                Street Encounter in {currentHood.name}
              </span>
              <button
                type="button"
                onClick={() => setEncounterIndex((i) => i + 1)}
                className="text-[11px] font-bold text-sky-700 hover:underline"
              >
                Spot Someone Else →
              </button>
            </div>
            <div className="flex items-center gap-3">
              <NpcAvatar
                seed={encounterNpc.id}
                gender={encounterNpc.gender}
                tier={encounterNpc.wealthTier}
                size="sm"
              />
              <div className="min-w-0 flex-1">
                <div className="text-sm font-extrabold text-[#1C1611] truncate">
                  {encounterNpc.name}{' '}
                  <span className="text-xs font-semibold text-[#5C4F42]">
                    ({encounterNpc.playerRelation})
                  </span>
                </div>
                <div className="text-xs text-[#5C4F42] truncate">
                  {encounterNpc.personality} {encounterNpc.occupation} · {encounterNpc.scheduleActivity}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const act = encounterNpc.playerRelation === 'Stranger' ? 'meet' : 'hangout';
                  const r = onNpcAction(encounterNpc.id, act);
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[38px] px-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] text-xs font-extrabold"
              >
                {encounterNpc.playerRelation === 'Stranger' ? 'Say Hi & Connect' : 'Chill Together (₵35)'}
              </button>
              <button
                type="button"
                onClick={() => onOpenChatWithNpc(encounterNpc.id)}
                className="game-press min-h-[38px] px-3 rounded-xl bg-[#FBF6EC] border border-amber-300 text-[#1C1611] text-xs font-bold"
              >
                Text
              </button>
              <button
                type="button"
                onClick={() => {
                  const r = onNpcAction(encounterNpc.id, 'argue');
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[38px] px-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold"
              >
                Confront
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-col md:flex-row gap-3">
          <div className="flex gap-1 p-1 bg-white border-2 border-amber-200 rounded-2xl flex-1 overflow-x-auto">
            {(
              [
                { id: 'nearby', label: `In ${currentHood.name}` },
                { id: 'friends', label: 'Friends' },
                { id: 'dating', label: 'Dating' },
                { id: 'rivals', label: 'Rivals' },
                { id: 'all', label: `All (${npcs.length})` },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setFilterTab(t.id);
                  setPage(0);
                }}
                className={`min-h-[40px] flex-1 px-2.5 rounded-xl text-xs font-bold whitespace-nowrap shrink-0 ${
                  filterTab === t.id ? 'bg-amber-400 text-[#1C1611]' : 'text-[#5C4F42] hover:bg-[#FBF6EC]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="relative md:w-64">
            <Search className="w-4 h-4 text-[#8C7A68] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(0);
              }}
              placeholder="Search name, job, area..."
              className="w-full min-h-[44px] pl-9 pr-3 bg-white border-2 border-amber-200 rounded-2xl text-xs text-[#1C1611]"
            />
          </div>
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

        {pageItems.length === 0 ? (
          <div className="bg-white border-2 border-amber-200 rounded-2xl p-6 text-center text-xs text-[#5C4F42]">
            Nobody matches this filter. Try switching to In {currentHood.name} or All.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">{pageItems.map(renderNpcCard)}</div>
        )}

        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-amber-300 disabled:opacity-40 text-xs font-bold text-[#1C1611]"
            >
              Previous
            </button>
            <span className="text-xs text-[#5C4F42] font-mono tabular-nums font-bold">
              Page {page + 1} of {totalPages}
            </span>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="min-h-[44px] px-4 rounded-xl bg-white border border-amber-300 disabled:opacity-40 text-xs font-bold text-[#1C1611]"
            >
              Next
            </button>
          </div>
        )}
      </div>
    );
  }

  if (mode === 'family') {
    const spouse = state.spouseNpcId ? npcs.find((n) => n.id === state.spouseNpcId) : null;
    const familyNpcs = npcs.filter((n) => n.group === 'family');
    const children = state.children || [];

    return (
      <div className="space-y-5">
        <div className="bg-gradient-to-br from-rose-500 to-pink-600 border-2 border-rose-300 rounded-3xl p-5 shadow-lg text-white">
          <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
            <HeartHandshake className="w-6 h-6 text-amber-200" /> Marriage, Kids & Family
          </h1>
          <p className="text-xs text-rose-50 mt-1">
            Look after your partner, raise your children as they grow, and stay close to your parents and siblings.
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

        {/* Spouse Card */}
        <div className="bg-white border-2 border-pink-300 rounded-3xl p-5 space-y-4 shadow-sm">
          <div className="flex items-start gap-3.5">
            {spouse && (
              <NpcAvatar
                seed={spouse.id}
                gender={spouse.gender}
                tier={spouse.wealthTier}
                size="md"
              />
            )}
            <div>
              <div className="text-xs text-pink-700 font-bold">Partner & Marriage</div>
              <h2 className="text-lg font-extrabold text-[#1C1611] mt-0.5">
                {spouse ? `Married to ${spouse.name}` : 'Single Right Now'}
              </h2>
              <p className="text-xs text-[#5C4F42] mt-0.5">
                {spouse
                  ? `${spouse.occupation} · Bond ${spouse.affection}% · Love ${spouse.romance}%`
                  : 'Meet someone in the Friends app, go on Dates, and Propose when ready.'}
              </p>
            </div>
          </div>

          {spouse && (
            <div className="flex flex-wrap gap-2 pt-2 border-t border-pink-100">
              <button
                type="button"
                onClick={() => {
                  const r = onFamilyAction('date_spouse');
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[44px] px-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs inline-flex items-center gap-1.5"
              >
                <Heart className="w-3.5 h-3.5" /> Date Night (GH₵ 120)
              </button>
              <button
                type="button"
                onClick={() => {
                  const r = onSendGift(spouse.id, 200);
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[44px] px-4 rounded-xl bg-pink-100 border border-pink-300 text-pink-900 font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Gift className="w-3.5 h-3.5" /> Send Gift (GH₵ 200)
              </button>
              <button
                type="button"
                onClick={() => {
                  const r = onFamilyAction('have_child');
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[44px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs inline-flex items-center gap-1.5"
              >
                <Baby className="w-3.5 h-3.5" /> Have a Baby (GH₵ 350)
              </button>
              <button
                type="button"
                onClick={() => {
                  const r = onFamilyAction('divorce');
                  setFeedback({ ok: r.ok, text: r.message });
                }}
                className="game-press min-h-[44px] px-4 rounded-xl bg-rose-100 border border-rose-300 text-rose-800 font-bold text-xs inline-flex items-center gap-1.5"
              >
                <HeartCrack className="w-3.5 h-3.5" /> Divorce (25% Split)
              </button>
            </div>
          )}
        </div>

        {/* Children Section */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#1C1611]">Your Children ({children.length})</h2>
          {children.length === 0 ? (
            <div className="bg-white border-2 border-amber-200 rounded-2xl p-4 text-xs text-[#5C4F42]">
              No children yet. Married couples can start a family and watch kids grow up over time.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {children.map((child) => (
                <div
                  key={child.id}
                  className="bg-white border-2 border-sky-200 rounded-2xl p-4 space-y-3 shadow-sm"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="text-xs text-sky-700 font-bold">
                        {child.gender} · Other parent: {child.otherParentName}
                      </div>
                      <h3 className="text-base font-extrabold text-[#1C1611] mt-0.5">{child.name}</h3>
                    </div>
                    <span className="font-mono tabular-nums text-xs text-amber-700 font-extrabold">
                      Age {child.ageYears.toFixed(1)} yrs
                    </span>
                  </div>

                  <div className="text-xs text-[#5C4F42] flex flex-wrap gap-3">
                    <span>Happiness: <strong className="text-[#1C1611] tabular-nums">{Math.round(child.happiness)}%</strong></span>
                    <span>·</span>
                    <span>School Fees: <strong className="text-rose-600 tabular-nums">{formatGhs(child.schoolFeeDueGhs)}</strong></span>
                  </div>

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const r = onFamilyAction('play_child', child.id);
                        setFeedback({ ok: r.ok, text: r.message });
                      }}
                      className="game-press flex-1 min-h-[42px] rounded-xl bg-[#FBF6EC] border border-amber-300 hover:bg-amber-50 text-xs font-bold text-[#1C1611]"
                    >
                      Play & Spend Time
                    </button>
                    {child.schoolFeeDueGhs > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          const r = onFamilyAction('pay_child_fee', child.id);
                          setFeedback({ ok: r.ok, text: r.message });
                        }}
                        className="game-press flex-1 min-h-[42px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs"
                      >
                        Pay Fees ({formatGhs(child.schoolFeeDueGhs)})
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Parents & Siblings */}
        <div className="space-y-3">
          <h2 className="text-sm font-extrabold text-[#1C1611]">Parents & Family</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {familyNpcs.map((c) => (
              <div
                key={c.id}
                className="bg-white border-2 border-amber-200 rounded-2xl p-4 space-y-3 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    <NpcAvatar seed={c.id} gender={c.gender} tier={c.wealthTier} size="sm" />
                    <div>
                      <div className="text-xs text-amber-700 font-bold">
                        {c.playerRelation} · {getNeighborhood(c.homeNeighborhoodId).name}
                      </div>
                      <h3 className="text-base font-extrabold text-[#1C1611] mt-0.5">{c.name}</h3>
                      <div className="text-xs text-[#5C4F42]">
                        {c.occupation} · {c.phoneNumber}
                      </div>
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums text-xs text-rose-600 font-extrabold">
                    {c.affection}% Bond
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-amber-100">
                  <button
                    type="button"
                    onClick={() => {
                      const r = onNpcAction(c.id, 'call');
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[42px] rounded-xl bg-[#FBF6EC] border border-sky-300 text-xs font-bold text-[#1C1611] inline-flex items-center justify-center gap-1"
                  >
                    <PhoneCall className="w-3.5 h-3.5 text-sky-600" /> Call
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenChatWithNpc(c.id)}
                    className="game-press min-h-[42px] rounded-xl bg-[#FBF6EC] border border-amber-300 text-xs font-bold text-[#1C1611]"
                  >
                    Message
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const r = onSendGift(c.id, 120);
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[42px] rounded-xl bg-amber-400 hover:bg-amber-300 text-[#1C1611] font-extrabold text-xs inline-flex items-center justify-center gap-1"
                  >
                    <Gift className="w-3.5 h-3.5" /> Gift GH₵ 120
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // MESSAGES MODE (Threaded Conversations Inbox + WhatsApp-Style Chat Thread)
  const knownContacts = npcs.filter((n) => n.playerRelation !== 'Stranger');

  const getMessageGroup = (msg: ChatMessage): Exclude<MsgFilterTab, 'all' | 'unread'> => {
    const role = (msg.senderRole || '').toLowerCase();
    if (
      msg.category === 'family' ||
      role.includes('mother') ||
      role.includes('father') ||
      role.includes('sibling') ||
      role.includes('family')
    ) {
      return 'family';
    }
    if (
      msg.category === 'staff' ||
      role.includes('manager') ||
      role.includes('cashier') ||
      role.includes('driver') ||
      role.includes('security') ||
      role.includes('staff')
    ) {
      return 'staff';
    }
    if (msg.category === 'business_deal' || msg.category === 'alert') {
      return 'deals';
    }
    return 'friends_dates';
  };

  const getRelationshipBadge = (msg: ChatMessage): { label: string; style: string } => {
    const group = getMessageGroup(msg);
    const role = (msg.senderRole || '').toLowerCase();
    if (msg.category === 'rival' || role.includes('rival')) {
      return { label: 'Rival', style: 'bg-rose-100 text-rose-800 border-rose-300' };
    }
    if (group === 'family') {
      return { label: 'Family', style: 'bg-pink-100 text-pink-800 border-pink-300' };
    }
    if (group === 'staff') {
      return { label: 'Staff', style: 'bg-amber-100 text-amber-900 border-amber-300' };
    }
    if (group === 'deals') {
      return { label: 'Deal', style: 'bg-emerald-100 text-emerald-800 border-emerald-300' };
    }
    if (role.includes('dating') || role.includes('spouse')) {
      return { label: 'Partner', style: 'bg-fuchsia-100 text-fuchsia-800 border-fuchsia-300' };
    }
    return { label: 'Friend', style: 'bg-sky-100 text-sky-800 border-sky-300' };
  };

  // Group all messages into conversations keyed by senderId
  interface ConversationThread {
    senderId: string;
    senderName: string;
    senderRole: string;
    latest: ChatMessage;
    messages: ChatMessage[];
    unreadCount: number;
    npc?: LivingNPC;
  }

  const activeMessages = state.messages.filter((m) => !m.archived);
  const archivedMessages = state.messages.filter((m) => Boolean(m.archived));

  const threadsMap: Record<string, ConversationThread> = {};
  for (const msg of activeMessages) {
    const key = msg.senderId || msg.senderName;
    if (!threadsMap[key]) {
      threadsMap[key] = {
        senderId: key,
        senderName: msg.senderName,
        senderRole: msg.senderRole,
        latest: msg,
        messages: [],
        unreadCount: 0,
        npc: npcs.find((n) => n.id === key),
      };
    }
    threadsMap[key].messages.push(msg);
    if (!msg.read) threadsMap[key].unreadCount += 1;
    if (msg.timestamp > threadsMap[key].latest.timestamp) {
      threadsMap[key].latest = msg;
    }
  }

  const allThreads = Object.values(threadsMap).sort(
    (a, b) => b.latest.timestamp - a.latest.timestamp
  );

  const qMsg = msgSearch.trim().toLowerCase();
  const filteredThreads = allThreads.filter((th) => {
    const groupOk =
      msgTab === 'all'
        ? true
        : msgTab === 'unread'
          ? th.unreadCount > 0
          : getMessageGroup(th.latest) === msgTab;
    const searchOk =
      !qMsg ||
      th.senderName.toLowerCase().includes(qMsg) ||
      th.senderRole.toLowerCase().includes(qMsg) ||
      th.latest.text.toLowerCase().includes(qMsg);
    return groupOk && searchOk;
  });

  const activeThread = openThreadId ? threadsMap[openThreadId] : undefined;
  const activeNpc = openThreadId ? npcs.find((n) => n.id === openThreadId) : undefined;

  const openThread = (senderId: string) => {
    setOpenThreadId(senderId);
    setShowNewChatPicker(false);
    const th = threadsMap[senderId];
    if (th && th.unreadCount > 0) {
      if (onMarkThreadRead) {
        onMarkThreadRead(senderId);
      } else {
        th.messages.forEach((m) => {
          if (!m.read) onMarkMessageRead(m.id);
        });
      }
    }
  };

  const handleSendText = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeNpc || !chatInput.trim()) return;
    const r = onSendCustomText(activeNpc.id, chatInput.trim(), chatTone);
    setFeedback({ ok: r.ok, text: r.message });
    if (r.ok) setChatInput('');
  };

  const QUICK_REPLIES: { label: string; text: string; tone: 'friendly' | 'flirt' | 'negotiate' | 'confront' }[] = [
    { label: 'Chale how far?', text: 'Chale how far? Hope your day in Accra is moving well.', tone: 'friendly' },
    { label: 'Link up later?', text: 'Free this evening? Let us link up and chill.', tone: 'flirt' },
    { label: 'Any deal?', text: 'Do you have any business or hustle plug today?', tone: 'negotiate' },
    { label: 'Watch yourself', text: 'I heard what you have been saying around town.', tone: 'confront' },
  ];

  // ACTIVE CONVERSATION THREAD SCREEN
  if (openThreadId && (activeThread || activeNpc)) {
    const partnerName = activeNpc?.name || activeThread?.senderName || 'Chat';
    const partnerRole = activeNpc
      ? `${activeNpc.playerRelation} · ${activeNpc.occupation}`
      : activeThread?.senderRole || '';
    const orderedMsgs = activeThread
      ? [...activeThread.messages].sort((a, b) => a.timestamp - b.timestamp)
      : [];

    return (
      <div className="space-y-3">
        {/* Chat Thread Header */}
        <div className="bg-gradient-to-r from-emerald-600 to-green-700 rounded-2xl px-3.5 py-3 text-white flex items-center justify-between gap-2 shadow-sm">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setOpenThreadId(null)}
              className="game-press px-2.5 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-xs font-extrabold shrink-0"
            >
              ← Chats
            </button>
            <NpcAvatar
              seed={activeNpc?.id || openThreadId}
              gender={activeNpc?.gender}
              tier={activeNpc?.wealthTier}
              size="sm"
            />
            <div className="min-w-0">
              <div className="text-sm font-extrabold truncate">{partnerName}</div>
              <div className="text-[11px] text-emerald-100 truncate">
                {partnerRole}
                {activeNpc ? ` · Bond ${activeNpc.affection}%` : ''}
              </div>
            </div>
          </div>

          {activeNpc && (
            <button
              type="button"
              onClick={() => {
                if (onCallNpc) {
                  onCallNpc(activeNpc.id);
                } else {
                  const r = onNpcAction(activeNpc.id, 'call');
                  setFeedback({ ok: r.ok, text: r.message });
                }
              }}
              className="game-press min-h-[36px] px-3 rounded-xl bg-white text-emerald-800 hover:bg-emerald-50 text-xs font-extrabold inline-flex items-center gap-1.5 shrink-0 shadow-xs"
            >
              <PhoneCall className="w-3.5 h-3.5" /> Call
            </button>
          )}
        </div>

        {feedback && (
          <div
            className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border ${
              feedback.ok
                ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
                : 'bg-rose-50 border-rose-300 text-rose-900'
            }`}
          >
            {feedback.text}
          </div>
        )}

        {/* Chat Bubbles Area */}
        <div className="bg-[#EFE7DA] border-2 border-amber-200/80 rounded-2xl p-3.5 space-y-3 max-h-[360px] overflow-y-auto shadow-inner">
          {orderedMsgs.length === 0 ? (
            <div className="text-center py-8 text-xs text-[#5C4F42] bg-white/75 rounded-xl p-4">
              Start a conversation with <strong>{partnerName}</strong> below!
            </div>
          ) : (
            orderedMsgs.map((msg) => (
              <div key={msg.id} className="space-y-2">
                {/* Historical turns inside this message */}
                {msg.history &&
                  msg.history.map((h) => (
                    <div
                      key={h.id}
                      className={`flex ${h.from === 'player' ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs shadow-xs ${
                          h.from === 'player'
                            ? 'bg-emerald-600 text-white rounded-br-sm'
                            : 'bg-white text-[#1C1611] border border-amber-200 rounded-bl-sm'
                        }`}
                      >
                        <p className="leading-snug">{h.text}</p>
                        <div
                          className={`text-[9px] mt-1 font-mono ${
                            h.from === 'player' ? 'text-emerald-100 text-right' : 'text-[#7C6D5E]'
                          }`}
                        >
                          {h.gameTimeLabel}
                        </div>
                      </div>
                    </div>
                  ))}

                {/* Incoming NPC Message Bubble */}
                <div className="flex justify-start">
                  <div className="max-w-[88%] bg-white border border-amber-200 rounded-2xl rounded-bl-sm px-3.5 py-2.5 text-xs text-[#1C1611] shadow-xs space-y-2">
                    <p className="leading-relaxed">{msg.text}</p>
                    <div className="text-[10px] font-mono text-[#7C6D5E] flex items-center justify-between gap-2">
                      <span>{msg.gameTimeLabel}</span>
                      {!msg.read && (
                        <button
                          type="button"
                          onClick={() => onMarkMessageRead(msg.id)}
                          className="text-emerald-700 font-sans font-bold"
                        >
                          Mark read
                        </button>
                      )}
                    </div>

                    {msg.replies && msg.replies.length > 0 && (
                      <div className="pt-2 border-t border-amber-100 flex flex-wrap gap-1.5">
                        {msg.replies.map((rep) => (
                          <button
                            key={rep.label}
                            type="button"
                            onClick={() => {
                              const r = onReplyMessage(msg.id, rep.effect);
                              setFeedback({ ok: r.ok, text: r.message });
                            }}
                            className="game-press min-h-[34px] px-2.5 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-[11px] font-extrabold text-[#1C1611]"
                          >
                            {rep.label}
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Reply Composer (only for living NPC threads) */}
        {activeNpc ? (
          <form onSubmit={handleSendText} className="bg-white border-2 border-amber-200 rounded-2xl p-3 space-y-2.5 shadow-sm">
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr.label}
                  type="button"
                  onClick={() => {
                    const r = onSendCustomText(activeNpc.id, qr.text, qr.tone);
                    setFeedback({ ok: r.ok, text: r.message });
                  }}
                  className="game-press px-2.5 py-1.5 rounded-xl bg-[#FBF6EC] hover:bg-amber-100 border border-amber-200 text-[11px] font-bold text-[#1C1611] whitespace-nowrap shrink-0"
                >
                  {qr.label}
                </button>
              ))}
            </div>

            <div className="flex gap-1.5 flex-wrap">
              {(
                [
                  { id: 'friendly', label: 'Friendly' },
                  { id: 'flirt', label: 'Flirt' },
                  { id: 'negotiate', label: 'Business' },
                  { id: 'confront', label: 'Call Out' },
                ] as const
              ).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setChatTone(t.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border ${
                    chatTone === t.id
                      ? 'bg-amber-400 text-[#1C1611] border-amber-500'
                      : 'bg-[#FBF6EC] text-[#5C4F42] border-amber-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={`Message ${activeNpc.name}...`}
                className="flex-1 min-h-[42px] px-3 bg-[#FBF6EC] border border-amber-300 rounded-xl text-xs sm:text-sm text-[#1C1611]"
              />
              <button
                type="submit"
                disabled={!chatInput.trim()}
                className="game-press min-h-[42px] px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-stone-200 disabled:text-stone-400 text-white font-extrabold text-xs inline-flex items-center gap-1.5"
              >
                <Send className="w-3.5 h-3.5" /> Send
              </button>
            </div>
          </form>
        ) : (
          <div className="bg-white border border-amber-200 rounded-xl p-3 text-[11px] text-[#5C4F42] text-center">
            System / notice thread — replies are automated alerts.
          </div>
        )}
      </div>
    );
  }

  // CONVERSATION INBOX LIST SCREEN
  const unreadTotal = activeMessages.filter((m) => !m.read).length;

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-emerald-500 to-green-600 border-2 border-emerald-300 rounded-2xl p-4 shadow-md text-white flex items-center justify-between gap-3">
        <div>
          <h1 className="text-lg font-display font-extrabold flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-amber-200" /> Messages
          </h1>
          <p className="text-[11px] text-emerald-50 mt-0.5">
            {unreadTotal > 0 ? `${unreadTotal} unread message(s)` : 'All caught up with Accra chats'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowNewChatPicker((v) => !v)}
          className="game-press min-h-[38px] px-3 rounded-xl bg-white text-emerald-800 font-extrabold text-xs shrink-0 shadow-xs"
        >
          {showNewChatPicker ? 'Cancel' : '+ New Chat'}
        </button>
      </div>

      {feedback && (
        <div
          className={`rounded-xl px-3.5 py-2.5 text-xs font-semibold border ${
            feedback.ok
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          {feedback.text}
        </div>
      )}

      {showNewChatPicker && (
        <div className="bg-white border-2 border-emerald-300 rounded-2xl p-3 space-y-2 shadow-sm">
          <div className="text-xs font-extrabold text-[#1C1611]">Start Conversation With:</div>
          <div className="max-h-48 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {knownContacts.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => openThread(c.id)}
                className="text-left px-3 py-2 rounded-xl bg-[#FBF6EC] hover:bg-emerald-50 border border-amber-200 flex items-center gap-2.5"
              >
                <NpcAvatar seed={c.id} gender={c.gender} tier={c.wealthTier} size="sm" />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#1C1611] truncate">{c.name}</div>
                  <div className="text-[10px] text-[#5C4F42] truncate">
                    {c.playerRelation} · {c.occupation}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Search & Category Filter Tabs */}
      <div className="bg-white border border-emerald-200 rounded-2xl p-3 space-y-2">
        <div className="relative">
          <Search className="w-4 h-4 text-[#8C7A68] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={msgSearch}
            onChange={(e) => setMsgSearch(e.target.value)}
            placeholder="Search conversations..."
            className="w-full min-h-[38px] pl-9 pr-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-xs text-[#1C1611]"
          />
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {(
            [
              { id: 'all', label: `All (${allThreads.length})` },
              { id: 'unread', label: `Unread (${unreadTotal})` },
              { id: 'family', label: 'Family' },
              { id: 'friends_dates', label: 'Friends & Dates' },
              { id: 'staff', label: 'Staff' },
              { id: 'deals', label: 'Deals' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setMsgTab(t.id)}
              className={`min-h-[34px] px-2.5 rounded-xl text-[11px] font-bold whitespace-nowrap shrink-0 border ${
                msgTab === t.id
                  ? 'bg-emerald-500 border-emerald-600 text-white'
                  : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42] hover:bg-amber-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation List */}
      <div className="space-y-2">
        {filteredThreads.length === 0 ? (
          <div className="bg-white border border-amber-200 rounded-2xl p-6 text-center text-xs text-[#5C4F42]">
            No conversations match this filter. Tap <strong>+ New Chat</strong> to message someone!
          </div>
        ) : (
          filteredThreads.map((th) => {
            const badge = getRelationshipBadge(th.latest);
            return (
              <button
                key={th.senderId}
                type="button"
                onClick={() => openThread(th.senderId)}
                className={`w-full text-left rounded-2xl p-3.5 border-2 transition-colors flex items-center justify-between gap-3 shadow-xs ${
                  th.unreadCount > 0
                    ? 'bg-amber-50 border-amber-400 hover:bg-amber-100/70'
                    : 'bg-white border-amber-200/80 hover:bg-[#FFFDF8]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <NpcAvatar
                    seed={th.senderId || th.senderName}
                    gender={th.npc?.gender}
                    tier={th.npc?.wealthTier}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs sm:text-sm font-extrabold text-[#1C1611] truncate">
                        {th.senderName}
                      </span>
                      <span className={`px-1.5 py-0.5 rounded-md border text-[10px] font-bold ${badge.style}`}>
                        {badge.label}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C4F42] truncate mt-0.5">
                      {th.latest.text}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[10px] font-mono tabular-nums text-[#7C6D5E]">
                    {th.latest.gameTimeLabel}
                  </span>
                  {th.unreadCount > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-emerald-600 text-white text-[10px] font-mono font-bold flex items-center justify-center">
                      {th.unreadCount}
                    </span>
                  )}
                </div>
              </button>
            );
          })
        )}
      </div>

      {/* Hidden-by-Default Resolved Archive Drawer */}
      {archivedMessages.length > 0 && (
        <div className="pt-2 border-t border-amber-200/70">
          <button
            type="button"
            onClick={() => setShowResolvedArchive((v) => !v)}
            className="text-[11px] font-bold text-[#7C6D5E] hover:text-[#1C1611] flex items-center gap-1.5"
          >
            <span>
              {showResolvedArchive
                ? `Hide Resolved Archive (${archivedMessages.length})`
                : `View Resolved Archive (${archivedMessages.length})`}
            </span>
          </button>

          {showResolvedArchive && (
            <div className="mt-2 space-y-1.5 max-h-56 overflow-y-auto">
              {archivedMessages.slice(0, 20).map((m) => (
                <div
                  key={m.id}
                  className="bg-white/75 border border-amber-200/60 rounded-xl px-3 py-2 text-[11px] flex items-start justify-between gap-2 opacity-80"
                >
                  <div className="min-w-0">
                    <div className="font-bold text-[#1C1611] truncate">
                      {m.senderName} <span className="font-normal text-[#7C6D5E]">· {m.senderRole}</span>
                    </div>
                    <p className="text-[#5C4F42] truncate">{m.text}</p>
                  </div>
                  <span className="text-[10px] font-mono text-[#7C6D5E] shrink-0">Resolved</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
