import "../styles/dashboard.css";
import { attemptMetrics, percent, shortDate } from "../services/missionModel";
import { Button, Card, Eyebrow, Icon, Tag } from "../components/ui";
import { HeroIllustration } from "../components/HeroIllustration";
import { Metric } from "../components/Metric";
import { Status } from "../components/Status";

export function DashboardPanel({
  teacher,
  shield,
  missions,
  studentCount,
  attempts,
  activities,
  navigate,
  create,
  open
}) {
  const published = missions.filter(m => m.status === "Published").length;
  const drafts = missions.filter(m => m.status === "Draft").length;
  const metrics = attemptMetrics(attempts);
  const hasScenarios = missions.length > 0;
  const stats = [{
    label: "Total scenarios",
    value: hasScenarios ? missions.length : "—",
    icon: "file"
  }, {
    label: "Published",
    value: hasScenarios ? published : "—",
    icon: "check",
    tint: "bg-[#e2efe8] text-[#245940]"
  }, {
    label: "Drafts",
    value: hasScenarios ? drafts : "—",
    icon: "clock",
    tint: "bg-[#fff0cc] text-[#745013]"
  }, {
    label: "Students",
    value: studentCount ? studentCount : "—",
    icon: "users"
  }, {
    label: "Average score",
    value: percent(metrics.average),
    icon: "chart"
  }, {
    label: "Completion rate",
    value: "—",
    caption: "Assignment data unavailable",
    icon: "target"
  }];
  const recent = missions.filter(m => m.status !== "Archived").sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 4);
  const actions = [{
    title: "Create a scenario",
    hint: "Start with a short description",
    icon: "spark",
    act: create
  }, {
    title: "Open scenario library",
    hint: "Review and manage scenarios",
    icon: "file",
    act: () => navigate("scenarios")
  }, {
    title: "View student performance",
    hint: "Check progress and assessment results",
    icon: "users",
    act: () => navigate("students")
  }];
  return <div className="space-y-5">
    <section className="relative isolate overflow-hidden rounded-[18px] bg-command text-white shadow-[0_6px_16px_#19295722]">
      <div className="absolute inset-0 -z-10 admin-dashboard-hero-art" /><HeroIllustration shield={shield} />
      <div className="relative p-5 sm:w-[64%] sm:px-8 sm:py-6"><div className="flex items-center gap-2 text-mission"><Icon name="target" size={17} /><Eyebrow>Teacher workspace</Eyebrow></div><h1 className="mt-2 break-words font-display text-[43px] leading-none font-bold sm:text-[56px]">{teacher.name.trim() ? `Welcome, ${teacher.name.trim().split(/\s+/)[0]}.` : "Welcome to your workspace."}</h1>
        <p className="mt-2 max-w-md text-[15px] text-[#e6edff]">Create practical scenarios, then follow how students are doing.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Button tone="gold" onClick={create}><Icon name="plus" size={18} />Create Scenario<Icon name="arrow" size={16} /></Button>
          <a href="/admin.html" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#8da4d6] px-3.5 text-sm font-bold text-white hover:bg-white/10">
            Preview login UI <Icon name="eye" size={16} />
          </a>
        </div>
      </div>
    </section>
    <section aria-label="Scenario overview"><div className="mb-2 flex flex-wrap items-center justify-between gap-2"><h2 className="font-display text-[27px] font-bold">Overview</h2><Tag>Class {teacher.className || "—"}</Tag></div><div className="grid grid-cols-2 gap-2.5 xl:grid-cols-3">{stats.map(s => <Metric key={s.label} {...s} />)}</div></section>
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)]">
      <Card className="p-4 sm:p-5"><h2 className="font-display text-[26px] font-bold">Recent student activity</h2><div className="mt-1 divide-y divide-line">{activities.slice(0, 4).map(a => <div key={a.id} className="flex items-center gap-2.5 py-2.5 text-sm"><span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ice text-royal"><Icon name={a.icon} size={16} /></span><span className="min-w-0 flex-1 break-words">{a.label}</span><time dateTime={a.date} className="shrink-0 text-inkmuted">{shortDate(a.date)}</time></div>)}{!activities.length && <p className="py-3 text-sm text-inkmuted">Student activity will appear here when attempts are available.</p>}</div></Card>
      <Card className="p-4 sm:p-5"><div className="flex items-center justify-between gap-1"><h2 className="font-display text-[26px] font-bold">Recent scenarios</h2><Button onClick={() => navigate("scenarios")}>View all <Icon name="arrow" size={15} /></Button></div><div className="mt-1 divide-y divide-line">{recent.map(m => <button key={m.id} className="flex min-h-12 w-full items-center justify-between gap-2 rounded-md py-2 text-left text-sm font-bold hover:text-royal" onClick={() => open(m)}><span className="break-words">{m.title || "—"}</span><Status mission={m} /></button>)}{!recent.length && <p className="py-3 text-sm text-inkmuted">No scenarios yet.</p>}</div>
        <div className="mt-3 grid gap-2 border-t border-line pt-3">{actions.map(a => <button key={a.title} onClick={a.act} className="flex min-h-11 items-center gap-2 rounded-lg px-2 text-left text-sm font-semibold hover:bg-paper"><Icon name={a.icon} size={17} /><span className="min-w-0 flex-1">{a.title}</span><Icon name="chevron" size={15} /></button>)}</div>
      </Card>
    </div>
  </div>;
}
