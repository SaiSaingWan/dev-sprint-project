import { Tag } from "./ui";

export function Status({
  mission
}) {
  return <Tag variant={mission.status === "Published" ? "green" : mission.status === "Archived" ? "red" : "gold"}><span className="size-1.5 rounded-full bg-current" />{mission.status}</Tag>;
}
