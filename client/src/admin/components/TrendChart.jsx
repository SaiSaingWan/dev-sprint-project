import { attemptMetrics, percent } from "../services/missionModel";
import { Empty } from "./ui";
import { useState } from "react";

export function Trend({
  attempts,
  days = 28
}) {
  const [now] = useState(() => Date.now());
  const datedAttempts = attempts.flatMap(attempt => {
    const timestamp = new Date(attempt.date).getTime();
    return Number.isFinite(timestamp) ? [{
      attempt,
      timestamp
    }] : [];
  });
  if (!datedAttempts.length) return <Empty title="No matching trend data">Completion timestamps are not available for these attempts.</Empty>;
  const rangeEnd = days === 0 ? Math.max(...datedAttempts.map(row => row.timestamp)) : now;
  const rangeStart = days === 0 ? Math.min(...datedAttempts.map(row => row.timestamp)) : rangeEnd - days * 86_400_000;
  const rangeLength = Math.max(1, rangeEnd - rangeStart);
  const groups = Array.from({
    length: 4
  }, (_, index) => {
    const start = rangeStart + rangeLength * index / 4;
    const end = rangeStart + rangeLength * (index + 1) / 4;
    const bucket = datedAttempts.filter(row => row.timestamp >= start && (index === 3 ? row.timestamp <= end : row.timestamp < end));
    const label = new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric"
    }).format(new Date((start + end) / 2));
    return {
      label,
      ...attemptMetrics(bucket.map(row => row.attempt))
    };
  });
  const averages = groups.map(group => group.average);
  const position = i => 12.5 + i * 25;
  return <div className="mt-4">
    <div className="flex h-31 gap-2.5 sm:h-34"><div className="-my-2 flex flex-col justify-between text-xs font-semibold text-inkmuted">{[100, 75, 50, 25, 0].map(n => <span key={n}>{n}%</span>)}</div>
      <svg role="img" aria-label={`Average score: ${groups.map((group, index) => `${group.label}: ${percent(averages[index])}`).join(", ")}`} viewBox="0 0 100 100" preserveAspectRatio="none" className="min-w-0 flex-1 overflow-visible">
        {[0, 25, 50, 75, 100].map(n => <path key={n} d={`M0 ${n}H100`} stroke="#d9e3f5" strokeDasharray="4 4" vectorEffect="non-scaling-stroke" />)}
        {groups.slice(1).map((group, index) => {
          const previous = averages[index];
          const current = averages[index + 1];
          return previous !== null && current !== null ? <path key={group.label} d={`M${position(index)} ${100 - previous}L${position(index + 1)} ${100 - current}`} fill="none" stroke="#304987" strokeWidth="2.5" vectorEffect="non-scaling-stroke" /> : null;
        })}
        {groups.map((group, index) => averages[index] !== null && <path key={group.label} d={`M${position(index)} ${100 - averages[index]}h.01`} stroke="#304987" strokeWidth="7" strokeLinecap="round" vectorEffect="non-scaling-stroke"><title>{group.label}: {percent(averages[index])}</title></path>)}
      </svg></div>
    <div className="mt-2.5 ml-8 grid grid-cols-4 text-center text-xs font-semibold text-inkmuted">{groups.map(g => <span key={g.label}>{g.label}</span>)}</div>
    <div className="mt-3.5 flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold text-inkmuted"><span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-royal" />Average score</span></div>
  </div>;
}
