import { missionIssues, shortDate } from "../services/missionModel";
import { Button, Modal, Tag } from "./ui";
import { StudentPreview } from "./StudentPreview";
import { Status } from "./Status";

export function MissionDialogs({
  dialog,
  close,
  edit,
  show,
  shield,
  apply
}) {
  const {
    mission: m,
    action
  } = dialog;
  const issues = action === "publish" && m.status !== "Published" ? missionIssues(m) : [];
  if (action === "preview") return <Modal title="Student scenario preview" close={close} wide><StudentPreview mission={m} shield={shield} /></Modal>;
  if (action === "detail") return <Modal title={m.title.trim() || "Scenario details"} close={close}><div className="space-y-3"><div className="flex flex-wrap gap-2"><Status mission={m} /><Tag>{m.difficulty || "—"}</Tag><Tag>{m.minutes || "—"} min</Tag></div><p className="text-inkmuted">{m.description || "No description yet."}</p>{m.background && <p className="text-sm whitespace-pre-line">{m.background}</p>}<p className="text-sm text-inkmuted">Created {shortDate(m.createdAt)} · Updated {shortDate(m.updatedAt)} · {m.questions.length} questions</p><div className="flex flex-wrap gap-2"><Button tone="gold" onClick={() => edit(m)}>Edit scenario</Button><Button onClick={() => show({
          mission: m,
          action: "preview"
        })}>Preview scenario</Button></div></div></Modal>;
  const archiving = action === "archive";
  const restoring = action === "restore";
  const publishing = action === "publish" && m.status !== "Published";
  return <Modal title={archiving ? "Archive scenario?" : restoring ? "Restore scenario?" : m.status === "Published" ? "Unpublish scenario?" : "Publish scenario?"} close={close}>
    <p className="text-sm text-inkmuted">{archiving ? `Mark ${m.title || "this scenario"} as archived for this prototype session? The Student Site is not changed.` : restoring ? `Restore ${m.title || "this scenario"} as a draft in this prototype session?` : publishing ? `Mark ${m.title || "this scenario"} as published in this prototype session? The Student Site will not receive it.` : `Mark ${m.title || "this scenario"} as a draft in this prototype session? The Student Site is not changed.`}</p>
    {issues.length ? <><ul className="my-3 list-disc pl-5 text-sm text-[#8f3042]">{issues.map(issue => <li key={issue}>{issue}</li>)}</ul><Button tone="gold" onClick={() => edit(m)}>Complete the editor</Button></> : <div className="mt-4 flex justify-end gap-2"><Button onClick={close}>Cancel</Button><Button tone={archiving ? "danger" : "gold"} onClick={apply}>{archiving ? "Confirm archive" : restoring ? "Restore draft" : m.status === "Published" ? "Confirm unpublish" : "Confirm publish"}</Button></div>}
  </Modal>;
}
