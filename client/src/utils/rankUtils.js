export const LIFETIME_RANKS = [
  {
    tier: 1,
    title: 'Sandbox Trainee',
    minExp: 0,
    maxExp: 500,
    color: 'text-slate-300',
    badgeBg: 'bg-slate-800/80 border-slate-600 text-slate-200',
    barBg: 'bg-slate-400',
  },
  {
    tier: 2,
    title: 'Bug Hunter',
    minExp: 500,
    maxExp: 1200,
    color: 'text-emerald-400',
    badgeBg: 'bg-emerald-500/15 border-emerald-500/40 text-emerald-300',
    barBg: 'bg-emerald-500',
  },
  {
    tier: 3,
    title: 'Incident Commander',
    minExp: 1200,
    maxExp: 2000,
    color: 'text-sky-400',
    badgeBg: 'bg-sky-500/15 border-sky-500/40 text-sky-300',
    barBg: 'bg-sky-400',
  },
  {
    tier: 4,
    title: 'Principal Architect',
    minExp: 2000,
    maxExp: 2800,
    color: 'text-purple-400',
    badgeBg: 'bg-purple-500/15 border-purple-500/40 text-purple-300',
    barBg: 'bg-purple-500',
  },
  {
    tier: 5,
    title: 'Zero-Downtime Legend',
    minExp: 2800,
    maxExp: 3000,
    color: 'text-amber-400',
    badgeBg: 'bg-amber-500/15 border-amber-500/40 text-amber-300',
    barBg: 'bg-amber-400',
  },
];

export function calculateLifetimeRank(roleExp = {}) {
  const totalExp =
    (Number(roleExp.QA) || 0) +
    (Number(roleExp.Tester) || 0) +
    (Number(roleExp.PM) || 0) +
    (Number(roleExp.PM) || 0);

  let current = LIFETIME_RANKS[0];
  for (const rank of LIFETIME_RANKS) {
    if (totalExp >= rank.minExp) {
      current = rank;
    }
  }

  const nextRank = LIFETIME_RANKS.find((r) => r.tier === current.tier + 1) || null;
  const progressToNext = nextRank
    ? Math.min(
        100,
        Math.round(((totalExp - current.minExp) / (nextRank.minExp - current.minExp)) * 100)
      )
    : 100;

  return {
    totalExp,
    currentRank: current,
    nextRank,
    progressToNext,
    expRemaining: nextRank ? Math.max(0, nextRank.minExp - totalExp) : 0,
  };
}