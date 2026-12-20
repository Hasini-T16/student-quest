import { RouterProvider } from 'react-router-dom';
import { router } from '@/router';
import { QuestProvider } from '@/store/useQuestStore';

export function App() {
  return (
    <QuestProvider>
      <RouterProvider router={router} />
    </QuestProvider>
  );
}

export default App;
