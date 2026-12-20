import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  ACHIEVEMENTS,
  INITIAL_COMEBACK_CHALLENGES,
  INITIAL_COMMUNITY_POSTS,
  INITIAL_STUDY_SQUADS,
  INITIAL_TOURNAMENTS,
} from '@/data/communityData';
import { ALL_ROADMAP_NODES } from '@/data/subjects';
import { computeLevel, type LevelInfo } from '@/lib/progression';
import type {
  AppNotification,
  ComebackChallenge,
  CommunityPost,
  CommunityPostType,
  FriendChallenge,
  GameModeId,
  GameSessionRecord,
  PostReply,
  RevisionRecord,
  RewardToast,
  StudentProfile,
  StudySquad,
  Tournament,
  XpTransaction,
} from '@/types';

const STORAGE_KEY = 'st_quest_state_v1';

export interface QuestState {
  profile: StudentProfile;
  xp: number;
  streakDays: number;
  streakFreezes: number;
  streakFreezeActive: boolean;
  lastActiveDate: string;
  dailyMysteryCompleted: boolean;
  completedNodeIds: string[];
  nodeStars: Record<string, 1 | 2 | 3>;
  solvedChallengeIds: string[];
  answeredCustomQuizIds: string[];
  claimedComebackIds: string[];
  xpTransactions: XpTransaction[];
  notifications: AppNotification[];
  gameSessions: GameSessionRecord[];
  posts: CommunityPost[];
  upvotedPostIds: string[];
  bookmarkedPostIds: string[];
  friendChallenges: FriendChallenge[];
  squads: StudySquad[];
  tournaments: Tournament[];
  comebackChallenges: ComebackChallenge[];
  missionStepState: Record<string, string[]>; // missionId -> completed stepIds
  claimedMissionIds: string[];
  revisions: Record<string, RevisionRecord>;
  totalRevisionReviews: number;
  unlockedAchievementIds: string[];
  battleWins: number;
  battleLosses: number;
  cheeredActivityIds: string[];
  supabaseUserId: string | null;
}

const DEFAULT_STATE: QuestState = {
  profile: {
    name: 'Explorer',
    email: '',
    college: 'Engineering College',
    branch: 'Computer Science',
    academicYear: '3rd Year',
    interests: ['Backend Systems', 'Competitive Coding'],
    subjects: ['dsa', 'os', 'dbms', 'cn'],
    careerGoals: ['Product Software Engineer'],
    onboarded: false,
  },
  xp: 640,
  streakDays: 4,
  streakFreezes: 2,
  streakFreezeActive: false,
  lastActiveDate: new Date().toISOString().slice(0, 10),
  dailyMysteryCompleted: false,
  completedNodeIds: ['dsa-complexity', 'os-processes', 'db-sql'],
  nodeStars: {
    'dsa-complexity': 3,
    'os-processes': 2,
    'db-sql': 3,
  },
  solvedChallengeIds: [],
  answeredCustomQuizIds: [],
  claimedComebackIds: [],
  xpTransactions: [
    {
      id: 'tx-seed-1',
      sourceKey: 'node:dsa-complexity',
      label: 'Mastered Time & Space Complexity',
      amount: 100,
      createdAt: 'Today',
    },
    {
      id: 'tx-seed-2',
      sourceKey: 'game:seed-gs-1',
      label: 'Quiz Rush · DSA Warmup',
      amount: 140,
      createdAt: 'Today',
    },
  ],
  notifications: [
    {
      id: 'notif-welcome',
      title: 'Welcome to st. QUEST',
      detail: 'Complete your Daily Mystery Quest to boost your streak +1 day.',
      time: 'Just now',
      read: false,
      link: '/',
    },
    {
      id: 'notif-dsa',
      title: 'DSA Galaxy Unlocked',
      detail: 'Arrays & Two Pointers and Hash Maps & Sets are ready on your roadmap.',
      time: '5m ago',
      read: false,
      link: '/worlds/dsa',
    },
  ],
  gameSessions: [
    {
      id: 'seed-gs-1',
      mode: 'quiz-rush',
      title: 'Quiz Rush · DSA Warmup',
      score: 4,
      maxScore: 5,
      xpEarned: 140,
      timestamp: 'Today',
      detail: '80% accuracy · 4/5 solved',
    },
  ],
  posts: INITIAL_COMMUNITY_POSTS,
  upvotedPostIds: [],
  bookmarkedPostIds: [],
  friendChallenges: [],
  squads: INITIAL_STUDY_SQUADS,
  tournaments: INITIAL_TOURNAMENTS,
  comebackChallenges: INITIAL_COMEBACK_CHALLENGES,
  missionStepState: {
    'm-interview': ['s1'],
  },
  claimedMissionIds: [],
  revisions: {},
  totalRevisionReviews: 2,
  unlockedAchievementIds: ['ach-first-node', 'ach-first-game'],
  battleWins: 0,
  battleLosses: 0,
  cheeredActivityIds: [],
  supabaseUserId: null,
};

