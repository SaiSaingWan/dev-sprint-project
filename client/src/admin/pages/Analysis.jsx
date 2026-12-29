import "../styles/analysis.css";
import { useState } from "react";
import { attemptMetrics, percent } from "../services/missionModel";
import { Card, Empty, Heading, Icon, Tag, field } from "../components/ui";
import { Metric } from "../components/Metric";
import { Trend } from "../components/TrendChart";
import { Bars } from "../components/ScoreBars";

export function AnalyticsPanel({
  attempts,
  missions,
  students
}) {
  const [days, setDays] = useState(28);
  const [scenarioId, setScenarioId] = useState("all");
  const [studentId, setStudentId] = useState("all");
  const [query, setQuery] = useState("");
  const [now, setNow] = useState(() => Date.now());
  const cutoff = days === 0 ? null : now - days * 86_400_000;
  const studentById = new Map(students.map(student => [student.id, student]));
  const missionById = new Map(missions.map(mission => [mission.id, mission]));
  const rows = attempts.filter(attempt => {
    const completedAt = new Date(attempt.date).getTime();
    const matchesDate = cutoff === null || Number.isFinite(completedAt) && completedAt >= cutoff;
    const matchesScenario = scenarioId === "all" || attempt.missionId === scenarioId;
    const matchesStudent = studentId === "all" || String(attempt.studentId) === studentId;
    const studentName = studentById.get(attempt.studentId)?.name ?? "";
    const scenarioTitle = missionById.get(attempt.missionId)?.title ?? attempt.missionId;
    const matchesSearch = `${studentName} ${scenarioTitle} ${attempt.role}`.toLowerCase().includes(query.trim().toLowerCase());
    return matchesDate && matchesScenario && matchesStudent && matchesSearch;
  }).sort((a, b) => b.date.localeCompare(a.date));
  const metrics = attemptMetrics(rows);
  const durations = rows.flatMap(attempt => typeof attempt.timeTakenSeconds === "number" && attempt.timeTakenSeconds >= 0 ? [attempt.timeTakenSeconds] : []);
  const averageDuration = durations.length ? Math.round(durations.reduce((total, duration) => total + duration, 0) / durations.length) : null;
  const formatDuration = seconds => {
    if (seconds === null || seconds === undefined || !Number.isFinite(seconds) || seconds < 0) return "Not recorded";
    const minutes = Math.floor(seconds / 60);
    return minutes ? `${minutes}m ${Math.round(seconds % 60)}s` : `${Math.round(seconds)}s`;
  };
  const formatCompletedAt = value => {
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? "Not recorded" : new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    }).format(date);
  };
  return <><Heading label="Learning performance" title="Analysis" description="Review recorded attempts, scores, completion times, and student progress." />
    <Card className="grid gap-2 p-3 sm:grid-cols-[2fr_1fr_1fr_1fr] sm:p-4">
      <label className="relative"><span className="pointer-events-none absolute top-3.5 left-3 text-inkmuted"><Icon name="search" size={17} /></span><input aria-label="Search analysis" placeholder="Search student, scenario, or role…" className={`${field} pl-9`} value={query} onChange={event => setQuery(event.target.value)} /></label>
      <select aria-label="Analysis scenario filter" className={field} value={scenarioId} onChange={event => setScenarioId(event.target.value)}><option value="all">All scenarios</option>{missions.map(mission => <option key={mission.id} value={mission.id}>{mission.title}</option>)}</select>
      <select aria-label="Analysis student filter" className={field} value={studentId} onChange={event => setStudentId(event.target.value)}><option value="all">All students</option>{students.map(student => <option key={student.id} value={student.id}>{student.name}</option>)}</select>
      <select aria-label="Analysis period" className={field} value={days} onChange={event => { setNow(Date.now()); setDays(Number(event.target.value)); }}><option value={0}>All time</option><option value={28}>Last 4 weeks</option><option value={14}>Last 2 weeks</option><option value={7}>Last 7 days</option><option value={1}>Today</option></select>
    </Card>
    <div className="analysis-metrics">
      <Metric label="Recorded attempts" value={attempts.length ? rows.length : "—"} icon="file" />
      <Metric label="Average score" value={percent(metrics.average)} icon="chart" />
      <Metric label="Participation" value={attempts.length && students.length ? `${metrics.participants}/${students.length}` : "—"} icon="users" />
      <Metric label="Completion rate" value="—" caption="Assignment data unavailable" icon="target" />
      <Metric label="Average time" value={averageDuration === null ? "—" : formatDuration(averageDuration)} caption={averageDuration === null ? "No duration data recorded" : `From ${durations.length} attempts`} icon="clock" />
    </div>
    <Card className="border-[#f3d88e] bg-[#fff9e9] p-4 text-sm text-[#745013]" role="note">
      Tab-hidden duration and in-progress sessions are not stored by the current Student Site. Elapsed time is shown only when an attempt record contains it; current Student Site writes do not include it.
    </Card>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card className="p-4 sm:p-5"><h2 className="font-display text-[25px] font-bold">Average score over time</h2><Trend attempts={rows} days={days || 28} /></Card>
      <Bars title="Role performance" description="Average score by assessed role" rows={[...new Set(rows.map(attempt => attempt.role))].map(label => ({
        label,
        value: attemptMetrics(rows.filter(attempt => attempt.role === label)).average
      }))} />
      <Bars title="Difficulty analysis" description="Average score by scenario difficulty" rows={[...new Set(missions.map(mission => mission.difficulty).filter(Boolean))].map(difficulty => ({
        label: difficulty,
        value: attemptMetrics(rows.filter(attempt => missionById.get(attempt.missionId)?.difficulty === difficulty)).average
      }))} />
    </div>
    <Card className="overflow-hidden p-0">
      <div className="flex flex-wrap items-end justify-between gap-2 p-4 sm:p-5"><div><h2 className="font-display text-[25px] font-bold">Attempt monitoring</h2><p className="text-sm text-inkmuted">{attempts.length ? `${rows.length} of ${attempts.length} recorded attempts` : "— attempts"}</p></div></div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] border-collapse text-left text-sm">
          <thead className="bg-[#f6f9ff] text-inkmuted"><tr>{["Student", "Scenario · role", "Score", "Completed", "Time spent", "Tab hidden"].map(label => <th key={label} scope="col" className="px-4 py-3 font-semibold">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-line">
            {rows.map(attempt => <tr key={attempt.id}>
              <td className="px-4 py-3 font-semibold">{studentById.get(attempt.studentId)?.name || attempt.studentId || "—"}</td>
              <td className="px-4 py-3"><span className="block font-semibold">{missionById.get(attempt.missionId)?.title || "—"}</span><span className="text-inkmuted">{attempt.role}</span></td>
              <td className="px-4 py-3"><Tag variant={attempt.score === null ? "gold" : "green"}>{percent(attempt.score)}</Tag></td>
              <td className="px-4 py-3">{formatCompletedAt(attempt.date)}</td>
              <td className="px-4 py-3">{formatDuration(attempt.timeTakenSeconds)}</td>
              <td className="px-4 py-3 text-inkmuted">Not recorded</td>
            </tr>)}
            {!rows.length && <tr><td colSpan={6} className="px-4 py-8"><Empty title={attempts.length ? "No matching attempts" : "No attempts yet"}>{attempts.length ? "Adjust the search or filters." : "Completed assessment attempts will appear here when available."}</Empty></td></tr>}
          </tbody>
        </table>
      </div>
    </Card>
  </>;
}
