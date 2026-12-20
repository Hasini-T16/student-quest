import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowBigUp,
  Bookmark,
  CheckCircle2,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Swords,
  Users,
  X,
} from 'lucide-react';
import { INITIAL_FRIENDS_ACTIVITY } from '@/data/communityData';
import { LEARNING_WORLDS } from '@/data/subjects';
import { cn } from '@/lib/cn';
import { useQuestStore } from '@/store/useQuestStore';
import type { CommunityPostType, GameModeId } from '@/types';

const TYPE_META: Record<CommunityPostType, { label: string; style: string }> = {
  doubt: { label: 'Doubt', style: 'border-amber-500/35 bg-amber-500/15 text-amber-300' },
  explanation: { label: 'Explanation', style: 'border-emerald-500/35 bg-emerald-500/15 text-emerald-300' },
  question: { label: 'Question', style: 'border-sky-500/35 bg-sky-500/15 text-sky-300' },
  quest: { label: 'Custom Quest', style: 'border-violet-500/40 bg-violet-500/20 text-violet-200' },
};

export function CommunityPage() {
  const {
    state,
    addCommunityPost,
    addReply,
    toggleUpvotePost,
    toggleBookmarkPost,
    sendFriendChallenge,
    answerCustomQuiz,
    completeFriendChallenge,
  } = useQuestStore();

  const [activeTab, setActiveTab] = useState<'all' | CommunityPostType>('all');
  const [composerOpen, setComposerOpen] = useState(false);
  const [challengeOpen, setChallengeOpen] = useState(false);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [expandedPostId, setExpandedPostId] = useState<string | null>(null);
  const [quizAttempts, setQuizAttempts] = useState<Record<string, number>>({});

  // Composer fields (supports Quest Creator!)
  const [postType, setPostType] = useState<CommunityPostType>('doubt');
  const [subjectId, setSubjectId] = useState('dsa');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tagsText, setTagsText] = useState('');
  const [optA, setOptA] = useState('');
  const [optB, setOptB] = useState('');
  const [optC, setOptC] = useState('');
  const [optD, setOptD] = useState('');
  const [answerIdx, setAnswerIdx] = useState(0);
  const [quizExpl, setQuizExpl] = useState('');

  // Friend challenge modal
  const [friendName, setFriendName] = useState(INITIAL_FRIENDS_ACTIVITY[0].name);
  const [challengeMode, setChallengeMode] = useState<GameModeId>('quiz-rush');
  const [challengeSubject, setChallengeSubject] = useState('dsa');
  const [challengeNote, setChallengeNote] = useState('First to 100% accuracy wins!');

  const filteredPosts = useMemo(() => {
    if (activeTab === 'all') return state.posts;
    return state.posts.filter((p) => p.type === activeTab);
  }, [activeTab, state.posts]);

  const handlePublish = () => {
    if (!title.trim() || !content.trim()) return;
    const tags = tagsText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    const customQuiz =
      postType === 'quest' && optA.trim() && optB.trim()
        ? {
            options: [optA, optB, optC, optD].filter((o) => o.trim().length > 0),
            answerIndex: Math.min(answerIdx, 3),
            explanation: quizExpl.trim() || 'Community-created challenge explanation.',
          }
        : undefined;

    addCommunityPost({
      type: postType,
      subjectId,
      title: title.trim(),
      content: content.trim(),
      tags: tags.length > 0 ? tags : [subjectId],
      customQuiz,
    });
    setTitle('');
    setContent('');
    setTagsText('');
    setOptA('');
    setOptB('');
    setOptC('');
    setOptD('');
    setQuizExpl('');
    setComposerOpen(false);
  };

  const handleSendChallenge = () => {
    sendFriendChallenge({
      friendName,
      mode: challengeMode,
      subjectId: challengeSubject,
      note: challengeNote,
    });
    setChallengeOpen(false);
  };

  return (
    <div className="space-y-6 pb-8">
      <section className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/35 bg-violet-500/15 px-3 py-1 text-xs font-semibold text-violet-200">
            <Users className="h-3.5 w-3.5 text-cyan-300" />
            <span>Peer Learning & Quest Creator</span>
          </div>
          <h1 className="text-3xl font-extrabold text-white">
            Community <span className="text-gradient-cyber">Hub</span>
          </h1>
          <p className="text-sm text-slate-300">
            Ask doubts, share mental-model explanations, post real interview questions, challenge
            friends, and publish playable quests with Quest Creator.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setChallengeOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-sky-400/40 bg-sky-500/15 px-4 py-2.5 text-xs font-bold text-sky-200 hover:bg-sky-500/25 cursor-pointer"
          >
            <Swords className="h-4 w-4" /> Challenge Friend
          </button>
          <button
            type="button"
            onClick={() => setComposerOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2.5 text-xs font-extrabold text-white shadow-[0_0_24px_-6px_rgba(139,92,246,0.7)] hover:brightness-110 cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Create Post / Quest
          </button>
        </div>
      </section>

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        {(['all', 'doubt', 'explanation', 'question', 'quest'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={cn(
              'rounded-xl border px-3.5 py-2 text-xs font-bold capitalize transition-all cursor-pointer',
              activeTab === tab
                ? 'border-violet-400 bg-violet-500/25 text-white'
                : 'border-slate-800 bg-[#060b1d] text-slate-400 hover:text-slate-200',
            )}
          >
            {tab === 'all' ? 'All Feed' : TYPE_META[tab].label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Feed */}
        <div className="space-y-4 lg:col-span-8">
          {filteredPosts.map((post) => {
            const upvoted = state.upvotedPostIds.includes(post.id);
            const saved = state.bookmarkedPostIds.includes(post.id);
            const isExpanded = expandedPostId === post.id;
            const pickedOpt = quizAttempts[post.id];

            return (
              <article key={post.id} className="glass-panel rounded-3xl p-5 sm:p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider',
                        TYPE_META[post.type].style,
                      )}
                    >
                      {TYPE_META[post.type].label}
                    </span>
                    <span className="rounded-lg bg-slate-800/80 px-2 py-0.5 text-[10px] font-semibold uppercase text-slate-300">
                      {post.subjectId}
                    </span>
                  </div>
                  <span className="text-[11px] text-slate-500">
                    {post.author} · {post.college} · {post.createdAt}
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-white">{post.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">{post.content}</p>
                </div>

                {/* Embedded playable Custom Quest quiz */}
                {post.customQuiz ? (
                  <div className="rounded-2xl border border-violet-500/30 bg-[#05091a] p-4 space-y-2.5">
                    <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-violet-300">
                      <Sparkles className="h-3.5 w-3.5" /> Playable Community Quest
                    </p>
                    <div className="grid gap-2 sm:grid-cols-2">
                      {post.customQuiz.options.map((opt, idx) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => {
                            setQuizAttempts((prev) => ({ ...prev, [post.id]: idx }));
                            if (post.customQuiz) {
                              answerCustomQuiz(post.id, idx === post.customQuiz.answerIndex);
                            }
                          }}
                          className={cn(
                            'rounded-xl border px-3 py-2 text-left text-xs transition-colors cursor-pointer',
                            pickedOpt === undefined
                              ? 'border-slate-800 bg-slate-950/70 text-slate-200 hover:border-violet-400'
                              : idx === post.customQuiz?.answerIndex
                                ? 'border-emerald-400 bg-emerald-500/20 text-emerald-100'
                                : pickedOpt === idx
                                  ? 'border-rose-400 bg-rose-500/20 text-rose-100'
                                  : 'border-slate-800/60 bg-slate-950/40 text-slate-500',
                          )}
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                    {pickedOpt !== undefined ? (
                      <p className="text-xs text-emerald-200">
                        {pickedOpt === post.customQuiz.answerIndex ? 'Correct! ' : 'Not quite. '}
                        {post.customQuiz.explanation}
                      </p>
                    ) : null}
                  </div>
                ) : null}

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800/80 pt-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => toggleUpvotePost(post.id)}
                      className={cn(
                        'inline-flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer',
                        upvoted
                          ? 'border-violet-400 bg-violet-500/25 text-violet-200'
                          : 'border-slate-800 bg-[#060b1d] text-slate-300 hover:border-violet-400/60',
                      )}
                    >
                      <ArrowBigUp className={cn('h-4 w-4', upvoted && 'fill-current')} />
                      {post.upvotes}
                    </button>
                    <button
                      type="button"
                      onClick={() => setExpandedPostId(isExpanded ? null : post.id)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-[#060b1d] px-3 py-1.5 text-xs font-semibold text-slate-300 hover:border-slate-600 cursor-pointer"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      {post.replies.length} {post.replies.length === 1 ? 'Reply' : 'Replies'}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleBookmarkPost(post.id)}
                      aria-label="Bookmark post"
                      className={cn(
                        'rounded-xl border p-1.5 transition-colors cursor-pointer',
                        saved
                          ? 'border-amber-400/50 bg-amber-500/15 text-amber-300'
                          : 'border-slate-800 bg-[#060b1d] text-slate-400 hover:text-white',
                      )}
                    >
                      <Bookmark className={cn('h-3.5 w-3.5', saved && 'fill-current')} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {post.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-lg bg-slate-900 px-2 py-0.5 text-[10px] text-slate-400"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {isExpanded ? (
                  <div className="space-y-3 rounded-2xl border border-slate-800 bg-[#05091a] p-4">
                    {post.replies.map((rep) => (
                      <div key={rep.id} className="space-y-1 border-b border-slate-800/80 pb-2.5 last:border-b-0 last:pb-0">
                        <p className="text-[11px] font-bold text-cyan-300">
                          {rep.author} <span className="font-normal text-slate-500">· {rep.college} · {rep.createdAt}</span>
                        </p>
                        <p className="text-xs text-slate-200">{rep.content}</p>
                      </div>
                    ))}
                    <div className="flex gap-2 pt-1">
                      <input
                        type="text"
                        value={replyDrafts[post.id] ?? ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                        }
                        placeholder="Add your explanation (+20 XP)..."
                        className="flex-1 rounded-xl border border-slate-800 bg-slate-950 px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500 focus:border-violet-400 focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const text = replyDrafts[post.id]?.trim();
                          if (!text) return;
                          addReply(post.id, text);
                          setReplyDrafts((prev) => ({ ...prev, [post.id]: '' }));
                        }}
                        className="rounded-xl bg-violet-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-violet-500 cursor-pointer"
                        aria-label="Send reply"
                      >
                        <Send className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ) : null}
              </article>
            );
          })}
        </div>

        {/* Right sidebar: Active Friend Challenges */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="glass-panel rounded-3xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white">Sent Friend Challenges</h2>
              <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                {state.friendChallenges.length}
              </span>
            </div>
            {state.friendChallenges.length === 0 ? (
              <p className="text-xs text-slate-400">
                No challenges sent yet. Throw down a gauntlet in Quiz Rush, Logic Arena, Syntax Sprint, or Pseudo Quest!
              </p>
            ) : (
              <div className="space-y-2.5">
                {state.friendChallenges.map((fc) => (
                  <div
                    key={fc.id}
                    className="rounded-2xl border border-slate-800 bg-[#05091a] p-3 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="font-bold text-white">{fc.friendName}</p>
                      <span
                        className={cn(
                          'rounded-full px-2 py-0.5 text-[9px] font-bold uppercase',
                          fc.status === 'completed'
                            ? 'bg-emerald-500/15 text-emerald-300'
                            : 'bg-sky-500/15 text-sky-300',
                        )}
                      >
                        {fc.status}
                      </span>
                    </div>
                    <p className="text-violet-300 capitalize">
                      {fc.mode.replace('-', ' ')} · {fc.subjectId.toUpperCase()}
                    </p>
                    <p className="text-slate-400">{fc.note}</p>
                    <div className="flex items-center gap-2 pt-1">
                      <Link
                        to={`/arena/${fc.mode}`}
                        className="rounded-lg bg-violet-600/30 border border-violet-500/35 px-2.5 py-1 text-[10px] font-bold text-violet-200 hover:bg-violet-600/45"
                      >
                        Launch Mode
                      </Link>
                      {fc.status !== 'completed' ? (
                        <button
                          type="button"
                          onClick={() => completeFriendChallenge(fc.id)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/35 bg-emerald-500/15 px-2.5 py-1 text-[10px] font-bold text-emerald-300 cursor-pointer"
                        >
                          <CheckCircle2 className="h-3 w-3" /> Mark Done
                        </button>
                      ) : null}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Composer / Quest Creator Modal */}
      {composerOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040714]/85 p-4 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Create Post or Quest"
        >
          <div className="glass-panel relative my-auto w-full max-w-xl rounded-3xl border border-violet-500/40 p-6 space-y-4">
            <button
              type="button"
              onClick={() => setComposerOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-xl font-extrabold text-white">Post or Build a Quest</h2>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['doubt', 'explanation', 'question', 'quest'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setPostType(t)}
                  className={cn(
                    'rounded-xl border px-2.5 py-2 text-xs font-bold capitalize cursor-pointer',
                    postType === t
                      ? 'border-violet-400 bg-violet-500/25 text-white'
                      : 'border-slate-800 bg-[#05091a] text-slate-400',
                  )}
                >
                  {TYPE_META[t].label}
                </button>
              ))}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="rounded-xl border border-slate-800 bg-[#05091a] px-3 py-2 text-xs text-slate-100"
              >
                {LEARNING_WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Tags (comma-separated)"
                className="rounded-xl border border-slate-800 bg-[#05091a] px-3 py-2 text-xs text-slate-100 placeholder:text-slate-500"
              />
            </div>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title (e.g., Confused about TCP Slow Start)"
              className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500"
            />
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Describe your doubt, explanation, or challenge prompt..."
              className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3.5 py-2.5 text-xs text-slate-100 placeholder:text-slate-500"
            />

            {postType === 'quest' ? (
              <div className="rounded-2xl border border-violet-500/30 bg-[#05091a] p-4 space-y-2.5">
                <p className="text-xs font-bold text-violet-300">
                  Quest Creator — Playable Options (+80 XP)
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  <input value={optA} onChange={(e) => setOptA(e.target.value)} placeholder="Option A" className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-white" />
                  <input value={optB} onChange={(e) => setOptB(e.target.value)} placeholder="Option B" className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-white" />
                  <input value={optC} onChange={(e) => setOptC(e.target.value)} placeholder="Option C" className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-white" />
                  <input value={optD} onChange={(e) => setOptD(e.target.value)} placeholder="Option D" className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-white" />
                </div>
                <div className="grid gap-2 sm:grid-cols-2">
                  <select
                    value={answerIdx}
                    onChange={(e) => setAnswerIdx(Number(e.target.value))}
                    className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  >
                    <option value={0}>Correct: Option A</option>
                    <option value={1}>Correct: Option B</option>
                    <option value={2}>Correct: Option C</option>
                    <option value={3}>Correct: Option D</option>
                  </select>
                  <input
                    value={quizExpl}
                    onChange={(e) => setQuizExpl(e.target.value)}
                    placeholder="Short explanation"
                    className="rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            ) : null}

            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handlePublish}
                disabled={!title.trim() || !content.trim()}
                className="rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-2 text-xs font-extrabold text-white disabled:opacity-40 cursor-pointer"
              >
                Publish
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Challenge Friend Modal */}
      {challengeOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#040714]/85 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Challenge a Friend"
        >
          <div className="glass-panel relative w-full max-w-md rounded-3xl border border-sky-500/40 p-6 space-y-4">
            <button
              type="button"
              onClick={() => setChallengeOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white cursor-pointer"
              aria-label="Close modal"
            >
              <X className="h-4 w-4" />
            </button>
            <h2 className="text-xl font-extrabold text-white">Send Friend Challenge</h2>
            <div className="space-y-3">
              <select value={friendName} onChange={(e) => setFriendName(e.target.value)} className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3 py-2.5 text-xs text-white">
                {INITIAL_FRIENDS_ACTIVITY.map((f) => (
                  <option key={f.id} value={f.name}>{f.name} ({f.college})</option>
                ))}
              </select>
              <select value={challengeMode} onChange={(e) => setChallengeMode(e.target.value as GameModeId)} className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3 py-2.5 text-xs text-white">
                <option value="quiz-rush">Quiz Rush</option>
                <option value="logic-arena">Logic Arena</option>
                <option value="syntax-sprint">Syntax Sprint</option>
                <option value="pseudo-quest">Pseudo Quest</option>
              </select>
              <select value={challengeSubject} onChange={(e) => setChallengeSubject(e.target.value)} className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3 py-2.5 text-xs text-white">
                {LEARNING_WORLDS.map((w) => (
                  <option key={w.id} value={w.id}>{w.title}</option>
                ))}
              </select>
              <input value={challengeNote} onChange={(e) => setChallengeNote(e.target.value)} className="w-full rounded-xl border border-slate-800 bg-[#05091a] px-3 py-2.5 text-xs text-white" />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setChallengeOpen(false)} className="rounded-xl border border-slate-700 px-4 py-2 text-xs text-slate-300 cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleSendChallenge} className="rounded-xl bg-sky-500 px-5 py-2 text-xs font-extrabold text-slate-950 cursor-pointer">
                Send Challenge (+25 XP)
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
