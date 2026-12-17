export const ROLES = {
  QA: {
    key: 'QA',
    label: 'QA Engineer',
    focus: 'Edge-cases, test plans, & system boundaries',
  },
  Tester: {
    key: 'Tester',
    label: 'Software Tester',
    focus: 'Automated scripts, assertions, & bug triage',
  },
  PM: {
    key: 'PM',
    label: 'Project Manager',
    focus: 'Incident prioritization, timelines, & stakeholder comms',
  },
};

export const DIFFICULTY_LEVELS = {
  Beginner: {
    label: 'Beginner',
    allowedTypes: ['mcq', 'true_false', 'multi_select'],
    defaultPoints: 10,
  },
  Intermediate: {
    label: 'Intermediate',
    allowedTypes: ['mcq', 'reorder', 'fill_code', 'multi_select'],
    defaultPoints: 10,
  },
  Advanced: {
    label: 'Advanced',
    allowedTypes: ['mcq', 'reorder', 'fill_code', 'spot_bug'],
    defaultPoints: 10,
  },
};

export const QUESTION_TYPES = {
  mcq: {
    label: 'Single-Choice MCQ',
    requiredFields: ['prompt', 'options'],
    description: 'Pick the single best response. Each option has text and points (0–10).',
  },
  true_false: {
    label: 'True / False',
    requiredFields: ['prompt', 'correctAnswer'],
    description: 'Decide if a technical or process statement is true or false.',
  },
  multi_select: {
    label: 'Multi-Select Checkboxes',
    requiredFields: ['prompt', 'options'],
    description: 'Select all actions that apply to resolve the incident.',
  },
  reorder: {
    label: 'Order the Steps',
    requiredFields: ['prompt', 'items', 'correctOrder'],
    description: 'Arrange incident response or deployment steps in the right sequence.',
  },
  fill_code: {
    label: 'Fill in the Code / Command',
    requiredFields: ['prompt', 'codeTemplate', 'correctAnswer'],
    description: 'Type the missing keyword, SQL clause, or command.',
  },
  spot_bug: {
    label: 'Spot the Bug',
    requiredFields: ['prompt', 'codeLines', 'bugLineIndex'],
    description: 'Click the line of code or log entry causing the failure.',
  },
};