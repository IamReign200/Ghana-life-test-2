import React, { useState } from 'react';
import { GameState, SocialPost } from '../../types/game';
import { getNeighborhood } from '../../data/accraData';
import { CharacterAvatar } from '../CharacterAvatar';
import { NpcAvatar } from '../NpcAvatar';
import { Bell, Flame, MessageCircle, Newspaper, Send, ThumbsUp, Users } from 'lucide-react';

interface SocialMediaGistViewProps {
  state: GameState;
  onCreatePost: (text: string, tag: SocialPost['tag']) => { ok: boolean; message: string };
  onLikeSocialPost: (postId: string) => void;
  onCommentSocialPost: (postId: string, stance: 'hype' | 'debate' | 'troll') => { ok: boolean; message: string };
  onLikeGist: (gistId: string) => void;
}

export const SocialMediaGistView: React.FC<SocialMediaGistViewProps> = ({
  state,
  onCreatePost,
  onLikeSocialPost,
  onCommentSocialPost,
  onLikeGist,
}) => {
  const [tab, setTab] = useState<'social' | 'news' | 'activity'>('social');
  const [postText, setPostText] = useState('');
  const [postTag, setPostTag] = useState<SocialPost['tag']>('Lifestyle');
  const [gistFilter, setGistFilter] = useState<string>('All');
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const hood = getNeighborhood(state.currentNeighborhoodId);
  const socialPosts = state.socialPosts || [];

  const handlePublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!postText.trim()) return;
    const r = onCreatePost(postText.trim(), postTag);
    setFeedback({ ok: r.ok, text: r.message });
    if (r.ok) setPostText('');
  };

  const gistCategories = ['All', 'Society', 'Economy', 'Traffic', 'Scandal', 'Politics', 'City Alert'];
  const visibleGist =
    gistFilter === 'All'
      ? state.gistPosts
      : state.gistPosts.filter((g) => g.category === gistFilter);

  return (
    <div className="space-y-5">
      {/* Header - Vibrant Purple/Fuchsia/Cyan Banner */}
      <div className="bg-gradient-to-r from-purple-600 via-fuchsia-600 to-cyan-600 border-2 border-cyan-300/70 rounded-3xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-lg text-white">
        <div>
          <h1 className="text-xl sm:text-2xl font-display font-extrabold flex items-center gap-2">
            <Newspaper className="w-5 h-5 text-cyan-200" /> Accra Feed & Ghana Gist
          </h1>
          <p className="text-xs text-purple-100 mt-1">
            Share updates, hype friends, and read Ghana Gist news reacting to real life in Accra.
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs bg-white text-[#1C1611] border border-purple-200 rounded-2xl px-4 py-2.5 shadow-sm">
          <div>
            <div className="text-purple-700 font-bold">Followers</div>
            <div className="font-mono tabular-nums font-extrabold text-[#1C1611] text-sm">
              {(state.profile.followers || 0).toLocaleString()}
            </div>
          </div>
          <div className="w-px h-7 bg-purple-200" />
          <div>
            <div className="text-cyan-700 font-bold">Fame</div>
            <div className="font-mono tabular-nums font-extrabold text-[#1C1611] text-sm">
              {state.profile.reputation}/100
            </div>
          </div>
        </div>
      </div>

      {/* Main Switcher */}
      <div className="grid grid-cols-3 gap-1.5 p-1 bg-white border border-purple-200 rounded-2xl shadow-sm">
        <button
          type="button"
          onClick={() => setTab('social')}
          className={`game-press min-h-[44px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
            tab === 'social'
              ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-sm'
              : 'text-[#5C4F42] hover:text-[#1C1611]'
          }`}
        >
          <Users className="w-4 h-4" /> Feed ({socialPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('news')}
          className={`game-press min-h-[44px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
            tab === 'news'
              ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-sm'
              : 'text-[#5C4F42] hover:text-[#1C1611]'
          }`}
        >
          <Newspaper className="w-4 h-4" /> Gist ({state.gistPosts.length})
        </button>
        <button
          type="button"
          onClick={() => setTab('activity')}
          className={`game-press min-h-[44px] rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 ${
            tab === 'activity'
              ? 'bg-gradient-to-r from-purple-600 to-cyan-600 text-white shadow-sm'
              : 'text-[#5C4F42] hover:text-[#1C1611]'
          }`}
        >
          <Bell className="w-4 h-4" /> Activity
        </button>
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

      {tab === 'social' ? (
        <div className="space-y-4">
          {/* Post Composer */}
          <form onSubmit={handlePublish} className="bg-white border border-purple-200/80 rounded-2xl p-4 space-y-3 shadow-sm">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1C1611]">
                Post as @{state.profile.firstName.toLowerCase()} · {hood.name}
              </span>
              <span className="text-[11px] font-semibold text-purple-700">Uses 2 MB data</span>
            </div>
            <textarea
              rows={2}
              value={postText}
              onChange={(e) => setPostText(e.target.value)}
              placeholder="Share what you’re up to, promote your shop, or start an Accra debate..."
              maxLength={220}
              className="w-full p-3 bg-[#FBF6EC] border border-amber-200 rounded-xl text-sm text-[#1C1611] placeholder:text-[#8A7B6A] resize-none"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['Lifestyle', 'Hustle', 'Hot Take', 'Drama'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPostTag(t)}
                    className={`min-h-[38px] px-3 rounded-lg text-xs font-bold border whitespace-nowrap shrink-0 ${
                      postTag === t
                        ? 'bg-purple-600 border-purple-600 text-white shadow-sm'
                        : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42] hover:text-[#1C1611]'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <button
                type="submit"
                disabled={!postText.trim()}
                className="game-press min-h-[44px] px-4 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:bg-stone-200 disabled:text-stone-500 text-zinc-950 font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
              >
                <Send className="w-3.5 h-3.5" /> Share Update
              </button>
            </div>
          </form>

          {/* Feed */}
          <div className="space-y-3">
            {socialPosts.map((post) => (
              <article
                key={post.id}
                className={`bg-white border rounded-2xl p-4 space-y-3 shadow-sm ${
                  post.isControversial ? 'border-rose-300 bg-rose-50/30' : 'border-amber-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-start gap-3">
                    {post.authorId === 'player' ? (
                      <CharacterAvatar
                        appearance={state.profile.appearance}
                        gender={state.profile.gender}
                        size="sm"
                      />
                    ) : (
                      <NpcAvatar seed={post.authorId || post.authorName} size="sm" />
                    )}
                    <div>
                      <div className="text-sm font-extrabold text-[#1C1611] flex items-center gap-1.5 flex-wrap">
                        <span>{post.authorName}</span>
                        <span className="text-xs font-medium text-[#5C4F42]">{post.authorHandle}</span>
                      </div>
                      <div className="text-[11px] font-bold text-purple-700 mt-0.5">
                        {post.tag} · {post.authorHood} · {post.gameTimeLabel}
                      </div>
                    </div>
                  </div>
                  {post.isControversial && (
                    <span className="px-2 py-0.5 rounded-md bg-rose-100 border border-rose-300 text-[11px] font-bold text-rose-700 inline-flex items-center gap-1 shrink-0">
                      <Flame className="w-3.5 h-3.5 text-rose-600" /> Hot Drama
                    </span>
                  )}
                </div>

                <p className="text-xs sm:text-sm text-[#1C1611] leading-relaxed">{post.text}</p>

                {post.comments.length > 0 && (
                  <div className="space-y-1.5 bg-[#FBF6EC] rounded-xl p-3 border border-amber-200/70">
                    {post.comments.slice(0, 3).map((c) => (
                      <div key={c.id} className="text-xs text-[#5C4F42]">
                        <strong className="text-[#1C1611]">{c.authorName}:</strong> {c.text}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onLikeSocialPost(post.id)}
                    className={`game-press min-h-[40px] px-3 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                      post.likedByPlayer
                        ? 'bg-amber-100 border-amber-400 text-amber-900'
                        : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42] hover:text-[#1C1611]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">{post.likes}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const r = onCommentSocialPost(post.id, 'hype');
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[40px] px-3 rounded-xl bg-[#FBF6EC] border border-amber-200 hover:border-emerald-400 text-xs font-bold text-emerald-800 inline-flex items-center gap-1"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-600" /> Hype
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const r = onCommentSocialPost(post.id, 'debate');
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[40px] px-3 rounded-xl bg-[#FBF6EC] border border-amber-200 hover:border-purple-400 text-xs font-bold text-purple-700"
                  >
                    Debate
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const r = onCommentSocialPost(post.id, 'troll');
                      setFeedback({ ok: r.ok, text: r.message });
                    }}
                    className="game-press min-h-[40px] px-3 rounded-xl bg-[#FBF6EC] border border-amber-200 hover:border-rose-400 text-xs font-bold text-rose-700"
                  >
                    Spark Drama
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : tab === 'news' ? (
        <div className="space-y-4">
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {gistCategories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setGistFilter(cat)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold border whitespace-nowrap shrink-0 ${
                  gistFilter === cat
                    ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                    : 'bg-white text-[#5C4F42] border-amber-200 hover:text-[#1C1611]'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            {visibleGist.map((post) => (
              <article
                key={post.id}
                className="bg-white border border-amber-200/80 rounded-2xl p-5 space-y-2.5 shadow-sm"
              >
                <div className="flex items-center justify-between text-xs text-[#5C4F42]">
                  <span className="text-purple-700 font-extrabold">
                    {post.category} · {post.neighborhoodName}
                  </span>
                  <span className="font-mono tabular-nums">{post.gameTimeLabel}</span>
                </div>
                <h2 className="text-base font-extrabold text-[#1C1611]">{post.headline}</h2>
                <p className="text-xs sm:text-sm text-[#5C4F42] leading-relaxed">{post.body}</p>
                <div className="pt-2">
                  <button
                    type="button"
                    onClick={() => onLikeGist(post.id)}
                    className={`game-press min-h-[40px] px-3.5 rounded-xl border text-xs font-bold inline-flex items-center gap-1.5 ${
                      post.likedByPlayer
                        ? 'bg-amber-100 border-amber-400 text-amber-900'
                        : 'bg-[#FBF6EC] border-amber-200 text-[#5C4F42] hover:text-[#1C1611]'
                    }`}
                  >
                    <ThumbsUp className="w-3.5 h-3.5" />
                    <span className="font-mono tabular-nums">{post.likes}</span>
                  </button>
                </div>
              </article>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="bg-white border border-purple-200 rounded-2xl p-4 space-y-2 shadow-sm">
            <div className="text-xs font-extrabold text-[#1C1611] flex items-center justify-between">
              <span>Account Activity & Mentions</span>
              <span className="text-purple-700 font-mono">
                {(state.profile.followers || 0).toLocaleString()} followers
              </span>
            </div>
            <p className="text-xs text-[#5C4F42]">
              Recent replies on your posts, viral Accra drama, and Ghana Gist stories mentioning {state.profile.firstName}.
            </p>
          </div>

          {socialPosts
            .filter((p) => p.authorId === 'player' || p.comments.length > 0)
            .slice(0, 8)
            .map((p) => (
              <div
                key={`act_${p.id}`}
                className="bg-white border border-amber-200/80 rounded-2xl p-3.5 space-y-1.5 shadow-sm"
              >
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-purple-700">
                    {p.authorId === 'player' ? 'Your Post Engagement' : `Reply on ${p.authorName}`}
                  </span>
                  <span className="text-[#8A7B6A] font-mono">{p.gameTimeLabel}</span>
                </div>
                <p className="text-xs text-[#1C1611] line-clamp-2">“{p.text}”</p>
                <div className="text-[11px] text-[#5C4F42]">
                  {p.likes} likes · {p.comments.length} comment(s)
                  {p.comments[0] ? ` — Latest: ${p.comments[0].authorName}: "${p.comments[0].text}"` : ''}
                </div>
              </div>
            ))}

          {state.gistPosts
            .filter((g) => g.headline.toLowerCase().includes(state.profile.firstName.toLowerCase()))
            .slice(0, 4)
            .map((g) => (
              <div key={`gact_${g.id}`} className="bg-purple-50 border border-purple-200 rounded-2xl p-3.5 space-y-1">
                <div className="text-[11px] font-extrabold text-purple-800">Featured in Ghana Gist!</div>
                <div className="text-xs font-bold text-[#1C1611]">{g.headline}</div>
                <div className="text-[11px] text-[#5C4F42]">{g.gameTimeLabel}</div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
};
