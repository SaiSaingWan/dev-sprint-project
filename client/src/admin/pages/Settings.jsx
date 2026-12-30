import "../styles/settings.css";
import { useState } from "react";
import { Button, Card, Field, Heading, field } from "../components/ui";
import { Avatar } from "../components/Avatar";

export function SettingsPanel({
  teacher,
  save
}) {
  const [draft, setDraft] = useState(teacher);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const fields = [["name", "Display name"], ["email", "Profile email"], ["role", "Teaching role"], ["className", "Class name"]];
  return <><Heading label="Workspace preferences" title="Settings" description="Update your instructor profile for the current prototype session." />
    <Card className="max-w-3xl p-4 sm:p-6"><div className="mb-4 flex items-center gap-2.5"><Avatar name={teacher.name} /><div><h2 className="font-display text-2xl font-bold">Teacher profile</h2><p className="text-sm text-inkmuted">Changes reset when the app is reloaded.</p></div></div>
      <form className="space-y-4" onSubmit={async e => {
        e.preventDefault();
        if (fields.some(([key]) => !draft[key].trim())) {
          setError("Complete all profile fields.");
          return;
        }
        setError("");
        setSaving(true);
        try {
          await save({
            ...draft,
            name: draft.name.trim(),
            email: draft.email.trim(),
            role: draft.role.trim(),
            className: draft.className.trim()
          });
        } catch (saveError) {
          setError(`Settings could not be saved: ${saveError instanceof Error ? saveError.message : String(saveError)}`);
        } finally {
          setSaving(false);
        }
      }}>
        <div className="settings-profile-fields">{fields.map(([key, name]) => <Field key={key} label={name}><input required type={key === "email" ? "email" : "text"} className={field} value={draft[key]} placeholder="—" onChange={e => setDraft({
              ...draft,
              [key]: e.target.value
            })} /></Field>)}</div>
        <div className="grid gap-1 border-t border-line pt-3"><label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-5 accent-royal" checked={draft.alerts} onChange={e => setDraft({
              ...draft,
              alerts: e.target.checked
            })} />Show mission action notifications</label><label className="flex min-h-11 items-center gap-2 text-sm font-semibold"><input type="checkbox" className="size-5 accent-royal" checked={draft.compact} onChange={e => setDraft({
              ...draft,
              compact: e.target.checked
            })} />Use a compact desktop sidebar</label></div>
        {error && <p role="alert" className="text-sm text-[#8f3042]">{error}</p>}<Button tone="gold" type="submit" disabled={saving}>{saving ? "Saving…" : "Save settings"}</Button>
      </form>
    </Card></>;
}
