export type SupabaseConfigStatus = 'configured' | 'unconfigured';

export interface SupabaseStatusInfo {
  status: SupabaseConfigStatus;
  hasUrl: boolean;
  hasAnonKey: boolean;
  message: string;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type GameModeId = 'quiz-rush' | 'logic-arena' | 'syntax-sprint' | 'pseudo-quest';

export type CodeLanguage = 'javascript' | 'python' | 'java' | 'cpp';

export interface StudentProfile {
  name: string;
  email: string;
  college: string;
  branch: string;
  academicYear: string;
  interests: string[];
  subjects: string[];
  careerGoals: string[];
  onboarded: boolean;
}

export interface PracticeCheck {
  prompt: string;
  options: string[];
  answerIndex: number;
  explanation: string;
}

export interface RoadmapNode {
  id: string;
  title: string;
  shortTitle: string;
  summary: string;
  explanation: string;
  keyTakeaways: string[];
  difficulty: Difficulty;
  xpReward: number;
  estimatedMinutes: number;
  prerequisites: string[];
  /** Percentage coordinates inside the visual SVG roadmap canvas (0-100) */
  x: number;
  y: number;
  practice: PracticeCheck;
  flashcard: {
    front: string;
    back: string;
  };
}

export interface LearningWorld {
  id: string;
  title: string;
  shortName: string;
  tagline: string;
  description: string;
  iconName: 'cpu' | 'layers' | 'database' | 'network' | 'boxes' | 'sparkles';
  accentFrom: string;
  accentTo: string;
  glowClass: string;
  badgeColor: string;
  nodes: RoadmapNode[];
}

export interface QuizQuestion {
  id: string;
  subjectId: string;
  topic: string;
  difficulty: Difficulty;
  question: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  xp: number;
  createdBy?: string;
}

export interface ApproachRubric {
  name: string;
  keywords: string[];
  feedback: string;
  bonus?: boolean;
}

export interface LogicProblem {
  id: string;
  subjectId: string;
  title: string;
  difficulty: Difficulty;
  statement: string;
  constraints: string[];
  examples: { input: string; output: string; note?: string }[];
  approaches: ApproachRubric[];
  edgeCaseHints: string[];
  complexityKeywords: string[];
  sampleSolution: string;
  xp: number;
}

export interface SyntaxChallenge {
  id: string;
  subjectId: string;
  title: string;
  difficulty: Difficulty;
  description: string;
  functionSignature: Record<CodeLanguage, string>;
  starterCode: Record<CodeLanguage, string>;
  hint: string;
  requiredPatterns: Record<CodeLanguage, { pattern: RegExp; label: string }[]>;
  jsTestCases?: { args: unknown[]; expected: unknown; description: string }[];
  xp: number;
}

export interface PseudoProblem {
  id: string;
  subjectId: string;
  title: string;
  difficulty: Difficulty;
  description: string;
  expectedSteps: { label: string; keywords: string[] }[];
  hint: string;
  referencePseudo: string;
  xp: number;
}

export interface GameSessionRecord {
  id: string;
  mode: GameModeId;
  title: string;
  score: number;
  maxScore: number;
  xpEarned: number;
  timestamp: string;
  detail: string;
}

export type CommunityPostType = 'doubt' | 'explanation' | 'question' | 'quest';

export interface PostReply {
  id: string;
  author: string;
  college: string;
  content: string;
  createdAt: string;
  upvotes: number;
}

export interface CommunityPost {
  id: string;
  type: CommunityPostType;
  author: string;
  college: string;
  subjectId: string;
  title: string;
  content: string;
  tags: string[];
  upvotes: number;
  createdAt: string;
  replies: PostReply[];
  /** Optional embedded playable question when created via Quest Creator */
  customQuiz?: {
    options: string[];
    answerIndex: number;
    explanation: string;
  };
}

export interface FriendActivityItem {
  id: string;
  name: string;
  initials: string;
  college: string;
  action: string;
  subject: string;
  timeAgo: string;
  xpGain: number;
  color: string;
}

export interface FriendChallenge {
  id: string;
  friendName: string;
  mode: GameModeId;
  subjectId: string;
  note: string;
  status: 'sent' | 'completed';
  createdAt: string;
}

export interface StudySquad {
  id: string;
  name: string;
  focus: string;
  members: number;
  weeklyXp: number;
  goalXp: number;
  badge: string;
  joined: boolean;
}

export interface Tournament {
  id: string;
  title: string;
  theme: string;
  endsIn: string;
  participants: number;
  prizeXp: number;
  mode: GameModeId;
  registered: boolean;
}

export interface ComebackChallenge {
  id: string;
  title: string;
  description: string;
  xpReward: number;
  requirement: string;
  completed: boolean;
}

export interface MissionStep {
  id: string;
  label: string;
}

export interface RealWorldMission {
  id: string;
  title: string;
  category: string;
  difficulty: Difficulty;
  summary: string;
  deliverable: string;
  xpReward: number;
  badgeReward: string;
  steps: MissionStep[];
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: 'flame' | 'zap' | 'trophy' | 'compass' | 'code' | 'brain' | 'users' | 'shield' | 'rocket';
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  xpBonus: number;
  target: number;
  metric:
    | 'nodes'
    | 'games'
    | 'quiz'
    | 'logic'
    | 'syntax'
    | 'pseudo'
    | 'posts'
    | 'revisions'
    | 'missions'
    | 'streak';
}

export interface LeaderboardEntry {
  id: string;
  name: string;
  college: string;
  branch: string;
  xp: number;
  streak: number;
  level: number;
  isCurrentUser?: boolean;
}

export interface RevisionRecord {
  nodeId: string;
  box: 1 | 2 | 3; // Leitner box 1=needs review, 2=learning, 3=mastered
  lastReviewed: string;
  reviewsCount: number;
}

export interface DailyMysteryQuest {
  id: string;
  title: string;
  riddle: string;
  options: string[];
  answerIndex: number;
  explanation: string;
  xpReward: number;
}

export interface RewardToast {
  id: string;
  title: string;
  subtitle: string;
  xp?: number;
  tone: 'xp' | 'achievement' | 'info' | 'streak';
}

export interface XpTransaction {
  id: string;
  sourceKey: string;
  label: string;
  amount: number;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  link?: string;
}
