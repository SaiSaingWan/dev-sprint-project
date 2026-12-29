import "../styles/scenario-library.css";
import { useState } from "react";
import { difficulties, shortDate } from "../services/missionModel";
import { Button, Card, Empty, Heading, Icon, Tag, field } from "../components/ui";
import { Status } from "../components/Status";

export function MissionLibrary({
  missions,
  attempts,
  create,
  open,
  edit,
  preview,
  duplicate,
  archive,
  publish
}) {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [difficulty, setDifficulty] = useState("All");
  const [createdWindow, setCreatedWindow] = useState("Any time");
  const [sort, setSort] = useState("Newest first");
  const [now, setNow] = useState(() => Date.now());
  const subset = missions.filter(m => status === "All" || m.status === status);
  const cutoff = now - 30 * 24 * 60 * 60 * 1000;
  const rows = subset.filter(m => {
    const createdAt = new Date(m.createdAt).getTime();
    const matchesDate = createdWindow === "Any time" || (createdWindow === "Last 30 days" ? createdAt >= cutoff : createdAt < cutoff);
    return matchesDate && (difficulty === "All" || m.difficulty === difficulty) && `${m.title} ${m.description}`.toLowerCase().includes(search.trim().toLowerCase());
  }).sort((a, b) => sort === "Newest first" ? b.createdAt.localeCompare(a.createdAt) : a.createdAt.localeCompare(b.createdAt));
  return <><Heading label="Teacher workspace" title="Scenario Library" description="Search, review, and manage scenarios." action={<Button tone="gold" onClick={create}><Icon name="plus" size={18} />Create Scenario</Button>} />
    <Card className="mb-4 space-y-3 p-3 sm:p-4"><div className="flex flex-wrap gap-2" role="group" aria-label="Scenario status filter">{["All", "Draft", "Published", "Archived"].map(s => <Button key={s} aria-pressed={status === s} tone={status === s ? "navy" : "plain"} onClick={() => setStatus(s)}>{s === "All" ? "All scenarios" : s} · {missions.length ? missions.filter(m => s === "All" || m.status === s).length : "—"}</Button>)}</div><div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_1fr]">
      <label className="relative"><span className="pointer-events-none absolute top-3.5 left-3 text-inkmuted"><Icon name="search" size={17} /></span><input aria-label="Search scenarios" placeholder="Search scenarios…" className={`${field} pl-9`} value={search} onChange={e => setSearch(e.target.value)} /></label>
      <select aria-label="Difficulty filter" className={field} value={difficulty} onChange={e => setDifficulty(e.target.value)}><option value="All">All difficulties</option>{difficulties.map(d => <option key={d}>{d}</option>)}</select>
      <select aria-label="Created date filter" className={field} value={createdWindow} onChange={e => { setNow(Date.now()); setCreatedWindow(e.target.value); }}><option>Any time</option><option>Last 30 days</option><option>Older than 30 days</option></select>
      <select aria-label="Creation date sorting" className={field} value={sort} onChange={e => setSort(e.target.value)}><option>Newest first</option><option>Oldest first</option></select>
    </div></Card>
    <p className="mb-3 text-sm font-semibold text-inkmuted" role="status">{missions.length ? `${rows.length} of ${missions.length} scenarios` : "— scenarios"}</p>
    {!rows.length ? <Card><Empty title={!missions.length ? "No scenarios created" : !subset.length ? `No ${status.toLowerCase()} scenarios` : "No search results"}>{!missions.length ? "Create a scenario to start the library." : !subset.length ? "Choose a different status or create a scenario." : "Try another search, date, or difficulty filter."}</Empty></Card> : <div className="scenario-library-grid">{rows.map(m => <Card key={m.id} className="flex flex-col overflow-hidden border-t-4 border-t-royal">
      <div className="min-w-0 flex-1 p-4 sm:p-5"><div className="flex flex-wrap gap-2"><Status mission={m} /><Tag variant={m.difficulty === "Hard" ? "red" : m.difficulty === "Easy" ? "green" : "blue"}>{m.difficulty || "—"}</Tag></div>
        <button className="mt-1 min-h-11 max-w-full break-words text-left font-display text-3xl font-bold hover:underline" onClick={() => open(m)}>{m.title.trim() || "—"}</button><p className="mt-1 break-words text-sm text-inkmuted">{m.description || "No scenario description yet."}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm font-semibold text-inkmuted"><span className="flex items-center gap-1"><Icon name="file" size={15} />{m.questions.length} questions</span><span className="flex items-center gap-1"><Icon name="users" size={16} />{attempts.length ? new Set(attempts.filter(a => a.missionId === m.id).map(a => a.studentId)).size : "—"} students</span></div>
        <p className="mt-2 text-sm text-inkmuted">Created {shortDate(m.createdAt)} · Updated {shortDate(m.updatedAt)}</p>
      </div>
      <div className="flex flex-wrap gap-1.5 border-t border-line bg-[#f8faff] p-3"><Button onClick={() => open(m)}>Details</Button><Button onClick={() => edit(m)}>Edit</Button><Button onClick={() => preview(m)}><Icon name="eye" size={16} />Preview</Button><Button onClick={() => duplicate(m)}>Duplicate</Button>{m.status === "Archived" ? <Button onClick={() => publish(m)}>Restore as draft</Button> : <><Button onClick={() => publish(m)}>{m.status === "Published" ? "Unpublish" : "Publish"}</Button><Button onClick={() => archive(m)}>Archive</Button></>}</div>
    </Card>)}</div>}
  </>;
}
