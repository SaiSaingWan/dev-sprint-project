import { useState } from 'react';
import { Settings, Bell, Volume2, Shield, LogOut } from 'lucide-react';
import { logOut } from '../services/authService';
import '../styles/theme.css';

export default function SettingsPage({ user }) {
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-extrabold flex items-center gap-2">
          <Settings className="w-6 h-6 text-amber-500" />
          <span>Settings</span>
        </h1>
        <p className="text-sm text-slate-400 mt-1">
          Manage your account and application preferences.
        </p>
      </div>

      {/* Account Info */}
      <div className="home-surface-card rounded-2xl p-6 space-y-4">
        <h2 className="home-section-title text-lg font-bold flex items-center gap-2">
          <Shield className="w-5 h-5 text-sky-500" />
          Account
        </h2>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between items-center py-2 border-b border-slate-800/40">
            <span className="text-slate-400">Display Name</span>
            <span className="font-bold">{user?.displayName || 'DevSprint Player'}</span>
          </div>
          <div className="flex justify-between items-center py-2 border-b border-slate-800/40">
            <span className="text-slate-400">Email</span>
            <span className="font-mono text-xs">{user?.email}</span>
          </div>
          <div className="flex justify-between items-center py-2">
            <span className="text-slate-400">Sign-in Method</span>
            <span className="font-bold text-emerald-400">Google OAuth (@lamduan.mfu.ac.th)</span>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="home-surface-card rounded-2xl p-6 space-y-4">
        <h2 className="home-section-title text-lg font-bold">Preferences</h2>

        <div className="flex items-center justify-between py-2">
          <div className="flex items-center gap-3">
            <Volume2 className="w-5 h-5 text-amber-400" />
            <div>
              <div className="text-sm font-bold">Sound Effects</div>
              <div className="text-xs text-slate-400">Play audio cues during sprints</div>
            </div>
          </div>
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              soundEnabled
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-slate-700/40 text-slate-400 border border-slate-600/40'
            }`}
          >
            {soundEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center justify-between py-2 border-t border-slate-800/40">
          <div className="flex items-center gap-3">
            <Bell className="w-5 h-5 text-sky-400" />
            <div>
              <div className="text-sm font-bold">Announcements</div>
              <div className="text-xs text-slate-400">Show new scenario notifications</div>
            </div>
          </div>
          <button
            onClick={() => setNotificationsEnabled(!notificationsEnabled)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              notificationsEnabled
                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                : 'bg-slate-700/40 text-slate-400 border border-slate-600/40'
            }`}
          >
            {notificationsEnabled ? 'ON' : 'OFF'}
          </button>
        </div>
      </div>

      {/* Sign Out */}
      <div className="home-surface-card rounded-2xl p-6 flex items-center justify-between">
        <div>
          <div className="text-sm font-bold text-rose-400">Sign Out</div>
          <div className="text-xs text-slate-400">Log out of your current session</div>
        </div>
        <button
          onClick={logOut}
          className="px-4 py-2 rounded-full bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </div>
  );
}