import type { Lesson } from '../../types/curriculum';

export const ceHalfAdderLesson: Lesson = {
  id: 'ce-half-adder',
  subjectId: 'ce',
  unitId: 'ce-u1',
  title: 'How Switches Add Numbers: Building a Half-Adder',
  subtitle: 'A microprocessor is just billions of microscopic on/off switches. How can dumb switches possibly know that 1 + 1 = 2?',
  durationMinutes: 8,
  difficulty: 'Foundational',
  standardsTag: 'Digital Logic · Combinational Arithmetic',
  prerequisites: ['Binary numbers (0 and 1)', 'Basic AND / OR logic'],
  learningObjectives: [
    'Map binary addition (0+0, 0+1, 1+0, 1+1) onto Sum and Carry output bits.',
    'Combine an XOR gate and an AND gate to construct a 1-bit Half-Adder.',
    'Explain why multi-bit addition requires upgrading to a Full-Adder with Carry-In.',
  ],
  steps: [
    {
      id: 'ce-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Counting With On/Off Switches',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'A wall light switch only knows two positions—OFF or ON—yet billions of microscopic switches inside your phone calculate 3D graphics and messages every second.',
        basicPrinciple:
          'Computers represent every number in {{term:binary|binary}}, using a single switch position called a {{term:bit|bit}} (0 for OFF, 1 for ON). By connecting simple electronic rules called {{term:logic-gate|logic gates}}, switches can look at two inputs and turn on the right lights to add 1 + 1 automatically.',
        diagramId: 'ce',
        diagramCaption:
          'When both switches are ON (1 + 1), one rule lights the Carry (twos place) while the other turns off the Sum (ones place).',
      },
    },
    {
      id: 'ce-s1',
      phase: 'Curiosity Hook',
      title: 'Can Simple Switches Do Math?',
      prompt:
        'Inside every smartphone and supercomputer, there is no tiny calculator memorizing multiplication tables. There are only voltage switches that read HIGH (1) or LOW (0). To add two single {{term:binary|binary}} digits A and B, we need a circuit of {{term:logic-gate|logic gates}} that outputs the exact sum for all four input pairs.',
      insightCallout:
        'In base-2 ({{term:binary|binary}}), 0 + 0 = 00, 0 + 1 = 01, 1 + 0 = 01, and 1 + 1 = 10 (that is 2 in decimal—0 in the ones place, 1 carried to the twos place!).',
      widget: {
        type: 'logic-gate',
        mode: 'single-gates',
        initialA: 1,
        initialB: 0,
        showTruthTable: true,
        promptHint: 'Toggle inputs A and B below to compare how AND, OR, and XOR respond to 1 + 1.',
      },
      professorNote: {
        title: "Professor's Note: Claude Shannon's 1937 Breakthrough",
        body: 'In his master’s thesis at MIT—often called the most important master’s thesis of the 20th century—Claude Shannon proved that George Boole’s 1854 symbolic logic maps 1-to-1 onto electrical switching circuits.',
      },
    },
    {
      id: 'ce-s2',
      phase: 'Predict First',
      title: 'Why OR Fails for the Ones Digit',
      prompt:
        'A student tries to compute the ones-place Sum bit of A + B using an OR gate. It works for 0+0=0, 0+1=1, and 1+0=1. What goes wrong when A = 1 and B = 1, and which gate fixes it?',
      quiz: {
        prompt: 'Which gate produces the exact ones-place Sum bit (0, 1, 1, 0) for A + B?',
        allowRetry: true,
        options: [
          {
            id: 'or',
            label: 'OR gate — because 1 OR 1 stays 1.',
            isCorrect: false,
            feedback:
              'When you add 1 + 1 in binary, the answer is 10₂ (Carry = 1, Sum = 0). An OR gate outputs 1 instead of 0, giving 11₂ = 3!',
          },
          {
            id: 'xor',
            label: 'XOR (Exclusive OR) — it outputs 1 when inputs differ, and wraps back to 0 for 1 + 1.',
            isCorrect: true,
            feedback:
              'Nailed it! XOR performs addition modulo 2: 0⊕0=0, 0⊕1=1, 1⊕0=1, and 1⊕1=0.',
          },
          {
            id: 'and',
            label: 'AND gate — because it detects when both inputs are 1.',
            isCorrect: false,
            feedback:
              'An AND gate outputs 1 only when BOTH inputs are 1—that is actually our Carry bit, not the ones-place Sum bit!',
          },
          {
            id: 'nand',
            label: 'NAND gate — because inverting AND gives three 1s.',
            isCorrect: false,
            feedback:
              'NAND outputs 1 for (0, 0), which would wrongly say 0 + 0 has a ones digit of 1.',
          },
        ],
      },
    },
    {
      id: 'ce-s3',
      phase: 'Interactive Exploration',
      title: 'Wire Up the Live Half-Adder',
      prompt:
        'Here is a complete 1-{{term:bit|bit}} {{term:half-adder|Half-Adder}}: the exact same two inputs A and B split into an {{term:xor-gate|XOR gate}} (computing Sum) and an AND gate (computing Carry). Toggle A and B through all four combinations and watch the live signal wires and truth table highlight.',
      widget: {
        type: 'logic-gate',
        mode: 'half-adder',
        initialA: 1,
        initialB: 1,
        showTruthTable: true,
        promptHint: 'Click A and B switches to verify all four rows of the Half-Adder truth table.',
      },
      professorNote: {
        title: 'Gate-Level Silicon Implementation',
        formula: 'Sum = A ⊕ B = (A · B̄) + (Ā · B),   Carry = A · B',
        body: 'In modern CMOS chips, every logic gate is built from complementary pairs of NMOS and PMOS transistors. An XOR gate typically takes 6 to 12 transistors, while a NAND + inverter (AND) takes 6 transistors—meaning a complete Half-Adder needs fewer than 20 transistors.',
        dimensionalOrEngineeringNote:
          'Propagation delay: electrons and fields settle across a single 5nm gate in ~10 picoseconds (10⁻¹¹ s), enabling multi-GHz clock frequencies.',
      },
    },
    {
      id: 'ce-s4',
      phase: 'Formalize & Connect',
      title: 'Two Gates, Pure Arithmetic',
      prompt:
        'By placing an {{term:xor-gate|XOR}} and an AND gate side by side on the same two wires, physical voltage levels now obey base-2 arithmetic inside a {{term:half-adder|Half-Adder}}—with zero software required:',
      formulaReveal: {
        equation: 'Sum = A ⊕ B     |     Carry = A · B',
        caption: 'Binary arithmetic emerges purely from two Boolean operations.',
      },
      workedExample: {
        title: 'Worked Example: Synthesizing a Half-Adder from Only 2-Input NAND Gates',
        problem: 'Since CMOS fabricates inverting NAND gates most efficiently (4 transistors each), construct both Sum = A ⊕ B and Carry = A · B using exclusively NAND gates.',
        steps: [
          {
            expression: 'N₁ = NAND(A, B) = (A · B)′',
            explanation: 'One shared NAND gate computes the complement of Carry immediately.',
          },
          {
            expression: 'Carry = NAND(N₁, N₁) = A · B',
            explanation: 'Tying both inputs of a second NAND gate together inverts N₁ back to A · B (2 gates total for Carry).',
          },
          {
            expression: 'N₂ = NAND(A, N₁),  N₃ = NAND(B, N₁)  ⇒  Sum = NAND(N₂, N₃) = A ⊕ B',
            explanation: 'By De Morgan’s law, (A·(AB)′)′ · (B·(AB)′)′ complemented equals AB′ + A′B—yielding a complete Half-Adder in just 5 NAND gates (20 transistors).',
          },
        ],
        takeaway: 'Because {NAND} is functionally complete (Post’s lattice theorem), an entire CPU ALU can be built by tiling one physical transistor topology.',
      },
      insightCallout:
        'Why is it called a "Half"-Adder? Because it can only add two bits (A and B). Once you move to the twos column or fours column, you might also have a Carry-In coming from the column to your right!',
      professorNote: {
        title: 'Boolean Algebra to Carry-Lookahead & Parallel-Prefix Trees',
        formula: 'G_i = A_i · B_i,   P_i = A_i ⊕ B_i   ⇒   C_{i+1} = G_i + P_i · C_i',
        body: 'In a naive 64-bit ripple-carry adder, critical-path delay scales linearly as O(n) while waiting for carries to traverse 64 full-adders. Expressing carries via Generate (G_i) and Propagate (P_i) signals turns carry computation into an associative prefix operator—allowing Kogge–Stone or Brent–Kung parallel-prefix adders to sum 64 bits in just log₂(64) = 6 logic levels.',
        dimensionalOrEngineeringNote:
          'Physical reality: Real CMOS gates do not switch instantaneously—dynamic switching energy scales as E_dyn = α C_L V_DD² and delay as t_pd ∝ C_L V_DD / I_on, creating the fundamental power-delay-area trade-off of VLSI design.',
      },
    },
    {
      id: 'ce-s5',
      phase: 'Mastery Challenge',
      title: 'Scaling Up to a 64-Bit CPU',
      prompt:
        'Suppose you want to add two 8-bit numbers inside a processor. Column 0 (the ones place) can use a Half-Adder. Why must Columns 1 through 7 use a Full-Adder instead?',
      quiz: {
        prompt: 'What third input must a Full-Adder accept that a Half-Adder lacks?',
        allowRetry: true,
        options: [
          {
            id: 'clock',
            label: 'A clock pulse input to tell the gates when to add.',
            isCorrect: false,
            feedback:
              'Adders are combinational circuits—voltage propagates straight through without waiting for a clock signal (though registers around them use clocks).',
          },
          {
            id: 'carry-in',
            label: 'A Carry-In bit from the previous column, so it can sum three bits (A + B + Cin).',
            isCorrect: true,
            feedback:
              'Exactly! By chaining two Half-Adders and an OR gate into a Full-Adder, carries ripple cleanly across 8, 32, or 64 bits.',
          },
          {
            id: 'sign-bit',
            label: 'A negative sign wire so it knows whether to subtract.',
            isCorrect: false,
            feedback:
              'Clever thought—in two’s complement arithmetic, the exact same Full-Adder chain actually handles negative numbers and subtraction automatically by inverting B and setting initial Cin = 1!',
          },
          {
            id: 'power',
            label: 'A higher voltage supply to represent bigger powers of two.',
            isCorrect: false,
            feedback:
              'Every bit column uses the exact same voltage levels (e.g. 0V and 0.8V). Positional weight (2¹, 2², 2³) comes from wire position, not stronger voltage.',
          },
        ],
      },
      professorNote: {
        title: 'From Half-Adder to Full-Adder',
        formula: 'Sum = (A ⊕ B) ⊕ Cin,   Cout = (A · B) + (Cin · (A ⊕ B))',
        body: 'Two Half-Adders plus one OR gate build a Full-Adder. High-speed CPUs go one step further with Carry-Lookahead Adders, computing carries in parallel in O(log n) gate depth instead of waiting for a linear ripple.',
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'ee',
      targetConcept: 'Transistor Switches & Voltage Levels',
      bridgeTitle: 'Electrical Physics Makes Logic Real',
      explanation:
        'Each 1 and 0 in our Half-Adder is physically a voltage rail controlled by silicon MOSFET switches obeying Ohm’s law and capacitance.',
      targetLessonId: 'ee-ohms-law',
    },
    {
      targetSubjectId: 'cs',
      targetConcept: 'Binary Search & Address Indexing',
      bridgeTitle: 'Hardware ALU Executes Every Algorithm',
      explanation:
        'Every time binary search computes mid = (low + high) / 2, the CPU’s chained adders and bit-shifters perform that arithmetic in a single nanosecond.',
      targetLessonId: 'cs-binary-search',
    },
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Covalent Silicon Lattices',
      bridgeTitle: 'Group-14 Bonding Built the Silicon Age',
      explanation:
        'Silicon’s 4 valence electrons form ultra-pure covalent crystals whose conductivity can be precisely doped to craft billions of transistors.',
      targetLessonId: 'chem-bonding',
    },
  ],
};
