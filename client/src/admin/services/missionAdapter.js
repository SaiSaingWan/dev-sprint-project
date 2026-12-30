import { id } from "./missionModel";
function toDifficulty(value) {
  if (value === "Beginner") return "Easy";
  if (value === "Advanced") return "Hard";
  if (value === "Mixed") return "Mixed";
  if (value === "Intermediate") return "Medium";
  return "";
}
function toQuestionType(value, optionTexts, codeTemplate) {
  if (value === "reorder") return "Reorder steps";
  if (value === "fill_code") return codeTemplate?.trim() ? "Fill in code" : "Short answer";
  if (optionTexts.length === 2 && optionTexts[0].toLowerCase() === "true" && optionTexts[1].toLowerCase() === "false") return "True / False";
  return "Multiple choice";
}
function toQuestion(scenarioId, roleId, question, index) {
  const options = question.options?.map(option => option.text) ?? [];
  const correct = question.options?.reduce((best, option, optionIndex, values) => option.points > (values[best]?.points ?? -Infinity) ? optionIndex : best, 0) ?? 0;
  return {
    id: `${scenarioId}:${roleId}:${question.questionId ?? index + 1}:${index}`,
    text: question.prompt,
    type: toQuestionType(question.type, options, question.codeTemplate),
    options,
    correct,
    explanation: question.explanation ?? "",
    points: Math.max(1, question.options?.[correct]?.points ?? 10),
    roleIds: [roleId],
    optionMetadata: question.options?.map(option => ({
      ...option
    })),
    items: question.items ? [...question.items] : undefined,
    correctOrder: question.correctOrder ? [...question.correctOrder] : undefined,
    codeTemplate: question.codeTemplate ?? "",
    answer: question.correctAnswer ?? ""
  };
}
export function scenarioToMission(scenario) {
  const document = scenario.document;
  const roleEntries = Object.entries(document?.roles ?? {});
  const roles = roleEntries.map(([roleId, role]) => ({
    id: roleId,
    name: role.roleTitle || roleId,
    description: role.focus ?? ""
  }));
  const questions = roleEntries.flatMap(([roleId, role]) => (role.questions ?? []).map((question, index) => toQuestion(scenario.id, roleId, question, index)));
  return {
    id: scenario.id,
    title: scenario.name,
    description: scenario.description,
    background: document?.background ?? "",
    objectives: document?.objectives ?? "",
    instructions: document?.instructions ?? "",
    difficulty: toDifficulty(scenario.difficulty),
    roles,
    minutes: Number.parseInt(scenario.timeLimit, 10) || document?.timeLimitMinutes || 0,
    scoring: document?.scoring ?? "",
    constraints: document?.constraints ?? "",
    resources: document?.resources ?? "",
    questions,
    status: scenario.status,
    createdAt: scenario.createdAt?.toISOString() ?? "",
    updatedAt: scenario.updatedAt?.toISOString() ?? "",
    category: scenario.category,
    source: scenario.source ?? "session"
  };
}
export function studentsToRowsAndAttempts(students) {
  const ordered = [...students].sort((a, b) => a.name.localeCompare(b.name) || a.id.localeCompare(b.id));
  const rows = ordered.map(student => ({
    id: student.id,
    name: student.name,
    email: student.email,
    role: student.role
  }));
  const attempts = ordered.flatMap(student => student.attempts.map(attempt => ({
    id: `${student.id}:${attempt.id}`,
    missionId: attempt.scenarioId,
    studentId: student.id,
    role: attempt.role,
    date: attempt.completedAt?.toISOString() ?? "",
    score: attempt.score,
    timeTakenSeconds: attempt.timeTakenSeconds
  })));
  return {
    students: rows,
    attempts
  };
}
function toScenarioQuestion(question, index) {
  if (question.type === "Reorder steps") {
    return {
      questionId: index + 1,
      type: "reorder",
      prompt: question.text,
      items: question.items ?? [],
      correctOrder: question.correctOrder ?? [],
      explanation: question.explanation
    };
  }
  if (question.type === "Fill in code") {
    return {
      questionId: index + 1,
      type: "fill_code",
      prompt: question.text,
      codeTemplate: question.codeTemplate ?? "",
      correctAnswer: question.answer ?? "",
      explanation: question.explanation
    };
  }
  if (question.type === "Short answer") {
    return {
      questionId: index + 1,
      type: "fill_code",
      prompt: question.text,
      codeTemplate: "",
      correctAnswer: question.answer ?? "",
      explanation: question.explanation
    };
  }
  return {
    questionId: index + 1,
    type: "mcq",
    prompt: question.text,
    options: question.options.map((text, optionIndex) => ({
      text,
      ...(question.optionMetadata?.[optionIndex] ?? {
        points: optionIndex === question.correct ? question.points : 0
      })
    })),
    explanation: question.explanation
  };
}
export function missionToScenarioDocument(mission, status) {
  const roles = Object.fromEntries(mission.roles.map(role => [role.id || id(), {
    roleTitle: role.name,
    focus: role.description,
    questions: mission.questions.filter(question => !question.roleIds?.length || question.roleIds.includes(role.id)).map(toScenarioQuestion)
  }]));
  const difficulty = mission.difficulty === "Easy" ? "Beginner" : mission.difficulty === "Hard" ? "Advanced" : mission.difficulty === "Mixed" ? "Mixed" : "Intermediate";
  const published = status === "Published";
  return {
    id: mission.id,
    title: mission.title.trim(),
    description: mission.description,
    difficulty: mission.difficulty ? difficulty : undefined,
    timeLimitMinutes: mission.minutes > 0 ? mission.minutes : undefined,
    category: mission.category,
    createdAt: mission.createdAt ? new Date(mission.createdAt) : undefined,
    updatedAt: mission.updatedAt ? new Date(mission.updatedAt) : undefined,
    background: mission.background,
    objectives: mission.objectives,
    instructions: mission.instructions,
    scoring: mission.scoring,
    constraints: mission.constraints,
    resources: mission.resources,
    active: status !== "Archived",
    isPublished: published,
    roles
  };
}
