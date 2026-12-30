import { useState, useEffect } from 'react';
import { getOrCreateUserProfile } from '../services/userService';
import AchievementsGrid from '../components/AchievementsGrid';
import { calculateLifetimeRank } from '../utils/rankUtils';
import { User, Mail, IdCard, Sparkles, Shield, Award } from 'lucide-react';
import '../styles/ProfilePage.css';

export default function ProfilePage({ user }) {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user?.uid) return;
    async function fetchUser() {
      try {
        const data = await getOrCreateUserProfile(user.uid);
        setProfile(data);
      } catch (err) {
        console.error('Error fetching user profile:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchUser();
  }, [user?.uid]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="profile-loading-text font-bold animate-pulse flex items-center space-x-2">
          <Sparkles className="profile-loading-icon w-5 h-5 animate-spin" />
          <span>Loading Profile...</span>
        </div>
      </div>
    );
  }

  const { totalExp, currentRank, nextRank, progressToNext, expRemaining } = calculateLifetimeRank(
    profile?.roleExp
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="profile-title text-2xl font-extrabold tracking-tight">Developer Profile</h1>
        <p className="profile-subtitle text-sm mt-1">
          Student identity, account credentials, and earned achievement badges.
        </p>
      </div>

      {/* User Card */}
      <div className="profile-card rounded-2xl p-6 flex flex-col lg:flex-row items-center justify-between gap-6">
        {/* Left: Avatar & Student Identity */}
        <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
          <div className="profile-avatar w-24 h-24 rounded-2xl flex items-center justify-center shrink-0 overflow-hidden">
            {profile?.photoURL || user?.photoURL ? (
              <img
                src={profile?.photoURL || user?.photoURL}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <User className="w-12 h-12" />
            )}
          </div>
          <div className="space-y-1.5">
            <h2 className="profile-name text-2xl font-bold">
              {profile?.displayName || user?.displayName || 'DevSprint Player'}
            </h2>
            <div className="profile-meta-list flex flex-wrap justify-center sm:justify-start gap-4 text-xs pt-0.5">
              <span className="flex items-center gap-1.5">
                <IdCard className="profile-meta-icon w-4 h-4" />
                Student ID: {profile?.studentId || '—'}
              </span>
              <span className="flex items-center gap-1.5">
                <Mail className="profile-meta-icon w-4 h-4" />
                {profile?.email || user?.email || '—'}
              </span>
            </div>
            <div className="pt-1 flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="profile-exp-pill text-[11px] font-mono px-2.5 py-0.5 rounded-md">
                Combined Career EXP: <strong>{totalExp.toLocaleString()}</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right: Dynamic Lifetime Rank Badge & Tier Progression */}
        <div className="profile-rank-box w-full lg:w-80 px-5 py-4 rounded-xl space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="profile-rank-label text-[11px] uppercase font-bold tracking-wider flex items-center gap-1.5">
              <Shield className="profile-rank-icon w-3.5 h-3.5" /> Lifetime Rank
            </span>
            <span className="profile-rank-tier-badge text-[10px] font-mono font-bold px-2 py-0.5 rounded-full">
              Tier {currentRank.tier} / 5
            </span>
          </div>

          <div className="profile-rank-title text-xl font-black font-mono tracking-tight">
            {currentRank.title}
          </div>

          {/* Progress bar toward next Lifetime Rank */}
          <div className="space-y-1">
            <div className="profile-rank-track w-full h-2 rounded-full overflow-hidden">
              <div
                className="profile-rank-fill h-full transition-all duration-500"
                style={{ width: `${progressToNext}%` }}
              />
            </div>
            <div className="profile-rank-footer flex justify-between text-[10px] font-mono">
              {nextRank ? (
                <>
                  <span>Next: {nextRank.title}</span>
                  <span>{expRemaining.toLocaleString()} EXP left</span>
                </>
              ) : (
                <span className="profile-rank-max flex items-center gap-1 font-bold">
                  <Award className="w-3 h-3" /> Max Rank Achieved
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modular Achievements Section */}
      <AchievementsGrid profile={profile} />
    </div>
  );
} 