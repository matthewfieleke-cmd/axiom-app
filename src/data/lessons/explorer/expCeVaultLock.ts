import type { Lesson } from '../../../types/curriculum';

export const expCeVaultLockLesson: Lesson = {
  id: 'exp-ce-vault-lock',
  subjectId: 'ce',
  unitId: 'ce-u1',
  track: 'explorer',
  badgeLabel: '8th Grade Explorer',
  title: 'Build a Secret Vault Lock',
  subtitle: 'Flip security switches wired through AND, OR, and NOT gates to open the vault without tripping the alarm.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: '8th Grade Explorer · Digital Logic & Hardware Gates',
  prerequisites: ['ON / OFF Switches'],
  learningObjectives: [
    'Predict outputs of AND, OR, and NOT logic gates from binary 0/1 inputs.',
    'Combine multiple gates to satisfy a compound Boolean security rule.',
    'Trace live signals through a multi-gate hardware circuit.',
  ],
  steps: [
    {
      id: 'exp-ce-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Switches That Make Decisions',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'A car will not start unless your foot is on the brake AND the key is inside—that everyday rule is real {{term:boolean-logic|Boolean logic}}!',
        basicPrinciple:
          'Inside every phone and vault controller, tiny circuits combine simple rules: an {{term:and-gate|AND gate}} needs all inputs ON, an {{term:or-gate|OR gate}} needs at least one ON, and a {{term:not-gate|NOT gate}} flips ON into OFF.',
        diagramId: 'exp-vault-lock',
        diagramCaption:
          'Three simple gates—AND, OR, and NOT—let physical circuits make smart decisions automatically.',
      },
    },
    {
      id: 'exp-ce-s1',
      phase: 'The Intuition Trap',
      title: 'Watch Out for the Laser Trap!',
      prompt:
        'A secret vault has 3 switches: Keycard (A), Fingerprint (B), and Laser Alarm (C). To open it safely, the vault checks: (A AND B) AND (NOT C).',
      quiz: {
        prompt: 'What happens if you flip ALL THREE switches (A=1, B=1, C=1) ON?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The vault pops right open—more switches ON is better!',
            isCorrect: false,
            feedback:
              'Watch that NOT gate on switch C! Turning C ON makes (NOT C) become 0 (OFF), which blocks the final AND gate.',
          },
          {
            id: 'b',
            label: 'Vault stays LOCKED and the alarm goes off!',
            isCorrect: true,
            feedback:
              'Nice catch! Turning the laser switch C ON flips (NOT C) to 0—locking the door while tripping the alarm.',
          },
          {
            id: 'c',
            label: 'Nothing happens at all.',
            isCorrect: false,
            feedback:
              'Because Keycard A and Fingerprint B are active while the Laser C is armed, the alarm circuit detects movement!',
          },
        ],
      },
    },
    {
      id: 'exp-ce-s2',
      phase: 'Playable Mission Toy',
      title: 'Crack the Hardware Vault Board',
      prompt:
        'Tap switches A, B, and C below and follow the glowing wires. Find the ONLY combination that turns the vault green (OPEN) with the alarm OFF!',
      widget: {
        type: 'vault-lock',
        initialA: 0,
        initialB: 0,
        initialC: 1,
        promptHint:
          'Mission Goal: Get VAULT = OPEN and ALARM = OFF at the same time.',
      },
    },
    {
      id: 'exp-ce-s3',
      phase: 'The "Aha!" Reveal',
      title: 'One Equation Controls Real Hardware',
      prompt:
        'Only A = 1, B = 1, and C = 0 satisfies the circuit! Billions of these tiny {{term:and-gate|AND}}, {{term:or-gate|OR}}, and {{term:not-gate|NOT}} gates work together inside every computer processor.',
      formulaReveal: {
        equation: 'Vault Open = (A AND B) AND (NOT C)',
        caption: 'Hardware engineers write {{term:boolean-logic|Boolean logic}} equations first, then wire physical transistors to match.',
      },
      workedExample: {
        title: 'Worked Example: Evaluating the Upgraded Override Rule F = ((A·B) + D) · C′',
        problem: 'Test whether the museum vault unlocks when Keycard A = 0, Fingerprint B = 0, Laser C = 0, and Night Override D = 1.',
        steps: [
          {
            expression: 'Inner AND: A · B = 0 · 0 = 0',
            explanation: 'Neither keycard nor fingerprint is active, so the primary pair outputs LOW (0).',
          },
          {
            expression: 'OR stage: (A · B) + D = 0 + 1 = 1',
            explanation: 'The Night Override D = 1 drives the OR gate HIGH (1), bypassing the primary pair.',
          },
          {
            expression: 'Inverter + Final AND: C′ = NOT(0) = 1  ⇒  F = 1 · 1 = 1 (OPEN)',
            explanation: 'Because the laser safety interlock C = 0, the final AND gate evaluates to 1 and unlocks the vault.',
          },
        ],
        takeaway: 'Every combinational security controller maps directly to a deterministic truth-table minterm sum.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · Sand to Thinking Silicon',
        targetSubjectId: 'bighistory',
        summary:
          'Silicon atoms forged inside dying stars are carved into microscopic logic gates today—powering Threshold 8’s global computing revolution.',
      },
      professorNote: {
        title: 'Canonical Minterms, De Morgan Duality & Static CMOS Realization',
        formula: 'F(A,B,C) = A · B · C′ = m₆   |   (A · B · C′)′ = A′ + B′ + C',
        body: 'In formal switching theory, F = A·B·C′ is a single canonical minterm (m₆, binary 110) out of 2³ = 8 input states. By De Morgan’s law, its complement A′ + B′ + C is directly realized as a 3-input CMOS NOR gate whose inputs are inverted—requiring just 6 pull-up/pull-down MOSFETs plus inverters and drawing near-zero static current when inputs are steady.',
        dimensionalOrEngineeringNote:
          'Hardware caveat: Real combinational gates have unequal propagation delays across paths (e.g., through the NOT gate on C), which can create brief nanosecond voltage "glitches" (static hazards) during simultaneous switch transitions unless inputs are synchronized to a clock register.',
      },
    },
    {
      id: 'exp-ce-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Mini-Boss: Upgrade the Security Rule',
      prompt:
        'The museum adds a backup Night Guard Override (D) so the vault opens if EITHER (A AND B) is true OR the Override D is ON—as long as Laser C is still OFF.',
      quiz: {
        prompt: 'If Keycard A = 0, Fingerprint B = 0, Laser C = 0, and Override D = 1, does the vault open?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Yes! The OR gate accepts D = 1, and NOT C = 1.',
            isCorrect: true,
            feedback:
              'Master hardware engineer! Even though (A AND B) is 0, the OR gate outputs 1 because D = 1, and NOT C = 1 unlocks the vault.',
          },
          {
            id: 'b',
            label: 'No—A and B are both OFF so it stays locked.',
            isCorrect: false,
            feedback:
              'Check how an OR gate works: it only needs ONE side to be 1. Since Override D = 1, the OR gate turns ON!',
          },
          {
            id: 'c',
            label: 'No—C is OFF so the NOT gate blocks it.',
            isCorrect: false,
            feedback:
              'Remember: NOT flips 0 into 1! Having Laser C = 0 is exactly what gives the green light.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'ee',
      targetConcept: 'Physical Voltage & Resistors',
      bridgeTitle: 'Logic 1s and 0s Are Real Electric Voltages',
      explanation:
        'Every gate output is really a voltage controlled by tiny switches and current-limiting resistors.',
      targetLessonId: 'exp-ee-led-circuit',
    },
    {
      targetSubjectId: 'ce',
      targetConcept: 'Binary Arithmetic',
      bridgeTitle: 'Level Up: Wire Gates Into a Calculator',
      explanation:
        'Ready for the next step? Use XOR and AND gates to build a real binary Half-Adder.',
      targetLessonId: 'ce-half-adder',
    },
  ],
};
