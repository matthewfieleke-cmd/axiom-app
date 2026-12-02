import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

export const CS_MODULE_1_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-c-1-1',
    courseCode: 'CS1.1',
    unitId: 'cs-m1',
    title: 'What Makes an Instruction Unambiguous?',
    centralQuestion: 'Why does a computer fail when given instructions that any human easily understands?',
    interactionSummary: 'Program a literal-minded robot on a 5×4 grid to reach a beacon without hitting walls.',
    observableOutcome: 'Rewrite an everyday task as an unambiguous sequence of atomic instructions.',
    prerequisiteIds: [],
    prerequisites: ['No prior programming required'],
    standardsTag: 'CSTA 2-AP-10 · Algorithmic Precision',
    tryFirst: {
      title: 'The Literal Rover Problem',
      prompt:
        'A rover sits at (0, 2) facing East, and a beacon is at (2, 1). A teammate writes: "Walk over to the beacon and stop." Why can’t a literal machine execute that single sentence?',
      quiz: {
        prompt: 'Which missing detail makes "Walk over to the beacon" impossible for a literal machine to execute?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'It leaves out exact step sizes, turning direction, and what to do if an obstacle blocks the path.',
            isCorrect: true,
            feedback:
              'Exactly right. Humans fill in unstated assumptions; a computer can only execute explicit, unambiguous primitive steps.',
          },
          {
            id: 'b',
            label: 'Computers cannot understand English words unless they are written in numbers.',
            isCorrect: false,
            feedback:
              'Even using English keywords like forward() and turn_left() works fine — the failure is ambiguity in what action to take, not the language itself.',
          },
          {
            id: 'c',
            label: 'The sentence is too short to be a real algorithm.',
            isCorrect: false,
            feedback:
              'Great algorithms are often very short! Length is not the issue; precision of each step is.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Command the Literal Robot',
      prompt:
        'Run the starter program first to see what the robot literally does — notice it misses the beacon! Edit the instruction list using forward(), turn_left(), and turn_right() so the rover reaches ★ at (3, 1) without bumping into the wall at (2, 2).',
      widget: {
        type: 'cs-robot-grid',
        mode: 'program',
        width: 5,
        height: 4,
        start: { x: 0, y: 2, dir: 'E' },
        goal: { x: 3, y: 1 },
        walls: [{ x: 2, y: 2 }],
        initialProgram: ['FORWARD', 'FORWARD', 'FORWARD'],
        promptHint: 'Press Step to see where the naive 3-forward plan hits the wall at (2, 2), then fix it.',
      },
    },
    whyItWorks: {
      title: 'Precision Beats Intuition',
      prompt:
        'Every algorithm rests on a fixed vocabulary of primitive actions whose effect is completely determined by the current state.',
      workedExample: {
        title: 'Translating a Detour Around (2, 2)',
        problem: 'Move from (0, 2) facing East to ★ at (3, 1) with a wall at (2, 2).',
        steps: [
          { expression: 'forward()', explanation: 'Moves from (0, 2) to (1, 2), still facing East.' },
          { expression: 'turn_left()', explanation: 'Rotates in place at (1, 2) from East to North — does NOT move a square!' },
          { expression: 'forward()', explanation: 'Moves North to (1, 1), clearing the wall’s row.' },
          { expression: 'turn_right(); forward(); forward()', explanation: 'Faces East, then advances to (2, 1) and (3, 1) ★.' },
        ],
        takeaway: 'Turning changes orientation without changing position; separating those two actions eliminates ambiguity.',
      },
      goDeeper: {
        title: 'Formal Definition of an Algorithm',
        body: 'In computer science, an algorithm is a finite, ordered sequence of well-defined operations that transforms valid inputs into an output and eventually halts.',
      },
    },
    yourTurn: {
      title: 'Spot the First Divergence',
      prompt:
        'A student starts at (0, 0) facing East and wants to reach (1, 1). They write: 1. forward(), 2. turn_left(), 3. forward(). Which step first diverges from their goal?',
      quiz: {
        prompt: 'At which step does the robot first head away from (1, 1)?',
        allowRetry: true,
        options: [
          {
            id: 's1',
            label: 'Step 1 (forward())',
            isCorrect: false,
            feedback: 'Step 1 moves cleanly from (0, 0) to (1, 0), getting closer to (1, 1). Check Step 2!',
          },
          {
            id: 's2',
            label: 'Step 2 (turn_left()) — turning left from East faces North (up, off the grid) instead of South.',
            isCorrect: true,
            feedback: 'Spot on! Tracing orientation step-by-step catches that East + turn_left = North, whereas (1, 1) is South.',
          },
          {
            id: 's3',
            label: 'Step 3 only — turning does not matter until you move.',
            isCorrect: false,
            feedback: 'The mistake was introduced at Step 2 when the robot rotated the wrong way; Step 3 merely revealed it.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Design Without Assumptions',
      prompt:
        'You are writing instructions for a laboratory pipette machine to mix water and dye. Which specification is unambiguous enough for software?',
      quiz: {
        prompt: 'Choose the instruction set a literal machine can execute reliably:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Draw 2.0 mL from vial A, move to vial C, dispense 2.0 mL, rinse tip for 3 seconds.',
            isCorrect: true,
            feedback: 'Every quantity, location, and duration is explicit and measurable.',
          },
          {
            id: 'b',
            label: 'Add a small splash of dye to the water until it looks medium blue.',
            isCorrect: false,
            feedback: '"Small splash" and "medium blue" depend on human judgment rather than concrete thresholds.',
          },
          {
            id: 'c',
            label: 'Mix vial A and vial B nicely, then clean up.',
            isCorrect: false,
            feedback: 'Neither the target vessel, volume, nor cleanup steps are specified.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'State Tracing',
        bridgeTitle: 'Next: Sequence, State & Stepping by Hand',
        explanation: 'Now track position and direction as explicit state variables after every single command.',
        targetLessonId: 'cs-c-1-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-1-2',
    courseCode: 'CS1.2',
    unitId: 'cs-m1',
    title: 'Sequence, State & Stepping by Hand',
    centralQuestion: 'Why does changing the order of two exact same instructions produce a completely different result?',
    interactionSummary: 'Trace a robot’s (x, y, facing) state table by hand and verify it step-by-step on the grid.',
    observableOutcome: 'Construct a hand-trace table of state after each step in a sequential algorithm.',
    prerequisiteIds: ['cs-c-1-1'],
    prerequisites: ['CS1.1 Algorithmic Precision'],
    standardsTag: 'CSTA 2-AP-10 · State & Sequencing',
    tryFirst: {
      title: 'Does Order Matter?',
      prompt:
        'Starting at (1, 1) facing East, compare Program A: [forward(), turn_right()] vs Program B: [turn_right(), forward()]. Will the robot end up on the same square?',
      quiz: {
        prompt: 'Where do Program A and Program B end up?',
        allowRetry: true,
        options: [
          {
            id: 'same',
            label: 'Both end at (2, 1) facing South.',
            isCorrect: false,
            feedback: 'Trace Program B carefully: it turns South FIRST at (1, 1), so forward() moves South to (1, 2), not East to (2, 1).',
          },
          {
            id: 'diff',
            label: 'Program A ends at (2, 1) facing South; Program B ends at (1, 2) facing South.',
            isCorrect: true,
            feedback: 'Exactly! Both face South, yet they stand on different tiles because each instruction depends on the state left by the previous one.',
          },
          {
            id: 'dir',
            label: 'They end on the same square but face different directions.',
            isCorrect: false,
            feedback: 'Both execute exactly one turn_right(), so both end facing South — it is their position that diverges.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Watch State Evolve One Step at a Time',
      prompt:
        'Step through the program below and watch pos=(x, y) and facing update after every command. Try swapping the order of the first turn and forward to observe how state changes.',
      widget: {
        type: 'cs-robot-grid',
        mode: 'program',
        width: 5,
        height: 4,
        start: { x: 1, y: 1, dir: 'E' },
        goal: { x: 3, y: 3 },
        walls: [{ x: 2, y: 2 }],
        initialProgram: ['FORWARD', 'FORWARD', 'TURN_RIGHT', 'FORWARD', 'FORWARD'],
        promptHint: 'Use Step (not Run All) and predict pos=(x, y) before clicking each time.',
      },
    },
    whyItWorks: {
      title: 'State Is Everything the Machine Remembers Right Now',
      prompt:
        'An instruction does not operate in a vacuum — it transforms the current state into the next state. Writing a trace table makes invisible state visible.',
      workedExample: {
        title: 'Hand-Tracing (x, y, dir)',
        problem: 'Trace [turn_right(), forward(), turn_left(), forward()] from (1, 1, E).',
        steps: [
          { expression: 'Start → (1, 1, E)', explanation: 'Record the initial state before Step 1.' },
          { expression: '1. turn_right() → (1, 1, S)', explanation: 'x and y stay 1; facing rotates clockwise to S.' },
          { expression: '2. forward() → (1, 2, S)', explanation: 'Moving South increases y by 1.' },
          { expression: '3. turn_left() → (1, 2, E)', explanation: 'Facing rotates counter-clockwise back to E.' },
          { expression: '4. forward() → (2, 2, E)', explanation: 'Moving East increases x by 1.' },
        ],
        takeaway: 'Every programming bug is easier to find when you write down the state after each line instead of guessing in your head.',
      },
      goDeeper: {
        title: 'Non-Commutativity in Computing',
        body: 'In arithmetic, a + b = b + a (commutative). In state machines and programs, most operations are non-commutative: f(g(state)) ≠ g(f(state)).',
      },
    },
    yourTurn: {
      title: 'Trace Before You Run',
      prompt:
        'Starting at (2, 2) facing North, trace: 1. turn_left(), 2. forward(), 3. turn_left(), 4. forward(). What is the final (x, y) coordinate?',
      quiz: {
        prompt: 'Select the robot’s exact final coordinates:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '(1, 3) facing South',
            isCorrect: true,
            feedback: 'Clean trace: N → turn_left(W) → forward(1, 2) → turn_left(S) → forward(1, 3).',
          },
          {
            id: 'b',
            label: '(3, 1) facing South',
            isCorrect: false,
            feedback: 'Check Step 1: turning left from North faces West (decreasing x to 1), not East.',
          },
          {
            id: 'c',
            label: '(1, 1) facing North',
            isCorrect: false,
            feedback: 'Step 3 turned left a second time from West to South, so Step 4 increased y from 2 to 3.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Swapping Two Cups Without Spilling',
      prompt:
        'Suppose variable left = "water" and right = "oil". A programmer writes:\nleft = right\nright = left\nWhat do left and right hold afterward?',
      quiz: {
        prompt: 'Trace those two lines literally — what happens?',
        allowRetry: true,
        options: [
          {
            id: 'both-oil',
            label: 'Both hold "oil" — line 1 overwrote "water" before line 2 could save it.',
            isCorrect: true,
            feedback: 'Classic state-order trap! Because line 1 changed left to "oil", line 2 just copied "oil" back into right. You need a temporary cup (or Python’s left, right = right, left).',
          },
          {
            id: 'swapped',
            label: 'left holds "oil" and right holds "water".',
            isCorrect: false,
            feedback: 'Trace line 1 first: after left = right, what is stored in left? "oil"! The original "water" is already gone.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Counterexamples',
        bridgeTitle: 'Next: Finding Counterexamples That Break a Rule',
        explanation: 'Use state tracing to break flawed algorithms on purpose.',
        targetLessonId: 'cs-c-1-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-1-3',
    courseCode: 'CS1.3',
    unitId: 'cs-m1',
    title: 'Finding Counterexamples That Break a Rule',
    centralQuestion: 'How can a single well-chosen input disprove an algorithm that works on ten examples?',
    interactionSummary: 'Toggle walls on the robot grid to construct a counterexample that breaks a naive route plan.',
    observableOutcome: 'Construct a valid counterexample input that exposes a hidden assumption in an algorithm.',
    prerequisiteIds: ['cs-c-1-2'],
    prerequisites: ['CS1.2 State Tracing'],
    standardsTag: 'CSTA 2-AP-17 · Testing & Counterexamples',
    tryFirst: {
      title: 'The "Always Go East First" Claim',
      prompt:
        'A designer claims: "To get from (0, 0) to (3, 2), just walk East 3 times, then South 2 times. That always works as long as (3, 2) isn’t blocked!" Is that claim true?',
      quiz: {
        prompt: 'What disproves the designer’s claim?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A single wall placed at (1, 0) breaks the East-first plan even though a valid South-first path exists.',
            isCorrect: true,
            feedback: 'One valid counterexample is all it takes to disprove a universal "always works" claim!',
          },
          {
            id: 'b',
            label: 'You need at least five different broken grids to prove the rule is flawed.',
            isCorrect: false,
            feedback: 'Ten passing examples never prove correctness, but ONE counterexample completely disproves a universal claim.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Break the Naive Plan with One Wall',
      prompt:
        'Below, the robot successfully reaches ★ using an East-then-South script. Tap any single empty square along its path to place a wall and press Run All to watch your counterexample break the plan — while leaving another open route to ★!',
      widget: {
        type: 'cs-robot-grid',
        mode: 'counterexample',
        width: 5,
        height: 4,
        start: { x: 0, y: 0, dir: 'E' },
        goal: { x: 3, y: 2 },
        walls: [],
        initialProgram: ['FORWARD', 'FORWARD', 'FORWARD', 'TURN_RIGHT', 'FORWARD', 'FORWARD'],
        allowWallToggle: true,
        promptHint: 'Click cell (2, 0) to add a wall, then press Run All to watch the robot bump.',
      },
    },
    whyItWorks: {
      title: 'Testing Is Adversarial Thinking',
      prompt:
        'Good programmers do not only test inputs they hope will pass — they actively hunt for the smallest valid input that breaks an assumption.',
      workedExample: {
        title: 'Disproving "Largest Number Is Always Positive"',
        problem: 'Find a counterexample to a function that starts best = 0 before scanning a list for the maximum.',
        steps: [
          { expression: 'Claim: best = 0 works for any non-empty list.', explanation: 'Works for [3, 9, 2] and [-5, 4].' },
          { expression: 'Counterexample: [-8, -3, -10]', explanation: 'Every item is negative, so none beats 0.' },
          { expression: 'Actual output: 0 (not even in the list!)', explanation: 'True maximum is -3. Fixing it requires starting best = items[0].' },
        ],
        takeaway: 'Ask: "What hidden assumption is this rule making?" Then build an input that violates that assumption.',
      },
      goDeeper: {
        title: 'Dijkstra’s Maxim on Testing',
        body: 'Edsger Dijkstra famously noted: "Program testing can be used to show the presence of bugs, but never to show their absence." Counterexamples sharpen both specs and proofs.',
      },
    },
    yourTurn: {
      title: 'Break the Median Shortcut',
      prompt:
        'Someone says: "To find the middle value of a list of 3 numbers, just return items[1]." Which input is a counterexample?',
      quiz: {
        prompt: 'Choose the input where items[1] is NOT the median:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '[10, 2, 5]',
            isCorrect: true,
            feedback: 'Great counterexample! items[1] is 2, which is the smallest value — the true median is 5. The shortcut secretly assumed the list was sorted.',
          },
          {
            id: 'b',
            label: '[2, 5, 10]',
            isCorrect: false,
            feedback: 'On [2, 5, 10], items[1] is 5, which IS the median — that passes the flawed rule instead of breaking it.',
          },
          {
            id: 'c',
            label: '[10, 5, 2]',
            isCorrect: false,
            feedback: 'Even reversed, 5 sits in the middle at index 1! Try putting the smallest or largest number in the middle slot.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Find the Input That Breaks a Name Formatter',
      prompt:
        'A program splits a person’s name on the first space to get first_name and last_name. Which valid real-world name breaks that assumption?',
      quiz: {
        prompt: 'Which input exposes a hidden assumption in "split on one space"?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A single-word name like "Aristotle" (no space) or a three-part name like "Mary Jane Watson".',
            isCorrect: true,
            feedback: 'Both violate the unstated assumption that every name has exactly one space.',
          },
          {
            id: 'b',
            label: '"Ada Lovelace"',
            isCorrect: false,
            feedback: '"Ada Lovelace" has exactly one space, so it confirms the assumption rather than exposing it.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Problem Contracts',
        bridgeTitle: 'Next: Turning a Real Question into Inputs & Outputs',
        explanation: 'Define explicit input/output contracts so edge cases are never surprises.',
        targetLessonId: 'cs-c-1-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-1-4',
    courseCode: 'CS1.4',
    unitId: 'cs-m1',
    title: 'Turning a Real Question into Inputs & Outputs',
    centralQuestion: 'How do you translate a fuzzy real-world question into a clean computational problem?',
    interactionSummary: 'Trace a Python problem contract that converts raw sensor temperatures into a frost alert.',
    observableOutcome: 'Specify inputs, outputs, constraints, and success criteria before writing code.',
    prerequisiteIds: ['cs-c-1-3'],
    prerequisites: ['CS1.3 Counterexamples'],
    standardsTag: 'CSTA 2-AP-10 · Problem Decomposition',
    tryFirst: {
      title: 'From Question to Specification',
      prompt:
        'A greenhouse farmer asks: "Did it freeze last night?" Before writing any code, what must you define precisely?',
      quiz: {
        prompt: 'Which combination turns that question into a solvable computer problem?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Input: list of Celsius readings from last night. Rule: freezing means <= 0.0°C. Output: True or False.',
            isCorrect: true,
            feedback: 'Clean contract! You defined the input shape, exact threshold (including 0.0°C!), and output type.',
          },
          {
            id: 'b',
            label: 'Ask the computer to "check the weather outside".',
            isCorrect: false,
            feedback: 'That leaves the data source, temperature scale, and freezing threshold undefined.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Trace a Problem Contract in Python',
      prompt:
        'Step through this short Python program. Notice how the real-world question ("Did it freeze?") becomes a clear input list, a rule (temp <= 0), and a Boolean answer.',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `temps = [2.5, 0.0, 1.4]
froze = False
for t in temps:
    if t <= 0:
        froze = True
print(froze)`,
        pauseBeforeStep: 5,
        predictQuestion: 'When t is 0.0, what happens to the variable froze?',
        predictOptions: [
          {
            id: 't',
            label: 'froze becomes True because 0.0 <= 0 is True',
            isCorrect: true,
            feedback: 'Correct! Including the boundary 0.0 with <= matches water’s freezing point.',
          },
          {
            id: 'f',
            label: 'froze stays False because 0.0 is not negative',
            isCorrect: false,
            feedback: 'Check line 4: the condition is t <= 0 (less than OR equal to 0), not t < 0.',
          },
        ],
        promptHint: 'Step through the loop and pause when t reaches 0.0.',
      },
    },
    whyItWorks: {
      title: 'Input → Rule → Output',
      prompt:
        'Every computational solution is a contract: given inputs obeying clear preconditions, produce an output obeying clear postconditions.',
      workedExample: {
        title: 'Specifying a Bus Arrival Helper',
        problem: 'Question: "How long until the next bus?"',
        steps: [
          { expression: 'Inputs: now_min (int), schedule (sorted list of ints)', explanation: 'Represent times as minutes since midnight to avoid messy clock math.' },
          { expression: 'Output: minutes to wait (int), or None if no buses remain', explanation: 'Explicitly plan what happens after the last bus!' },
          { expression: 'Example: now=50, schedule=[30, 45, 62] → 12', explanation: 'Concrete examples verify understanding before coding.' },
        ],
        takeaway: 'Half of programming happens before touching the keyboard: choosing clean data representations and contracts.',
      },
      goDeeper: {
        title: 'Preconditions & Postconditions',
        body: 'In formal software engineering, specifying preconditions (what inputs must satisfy) and postconditions (what the output guarantees) lets separate teams build pieces that fit together reliably.',
      },
    },
    yourTurn: {
      title: 'Spot the Missing Output Case',
      prompt:
        'For the bus arrival helper above (inputs: now_min and schedule), what output case did a programmer forget if their code assumes a bus is always found?',
      quiz: {
        prompt: 'Which real-world scenario breaks that assumption?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'The rider checks after the final bus of the night has already departed (or schedule is empty).',
            isCorrect: true,
            feedback: 'Yes! Defining a clear return value like None prevents crashes when no match exists.',
          },
          {
            id: 'b',
            label: 'The rider arrives exactly 5 minutes before a bus.',
            isCorrect: false,
            feedback: 'That is the ordinary happy path — look for when NO bus in schedule is >= now_min.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Choose the Cleanest Representation',
      prompt:
        'You want to track which minutes an Odyssey field station lost power during an hour. Which input representation is cleanest for a computer to analyze?',
      quiz: {
        prompt: 'Select the best machine-ready representation:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A list of [minute, temperature_c] rows like [[10, 17.2], [11, 17.5], [13, 18.0]]',
            isCorrect: true,
            feedback: 'Structured numeric pairs let programs sort by minute, query ranges, and spot missing integers immediately — just like our Capstone!',
          },
          {
            id: 'b',
            label: 'A paragraph of diary notes describing how warm the afternoon felt.',
            isCorrect: false,
            feedback: 'Freeform prose is ambiguous and hard to sort or detect exact minute gaps from.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Edge-Case Testing',
        bridgeTitle: 'Next: Edge Cases from Day One',
        explanation: 'Test empty inputs, single items, and boundaries right alongside the happy path.',
        targetLessonId: 'cs-c-1-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-1-5',
    courseCode: 'CS1.5',
    unitId: 'cs-m1',
    title: 'Edge Cases from Day One: Empty, Single & Boundary Inputs',
    centralQuestion: 'Why do bugs hide at the edges — empty lists, single items, duplicates, and exact thresholds?',
    interactionSummary: 'Run and repair a Python average() function in the live editor so it handles empty and single-element inputs.',
    observableOutcome: 'Write and pass boundary tests for empty inputs, single-item collections, and repeated values.',
    prerequisiteIds: ['cs-c-1-4'],
    prerequisites: ['CS1.4 Inputs & Outputs'],
    standardsTag: 'CSTA 2-AP-17 · Boundary Testing',
    tryFirst: {
      title: 'The Crashing Average',
      prompt:
        'A weather app computes average temperature with:\n`return sum(temps) / len(temps)`\nIt passes `[10, 20, 30]` and `[15]`. What single input crashes it immediately?',
      quiz: {
        prompt: 'Which valid input causes a runtime crash?',
        allowRetry: true,
        options: [
          {
            id: 'empty',
            label: '[] (an empty list — len(temps) is 0, causing ZeroDivisionError)',
            isCorrect: true,
            feedback: 'Exactly! Checking `if len(temps) == 0: return None` before dividing prevents the crash.',
          },
          {
            id: 'neg',
            label: '[-5, -10]',
            isCorrect: false,
            feedback: 'Negative numbers divide cleanly: (-15) / 2 = -7.5. What value makes the denominator zero?',
          },
          {
            id: 'dup',
            label: '[12, 12, 12]',
            isCorrect: false,
            feedback: 'Repeated values average cleanly to 12.0. Think about when len(temps) equals 0!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Fix the Empty-List Crash Live in Python',
      prompt:
        'Run the code below first to see the test for [] fail with ZeroDivisionError. Then add a guard so safe_average([]) returns None and re-run the tests!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def safe_average(nums):
    # Add an empty-list guard so [] returns None instead of crashing
    return sum(nums) / len(nums)`,
        editorHint: 'Before the return line, add:\n    if len(nums) == 0:\n        return None',
        functionTest: {
          fnName: 'safe_average',
          cases: [
            { label: 'Normal list [10, 20, 30]', args: [[10, 20, 30]], expected: 20 },
            { label: 'Single item [7]', args: [[7]], expected: 7 },
            { label: 'Repeated values [4, 4, 4]', args: [[4, 4, 4]], expected: 4 },
            { label: 'Empty list []', args: [[]], expected: null },
          ],
        },
        promptHint: 'Press Run & Check Tests, observe the crash on [], then guard len(nums) == 0.',
      },
    },
    whyItWorks: {
      title: 'The Four Universal Edge-Case Probes',
      prompt:
        'Whenever you design or test any program, immediately probe four regions where assumptions break.',
      workedExample: {
        title: 'The 4-Point Edge-Case Checklist',
        problem: 'Design test cases for count_passing(scores, cutoff).',
        steps: [
          { expression: '1. Empty: count_passing([], 70) → 0', explanation: 'Does the loop run zero times cleanly?' },
          { expression: '2. Single item: count_passing([70], 70) → 1', explanation: 'Does a 1-element list work without index errors?' },
          { expression: '3. Exact boundary: 69 vs 70 vs 71', explanation: 'Catches < vs <= off-by-one bugs.' },
          { expression: '4. Repeated values: [70, 70, 70] → 3', explanation: 'Ensures duplicates are counted, not silently collapsed.' },
        ],
        takeaway: 'Empty, Single, Boundary, and Repeated — testing those four inputs catches most beginner and production bugs.',
      },
      goDeeper: {
        title: 'Equivalence Partitioning & Boundary Value Analysis',
        body: 'Software QA formalizes this as Boundary Value Analysis: bugs cluster at the edges of input intervals (0, 1, exact cutoff, max length) far more often than in the middle.',
      },
    },
    yourTurn: {
      title: 'Spot the Boundary Bug',
      prompt:
        'A museum gives free entry to visitors aged 12 and under. A developer writes `if age < 12: free = True`. Which test age exposes the bug?',
      quiz: {
        prompt: 'Which exact input exposes the divergence between the rule and the code?',
        allowRetry: true,
        options: [
          {
            id: '12',
            label: 'age = 12 (code gives False, rule says True)',
            isCorrect: true,
            feedback: 'Direct hit! Testing the exact boundary (12) immediately separates < from <=.',
          },
          {
            id: '10',
            label: 'age = 10',
            isCorrect: false,
            feedback: 'Both < 12 and <= 12 return True for 10, so 10 hides the bug.',
          },
          {
            id: '15',
            label: 'age = 15',
            isCorrect: false,
            feedback: 'Both < 12 and <= 12 return False for 15, so 15 hides the bug.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Test a Duplicate-Safe Maximum',
      prompt:
        'A function finds the index of the FIRST occurrence of the maximum value in a list. Which test case checks whether it accidentally returns the LAST occurrence instead?',
      quiz: {
        prompt: 'Pick the test case that distinguishes first vs last maximum:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '[3, 9, 5, 9, 1] — should return index 1, not index 3',
            isCorrect: true,
            feedback: 'Repeating the maximum value 9 at two indices cleanly distinguishes > (keeps first) from >= (overwrites with last).',
          },
          {
            id: 'b',
            label: '[3, 9, 5, 2, 1]',
            isCorrect: false,
            feedback: 'With only one 9, both first-max and last-max return index 1!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Loops & Pattern Recognition',
        bridgeTitle: 'Next: Repeat Without Rewriting',
        explanation: 'Spot repeated patterns so one concise loop replaces copy-pasted commands.',
        targetLessonId: 'cs-c-1-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-1-6',
    courseCode: 'CS1.6',
    unitId: 'cs-m1',
    title: 'Repeat Without Rewriting: Recognizing Patterns & Loops',
    centralQuestion: 'When should a repeated sequence of steps become a loop instead of copy-pasted lines?',
    interactionSummary: 'Replace repeated robot forward commands with compact repeat blocks on a hallway grid.',
    observableOutcome: 'Compress repetitive instructions into a counted loop and calculate total steps executed.',
    prerequisiteIds: ['cs-c-1-2'],
    prerequisites: ['CS1.2 State Tracing'],
    standardsTag: 'CSTA 2-AP-12 · Iteration Fundamentals',
    tryFirst: {
      title: 'The 100-Tile Corridor',
      prompt:
        'Suppose a robot must walk down a straight corridor of 100 tiles. Why is writing a loop `for step in range(100): forward()` far better than pasting `forward()` 100 times?',
      quiz: {
        prompt: 'What is the biggest advantage of using a loop?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'It is easy to verify and change (changing 100 to 120 edits one number instead of counting 100 lines).',
            isCorrect: true,
            feedback: 'Yes! Loops capture repetition as structure, preventing off-by-one counting mistakes and scaling to any size.',
          },
          {
            id: 'b',
            label: 'A loop makes the robot teleport across all 100 tiles in zero steps.',
            isCorrect: false,
            feedback: 'The robot still takes 100 physical steps! Loops compress the program description, not the physical distance.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Compress the Path with Repeat Blocks',
      prompt:
        'Guide the robot from (0, 1) to ★ at (4, 3) using repeat 2: forward() and turns so the program stays short and readable.',
      widget: {
        type: 'cs-robot-grid',
        mode: 'loop',
        width: 5,
        height: 4,
        start: { x: 0, y: 1, dir: 'E' },
        goal: { x: 4, y: 3 },
        walls: [{ x: 2, y: 2 }],
        initialProgram: ['REPEAT_2_FORWARD', 'REPEAT_2_FORWARD', 'TURN_RIGHT'],
        promptHint: 'Run the starter program to see where it stops, then add one repeat block to finish!',
      },
    },
    whyItWorks: {
      title: 'Same Body, Varying Count',
      prompt:
        'A loop separates WHAT to do (the loop body) from HOW MANY TIMES to do it (the iteration count).',
      workedExample: {
        title: 'From Copy-Paste to Python for-Loop',
        problem: 'Advance 4 tiles East, turn right, then advance 2 tiles South.',
        steps: [
          { expression: 'for i in range(4): forward()', explanation: 'Runs forward() when i = 0, 1, 2, 3 (4 times total).' },
          { expression: 'turn_right()', explanation: 'Executes once outside the loop (not indented!).' },
          { expression: 'for i in range(2): forward()', explanation: 'Runs forward() twice to reach the goal.' },
        ],
        takeaway: 'Indentation in Python decides which lines belong inside the loop and which run only once afterward.',
      },
      goDeeper: {
        title: 'DRY Principle & Parameterization',
        body: 'Turning a hardcoded repeat count into a variable N turns a one-off script into a general algorithm that handles corridors of any length.',
      },
    },
    yourTurn: {
      title: 'Watch the Indentation!',
      prompt:
        'Look at:\n```python\nfor i in range(3):\n    forward()\n    turn_right()\n```\nHow many times does `turn_right()` execute?',
      quiz: {
        prompt: 'Count how many right turns happen:',
        allowRetry: true,
        options: [
          {
            id: '3',
            label: '3 times — because turn_right() is indented inside the loop.',
            isCorrect: true,
            feedback: 'Correct! Every indented line under `for` repeats on every iteration.',
          },
          {
            id: '1',
            label: '1 time at the end.',
            isCorrect: false,
            feedback: 'Check the indentation of turn_right(): it lines up with forward(), so it runs inside every pass of the loop.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Perimeter Patrol',
      prompt:
        'A security drone must fly around a square courtyard (4 equal sides of 6 meters each, turning 90° right at every corner). What loop structure expresses this cleanly?',
      quiz: {
        prompt: 'Select the cleanest loop structure:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Repeat 4 times: [fly forward 6 meters, turn right 90°].',
            isCorrect: true,
            feedback: 'Nesting the 6-meter side inside a 4-side loop mirrors the square’s exact symmetry.',
          },
          {
            id: 'b',
            label: 'Repeat 24 times: [fly forward 1 meter, turn right 90°].',
            isCorrect: false,
            feedback: 'Turning 90° after every 1 meter spins the drone in tiny 1×1 squares instead of a 6×6 courtyard!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Conditionals & Sensing',
        bridgeTitle: 'Next: Decisions in the Wild',
        explanation: 'Give the robot a sensor rule so it reacts to walls instead of blindly following a fixed path.',
        targetLessonId: 'cs-c-1-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-1-7',
    courseCode: 'CS1.7',
    unitId: 'cs-m1',
    title: 'Decisions in the Wild: Sensing Before Moving',
    centralQuestion: 'How can one program handle environments it has never seen before?',
    interactionSummary: 'Use conditional `if wall: turn_right()` commands so the robot adapts when walls change.',
    observableOutcome: 'Explain how a conditional branch lets a single algorithm adapt to multiple valid inputs.',
    prerequisiteIds: ['cs-c-1-3', 'cs-c-1-6'],
    prerequisites: ['CS1.3 Counterexamples', 'CS1.6 Loops'],
    standardsTag: 'CSTA 2-AP-12 · Selection & Branching',
    tryFirst: {
      title: 'Blind Script vs. Sensor Rule',
      prompt:
        'A corridor might have a closed gate right in front of the robot, or it might be open. Why does a fixed script without any `if` check fail on at least one of those two worlds?',
      quiz: {
        prompt: 'Why is a conditional check required?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A fixed script always takes the exact same turn regardless of the input, so it cannot adapt to both worlds.',
            isCorrect: true,
            feedback: 'Yes! Branching lets the program inspect the world at runtime and choose the right path.',
          },
          {
            id: 'b',
            label: 'Fixed scripts can only move East.',
            isCorrect: false,
            feedback: 'Fixed scripts can turn any direction, but they cannot change their decision based on sensor input.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Test Your Conditional Rule on Two Worlds',
      prompt:
        'Run the conditional program below with the wall at (2, 1). Then click cell (2, 1) to REMOVE the wall and run the exact same program again — watch how `if wall: turn_right()` behaves differently!',
      widget: {
        type: 'cs-robot-grid',
        mode: 'conditional',
        width: 5,
        height: 4,
        start: { x: 0, y: 1, dir: 'E' },
        goal: { x: 1, y: 3 },
        walls: [{ x: 2, y: 1 }],
        initialProgram: ['FORWARD', 'IF_WALL_TURN_RIGHT', 'FORWARD', 'FORWARD'],
        allowWallToggle: true,
        promptHint: 'Run with the wall at (2, 1) to reach ★, then click (2, 1) to toggle the wall off and observe!',
      },
    },
    whyItWorks: {
      title: 'Branching Splits One Timeline into Two',
      prompt:
        'An `if` statement evaluates a True/False test right when execution reaches it, then runs or skips the indented block.',
      workedExample: {
        title: 'Sensing Before Moving',
        problem: 'Trace `if wall_ahead(): turn_right()` followed by `forward()`.',
        steps: [
          { expression: 'World A (wall at (2, 1)): wall_ahead() is True', explanation: 'Executes turn_right() → faces South, then forward() moves to (1, 2).' },
          { expression: 'World B (no wall at (2, 1)): wall_ahead() is False', explanation: 'Skips turn_right() → keeps facing East, then forward() moves to (2, 1).' },
        ],
        takeaway: 'Every `if` statement creates two paths through your code; always trace BOTH the True and False branches.',
      },
      goDeeper: {
        title: 'Branch Coverage in Testing',
        body: 'A single test run only exercises one side of an `if`. Achieving 100% branch coverage requires at least one test where the condition is True and one where it is False.',
      },
    },
    yourTurn: {
      title: 'Trace Both Branches',
      prompt:
        'Suppose `x = 5` and we run:\n```python\nif x > 10:\n    x = x - 3\nx = x + 1\n```\nWhat is `x` at the end?',
      quiz: {
        prompt: 'What is the final value of x?',
        allowRetry: true,
        options: [
          {
            id: '6',
            label: '6',
            isCorrect: true,
            feedback: 'Correct! 5 > 10 is False, so `x = x - 3` is skipped, while the unindented `x = x + 1` still runs: 5 + 1 = 6.',
          },
          {
            id: '3',
            label: '3',
            isCorrect: false,
            feedback: 'First divergence at line 1: is 5 > 10 True? No! So line 2 (`x = x - 3`) does not run.',
          },
          {
            id: '5',
            label: '5',
            isCorrect: false,
            feedback: 'Check the indentation of `x = x + 1`: it is NOT inside the `if`, so it runs either way.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Guard Before You Act',
      prompt:
        'A greenhouse vent motor must open when temp > 28°C, close when temp < 18°C, and do nothing in between. How many test temperatures are needed to exercise every branch?',
      quiz: {
        prompt: 'Select the minimum test suite covering all 3 branches:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'At least 3 temperatures (e.g., 15°C, 22°C, 30°C — plus boundaries 18°C and 28°C).',
            isCorrect: true,
            feedback: 'Each branch (cold, comfort band, hot) needs a test, and boundaries 18 and 28 verify strict vs inclusive comparisons.',
          },
          {
            id: 'b',
            label: '1 temperature (30°C) proves the whole thermostat works.',
            isCorrect: false,
            feedback: 'Testing only 30°C never executes the cold branch or the idle middle band!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'First-Divergence Debugging',
        bridgeTitle: 'Next: Tracing Someone Else’s Bug to the First Divergence',
        explanation: 'Combine hand-tracing, edge cases, and branches to locate bugs systematically.',
        targetLessonId: 'cs-c-1-8',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-1-8',
    courseCode: 'CS1.8',
    unitId: 'cs-m1',
    title: 'Tracing Someone Else’s Bug to the First Divergence',
    centralQuestion: 'When a program gives the wrong final answer, how do you locate the exact line where reality diverged from intent?',
    interactionSummary: 'Pause a buggy Python counter mid-execution, predict the variable state, and pinpoint the first divergent line.',
    observableOutcome: 'Identify the earliest execution step where actual program state diverges from expected state.',
    prerequisiteIds: ['cs-c-1-5', 'cs-c-1-7'],
    prerequisites: ['CS1.5 Edge Cases', 'CS1.7 Conditionals'],
    standardsTag: 'CSTA 2-AP-17 · Systematic Debugging',
    tryFirst: {
      title: 'Why Guessing Wastes Time',
      prompt:
        'A 10-line program should print `3` (the count of readings above 20°C), but it prints `1`. What is the fastest, most reliable way to find the bug?',
      quiz: {
        prompt: 'What should you do first?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Trace the variables line-by-line on a small input and find the FIRST line where a variable differs from what you expected.',
            isCorrect: true,
            feedback: 'Exactly! Every bug has a first moment of divergence — finding that exact line turns guessing into certainty.',
          },
          {
            id: 'b',
            label: 'Randomly change > to >= and re-run until the answer happens to be 3.',
            isCorrect: false,
            feedback: 'Shotgun edits might pass one input by accident while breaking other inputs.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Catch the Reset-Inside-Loop Bug',
      prompt:
        'This program tries to count how many readings in `[24, 18, 29, 25]` are above 20. Step through it — watch `count` closely when `t = 18` and `t = 29`!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `temps = [24, 18, 29, 25]
for t in temps:
    count = 0
    if t > 20:
        count = count + 1
print(count)`,
        pauseBeforeStep: 6,
        predictQuestion: 'We are about to run line 3 (`count = 0`) on the SECOND item (t = 18). What happens to the 1 we already counted for 24?',
        predictOptions: [
          {
            id: 'wiped',
            label: 'count gets wiped back to 0! Line 3 is inside the loop by mistake.',
            isCorrect: true,
            feedback: 'Bingo! That is the exact first divergence: initializing count = 0 inside the loop erases prior iterations.',
          },
          {
            id: 'kept',
            label: 'Python remembers count = 1 and ignores count = 0.',
            isCorrect: false,
            feedback: 'Python is completely literal: running `count = 0` overwrites count with 0 every single iteration.',
          },
        ],
        promptHint: 'Step through the first item (24), then watch what happens on item 2!',
      },
    },
    whyItWorks: {
      title: 'Compare Expected State vs. Actual State',
      prompt:
        'Debugging is science: form a prediction for each line, observe the actual variable table, and stop at the earliest mismatch.',
      workedExample: {
        title: 'Fixing the First Divergence',
        problem: 'Move `count = 0` to its proper position.',
        steps: [
          { expression: 'Before loop: count = 0', explanation: 'Initialize accumulator ONCE before iteration begins.' },
          { expression: 'Inside loop: if t > 20: count = count + 1', explanation: 'Now count progresses 0 → 1 (24) → 1 (18) → 2 (29) → 3 (25).' },
          { expression: 'Test empty input []: prints 0', explanation: 'Bonus check: moving count = 0 before the loop ALSO prevents NameError when temps is empty!' },
        ],
        takeaway: 'Notice how fixing the root divergence also fixed a hidden empty-list crash!',
      },
      goDeeper: {
        title: 'Loop Invariants Make Divergence Obvious',
        body: 'State your invariant in plain English: "After checking k items, count equals the number of items > 20 among the first k." The instant a line violates that sentence, you found the bug.',
      },
    },
    yourTurn: {
      title: 'Debug the Totalizer',
      prompt:
        'A program sums `[4, 6, 10]`:\n```python\ntotal = 0\nfor x in [4, 6, 10]:\n    total = x\nprint(total)\n```\nOn which item does `total` first diverge from the running sum?',
      quiz: {
        prompt: 'Pinpoint the first divergence:',
        allowRetry: true,
        options: [
          {
            id: 'first',
            label: 'On the 1st item (x = 4)',
            isCorrect: false,
            feedback: 'On x = 4, running sum is 4 and `total = 4` happens to match! Keep tracing to the 2nd item.',
          },
          {
            id: 'second',
            label: 'On the 2nd item (x = 6) — total becomes 6 instead of 4 + 6 = 10.',
            isCorrect: true,
            feedback: 'Sharp eye! Line 3 used `total = x` instead of `total = total + x`, which first diverges on the second element.',
          },
          {
            id: 'third',
            label: 'Only on print(total) at the end.',
            isCorrect: false,
            feedback: 'print() only displays the already-broken value; the state already diverged back on x = 6.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Verify Your Fix on Edge Cases',
      prompt:
        'After fixing `total = total + x`, which three test inputs give you strong confidence the sum function works generally?',
      quiz: {
        prompt: 'Pick the strongest small test suite:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '[] (empty → 0), [5] (single → 5), and [-3, 3, 10] (negatives & multi-item → 10)',
            isCorrect: true,
            feedback: 'Covering empty, single, and signed multi-item inputs verifies initialization, looping, and arithmetic together.',
          },
          {
            id: 'b',
            label: '[1, 2, 3], [2, 3, 4], and [3, 4, 5]',
            isCorrect: false,
            feedback: 'All three are 3-element positive lists — they repeat the same case instead of testing empty or negative edges.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Bits & Information',
        bridgeTitle: 'Next Module: Bits & Binary Representation',
        explanation: 'Now see how computers represent numbers, text, and logic using nothing but 0s and 1s.',
        targetLessonId: 'cs-c-2-1',
      },
    ],
  }),
];
