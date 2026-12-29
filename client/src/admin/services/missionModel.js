export const difficulties = ["Easy", "Medium", "Hard", "Mixed"];
export const id = () => crypto.randomUUID();
export const shortDate = iso => {
  if (!iso) return "—";
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric"
  }).format(date);
};
export const avatarText = name => name.trim().split(/\s+/).slice(0, 2).map(part => part[0]).join("");
export const newRole = (name = "", description = "") => ({
  id: id(),
  name,
  description
});
export const newQuestion = () => ({
  id: id(),
  text: "",
  type: "Multiple choice",
  options: ["", "", "", ""],
  correct: 0,
  explanation: "",
  points: 10
});
export function newMission() {
  const now = new Date().toISOString();
  return {
    id: id(),
    title: "",
    description: "",
    background: "",
    objectives: "",
    instructions: "",
    difficulty: "",
    roles: [],
    minutes: 0,
    scoring: "",
    constraints: "",
    resources: "",
    questions: [],
    status: "Draft",
    createdAt: now,
    updatedAt: now,
    category: ""
  };
}
export function missionIssues(m) {
  const issues = [];
  if (!m.title.trim() || !m.description.trim() || !m.instructions.trim()) issues.push("Briefing: add a title, short description, and student instructions.");
  if (!m.difficulty || m.minutes < 1 || !m.roles.length || m.roles.some(r => !r.name.trim())) issues.push("Rules & Roles: choose a difficulty, set a time limit, and name every role.");
  const incompleteQuestion = q => {
    if (!q.text.trim() || !Number.isFinite(q.points) || q.points < 1) return true;
    if (q.type === "Reorder steps") {
      const items = q.items ?? [];
      const correctOrder = q.correctOrder ?? [];
      return items.filter(item => item.trim()).length < 2 || items.some(item => !item.trim()) || correctOrder.length !== items.length || correctOrder.some(item => !item.trim()) || [...items].sort().some((item, index) => item !== [...correctOrder].sort()[index]);
    }
    if (q.type === "Fill in code") return !q.codeTemplate?.trim() || !q.answer?.trim();
    if (q.type === "Short answer") return !q.answer?.trim();
    return !q.options[q.correct]?.trim() || q.options.some(o => !o.trim());
  };
  if (!m.questions.length || m.questions.some(incompleteQuestion)) issues.push("Questions: add at least one complete question with a valid answer and positive points.");
  return issues;
}
export function duplicateMission(m) {
  const now = new Date().toISOString();
  const roleIds = new Map(m.roles.map(role => [role.id, id()]));
  return {
    ...m,
    id: id(),
    title: m.title.trim() ? `${m.title} (copy)` : "",
    status: "Draft",
    source: "session",
    createdAt: now,
    updatedAt: now,
    roles: m.roles.map(r => ({
      ...r,
      id: roleIds.get(r.id)
    })),
    questions: m.questions.map(q => ({
      ...q,
      options: [...q.options],
      optionMetadata: q.optionMetadata?.map(option => ({
        ...option
      })),
      items: q.items ? [...q.items] : undefined,
      correctOrder: q.correctOrder ? [...q.correctOrder] : undefined,
      roleIds: q.roleIds?.map(roleId => roleIds.get(roleId) ?? roleId),
      id: id()
    }))
  };
}
export function upsertMission(missions, m, status) {
  const record = {
    ...m,
    title: m.title.trim(),
    status,
    updatedAt: new Date().toISOString()
  };
  return missions.some(row => row.id === m.id) ? missions.map(row => row.id === m.id ? record : row) : [record, ...missions];
}
export function attemptMetrics(rows) {
  const completed = rows.flatMap(a => a.score === null ? [] : [a.score]);
  return {
    completed: completed.length,
    total: rows.length,
    participants: new Set(rows.map(a => a.studentId)).size,
    rate: rows.length ? Math.round(completed.length / rows.length * 100) : null,
    average: completed.length ? Math.round(completed.reduce((s, n) => s + n, 0) / completed.length) : null
  };
}
export const percent = value => value === null ? "—" : `${value}%`;
