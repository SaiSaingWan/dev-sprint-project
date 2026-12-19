export const ONBOARDING_STEPS = [
  {
    id: 'welcome',
    tab: 'home',
    title: 'Hey! Welcome to DevSprint',
    message:
      'I’m your sprint guide. I’ll give you a quick 30-second tour so you know how everything works before your first incident.',
    tip: 'You can replay this guide anytime from the bottom-right button.',
  },
  {
    id: 'missions',
    tab: 'missions',
    title: 'Step 1: Pick a Mission',
    message:
      'Head to the Missions tab to browse real-world engineering crises. Filter by Beginner, Intermediate, or Advanced difficulty.',
    tip: 'Each mission has 10 questions tailored to QA Engineer, Software Tester, or Project Manager.',
  },
  {
    id: 'rules',
    tab: 'missions',
    title: 'Step 2: Stay Focused During Sprints',
    message:
      'Once you start a sprint, keep the tab open in fullscreen. Switching tabs, clicking other apps, or exiting fullscreen triggers a focus warning.',
    tip: '3/3 warnings automatically ends the sprint—so stay sharp!',
  },
  {
    id: 'progress',
    tab: 'progress',
    title: 'Step 3: Earn EXP & Badges',
    message:
      'Your decisions affect System Health and Team Morale. Higher final scores grant more EXP and unlock role badges in Career & Progress.',
    tip: 'Try playing the same mission under a different role to level up faster.',
  },
  {
    id: 'reports',
    tab: 'reports',
    title: 'Step 4: Reports & Certificates',
    message:
      'Every completed sprint is saved in Sprint Reports along with your score, Health, Morale, and warning count.',
    tip: 'Open any past attempt to view your completion certificate. You’re ready to go!',
  },
];

export const GUIDE_TIPS = {
  home: {
    title: 'Welcome to DevSprint!',
    message: 'Ready to sharpen your engineering instincts? Start a timed incident simulation to earn EXP and certificates.',
    tips: [
      'Check the Missions tab to pick your first scenario.',
      'Your total EXP updates automatically after each completed sprint.',
    ],
  },
  missions: {
    title: 'Choose Your Mission',
    message: 'Pick a scenario card that matches your comfort level, then select a role to begin.',
    tips: [
      'Use the All / Beginner / Intermediate / Advanced filters at the top.',
      'Each scenario has 10 questions tailored to QA Engineer, Software Tester, or Project Manager.',
      'Stay in fullscreen during a sprint—leaving the tab 3 times ends the test.',
    ],
  },
  progress: {
    title: 'Track Your Progress',
    message: 'See how your EXP, levels, and role skills grow as you complete more missions.',
    tips: [
      'Higher scores protect System Health and boost your final rating.',
      'Try completing the same scenario as different roles to broaden your skills.',
    ],
  },
  reports: {
    title: 'Review Your Reports',
    message: 'Every completed sprint is logged here with your score, Health, Morale, and warning count.',
    tips: [
      'Click any record to view or share your completion certificate.',
      'Aim for 0/3 focus warnings on your next run.',
    ],
  },
  profile: {
    title: 'Your Profile',
    message: 'Manage your DevSprint identity and review your unlocked achievements.',
    tips: [
      'Complete missions across all difficulties to unlock more badges.',
    ],
  },
};