import { useState } from 'react';
import { TabBar, type Tab } from './components/layout/TabBar.js';
import { ErrorBoundary } from './components/layout/ErrorBoundary.js';
import { AdminView } from './components/admin/AdminView.js';
import { UserView } from './components/user/UserView.js';
import { useSession } from './hooks/useSession.js';
import { useQuestions } from './hooks/useQuestions.js';

export function App() {
  const [activeTab, setActiveTab] = useState<Tab>('user');
  const sessionHook = useSession();
  const {
    data: questionConfig,
    isLoading: questionsLoading,
    error: questionsError,
    updateQuestions,
  } = useQuestions();

  if (questionsLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-4xl mx-auto px-4 py-4">
          <h1 className="text-xl font-bold text-indigo-700">VDX Event Platform</h1>
        </div>
        <TabBar activeTab={activeTab} onTabChange={setActiveTab} />
      </header>

      <main>
        <ErrorBoundary>
          {activeTab === 'user' && questionConfig ? (
            <UserView questionConfig={questionConfig} sessionHook={sessionHook} />
          ) : activeTab === 'user' ? (
            <div className="p-8 text-center text-red-600">
              {questionsError ?? 'No questions configured'}
            </div>
          ) : (
            <AdminView
              data={questionConfig}
              isLoading={questionsLoading}
              error={questionsError}
              updateQuestions={updateQuestions}
            />
          )}
        </ErrorBoundary>
      </main>
    </div>
  );
}
