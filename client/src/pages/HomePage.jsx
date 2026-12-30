import { useState, useEffect } from 'react';
import { db } from '../config/firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Megaphone, Trophy, ArrowRight, Activity, Award, Sparkles, Zap } from 'lucide-react';
import '../styles/theme.css';
import '../styles/HomePage.css';

export default function HomePage({ user, onNavigateToMissions }) {
  const [latestScenario, setLatestScenario] = useState(null);
  const [leaderboard, setLeaderboard] = useState([]);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    async function fetchHomeData() {
      try {
        // Parallel fetching: 1 pre-calculated cache document + 1 current user document
        const [dashSnap, userSnap] = await Promise.all([
          getDoc(doc(db, 'system', 'home_dashboard')),
          getDoc(doc(db, 'users', user.uid))
        ]);

        if (dashSnap.exists()) {
          const dashData = dashSnap.data();
          setLatestScenario(dashData.latestScenario);
          setLeaderboard(dashData.topPlayers || []);
        }

        if (userSnap.exists()) {
          setUserProfile(userSnap.data());
        }
      } catch (err) {
        console.error('Error loading home dashboard:', err);
      } finally {
        setLoading(false);
      }
    }

    fetchHomeData();
  }, [user?.uid]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="home-loading-text font-bold animate-pulse flex items-center space-x-2">
          <Sparkles className="home-loading-icon w-5 h-5 animate-spin" />
          <span>Loading Home Dashboard...</span>
        </div>
      </div>
    );
  }

  // Quick top role check
  const roleExp = userProfile?.roleExp || { QA: 0, Tester: 0, PM: 0 };
  const topRole = Object.keys(roleExp).reduce((a, b) => (roleExp[a] > roleExp[b] ? a : b), 'QA');

  return (
    <div className="space-y-6">
      {/* 1. LATEST SCENARIO ANNOUNCEMENT BANNER */}
      <div className="home-hero-banner rounded-2xl p-6 md:p-8 relative overflow-hidden">
        <span className="home-announcement-badge text-xs px-3 py-1 rounded-full font-bold uppercase tracking-wider mb-3 inline-flex items-center gap-1.5">
          <Megaphone className="w-3.5 h-3.5" /> Ajarn Announcement
        </span>
        <h1 className="home-hero-title text-2xl md:text-3xl font-extrabold">
          {latestScenario ? latestScenario.title : 'New Assessment Live!'}
        </h1>
        <p className="home-hero-desc text-sm mt-2 max-w-2xl leading-relaxed">
          {latestScenario
            ? latestScenario.description
            : 'Test your software engineering instincts under real-time production outages.'}
        </p>
        <button
          onClick={onNavigateToMissions}
          className="home-hero-cta mt-5 px-6 py-2.5 text-xs font-extrabold uppercase tracking-wider rounded-full flex items-center gap-2 cursor-pointer"
        >
          <span>Launch Scenario Catalog</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      {/* 2. GRID CONTENT: LEADERBOARD & SPRINT SUMMARY */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* PRE-COMPUTED GLOBAL LEADERBOARD */}
        <div className="home-surface-card lg:col-span-2 rounded-2xl p-6">
          <h2 className="home-section-title text-lg font-bold mb-4 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-amber-500" /> Global Leaderboard (Top 5)
          </h2>

          {leaderboard.length > 0 ? (
            <div className="space-y-2.5">
              {leaderboard.map((entry, rank) => {
                const isCurrentUser = entry.id === user?.uid;
                return (
                  <div
                    key={entry.id}
                    className={`home-lb-row flex items-center justify-between p-3.5 rounded-xl ${
                      isCurrentUser ? 'is-current-user' : ''
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <span
                        className={`home-rank-badge w-7 h-7 rounded-lg flex items-center justify-center font-black text-xs ${
                          rank === 0 ? 'rank-1' : rank === 1 ? 'rank-2' : rank === 2 ? 'rank-3' : ''
                        }`}
                      >
                        #{rank + 1}
                      </span>
                      <div>
                        <div className="home-player-name text-sm font-bold flex items-center gap-1.5">
                          {entry.displayName || 'DevSprint Player'}
                          {isCurrentUser && (
                            <span className="home-you-pill text-[9px] px-1.5 py-0.5 rounded font-bold uppercase">
                              You
                            </span>
                          )}
                        </div>
                        <div className="home-player-id text-[10px] font-mono">
                          ID: {entry.studentId || entry.id}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="home-player-exp text-sm font-black font-mono">
                        {entry.totalExp || 0} EXP
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="home-empty-state text-sm p-4 rounded-xl">
              No leaderboard entries found in cache. Run node seedDashboard.js on server.
            </div>
          )}
        </div>

        {/* PERSONAL SPRINT SUMMARY */}
        <div className="home-surface-card rounded-2xl p-6 space-y-4">
          <h2 className="home-section-title text-lg font-bold flex items-center gap-2">
            <Activity className="w-5 h-5 text-sky-600" /> Player Sprint Summary
          </h2>

          <div className="space-y-3">
            <div className="home-stat-box-featured p-3.5 rounded-xl flex justify-between items-center">
              <div>
                <span className="stat-label text-[10px] uppercase font-bold tracking-wider">
                  Total Lifetime EXP
                </span>
                <div className="stat-value text-2xl font-black font-mono mt-0.5">
                  {(userProfile?.totalExp || 0).toLocaleString()} EXP
                </div>
              </div>
              <Zap className="w-6 h-6 text-amber-400 fill-amber-400" />
            </div>

            <div className="home-stat-box p-3.5 rounded-xl flex justify-between items-center">
              <div>
                <span className="home-stat-label text-[10px] uppercase font-bold tracking-wider">
                  Top Performing Role
                </span>
                <div className="home-stat-value text-sm font-bold mt-0.5">{topRole} Engineer</div>
              </div>
              <Award className="w-5 h-5 text-emerald-600" />
            </div>

            <div className="home-stat-box p-3.5 rounded-xl space-y-1">
              <span className="home-stat-label text-[10px] uppercase font-bold tracking-wider">
                High Score Status
              </span>
              <div className="home-stat-label text-xs">
                Active Scenarios Played:{' '}
                <strong className="home-stat-highlight">
                  {Object.keys(userProfile?.highScores || {}).length}
                </strong>
              </div>
            </div>

            <button
              onClick={onNavigateToMissions}
              className="home-secondary-btn w-full py-2.5 text-xs font-bold rounded-full flex items-center justify-center space-x-2 cursor-pointer"
            >
              <span>Practice Next Mission</span>
              <ArrowRight className="w-3.5 h-3.5 text-amber-400" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}