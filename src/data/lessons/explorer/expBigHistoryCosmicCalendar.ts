import type { Lesson } from '../../../types/curriculum';

export const expBigHistoryCosmicCalendarLesson: Lesson = {
  id: 'exp-bighistory-cosmic-calendar',
  subjectId: 'bighistory',
  unitId: 'bh-u2',
  track: 'explorer',
  badgeLabel: '8th Grade Explorer',
  title: 'The Cosmic Calendar',
  subtitle: 'Squeeze 13.8 billion years of cosmic history into a single year—and find where YOU show up.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: '8th Grade Explorer · Big History Scale & Deep Time',
  prerequisites: ['Months of the Year'],
  learningObjectives: [
    'Compress 13.8 billion years onto a 365-day Cosmic Calendar (1 day ≈ 37.8 million years).',
    'Locate key cosmic thresholds: Big Bang (Jan 1), Earth (Sep 2), Dinosaurs (Dec 25), Humans (Dec 31).',
    'Appreciate how recent human civilization is within deep cosmic time.',
  ],
  steps: [
    {
      id: 'exp-bh-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Shrinking 13.8 Billion Years',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Human brains can easily picture one calendar year—so astronomer Carl Sagan squeezed the entire 13.8-billion-year universe into January 1 through December 31!',
        basicPrinciple:
          'On this {{term:cosmic-calendar|Cosmic Calendar}}, every single day represents 37.8 million years of {{term:deep-time|deep time}}. Watching where Earth, dinosaurs, and {{term:homo-sapiens|Homo sapiens}} land reveals just how young humanity really is.',
        diagramId: 'exp-cosmic-calendar',
        diagramCaption:
          'Two-thirds of the entire Cosmic Year pass before Earth is even born on September 2!',
      },
    },
    {
      id: 'exp-bh-s1',
      phase: 'The Intuition Trap',
      title: 'When Do Humans Show Up on the Calendar?',
      prompt:
        'If the Big Bang happens at midnight on January 1 and right now is midnight at the end of December 31, when do the first modern humans (Homo sapiens) appear?',
      quiz: {
        prompt: 'Take your best guess before scrubbing the calendar:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Sometime in October or November',
            isCorrect: false,
            feedback:
              'Way too early! In October, Earth only had single-celled ocean microbes—not even jellyfish or trees yet!',
          },
          {
            id: 'b',
            label: 'Around December 15',
            isCorrect: false,
            feedback:
              'Even December 15 is 600 million years ago—still before dinosaurs, flowers, or land animals!',
          },
          {
            id: 'c',
            label: 'On December 31 at 11:52 PM—just 8 minutes before midnight!',
            isCorrect: true,
            feedback:
              'Mind-blowing, right?! All 300,000 years of Homo sapiens fit into the final 8 minutes of New Year’s Eve—and all of recorded history fits in the last 14 seconds!',
          },
        ],
      },
    },
    {
      id: 'exp-bh-s2',
      phase: 'Playable Mission Toy',
      title: 'Scrub Through 13.8 Billion Years',
      prompt:
        'Slide or tap + / − from January 1 to December 31! Jump to Sep 2, Dec 25, and Dec 31 to feel the true scale of cosmic history.',
      widget: {
        type: 'cosmic-calendar',
        initialDayOfYear: 1,
        promptHint:
          'Explorer Check: Notice how empty January–August look before Earth forms—and how packed the final week of December is!',
      },
    },
    {
      id: 'exp-bh-s3',
      phase: 'The "Aha!" Reveal',
      title: 'Every Second Holds Centuries of History',
      prompt:
        'Because 13.8 billion years squeeze into 365 days, each Cosmic Second equals 438 real years! Dinosaurs ruled from Dec 25 until a {{term:extinction-event|mass extinction}} asteroid hit on Dec 30—opening the door for mammals and {{term:homo-sapiens|Homo sapiens}}.',
      formulaReveal: {
        equation: '1 Cosmic Day ≈ 37.8M yrs · 1 Cosmic Second ≈ 438 yrs',
        caption: 'The entire history of science, electricity, computers, and spaceflight unfolds in the very last 1 second of the {{term:cosmic-calendar|Cosmic Calendar}}.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · All 8 Subjects in One Story',
        targetSubjectId: 'math',
        summary:
          'Physics and Chemistry built stars and planets (Jan–Sep), Biology bloomed across oceans (Sep–Dec), and Math, CS, and Engineering exploded in the final heartbeat of Dec 31!',
      },
    },
    {
      id: 'exp-bh-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Mini-Boss: Your Entire Lifetime in Cosmic Time',
      prompt:
        'Remember: 1 Cosmic Second equals about 438 human years. You are around 13–14 years old right now!',
      quiz: {
        prompt: 'Roughly how long is an entire 80-year human lifetime on the Cosmic Calendar?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'About 1 full Cosmic Day',
            isCorrect: false,
            feedback:
              'One Cosmic Day is 37.8 MILLION years—that is roughly half a million human lifetimes packed together!',
          },
          {
            id: 'b',
            label: 'Less than a fifth of a single second (~0.18 seconds—faster than a blink!)',
            isCorrect: true,
            feedback:
              'Cosmic navigator! 80 ÷ 438 ≈ 0.18 seconds—yet in that brief flash, humans learned to split atoms, decode DNA, and explore Mars!',
          },
          {
            id: 'c',
            label: 'About 10 Cosmic Minutes',
            isCorrect: false,
            feedback:
              'Ten Cosmic Minutes is more than 260,000 years—almost the entire existence of our entire species!',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Stellar Nucleosynthesis',
      bridgeTitle: 'Level Up: How Ancient Stars Forged Your Body',
      explanation:
        'Explore the flagship Big History timeline to see how dying stars forged the iron in your blood before Sep 2.',
      targetLessonId: 'bighistory-stars',
    },
    {
      targetSubjectId: 'math',
      targetConcept: 'Exponential vs. Linear Scales',
      bridgeTitle: 'Why Huge Scales Trick Human Intuition',
      explanation:
        'Whether folding paper 42 times or compressing 13.8 billion years, math gives our brains superpowers to see huge scales clearly.',
      targetLessonId: 'exp-math-paper-fold',
    },
  ],
};
