import type { Lesson } from '../../../types/curriculum';

export const expBioIceAgeCreatureLesson: Lesson = {
  id: 'exp-bio-ice-age-creature',
  subjectId: 'biology',
  unitId: 'bio-u3',
  track: 'explorer',
  badgeLabel: '8th Grade Explorer',
  title: 'Design a Creature to Survive the Ice Age',
  subtitle: 'Tweak fur, body size, and snow camouflage and watch your herd battle 5 freezing generations.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: '8th Grade Explorer · NGSS MS-LS4-4 Natural Selection & Adaptation',
  prerequisites: ['Habitats & Food Webs'],
  learningObjectives: [
    'Explain how environmental pressure filters inherited traits across generations.',
    'Connect insulation (fur, body mass) and snow camouflage to survival rates.',
    'Clarify that populations evolve across generations rather than individuals choosing new traits.',
  ],
  steps: [
    {
      id: 'exp-bio-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Nature’s Survival Filter',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Arctic foxes sport thick snow-white coats while desert foxes are tiny with huge ears to dump heat—neither animal chose its outfit!',
        basicPrinciple:
          'Every species has natural variety in each {{term:trait|trait}}. When the climate freezes, {{term:natural-selection|natural selection}} acts like a filter: creatures with helpful {{term:adaptation|adaptations}} survive more often and pass those genes to the next generation.',
        diagramId: 'exp-ice-age-creature',
        diagramCaption:
          'Cold air and snow predators filter which traits survive to raise the next generation.',
      },
    },
    {
      id: 'exp-bio-s1',
      phase: 'The Intuition Trap',
      title: 'Can an Animal Decide to Grow Thicker Fur?',
      prompt:
        'An Ice Age hits a forest over hundreds of years, turning green woods into −25°C snowfields. Slowly, the local fox population becomes much fuzzier and snow-white.',
      quiz: {
        prompt: 'What actually caused the fox population to become white and furry?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Individual dark foxes tried really hard and willed their fur white',
            isCorrect: false,
            feedback:
              'That is a famous biology myth! Animals cannot rewrite their own DNA by wishing—evolution happens across populations, not by willpower.',
          },
          {
            id: 'b',
            label: 'Foxes born slightly paler and furrier survived better and had more pups',
            isCorrect: true,
            feedback:
              'Spot on! Random genetic variation created slightly lighter, thicker coats—and natural selection favored those survivors generation after generation.',
          },
          {
            id: 'c',
            label: 'The snow bleached the foxes’ fur and their babies inherited the stain',
            isCorrect: false,
            feedback:
              'Outside stains or haircuts never change DNA! Only inherited genetic traits pass to offspring.',
          },
        ],
      },
    },
    {
      id: 'exp-bio-s2',
      phase: 'Playable Mission Toy',
      title: 'Build an Ice Age Survivor',
      prompt:
        'Temperatures plunge from 8°C to −25°C while snow reaches 98% cover! Adjust Fur, Body Size, and Snow Camo with + / − to keep at least 70 creatures thriving by Generation 5.',
      widget: {
        type: 'creature-evo',
        initialFur: 2,
        initialSize: 2,
        initialCamo: 1,
        promptHint:
          'Mission Goal: Push the Gen 5 herd above the green Safe Survival Line (70 creatures)!',
      },
    },
    {
      id: 'exp-bio-s3',
      phase: 'The "Aha!" Reveal',
      title: 'Environment Writes the Rules of Survival',
      prompt:
        'Thick fur traps warmth, larger body size slows heat loss, and snow-white {{term:camouflage|camouflage}} hides the herd from predators. None of these {{term:trait|traits}} is "best forever"—each only wins because of the snowy environment!',
      formulaReveal: {
        equation: 'Variation + Selection Pressure + Inheritance = Adaptation',
        caption: 'Over many generations, {{term:natural-selection|natural selection}} shifts a population toward whichever {{term:adaptation|adaptations}} fit the real habitat.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · Life Adapting Across Deep Time',
        targetSubjectId: 'bighistory',
        summary:
          'Over 3.8 billion years, shifting Ice Ages and asteroid impacts drove {{term:natural-selection|natural selection}} to craft millions of unique species on Earth.',
      },
    },
    {
      id: 'exp-bio-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Mini-Boss: Sudden Global Thaw!',
      prompt:
        'Your snowy-white, ultra-thick-furred herd survived the Ice Age! Thousands of years later, the glaciers melt away, leaving a warm 28°C dark-brown mud and pine forest.',
      quiz: {
        prompt: 'Which creatures in the herd now have the survival advantage?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Still the giant snow-white ones—they already proved they are the strongest!',
            isCorrect: false,
            feedback:
              'Watch out! A bright white giant coat glows like a neon sign against dark forest mud—and overheats fast at 28°C!',
          },
          {
            id: 'b',
            label: 'Individuals born with thinner, darker coats now blend in and stay cooler!',
            isCorrect: true,
            feedback:
              'Evolution master! Traits are never universally "good" or "bad"—when the environment flips, the winning adaptations flip right along with it!',
          },
          {
            id: 'c',
            label: 'All traits stop mattering once the ice melts',
            isCorrect: false,
            feedback:
              'Predators and heat still act as strong selection filters in warm forests—camouflage and heat regulation still matter every day!',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'biology',
      targetConcept: 'DNA Mutations & Proteins',
      bridgeTitle: 'Where Do New Traits Come From Inside Cells?',
      explanation:
        'Tiny edits in DNA codons change folded proteins—creating the raw genetic variety that natural selection filters.',
      targetLessonId: 'bio-code-of-life',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Evolution on the Cosmic Calendar',
      bridgeTitle: 'See How Late Complex Animals Appeared in History',
      explanation:
        'Zoom out on the Cosmic Calendar to see how much of Earth’s history passed before animals even walked on land.',
      targetLessonId: 'exp-bighistory-cosmic-calendar',
    },
  ],
};
