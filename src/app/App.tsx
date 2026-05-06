import { useState } from 'react';
import { LeftNav } from './components/LeftNav';
import { HomeScreen } from './components/HomeScreen';
import { VoCTracker } from './components/VoCTracker';
import { UsersScreen } from './components/UsersScreen';

export default function App() {
  const [activeTab, setActiveTab] = useState<'home' | 'events' | 'users'>('home');

  return (
    <div className="size-full flex">
      <LeftNav activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === 'home' && <HomeScreen />}
      {activeTab === 'events' && <VoCTracker />}
      {activeTab === 'users' && <UsersScreen />}
    </div>
  );
}