function loadState(): QuestState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_STATE;
    const parsed = JSON.parse(raw) as Partial<QuestState>;
    return {
      ...DEFAULT_STATE,
      ...parsed,
      profile: { ...DEFAULT_STATE.profile, ...(parsed.profile ?? {}) },
    };
  } catch {
    return DEFAULT_STATE;
  }
}

interface QuestContextValue {
  state: QuestState;
  levelInfo: LevelInfo;
  masteryPercent: number;
  toasts: RewardToast[];
  dismissToast: (id: string) => void;
  pushToast: (toast: Omit<RewardToast, 'id'>) => void;
  updateProfile: (profile: Partial<StudentProfile>, supabaseUserId?: string | null) => void;
  completeRoadmapNode: (nodeId: string, xpReward: number, title: string, stars?: 1 | 2 | 3) => void;
  recordGameSession: (
    session: Omit<GameSessionRecord, 'id' | 'timestamp'>,
    challengeKey?: string,
  ) => { duplicate: boolean; awardedXp: number };
  answerCustomQuiz: (postId: string, correct: boolean) => void;
  completeFriendChallenge: (challengeId: string) => void;
  markAllNotificationsRead: () => void;
  completeDailyMystery: (xpReward: number) => void;
  toggleStreakFreeze: () => void;
  addCommunityPost: (input: {
    type: CommunityPostType;
    subjectId: string;
    title: string;
    content: string;
    tags: string[];
    customQuiz?: CommunityPost['customQuiz'];
  }) => void;
  addReply: (postId: string, content: string) => void;
  toggleUpvotePost: (postId: string) => void;
  toggleBookmarkPost: (postId: string) => void;
  sendFriendChallenge: (input: {
    friendName: string;
    mode: GameModeId;
    subjectId: string;
    note: string;
  }) => void;
  toggleSquadMembership: (squadId: string) => void;
  createSquad: (name: string, focus: string) => void;
  toggleTournamentRegistration: (tournamentId: string) => void;
  toggleMissionStep: (missionId: string, stepId: string) => void;
  claimMission: (missionId: string, xpReward: number, badgeName: string) => void;
  recordRevisionReview: (nodeId: string, box: 1 | 2 | 3) => void;
  recordBattleResult: (won: boolean, xpEarned: number) => void;
  toggleCheerActivity: (activityId: string) => void;
  completeComebackChallenge: (challengeId: string) => void;
  resetLocalProgress: () => void;
}

const QuestContext = createContext<QuestContextValue | null>(null);

