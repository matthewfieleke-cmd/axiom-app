import { buildMathCourseLesson } from './lessonFactory';
import type { Lesson } from '../../types/curriculum';

export const MODULE_5_LESSONS: Lesson[] = [
  // M5.1
  buildMathCourseLesson({
    id: 'math-c-5-1',
    courseCode: 'M5.1',
    unitId: 'math-m5',
    title: 'From Number Patterns to General Rules',
    centralQuestion: 'How do you find the 100th step of a growing pattern without drawing all 100 figures?',
    observableOutcome: 'Describe a growing pattern in plain language and translate it into an explicit rule linking step number n to output.',
    interactionSummary: 'Inspect a pattern table and adjust step growth and starting amount to match the sequence.',
    prerequisiteIds: ['math-c-1-6', 'math-c-1-8'],
    prerequisites: ['Multiplication', 'Order of operations'],
    standardsTag: 'CCSS 6.EE.C.9',
    tryFirst: {
      title: 'Matchstick Squares in a Row',
      prompt: 'One square takes 4 sticks. Two joined squares take 7 sticks. Three joined squares take 10 sticks. How many sticks are needed for 10 joined squares?',
      quiz: {
        prompt: 'Sticks needed for 10 joined squares:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '40 sticks (4 × 10)',
            isCorrect: false,
            feedback: '40 ignores the shared walls! Each new square after the first only adds 3 sticks, not 4.',
          },
          {
            id: 'b',
            label: '31 sticks (1 + 3 × 10)',
            isCorrect: true,
            feedback: 'Right! Start with 1 left vertical stick, then add 3 sticks for every square: 1 + 3(10) = 31.',
          },
          {
            id: 'c',
            label: '30 sticks (3 × 10)',
            isCorrect: false,
            feedback: 'Almost! 3 × 10 gives the 3 sticks per square, but you still need 1 extra stick to close the far left edge.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'See What Changes and What Stays Fixed',
      prompt: 'Adjust the growth per step and the starting constant. Watch how the input–output table jumps cleanly by the same step each time.',
      widget: {
        type: 'math-linear-lab',
        mode: 'pattern-table',
        initialM: 3,
        initialB: 1,
        xLabel: 'n (squares)',
        yLabel: 'sticks',
        promptHint: 'Check n = 1, 2, 3, 4: each step adds 3, with a fixed +1 starter.',
      },
    },
    whyItWorks: {
      title: 'Recursive vs. Explicit Rules',
      prompt: 'Saying "add 3 each time" (recursive) tells you how to get the next term, but reaching step 100 is slow. Seeing the structure—"1 fixed stick plus 3 sticks for each of the n squares"—gives the explicit rule 3n + 1, which jumps straight to any n.',
      formulaReveal: {
        equation: 'sticks(n) = 3n + 1',
        caption: 'Constant rate of growth (3 per step) × step number (n) + starting base (1).',
      },
      workedExample: {
        title: 'Two Equivalent Ways to See 3n + 1',
        problem: 'Verify that "4 for the first square + 3 for each remaining square" equals 3n + 1.',
        steps: [
          { expression: '4 + 3(n − 1)', explanation: 'First square uses 4; the other (n − 1) squares use 3 each.' },
          { expression: '= 4 + 3n − 3 = 3n + 1', explanation: 'Different visual groupings produce the exact same rule!' },
        ],
        takeaway: 'Structure in a picture directly reveals the algebraic rule.',
      },
      goDeeper: {
        title: 'Arithmetic Sequences',
        formula: 'aₙ = a₁ + (n − 1)d',
        body: 'Any sequence with a constant difference d between consecutive terms is an arithmetic sequence. Its explicit formula is always linear in n.',
      },
    },
    yourTurn: {
      title: 'Jump to the 50th Term',
      prompt: 'A staircase pattern starts with 5 tiles on step 1, 9 tiles on step 2, and 13 tiles on step 3. How many tiles are on step 50?',
      mathInput: {
        prompt: 'Tiles on step 50:',
        placeholder: 'e.g. 201',
        acceptedAnswers: ['201'],
        misconceptions: [
          { match: '200', feedback: '4 × 50 = 200 misses the +1 constant! Check step 1: 4(1) + 1 = 5.' },
          { match: '250', feedback: '5 × 50 assumes it grows by 5 each step, but 5 → 9 → 13 grows by 4 each step.' },
        ],
        hint: 'Growth per step is 4. Test 4n + 1 on n = 1, 2, 3, then plug in n = 50.',
        fallbackFeedback: 'Rule is 4n + 1. Substitute n = 50.',
        successFeedback: '201 tiles! 4(50) + 1 = 201—no drawing 50 staircases needed.',
      },
    },
    applyIt: {
      title: 'Write the General Rule',
      prompt: 'A row of hexagons joined edge-to-edge takes 6 sticks for 1 hexagon, 11 for 2, and 16 for 3. Write an algebraic expression using x for the number of sticks in x joined hexagons.',
      mathInput: {
        prompt: 'Expression for x hexagons:',
        placeholder: 'e.g. 5x + 1',
        acceptedAnswers: ['5x+1', '1+5x', '6+5(x-1)'],
        mode: 'algebraic',
        misconceptions: [
          { match: '6x', feedback: '6x counts shared walls twice. Going from 1 to 2 hexagons adds 5 sticks, not 6.' },
          { match: '5x', feedback: 'Close! Check x = 1: 5(1) = 5, which is 1 stick short of 6.' },
        ],
        hint: 'Each added hexagon adds 5 sticks, plus 1 fixed starting stick.',
        fallbackFeedback: 'Test your expression at x = 1 (should give 6) and x = 2 (should give 11).',
        successFeedback: '5x + 1 (or equivalent 6 + 5(x − 1))! Both describe the exact same structure.',
        keypad: ['x', '+', '−', '(', ')'],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'O(1) Closed-Form Formulas vs. Loops',
        bridgeTitle: 'Replacing a Loop With One Equation',
        explanation: 'An explicit formula computes the millionth term in one step instead of looping a million times.',
      },
    ],
  }),

  // M5.2
  buildMathCourseLesson({
    id: 'math-c-5-2',
    courseCode: 'M5.2',
    unitId: 'math-m5',
    title: 'Variables: Unknowns, Quantities, and Parameters',
    centralQuestion: 'Does the letter x always mean "a secret number waiting to be found," or can it play other roles?',
    observableOutcome: 'Distinguish a variable as a specific unknown, a varying quantity, or a general parameter, and translate verbal relationships into algebraic expressions.',
    interactionSummary: 'Vary x dynamically on an expression evaluator to see an expression change value without being "solved."',
    prerequisiteIds: ['math-c-5-1', 'math-c-4-3'],
    prerequisites: ['Pattern rules', 'Signed arithmetic'],
    standardsTag: 'CCSS 6.EE.A.2',
    tryFirst: {
      title: 'What Is a Variable Doing Here?',
      prompt: 'Consider the formula d = 60t for a train moving at 60 km/h. What role does t play?',
      quiz: {
        prompt: 'Choose the best description of t in d = 60t:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 't is a secret fixed number we must solve for',
            isCorrect: false,
            feedback: 'There is no single value of t here—t can be 0.5 hours, 2 hours, or 4 hours, and d changes right alongside it.',
          },
          {
            id: 'b',
            label: 't is a changing quantity (input) that determines distance d',
            isCorrect: true,
            feedback: 'Yes! Here t varies freely over time, and the formula links every time t to its matching distance d.',
          },
          {
            id: 'c',
            label: 't is an abbreviation for the word "train"',
            isCorrect: false,
            feedback: 'Variables always stand for numbers (like "number of hours"), never objects themselves.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Test How Expressions Respond to x',
      prompt: 'Slide x across different values and observe how 2x + 3 changes smoothly. Notice that 2x means 2 · x (multiplication), not a two-digit number!',
      widget: {
        type: 'math-balance-scale',
        mode: 'expression',
        a: 2,
        b: 3,
        c: 0,
        variableSymbol: 'x',
        promptHint: 'Plug in x = 0, x = 4, and x = −2 to watch the expression evaluate.',
      },
    },
    whyItWorks: {
      title: 'Three Roles for Letters in Mathematics',
      prompt: 'Symbols aren’t magic—they save breath and expose structure. A letter can be: (1) a specific unknown in an equation (x + 5 = 12), (2) a varying input/output (d = 60t), or (3) a general identity true for every number (a + b = b + a).',
      formulaReveal: {
        equation: '2x + 3   means   (2 × x) + 3',
        caption: 'A variable always represents a numerical quantity, never a label or unit.',
      },
      workedExample: {
        title: 'Translating Carefully',
        problem: 'A streaming plan costs $8 per month plus a one-time $15 setup fee. Write the total cost for x months.',
        steps: [
          { expression: 'Define x = number of months', explanation: 'Always state the numerical quantity and unit.' },
          { expression: 'Monthly part: 8x', explanation: '$8 for each of x months.' },
          { expression: 'Total cost: 8x + 15', explanation: 'Add the one-time $15 fee (not multiplied by x).' },
        ],
        takeaway: 'Ask "does this amount repeat with x, or happen once?" before writing an expression.',
      },
      goDeeper: {
        title: 'The "Students and Professors" Trap',
        formula: 'S = 6P  (NOT 6S = P)',
        body: 'For "there are 6 times as many students as professors," many people accidentally write 6S = P by reading word-for-word. Plug in P = 10: you need S = 60, which means S = 6P!',
      },
    },
    yourTurn: {
      title: 'Evaluate With a Negative Input',
      prompt: 'Evaluate the expression 3x − 7 when x = −2.',
      mathInput: {
        prompt: '3(−2) − 7 =',
        placeholder: 'e.g. -13',
        acceptedAnswers: ['-13'],
        misconceptions: [
          { match: '-1', feedback: 'Check the sign: 3(−2) = −6, and −6 − 7 moves 7 more units left to −13.' },
          { match: '1', feedback: '3(−2) is −6, not +6.' },
        ],
        hint: 'Multiply 3 × (−2) = −6 first, then subtract 7.',
        fallbackFeedback: 'Substitute −2 for x: 3 × (−2) − 7 = −6 − 7.',
        successFeedback: '−13! Always wrap negative substitutions in parentheses to protect the sign.',
        keypad: ['−'],
      },
    },
    applyIt: {
      title: 'Write an Expression for Change Due',
      prompt: 'You pay with a $50 bill for x notebooks that cost $4 each. Write an expression for the change you receive (in dollars).',
      mathInput: {
        prompt: 'Change received:',
        placeholder: 'e.g. 50 - 4x',
        acceptedAnswers: ['50-4x', '-4x+50'],
        mode: 'algebraic',
        misconceptions: [
          { match: '4x-50', feedback: '4x − 50 subtracts $50 from the cost—that gives a negative number when you buy 3 notebooks! Start with 50 and subtract 4x.' },
        ],
        hint: 'Start with $50 and subtract the cost of x notebooks (4x).',
        fallbackFeedback: 'Test x = 2: 2 notebooks cost $8, so your change should be $42.',
        successFeedback: '50 − 4x! Testing a concrete value like x = 2 immediately confirms the order of subtraction.',
        keypad: ['x', '+', '−'],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Physical Formulas & Parameters',
        bridgeTitle: 'Every Law of Nature Uses Variables',
        explanation: 'In F = ma, m is often a fixed parameter of an object while a and F vary together.',
      },
    ],
  }),

  // M5.3
  buildMathCourseLesson({
    id: 'math-c-5-3',
    courseCode: 'M5.3',
    unitId: 'math-m5',
    title: 'Equality as Balance, Not an Answer Command',
    centralQuestion: 'Why does "=" mean "same value on both sides" rather than "compute the answer next"?',
    observableOutcome: 'Maintain equality by applying identical operations to both sides of a balance equation and recognize equivalent equations.',
    interactionSummary: 'Perform symmetric operations on a live balance scale to keep both pans level while isolating x.',
    prerequisiteIds: ['math-c-5-2'],
    prerequisites: ['Variables & expressions'],
    standardsTag: 'CCSS 6.EE.B.5 · 6.EE.B.7',
    tryFirst: {
      title: 'What Goes in the Box?',
      prompt: 'Fill in the missing number so the equation is true:\n8 + 4 = □ + 5',
      quiz: {
        prompt: 'What number makes 8 + 4 = □ + 5 true?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '12',
            isCorrect: false,
            feedback: '12 is 8 + 4, which treats "=" as "put the answer here." Look at the whole right side: 12 + 5 = 17 ≠ 12.',
          },
          {
            id: 'b',
            label: '7',
            isCorrect: true,
            feedback: 'Yes! Both sides equal 12: 8 + 4 = 12 and 7 + 5 = 12. The equals sign balances both sides.',
          },
          {
            id: 'c',
            label: '17',
            isCorrect: false,
            feedback: 'Adding 8 + 4 + 5 gives 17, but 5 is already on the right side of the scale.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Keep the Scale Level',
      prompt: 'Remove the same constant blocks from both pans, then split both pans into equal groups. Notice that any symmetric action preserves the exact same solution for x.',
      widget: {
        type: 'math-balance-scale',
        mode: 'equation',
        a: 2,
        b: 5,
        c: 13,
        variableSymbol: 'x',
        promptHint: 'Subtract 5 from both pans, then divide both pans by 2.',
      },
    },
    whyItWorks: {
      title: 'Why "Do the Same to Both Sides" Works',
      prompt: 'An equation states that two expressions name the exact same number. If A = B, then A − 5 = B − 5 and A/2 = B/2 must also be equal—just like removing 5 identical weights from both sides of a level scale keeps it level.',
      formulaReveal: {
        equation: 'If A = B,  then  A ± k = B ± k  and  A · k = B · k',
        caption: 'Preserve equality step by step until x stands alone.',
      },
      workedExample: {
        title: 'Keeping Balance',
        problem: 'Solve x + 9 = 4 and verify.',
        steps: [
          { expression: 'x + 9 − 9 = 4 − 9', explanation: 'Subtract 9 from both sides to undo +9.' },
          { expression: 'x = −5', explanation: 'Simplify both sides.' },
          { expression: 'Check: (−5) + 9 = 4 ✓', explanation: 'Substituting back proves both sides truly balance.' },
        ],
        takeaway: 'Every solution can be checked directly by substituting it back into the original equation.',
      },
      goDeeper: {
        title: 'Avoid the "Running Equals" Mistake',
        formula: '8 + 4 = 12,  then  12 − 5 = 7   (NOT  8 + 4 = 12 − 5 = 7)',
        body: 'Writing 8 + 4 = 12 − 5 = 7 is false because 8 + 4 ≠ 12 − 5. Keep every "=" sign strictly truthful.',
      },
    },
    yourTurn: {
      title: 'Balance One Step',
      prompt: 'Find the value of x that makes x − 14 = 19 true.',
      mathInput: {
        prompt: 'x =',
        placeholder: 'e.g. 33',
        acceptedAnswers: ['33', 'x=33'],
        misconceptions: [
          { match: '5', feedback: 'Check x = 5: 5 − 14 = −9, not 19. To undo −14, add 14 to both sides.' },
        ],
        hint: 'Add 14 to both sides of the equation.',
        fallbackFeedback: 'Compute 19 + 14 and check by plugging back into x − 14 = 19.',
        successFeedback: 'x = 33! Check: 33 − 14 = 19.',
      },
    },
    applyIt: {
      title: 'Same Value, Different Arrangement',
      prompt: 'Without multiplying out 37 × 19, find the number □ that balances:\n37 × 19 = 37 × 20 − □',
      mathInput: {
        prompt: 'Missing number □:',
        placeholder: 'e.g. 37',
        acceptedAnswers: ['37'],
        misconceptions: [
          { match: '1', feedback: '20 is 1 more than 19, which means 37 × 20 has 1 extra group of 37—not 1 single unit!' },
        ],
        hint: '19 groups of 37 is 20 groups of 37 minus how many 37s?',
        fallbackFeedback: 'Compare 19 copies of 37 with 20 copies of 37.',
        successFeedback: '37! Relational thinking lets you balance expressions structurally without brute-force arithmetic.',
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Balanced Chemical Equations',
        bridgeTitle: 'Conservation of Atoms on Both Sides',
        explanation: 'Balancing a chemical reaction obeys the exact same principle: every atom on the left must appear on the right.',
      },
    ],
  }),

  // M5.4
  buildMathCourseLesson({
    id: 'math-c-5-4',
    courseCode: 'M5.4',
    unitId: 'math-m5',
    title: 'Building and Simplifying Equivalent Expressions',
    centralQuestion: 'Why can you combine 3x + 5x into 8x, yet 3x + 5 cannot become 8x?',
    observableOutcome: 'Identify like terms and rewrite algebraic expressions into simpler equivalent forms, verifying equivalence by testing values.',
    interactionSummary: 'Compare expressions as x varies to see when two expressions always produce identical outputs.',
    prerequisiteIds: ['math-c-5-2', 'math-c-5-3'],
    prerequisites: ['Variables', 'Equality as balance'],
    standardsTag: 'CCSS 6.EE.A.3 · 7.EE.A.1',
    tryFirst: {
      title: 'Test a Common Shortcut',
      prompt: 'Someone simplifies 3x + 5 into 8x. Plug in x = 2 to test whether 3x + 5 and 8x are equivalent.',
      quiz: {
        prompt: 'What happens at x = 2?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '3(2) + 5 = 11, while 8(2) = 16—so they are NOT equivalent',
            isCorrect: true,
            feedback: 'Exactly! 3x counts three copies of x, while 5 counts five single units. Different units cannot be merged into 8 copies of x.',
          },
          {
            id: 'b',
            label: 'Both equal 16, so they are equivalent',
            isCorrect: false,
            feedback: 'Compute carefully: 3 × 2 = 6, and 6 + 5 = 11, whereas 8 × 2 = 16.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Check Equivalence Across Values',
      prompt: 'Inspect how 4x + 2x behaves identically to 6x for every value of x—both count copies of the exact same unknown length x.',
      widget: {
        type: 'math-balance-scale',
        mode: 'expression',
        a: 6,
        b: 2,
        c: 0,
        variableSymbol: 'x',
        promptHint: 'Vary x: 4x + 2 + 2x always equals 6x + 2.',
      },
    },
    whyItWorks: {
      title: 'Like Terms Share the Same Unit',
      prompt: 'Just as 3 meters + 5 meters = 8 meters (while 3 meters + 5 kilograms stays separate), 3x + 5x = (3 + 5)x = 8x because both count copies of x. Likewise, x² and x have different units (area vs. length) and stay separate.',
      formulaReveal: {
        equation: 'ax + bx = (a + b)x',
        caption: 'Combining like terms is simply the distributive property in reverse.',
      },
      workedExample: {
        title: 'Grouping Terms With Their Signs',
        problem: 'Simplify 7x − 4 − 2x + 9.',
        steps: [
          { expression: '(7x − 2x) + (−4 + 9)', explanation: 'Keep each sign attached to the term right after it.' },
          { expression: '5x + 5', explanation: 'Combine x-terms and constant terms separately.' },
          { expression: 'Check at x = 3: 21 − 4 − 6 + 9 = 20 and 5(3) + 5 = 20 ✓', explanation: 'One quick number check catches sign errors.' },
        ],
        takeaway: 'Every term owns the + or − sign directly to its left.',
      },
      goDeeper: {
        title: 'Equivalence Means Agreement Everywhere',
        formula: 'f(x) ≡ g(x)  iff  f(x) = g(x) for all x in the domain',
        body: 'Two expressions can accidentally match at one point (3x + 5 and 8x both equal 8 at x = 1!) and still not be equivalent. Always check with structural laws—or test at least two different values.',
      },
    },
    yourTurn: {
      title: 'Simplify the Expression',
      prompt: 'Combine like terms to simplify: 6x + 3 − 2x + 5.',
      mathInput: {
        prompt: 'Simplified expression:',
        placeholder: 'e.g. 4x + 8',
        acceptedAnswers: ['4x+8', '8+4x'],
        mode: 'algebraic',
        misconceptions: [
          { match: '8x+8', feedback: 'Notice the minus sign in front of 2x: 6x − 2x = 4x, not 8x.' },
          { match: '12x', feedback: '4x and 8 are unlike terms—keep them separate as 4x + 8.' },
        ],
        hint: 'Group (6x − 2x) and (3 + 5).',
        fallbackFeedback: 'Combine the x-terms (6x − 2x) and the constants (3 + 5) separately.',
        successFeedback: '4x + 8! Clean and equivalent for every value of x.',
        keypad: ['x', '+', '−'],
      },
    },
    applyIt: {
      title: 'Perimeter of a Labeled Rectangle',
      prompt: 'A rectangular frame has width x and length (2x + 3). Write a simplified expression for its total perimeter.',
      mathInput: {
        prompt: 'Perimeter expression:',
        placeholder: 'e.g. 6x + 6',
        acceptedAnswers: ['6x+6', '6+6x', '2(3x+3)'],
        mode: 'algebraic',
        misconceptions: [
          { match: '3x+3', feedback: '3x + 3 is only half the perimeter (one width + one length). A rectangle has 4 sides!' },
          { match: '6x+3', feedback: 'Remember both lengths contribute +3, so +3 + 3 = +6.' },
        ],
        hint: 'Add all four sides: x + (2x + 3) + x + (2x + 3).',
        fallbackFeedback: 'Sum 2 widths (2x) and 2 lengths (4x + 6).',
        successFeedback: '6x + 6! Notice how cleanly all four sides condense.',
        keypad: ['x', '+', '−'],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Series Resistors in Circuits',
        bridgeTitle: 'Combining Identical Components',
        explanation: 'Three identical resistors of value R plus a 10 Ω resistor in series have total resistance 3R + 10 Ω.',
        targetLessonId: 'ee-ohms-law',
      },
    ],
  }),

  // M5.5
  buildMathCourseLesson({
    id: 'math-c-5-5',
    courseCode: 'M5.5',
    unitId: 'math-m5',
    title: 'The Distributive Property via Area Models',
    centralQuestion: 'Why does a(b + c) equal ab + ac—and why must you multiply every term inside the parentheses?',
    observableOutcome: 'Expand and factor linear expressions using the distributive property, grounded in partitioned rectangle area.',
    interactionSummary: 'Partition a rectangle of height a and split width (x + b) into two sub-areas to see a(x + b) = ax + ab.',
    prerequisiteIds: ['math-c-5-4', 'math-c-1-6'],
    prerequisites: ['Equivalent expressions', 'Area model of multiplication'],
    standardsTag: 'CCSS 6.EE.A.3 · 7.EE.A.1',
    tryFirst: {
      title: 'Spot the Missing Piece',
      prompt: 'A student rewrites 4(x + 3) as 4x + 3. Test x = 5: what is 4(5 + 3) vs. 4(5) + 3?',
      quiz: {
        prompt: 'What went wrong in 4(x + 3) → 4x + 3?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Nothing—they both equal 23',
            isCorrect: false,
            feedback: '4(5 + 3) = 4 × 8 = 32, whereas 4(5) + 3 = 23. Something is missing!',
          },
          {
            id: 'b',
            label: 'The 4 multiplied x but forgot to multiply the 3; it should be 4x + 12',
            isCorrect: true,
            feedback: 'Exactly! Four copies of (x + 3) means four x’s AND four 3’s = 4x + 12. At x = 5, 4(5) + 12 = 32 ✓.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Split the Rectangle',
      prompt: 'Adjust the outer factor and inner terms in the area box. Watch how the total rectangle is the sum of two side-by-side rectangles: height × first part + height × second part.',
      widget: {
        type: 'math-balance-scale',
        mode: 'distributive',
        a: 4,
        b: 3,
        c: 0,
        variableSymbol: 'x',
        promptHint: 'Verify that a(x + b) = ax + ab matches the two colored sub-rectangles.',
      },
    },
    whyItWorks: {
      title: 'Expanding and Factoring Are Reverse Directions',
      prompt: 'Reading a(b + c) = ab + ac left-to-right is expanding (multiplying out). Reading right-to-left is factoring (pulling out a shared common factor). The same rule works with subtraction and negative outer factors: −2(x − 5) = −2x + 10.',
      formulaReveal: {
        equation: 'a(b + c) = ab + ac',
        caption: 'One rectangle of width (b + c) equals two rectangles of widths b and c.',
      },
      workedExample: {
        title: 'Distributing a Negative',
        problem: 'Expand −3(2x − 4).',
        steps: [
          { expression: '(−3)(2x) + (−3)(−4)', explanation: 'Multiply −3 by both terms inside, keeping the minus sign on −4.' },
          { expression: '−6x + 12', explanation: 'Negative × negative turns the second term into +12.' },
        ],
        takeaway: 'Every term inside the parentheses gets multiplied by the outside factor—signs included.',
      },
      goDeeper: {
        title: 'Why Mental Arithmetic Loves Distribution',
        formula: '7 × 98 = 7(100 − 2) = 700 − 14 = 686',
        body: 'The distributive property is the single bridge connecting addition and multiplication across all of arithmetic, polynomials, and matrix algebra.',
      },
    },
    yourTurn: {
      title: 'Expand and Simplify',
      prompt: 'Expand 3(2x + 5) − 4 and combine like terms.',
      mathInput: {
        prompt: 'Simplified expression:',
        placeholder: 'e.g. 6x + 11',
        acceptedAnswers: ['6x+11', '11+6x'],
        mode: 'algebraic',
        misconceptions: [
          { match: '6x+1', feedback: 'You forgot to multiply 3 × 5 = 15 before subtracting 4!' },
          { match: '6x+15', feedback: 'Don’t forget the −4 at the end: 15 − 4 = 11.' },
        ],
        hint: 'First expand 3(2x + 5) = 6x + 15, then subtract 4.',
        fallbackFeedback: '3 × 2x = 6x and 3 × 5 = 15; then 15 − 4 = 11.',
        successFeedback: '6x + 11! Clean distribution and simplification.',
        keypad: ['x', '+', '−'],
      },
    },
    applyIt: {
      title: 'Distribute a Negative Factor',
      prompt: 'Write an equivalent expanded expression for 10 − 2(x − 3).',
      mathInput: {
        prompt: 'Expanded expression:',
        placeholder: 'e.g. 16 - 2x',
        acceptedAnswers: ['16-2x', '-2x+16'],
        mode: 'algebraic',
        misconceptions: [
          { match: '4-2x', feedback: 'Watch the double negative! −2 × (−3) = +6, so 10 + 6 = 16, not 10 − 6 = 4.' },
          { match: '8x-24', feedback: 'Never subtract 10 − 2 before multiplying! Multiplication by −2 binds before subtraction.' },
        ],
        hint: 'Distribute −2 across (x − 3) to get −2x + 6, then add 10.',
        fallbackFeedback: '10 − 2x + 6 = 16 − 2x.',
        successFeedback: '16 − 2x! Catching both order-of-operations and (−2)(−3) = +6 is real algebraic fluency.',
        keypad: ['x', '+', '−'],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Work Done Over Combined Displacements',
        bridgeTitle: 'F(d₁ + d₂) = Fd₁ + Fd₂',
        explanation: 'Constant force times total distance equals the sum of work done over each segment—physics relies on distributivity.',
      },
    ],
  }),

  // M5.6
  buildMathCourseLesson({
    id: 'math-c-5-6',
    courseCode: 'M5.6',
    unitId: 'math-m5',
    title: 'Solving One- and Two-Step Equations',
    centralQuestion: 'Why do we undo addition/subtraction before multiplication/division when isolating x?',
    observableOutcome: 'Solve linear equations of the form ax + b = c and a(x + b) = c using inverse operations and verify every solution.',
    interactionSummary: 'Unwrap a two-step equation on the balance scale in reverse order of operations.',
    prerequisiteIds: ['math-c-5-3', 'math-c-5-5'],
    prerequisites: ['Equality as balance', 'Distributive property'],
    standardsTag: 'CCSS 7.EE.B.4',
    tryFirst: {
      title: 'Unwrapping a Gift',
      prompt: 'To build 3x + 4 from x, you first multiply by 3, then add 4. If 3x + 4 = 19, what is the cleanest first step to unwrap x?',
      quiz: {
        prompt: 'Best first step on 3x + 4 = 19:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Subtract 4 from both sides to get 3x = 15',
            isCorrect: true,
            feedback: 'Yes! You undo the outermost operation (+4) first, just like taking off shoes before socks.',
          },
          {
            id: 'b',
            label: 'Divide only 3x and 19 by 3 to get x + 4 = 19/3',
            isCorrect: false,
            feedback: 'If you divide both sides by 3, you must divide the entire left side—including the 4 (giving x + 4/3 = 19/3). Subtracting 4 first avoids fractions.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Unwrap on the Balance Scale',
      prompt: 'Use the scale controls to undo the constant term first, then divide out the coefficient to isolate a single x.',
      widget: {
        type: 'math-balance-scale',
        mode: 'equation',
        a: 3,
        b: 4,
        c: 19,
        variableSymbol: 'x',
        promptHint: 'Step 1: −4 from both sides. Step 2: ÷3 on both sides.',
      },
    },
    whyItWorks: {
      title: 'Inverse Operations in Reverse Order',
      prompt: 'Solving an equation reverses the story of how the expression was built. Whatever happened to x last gets undone first. Always verify your answer by substituting back into the original equation.',
      formulaReveal: {
        equation: 'ax + b = c  ⇒  ax = c − b  ⇒  x = (c − b) / a',
        caption: 'Undo outer addition/subtraction, then undo multiplication/division.',
      },
      workedExample: {
        title: 'Two Ways to Solve 2(x − 3) = 14',
        problem: 'Solve 2(x − 3) = 14.',
        steps: [
          { expression: 'Way 1 (divide first): x − 3 = 7  ⇒  x = 10', explanation: 'Here ×2 is the outermost operation, so dividing by 2 first is super clean.' },
          { expression: 'Way 2 (distribute): 2x − 6 = 14  ⇒  2x = 20  ⇒  x = 10', explanation: 'Distributing first reaches the exact same answer.' },
          { expression: 'Check: 2(10 − 3) = 2(7) = 14 ✓', explanation: 'Always verify.' },
        ],
        takeaway: 'Choose whichever valid balance move keeps the numbers simplest.',
      },
      goDeeper: {
        title: 'Why Dividing Only One Term Breaks Balance',
        formula: '(3x + 4) / 3 = x + 4/3  ≠  x + 4',
        body: 'Because division distributes over addition, dividing an entire side of an equation divides every term on that side.',
      },
    },
    yourTurn: {
      title: 'Solve a Two-Step Equation',
      prompt: 'Solve for x: 5x − 8 = 27.',
      mathInput: {
        prompt: 'x =',
        placeholder: 'e.g. 7',
        acceptedAnswers: ['7', 'x=7'],
        misconceptions: [
          { match: '3.8', feedback: 'You subtracted 8 instead of adding 8. Undo −8 by adding 8 to both sides: 27 + 8 = 35.' },
        ],
        hint: 'Add 8 to both sides (5x = 35), then divide by 5.',
        fallbackFeedback: '5x = 27 + 8 = 35, so x = 35 ÷ 5.',
        successFeedback: 'x = 7! Check: 5(7) − 8 = 35 − 8 = 27.',
      },
    },
    applyIt: {
      title: 'Temperature Conversion Backwards',
      prompt: 'Celsius C and Fahrenheit F are linked by F = (9/5)C + 32. What Celsius temperature corresponds to F = 68 °F?',
      mathInput: {
        prompt: 'Celsius temperature C:',
        placeholder: 'e.g. 20',
        unitSuffix: '°C',
        acceptedAnswers: ['20', 'C=20'],
        misconceptions: [
          { match: '36', feedback: '36 is 68 − 32. Don’t forget to undo the 9/5 by multiplying by 5/9!' },
        ],
        hint: 'First subtract 32 from 68 to get 36, then solve (9/5)C = 36.',
        fallbackFeedback: '36 × 5 ÷ 9 = 20.',
        successFeedback: '20 °C (comfortable room temperature)! Solving an equation flips any scientific formula around to find the input.',
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Solving V = IR for Unknown Current or Resistance',
        bridgeTitle: 'Rearranging Circuit Equations',
        explanation: 'Using V = IR to find the resistor needed for a safe LED current is a direct application of solving linear equations.',
        targetLessonId: 'exp-ee-led-circuit',
      },
    ],
  }),

  // M5.7
  buildMathCourseLesson({
    id: 'math-c-5-7',
    courseCode: 'M5.7',
    unitId: 'math-m5',
    title: 'Variables on Both Sides and Modeling Problems',
    centralQuestion: 'When two plans or processes both depend on x, how do you find the exact break-even point where they meet?',
    observableOutcome: 'Solve linear equations with variables on both sides and recognize equations with one solution, no solution, or infinitely many solutions.',
    interactionSummary: 'Collect variable terms onto one side of a balance equation and interpret the break-even value.',
    prerequisiteIds: ['math-c-5-6'],
    prerequisites: ['Two-step equations', 'Distributive property'],
    standardsTag: 'CCSS 8.EE.C.7',
    tryFirst: {
      title: 'Two Gym Memberships',
      prompt: 'Plan A charges $30 signup + $20/month. Plan B charges $0 signup + $25/month. After how many months do both plans cost the exact same total?',
      quiz: {
        prompt: 'Break-even month:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '6 months',
            isCorrect: true,
            feedback: 'Yes! Plan B costs $5 more per month, so it catches up to Plan A’s $30 head start in 30 ÷ 5 = 6 months (both cost $150).',
          },
          {
            id: 'b',
            label: '5 months',
            isCorrect: false,
            feedback: 'At 5 months, Plan A is $130 and Plan B is $125—still $5 apart.',
          },
          {
            id: 'c',
            label: '1.5 months',
            isCorrect: false,
            feedback: 'You divided $30 by $20 instead of by the $5/month difference between plans.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Remove Matching x’s From Both Sides',
      prompt: 'When x appears on both pans, subtracting the smaller x-group from both sides collapses the problem into a familiar two-step equation.',
      widget: {
        type: 'math-balance-scale',
        mode: 'equation',
        a: 4,
        b: 6,
        c: 26,
        variableSymbol: 'x',
        promptHint: 'After subtracting 2x from both sides of 6x + 6 = 2x + 26, you get 4x + 6 = 26.',
      },
    },
    whyItWorks: {
      title: 'Three Possible Outcomes',
      prompt: 'Collecting x on one side reduces any linear equation to one of three clean cases: (1) a unique solution like x = 6, (2) a false statement like 3 = 7 meaning NO solution (parallel lines that never meet), or (3) a true identity like 5 = 5 meaning EVERY x works.',
      formulaReveal: {
        equation: '20x + 30 = 25x  ⇒  30 = 5x  ⇒  x = 6',
        caption: 'Subtract 20x from both sides to collect all x-terms together.',
      },
      workedExample: {
        title: 'Solving With Both Sides',
        problem: 'Solve 5x − 4 = 2x + 11.',
        steps: [
          { expression: '5x − 2x − 4 = 11  ⇒  3x − 4 = 11', explanation: 'Subtract 2x from both sides.' },
          { expression: '3x = 15  ⇒  x = 5', explanation: 'Add 4, then divide by 3.' },
          { expression: 'Check: 5(5) − 4 = 21 and 2(5) + 11 = 21 ✓', explanation: 'Both sides match.' },
        ],
        takeaway: 'Variables are numbers too—you can add or subtract 2x from both sides just like any constant.',
      },
      goDeeper: {
        title: 'Why x + 1 = x + 2 Has No Solution',
        formula: 'x + 1 = x + 2  ⇒  1 = 2  (impossible)',
        body: 'If two plans charge the exact same $20/month but different signup fees, one is permanently more expensive and they never break even.',
      },
    },
    yourTurn: {
      title: 'Collect x on One Side',
      prompt: 'Solve for x: 7x − 3 = 4x + 12.',
      mathInput: {
        prompt: 'x =',
        placeholder: 'e.g. 5',
        acceptedAnswers: ['5', 'x=5'],
        misconceptions: [
          { match: '3', feedback: 'Check your constant step: adding 3 to 12 gives 15, not 9. Then 15 ÷ 3 = 5.' },
        ],
        hint: 'Subtract 4x from both sides to get 3x − 3 = 12.',
        fallbackFeedback: '3x = 15, so x = 5.',
        successFeedback: 'x = 5! Check: 7(5) − 3 = 32 and 4(5) + 12 = 32.',
      },
    },
    applyIt: {
      title: 'When Do Two Tanks Hold the Same Water?',
      prompt: 'Tank A holds 80 L and drains at 3 L/min. Tank B holds 20 L and fills at 2 L/min. After how many minutes do both tanks hold the same amount of water?',
      mathInput: {
        prompt: 'Minutes until equal:',
        placeholder: 'e.g. 12',
        unitSuffix: 'min',
        acceptedAnswers: ['12'],
        misconceptions: [
          { match: '60', feedback: '60 L is the starting gap, and the tanks close that gap at 3 + 2 = 5 L/min, not 1 L/min.' },
        ],
        hint: 'Set 80 − 3t = 20 + 2t and add 3t to both sides.',
        fallbackFeedback: '60 = 5t, so t = 12 minutes.',
        successFeedback: '12 minutes (both tanks hold 44 L)! Notice how the gap shrinks by 5 L every minute.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Meeting Point of Two Moving Objects',
        bridgeTitle: 'Position Equations Colliding',
        explanation: 'Finding when a faster train overtakes a slower train solves x₁(t) = x₂(t) with time t on both sides.',
      },
    ],
  }),

  // M5.8
  buildMathCourseLesson({
    id: 'math-c-5-8',
    courseCode: 'M5.8',
    unitId: 'math-m5',
    title: 'Inequalities and Why Multiplying by a Negative Flips the Sign',
    centralQuestion: 'Why does multiplying or dividing an inequality by a negative number reverse the direction of < and >?',
    observableOutcome: 'Solve linear inequalities, graph solution rays on a number line, and explain why multiplying by a negative reverses order.',
    interactionSummary: 'Inspect shaded solution intervals on a number line and test boundary points.',
    prerequisiteIds: ['math-c-5-6', 'math-c-4-4'],
    prerequisites: ['Solving equations', 'Signed multiplication'],
    standardsTag: 'CCSS 7.EE.B.4.B',
    tryFirst: {
      title: 'Reflect Across Zero',
      prompt: 'We know 2 < 5 is true. Multiply both sides by −1 to get −2 and −5. Which inequality is now true?',
      quiz: {
        prompt: 'Compare −2 and −5:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '−2 < −5 (sign stays the same)',
            isCorrect: false,
            feedback: 'Picture the number line: −2 is to the RIGHT of −5, so −2 is greater than −5.',
          },
          {
            id: 'b',
            label: '−2 > −5 (the sign flips!)',
            isCorrect: true,
            feedback: 'Yes! Multiplying by −1 reflects the entire number line left-for-right, reversing every order relation.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Graph a Range of Solutions',
      prompt: 'Slide the boundary and test numbers inside and outside the shaded ray. Unlike an equation with one answer, an inequality describes an entire region of valid solutions.',
      widget: {
        type: 'math-number-line',
        mode: 'inequality',
        min: -10,
        max: 10,
        step: 1,
        initialValue: 3,
        inequalityOp: '>=',
        unitLabel: '',
        promptHint: 'Notice open vs. closed boundary points and check a test point inside the shaded ray.',
      },
    },
    whyItWorks: {
      title: 'Reflection Reverses Left and Right',
      prompt: 'Adding or subtracting any number shifts the entire number line without changing who is to the right. Multiplying by a positive stretches it without flipping. Multiplying or dividing by a negative reflects the entire line across 0—turning "left of" into "right of."',
      formulaReveal: {
        equation: 'If a < b and k < 0,  then  k·a > k·b',
        caption: 'Only multiplying or dividing by a negative reverses the inequality sign.',
      },
      workedExample: {
        title: 'Two Ways to Avoid Sign Mistakes',
        problem: 'Solve −3x + 4 ≤ 19.',
        steps: [
          { expression: '−3x ≤ 15', explanation: 'Subtract 4 from both sides (sign stays ≤).' },
          { expression: 'x ≥ −5', explanation: 'Divide both sides by −3 and flip ≤ to ≥.' },
          { expression: 'Test x = 0 (inside x ≥ −5): −3(0) + 4 = 4 ≤ 19 ✓', explanation: 'Testing x = 0 confirms the direction in 2 seconds!' },
        ],
        takeaway: 'Always test one easy point (like x = 0) in the original inequality to confirm the sign direction.',
      },
      goDeeper: {
        title: 'Avoid Flipping by Moving the Negative Term',
        formula: '−3x ≤ 15  ⇔  −15 ≤ 3x  ⇔  −5 ≤ x',
        body: 'Adding 3x to both sides keeps the coefficient positive—and automatically produces −5 ≤ x, proving again why the flip must happen.',
      },
    },
    yourTurn: {
      title: 'Find the Threshold',
      prompt: 'Solve −2x > 10. What is the boundary value c in x < c?',
      mathInput: {
        prompt: 'Boundary value c (so x < c):',
        placeholder: 'e.g. -5',
        acceptedAnswers: ['-5'],
        misconceptions: [
          { match: '5', feedback: 'Check the sign: 10 ÷ (−2) = −5. Test x = −6: −2(−6) = +12 > 10 ✓.' },
        ],
        hint: 'Divide both sides by −2 and flip > to <.',
        fallbackFeedback: '10 ÷ (−2) = −5, giving x < −5.',
        successFeedback: '−5 (meaning x < −5)! Test x = −6: −2(−6) = 12 > 10 ✓.',
        keypad: ['−'],
      },
    },
    applyIt: {
      title: 'Safe Load Limit',
      prompt: 'An elevator carries a 180 kg operator plus boxes weighing 35 kg each. The maximum safe total load is 600 kg. What is the maximum whole number of boxes that can ride safely?',
      mathInput: {
        prompt: 'Maximum whole boxes:',
        placeholder: 'e.g. 12',
        acceptedAnswers: ['12'],
        misconceptions: [
          { match: '13', feedback: 'Check 180 + 35(13) = 635 kg, which exceeds the 600 kg safety limit!' },
        ],
        hint: 'Solve 180 + 35b ≤ 600.',
        fallbackFeedback: '35b ≤ 420, so b ≤ 12.',
        successFeedback: '12 boxes (total 600 kg exactly)! Inequalities define real-world budgets, capacities, and engineering safety margins.',
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'LED Current Safety Bounds',
        bridgeTitle: 'Keeping Current Below Burnout',
        explanation: 'Choosing a resistor requires solving I = (V − Vf)/R ≤ 20 mA—an inequality that protects hardware.',
        targetLessonId: 'exp-ee-led-circuit',
      },
    ],
  }),

  // M5.9
  buildMathCourseLesson({
    id: 'math-c-5-9',
    courseCode: 'M5.9',
    unitId: 'math-m5',
    title: 'The Coordinate Plane: Turning Pairs Into Points',
    centralQuestion: 'How does pairing two perpendicular number lines turn algebraic relationships into geometric shapes?',
    observableOutcome: 'Plot and read ordered pairs (x, y) across all four quadrants and interpret horizontal and vertical distances on a coordinate grid.',
    interactionSummary: 'Move a point across all four quadrants and watch its ordered pair (x, y) update live.',
    prerequisiteIds: ['math-c-4-1', 'math-c-5-2'],
    prerequisites: ['Negative numbers', 'Variables'],
    standardsTag: 'CCSS 6.NS.C.6 · 6.NS.C.8',
    tryFirst: {
      title: 'Order Matters in (x, y)',
      prompt: 'Starting at the origin (0, 0), you move 3 units left and 4 units up. What are your coordinates?',
      quiz: {
        prompt: 'Ordered pair for 3 left, 4 up:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '(4, −3)',
            isCorrect: false,
            feedback: 'That swaps horizontal and vertical! The first number (x) is always horizontal, and the second (y) is vertical.',
          },
          {
            id: 'b',
            label: '(−3, 4)',
            isCorrect: true,
            feedback: 'Right! Horizontal first (−3 for left), then vertical (+4 for up). That places you in Quadrant II.',
          },
          {
            id: 'c',
            label: '(−3, −4)',
            isCorrect: false,
            feedback: 'Upward movement is positive y (+4), not negative.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Navigate Four Quadrants',
      prompt: 'Adjust x and y to place the point across all four quadrants. Notice how x controls left/right and y controls down/up independently.',
      widget: {
        type: 'math-linear-lab',
        mode: 'coordinates',
        initialM: -3,
        initialB: 4,
        xLabel: 'x',
        yLabel: 'y',
        promptHint: 'Explore (+,+), (−,+), (−,−), and (+,−) quadrants.',
      },
    },
    whyItWorks: {
      title: 'Descartes’s Bridge Between Algebra and Geometry',
      prompt: 'Crossing a horizontal x-axis and a vertical y-axis at (0, 0) gives every point in the plane a unique address (x, y). Suddenly every equation in x and y becomes a visible curve or line.',
      formulaReveal: {
        equation: 'Point = (x, y) = (horizontal position, vertical position)',
        caption: 'First walk horizontally along x, then climb vertically along y.',
      },
      workedExample: {
        title: 'Distance Along a Grid Line',
        problem: 'Find the distance between (−4, 3) and (5, 3).',
        steps: [
          { expression: 'Same y-coordinate (y = 3)', explanation: 'Both points sit on the same horizontal line.' },
          { expression: '|5 − (−4)| = 9 units', explanation: 'Measure horizontal separation using absolute difference.' },
        ],
        takeaway: 'Points sharing y lie horizontally; points sharing x lie vertically.',
      },
      goDeeper: {
        title: 'Why Two Coordinates Suffice for a Flat Surface',
        formula: 'ℝ² = {(x, y) : x ∈ ℝ, y ∈ ℝ}',
        body: 'Because a plane is 2-dimensional, exactly two independent numbers specify any location. Adding a z-axis creates 3D space (x, y, z) used in robotics, CAD, and orbital mechanics.',
      },
    },
    yourTurn: {
      title: 'Vertical Distance Between Two Points',
      prompt: 'What is the distance between (2, −5) and (2, 7)?',
      mathInput: {
        prompt: 'Distance:',
        placeholder: 'e.g. 12',
        unitSuffix: 'units',
        acceptedAnswers: ['12'],
        misconceptions: [
          { match: '2', feedback: '2 is 7 − 5. Because −5 is below the x-axis and +7 is above it, compute 7 − (−5) = 12.' },
        ],
        hint: 'Both points have x = 2, so find the vertical distance from −5 to +7.',
        fallbackFeedback: 'From −5 to 0 is 5 units, plus 7 units up to 7.',
        successFeedback: '12 units! Crossing the axis adds the distances 5 + 7.',
      },
    },
    applyIt: {
      title: 'Fourth Corner of a Rectangle',
      prompt: 'Three corners of an axis-aligned rectangle sit at (−2, 1), (4, 1), and (4, 6). What is the x-coordinate of the fourth corner?',
      mathInput: {
        prompt: 'x-coordinate of the 4th corner:',
        placeholder: 'e.g. -2',
        acceptedAnswers: ['-2'],
        misconceptions: [
          { match: '6', feedback: '6 is the y-coordinate of the fourth corner, (−2, 6). The question asks for its x-coordinate.' },
        ],
        hint: 'The fourth corner sits directly above (−2, 1) and directly left of (4, 6).',
        fallbackFeedback: 'Align horizontally with (4, 6) and vertically with (−2, 1) → (−2, 6).',
        successFeedback: '−2! The fourth corner is (−2, 6), completing a 6 × 5 rectangle.',
        keypad: ['−'],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Screen Pixels & 2D Graphics',
        bridgeTitle: 'Every Pixel Has an (x, y) Address',
        explanation: 'Computer graphics, maps, and game engines locate every object using coordinate pairs.',
      },
    ],
  }),

  // M5.10
  buildMathCourseLesson({
    id: 'math-c-5-10',
    courseCode: 'M5.10',
    unitId: 'math-m5',
    title: 'Slope as Constant Rate of Change',
    centralQuestion: 'How can a single number capture both the steepness and direction of a line?',
    observableOutcome: 'Compute slope m = Δy / Δx from two points, a table, or a graph, and interpret it as a unit rate of change.',
    interactionSummary: 'Adjust slope m and y-intercept b on a live coordinate graph and watch the rise-over-run triangle resize.',
    prerequisiteIds: ['math-c-5-9', 'math-c-3-2'],
    prerequisites: ['Coordinate plane', 'Unit rates'],
    standardsTag: 'CCSS 8.EE.B.5 · 8.EE.B.6',
    tryFirst: {
      title: 'Which Ramp Is Steeper?',
      prompt: 'Ramp A rises 3 m over a 6 m horizontal run. Ramp B rises 4 m over a 5 m horizontal run. Which is steeper?',
      quiz: {
        prompt: 'Compare the two ramps:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Ramp A, because its horizontal run (6 m) is longer',
            isCorrect: false,
            feedback: 'A longer run spreads the climb out, making it gentler! Steepness is rise divided by run.',
          },
          {
            id: 'b',
            label: 'Ramp B, because 4/5 = 0.8 is greater than 3/6 = 0.5',
            isCorrect: true,
            feedback: 'Yes! Ramp B climbs 0.8 m for every 1 m forward, while Ramp A climbs 0.5 m per 1 m forward.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Feel Slope and Intercept Independently',
      prompt: 'Change m (slope) to tilt the line and change b (y-intercept) to slide it vertically without changing its tilt. Notice what happens when m is negative or zero.',
      widget: {
        type: 'math-linear-lab',
        mode: 'slope-intercept',
        initialM: 2,
        initialB: 1,
        xLabel: 'x',
        yLabel: 'y',
        promptHint: 'Try m = 2, m = 0 (flat), and m = −1 (downhill left to right).',
      },
    },
    whyItWorks: {
      title: 'Slope Is Rise Per Unit Run',
      prompt: 'For any two points (x₁, y₁) and (x₂, y₂) on a straight line, the ratio Δy / Δx = (y₂ − y₁)/(x₂ − x₁) is always the same—because similar right triangles share the same ratio of vertical leg to horizontal leg. In y = mx + b, m is that unit rate and b is the starting value at x = 0.',
      formulaReveal: {
        equation: 'm = (y₂ − y₁) / (x₂ − x₁)     |     y = mx + b',
        caption: 'Slope is literally the unit rate of y per 1 unit of x.',
      },
      workedExample: {
        title: 'Slope Through Two Points',
        problem: 'Find the slope of the line passing through (1, 5) and (4, −1).',
        steps: [
          { expression: 'Δy = −1 − 5 = −6', explanation: 'Vertical change going left to right.' },
          { expression: 'Δx = 4 − 1 = 3', explanation: 'Horizontal change in the same order.' },
          { expression: 'm = −6 / 3 = −2', explanation: 'For every +1 in x, y drops by 2.' },
        ],
        takeaway: 'Subtract coordinates in the same order for numerator and denominator.',
      },
      goDeeper: {
        title: 'The Direct Bridge to Calculus (Derivatives)',
        formula: 'f′(x) = lim(Δx → 0) Δy / Δx',
        body: 'Straight lines have constant slope everywhere. When a curve bends, its slope changes from point to point—and zooming in until a tiny piece looks straight gives the derivative, explored in Odyssey’s Flagship Calculus lesson.',
      },
    },
    yourTurn: {
      title: 'Compute the Slope',
      prompt: 'Find the slope of the line passing through (−2, 3) and (4, 15).',
      mathInput: {
        prompt: 'Slope m =',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2'],
        misconceptions: [
          { match: '0.5', feedback: 'You computed Δx / Δy (run over rise). Slope is vertical rise divided by horizontal run: Δy / Δx.' },
          { match: '6', feedback: 'Check Δx: 4 − (−2) = 6, and Δy = 15 − 3 = 12, so 12 ÷ 6 = 2.' },
        ],
        hint: 'm = (15 − 3) / (4 − (−2)).',
        fallbackFeedback: 'Δy = 12 and Δx = 6; divide 12 by 6.',
        successFeedback: 'm = 2! Every step right of +1 lifts y by +2.',
        keypad: ['−', '/'],
      },
    },
    applyIt: {
      title: 'Battery Drain Rate',
      prompt: 'A laptop battery is at 85% at t = 1 hour and drops steadily to 40% at t = 4 hours. What is the slope (change in percentage points per hour)?',
      mathInput: {
        prompt: 'Rate of change (slope):',
        placeholder: 'e.g. -15',
        unitSuffix: '%/hr',
        acceptedAnswers: ['-15'],
        misconceptions: [
          { match: '15', feedback: 'Because the battery is draining (going down as time increases), include the negative sign: −15%/hr.' },
        ],
        hint: '(40 − 85) ÷ (4 − 1).',
        fallbackFeedback: 'Δy = −45 over Δt = 3 hours gives −15%/hr.',
        successFeedback: '−15%/hr! A negative slope directly encodes a steady decrease.',
        keypad: ['−'],
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Instantaneous Slope & Derivatives',
        bridgeTitle: 'When Slope Changes at Every Instant',
        explanation: 'Ready to see how slope extends from straight lines to curving trajectories? Try Odyssey’s Flagship Calculus lesson!',
        targetLessonId: 'math-derivative',
      },
    ],
  }),

  // M5.11
  buildMathCourseLesson({
    id: 'math-c-5-11',
    courseCode: 'M5.11',
    unitId: 'math-m5',
    title: 'Tables, Graphs, and Rules: Functions in Multiple Views',
    centralQuestion: 'How do a table, a graph, an equation, and a story all express the exact same mathematical function?',
    observableOutcome: 'Move fluently among verbal descriptions, tables, graphs, and equations of linear functions and find where two linear models intersect.',
    interactionSummary: 'Compare two linear functions side-by-side on a live graph and table to locate their intersection point.',
    prerequisiteIds: ['math-c-5-7', 'math-c-5-10'],
    prerequisites: ['Break-even equations', 'Slope and y-intercept'],
    standardsTag: 'CCSS 8.F.A.2 · 8.EE.C.8',
    tryFirst: {
      title: 'Matching a Table to a Rule',
      prompt: 'A table shows: (x = 0, y = 4), (x = 2, y = 10), (x = 5, y = 19). Which equation generates every pair?',
      quiz: {
        prompt: 'Pick the matching linear rule:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'y = 3x + 4',
            isCorrect: true,
            feedback: 'Yes! At x = 0, y = 4 (so b = 4), and going from (0, 4) to (2, 10) rises 6 over 2, giving slope m = 3.',
          },
          {
            id: 'b',
            label: 'y = 6x + 4',
            isCorrect: false,
            feedback: 'y rose by 6, but x stepped by 2 (from 0 to 2)! Divide Δy by Δx: 6 ÷ 2 = 3.',
          },
          {
            id: 'c',
            label: 'y = 4x + 3',
            isCorrect: false,
            feedback: 'That swaps slope and y-intercept. Check x = 0: 4(0) + 3 = 3 ≠ 4.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Watch Two Linear Models Cross',
      prompt: 'Adjust the two lines (e.g., two phone plans or two runners) and watch their intersection point update in both the graph and the algebra simultaneously.',
      widget: {
        type: 'math-linear-lab',
        mode: 'system-compare',
        initialM: 2,
        initialB: 2,
        compareM: 1,
        compareB: 5,
        xLabel: 'x',
        yLabel: 'y',
        promptHint: 'Find where Line A (y = 2x + 2) crosses Line B (y = x + 5): both equal 8 at x = 3.',
      },
    },
    whyItWorks: {
      title: 'Four Windows Into One Relationship',
      prompt: 'A function assigns each input x exactly one output y. The table shows specific snapshots; the graph shows shape, steepness, and crossing points at a glance; the equation y = mx + b lets you compute any input exactly. Where two graphs cross is the exact solution to setting their two equations equal!',
      formulaReveal: {
        equation: 'Intersection of y = m₁x + b₁ and y = m₂x + b₂  ⇔  m₁x + b₁ = m₂x + b₂',
        caption: 'Geometry (crossing lines) and algebra (solving an equation) say the exact same thing.',
      },
      workedExample: {
        title: 'Reading an Intersection Two Ways',
        problem: 'Find where y = 2x + 1 and y = −x + 7 intersect.',
        steps: [
          { expression: '2x + 1 = −x + 7', explanation: 'At the crossing point, both lines share the same y.' },
          { expression: '3x = 6  ⇒  x = 2', explanation: 'Solve for x.' },
          { expression: 'y = 2(2) + 1 = 5  ⇒  (2, 5)', explanation: 'Substitute back to get y; check in −2 + 7 = 5 ✓.' },
        ],
        takeaway: 'Every point on a graph is a solution to its equation; an intersection satisfies both equations at once.',
      },
      goDeeper: {
        title: 'Linear vs. Nonlinear Functions',
        formula: 'Constant Δy/Δx  ⇒  linear;  changing Δy/Δx  ⇒  curved',
        body: 'In a table with equal x-steps, equal differences in y guarantee a straight line (linear). Equal ratios in y signal exponential growth (Module 4); linear differences in differences signal a quadratic curve (x²).',
      },
    },
    yourTurn: {
      title: 'Find the Crossing x-Value',
      prompt: 'At what value of x do the lines y = 3x − 2 and y = x + 6 intersect?',
      mathInput: {
        prompt: 'x-coordinate of intersection:',
        placeholder: 'e.g. 4',
        acceptedAnswers: ['4', 'x=4'],
        misconceptions: [
          { match: '10', feedback: '10 is the y-coordinate at the intersection (4, 10). The question asks for x!' },
          { match: '2', feedback: 'Check 3x − 2 = x + 6: adding 2 to both sides gives 2x = 8, so x = 4.' },
        ],
        hint: 'Set 3x − 2 = x + 6 and solve for x.',
        fallbackFeedback: 'Subtract x and add 2: 2x = 8 → x = 4.',
        successFeedback: 'x = 4 (they cross at (4, 10))! Both lines give y = 10 at x = 4.',
      },
    },
    applyIt: {
      title: 'Choosing Between Two Solar Installs',
      prompt: 'Option A has an upfront fee of $400 and saves $50/month (net value y = 50x − 400). Option B has no fee and saves $30/month (y = 30x). After how many months does Option A overtake Option B?',
      mathInput: {
        prompt: 'Months to overtake:',
        placeholder: 'e.g. 20',
        unitSuffix: 'months',
        acceptedAnswers: ['20'],
        misconceptions: [
          { match: '8', feedback: '8 months is when Option A pays off its own $400 fee (y = 0), not when it catches Option B (which is already at $240).' },
        ],
        hint: 'Solve 50x − 400 = 30x.',
        fallbackFeedback: '20x = 400 → x = 20 months.',
        successFeedback: '20 months (both reach $600 net savings)! Modeling two functions turns financial and engineering trade-offs into crystal-clear decisions.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Position–Time Graphs',
        bridgeTitle: 'Reading Motion Directly Off a Graph',
        explanation: 'On a position–time graph, y-intercept is starting position, slope is velocity, and an intersection is the exact moment two objects meet.',
      },
    ],
  }),
];
