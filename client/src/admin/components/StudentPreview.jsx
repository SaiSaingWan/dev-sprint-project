import { useRef, useState } from "react";
import { Button, Card, Eyebrow, Field, Icon, Tag, field } from "./ui";

export function StudentPreview({
  mission,
  shield
}) {
  const [role, setRole] = useState("");
  const [stage, setStage] = useState("intro");
  const [index, setIndex] = useState(0);
  const [choice, setChoice] = useState(null);
  const [textAnswer, setTextAnswer] = useState("");
  const [orderAnswer, setOrderAnswer] = useState([]);
  const [submitted, setSubmitted] = useState(false);
  const [earned, setEarned] = useState(0);
  const content = useRef(null);
  const selectedRole = mission.roles.find(r => r.id === role);
  const questions = role ? mission.questions.filter(q => !q.roleIds?.length || q.roleIds.includes(role)) : mission.questions;
  const q = questions[index];
  const total = questions.reduce((n, question) => n + question.points, 0);
  const order = q?.type === "Reorder steps" ? orderAnswer.length === q.items?.length ? orderAnswer : [...(q.items ?? [])].reverse() : [];
  const isCorrect = q?.type === "Reorder steps" ? order.every((item, position) => item === q.correctOrder?.[position]) : q?.type === "Fill in code" || q?.type === "Short answer" ? textAnswer.trim().toLowerCase() === q.answer?.trim().toLowerCase() : choice === q?.correct;
  function changeScreen() {
    requestAnimationFrame(() => content.current?.focus({
      preventScroll: true
    }));
  }
  function restart() {
    setRole("");
    setStage("intro");
    setIndex(0);
    setChoice(null);
    setTextAnswer("");
    setOrderAnswer([]);
    setSubmitted(false);
    setEarned(0);
    changeScreen();
  }
  function next() {
    if (index + 1 === questions.length) setStage("done");else setIndex(index + 1);
    setChoice(null);
    setTextAnswer("");
    setOrderAnswer([]);
    setSubmitted(false);
    changeScreen();
  }
  return <div className="overflow-hidden rounded-2xl border border-line bg-ice">
    <div className="flex flex-wrap items-center justify-between gap-2 bg-command px-4 py-3 text-white"><div className="flex items-center gap-2">{shield}<span className="font-display text-2xl font-bold tracking-wide">DEVSPRINT</span></div><Tag variant="gold">Student perspective</Tag></div>
    <div className="space-y-3 p-3 sm:p-5" tabIndex={-1} ref={content}>
      {stage === "intro" && <><div className="rounded-xl bg-royal p-4 text-white"><div className="text-mission"><Eyebrow>Scenario briefing</Eyebrow></div><h3 className="mt-1 break-words font-display text-3xl font-bold">{mission.title || "—"}</h3><p className="mt-1.5 text-[#edf2ff]">{mission.description || "Add a description in the briefing editor."}</p><div className="mt-3 flex flex-wrap gap-2"><Tag variant="gold">{mission.difficulty || "—"}</Tag><Tag>{mission.minutes || "—"} min</Tag><Tag>{total} points</Tag></div></div>
        <Card className="space-y-3 p-4"><h4 className="font-display text-2xl font-bold">Start the assessment</h4>{[["Situation", mission.background], ["Instructions", mission.instructions], ["Resources", mission.resources], ["Constraints", mission.constraints]].filter(([, value]) => value).map(([label, value]) => <div key={label}><strong className="text-sm">{label}</strong><p className="text-sm whitespace-pre-wrap text-inkmuted">{value}</p></div>)}
          <Field label="Student role"><select className={field} value={role} onChange={e => setRole(e.target.value)}><option value="">Choose a role</option>{mission.roles.filter(r => r.name.trim()).map(r => <option key={r.id} value={r.id}>{r.name}</option>)}</select></Field>
          {selectedRole?.description && <p className="text-sm text-inkmuted">{selectedRole.description}</p>}
          {(!mission.roles.some(r => r.name.trim()) || !mission.questions.length || selectedRole && !mission.questions.some(q => !q.roleIds?.length || q.roleIds.includes(selectedRole.id))) && <p className="text-sm text-inkmuted">Add a named role and a question for that role to try the student interaction.</p>}
          <Button tone="gold" disabled={!selectedRole || !questions.length} onClick={() => {
            setIndex(0);
            setStage("question");
            changeScreen();
          }}>Start mission <Icon name="arrow" size={16} /></Button>
        </Card></>}
      {stage === "question" && q && <Card className="space-y-3 p-4"><div className="flex flex-wrap items-center justify-between gap-2"><Tag>{selectedRole?.name}</Tag><Button onClick={restart}>Switch role / restart</Button></div>
        <div className="flex justify-between text-sm font-bold"><label htmlFor="preview-progress">Question {index + 1} of {questions.length}</label><span>{q.points} pts</span></div>
        <progress id="preview-progress" max={questions.length} value={index + (submitted ? 1 : 0)} className="block h-2 w-full accent-royal" />
        <fieldset disabled={submitted} className="min-w-0"><legend className="mb-2 font-display text-2xl font-bold">{q.text || "Unwritten question"}</legend>
          {(q.type === "Multiple choice" || q.type === "True / False") && <div className="grid gap-2">{q.options.map((option, n) => <label key={n} className={`flex min-h-11 items-center gap-3 rounded-lg border px-3 py-2 text-sm ${choice === n ? "border-royal bg-ice" : "border-line"}`}><input type="radio" name={`preview-answer-${q.id}`} className="size-4 accent-royal" checked={choice === n} onChange={() => setChoice(n)} /><span>{option || `Option ${n + 1}`}</span></label>)}</div>}
          {q.type === "Reorder steps" && <div className="grid gap-2">{order.map((item, n) => <div key={`${item}-${n}`} className="flex items-center gap-2 rounded-lg border border-line bg-white p-2 text-sm"><span className="min-w-0 flex-1">{item || `Step ${n + 1}`}</span><Button aria-label={`Move step ${n + 1} up`} disabled={submitted || n === 0} onClick={() => {
                const nextOrder = [...order];
                [nextOrder[n - 1], nextOrder[n]] = [nextOrder[n], nextOrder[n - 1]];
                setOrderAnswer(nextOrder);
              }}>Move up</Button><Button aria-label={`Move step ${n + 1} down`} disabled={submitted || n === order.length - 1} onClick={() => {
                const nextOrder = [...order];
                [nextOrder[n + 1], nextOrder[n]] = [nextOrder[n], nextOrder[n + 1]];
                setOrderAnswer(nextOrder);
              }}>Move down</Button></div>)}</div>}
          {(q.type === "Fill in code" || q.type === "Short answer") && <div className="grid gap-2">{q.type === "Fill in code" && <pre className="overflow-x-auto rounded-lg bg-command p-3 text-sm text-white">{q.codeTemplate || "// Add a code template in the editor."}</pre>}<Field label={q.type === "Short answer" ? "Your short answer" : "Your code answer"}><textarea className={field} rows={3} value={textAnswer} onChange={e => setTextAnswer(e.target.value)} /></Field></div>}
        </fieldset>
        {submitted ? <><div className="rounded-lg bg-ice p-3 text-sm" role="status"><strong>{isCorrect ? "Correct." : q.type === "Reorder steps" ? `Not quite. Correct order: ${(q.correctOrder ?? []).join(" → ") || "Not configured"}.` : q.type === "Fill in code" || q.type === "Short answer" ? `Not quite. Expected answer: ${q.answer || "Not configured"}.` : `Not quite. Correct answer: ${q.options[q.correct] || "Not configured"}.`}</strong>{q.explanation && <p className="mt-1 text-inkmuted">{q.explanation}</p>}</div><Button tone="gold" onClick={next}>{index + 1 === questions.length ? "Finish scenario" : "Next question"}<Icon name="arrow" size={16} /></Button></> : <Button tone="gold" disabled={q.type === "Reorder steps" ? order.length < 2 : q.type === "Fill in code" || q.type === "Short answer" ? !textAnswer.trim() : choice === null} onClick={() => {
          setSubmitted(true);
          if (isCorrect) setEarned(n => n + q.points);
        }}>Submit answer</Button>}
      </Card>}
      {stage === "done" && <Card className="p-6 text-center"><div className="mx-auto mb-2 grid size-12 place-items-center rounded-xl bg-mission"><Icon name="check" /></div><h3 className="font-display text-3xl font-bold">Scenario complete</h3><p className="my-2 text-inkmuted">{selectedRole?.name} · {earned} / {total} points</p><p className="mb-4 text-sm text-inkmuted">This preview does not record a student attempt.</p><Button onClick={restart}>Try another role</Button></Card>}
    </div>
  </div>;
}
