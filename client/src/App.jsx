import { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot } from 'firebase/firestore';
import { Zap, User, Home, Target, TrendingUp, UserCheck, FileText, LogOut, Settings } from 'lucide-react';
import { auth, db } from './config/firebase';
import { logOut } from './services/authService';
import AuthScreen from './components/AuthScreen';
import './styles/theme.css';
import './App.css';
import HomePage from './pages/HomePage';
import MissionsPage from './pages/MissionsPage';
import ProgressPage from './pages/ProgressPage';
import ProfilePage from './pages/ProfilePage';
import ReportsPage from './pages/ReportsPage';
import SettingsPage from './pages/SettingsPage';
import MascotGuide from './components/MascotGuide';

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [totalExp, setTotalExp] = useState(0);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      setAuthLoading(false);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!user) {
      setTotalExp(0);
      return;
    }
    const unsub = onSnapshot(doc(db, 'users', user.uid), (snap) => {
      if (snap.exists()) {
        setTotalExp(snap.data().totalExp || 0);
      }
    });
    return () => unsub();
  }, [user]);

  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-amber-400 font-bold text-sm">
        Loading DevSprint...
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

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
        </div>
        
        <div className="flex items-center space-x-3">
          <div className="app-exp-pill px-3.5 py-1.5 rounded-full text-xs flex items-center space-x-2">
            <Zap className="w-4 h-4 text-amber-400 fill-amber-400 animate-pulse" />
            <span className="app-exp-label font-medium">Total EXP:</span>
            <span className="app-exp-value font-extrabold font-mono text-sm">
              {totalExp.toLocaleString()}
            </span>
          </div>
          <button 
            onClick={() => setActiveTab('profile')} 
            className="app-profile-btn w-9 h-9 rounded-full flex items-center justify-center cursor-pointer overflow-hidden"
            title={user.displayName || user.email}
          >
            {user.photoURL ? (
              <img src={user.photoURL} alt="Profile" className="w-full h-full object-cover" />
            ) : (
              <User className="w-4 h-4" />
            )}
          </button>
          <button
            onClick={() => setActiveTab('settings')}
            className={`app-profile-btn w-9 h-9 rounded-full flex items-center justify-center cursor-pointer ${
              activeTab === 'settings' ? 'text-amber-400 ring-2 ring-amber-400/50' : 'text-slate-300 hover:text-amber-400'
            }`}
            title="Settings"
            aria-label="Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            onClick={logOut}
            className="app-profile-btn w-9 h-9 rounded-full flex items-center justify-center cursor-pointer text-slate-300 hover:text-rose-400"
            title="Sign Out"
            aria-label="Sign Out"
          >
            <LogOut className="w-4 h-4" />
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
          {activeTab === 'home' && (
            <HomePage user={user} onNavigateToMissions={() => setActiveTab('missions')} />
          )}
          {activeTab === 'missions' && <MissionsPage user={user} />}
          {activeTab === 'progress' && <ProgressPage user={user} />}
          {activeTab === 'profile' && <ProfilePage user={user} />}
          {activeTab === 'reports' && <ReportsPage user={user} />}
          {activeTab === 'settings' && <SettingsPage user={user} />}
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