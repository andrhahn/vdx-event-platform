import { twMerge } from 'tailwind-merge';

export type Tab = 'user' | 'admin';

interface TabBarProps {
  activeTab: Tab;
  onTabChange: (tab: Tab) => void;
}

export function TabBar({ activeTab, onTabChange }: TabBarProps) {
  return (
    <nav className="flex border-b border-gray-200 bg-white">
      {(['user', 'admin'] as Tab[]).map((tab) => (
        <button
          key={tab}
          onClick={() => onTabChange(tab)}
          className={twMerge(
            'px-6 py-3 text-sm font-medium capitalize transition-colors border-b-2 -mb-px',
            activeTab === tab
              ? 'border-indigo-600 text-indigo-600'
              : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
          )}
        >
          {tab === 'user' ? 'Discover' : 'Admin'}
        </button>
      ))}
    </nav>
  );
}
