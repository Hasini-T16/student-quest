import { createBrowserRouter } from 'react-router-dom';
import { RootLayout } from '@/layouts/RootLayout';
import {
  ArenaPage,
  CommunityPage,
  CompetitionsPage,
  HomePage,
  LogicArenaPage,
  MissionsPage,
  NotFoundPage,
  PassportPage,
  ProfilePage,
  PseudoQuestPage,
  QuizRushPage,
  RevisionPage,
  RoadmapPage,
  SyntaxSprintPage,
  WorldsPage,
} from '@/pages';

export const router = createBrowserRouter([
  {
    path: '/',
    element: <RootLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'worlds', element: <WorldsPage /> },
      { path: 'worlds/:subjectId', element: <RoadmapPage /> },
      { path: 'arena', element: <ArenaPage /> },
      { path: 'arena/quiz-rush', element: <QuizRushPage /> },
      { path: 'arena/logic-arena', element: <LogicArenaPage /> },
      { path: 'arena/syntax-sprint', element: <SyntaxSprintPage /> },
      { path: 'arena/pseudo-quest', element: <PseudoQuestPage /> },
      { path: 'revision', element: <RevisionPage /> },
      { path: 'missions', element: <MissionsPage /> },
      { path: 'competitions', element: <CompetitionsPage /> },
      { path: 'community', element: <CommunityPage /> },
      { path: 'passport', element: <PassportPage /> },
      { path: 'leaderboard', element: <CompetitionsPage /> },
      { path: 'profile', element: <ProfilePage /> },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
]);
