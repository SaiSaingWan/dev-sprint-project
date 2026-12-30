const sessionScenarios = new Map();
const sessionStudents = [];
let sessionTeacher = {
  id: "",
  name: "",
  email: "",
  role: "",
  className: ""
};
function toScenarioSummary(document) {
  const questionCount = Object.values(document.roles).reduce((total, role) => total + role.questions.length, 0);
  const status = !document.active ? "Archived" : document.isPublished ? "Published" : "Draft";
  return {
    id: document.id,
    name: document.title,
    difficulty: document.difficulty ?? "—",
    timeLimit: document.timeLimitMinutes ? `${document.timeLimitMinutes} min` : "—",
    status,
    category: document.category,
    description: document.description,
    questionCount,
    createdAt: document.createdAt ?? null,
    updatedAt: document.updatedAt ?? null,
    source: "session",
    document: {
      ...document
    }
  };
}
export const adminDataService = {
  async loadScenarios() {
    return [...sessionScenarios.values()].map(toScenarioSummary);
  },
  async loadStudents() {
    return [...sessionStudents];
  },
  async loadTeacher() {
    return {
      ...sessionTeacher
    };
  },
  async saveScenario(document) {
    const id = document.id || crypto.randomUUID();
    const previous = sessionScenarios.get(id);
    const now = new Date();
    const savedDocument = {
      ...document,
      id,
      createdAt: document.createdAt ?? previous?.createdAt ?? now,
      updatedAt: now
    };
    sessionScenarios.set(id, savedDocument);
    return {
      id,
      source: "session"
    };
  },
  async saveTeacher(profile) {
    sessionTeacher = {
      ...profile
    };
  }
};
