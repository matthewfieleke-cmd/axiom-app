import { buildMathCourseLesson } from './lessonFactory';
import type { Lesson } from '../../types/curriculum';

export const MODULE_4_LESSONS: Lesson[] = [
  // M4.1
  buildMathCourseLesson({
    id: 'math-c-4-1',
    courseCode: 'M4.1',
    unitId: 'math-m4',
    title: 'Negative Numbers: Extending the Line Below Zero',
    centralQuestion: 'What does a number smaller than zero actually represent, and why is −8 less than −3?',
    observableOutcome: 'Place and order negative and positive values on a number line and interpret signed quantities like elevation, temperature, and debt.',
    interactionSummary: 'Place signed temperatures and elevations on a horizontal number line extending left of zero.',
    prerequisiteIds: ['math-c-1-2', 'math-c-1-4'],
    prerequisites: ['Zero as a reference point', 'Ordering numbers on a number line'],
    standardsTag: 'CCSS 6.NS.C.5 · 6.NS.C.6',
    tryFirst: {
      title: 'Two Cold Cities',
      prompt: 'City A is at −8 °C. City B is at −3 °C. Someone claims City A is warmer because 8 is bigger than 3. What do you think?',
      quiz: {
        prompt: 'Which temperature is higher (warmer)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '−8 °C is warmer because 8 > 3',
            isCorrect: false,
            feedback: '8 is farther from 0 than 3, which below zero means 8 degrees colder—farther to the left on the number line.',
          },
          {
            id: 'b',
            label: '−3 °C is warmer because it is closer to zero (farther right)',
            isCorrect: true,
            feedback: 'Right. Moving right always increases a number. −3 sits 5 units to the right of −8, so −3 > −8.',
          },
          {
            id: 'c',
            label: 'They cannot be compared because both are below zero',
            isCorrect: false,
            feedback: 'Negative numbers lie on the exact same continuous number line as positive numbers; further right always means greater.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Explore Left of Zero',
      prompt: 'Slide the marker below zero to inspect how every positive number has an exact mirror twin on the opposite side of 0. Notice which direction means "greater."',
      widget: {
        type: 'math-number-line',
        mode: 'estimate',
        min: -10,
        max: 10,
        step: 1,
        initialValue: -8,
        secondaryValue: -3,
        targetValue: -3,
        tolerance: 0.5,
        unitLabel: '°C',
        markers: [
          { value: -8, label: '−8 °C' },
          { value: 0, label: '0 °C' },
          { value: 5, label: '+5 °C' },
        ],
        promptHint: 'Compare −8 and −3 by position: farther right is always greater.',
      },
    },
    whyItWorks: {
      title: 'Direction Plus Magnitude',
      prompt: 'Zero is not the end of numbers—it is a chosen reference point (sea level, freezing point, break-even balance). A minus sign simply indicates the opposite direction from zero. On a horizontal line, greater always means farther right.',
      formulaReveal: {
        equation: '−8 < −3 < 0 < 3 < 8',
        caption: 'Moving right increases value everywhere on the line—both below and above zero.',
      },
      workedExample: {
        title: 'Ordering Elevations',
        problem: 'Order these elevations from lowest to highest: −12 m, 4 m, −25 m, 0 m.',
        steps: [
          { expression: 'Deepest below sea level: −25 m', explanation: '25 meters below 0 is farthest left.' },
          { expression: 'Next: −12 m, then 0 m, then 4 m', explanation: 'Moving right toward and above sea level increases elevation.' },
          { expression: '−25 < −12 < 0 < 4', explanation: 'Notice the negative magnitudes appear in reverse order compared to positives.' },
        ],
        takeaway: 'Every negative number −a is the reflection of +a across 0.',
      },
      goDeeper: {
        title: 'Why Numbers Need Opposites (Additive Inverses)',
        formula: 'a + (−a) = 0',
        body: 'With only whole numbers, equations like 5 + x = 2 have no solution. Extending the number line symmetrically below zero creates an additive inverse for every number, turning subtraction into addition of an opposite.',
      },
    },
    yourTurn: {
      title: 'Exact Opposite',
      prompt: 'A submersible dives to −42 m, then rises to the exact opposite elevation above sea level. What elevation does it reach?',
      mathInput: {
        prompt: 'Opposite of −42:',
        placeholder: 'e.g. 42',
        unitSuffix: 'm',
        acceptedAnswers: ['42', '+42'],
        misconceptions: [
          { match: '-42', feedback: '−42 is the starting depth. Its opposite lies the same distance on the other side of zero.' },
          { match: '0', feedback: 'Zero is the midpoint between −42 and its opposite, not the opposite itself.' },
        ],
        hint: 'Reflect −42 across 0 on the number line.',
        fallbackFeedback: 'Check the distance from 0: −42 is 42 units below zero, so its opposite is 42 units above zero.',
        successFeedback: '42 m—exactly 42 units on the positive side of sea level.',
        keypad: ['−', '/'],
      },
    },
    applyIt: {
      title: 'Mars Night vs. Day',
      prompt: 'A Mars rover measures a daytime high of −15 °C and a nighttime low of −73 °C. How many degrees warmer is the daytime temperature than the nighttime temperature?',
      mathInput: {
        prompt: 'Temperature rise from −73 °C to −15 °C:',
        placeholder: 'e.g. 58',
        unitSuffix: '°C',
        acceptedAnswers: ['58'],
        misconceptions: [
          { match: '88', feedback: '88 is 73 + 15. Because both temperatures are below zero, moving from −73 to −15 does not cross 0.' },
          { match: '-58', feedback: 'The question asks how many degrees warmer (a positive rise moving right from −73 to −15).' },
        ],
        hint: 'From −73 to −15, move right on the number line: how far is 73 from 15?',
        fallbackFeedback: 'Count the step from −73 up to −15: 73 − 15.',
        successFeedback: '58 °C warmer! Even though both readings are negative, −15 °C sits 58 degrees to the right of −73 °C.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Signed Velocity & Displacement',
        bridgeTitle: 'Direction Built Into a Single Number',
        explanation: 'Physics uses positive and negative signs to track forward vs. backward motion and upward vs. downward acceleration without separate equations.',
      },
    ],
  }),

  // M4.2
  buildMathCourseLesson({
    id: 'math-c-4-2',
    courseCode: 'M4.2',
    unitId: 'math-m4',
    title: 'Absolute Value: Distance Without Direction',
    centralQuestion: 'When does the distance from zero matter more than the sign?',
    observableOutcome: 'Compute absolute values and use |a − b| to measure error, tolerance, and distance between two points.',
    interactionSummary: 'Slide a point across zero and observe its distance |x| stay non-negative.',
    prerequisiteIds: ['math-c-4-1'],
    prerequisites: ['Negative numbers on a number line'],
    standardsTag: 'CCSS 6.NS.C.7',
    tryFirst: {
      title: 'Which Sensor Is Closer to Target?',
      prompt: 'A lab oven targets 0 °C. Sensor A reads −2.4 °C and Sensor B reads +3.1 °C. Which sensor is closer to the target?',
      quiz: {
        prompt: 'Choose the sensor closer to 0 °C:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Sensor A (−2.4 °C), because 2.4 < 3.1',
            isCorrect: true,
            feedback: 'Yes! Ignoring sign, −2.4 is only 2.4 units from zero while +3.1 is 3.1 units away.',
          },
          {
            id: 'b',
            label: 'Sensor B (+3.1 °C), because positive numbers are larger than negative numbers',
            isCorrect: false,
            feedback: 'Being greater is not the same as being closer to zero. Measure the gap to 0 regardless of side.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Measure Distance to Zero',
      prompt: 'Drag the point left and right across zero. Notice how the distance bar |x| is always zero or positive, and takes the same value at −6 and +6.',
      widget: {
        type: 'math-number-line',
        mode: 'absolute',
        min: -10,
        max: 10,
        step: 1,
        initialValue: -6,
        unitLabel: 'units',
        promptHint: 'Compare x = −6 and x = +6: different positions, identical distance from 0.',
      },
    },
    whyItWorks: {
      title: 'Absolute Value Means Distance',
      prompt: 'We write |x| for the distance between x and 0 on the number line. Distance cannot be negative. More generally, |a − b| gives the distance between any two numbers a and b regardless of which is larger.',
      formulaReveal: {
        equation: '|−6| = 6   and   |6| = 6',
        caption: 'Absolute value strips away direction and reports pure magnitude.',
      },
      workedExample: {
        title: 'Engineering Tolerance',
        problem: 'A machined bolt must be 10 mm ± 0.2 mm. Does a bolt measuring 9.85 mm pass?',
        steps: [
          { expression: 'Error = |9.85 − 10| = |−0.15| = 0.15 mm', explanation: 'Find the distance from the target 10 mm.' },
          { expression: '0.15 mm ≤ 0.2 mm', explanation: 'Compare the error magnitude to the allowed tolerance.' },
          { expression: 'Pass', explanation: 'Being 0.15 mm short is within the 0.2 mm tolerance.' },
        ],
        takeaway: 'Use |x − target| whenever being too high and being too low both count as error.',
      },
      goDeeper: {
        title: 'Piecewise Definition of |x|',
        formula: '|x| = x if x ≥ 0,  and  |x| = −x if x < 0',
        body: 'Learners often misread "−x" as negative. When x is already negative (say x = −5), −x = −(−5) = +5, which is positive!',
      },
    },
    yourTurn: {
      title: 'Evaluate an Absolute Difference',
      prompt: 'What is the distance between −9 and 4 on the number line, i.e., |−9 − 4|?',
      mathInput: {
        prompt: '|−9 − 4| =',
        placeholder: 'e.g. 13',
        acceptedAnswers: ['13'],
        misconceptions: [
          { match: '5', feedback: '5 is the difference between 9 and 4 on the same side of zero. Here −9 and +4 are on opposite sides of zero.' },
          { match: '-13', feedback: 'Absolute value measures distance, which is never negative.' },
        ],
        hint: 'Walk from −9 to 0 (9 units), then from 0 to 4 (4 more units).',
        fallbackFeedback: 'Add the 9 units below zero and the 4 units above zero.',
        successFeedback: '13 units! Crossing zero adds the two distances together: 9 + 4 = 13.',
      },
    },
    applyIt: {
      title: 'Two Solutions at the Same Distance',
      prompt: 'A drone hovers at 0 m and moves to a position x where |x − 5| = 8. One solution is x = 13. What is the other solution?',
      mathInput: {
        prompt: 'The other value of x:',
        placeholder: 'e.g. -3',
        acceptedAnswers: ['-3'],
        misconceptions: [
          { match: '3', feedback: '3 is only 2 units from 5, not 8 units. Move 8 units to the left of 5.' },
          { match: '-13', feedback: '−13 is 18 units away from 5. Center your symmetry at 5, not at 0.' },
        ],
        hint: 'Start at 5 and step 8 units to the left.',
        fallbackFeedback: 'Compute 5 − 8 to land 8 units left of 5.',
        successFeedback: 'x = −3! Both 13 and −3 sit exactly 8 units away from 5.',
        keypad: ['−'],
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Resistor Tolerance Bands',
        bridgeTitle: 'Measuring Acceptable Deviation',
        explanation: 'A 100 Ω ± 5% resistor is valid whenever |R − 100| ≤ 5 Ω—absolute value defines manufacturing quality bounds.',
      },
    ],
  }),

  // M4.3
  buildMathCourseLesson({
    id: 'math-c-4-3',
    courseCode: 'M4.3',
    unitId: 'math-m4',
    title: 'Adding and Subtracting Signed Numbers',
    centralQuestion: 'Why does subtracting a negative number move you to the right?',
    observableOutcome: 'Add and subtract positive and negative numbers fluently by modeling movement and zero-pair cancellation.',
    interactionSummary: 'Animate signed jumps on a number line to see why subtracting a negative reverses direction.',
    prerequisiteIds: ['math-c-4-1', 'math-c-4-2'],
    prerequisites: ['Negative numbers', 'Absolute value'],
    standardsTag: 'CCSS 7.NS.A.1',
    tryFirst: {
      title: 'Canceling a Debt',
      prompt: 'Your bank balance is $20. The bank removes (subtracts) a −$15 fee that was charged by mistake. What happens to your balance?',
      quiz: {
        prompt: 'What is 20 − (−15)?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '$5',
            isCorrect: false,
            feedback: 'That would be subtracting a positive $15. Here, a negative charge (−15) is being taken away.',
          },
          {
            id: 'b',
            label: '$35',
            isCorrect: true,
            feedback: 'Exactly! Removing a $15 debt makes you $15 richer: 20 − (−15) = 20 + 15 = 35.',
          },
          {
            id: 'c',
            label: '−$35',
            isCorrect: false,
            feedback: 'Removing a penalty increases your positive balance rather than flipping it negative.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Jump Forward and Backward',
      prompt: 'Set the starting position and the signed jump. Adding a negative moves left; subtracting a negative flips the arrow and moves right.',
      widget: {
        type: 'math-number-line',
        mode: 'jump',
        min: -12,
        max: 12,
        step: 1,
        initialValue: -3,
        secondaryValue: 7,
        unitLabel: '',
        promptHint: 'Try starting at −3 and jumping +7, then starting at 4 and jumping −9.',
      },
    },
    whyItWorks: {
      title: 'Subtraction Is Adding the Opposite',
      prompt: 'Every subtraction a − b asks: "What jump takes you from b to a?" Equivalently, subtracting b always produces the exact same move as adding −b. Because the opposite of −b is +b, we get a − (−b) = a + b.',
      formulaReveal: {
        equation: 'a − b = a + (−b)   and   a − (−b) = a + b',
        caption: 'One unified rule handles all four sign combinations.',
      },
      workedExample: {
        title: 'Two Signed Operations',
        problem: 'Compute −7 + 4 and −7 − (−4).',
        steps: [
          { expression: '−7 + 4 = −3', explanation: 'Start at −7 and move 4 units right (toward zero).' },
          { expression: '−7 − (−4) = −7 + 4 = −3', explanation: 'Subtracting −4 means adding its opposite, +4.' },
        ],
        takeaway: 'Never guess signs by "two negatives make a positive"—check whether you are adding (−7 + −4 = −11) or subtracting a negative (−7 − (−4) = −3).',
      },
      goDeeper: {
        title: 'Proof via Additive Inverse',
        formula: '(a − (−b)) + (−b) = a  ⇒  a − (−b) = a + b',
        body: 'Subtraction is defined as the inverse of addition: x = a − (−b) is the unique number satisfying x + (−b) = a. Adding +b to both sides gives x = a + b.',
      },
    },
    yourTurn: {
      title: 'Compute Carefully',
      prompt: 'Evaluate −14 − (−9).',
      mathInput: {
        prompt: '−14 − (−9) =',
        placeholder: 'e.g. -5',
        acceptedAnswers: ['-5'],
        misconceptions: [
          { match: '-23', feedback: 'You computed −14 − 9. Subtracting a negative (−9) moves 9 units to the right, not left.' },
          { match: '5', feedback: 'Close! Moving 9 units right from −14 still leaves you 5 units below zero, not above.' },
        ],
        hint: 'Rewrite −14 − (−9) as −14 + 9.',
        fallbackFeedback: 'Start at −14 on the number line and jump 9 units to the right.',
        successFeedback: '−5! Rewriting as −14 + 9 makes the direction unambiguous.',
        keypad: ['−'],
      },
    },
    applyIt: {
      title: 'Net Change in Elevation',
      prompt: 'A glider starts at +120 m, drops 185 m into a valley below sea level, and then catches a thermal that lifts it 95 m. What is its final elevation relative to sea level?',
      mathInput: {
        prompt: 'Final elevation:',
        placeholder: 'e.g. 30',
        unitSuffix: 'm',
        acceptedAnswers: ['30', '+30'],
        misconceptions: [
          { match: '-30', feedback: 'Check the sign: 120 − 185 = −65, and adding 95 brings you 30 m above zero.' },
          { match: '400', feedback: 'A drop of 185 m is −185, not +185.' },
        ],
        hint: 'Compute 120 + (−185) + 95, or group the rises first: (120 + 95) − 185.',
        fallbackFeedback: 'Combine the upward moves (120 + 95 = 215) and subtract the 185 m drop.',
        successFeedback: '+30 m! Grouping positive moves first (215 − 185 = 30) works because signed addition is commutative.',
        keypad: ['−'],
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Formal Charge & Oxidation Numbers',
        bridgeTitle: 'Tracking Electrons as Negative Charges',
        explanation: 'Removing an electron (−1 charge) from an atom increases its net charge by +1: 0 − (−1) = +1.',
      },
    ],
  }),

  // M4.4
  buildMathCourseLesson({
    id: 'math-c-4-4',
    courseCode: 'M4.4',
    unitId: 'math-m4',
    title: 'Why Negative × Negative Is Positive',
    centralQuestion: 'Is "(−1) × (−1) = +1" just an arbitrary rule to memorize, or does mathematics force it?',
    observableOutcome: 'Explain why multiplying two negatives must be positive using pattern continuity and the distributive property, and multiply/divide signed numbers accurately.',
    interactionSummary: 'Follow a decreasing multiplication pattern across zero and verify scaling with direction reversals.',
    prerequisiteIds: ['math-c-4-3', 'math-c-1-6'],
    prerequisites: ['Adding and subtracting signed numbers', 'Multiplication as scaling'],
    standardsTag: 'CCSS 7.NS.A.2',
    tryFirst: {
      title: 'Continue the Pattern',
      prompt: 'Look at this sequence of products:\n(−3) × 2 = −6\n(−3) × 1 = −3\n(−3) × 0 = 0\nEach time the second factor drops by 1, the product rises by 3. What must (−3) × (−1) be to keep the pattern unbroken?',
      quiz: {
        prompt: 'Next value in the sequence:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '−3',
            isCorrect: false,
            feedback: 'The outputs were −6, −3, 0—climbing by +3 each step. Stepping back down to −3 would break the pattern.',
          },
          {
            id: 'b',
            label: '+3',
            isCorrect: true,
            feedback: 'Yes! Adding +3 to 0 lands at +3. Keeping arithmetic consistent forces (−3) × (−1) = +3.',
          },
          {
            id: 'c',
            label: '0',
            isCorrect: false,
            feedback: 'Only multiplying by 0 gives 0. Continuing +3 past 0 gives +3.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Two Flips Return Forward',
      prompt: 'Think of multiplying by −1 as rotating 180° (flipping direction) across zero. Use the number line to watch how scaling by a negative flips your arrow, and a second negative flips it right back to positive.',
      widget: {
        type: 'math-number-line',
        mode: 'jump',
        min: -12,
        max: 12,
        step: 1,
        initialValue: 0,
        secondaryValue: 6,
        unitLabel: '',
        promptHint: 'Compare 0 → +6 (two flips of −2 × −3) with 0 → −6 (one flip of +2 × −3).',
      },
    },
    whyItWorks: {
      title: 'Forced by the Distributive Property',
      prompt: 'If we want the distributive property a(b + c) = ab + ac to hold for all numbers, then (−1) × (−1) has no choice: it must equal +1. Think geometrically too: one 180° flip reverses direction; two 180° flips restore the original direction.',
      formulaReveal: {
        equation: '(−a) × (−b) = +(a × b)',
        caption: 'Same signs yield a positive product or quotient; opposite signs yield a negative.',
      },
      workedExample: {
        title: 'Why (−2)(−3) = +6',
        problem: 'Prove (−2)(−3) = 6 using 3 + (−3) = 0.',
        steps: [
          { expression: '(−2) × [3 + (−3)] = (−2) × 0 = 0', explanation: 'Anything times zero is zero.' },
          { expression: '(−2)(3) + (−2)(−3) = 0', explanation: 'Apply the distributive property.' },
          { expression: '−6 + (−2)(−3) = 0  ⇒  (−2)(−3) = +6', explanation: 'The only number that adds to −6 to make 0 is +6.' },
        ],
        takeaway: 'Negative × negative = positive is a logical necessity, not a classroom convention.',
      },
      goDeeper: {
        title: 'Signs in Division',
        formula: '(−a) ÷ (−b) = a ÷ b',
        body: 'Because division is multiplication by the reciprocal (a ÷ b = a × (1/b)), signed division obeys the exact same sign rule as signed multiplication—except division by 0 remains undefined.',
      },
    },
    yourTurn: {
      title: 'Watch the Signs',
      prompt: 'Evaluate (−4) × (−5) ÷ (−2).',
      mathInput: {
        prompt: '(−4) × (−5) ÷ (−2) =',
        placeholder: 'e.g. -10',
        acceptedAnswers: ['-10'],
        misconceptions: [
          { match: '10', feedback: 'Count the negative factors: there are three! Two cancel to positive (+20), then dividing by −2 flips it back to negative.' },
        ],
        hint: 'First compute (−4) × (−5) = +20, then divide by −2.',
        fallbackFeedback: 'Multiply magnitudes: 4 × 5 ÷ 2 = 10, then track three sign flips.',
        successFeedback: '−10! An odd number of negative factors produces a negative result.',
        keypad: ['−'],
      },
    },
    applyIt: {
      title: 'Rewinding a Cooling Curve',
      prompt: 'A chemical bath cools at −3 °C per minute. Right now (t = 0) it is at 0 °C. What was its temperature 8 minutes ago (t = −8)?',
      mathInput: {
        prompt: 'Temperature at t = −8 min:',
        placeholder: 'e.g. 24',
        unitSuffix: '°C',
        acceptedAnswers: ['24', '+24'],
        misconceptions: [
          { match: '-24', feedback: '−24 °C is where it will be 8 minutes from now. Eight minutes ago, before cooling, it was warmer.' },
        ],
        hint: 'Multiply rate (−3 °C/min) by time (−8 min).',
        fallbackFeedback: '(−3) × (−8) gives the temperature 8 minutes earlier.',
        successFeedback: '+24 °C! A negative rate multiplied by a negative time (looking backward) gives a positive value.',
        keypad: ['−'],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Time Reversal & Kinematics',
        bridgeTitle: 'Negative Rate × Negative Time',
        explanation: 'In Δx = v · Δt, an object moving backward (v < 0) was farther forward in the past (Δt < 0), giving Δx > 0.',
      },
    ],
  }),

  // M4.5
  buildMathCourseLesson({
    id: 'math-c-4-5',
    courseCode: 'M4.5',
    unitId: 'math-m4',
    title: 'Exponents and Repeated Multiplication',
    centralQuestion: 'Why does repeated multiplication explode so much faster than repeated addition?',
    observableOutcome: 'Evaluate integer powers, distinguish aⁿ from a × n, and recognize exponential growth in doubling contexts.',
    interactionSummary: 'Step an exponent slider upward and compare repeated multiplication against repeated addition.',
    prerequisiteIds: ['math-c-1-6', 'math-c-4-4'],
    prerequisites: ['Multiplication', 'Signed products'],
    standardsTag: 'CCSS 6.EE.A.1',
    tryFirst: {
      title: 'Two Ways to Grow',
      prompt: 'Compare 2 × 5 with 2⁵. How many times larger is 2⁵ than 2 × 5?',
      quiz: {
        prompt: 'Which statement is true?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'They are equal—both equal 10',
            isCorrect: false,
            feedback: '2 × 5 adds five 2s (10). 2⁵ multiplies five 2s: 2 × 2 × 2 × 2 × 2.',
          },
          {
            id: 'b',
            label: '2⁵ = 32, which is more than 3 times larger than 2 × 5 = 10',
            isCorrect: true,
            feedback: 'Correct! 2⁵ = 32. Multiplication is repeated addition; exponentiation is repeated multiplication.',
          },
          {
            id: 'c',
            label: '2⁵ = 25',
            isCorrect: false,
            feedback: '25 is 5², not 2⁵. The base (2) is the factor being multiplied; the exponent (5) counts how many copies.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Watch Powers Compound',
      prompt: 'Increase the exponent one step at a time. Each step multiplies the previous total by the base instead of merely adding the base.',
      widget: {
        type: 'math-place-value',
        mode: 'exponents',
        initialNumber: 2,
        secondaryNumber: 5,
        promptHint: 'Compare base 2 and base 3 as the exponent rises from 1 to 6.',
      },
    },
    whyItWorks: {
      title: 'Base vs. Exponent',
      prompt: 'In bⁿ, the base b is the factor being multiplied and the exponent n counts how many factors of b appear. Watch parentheses with negatives: (−3)² = (−3)(−3) = +9, whereas −3² = −(3 × 3) = −9.',
      formulaReveal: {
        equation: 'bⁿ = b × b × ··· × b   (n factors)',
        caption: 'Each +1 in the exponent multiplies the entire value by b.',
      },
      workedExample: {
        title: 'Parentheses Matter',
        problem: 'Compare (−2)⁴ and −2⁴.',
        steps: [
          { expression: '(−2)⁴ = (−2)(−2)(−2)(−2) = +16', explanation: 'The minus sign is inside the base, so four negatives multiply to positive.' },
          { expression: '−2⁴ = −(2 × 2 × 2 × 2) = −16', explanation: 'Exponents bind before negation, so negate after computing 2⁴.' },
        ],
        takeaway: 'Notice the base carefully: exponents apply only to what sits immediately below them.',
      },
      goDeeper: {
        title: 'Link to Odyssey’s Paper-Folding Mission',
        formula: 't(n) = t₀ · 2ⁿ',
        body: 'Doubling 42 times multiplies thickness by 2⁴² ≈ 4.4 × 10¹²—enough for a 0.1 mm sheet of paper to pass the Moon. That is why exponential growth defies linear intuition.',
      },
    },
    yourTurn: {
      title: 'Evaluate a Cube and a Square',
      prompt: 'Compute 3³ − 2⁴.',
      mathInput: {
        prompt: '3³ − 2⁴ =',
        placeholder: 'e.g. 11',
        acceptedAnswers: ['11'],
        misconceptions: [
          { match: '1', feedback: 'You computed (3 × 3) − (2 × 4) = 9 − 8. Remember 3³ = 3 × 3 × 3 and 2⁴ = 2 × 2 × 2 × 2.' },
        ],
        hint: 'Compute 3³ = 27 and 2⁴ = 16 first, then subtract.',
        fallbackFeedback: '3 × 3 × 3 = 27 and 2 × 2 × 2 × 2 = 16.',
        successFeedback: '11! 27 − 16 = 11.',
      },
    },
    applyIt: {
      title: 'Binary Storage Capacity',
      prompt: 'Each computer bit can be 0 or 1 (2 choices). A byte has 8 bits, so it can represent 2⁸ distinct values. How many distinct values fit in 1 byte?',
      mathInput: {
        prompt: '2⁸ =',
        placeholder: 'e.g. 256',
        acceptedAnswers: ['256'],
        misconceptions: [
          { match: '16', feedback: '16 is 2 × 8. Each additional bit doubles the number of combinations.' },
          { match: '128', feedback: '128 is 2⁷—double one more time for the 8th bit!' },
        ],
        hint: 'Double 2 eight times: 2, 4, 8, 16, 32, 64, 128, ...',
        fallbackFeedback: '2⁴ = 16, so 2⁸ = 16 × 16.',
        successFeedback: '256 values (0 through 255)! That is why RGB color channels run from 0 to 255.',
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Paper Fold to the Moon',
        bridgeTitle: 'See Doubling Reach the Moon',
        explanation: 'Play Odyssey’s 8th Grade Explorer paper-folding mission to watch 2ⁿ outrun every skyscraper and planet.',
        targetLessonId: 'exp-math-paper-fold',
      },
      {
        targetSubjectId: 'ce',
        targetConcept: 'Binary Bits & Bytes',
        bridgeTitle: 'Powers of 2 Inside Every Chip',
        explanation: 'Memory sizes (256, 1024, 65536) are all exact powers of 2.',
        targetLessonId: 'ce-half-adder',
      },
    ],
  }),

  // M4.6
  buildMathCourseLesson({
    id: 'math-c-4-6',
    courseCode: 'M4.6',
    unitId: 'math-m4',
    title: 'Exponent Rules, Zero Power, and Negative Exponents',
    centralQuestion: 'Why does 5⁰ equal 1 (not 0), and why does 10⁻² mean 1/100 rather than a negative number?',
    observableOutcome: 'Apply product, quotient, and power rules for exponents and interpret zero and negative exponents via division patterns.',
    interactionSummary: 'Step an exponent downward through 0 into negative integers to watch division by the base generate fractions.',
    prerequisiteIds: ['math-c-4-5', 'math-c-2-8'],
    prerequisites: ['Positive exponents', 'Dividing fractions / reciprocals'],
    standardsTag: 'CCSS 8.EE.A.1',
    tryFirst: {
      title: 'Step Down by Dividing',
      prompt: 'Follow the pattern for powers of 2:\n2³ = 8\n2² = 4\n2¹ = 2\nEach time the exponent drops by 1, the value divides by 2. What must 2⁰ and 2⁻¹ be?',
      quiz: {
        prompt: 'Pick the consistent continuation for 2⁰ and 2⁻¹:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '2⁰ = 0 and 2⁻¹ = −2',
            isCorrect: false,
            feedback: 'Dividing 2 by 2 gives 1, not 0! And dividing 1 by 2 gives 1/2, not −2.',
          },
          {
            id: 'b',
            label: '2⁰ = 1 and 2⁻¹ = 1/2',
            isCorrect: true,
            feedback: 'Spot on! 2 ÷ 2 = 1, and 1 ÷ 2 = 1/2. A negative exponent means reciprocal (division), not a negative sign.',
          },
          {
            id: 'c',
            label: '2⁰ = 1 and 2⁻¹ = −1/2',
            isCorrect: false,
            feedback: '2⁰ = 1 is right, and dividing a positive 1 by a positive 2 stays positive: +1/2.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Count the Factors',
      prompt: 'Inspect how multiplying two powers of the same base simply counts total factors: bᵐ · bⁿ = bᵐ⁺ⁿ. Notice what happens when the exponent reaches 0.',
      widget: {
        type: 'math-place-value',
        mode: 'exponents',
        initialNumber: 10,
        secondaryNumber: 3,
        promptHint: 'Step from 10⁴ down to 10⁰: each step divides by 10.',
      },
    },
    whyItWorks: {
      title: 'Exponent Laws Come From Counting Factors',
      prompt: 'When you multiply 2³ × 2⁴, you have 3 factors of 2 followed by 4 more, making 7 factors total: 2⁷. Dividing cancels factors: 2⁵ ÷ 2² = 2³. Extending that same rule to 2³ ÷ 2³ gives 2⁰ = 1, and 2⁰ ÷ 2² gives 2⁻² = 1/2².',
      formulaReveal: {
        equation: 'bᵐ · bⁿ = bᵐ⁺ⁿ    |    b⁰ = 1    |    b⁻ⁿ = 1 / bⁿ  (b ≠ 0)',
        caption: 'All exponent laws come from counting how many times you multiply or divide by b.',
      },
      workedExample: {
        title: 'Simplifying Powers',
        problem: 'Simplify (3⁴ × 3⁻²) and evaluate.',
        steps: [
          { expression: '3⁴ × 3⁻² = 3⁴⁺⁽⁻²⁾ = 3²', explanation: 'Add exponents when bases match.' },
          { expression: '3² = 9', explanation: 'Notice this equals 81 × (1/9) = 9.' },
        ],
        takeaway: 'Negative exponents are positive fractions, not negative numbers.',
      },
      goDeeper: {
        title: 'Why Powers of Powers Multiply Exponents',
        formula: '(bᵐ)ⁿ = bᵐ·ⁿ',
        body: '(2³)⁴ means four copies of 2³, which is 3 + 3 + 3 + 3 = 12 factors of 2. Contrast that with 2³ × 2⁴ = 2⁷ (add exponents) and 2³ + 2⁴ (cannot combine exponents directly!).',
      },
    },
    yourTurn: {
      title: 'Evaluate a Negative Exponent',
      prompt: 'What is the value of 5⁻² as a fraction or decimal?',
      mathInput: {
        prompt: '5⁻² =',
        placeholder: 'e.g. 1/25 or 0.04',
        acceptedAnswers: ['1/25', '0.04'],
        misconceptions: [
          { match: '-25', feedback: 'A negative exponent means divide by 5² (reciprocal), not multiply by −1.' },
          { match: '-10', feedback: '5⁻² is 1 ÷ 5², not 5 × (−2).' },
        ],
        hint: '5⁻² = 1 / 5².',
        fallbackFeedback: 'Rewrite 5⁻² as 1 divided by 5².',
        successFeedback: '1/25 (or 0.04)! Notice it is small and positive.',
        keypad: ['/', '.'],
      },
    },
    applyIt: {
      title: 'Combining Powers of 10',
      prompt: 'A sensor measures a pulse lasting 10⁻⁶ seconds and repeats it 10⁴ times. What is the total active time in seconds (as a decimal or fraction)?',
      mathInput: {
        prompt: '10⁻⁶ × 10⁴ =',
        placeholder: 'e.g. 0.01 or 1/100',
        acceptedAnswers: ['0.01', '1/100', '1e-2'],
        misconceptions: [
          { match: '100', feedback: 'Check the sign of −6 + 4: it is −2, so 10⁻² = 1/100, not 10².' },
          { match: '-100', feedback: '10⁻² is positive 1/100 (one hundredth of a second).' },
        ],
        hint: 'Add exponents: −6 + 4 = −2, then evaluate 10⁻².',
        fallbackFeedback: '10⁻⁶ × 10⁴ = 10⁻² = 1/100.',
        successFeedback: '0.01 s (1/100 of a second)! Adding exponents turns huge and tiny multiplications into simple integer addition.',
        keypad: ['/', '.'],
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'pH Scale & Molar Concentrations',
        bridgeTitle: 'Negative Powers of 10 in Chemistry',
        explanation: 'A solution with pH 4 has hydrogen ion concentration 10⁻⁴ M—ten times more acidic than pH 5 (10⁻⁵ M).',
      },
    ],
  }),

  // M4.7
  buildMathCourseLesson({
    id: 'math-c-4-7',
    courseCode: 'M4.7',
    unitId: 'math-m4',
    title: 'Square Roots and Irrational Lengths',
    centralQuestion: 'What is the side length of a square whose area is 2, and why can no exact fraction equal it?',
    observableOutcome: 'Find exact square roots of perfect squares and estimate non-perfect square roots to the nearest tenth on a number line.',
    interactionSummary: 'Locate √10 between consecutive integers on a number line by squaring candidate decimals.',
    prerequisiteIds: ['math-c-4-5', 'math-c-2-10'],
    prerequisites: ['Exponents', 'Decimals on a number line'],
    standardsTag: 'CCSS 8.NS.A.2 · 8.EE.A.2',
    tryFirst: {
      title: 'Between Which Two Whole Numbers?',
      prompt: 'A square garden has an area of 20 m². Its side length is √20 m. Between which two whole numbers must √20 lie?',
      quiz: {
        prompt: 'Bracket √20:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Between 9 and 11 (around 10)',
            isCorrect: false,
            feedback: '10 is 20 ÷ 2, not √20. A 10 × 10 square has area 100 m², far larger than 20 m².',
          },
          {
            id: 'b',
            label: 'Between 4 and 5',
            isCorrect: true,
            feedback: 'Yes! Because 4² = 16 and 5² = 25, a square of area 20 must have a side between 4 and 5.',
          },
          {
            id: 'c',
            label: 'Between 3 and 4',
            isCorrect: false,
            feedback: '4² = 16 is already less than 20, so the side must be larger than 4.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Pin Down √10 on the Line',
      prompt: 'Slide the marker to estimate √10. Since 3² = 9 and 4² = 16, test values just above 3 (like 3.1² = 9.61 and 3.2² = 10.24) to trap √10 tightly.',
      widget: {
        type: 'math-number-line',
        mode: 'estimate',
        min: 0,
        max: 5,
        step: 0.1,
        initialValue: 2.5,
        targetValue: 3.16,
        tolerance: 0.15,
        unitLabel: '',
        markers: [
          { value: 3, label: '3 (3²=9)' },
          { value: 4, label: '4 (4²=16)' },
        ],
        promptHint: 'Aim near 3.2 since 3.16² ≈ 9.99.',
      },
    },
    whyItWorks: {
      title: 'Square Root Undoes Squaring',
      prompt: 'The principal square root √A is the non-negative number whose square equals A. When A is not a perfect square (like 2 or 10), √A is irrational: it occupies a single exact point on the number line, yet its decimal never terminates or repeats.',
      formulaReveal: {
        equation: 'If s ≥ 0 and s² = A,  then  s = √A',
        caption: 'Square root asks: "What side length builds a square of area A?"',
      },
      workedExample: {
        title: 'Trapping √50',
        problem: 'Estimate √50 to one decimal place.',
        steps: [
          { expression: '7² = 49 and 8² = 64', explanation: '50 is very close to 49, so √50 is just above 7.' },
          { expression: '7.1² = 50.41 and 7.07² = 49.9849', explanation: 'Check tenths: 7.1 is slightly high, 7.0 is low.' },
          { expression: '√50 ≈ 7.1 (to the nearest tenth)', explanation: '50 is closer to 50.41 than to 49.' },
        ],
        takeaway: 'Never divide by 2 to find a square root—test squares of nearby numbers instead.',
      },
      goDeeper: {
        title: 'Why √2 Cannot Be Written as a Fraction',
        formula: 'p² = 2q²  ⇒  contradiction in powers of 2',
        body: 'In any integer’s prime factorization, squaring makes the count of factor 2 even. So p² has an even number of 2s, while 2q² has an odd number of 2s. They can never be equal—proving √2 is irrational.',
      },
    },
    yourTurn: {
      title: 'Exact Perfect Square',
      prompt: 'A square solar panel has area 144 cm². What is the length of one side?',
      mathInput: {
        prompt: 'Side length √144:',
        placeholder: 'e.g. 12',
        unitSuffix: 'cm',
        acceptedAnswers: ['12'],
        misconceptions: [
          { match: '72', feedback: '72 is 144 ÷ 2. A 72 × 72 square would have area 5,184 cm². Look for a number that times itself equals 144.' },
          { match: '36', feedback: '36 is 144 ÷ 4 (which would be the side if 144 were perimeter, not area).' },
        ],
        hint: 'Check 10² = 100, 11² = 121, 12² = ...',
        fallbackFeedback: 'Find the positive number s such that s × s = 144.',
        successFeedback: '12 cm! 12 × 12 = 144 cm².',
      },
    },
    applyIt: {
      title: 'Free-Fall Time Formula',
      prompt: 'Near Earth, an object dropped from height h = 45 m falls in t = √(h / 5) seconds. How many seconds does it take to hit the ground?',
      mathInput: {
        prompt: 'Fall time t:',
        placeholder: 'e.g. 3',
        unitSuffix: 's',
        acceptedAnswers: ['3'],
        misconceptions: [
          { match: '9', feedback: '9 is h / 5 = 45 / 5. Take the square root of 9 as the final step!' },
        ],
        hint: 'First divide 45 by 5 to get 9, then compute √9.',
        fallbackFeedback: 'Evaluate √(45 / 5) = √9.',
        successFeedback: '3 seconds! That connects square roots directly to gravitational acceleration.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Pendulums & Free-Fall Kinematics',
        bridgeTitle: 'Square Roots in Physical Laws',
        explanation: 'Both free-fall time (√(2h/g)) and pendulum period (2π√(L/g)) depend on square roots of length.',
      },
    ],
  }),

  // M4.8
  buildMathCourseLesson({
    id: 'math-c-4-8',
    courseCode: 'M4.8',
    unitId: 'math-m4',
    title: 'Scientific Notation: Cosmic and Atomic Scales',
    centralQuestion: 'How do scientists write and multiply numbers like 300,000,000 and 0.0000000001 without drowning in zeros?',
    observableOutcome: 'Convert between standard decimal form and scientific notation (a × 10ⁿ) and multiply or divide values written in scientific notation.',
    interactionSummary: 'Explore powers of 10 from atomic widths to planetary distances.',
    prerequisiteIds: ['math-c-4-6', 'math-c-1-3'],
    prerequisites: ['Negative and zero exponents', 'Base-10 place value'],
    standardsTag: 'CCSS 8.EE.A.3 · 8.EE.A.4',
    tryFirst: {
      title: 'Speed of Light in Shorthand',
      prompt: 'Light travels about 300,000,000 meters per second. Which expression equals 300,000,000 in standard scientific notation?',
      quiz: {
        prompt: 'Choose standard scientific notation:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '3 × 10⁸',
            isCorrect: true,
            feedback: 'Right! 1 ≤ 3 < 10, and multiplying by 10⁸ shifts the decimal 8 places right to 300,000,000.',
          },
          {
            id: 'b',
            label: '30 × 10⁷',
            isCorrect: false,
            feedback: 'They have the same numerical value, but standard scientific notation requires the leading coefficient to be between 1 and 10 (1 ≤ a < 10).',
          },
          {
            id: 'c',
            label: '3 × 10⁹',
            isCorrect: false,
            feedback: '3 × 10⁹ is 3 billion (9 zeros), which is 10 times too large.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Scale by Powers of 10',
      prompt: 'Watch how every +1 step in the exponent of 10 multiplies the number by 10—sliding all digits one place left without changing the significant digits.',
      widget: {
        type: 'math-place-value',
        mode: 'exponents',
        initialNumber: 10,
        secondaryNumber: 6,
        promptHint: 'Notice how the exponent directly counts the number of place-value shifts.',
      },
    },
    whyItWorks: {
      title: 'Separating Precision From Scale',
      prompt: 'Scientific notation splits any positive number into two clear parts: a × 10ⁿ, where 1 ≤ a < 10 carries the measured digits and 10ⁿ carries the scale. Multiplying two huge numbers becomes easy: multiply the leading parts and add the exponents.',
      formulaReveal: {
        equation: '(a × 10ᵐ)(b × 10ⁿ) = (ab) × 10ᵐ⁺ⁿ',
        caption: 'Precision (a) and scale (10ⁿ) separate cleanly.',
      },
      workedExample: {
        title: 'How Far Light Travels in 500 Seconds',
        problem: 'Multiply (3 × 10⁸ m/s) × (5 × 10² s).',
        steps: [
          { expression: '(3 × 5) × 10⁸⁺² = 15 × 10¹⁰', explanation: 'Multiply coefficients and add exponents.' },
          { expression: '15 × 10¹⁰ = 1.5 × 10¹¹ m', explanation: 'Normalize 15 to 1.5 × 10¹ so the coefficient lies in [1, 10).' },
        ],
        takeaway: '1.5 × 10¹¹ m is the Earth–Sun distance—light takes about 500 seconds (8 min 20 s) to reach us!',
      },
      goDeeper: {
        title: 'Why Computers Use Floating-Point Notation',
        formula: 'value = (−1)ˢ × significand × 2ᵉ',
        body: 'IEEE 754 floating-point numbers inside every CPU are literally binary scientific notation—trading base 10 for base 2 so one 64-bit value can span from 10⁻³⁰⁸ to 10⁺³⁰⁸.',
      },
    },
    yourTurn: {
      title: 'Convert to Standard Decimal',
      prompt: 'A red blood cell is about 7.5 × 10⁻⁶ m wide. What is 4.2 × 10⁻³ written as a standard decimal?',
      mathInput: {
        prompt: '4.2 × 10⁻³ =',
        placeholder: 'e.g. 0.0042',
        acceptedAnswers: ['0.0042', '4.2e-3'],
        misconceptions: [
          { match: '0.00042', feedback: 'That shifted 4 places instead of 3. Shifting 4.2 three places left passes the 4 (1st place), then adds two leading zeros.' },
          { match: '4200', feedback: 'A negative exponent (−3) divides by 1,000, making the number smaller, not larger.' },
        ],
        hint: 'Divide 4.2 by 1,000 (move the decimal 3 places left).',
        fallbackFeedback: '4.2 ÷ 1000 = 0.0042.',
        successFeedback: '0.0042! Notice the 4 lands in the thousandths place (10⁻³).',
        keypad: ['.'],
      },
    },
    applyIt: {
      title: 'Age of Earth vs. Modern Humans',
      prompt: 'Earth is about 4.5 × 10⁹ years old, while Homo sapiens has existed for about 3 × 10⁵ years. How many times older is Earth than our species?',
      mathInput: {
        prompt: '(4.5 × 10⁹) ÷ (3 × 10⁵) =',
        placeholder: 'e.g. 15000',
        acceptedAnswers: ['15000', '1.5e4'],
        misconceptions: [
          { match: '1500', feedback: 'Check the exponent subtraction: 9 − 5 = 4, so 1.5 × 10⁴ = 15,000.' },
        ],
        hint: 'Divide 4.5 ÷ 3 = 1.5, and subtract exponents: 9 − 5 = 4.',
        fallbackFeedback: 'Evaluate 1.5 × 10⁴.',
        successFeedback: '15,000 times older! Scientific notation makes deep-time comparisons effortless.',
      },
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Cosmic Scales of Space & Time',
        bridgeTitle: '13.8 Billion Years in Compact Form',
        explanation: 'Big History spans from 10⁻¹⁵ m atomic nuclei to 10²⁶ m observable universe—41 powers of ten.',
        targetLessonId: 'bighistory-stars',
      },
    ],
  }),

  // M4.9
  buildMathCourseLesson({
    id: 'math-c-4-9',
    courseCode: 'M4.9',
    unitId: 'math-m4',
    title: 'Orders of Magnitude: Thinking in Powers of 10',
    centralQuestion: 'When is a rough power-of-10 estimate more valuable than a 6-digit exact calculation?',
    observableOutcome: 'Compare quantities across orders of magnitude and build quick Fermi estimates to sanity-check real-world claims.',
    interactionSummary: 'Compare quantities separated by powers of 10 using exponent steps.',
    prerequisiteIds: ['math-c-4-8', 'math-c-1-5'],
    prerequisites: ['Scientific notation', 'Estimation & rounding'],
    standardsTag: 'CCSS 8.EE.A.3 · HSN-Q.A.1',
    tryFirst: {
      title: 'Billion vs. Million Seconds',
      prompt: 'One million seconds (10⁶ s) is about 11.5 days. Roughly how long is one billion seconds (10⁹ s)?',
      quiz: {
        prompt: 'Pick the closest duration for 1 billion seconds:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'About 1 month',
            isCorrect: false,
            feedback: '10⁹ is 1,000 times larger than 10⁶, not 3 times larger!',
          },
          {
            id: 'b',
            label: 'About 3 years',
            isCorrect: false,
            feedback: '11.5 days × 100 is about 3 years—that is 10⁸ seconds, still 10 times short.',
          },
          {
            id: 'c',
            label: 'About 32 years',
            isCorrect: true,
            feedback: 'Yes! 1,000 × 11.5 days ≈ 11,500 days ≈ 31.7 years. Three orders of magnitude (10³) is a factor of 1,000.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Step Across Orders of Magnitude',
      prompt: 'Each increment of +1 in the power of 10 is one order of magnitude—multiplying by 10. Stepping from 10³ to 10⁶ is 3 orders of magnitude (a factor of 1,000).',
      widget: {
        type: 'math-place-value',
        mode: 'exponents',
        initialNumber: 10,
        secondaryNumber: 4,
        promptHint: 'Observe how quickly 10ⁿ jumps: every +3 adds a thousandfold.',
      },
    },
    whyItWorks: {
      title: 'Difference of Exponents = Ratio of Scales',
      prompt: 'Two quantities differ by k orders of magnitude when their ratio is about 10ᵏ. Comparing exponents immediately exposes whether a claim is plausible or absurd—long before reaching for a calculator.',
      formulaReveal: {
        equation: '10ᵇ ÷ 10ᵃ = 10ᵇ⁻ᵃ   (b − a orders of magnitude)',
        caption: 'Subtracting exponents tells you how many factors of 10 separate two scales.',
      },
      workedExample: {
        title: 'Heartbeats in a Lifetime (Fermi Estimate)',
        problem: 'Roughly how many times does a human heart beat in 80 years?',
        steps: [
          { expression: '~1 beat/second', explanation: 'Resting pulse is ~60–70 bpm ≈ 1 beat/s.' },
          { expression: '1 year ≈ 3 × 10⁷ s', explanation: '365 × 24 × 3600 ≈ 3.15 × 10⁷ s.' },
          { expression: '80 × (3 × 10⁷) ≈ 2.4 × 10⁹ beats', explanation: 'Roughly 2 to 3 billion beats (order of magnitude 10⁹).' },
        ],
        takeaway: 'Breaking a hard question into rough powers of 10 gets you within a factor of 2–3 in seconds.',
      },
      goDeeper: {
        title: 'Logarithmic Scales (Richter, Decibels, pH)',
        formula: 'ΔScale = log₁₀(Ratio)',
        body: 'Because human senses and planetary forces span many orders of magnitude, scientists compress them onto logarithmic scales: a magnitude 7 earthquake releases about 10 times the wave amplitude (and ~32 times the energy) of a magnitude 6.',
      },
    },
    yourTurn: {
      title: 'How Many Orders of Magnitude?',
      prompt: 'A virus is about 10⁻⁷ m wide and a human hair is about 10⁻⁴ m wide. How many times wider is the hair than the virus?',
      mathInput: {
        prompt: '10⁻⁴ ÷ 10⁻⁷ =',
        placeholder: 'e.g. 1000',
        acceptedAnswers: ['1000', '1e3'],
        misconceptions: [
          { match: '3', feedback: '3 is the number of orders of magnitude (the exponent). The actual multiplier is 10³ = 1,000.' },
          { match: '0.001', feedback: 'The hair (10⁻⁴) is wider than the virus (10⁻⁷), so divide hair by virus: −4 − (−7) = +3.' },
        ],
        hint: 'Subtract exponents: (−4) − (−7) = +3, then compute 10³.',
        fallbackFeedback: '10⁻⁴ ÷ 10⁻⁷ = 10³ = 1,000.',
        successFeedback: '1,000 times wider (3 orders of magnitude)!',
      },
    },
    applyIt: {
      title: 'Checking a Headline',
      prompt: 'A town of 50,000 people claims it recycled 10,000,000 bottles in one year. How many bottles per person per year is that?',
      mathInput: {
        prompt: 'Bottles per person:',
        placeholder: 'e.g. 200',
        acceptedAnswers: ['200'],
        misconceptions: [
          { match: '20', feedback: 'Check your zeros: 10⁷ ÷ (5 × 10⁴) = (10/5) × 10² = 200.' },
          { match: '2000', feedback: 'Count carefully: 10,000,000 ÷ 50,000 cancels four zeros → 1,000 ÷ 5 = 200.' },
        ],
        hint: 'Write as (1 × 10⁷) ÷ (5 × 10⁴) = 0.2 × 10³.',
        fallbackFeedback: 'Cancel four zeros from both numbers: 1,000 ÷ 5.',
        successFeedback: '200 bottles per person per year (~4 per week)—completely plausible! Order-of-magnitude checks protect you from misleading statistics.',
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Binary Search Across Scales',
        bridgeTitle: 'Adding 10× Data Only Adds ~3 Steps',
        explanation: 'Binary search grows logarithmically with powers of 10—making orders of magnitude the key to algorithm speed.',
        targetLessonId: 'cs-binary-search',
      },
    ],
  }),
];
