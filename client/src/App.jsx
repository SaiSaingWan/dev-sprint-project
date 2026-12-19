import { useState } from 'react';
import { Zap, User, Home, Target, TrendingUp, UserCheck, FileText } from 'lucide-react';
import './styles/theme.css';
import './App.css';
import HomePage from './pages/HomePage';
import MissionsPage from './pages/MissionsPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';
import ReportsPage from './pages/ReportsPage';
import MascotGuide from './components/MascotGuide';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');

  const navItems = [
    { id: 'home', label: 'Home / Feed', icon: Home },
    { id: 'missions', label: 'Missions', icon: Target },
    { id: 'progress', label: 'Career & Progress', icon: TrendingUp },
    { id: 'profile', label: 'User Profile', icon: UserCheck },
    { id: 'reports', label: 'Sprint Reports', icon: FileText },
  ];

  return (
    <div className="app-shell min-h-screen flex flex-col justify-between font-sans">
      
      {/* TOP HEADER */}
      <header className="app-header px-4 md:px-8 py-3.5 flex justify-between items-center sticky top-0 z-30">
        <div className="flex items-center space-x-3">
          <div className="app-brand-badge p-2 rounded-xl flex items-center justify-center">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <div>
            <span className="text-xl font-black tracking-tight text-white">
              Dev<span className="app-brand-accent">Sprint</span>
            </span>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="app-exp-pill px-3.5 py-1.5 rounded-full text-xs flex items-center space-x-2">
            <Zap className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
            <span className="app-exp-label font-medium">Total EXP:</span>
            <span className="app-exp-value font-extrabold font-mono text-sm">1,370</span>
          </div>
          <button 
            onClick={() => setActiveTab('profile')} 
            className="app-profile-btn w-9 h-9 rounded-full flex items-center justify-center cursor-pointer"
          >
            <User className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* MAIN CONTENT AREA WITH SIDEBAR */}
      <div className="flex-1 flex overflow-hidden max-w-7xl w-full mx-auto">
        
        {/* DESKTOP SIDEBAR */}
        <aside className="app-sidebar hidden md:flex flex-col w-64 p-4 space-y-2">
          <div className="app-nav-heading px-3 py-2 text-[10px] font-black uppercase tracking-wider">
            Navigation
          </div>
          
          {navItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`app-nav-item w-full flex items-center space-x-3 px-4 py-3 rounded-xl font-bold text-sm cursor-pointer ${
                  isActive ? 'is-active' : ''
                }`}
              >
                <IconComponent className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </aside>

        {/* DYNAMIC PAGE RENDERER */}
        <main className="flex-1 overflow-y-auto p-4 md:p-8">
          {activeTab === 'home' && <HomePage onNavigateToMissions={() => setActiveTab('missions')} />}
          {activeTab === 'missions' && <MissionsPage />}
          {activeTab === 'progress' && <ProgressPage />}
          {activeTab === 'profile' && <ProfilePage />}
          {activeTab === 'reports' && <ReportsPage />}
        </main>
      </div>

      {/* FLOATING MASCOT GAME GUIDE */}
      <MascotGuide currentPage={activeTab} onNavigate={setActiveTab} />

      {/* MOBILE BOTTOM NAVIGATION BAR */}
      <nav className="app-mobile-nav md:hidden flex justify-around items-center py-2.5 px-2 sticky bottom-0 z-30">
        {navItems.map((item) => {
          const IconComponent = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`app-mobile-nav-item flex flex-col items-center cursor-pointer ${
                isActive ? 'is-active' : ''
              }`}
            >
              <IconComponent className="w-4 h-4" />
              <span className="text-[10px] mt-0.5 font-extrabold uppercase">
                {item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
      </nav>

    </div>
  );
}