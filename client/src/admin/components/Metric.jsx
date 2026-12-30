import { Card, Icon } from "./ui";

export function Metric({
  label,
  value,
  caption,
  icon,
  tint = "bg-ice text-royal"
}) {
  return <Card className="p-3 sm:px-4 sm:py-3.5"><div className="flex items-start justify-between gap-1"><p className="pt-0.5 text-sm font-semibold text-inkmuted">{label}</p><span className={`grid size-8 shrink-0 place-items-center rounded-lg ${tint}`}><Icon name={icon} size={17} /></span></div><p className="font-display text-4xl leading-none font-bold">{value}</p>{caption && <p className="mt-1.5 text-sm text-inkmuted">{caption}</p>}</Card>;
}
