import { percent } from "../services/missionModel";
import { Card } from "./ui";

export function Bars({
  title,
  description,
  rows
}) {
  return <Card className="p-4 sm:p-5"><h2 className="font-display text-[25px] font-bold">{title}</h2><p className="mb-3 text-sm text-inkmuted">{description}</p>{rows.length ? <div className="grid gap-3">{rows.map(r => <div key={r.label}><div className="mb-1.5 flex justify-between gap-2 text-sm font-bold"><span>{r.label}</span><span>{percent(r.value)}</span></div><progress max={100} value={r.value ?? 0} aria-label={r.label} className="block h-2 w-full overflow-hidden rounded-full [&::-webkit-progress-bar]:bg-ice [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-royal [&::-moz-progress-bar]:bg-royal" /></div>)}</div> : <p className="text-sm text-inkmuted">No records to compare.</p>}</Card>;
}
