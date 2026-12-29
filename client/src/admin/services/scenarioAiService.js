import { id, newQuestion } from "./missionModel";
export const defaultRoleQuestionCounts = {
  PM: 10,
  QA: 10,
  Testing: 10
};
const rolePresets = [{
  id: "PM",
  name: "Project Manager (PM)",
  description: "Prioritize work, coordinate decisions, and communicate trade-offs."
}, {
  id: "QA",
  name: "Quality Assurance (QA)",
  description: "Assess quality risks, evidence, and release readiness."
}, {
  id: "Testing",
  name: "Software Tester (Testing)",
  description: "Design focused tests and report reproducible findings."
}];
const rolePrompts = {
  PM: ["What should the Project Manager clarify before changing the delivery plan?", "Which trade-off should the Project Manager bring to the team first?", "How should the Project Manager communicate the deadline risk?", "What is the most useful next checkpoint for the team?"],
  QA: ["Which quality risk should QA investigate before approving the change?", "What evidence would best help QA assess the reported issue?", "Which acceptance criterion should QA verify first?", "How should QA report a release-blocking finding?"],
  Testing: ["Which test should the Software Tester prioritize with limited time?", "What information makes this failure reproducible?", "Which edge case is most important to test next?", "What should the Software Tester record after the test?"]
};
const answerSets = {
  correct: ["Assess impact, agree on an owner, and communicate the next decision.", "Use available evidence to prioritize the highest-risk user journey.", "Record the trade-offs and confirm the next checkpoint with the team."],
  distractors: ["Make the change immediately without checking impact.", "Wait until the deadline passes before notifying anyone.", "Test only the easiest path and assume the rest is safe."]
};
function roleQuestion(role, roleCode, index, type) {
  const base = newQuestion();
  const prompt = rolePrompts[roleCode][index % rolePrompts[roleCode].length];
  const points = 10;
  if (type === "True / False") {
    return {
      ...base,
      text: `True or false: ${prompt.replace(/\?$/, ".")}`,
      type,
      options: ["True", "False"],
      correct: 0,
      points,
      roleIds: [role.id],
      origin: "demo-generated",
      optionMetadata: [{
        points
      }, {
        points: 0
      }],
      explanation: "Use evidence and clear ownership to reduce the risk before committing to a response."
    };
  }
  if (type === "Short answer") {
    return {
      ...base,
      text: prompt,
      type,
      options: [],
      correct: 0,
      points,
      roleIds: [role.id],
      origin: "demo-generated",
      answer: answerSets.correct[index % answerSets.correct.length],
      explanation: "A strong response explains the decision, its evidence, and who follows up."
    };
  }
  return {
    ...base,
    text: prompt,
    type: "Multiple choice",
    options: [answerSets.correct[index % answerSets.correct.length], ...answerSets.distractors],
    correct: 0,
    points,
    roleIds: [role.id],
    origin: "demo-generated",
    optionMetadata: [{
      points
    }, {
      points: 0
    }, {
      points: 0
    }, {
      points: 0
    }],
    explanation: "Use evidence and clear ownership to reduce the risk before committing to a response."
  };
}
function titleFromPrompt(prompt) {
  const words = prompt.trim().replace(/[.!?].*$/, "").split(/\s+/).slice(0, 8);
  return words.join(" ").replace(/^./, char => char.toUpperCase()) || "New project scenario";
}
async function waitForDemoResponse() {
  await new Promise(resolve => window.setTimeout(resolve, 750));
}
export const demoScenarioGenerator = {
  async generate({
    prompt,
    config
  }) {
    await waitForDemoResponse();
    const questionTypes = config.questionTypes.length ? config.questionTypes : ["Multiple choice"];
    const roles = rolePresets.map(role => ({
      ...role
    }));
    let generatedIndex = 0;
    const questions = roles.flatMap((role, roleIndex) => {
      const roleCode = rolePresets[roleIndex].id;
      const count = Math.max(1, Math.min(30, Math.round(config.questionCounts[roleCode])));
      return Array.from({
        length: count
      }, (_, index) => {
        const type = questionTypes[generatedIndex++ % questionTypes.length];
        return roleQuestion(role, roleCode, index, type);
      });
    });
    const now = new Date().toISOString();
    const situation = prompt.trim();
    return {
      id: id(),
      title: config.title.trim() || titleFromPrompt(situation),
      description: config.description.trim() || `A practical team challenge: ${situation}`,
      background: situation,
      objectives: config.objectives.trim() || "Make evidence-based decisions and communicate the next action.",
      instructions: "Choose a student role, review the scenario, and answer each assessment question.",
      difficulty: config.difficulty,
      roles,
      minutes: config.minutes > 0 ? config.minutes : 0,
      scoring: "Each question is worth 10 points.",
      constraints: config.constraints.trim(),
      resources: config.resources.trim(),
      questions,
      status: "Draft",
      createdAt: now,
      updatedAt: now,
      category: "Software project",
      source: "session"
    };
  }
};
export async function reviseQuestionWithDemo(question, revision, context) {
  await waitForDemoResponse();
  const trimmedContext = context.trim().replace(/[.!?]+$/, "");
  const focus = trimmedContext ? ` Use this scenario context: ${trimmedContext}.` : "";
  const stem = question.text.trim().replace(/[.?]+$/, "");
  return {
    ...question,
    text: revision === "improve" ? `${stem}? Include the evidence and next action.${focus}` : `Alternative version: ${stem}?${focus}`,
    origin: "demo-generated"
  };
}
