import { avatarText } from "../services/missionModel";

export function Avatar({
  name,
  gold = false
}) {
  return <span aria-hidden="true" className={`grid size-9 shrink-0 place-items-center rounded-[10px] text-sm font-bold text-command ${gold ? "bg-mission" : "bg-ice"}`}>{avatarText(name) || "—"}</span>;
}
