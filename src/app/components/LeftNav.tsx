import { Home, CalendarDays, Users } from 'lucide-react';

interface LeftNavProps {
  activeTab: 'home' | 'events' | 'users';
  onTabChange: (tab: 'home' | 'events' | 'users') => void;
}

export function LeftNav({ activeTab, onTabChange }: LeftNavProps) {
  return (
    <nav className="w-16 bg-gray-900 flex flex-col items-center py-4 gap-2">
      <button
        onClick={() => onTabChange('home')}
        className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
          activeTab === 'home'
            ? 'bg-blue-600 text-white'
            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
        }`}
        title="Home"
      >
        <Home className="w-6 h-6" />
      </button>

      <button
        onClick={() => onTabChange('events')}
        className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
          activeTab === 'events'
            ? 'bg-blue-600 text-white'
            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
        }`}
        title="Events"
      >
        <CalendarDays className="w-6 h-6" />
      </button>

      <button
        onClick={() => onTabChange('users')}
        className={`w-12 h-12 flex items-center justify-center rounded-lg transition-colors ${
          activeTab === 'users'
            ? 'bg-blue-600 text-white'
            : 'text-gray-400 hover:bg-gray-800 hover:text-white'
        }`}
        title="Users"
      >
        <Users className="w-6 h-6" />
      </button>
    </nav>
  );
}
