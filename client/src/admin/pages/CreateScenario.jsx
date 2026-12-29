import "../styles/create-scenario.css";
import { StudentPreview } from "../components/StudentPreview";
import { useEffect, useRef, useState } from "react";
import { difficulties, id, missionIssues, newMission, newQuestion, newRole } from "../services/missionModel";
import { Button, Card, Empty, Eyebrow, Field, Heading, Icon, Modal, Tag, field } from "../components/ui";
import { defaultRoleQuestionCounts, demoScenarioGenerator, reviseQuestionWithDemo } from "../services/scenarioAiService";
const tabs = ["Briefing", "Rules & Roles", "Questions"];
const area = `${field} resize-y`;
const questionTypeOptions = ["Multiple choice", "True / False", "Short answer"];
const roleLabels = {
  PM: "Project Manager (PM)",
  QA: "Quality Assurance (QA)",
  Testing: "Software Tester (Testing)"
};
function GeneratedQuestion({
  question,
  index,
  roleName,
  busy,
  disabled,
  update,
  revise
}) {
  const edited = question.origin === "teacher-edited";
  return <details className="rounded-xl border border-line bg-[#f7faff]">
    <summary className="flex min-h-12 list-none flex-wrap items-center gap-2 px-3 py-2 text-sm font-semibold">
      <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-command text-xs text-white">{index + 1}</span>
      <span className="min-w-0 flex-1">{question.text || "Untitled question"}</span>
      <Tag>{roleName}</Tag>
      <Tag variant={edited ? "green" : "blue"}>{edited ? "Teacher edited" : "Demo generated"}</Tag>
    </summary>
    <div className="grid gap-3 border-t border-line p-3">
      <Field label="Question">
        <textarea className={area} rows={2} value={question.text} onChange={event => update({
          ...question,
          text: event.target.value,
          origin: "teacher-edited"
        })} />
      </Field>
      {(question.type === "Multiple choice" || question.type === "True / False") && <>
        <div className="grid gap-2 sm:grid-cols-2">
          {question.options.map((option, optionIndex) => <Field label={question.type === "True / False" ? `Option ${optionIndex + 1}` : `Option ${String.fromCharCode(65 + optionIndex)}`} key={optionIndex}>
            <input className={field} value={option} onChange={event => update({
              ...question,
              options: question.options.map((value, i) => i === optionIndex ? event.target.value : value),
              origin: "teacher-edited"
            })} />
          </Field>)}
        </div>
        <Field label="Correct answer"><select className={field} value={question.correct} onChange={event => update({
            ...question,
            correct: Number(event.target.value),
            origin: "teacher-edited"
          })}>
          {question.options.map((option, optionIndex) => <option key={optionIndex} value={optionIndex}>{option || `Option ${optionIndex + 1}`}</option>)}
        </select></Field>
      </>}
      {(question.type === "Short answer" || question.type === "Fill in code") && <Field label={question.type === "Short answer" ? "Expected answer" : "Expected code answer"}>
        <textarea className={area} rows={2} value={question.answer ?? ""} onChange={event => update({
          ...question,
          answer: event.target.value,
          origin: "teacher-edited"
        })} />
      </Field>}
      <Field label="Answer explanation">
        <textarea className={area} rows={2} value={question.explanation} onChange={event => update({
          ...question,
          explanation: event.target.value,
          origin: "teacher-edited"
        })} />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button disabled={disabled} onClick={() => revise("improve")}>Improve with demo assistant</Button>
        <Button disabled={disabled} onClick={() => revise("regenerate")}>Regenerate question</Button>
        {busy && <span className="self-center text-sm text-inkmuted" role="status">Updating this question…</span>}
      </div>
    </div>
  </details>;
}
function QuestionEditor({
  q,
  index,
  total,
  update,
  remove,
  reorder
}) {
  return <fieldset className="min-w-0 space-y-3 rounded-xl border border-line bg-[#f7faff] p-3 sm:p-4">
    <legend className="px-1 text-sm font-bold">Question {index + 1}</legend>
    <Field label="Question text"><textarea className={area} rows={2} value={q.text} onChange={e => update({
        ...q,
        text: e.target.value
      })} /></Field>
    <div className="grid gap-2 sm:grid-cols-2"><Field label="Question type"><select className={field} value={q.type} onChange={e => {
          const type = e.target.value;
          update({
            ...q,
            type,
            options: type === "True / False" ? ["True", "False"] : type === "Multiple choice" ? q.options.length ? [...q.options, "", ""].slice(0, 4) : ["", "", "", ""] : [],
            optionMetadata: type === "True / False" ? [{
              points: q.points
            }, {
              points: 0
            }] : type === "Multiple choice" ? q.optionMetadata : undefined,
            items: type === "Reorder steps" ? q.items ?? ["", "", ""] : q.items,
            correctOrder: type === "Reorder steps" ? q.correctOrder ?? q.items ?? ["", "", ""] : q.correctOrder,
            codeTemplate: type === "Fill in code" ? q.codeTemplate ?? "" : type === "Short answer" ? "" : q.codeTemplate,
            answer: type === "Fill in code" || type === "Short answer" ? q.answer ?? "" : q.answer,
            correct: 0
          });
        }}><option>Multiple choice</option><option>True / False</option><option>Short answer</option><option>Reorder steps</option><option>Fill in code</option></select></Field>
      <Field label="Points"><input type="number" min={1} className={field} value={q.points || ""} onChange={e => {
          const points = Number(e.target.value);
          update({
            ...q,
            points,
            optionMetadata: q.optionMetadata?.map((option, optionIndex) => ({
              ...option,
              points: optionIndex === q.correct ? points : option.points
            }))
          });
        }} /></Field></div>
    {q.type === "Multiple choice" && <div className="grid gap-2 sm:grid-cols-2">{q.options.map((option, n) => <Field label={`Option ${String.fromCharCode(65 + n)}`} key={n}><input className={field} value={option} onChange={e => update({
          ...q,
          options: q.options.map((value, i) => i === n ? e.target.value : value)
        })} /></Field>)}</div>}
    {(q.type === "Multiple choice" || q.type === "True / False") && <Field label="Correct answer"><select className={field} value={q.correct} onChange={e => {
        const correct = Number(e.target.value);
        update({
          ...q,
          correct,
          optionMetadata: q.optionMetadata?.map((option, optionIndex) => ({
            ...option,
            points: optionIndex === correct ? q.points : optionIndex === q.correct ? 0 : option.points
          }))
        });
      }}>{q.options.map((o, n) => <option key={n} value={n}>{q.type === "True / False" ? o : `Option ${String.fromCharCode(65 + n)}`}</option>)}</select></Field>}
    {q.type === "Reorder steps" && <div className="grid gap-2 sm:grid-cols-2"><Field label="Steps (one per line)"><textarea className={area} rows={4} value={(q.items ?? []).join("\n")} onChange={e => update({
          ...q,
          items: e.target.value.split("\n")
        })} /></Field><Field label="Correct order (one per line)"><textarea className={area} rows={4} value={(q.correctOrder ?? []).join("\n")} onChange={e => update({
          ...q,
          correctOrder: e.target.value.split("\n")
        })} /></Field></div>}
    {(q.type === "Fill in code" || q.type === "Short answer") && <div className="grid gap-2">{q.type === "Fill in code" && <Field label="Code template"><textarea className={area} rows={4} value={q.codeTemplate ?? ""} onChange={e => update({
          ...q,
          codeTemplate: e.target.value
        })} /></Field>}<Field label={q.type === "Short answer" ? "Expected short answer" : "Expected answer"}><textarea className={area} rows={3} value={q.answer ?? ""} onChange={e => update({
          ...q,
          answer: e.target.value
        })} /></Field></div>}
    <Field label="Answer explanation"><textarea className={area} rows={2} value={q.explanation} onChange={e => update({
        ...q,
        explanation: e.target.value
      })} /></Field>
    <div className="flex flex-wrap gap-2"><Button aria-label={`Move question ${index + 1} up`} disabled={index === 0} onClick={() => reorder(-1)}>Move up</Button><Button aria-label={`Move question ${index + 1} down`} disabled={index === total - 1} onClick={() => reorder(1)}>Move down</Button><Button onClick={remove} className="!text-[#8f3042]">Delete question</Button></div>
  </fieldset>;
}
export default function ScenarioWorkspace({
  initial,
  shield,
  save,
  back
}) {
  const [mode, setMode] = useState(initial ? "edit" : "chat");
  const [draft, setDraft] = useState(() => initial ?? newMission());
  const [config, setConfig] = useState(() => ({
    questionTypes: initial ? questionTypeOptions.filter(type => initial.questions.some(question => question.type === type)) : ["Multiple choice"],
    questionCounts: {
      ...defaultRoleQuestionCounts
    },
    difficulty: initial?.difficulty || "Mixed",
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    minutes: initial?.minutes ?? 0,
    objectives: initial?.objectives ?? "",
    constraints: initial?.constraints ?? "",
    resources: initial?.resources ?? ""
  }));
  const [tab, setTab] = useState(0);
  const [messages, setMessages] = useState([]);
  const [conversationPrompt, setConversationPrompt] = useState("");
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState();
  const [pendingKind, setPendingKind] = useState(null);
  const [generationProgress, setGenerationProgress] = useState(0);
  const [revisionPendingId, setRevisionPendingId] = useState(null);
  const [error, setError] = useState("");
  const [fileError, setFileError] = useState("");
  const [preview, setPreview] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [regenerateConfirmation, setRegenerateConfirmation] = useState(false);
  const [clear, setClear] = useState(false);
  const [hasGenerated, setHasGenerated] = useState(false);
  const [validation, setValidation] = useState([]);
  const picker = useRef(null);
  const promptArea = useRef(null);
  const log = useRef(null);
  const timer = useRef(null);
  const title = useRef(null);
  const totalQuestions = Object.values(config.questionCounts).reduce((sum, count) => sum + count, 0);
  const pending = pendingKind !== null;
  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  useEffect(() => {
    if (messages.length && log.current) log.current.scrollTop = log.current.scrollHeight;
  }, [messages.length, pendingKind]);
  function modeTo(next) {
    setMode(next);
    requestAnimationFrame(() => title.current?.focus({
      preventScroll: true
    }));
  }
  function update(changes) {
    setDraft(mission => ({
      ...mission,
      ...changes
    }));
  }
  function updateConfig(key, value) {
    setConfig(current => ({
      ...current,
      [key]: value
    }));
  }
  function message(next) {
    setMessages(current => [...current, {
      ...next,
      id: id()
    }]);
  }
  function sendPrompt(request) {
    if (pending) return;
    const text = request.text.trim();
    if (!text && !request.file) {
      setError("Describe the scenario or attach a PDF.");
      promptArea.current?.focus();
      return;
    }
    setError("");
    setFileError("");
    setPrompt("");
    setFile(undefined);
    message({
      author: "teacher",
      text: text || "PDF attached for reference.",
      file: request.file
    });
    if (text) setConversationPrompt(current => [current, text].filter(Boolean).join("\n\n"));
    setPendingKind("reply");
    timer.current = window.setTimeout(() => {
      timer.current = null;
      setPendingKind(null);
      if (!text) {
        message({
          author: "assistant",
          text: "I can’t read or process the attached PDF in this prototype. Paste a short text summary, then use the assessment settings to generate a demo draft."
        });
      } else if (text.length < 55) {
        message({
          author: "assistant",
          text: "What learning objective or project constraint should this scenario assess? Add that detail in another message or configure it on the right. This is a local demo assistant; no AI service was called."
        });
      } else {
        message({
          author: "assistant",
          text: "Your brief is in the conversation. Adjust the assessment settings, then choose Generate Scenario. This is a local demo assistant; it has not been sent to an AI model."
        });
      }
    }, 450);
  }
  async function generateAssessment() {
    if (pending) return;
    if (!conversationPrompt.trim()) {
      setError("Describe the scenario in the chat before generating. PDF contents are not processed.");
      promptArea.current?.focus();
      return;
    }
    if (!config.questionTypes.length) {
      setError("Choose at least one question type.");
      return;
    }
    setError("");
    setPendingKind("generate");
    setGenerationProgress(5);
    const progressTimer = window.setInterval(() => {
      setGenerationProgress(value => Math.min(90, value + 12));
    }, 120);
    try {
      const generated = await demoScenarioGenerator.generate({
        prompt: conversationPrompt,
        config
      });
      generated.id = draft.id;
      generated.createdAt = draft.createdAt;
      setDraft(generated);
      setHasGenerated(true);
      setValidation([]);
      setGenerationProgress(100);
      message({
        author: "assistant",
        text: `Demo draft: “${generated.title}”. ${generated.description} It contains ${generated.questions.length} questions across PM, QA, and Testing. This is sample output, not a live AI response; review and edit the full assessment below.`
      });
    } catch (generationError) {
      setError(generationError instanceof Error ? generationError.message : String(generationError));
    } finally {
      window.clearInterval(progressTimer);
      setPendingKind(null);
    }
  }
  function requestGeneration() {
    if (hasGenerated) {
      setRegenerateConfirmation(true);
      return;
    }
    void generateAssessment();
  }
  async function reviseQuestion(questionId, revision) {
    const question = draft.questions.find(item => item.id === questionId);
    if (!question || revisionPendingId) return;
    setError("");
    setRevisionPendingId(questionId);
    try {
      const revised = await reviseQuestionWithDemo(question, revision, conversationPrompt);
      setDraft(current => ({
        ...current,
        questions: current.questions.map(item => item.id === questionId ? {
          ...revised,
          origin: "demo-generated"
        } : item)
      }));
      message({
        author: "assistant",
        text: `Updated question ${draft.questions.findIndex(item => item.id === questionId) + 1} only. Other questions were left unchanged. This was a local demo response.`
      });
    } catch (revisionError) {
      setError(revisionError instanceof Error ? revisionError.message : String(revisionError));
    } finally {
      setRevisionPendingId(null);
    }
  }
  function changeTotalQuestions(value) {
    const total = Math.max(3, Math.min(90, Math.round(value || 3)));
    const even = Math.floor(total / 3);
    const remainder = total % 3;
    updateConfig("questionCounts", {
      PM: even + (remainder > 0 ? 1 : 0),
      QA: even + (remainder > 1 ? 1 : 0),
      Testing: even
    });
  }
  function changeRoleCount(role, value) {
    updateConfig("questionCounts", {
      ...config.questionCounts,
      [role]: Math.max(1, Math.min(30, Math.round(value || 1)))
    });
  }
  function addFile(selected) {
    if (!selected) return;
    if (!/\.pdf$/i.test(selected.name) || selected.type && selected.type !== "application/pdf") {
      setFileError("Choose a PDF file.");
      return;
    }
    if (selected.size > 10 * 1024 * 1024) {
      setFileError("Choose a PDF smaller than 10 MB.");
      return;
    }
    setFile({
      name: selected.name,
      size: selected.size
    });
    setFileError("");
  }
  function markGeneratedQuestion(question) {
    update({
      questions: draft.questions.map(current => current.id === question.id ? {
        ...question,
        origin: "teacher-edited"
      } : current)
    });
  }
  function updateScenarioTitle(value) {
    update({
      title: value
    });
    updateConfig("title", value);
  }
  function updateScenarioDescription(value) {
    update({
      description: value
    });
    updateConfig("description", value);
  }
  function updateScenarioSetting(key, value) {
    update({
      [key]: value
    });
    updateConfig(key, value);
  }
  function updateTimeLimit(value) {
    update({
      minutes: value
    });
    updateConfig("minutes", value);
  }
  const textField = (key, label, rows) => <Field label={label}>{rows ? <textarea rows={rows} className={area} value={draft[key]} onChange={event => update({
      [key]: event.target.value
    })} /> : <input className={field} value={draft[key]} onChange={event => update({
      [key]: event.target.value
    })} />}</Field>;
  function startPublish() {
    const issues = missionIssues(draft);
    setValidation(issues);
    if (!issues.length) setPublishing(true);
  }
  const roleNameForQuestion = question => draft.roles.find(role => question.roleIds?.includes(role.id))?.name ?? "All roles";
  return <>
    <div tabIndex={-1} ref={title} className="focus:outline-none"><Heading label="Scenario authoring" title={mode === "chat" ? "Create Scenario" : initial ? "Edit Scenario" : "Review Scenario"} description={mode === "chat" ? "Describe the challenge. Configure the assessment, then review every question." : "Edit the scenario details and questions before saving."} action={<div className="flex flex-wrap gap-2">
        <Button onClick={back}><Icon name="back" size={16} />Scenario Library</Button>
        {mode === "edit" && <Button onClick={() => modeTo("chat")}><Icon name="spark" size={16} />Open demo assistant</Button>}
      </div>} /></div>

    {mode === "chat" && <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_320px]">
      <Card className="min-w-0 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-4 py-3 sm:px-5">
          <div className="flex items-center gap-2.5"><span className="grid size-10 place-items-center rounded-xl bg-ice text-royal"><Icon name="spark" /></span><div><h2 className="font-display text-2xl/none font-bold">Scenario assistant</h2><p className="mt-1 text-sm text-inkmuted">Demo responses · No live AI connection</p></div></div>
          <Button disabled={!messages.length && !prompt && !file} onClick={() => setClear(true)}>Clear conversation</Button>
        </div>
        <div role="log" aria-label="Scenario conversation" aria-busy={pendingKind === "reply"} ref={log} className="scenario-chat-log space-y-4 p-3 sm:p-5">
          <div className="flex items-start gap-2"><span className="grid size-10 shrink-0 place-items-center rounded-xl bg-command">{shield}</span><div className="min-w-0 rounded-xl rounded-tl-sm bg-paper p-3 text-sm"><strong>Scenario assistant</strong><p className="mt-1">Describe the challenge your students should face. You can add follow-up details in the chat; the assessment settings stay under your control.</p>
            {!messages.length && <div className="mt-3 flex flex-wrap gap-2">{["A software project with unexpected bugs and a tight deadline", "A release with limited testing resources and a critical regression"].map(suggestion => <Button key={suggestion} className="!justify-start text-left" onClick={() => {
                  setPrompt(suggestion);
                  promptArea.current?.focus();
                }}>{suggestion}</Button>)}</div>}
          </div></div>
          {messages.map(item => <div key={item.id} className={`flex ${item.author === "teacher" ? "justify-end" : ""}`}><div className={`w-fit max-w-[94%] min-w-0 rounded-xl p-3 text-sm ${item.author === "teacher" ? "rounded-tr-sm bg-command text-white" : "rounded-tl-sm bg-paper"}`}><strong>{item.author === "teacher" ? "You" : "Scenario assistant"}</strong><p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere]">{item.text}</p>{item.file && <p className="mt-2 flex items-center gap-2 break-all"><Icon name="file" size={15} />{item.file.name}<span className="text-[#e6edff]">· Not uploaded or processed</span></p>}</div></div>)}
          {pendingKind === "reply" && <p role="status" className="flex items-center gap-2 text-sm font-bold text-royal"><span className="size-4 rounded-full border-2 border-ice border-t-royal motion-safe:animate-spin" />Preparing a demo response…</p>}
          {pendingKind === "generate" && <div role="status" className="space-y-1.5 text-sm font-semibold"><span>Creating a demo scenario and {totalQuestions} questions…</span><progress aria-label="Scenario generation progress" max={100} value={generationProgress} className="block h-2 w-full overflow-hidden rounded-full" /></div>}
        </div>
        <form onSubmit={event => {
          event.preventDefault();
          sendPrompt({
            text: prompt,
            file
          });
        }} className="space-y-2.5 border-t border-line bg-[#f6f9ff] p-3 sm:p-5">
          {(error || fileError) && <p role="alert" className="rounded-lg bg-[#fbe7ea] p-3 text-sm font-semibold text-[#8f3042]">{fileError || error}</p>}
          {file && <div className="flex items-center gap-2 rounded-lg border border-line bg-white px-3"><Icon name="file" size={17} /><p className="min-w-0 flex-1 break-all text-sm"><strong>{file.name}</strong><span className="ml-2 text-inkmuted">PDF · {Math.max(1, Math.ceil(file.size / 1024))} KB</span></p><Button className="size-11 shrink-0 !border-transparent !p-0" aria-label="Remove attachment" onClick={() => setFile(undefined)}><Icon name="close" size={17} /></Button></div>}
          <Field label="Your scenario brief"><textarea ref={promptArea} rows={3} className={area} value={prompt} onChange={event => setPrompt(event.target.value)} placeholder="Describe a project challenge, its pressure points, and what students should practice…" /></Field>
          <input hidden type="file" accept=".pdf,application/pdf" ref={picker} onChange={event => {
            addFile(event.target.files?.[0]);
            event.target.value = "";
          }} />
          <div className="flex flex-wrap justify-between gap-2"><Button onClick={() => picker.current?.click()} disabled={pending}><Icon name="upload" size={17} />Attach PDF</Button><Button type="submit" tone="gold" disabled={pending}>Send message <Icon name="arrow" size={17} /></Button></div>
          <p className="text-sm text-inkmuted">PDFs are local attachment previews only (up to 10 MB); contents are not read or uploaded.</p>
        </form>
      </Card>

      <aside className="grid gap-3 xl:sticky xl:top-20">
        <Card className="space-y-4 p-4">
          <div><Eyebrow>Assessment setup</Eyebrow><h2 className="mt-1 font-display text-2xl font-bold">Questions & roles</h2></div>
          <fieldset className="grid gap-2"><legend className="mb-1 text-sm font-bold">Question types</legend>{questionTypeOptions.map(type => <label key={type} className="flex min-h-10 items-center gap-2 rounded-lg border border-line px-2.5 text-sm"><input type="checkbox" checked={config.questionTypes.includes(type)} onChange={event => updateConfig("questionTypes", event.target.checked ? [...config.questionTypes, type] : config.questionTypes.filter(value => value !== type))} />{type}</label>)}</fieldset>
          <Field label="Total questions"><input type="number" min={3} max={90} className={field} value={totalQuestions} onChange={event => changeTotalQuestions(Number(event.target.value))} /></Field>
          <div className="grid gap-2">
            <p className="text-sm font-bold">Questions by student role <span className="font-normal text-inkmuted">· {totalQuestions} total</span></p>
            {Object.keys(roleLabels).map(role => <Field key={role} label={roleLabels[role]}><input type="number" min={1} max={30} className={field} value={config.questionCounts[role]} onChange={event => changeRoleCount(role, Number(event.target.value))} /></Field>)}
          </div>
          <Field label="Difficulty"><select className={field} value={config.difficulty} onChange={event => {
              const difficulty = event.target.value;
              updateConfig("difficulty", difficulty);
              if (hasGenerated) update({
                difficulty
              });
            }}>{difficulties.map(difficulty => <option key={difficulty}>{difficulty}</option>)}</select></Field>
          <Button tone="gold" className="w-full" disabled={pending || !conversationPrompt.trim() || !config.questionTypes.length} onClick={requestGeneration}><Icon name="spark" size={17} />{hasGenerated ? "Regenerate Scenario" : "Generate Scenario"}</Button>
          <p className="text-xs text-inkmuted">{hasGenerated ? "Assessment setting changes apply when you regenerate the scenario." : "The demo creates 10 questions for each role by default. Adjust the counts as needed."} Select at least one question type.</p>
        </Card>
        <details className="rounded-2xl border border-line bg-white p-4">
          <summary className="font-bold">Optional scenario details</summary>
          <div className="mt-3 grid gap-3">
            <Field label="Scenario title"><input className={field} value={config.title} onChange={event => updateScenarioTitle(event.target.value)} placeholder="Generated from your brief if blank" /></Field>
            <Field label="Short description"><textarea className={area} rows={2} value={config.description} onChange={event => updateScenarioDescription(event.target.value)} /></Field>
            <Field label="Time pressure (minutes)"><input type="number" min={1} max={480} className={field} value={config.minutes || ""} onChange={event => updateTimeLimit(event.target.value ? Math.max(1, Number(event.target.value)) : 0)} /></Field>
            <Field label="Learning objectives"><textarea className={area} rows={2} value={config.objectives} onChange={event => updateScenarioSetting("objectives", event.target.value)} /></Field>
            <Field label="Project constraints"><textarea className={area} rows={2} value={config.constraints} onChange={event => updateScenarioSetting("constraints", event.target.value)} /></Field>
            <Field label="Available resources"><textarea className={area} rows={2} value={config.resources} onChange={event => updateScenarioSetting("resources", event.target.value)} /></Field>
          </div>
        </details>
      </aside>

      {hasGenerated && <section className="space-y-3 xl:col-span-2" aria-label="Generated scenario review">
        <Card className="space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><div className="flex flex-wrap items-center gap-2"><Eyebrow>Review draft</Eyebrow><Tag variant="gold">Demo generated · not live AI</Tag></div><p className="mt-1 text-sm text-inkmuted">Edit the overview or expand a question. Regenerating one question will leave the rest unchanged.</p></div>
            <Button onClick={() => modeTo("edit")}>Open full editor</Button>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <Field label="Scenario title"><input className={field} value={draft.title} onChange={event => updateScenarioTitle(event.target.value)} /></Field>
            <Field label="Difficulty"><select className={field} value={draft.difficulty} onChange={event => {
                const difficulty = event.target.value;
                update({
                  difficulty
                });
                updateConfig("difficulty", difficulty);
              }}>{difficulties.map(difficulty => <option key={difficulty}>{difficulty}</option>)}</select></Field>
            <Field label="Scenario description"><textarea className={area} rows={2} value={draft.description} onChange={event => updateScenarioDescription(event.target.value)} /></Field>
            <div className="grid gap-2 rounded-xl border border-line bg-[#f7faff] p-3 text-sm"><strong>Assessment summary</strong><span>{draft.questions.length} questions · {draft.roles.map(role => role.name).filter(Boolean).join(" · ") || "— roles"}</span><span>{draft.minutes ? `${draft.minutes} min` : "Time limit not set"} · {draft.difficulty || "—"}</span></div>
          </div>
          <div className="grid gap-2">
            <h3 className="font-display text-2xl font-bold">Assessment questions <span className="text-base font-normal text-inkmuted">({draft.questions.length})</span></h3>
            {draft.questions.map((question, index) => <GeneratedQuestion key={question.id} question={question} index={index} roleName={roleNameForQuestion(question)} busy={revisionPendingId === question.id} disabled={revisionPendingId !== null} update={markGeneratedQuestion} revise={revision => void reviseQuestion(question.id, revision)} />)}
          </div>
          {validation.length > 0 && <ul role="alert" className="list-disc space-y-1 rounded-xl bg-[#fbe7ea] py-3 pr-3 pl-7 text-sm font-semibold text-[#8f3042]">{validation.map(issue => <li key={issue}>{issue}</li>)}</ul>}
          <div className="flex flex-wrap gap-2 border-t border-line pt-4">
            <Button onClick={() => setPreview(true)}><Icon name="eye" size={17} />Preview student experience</Button>
            <Button disabled={pending} onClick={requestGeneration}>Regenerate whole scenario</Button>
            <Button onClick={() => save(draft, "Draft")}>Save Draft</Button>
            <Button tone="gold" onClick={startPublish}>Publish Scenario</Button>
          </div>
        </Card>
      </section>}
    </div>}

    {mode === "edit" && <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1fr)_270px]"><Card className="space-y-4 p-4 sm:p-6">
      <div role="group" aria-label="Editor sections" className="flex flex-wrap gap-2">{tabs.map((section, index) => <Button key={section} aria-pressed={tab === index} tone={tab === index ? "navy" : "plain"} onClick={() => setTab(index)}>{section}</Button>)}</div>
      <h2 className="font-display text-2xl font-bold">{tabs[tab]}</h2>
      {tab === 0 && <div className="grid gap-3">{textField("title", "Scenario title")}{textField("description", "Short description", 2)}{textField("category", "Category")}{textField("background", "Background / situation", 3)}{textField("objectives", "Learning objectives", 2)}{textField("instructions", "Student instructions", 3)}</div>}
      {tab === 1 && <div className="grid gap-3"><div className="grid gap-3 sm:grid-cols-2"><Field label="Difficulty"><select className={field} value={draft.difficulty} onChange={event => update({
                difficulty: event.target.value
              })}><option value="">Select difficulty</option>{difficulties.map(difficulty => <option key={difficulty}>{difficulty}</option>)}</select></Field><Field label="Time limit (minutes)"><input type="number" min={1} className={field} value={draft.minutes || ""} onChange={event => update({
                minutes: Number(event.target.value)
              })} /></Field></div>
        <h3 className="text-sm font-bold">Student roles</h3>{draft.roles.map((role, index) => <div key={role.id} className="grid gap-2 rounded-xl border border-line bg-paper p-3"><Field label={`Role ${index + 1} name`}><input className={field} value={role.name} onChange={event => update({
                roles: draft.roles.map(row => row.id === role.id ? {
                  ...row,
                  name: event.target.value
                } : row)
              })} /></Field><Field label="Role description"><input className={field} value={role.description} onChange={event => update({
                roles: draft.roles.map(row => row.id === role.id ? {
                  ...row,
                  description: event.target.value
                } : row)
              })} /></Field><Button className="justify-self-start" onClick={() => update({
              roles: draft.roles.filter(row => row.id !== role.id)
            })}>Remove role</Button></div>)}
        <Button className="justify-self-start" onClick={() => update({
            roles: [...draft.roles, newRole()]
          })}><Icon name="plus" size={16} />Add role</Button>
        {textField("scoring", "Scoring rules", 2)}{textField("constraints", "Project constraints", 2)}{textField("resources", "Available resources", 2)}</div>}
      {tab === 2 && <div className="grid gap-4">{!draft.questions.length && <Empty title="No questions yet">Generate questions or add the first assessment question.</Empty>}{draft.questions.map((question, index) => <QuestionEditor key={question.id} q={question} index={index} total={draft.questions.length} update={next => update({
            questions: draft.questions.map(row => row.id === question.id ? {
              ...next,
              origin: "teacher-edited"
            } : row)
          })} remove={() => update({
            questions: draft.questions.filter(row => row.id !== question.id)
          })} reorder={offset => {
            const next = [...draft.questions];
            [next[index], next[index + offset]] = [next[index + offset], next[index]];
            update({
              questions: next
            });
          }} />)}<Button className="justify-self-start" onClick={() => update({
            questions: [...draft.questions, newQuestion()]
          })}><Icon name="plus" size={16} />Add question</Button></div>}
      {tab < 2 && <Button onClick={() => setTab(tab + 1)}>Next: {tabs[tab + 1]} <Icon name="arrow" size={16} /></Button>}
      {validation.length > 0 && <ul role="alert" className="list-disc space-y-1 rounded-xl bg-[#fbe7ea] py-3 pr-3 pl-7 text-sm font-semibold text-[#8f3042]">{validation.map(issue => <li key={issue}>{issue}</li>)}</ul>}
      <div className="flex flex-wrap gap-2 border-t border-line pt-4"><Button onClick={() => save(draft, "Draft")}>Save Draft</Button><Button onClick={() => setPreview(true)}><Icon name="eye" size={17} />Preview</Button><Button tone="gold" onClick={startPublish}>Publish Scenario</Button></div>
    </Card><aside className="xl:sticky xl:top-20"><Card className="p-4"><div className="text-royal"><Eyebrow>Scenario summary</Eyebrow></div><h2 className="mt-1 break-words font-display text-2xl font-bold">{draft.title.trim() || "—"}</h2><dl className="mt-3 divide-y divide-line text-sm">{[["Difficulty", draft.difficulty || "—"], ["Roles", draft.roles.length || "—"], ["Questions", draft.questions.length || "—"], ["Total points", draft.questions.length ? draft.questions.reduce((sum, question) => sum + question.points, 0) : "—"]].map(([label, value]) => <div key={label} className="flex justify-between gap-2 py-2"><dt className="text-inkmuted">{label}</dt><dd className="font-bold">{value}</dd></div>)}</dl><Button className="mt-3" onClick={() => modeTo("chat")}>Back to assistant</Button></Card></aside></div>}

    {preview && <Modal title="Student scenario preview" wide close={() => setPreview(false)}><StudentPreview mission={draft} shield={shield} /></Modal>}
    {publishing && <Modal title="Publish this scenario?" close={() => setPublishing(false)}><p className="text-sm text-inkmuted">Mark <strong>{draft.title || "this scenario"}</strong> as published in this prototype session. This does not make it available on the Student Site until a publishing service is connected.</p><div className="mt-4 flex justify-end gap-2"><Button onClick={() => setPublishing(false)}>Cancel</Button><Button tone="gold" onClick={() => {
          setPublishing(false);
          save(draft, "Published");
        }}>Confirm publish</Button></div></Modal>}
    {regenerateConfirmation && <Modal title="Regenerate the whole scenario?" close={() => setRegenerateConfirmation(false)}><p className="text-sm text-inkmuted">This replaces the current generated questions and any edits to them. To change only one question, use its own regenerate or improve action.</p><div className="mt-4 flex justify-end gap-2"><Button onClick={() => setRegenerateConfirmation(false)}>Keep current draft</Button><Button tone="gold" onClick={() => {
          setRegenerateConfirmation(false);
          void generateAssessment();
        }}>Regenerate scenario</Button></div></Modal>}
    {clear && <Modal title="Clear conversation?" close={() => setClear(false)}><p className="text-sm text-inkmuted">Remove this chat history and selected file. The scenario draft is not changed.</p><div className="mt-4 flex justify-end gap-2"><Button onClick={() => setClear(false)}>Cancel</Button><Button tone="danger" onClick={() => {
          if (timer.current) clearTimeout(timer.current);
          timer.current = null;
          setMessages([]);
          setConversationPrompt("");
          setPrompt("");
          setFile(undefined);
          setPendingKind(null);
          setError("");
          setFileError("");
          setClear(false);
        }}>Clear chat</Button></div></Modal>}
  </>;
}
