import "../styles/student-performance.css";
import { useState } from "react";
import { attemptMetrics, percent, shortDate } from "../services/missionModel";
import { Button, Card, Empty, Field, Heading, Icon, Tag, field } from "../components/ui";
import { Avatar } from "../components/Avatar";
import { Metric } from "../components/Metric";
import { Bars } from "../components/ScoreBars";

export function StudentRoster({
  students,
  attempts,
  missions,
  flags,
  open
}) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All students");
  const [scenarioId, setScenarioId] = useState("All scenarios");
  const [sort, setSort] = useState("Name A–Z");
  const data = students.map(student => {
    const studentAttempts = attempts.filter(a => a.studentId === student.id && (scenarioId === "All scenarios" || a.missionId === scenarioId));
    const metrics = attemptMetrics(studentAttempts);
    const flagged = flags.some(f => f.studentId === student.id);
    const status = !metrics.total ? "No attempts" : metrics.completed === metrics.total ? "Complete" : "In progress";
    return {
      student,
      metrics,
      flagged,
      status
    };
  }).filter(({
    student: s,
    status,
    flagged
  }) => `${s.name} ${s.id} ${s.role} ${s.email}`.toLowerCase().includes(query.trim().toLowerCase()) && (filter === "All students" || (filter === "Flagged" ? flagged : status === filter))).sort((a, b) => sort === "Highest score" ? (b.metrics.average ?? -1) - (a.metrics.average ?? -1) : sort === "Most completed" ? b.metrics.completed - a.metrics.completed : a.student.name.localeCompare(b.student.name));
  return <><Heading label="Teacher workspace" title="Student Performance" description="Search assessment progress, completion, and scores." />
    <Card className="p-3 sm:p-5"><div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr]"><input className={field} aria-label="Search students" placeholder="Search by name, ID, or role…" value={query} onChange={e => setQuery(e.target.value)} />
      <select className={field} aria-label="Scenario filter" value={scenarioId} onChange={e => setScenarioId(e.target.value)}><option>All scenarios</option>{missions.map(mission => <option key={mission.id} value={mission.id}>{mission.title}</option>)}</select>
      <select className={field} aria-label="Completion status filter" value={filter} onChange={e => setFilter(e.target.value)}>{["All students", "Complete", "In progress", "No attempts", "Flagged"].map(s => <option key={s}>{s}</option>)}</select><select className={field} aria-label="Sort students" value={sort} onChange={e => setSort(e.target.value)}>{["Name A–Z", "Highest score", "Most completed"].map(s => <option key={s}>{s}</option>)}</select></div>
      <p role="status" className="mt-3 mb-1 text-sm text-inkmuted">{students.length ? `${data.length} of ${students.length} students` : "— students"}</p>
      <div className="divide-y divide-line">{data.map(({
          student: s,
          metrics: m,
          status,
          flagged
        }) => <button key={s.id} onClick={() => open(s.id)} className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg px-1 py-3 text-left hover:bg-paper sm:grid-cols-[minmax(0,2fr)_1fr_.8fr_auto]">
        <span className="flex min-w-0 items-center gap-2"><Avatar name={s.name} /><span className="min-w-0"><strong className="block">{s.name || "—"}</strong><span className="block break-all text-sm text-inkmuted">{s.id || "—"} · {s.role || "—"}</span></span></span>
        <span className="order-3 text-sm text-inkmuted sm:order-none">{m.total ? `${m.completed}/${m.total} completed` : "— completed"}</span><strong className="justify-self-end text-sm sm:justify-self-start">{percent(m.average)} avg.</strong><span className="flex flex-wrap justify-end gap-1"><Tag variant={status === "Complete" ? "green" : "blue"}>{status}</Tag>{flagged && <Tag variant="gold">Flagged</Tag>}</span>
      </button>)}</div>{!data.length && <Empty title={!students.length ? "No student records yet" : filter === "Flagged" && !flags.length ? "No flagged students" : "No matching students"}>{!students.length ? "Student records will appear here when they are provided by the data service." : "Try another search, scenario, or status."}</Empty>}
    </Card>
  </>;
}

export function StudentAttempts({
  attempts,
  missions,
  flag,
  update,
  remove,
  student
}) {
  const [note, setNote] = useState(flag?.note ?? "");
  const m = attemptMetrics(attempts);
  const hasAttempts = attempts.length > 0;
  const roleRows = [...new Set(attempts.map(a => a.role))].map(role => ({
    label: role,
    value: attemptMetrics(attempts.filter(a => a.role === role)).average
  }));
  const rows = [...attempts].sort((a, b) => b.date.localeCompare(a.date));
  return <div className="space-y-4"><div className="student-performance-metrics">
    <Metric label="Average score" value={percent(m.average)} icon="chart" /><Metric label="Completed" value={hasAttempts ? m.completed : "—"} icon="check" /><Metric label="In progress" value={hasAttempts ? m.total - m.completed : "—"} icon="clock" /><Metric label="Attempt completion" value={percent(hasAttempts ? m.rate : null)} icon="target" />
  </div><div className="grid gap-3 md:grid-cols-2"><Card className="p-4"><h2 className="font-display text-2xl font-bold">Assessment history</h2><div className="mt-1 divide-y divide-line">{rows.map(a => <div key={a.id} className="flex items-center justify-between gap-2 py-2.5 text-sm"><span className="min-w-0"><strong className="block">{missions.find(m => m.id === a.missionId)?.title || "—"}</strong><span className="text-inkmuted">{shortDate(a.date)} · {a.role}</span></span><Tag variant={a.score === null ? "gold" : "green"}>{a.score === null ? "In progress" : percent(a.score)}</Tag></div>)}{!rows.length && <p className="py-3 text-sm text-inkmuted">No attempts recorded.</p>}</div><p className="mt-3 border-t border-line pt-3 text-sm text-inkmuted">Individual answers are not present in the current attempt data. The Student Site currently saves assessment summaries, not answer-by-answer history.</p></Card>
    <div className="grid content-start gap-3"><Bars title="Role performance" description="Average completed score by role" rows={roleRows} /><Card className="space-y-3 p-4"><div className="flex items-center justify-between gap-2"><h2 className="font-display text-2xl font-bold">Teacher follow-up</h2>{flag && <Tag variant="gold"><Icon name="flag" size={13} />Flagged</Tag>}</div><Field label={`Follow-up note for ${student.name}`}><textarea className={field} rows={2} maxLength={200} value={note} onChange={e => setNote(e.target.value)} placeholder="Add a short note for this session…" /></Field><div className="flex flex-wrap gap-2"><Button tone="gold" onClick={() => update(note)}>{flag ? "Update note" : "Flag for follow-up"}</Button>{flag && <Button onClick={() => {
              remove();
              setNote("");
            }}>Remove flag</Button>}</div></Card></div>
  </div></div>;
}
