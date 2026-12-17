import { useState, useEffect, useMemo } from 'react';
import { getOrCreateUserProfile } from '../services/userService';
import { db } from '../config/firebase';
import { collection, getDocs, query, where } from 'firebase/firestore';
import {
  TrendingUp,
  Sparkles,
  CheckCircle2,
  Activity,
  BarChart3,
  Target,
  ShieldAlert,
  Zap
} from 'lucide-react';
import '../styles/ProgressPage.css';

// Semantic class map tied to ProgressPage.css
const ROLE_STYLES = {
  QA: {
    title: 'QA Engineer',
    short: 'QA',
    stroke: '#10b981',
    text: 'role-text-qa',
    bg: 'role-bg-qa',
    badgeBg: 'role-badge-qa',
  },
  Tester: {
    title: 'Software Tester',
    short: 'Tester',
    stroke: '#0ea5e9',
    text: 'role-text-tester',
    bg: 'role-bg-tester',
    badgeBg: 'role-badge-tester',
  },
  PM: {
    title: 'Project Manager',
    short: 'PM',
    stroke: '#8b5cf6',
    text: 'role-text-pm',
    bg: 'role-bg-pm',
    badgeBg: 'role-badge-pm',
  },
};

export default function ProgressPage() {
  const [profile, setProfile] = useState(null);
  const [scenarios, setScenarios] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const userId = 'user_test_client';
        const user = await getOrCreateUserProfile(userId);
        setProfile(user);

        const scSnap = await getDocs(collection(db, 'scenarios'));
        const scList = [];
        scSnap.forEach((doc) => scList.push({ id: doc.id, ...doc.data() }));
        setScenarios(scList);

        try {
          const attQuery = query(collection(db, 'attempts'), where('userId', '==', userId));
          const attSnap = await getDocs(attQuery);
          const attList = [];
          attSnap.forEach((doc) => attList.push({ id: doc.id, ...doc.data() }));
          attList.sort((a, b) => (a.createdAt?.seconds || 0) - (b.createdAt?.seconds || 0));
          setAttempts(attList);
        } catch {
          setAttempts([]);
        }
      } catch (err) {
        console.error('Error loading progress data:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  const analytics = useMemo(() => {
    const roleExp = profile?.roleExp || { QA: 0, Tester: 0, PM: 0 };
    const highScores = profile?.highScores || {};

    const roles = ['QA', 'Tester', 'PM'].map((key) => {
      const exp = roleExp[key] || 0;
      const maxExp = 1000;
      const expPct = Math.min(100, Math.round((exp / maxExp) * 100));

      const scoresForRole = scenarios
        .map((sc) => highScores[`${sc.id}_${key}`] || 0)
        .filter((val) => val > 0);

      const avgScore =
        scoresForRole.length > 0
          ? Math.round(scoresForRole.reduce((a, b) => a + b, 0) / scoresForRole.length)
          : 0;

      const completedCount = scoresForRole.length;

      return {
        key,
        ...ROLE_STYLES[key],
        exp,
        maxExp,
        expPct,
        avgScore,
        completedCount,
      };
    });

    const totalPossibleSlots = Math.max(1, scenarios.length * 3);
    const completedSlots = roles.reduce((sum, r) => sum + r.completedCount, 0);
    const overallCompletionPct = Math.round((completedSlots / totalPossibleSlots) * 100);

    const allNonZeroScores = Object.values(highScores).filter((v) => typeof v === 'number' && v > 0);
    const overallAvgScore =
      allNonZeroScores.length > 0
        ? Math.round(allNonZeroScores.reduce((a, b) => a + b, 0) / allNonZeroScores.length)
        : 0;

    const trendData =
      attempts.length >= 2
        ? attempts.slice(-8).map((a, idx) => ({
            label: `Run #${idx + 1}`,
            score: Number(a.score) || 0,
            role: a.role || 'QA',
          }))
        : scenarios.slice(0, 6).map((sc, idx) => {
            const best = Math.max(
              highScores[`${sc.id}_QA`] || 0,
              highScores[`${sc.id}_Tester`] || 0,
              highScores[`${sc.id}_PM`] || 0
            );
            return {
              label: `S${idx + 1}`,
              score: best,
              role: 'Best',
            };
          });

    return {
      roles,
      overallCompletionPct,
      overallAvgScore,
      completedSlots,
      totalPossibleSlots,
      trendData,
      highScores,
    };
  }, [profile, scenarios, attempts]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="progress-loading-text font-bold animate-pulse flex items-center space-x-2">
          <Sparkles className="progress-loading-icon w-5 h-5 animate-spin" />
          <span>Loading Career Progress Matrix...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header & Top KPI Summary Strip */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="progress-title text-2xl font-extrabold tracking-tight">
            Career Progress & Skill Matrix
          </h1>
          <p className="progress-subtitle text-sm mt-1">
            Visual telemetry across Quality Assurance, Software Testing, and Project Management tracks.
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="progress-kpi-card rounded-xl px-4 py-2.5">
            <div className="progress-kpi-label text-[10px] font-mono uppercase">Matrix Coverage</div>
            <div className="progress-kpi-value-sky text-lg font-extrabold font-mono">
              {analytics.overallCompletionPct}%
            </div>
          </div>
          <div className="progress-kpi-card rounded-xl px-4 py-2.5">
            <div className="progress-kpi-label text-[10px] font-mono uppercase">Mean SLA Score</div>
            <div className="progress-kpi-value-emerald text-lg font-extrabold font-mono">
              {analytics.overallAvgScore}/100
            </div>
          </div>
          <div className="progress-kpi-card rounded-xl px-4 py-2.5">
            <div className="progress-kpi-label text-[10px] font-mono uppercase">Cleared Tracks</div>
            <div className="progress-kpi-value-purple text-lg font-extrabold font-mono">
              {analytics.completedSlots}/{analytics.totalPossibleSlots}
            </div>
          </div>
        </div>
      </div>

      {/* Row 1: Radial Donut Progress Gauges per Role */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {analytics.roles.map((role) => {
          const radius = 36;
          const circumference = 2 * Math.PI * radius;
          const dashOffset = circumference - (role.expPct / 100) * circumference;

          return (
            <div
              key={role.key}
              className="progress-card rounded-2xl p-5 flex items-center gap-5 relative overflow-hidden"
            >
              <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
                <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="transparent"
                    className="progress-donut-track"
                    strokeWidth="8"
                  />
                  <circle
                    cx="44"
                    cy="44"
                    r={radius}
                    fill="transparent"
                    stroke={role.stroke}
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-700"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="progress-donut-pct text-base font-extrabold font-mono">
                    {role.expPct}%
                  </span>
                  <span className="progress-donut-tier text-[9px] uppercase tracking-wider">Tier 2</span>
                </div>
              </div>

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="progress-role-title text-xs font-bold uppercase truncate">
                    {role.title}
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border ${role.badgeBg}`}>
                    Avg {role.avgScore}%
                  </span>
                </div>

                <div className="progress-role-exp-line text-xs font-mono">
                  <strong className={role.text}>{role.exp}</strong> / {role.maxExp} EXP
                </div>

                <div className="progress-linear-track w-full h-2 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${role.bg} transition-all duration-500`}
                    style={{ width: `${role.expPct}%` }}
                  />
                </div>

                <div className="progress-role-footer text-[11px] flex justify-between">
                  <span>Scenarios Cleared</span>
                  <strong className="font-mono">
                    {role.completedCount} / {scenarios.length}
                  </strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Row 2: Multi-Chart Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 1. Role Competency Radar */}
        <div className="progress-card lg:col-span-4 rounded-2xl p-6 flex flex-col justify-between">
          <div>
            <h2 className="progress-card-heading text-sm font-bold uppercase tracking-wider flex items-center gap-2">
              <Target className="w-4 h-4 text-sky-600" /> Role Balance Radar
            </h2>
            <p className="progress-card-subtext text-xs mt-1">
              Comparative mastery across QA, Tester, and PM domains.
            </p>
          </div>

          <div className="my-4 flex items-center justify-center">
            <RoleRadarChart roles={analytics.roles} />
          </div>

          <div className="progress-radar-footer grid grid-cols-3 gap-2 pt-2 text-center">
            {analytics.roles.map((r) => (
              <div key={r.key}>
                <div className={`text-xs font-bold font-mono ${r.text}`}>{r.avgScore}%</div>
                <div className="progress-radar-label text-[10px]">{r.short} Mastery</div>
              </div>
            ))}
          </div>
        </div>

        {/* 2. Grouped Bar Chart & Sparkline */}
        <div className="progress-card lg:col-span-8 rounded-2xl p-6 flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="progress-card-heading text-sm font-bold uppercase tracking-wider flex items-center gap-2">
                <BarChart3 className="w-4 h-4 text-emerald-600" /> Scenario Performance Breakdown
              </h2>
              <p className="progress-card-subtext text-xs mt-1">
                Side-by-side high scores per scenario across all three engineering roles.
              </p>
            </div>

            <div className="progress-legend flex items-center gap-4 text-[11px] font-medium">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm role-bg-qa inline-block" /> QA
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm role-bg-tester inline-block" /> Tester
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-sm role-bg-pm inline-block" /> PM
              </span>
            </div>
          </div>

          {scenarios.length === 0 ? (
            <div className="progress-card-subtext h-48 flex items-center justify-center text-xs">
              No scenarios available yet.
            </div>
          ) : (
            <div className="space-y-4">
              {scenarios.map((sc) => {
                const qa = analytics.highScores[`${sc.id}_QA`] || 0;
                const tester = analytics.highScores[`${sc.id}_Tester`] || 0;
                const pm = analytics.highScores[`${sc.id}_PM`] || 0;

                return (
                  <div key={sc.id} className="space-y-1.5">
                    <div className="flex justify-between items-center text-xs">
                      <span className="progress-bar-title font-semibold truncate pr-4">
                        {sc.title}
                      </span>
                      <span className="progress-bar-meta font-mono text-[11px] shrink-0">
                        QA {qa}% · Tester {tester}% · PM {pm}%
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-2">
                      <div className="progress-bar-track h-2.5 rounded-full overflow-hidden">
                        <div
                          className="h-full role-bg-qa rounded-full transition-all duration-500"
                          style={{ width: `${qa}%` }}
                        />
                      </div>
                      <div className="progress-bar-track h-2.5 rounded-full overflow-hidden">
                        <div
                          className="h-full role-bg-tester rounded-full transition-all duration-500"
                          style={{ width: `${tester}%` }}
                        />
                      </div>
                      <div className="progress-bar-track h-2.5 rounded-full overflow-hidden">
                        <div
                          className="h-full role-bg-pm rounded-full transition-all duration-500"
                          style={{ width: `${pm}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom Mini Area / Trajectory Chart */}
          <div className="progress-sparkline-divider mt-6 pt-5">
            <div className="flex items-center justify-between mb-2">
              <span className="progress-card-heading text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                <Activity className="w-3.5 h-3.5 text-amber-500" /> Score Trajectory Curve
              </span>
              <span className="progress-card-subtext text-[11px] font-mono">
                {attempts.length >= 2 ? 'Recent Sprint Attempts' : 'Peak Scenario Curve'}
              </span>
            </div>
            <ScoreAreaSparkline points={analytics.trendData} />
          </div>
        </div>
      </div>

      {/* Row 3: Scenario High Score Matrix Table */}
      <div className="progress-card rounded-2xl p-6">
        <h2 className="progress-card-heading text-lg font-bold mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-sky-600" /> Scenario High-Score Matrix Table
        </h2>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="progress-table-head uppercase font-mono">
                <th className="py-3 px-4">Scenario Title</th>
                <th className="py-3 px-4 text-center">QA Engineer</th>
                <th className="py-3 px-4 text-center">Software Tester</th>
                <th className="py-3 px-4 text-center">Project Manager</th>
                <th className="py-3 px-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="progress-table-body">
              {scenarios.map((sc) => {
                const qaScore = analytics.highScores[`${sc.id}_QA`] || 0;
                const testerScore = analytics.highScores[`${sc.id}_Tester`] || 0;
                const progScore = analytics.highScores[`${sc.id}_PM`] || 0;
                const clearedRoles = [qaScore, testerScore, progScore].filter((s) => s > 0).length;

                return (
                  <tr key={sc.id} className="progress-table-row">
                    <td className="py-3.5 px-4 font-bold progress-table-title">
                      {sc.title}
                      <span className="progress-table-diff block text-[10px] font-normal">
                        {sc.difficulty || 'Standard Incident'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold">
                      <span className={qaScore > 0 ? 'role-text-qa' : 'progress-score-empty'}>
                        {qaScore > 0 ? `${qaScore}/100` : '-'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold">
                      <span className={testerScore > 0 ? 'role-text-tester' : 'progress-score-empty'}>
                        {testerScore > 0 ? `${testerScore}/100` : '-'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-mono font-bold">
                      <span className={progScore > 0 ? 'role-text-pm' : 'progress-score-empty'}>
                        {progScore > 0 ? `${progScore}/100` : '-'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {clearedRoles === 3 ? (
                        <span className="status-badge-mastered inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold">
                          <CheckCircle2 className="w-3 h-3" /> All Roles Mastered
                        </span>
                      ) : clearedRoles > 0 ? (
                        <span className="status-badge-progress inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold">
                          <Zap className="w-3 h-3" /> {clearedRoles}/3 Roles Cleared
                        </span>
                      ) : (
                        <span className="status-badge-pending inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-medium">
                          <ShieldAlert className="w-3 h-3" /> Pending
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Custom SVG 3-Axis Radar Chart (QA vs. Tester vs. Project Manager)          */
/* -------------------------------------------------------------------------- */
function RoleRadarChart({ roles }) {
  const size = 210;
  const cx = size / 2;
  const cy = size / 2 + 6;
  const maxR = 72;

  const angles = [-Math.PI / 2, Math.PI / 6, (5 * Math.PI) / 6];

  const getPoint = (angle, pct) => {
    const r = (Math.max(8, pct) / 100) * maxR;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const gridLevels = [25, 50, 75, 100];
  const dataPoints = roles.map((role, i) => {
    const combined = Math.round((role.expPct + role.avgScore) / 2);
    return getPoint(angles[i], combined);
  });

  const polygonStr = dataPoints.map((p) => p.join(',')).join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="overflow-visible">
      {gridLevels.map((lvl) => {
        const pts = angles
          .map((a) => {
            const r = (lvl / 100) * maxR;
            return `${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
          })
          .join(' ');
        return (
          <polygon
            key={lvl}
            points={pts}
            fill="none"
            className="radar-grid-line"
            strokeWidth="1"
          />
        );
      })}

      {angles.map((a, idx) => (
        <line
          key={idx}
          x1={cx}
          y1={cy}
          x2={cx + maxR * Math.cos(a)}
          y2={cy + maxR * Math.sin(a)}
          className="radar-axis-spoke"
          strokeWidth="1"
          strokeDasharray="3 3"
        />
      ))}

      <polygon points={polygonStr} className="radar-polygon" strokeWidth="2" />

      {roles.map((role, i) => {
        const [px, py] = dataPoints[i];
        const labelR = maxR + 18;
        const lx = cx + labelR * Math.cos(angles[i]);
        const ly = cy + labelR * Math.sin(angles[i]);

        return (
          <g key={role.key}>
            <circle cx={px} cy={py} r="4.5" fill={role.stroke} className="radar-node" strokeWidth="1.5" />
            <text
              x={lx}
              y={ly}
              textAnchor="middle"
              dominantBaseline="middle"
              className="radar-axis-label text-[10px] font-bold font-mono"
            >
              {role.short}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/* -------------------------------------------------------------------------- */
/* Custom SVG Gradient Area Sparkline for Score Trajectory                    */
/* -------------------------------------------------------------------------- */
function ScoreAreaSparkline({ points }) {
  if (!points || points.length === 0) {
    return <div className="progress-card-subtext text-xs py-4">Complete a sprint to plot score trajectory.</div>;
  }

  const width = 520;
  const height = 95;
  const padX = 24;
  const padY = 16;
  const usableW = width - padX * 2;
  const usableH = height - padY * 2;

  const coords = points.map((pt, idx) => {
    const x =
      points.length === 1
        ? width / 2
        : padX + (idx / (points.length - 1)) * usableW;
    const y = padY + usableH - (Math.min(100, Math.max(0, pt.score)) / 100) * usableH;
    return { ...pt, x, y };
  });

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${height - padY} L ${coords[0].x} ${
    height - padY
  } Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24 overflow-visible">
      <defs>
        <linearGradient id="scoreAreaGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e3268" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#1e3268" stopOpacity="0.0" />
        </linearGradient>
      </defs>

      <line
        x1={padX}
        y1={height - padY}
        x2={width - padX}
        y2={height - padY}
        className="progress-sparkline-baseline"
        strokeWidth="1"
      />

      {coords.length > 1 && <path d={areaPath} fill="url(#scoreAreaGrad)" />}
      {coords.length > 1 && (
        <path
          d={linePath}
          fill="none"
          className="progress-sparkline-line"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {coords.map((c, idx) => (
        <g key={idx}>
          <circle cx={c.x} cy={c.y} r="4" className="progress-sparkline-node" strokeWidth="2" />
          <text
            x={c.x}
            y={c.y - 8}
            textAnchor="middle"
            className="progress-sparkline-score text-[9px] font-mono font-bold"
          >
            {c.score}
          </text>
          <text
            x={c.x}
            y={height - 2}
            textAnchor="middle"
            className="progress-sparkline-label text-[9px] font-mono"
          >
            {c.label}
          </text>
        </g>
      ))}
    </svg>
  );
}