export function QuestProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<QuestState>(loadState);
  const [toasts, setToasts] = useState<RewardToast[]>([]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<RewardToast, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  // Automatically unlock achievements whenever stats cross thresholds
  useEffect(() => {
    const metrics: Record<string, number> = {
      nodes: state.completedNodeIds.length,
      games: state.gameSessions.length,
      quiz: state.gameSessions.filter((s) => s.mode === 'quiz-rush').length,
      logic: state.gameSessions.filter((s) => s.mode === 'logic-arena').length,
      syntax: state.gameSessions.filter((s) => s.mode === 'syntax-sprint').length,
      pseudo: state.gameSessions.filter((s) => s.mode === 'pseudo-quest').length,
      posts: state.posts.filter((p) => p.author === state.profile.name).length,
      revisions: state.totalRevisionReviews,
      missions: state.claimedMissionIds.length,
      streak: state.streakDays,
    };

    const newlyUnlocked = ACHIEVEMENTS.filter(
      (ach) =>
        !state.unlockedAchievementIds.includes(ach.id) &&
        (metrics[ach.metric] ?? 0) >= ach.target,
    );

    if (newlyUnlocked.length > 0) {
      const bonusXp = newlyUnlocked.reduce((sum, a) => sum + a.xpBonus, 0);
      setState((prev) => ({
        ...prev,
        xp: prev.xp + bonusXp,
        unlockedAchievementIds: [
          ...prev.unlockedAchievementIds,
          ...newlyUnlocked.map((a) => a.id),
        ],
      }));
      newlyUnlocked.forEach((a) => {
        pushToast({
          title: `Badge Unlocked: ${a.title}`,
          subtitle: a.description,
          xp: a.xpBonus,
          tone: 'achievement',
        });
      });
    }
  }, [
    state.completedNodeIds.length,
    state.gameSessions,
    state.posts,
    state.profile.name,
    state.totalRevisionReviews,
    state.claimedMissionIds.length,
    state.streakDays,
    state.unlockedAchievementIds,
    pushToast,
  ]);

  const levelInfo = useMemo(() => computeLevel(state.xp), [state.xp]);
  const masteryPercent = useMemo(() => {
    if (ALL_ROADMAP_NODES.length === 0) return 0;
    return Math.round((state.completedNodeIds.length / ALL_ROADMAP_NODES.length) * 100);
  }, [state.completedNodeIds.length]);

  const updateProfile = useCallback(
    (profile: Partial<StudentProfile>, supabaseUserId?: string | null) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...profile },
        supabaseUserId:
          supabaseUserId !== undefined ? supabaseUserId : prev.supabaseUserId,
      }));
      pushToast({
        title: 'Profile Updated',
        subtitle: 'Your personalized dashboard and subjects are saved.',
        tone: 'info',
      });
    },
    [pushToast],
  );

  const completeRoadmapNode = useCallback(
    (nodeId: string, xpReward: number, title: string, stars: 1 | 2 | 3 = 3) => {
      const alreadyDone = state.completedNodeIds.includes(nodeId);
      const prevStars = state.nodeStars[nodeId] ?? 0;

      if (alreadyDone && stars <= prevStars) {
        pushToast({
          title: `Already Mastered: ${title}`,
          subtitle: 'Duplicate XP prevented by mastery ledger.',
          tone: 'info',
        });
        return;
      }

      setState((prev) => {
        const isFirst = !prev.completedNodeIds.includes(nodeId);
        const bestStars = Math.max(prev.nodeStars[nodeId] ?? 0, stars) as 1 | 2 | 3;
        const awarded = isFirst ? xpReward : 0;
        return {
          ...prev,
          xp: prev.xp + awarded,
          completedNodeIds: isFirst
            ? [...prev.completedNodeIds, nodeId]
            : prev.completedNodeIds,
          nodeStars: { ...prev.nodeStars, [nodeId]: bestStars },
          xpTransactions: isFirst
            ? [
                {
                  id: `tx-${Date.now()}`,
                  sourceKey: `node:${nodeId}`,
                  label: `Mastered ${title}`,
                  amount: awarded,
                  createdAt: 'Just now',
                },
                ...prev.xpTransactions,
              ].slice(0, 30)
            : prev.xpTransactions,
          notifications: isFirst
            ? [
                {
                  id: `notif-${Date.now()}`,
                  title: `Stage Cleared (${stars}★): ${title}`,
                  detail: `Earned +${awarded} XP and unlocked dependent stages.`,
                  time: 'Just now',
                  read: false,
                },
                ...prev.notifications,
              ].slice(0, 12)
            : prev.notifications,
          comebackChallenges: prev.comebackChallenges.map((cb) =>
            cb.id === 'cb-1' ? { ...cb, completed: true } : cb,
          ),
        };
      });

      if (!alreadyDone) {
        pushToast({
          title: `Node Mastered (${stars}★): ${title}`,
          subtitle: 'Dependent nodes unlocked in your Learning World!',
          xp: xpReward,
          tone: 'xp',
        });
      } else {
        pushToast({
          title: `Star Rating Upgraded (${stars}★)`,
          subtitle: `${title} best score saved (no duplicate XP awarded).`,
          tone: 'info',
        });
      }
    },
    [pushToast, state.completedNodeIds, state.nodeStars],
  );

  const recordGameSession = useCallback(
    (
      session: Omit<GameSessionRecord, 'id' | 'timestamp'>,
      challengeKey?: string,
    ): { duplicate: boolean; awardedXp: number } => {
      const isDuplicate =
        challengeKey !== undefined && state.solvedChallengeIds.includes(challengeKey);
      const awardedXp = isDuplicate ? 0 : session.xpEarned;

      const record: GameSessionRecord = {
        ...session,
        xpEarned: awardedXp,
        id: `gs-${Date.now()}`,
        timestamp: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        xp: prev.xp + awardedXp,
        solvedChallengeIds:
          challengeKey && !prev.solvedChallengeIds.includes(challengeKey)
            ? [...prev.solvedChallengeIds, challengeKey]
            : prev.solvedChallengeIds,
        gameSessions: [record, ...prev.gameSessions].slice(0, 25),
        xpTransactions:
          awardedXp > 0
            ? [
                {
                  id: `tx-${Date.now()}`,
                  sourceKey: challengeKey ? `challenge:${challengeKey}` : `game:${record.id}`,
                  label: session.title,
                  amount: awardedXp,
                  createdAt: 'Just now',
                },
                ...prev.xpTransactions,
              ].slice(0, 30)
            : prev.xpTransactions,
        comebackChallenges: prev.comebackChallenges.map((cb) =>
          cb.id === 'cb-2' ? { ...cb, completed: true } : cb,
        ),
      }));

      if (awardedXp > 0) {
        pushToast({
          title: `${session.title} Complete`,
          subtitle: session.detail,
          xp: awardedXp,
          tone: 'xp',
        });
      } else if (isDuplicate) {
        pushToast({
          title: `Practice Replay Logged`,
          subtitle: 'Already solved previously — duplicate XP prevented.',
          tone: 'info',
        });
      }
      return { duplicate: isDuplicate, awardedXp };
    },
    [pushToast, state.solvedChallengeIds],
  );

  const answerCustomQuiz = useCallback(
    (postId: string, correct: boolean) => {
      if (!correct || state.answeredCustomQuizIds.includes(postId)) return;
      setState((prev) => {
        if (prev.answeredCustomQuizIds.includes(postId)) return prev;
        return {
          ...prev,
          xp: prev.xp + 30,
          answeredCustomQuizIds: [...prev.answeredCustomQuizIds, postId],
          xpTransactions: [
            {
              id: `tx-${Date.now()}`,
              sourceKey: `custom-quiz:${postId}`,
              label: 'Solved Community Quest Quiz',
              amount: 30,
              createdAt: 'Just now',
            },
            ...prev.xpTransactions,
          ].slice(0, 30),
        };
      });
      pushToast({
        title: 'Community Quest Solved!',
        subtitle: 'XP awarded once for your first correct solve.',
        xp: 30,
        tone: 'xp',
      });
    },
    [pushToast, state.answeredCustomQuizIds],
  );

  const completeFriendChallenge = useCallback(
    (challengeId: string) => {
      setState((prev) => ({
        ...prev,
        friendChallenges: prev.friendChallenges.map((fc) =>
          fc.id === challengeId ? { ...fc, status: 'completed' } : fc,
        ),
      }));
      pushToast({
        title: 'Challenge Completed',
        subtitle: 'Marked as completed in your challenge log.',
        tone: 'info',
      });
    },
    [pushToast],
  );

  const markAllNotificationsRead = useCallback(() => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, read: true })),
    }));
  }, []);

  const completeDailyMystery = useCallback(
    (xpReward: number) => {
      setState((prev) => {
        if (prev.dailyMysteryCompleted) return prev;
        return {
          ...prev,
          xp: prev.xp + xpReward,
          dailyMysteryCompleted: true,
          streakDays: prev.streakDays + 1,
        };
      });
      pushToast({
        title: 'Daily Mystery Solved!',
        subtitle: 'Bonus streak +1 day earned.',
        xp: xpReward,
        tone: 'streak',
      });
    },
    [pushToast],
  );

  const toggleStreakFreeze = useCallback(() => {
    setState((prev) => {
      if (!prev.streakFreezeActive && prev.streakFreezes <= 0) {
        return prev;
      }
      const nextActive = !prev.streakFreezeActive;
      return {
        ...prev,
        streakFreezeActive: nextActive,
      };
    });
    pushToast({
      title: 'Streak Shield Toggled',
      subtitle: 'Your active streak protection preference is updated.',
      tone: 'streak',
    });
  }, [pushToast]);

  const addCommunityPost = useCallback(
    (input: {
      type: CommunityPostType;
      subjectId: string;
      title: string;
      content: string;
      tags: string[];
      customQuiz?: CommunityPost['customQuiz'];
    }) => {
      const post: CommunityPost = {
        id: `post-${Date.now()}`,
        type: input.type,
        author: state.profile.name,
        college: state.profile.college,
        subjectId: input.subjectId,
        title: input.title,
        content: input.content,
        tags: input.tags,
        upvotes: 1,
        createdAt: 'Just now',
        replies: [],
        customQuiz: input.customQuiz,
      };
      const reward = input.type === 'quest' ? 80 : 40;
      setState((prev) => ({
        ...prev,
        xp: prev.xp + reward,
        posts: [post, ...prev.posts],
        upvotedPostIds: [...prev.upvotedPostIds, post.id],
        comebackChallenges: prev.comebackChallenges.map((cb) =>
          cb.id === 'cb-3' ? { ...cb, completed: true } : cb,
        ),
      }));
      pushToast({
        title: input.type === 'quest' ? 'Quest Published!' : 'Shared with Community',
        subtitle: post.title,
        xp: reward,
        tone: 'xp',
      });
    },
    [pushToast, state.profile.college, state.profile.name],
  );

  const addReply = useCallback(
    (postId: string, content: string) => {
      const reply: PostReply = {
        id: `rep-${Date.now()}`,
        author: state.profile.name,
        college: state.profile.college,
        content,
        createdAt: 'Just now',
        upvotes: 0,
      };
      setState((prev) => ({
        ...prev,
        xp: prev.xp + 20,
        posts: prev.posts.map((p) =>
          p.id === postId ? { ...p, replies: [...p.replies, reply] } : p,
        ),
      }));
      pushToast({
        title: 'Explanation Posted',
        subtitle: 'Helping peers boosts your XP.',
        xp: 20,
        tone: 'xp',
      });
    },
    [pushToast, state.profile.college, state.profile.name],
  );

  const toggleUpvotePost = useCallback((postId: string) => {
    setState((prev) => {
      const already = prev.upvotedPostIds.includes(postId);
      return {
        ...prev,
        upvotedPostIds: already
          ? prev.upvotedPostIds.filter((id) => id !== postId)
          : [...prev.upvotedPostIds, postId],
        posts: prev.posts.map((p) =>
          p.id === postId ? { ...p, upvotes: p.upvotes + (already ? -1 : 1) } : p,
        ),
      };
    });
  }, []);

  const toggleBookmarkPost = useCallback((postId: string) => {
    setState((prev) => {
      const already = prev.bookmarkedPostIds.includes(postId);
      return {
        ...prev,
        bookmarkedPostIds: already
          ? prev.bookmarkedPostIds.filter((id) => id !== postId)
          : [...prev.bookmarkedPostIds, postId],
      };
    });
  }, []);

  const sendFriendChallenge = useCallback(
    (input: {
      friendName: string;
      mode: GameModeId;
      subjectId: string;
      note: string;
    }) => {
      const challenge: FriendChallenge = {
        id: `fc-${Date.now()}`,
        ...input,
        status: 'sent',
        createdAt: 'Just now',
      };
      setState((prev) => ({
        ...prev,
        xp: prev.xp + 25,
        friendChallenges: [challenge, ...prev.friendChallenges],
      }));
      pushToast({
        title: `Challenge Sent to ${input.friendName}`,
        subtitle: `Mode: ${input.mode.replace('-', ' ')}`,
        xp: 25,
        tone: 'xp',
      });
    },
    [pushToast],
  );

  const toggleSquadMembership = useCallback(
    (squadId: string) => {
      setState((prev) => ({
        ...prev,
        squads: prev.squads.map((sq) =>
          sq.id === squadId
            ? {
                ...sq,
                joined: !sq.joined,
                members: sq.members + (sq.joined ? -1 : 1),
              }
            : sq,
        ),
      }));
      pushToast({
        title: 'Study Squad Updated',
        subtitle: 'Your squad roster has been updated.',
        tone: 'info',
      });
    },
    [pushToast],
  );

  const createSquad = useCallback(
    (name: string, focus: string) => {
      const newSquad: StudySquad = {
        id: `sq-${Date.now()}`,
        name,
        focus,
        members: 1,
        weeklyXp: state.xp,
        goalXp: 5000,
        badge: 'New Squad',
        joined: true,
      };
      setState((prev) => ({
        ...prev,
        xp: prev.xp + 30,
        squads: [newSquad, ...prev.squads],
      }));
      pushToast({
        title: `Squad Created: ${name}`,
        subtitle: 'Invite classmates to smash your weekly XP goal!',
        xp: 30,
        tone: 'xp',
      });
    },
    [pushToast, state.xp],
  );

  const toggleTournamentRegistration = useCallback(
    (tournamentId: string) => {
      setState((prev) => ({
        ...prev,
        tournaments: prev.tournaments.map((t) =>
          t.id === tournamentId
            ? {
                ...t,
                registered: !t.registered,
                participants: t.participants + (t.registered ? -1 : 1),
              }
            : t,
        ),
      }));
      pushToast({
        title: 'Tournament Status Updated',
        subtitle: 'Check your upcoming battle schedule.',
        tone: 'info',
      });
    },
    [pushToast],
  );

  const toggleMissionStep = useCallback((missionId: string, stepId: string) => {
    setState((prev) => {
      const current = prev.missionStepState[missionId] ?? [];
      const exists = current.includes(stepId);
      const next = exists ? current.filter((s) => s !== stepId) : [...current, stepId];
      return {
        ...prev,
        missionStepState: {
          ...prev.missionStepState,
          [missionId]: next,
        },
      };
    });
  }, []);

  const claimMission = useCallback(
    (missionId: string, xpReward: number, badgeName: string) => {
      setState((prev) => {
        if (prev.claimedMissionIds.includes(missionId)) return prev;
        return {
          ...prev,
          xp: prev.xp + xpReward,
          claimedMissionIds: [...prev.claimedMissionIds, missionId],
        };
      });
      pushToast({
        title: `Mission Complete: ${badgeName}`,
        subtitle: 'Added to your Skill Passport!',
        xp: xpReward,
        tone: 'achievement',
      });
    },
    [pushToast],
  );

  const recordRevisionReview = useCallback(
    (nodeId: string, box: 1 | 2 | 3) => {
      const xpGain = box === 3 ? 25 : box === 2 ? 15 : 10;
      setState((prev) => {
        const existing = prev.revisions[nodeId];
        return {
          ...prev,
          xp: prev.xp + xpGain,
          totalRevisionReviews: prev.totalRevisionReviews + 1,
          revisions: {
            ...prev.revisions,
            [nodeId]: {
              nodeId,
              box,
              lastReviewed: 'Just now',
              reviewsCount: (existing?.reviewsCount ?? 0) + 1,
            },
          },
        };
      });
      pushToast({
        title: box === 3 ? 'Concept Mastered' : 'Revision Logged',
        subtitle: 'Spaced repetition interval updated.',
        xp: xpGain,
        tone: 'xp',
      });
    },
    [pushToast],
  );

  const recordBattleResult = useCallback(
    (won: boolean, xpEarned: number) => {
      setState((prev) => ({
        ...prev,
        xp: prev.xp + xpEarned,
        battleWins: prev.battleWins + (won ? 1 : 0),
        battleLosses: prev.battleLosses + (won ? 0 : 1),
      }));
      pushToast({
        title: won ? 'Victory in Battle of Minds!' : 'Duel Completed',
        subtitle: won ? 'Outpaced your rival in accuracy & speed.' : 'Sharp practice round — rematch anytime!',
        xp: xpEarned,
        tone: won ? 'achievement' : 'info',
      });
    },
    [pushToast],
  );

  const toggleCheerActivity = useCallback(
    (activityId: string) => {
      setState((prev) => {
        const already = prev.cheeredActivityIds.includes(activityId);
        return {
          ...prev,
          cheeredActivityIds: already
            ? prev.cheeredActivityIds.filter((id) => id !== activityId)
            : [...prev.cheeredActivityIds, activityId],
        };
      });
    },
    [],
  );

  const completeComebackChallenge = useCallback(
    (challengeId: string) => {
      const target = state.comebackChallenges.find((c) => c.id === challengeId);
      if (!target || state.claimedComebackIds.includes(challengeId)) return;
      if (!target.completed) {
        pushToast({
          title: 'Requirement Not Met Yet',
          subtitle: `Complete: ${target.requirement} first to claim this comeback bonus.`,
          tone: 'info',
        });
        return;
      }
      setState((prev) => ({
        ...prev,
        xp: prev.xp + target.xpReward,
        claimedComebackIds: [...prev.claimedComebackIds, challengeId],
        xpTransactions: [
          {
            id: `tx-${Date.now()}`,
            sourceKey: `comeback:${challengeId}`,
            label: `Comeback Bonus: ${target.title}`,
            amount: target.xpReward,
            createdAt: 'Just now',
          },
          ...prev.xpTransactions,
        ].slice(0, 30),
      }));
      pushToast({
        title: `Comeback Bonus Claimed!`,
        subtitle: target.title,
        xp: target.xpReward,
        tone: 'streak',
      });
    },
    [pushToast, state.claimedComebackIds, state.comebackChallenges],
  );

  const resetLocalProgress = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState(DEFAULT_STATE);
    pushToast({
      title: 'Workspace Reset',
      subtitle: 'Local progress restored to default starting state.',
      tone: 'info',
    });
  }, [pushToast]);

  const value = useMemo<QuestContextValue>(
    () => ({
      state,
      levelInfo,
      masteryPercent,
      toasts,
      dismissToast,
      pushToast,
      updateProfile,
      completeRoadmapNode,
      recordGameSession,
      answerCustomQuiz,
      completeFriendChallenge,
      markAllNotificationsRead,
      completeDailyMystery,
      toggleStreakFreeze,
      addCommunityPost,
      addReply,
      toggleUpvotePost,
      toggleBookmarkPost,
      sendFriendChallenge,
      toggleSquadMembership,
      createSquad,
      toggleTournamentRegistration,
      toggleMissionStep,
      claimMission,
      recordRevisionReview,
      recordBattleResult,
      toggleCheerActivity,
      completeComebackChallenge,
      resetLocalProgress,
    }),
    [
      state,
      levelInfo,
      masteryPercent,
      toasts,
      dismissToast,
      pushToast,
      updateProfile,
      completeRoadmapNode,
      recordGameSession,
      answerCustomQuiz,
      completeFriendChallenge,
      markAllNotificationsRead,
      completeDailyMystery,
      toggleStreakFreeze,
      addCommunityPost,
      addReply,
      toggleUpvotePost,
      toggleBookmarkPost,
      sendFriendChallenge,
      toggleSquadMembership,
      createSquad,
      toggleTournamentRegistration,
      toggleMissionStep,
      claimMission,
      recordRevisionReview,
      recordBattleResult,
      toggleCheerActivity,
      completeComebackChallenge,
      resetLocalProgress,
    ],
  );

  return <QuestContext.Provider value={value}>{children}</QuestContext.Provider>;
}

export function useQuestStore(): QuestContextValue {
  const ctx = useContext(QuestContext);
  if (!ctx) {
    throw new Error('useQuestStore must be used inside <QuestProvider>.');
  }
  return ctx;
}
