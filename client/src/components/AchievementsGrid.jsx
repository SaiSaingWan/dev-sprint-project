import { useState } from 'react';
import {
  Award,
  CheckCircle2,
  ShieldCheck,
  Flame,
  Trophy,
  Sparkles,
  HeartHandshake,
  Smile,
  Layers,
  Crown,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import '../styles/AchievementsGrid.css';

export default function AchievementsGrid({ profile }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const totalExp = profile?.totalExp || 0;
  const roleExp = profile?.roleExp || { QA: 0, Tester: 0, PM: 0 };
  const highScores = profile?.highScores || {};
  const attempts = profile?.attempts || [];

  // Full 10 Achievement Library with dynamic unlock logic
  const badges = [
    {
      id: 'first_responder',
      title: 'First Responder',
      desc: 'Complete 1 scenario assessment (Any Role)',
      icon: CheckCircle2,
      unlocked: totalExp > 0,
    },
    {
      id: 'qa_specialist',
      title: 'QA Specialist',
      desc: 'Earn 500+ EXP in QA Engineer role',
      icon: ShieldCheck,
      unlocked: (roleExp.QA || 0) >= 500,
    },
    {
      id: 'automation_ace',
      title: 'Automation Ace',
      desc: 'Earn 500+ EXP in Software Tester role',
      icon: Flame,
      unlocked: (roleExp.Tester || 0) >= 500,
    },
    {
      id: 'code_hotfixer',
      title: 'Code Hotfixer',
      desc: 'Earn 500+ EXP in PM role',
      icon: Trophy,
      unlocked: (roleExp.PM || 0) >= 500,
    },
    {
      id: 'full_stack_lead',
      title: 'Full-Stack Crisis Lead',
      desc: 'Earn 300+ EXP across ALL 3 roles',
      icon: Crown,
      unlocked:
        (roleExp.QA || 0) >= 300 &&
        (roleExp.Tester || 0) >= 300 &&
        (roleExp.PM || 0) >= 300,
    },
    {
      id: 'flawless_sprint',
      title: 'Flawless Sprint',
      desc: 'Score 100/100 on any Scenario',
      icon: Sparkles,
      unlocked: Object.values(highScores).some((score) => score === 100),
    },
    {
      id: 'zero_downtime_hero',
      title: 'Zero Downtime Hero',
      desc: 'Finish a sprint with 100% System Health',
      icon: HeartHandshake,
      unlocked: attempts.some((att) => att.healthStatus?.includes('100%')),
    },
    {
      id: 'cool_under_pressure',
      title: 'Cool Under Pressure',
      desc: 'Finish a sprint with CONFIDENT Morale',
      icon: Smile,
      unlocked: attempts.some((att) => att.moraleStatus?.includes('CONFIDENT')),
    },
    {
      id: 'catalog_completionist',
      title: 'Catalog Completionist',
      desc: 'Complete high scores across at least 3 scenarios',
      icon: Layers,
      unlocked: Object.keys(highScores).length >= 3,
    },
    {
      id: 'legendary_architect',
      title: 'Legendary Architect',
      desc: 'Reach 3,000+ Total EXP',
      icon: Award,
      unlocked: totalExp >= 3000,
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  // Show only 2 badges when collapsed
  const visibleBadges = isExpanded ? badges : badges.slice(0, 2);

  return (
    <div className="achievements-card rounded-2xl p-6 space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="achievements-heading text-lg font-bold flex items-center gap-2">
          <Award className="achievements-heading-icon w-5 h-5" /> Sprint Badges & Trophies
        </h2>
        <span className="achievements-counter-pill text-xs font-mono font-bold px-3 py-1 rounded-full">
          {unlockedCount} / {badges.length} Unlocked
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {visibleBadges.map((b) => {
          const IconComp = b.icon;
          return (
            <div
              key={b.id}
              className={`badge-card p-4 rounded-xl flex flex-col justify-between space-y-3 ${
                b.unlocked ? 'is-unlocked' : 'is-locked'
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`badge-icon-box p-2 rounded-lg ${
                    b.unlocked ? 'is-unlocked' : 'is-locked'
                  }`}
                >
                  <IconComp className="w-5 h-5" />
                </div>
                <span
                  className={`badge-status-pill text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    b.unlocked ? 'is-unlocked' : 'is-locked'
                  }`}
                >
                  {b.unlocked ? 'Unlocked' : 'Locked'}
                </span>
              </div>
              <div>
                <h3 className="badge-title font-bold text-sm">{b.title}</h3>
                <p className="badge-desc text-xs mt-1 leading-snug">{b.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* SEE MORE / SHOW LESS TOGGLE BUTTON */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="achievements-toggle-btn w-full py-2.5 text-xs font-bold rounded-full flex items-center justify-center space-x-1.5 cursor-pointer"
      >
        <span>{isExpanded ? 'Show Less' : `See More (${badges.length - 2} hidden)`}</span>
        {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
      </button>
    </div>
  );
}