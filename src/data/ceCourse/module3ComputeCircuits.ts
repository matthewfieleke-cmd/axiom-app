import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_3_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-c-3-1',
    unitId: 'ce-m3',
    courseCode: 'CE3.1',
    title: 'Multiplexers: Steering Data Wires Like a Railroad Switch',
    subtitle: 'Choosing which signal reaches a shared bus without physically rewiring anything',
    centralQuestion: 'Two data sources need to share one wire into an ALU — how can a control bit choose between them electronically?',
    interactionSummary: 'Probe every internal wire of a 2-to-1 Multiplexer while switching Sel between 0 and 1',
    observableOutcome: 'Trace how NOT(Sel) silences the unselected AND lane so only the chosen data bit reaches Out',
    prerequisiteIds: ['ce-c-2-8'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Steer D0 or D1 Onto the Output',
      prompt:
        'A plain OR gate blurs two signals together. This **2-to-1 Multiplexer (MUX)** uses a `Sel` wire to pick cleanly between `D0` and `D1`. Set `D0 = 1`, `D1 = 0`, toggle `Sel`, and probe the four internal wires.',
      widget: { type: 'ce-compute-probe', mode: 'mux-2to1', initialA: 1, initialB: 0, initialSel: 0 },
      insightCallout:
        'Multiplexers are the traffic switches of every CPU — routing registers, immediates, and ALU results onto shared buses.',
    },
    buildDiscover: {
      title: 'Probe the Blocked Lane',
      prompt:
        'Set `D0 = 1`, `D1 = 0`, and `Sel = 1`. Even though `D0` is `1`, click **Top AND (D0·~Sel)** to see why `D0` cannot leak into the output.',
      widget: { type: 'ce-compute-probe', mode: 'mux-2to1', initialA: 1, initialB: 0, initialSel: 1 },
      quizPrompt: 'When Sel = 1 and D0 = 1, why does the Top AND gate output 0?',
      options: [
        {
          id: 'a',
          label: 'Because NOT(Sel) = 0, forcing (1 AND 0) = 0 and blocking D0',
          isCorrect: true,
          feedback: 'Exact! AND-ing with 0 acts as a closed valve, silencing the unselected input cleanly.',
        },
        {
          id: 'b',
          label: 'Because D0 automatically resets to 0',
          isCorrect: false,
          feedback: 'D0 stays 1 on its input wire — the Top AND gate blocks it from passing forward.',
        },
        {
          id: 'c',
          label: 'Because the final OR gate ignores top inputs',
          isCorrect: false,
          feedback: 'The OR gate listens to both lanes equally; it relies on the unselected AND gate outputting 0.',
        },
      ],
    },
    whyItWorks: {
      title: 'AND Gates as Controllable Valves',
      prompt:
        'Remember: `X AND 1 = X` (open valve) and `X AND 0 = 0` (closed valve). A multiplexer pairs inverted select bits with AND valves so exactly one input reaches the final OR gate.',
      equation: 'MUX(D0, D1, Sel) = (D0 · ¬Sel) + (D1 · Sel)',
      equationCaption: 'K select wires can steer 2^K data inputs onto one output.',
      workedExample: {
        title: 'Scaling to a 4-to-1 MUX',
        problem: 'How many select wires are needed to choose among 4 ALU operations (ADD, SUB, AND, OR)?',
        steps: [
          { expression: '2^K ≥ 4  ⇒  K = 2 select wires (S1, S0)', explanation: 'The 4 binary codes 00, 01, 10, 11 select one of 4 lanes.' },
          { expression: 'Each lane passes only when its unique 2-bit code matches', explanation: 'All other 3 lanes output 0 into the final OR.' },
        ],
        takeaway: 'Every time software writes an `if` or picks an ALU operation, hardware uses a MUX.',
      },
      professorBody:
        'To steer a whole 8-bit number (like selecting Register R0 vs. R1), engineers simply place 8 identical 2-to-1 MUXes side by side sharing the same `Sel` wire.',
    },
    yourTurn: {
      title: 'Diagnose a Broken MUX',
      prompt: 'On a 2-to-1 MUX, you set `D0 = 1, D1 = 0, Sel = 1`, yet `Out` reads `1`. You probe `Bot AND = 0`, `Top AND = 1`, and `NOT(Sel) = 1`.',
      quizPrompt: 'Which specific component inside the MUX is faulty?',
      options: [
        {
          id: 'a',
          label: 'The NOT inverter on Sel (it output 1 even though Sel = 1)',
          isCorrect: true,
          feedback: 'Spot-on wire-level diagnosis! Because NOT(Sel) stuck at 1, Top AND leaked D0=1 onto Out.',
        },
        {
          id: 'b',
          label: 'The Bottom AND gate',
          isCorrect: false,
          feedback: 'Bot AND correctly computed D1(0) AND Sel(1) = 0.',
        },
        {
          id: 'c',
          label: 'The Final OR gate',
          isCorrect: false,
          feedback: 'The OR gate faithfully computed 1 OR 0 = 1; the fault happened upstream at NOT(Sel).',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-3-2',
    unitId: 'ce-m3',
    courseCode: 'CE3.2',
    title: 'Decoders: Waking Up Exactly One Wire From an Address',
    subtitle: 'Turning a compact binary address into a one-hot activation line',
    centralQuestion: 'How can just 2 address wires independently activate 1 of 4 separate memory slots?',
    interactionSummary: 'Toggle 2-bit address inputs (A1, A0) on a 2-to-4 Decoder and verify one-hot output lines Y0..Y3',
    observableOutcome: 'Confirm that every binary address asserts exactly one output line HIGH while holding all others LOW',
    prerequisiteIds: ['ce-c-3-1'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Light Up One Address Line at a Time',
      prompt:
        'A MUX routes many inputs into 1 output. A **Decoder** does the mirror image: it takes a compact binary number (`A1 A0`) and turns ON **exactly one** of 4 output wires (`Y0..Y3`). Cycle through `00, 01, 10, 11` below.',
      widget: { type: 'ce-compute-probe', mode: 'decoder-2to4', initialA: 0, initialB: 0 },
      insightCallout:
        'A pattern with exactly one 1 and all other bits 0 is called "one-hot" — ideal for enabling one register or RAM row at a time.',
    },
    buildDiscover: {
      title: 'Predict Which Line Wakes Up',
      prompt:
        'Set `A1 = 1` and `A0 = 0` (`10₂`). Observe which single line activates.',
      widget: { type: 'ce-compute-probe', mode: 'decoder-2to4', initialA: 1, initialB: 0 },
      quizPrompt: 'If you have a 3-to-8 decoder (3 address wires), how many separate RAM slots can it uniquely select?',
      options: [
        {
          id: 'a',
          label: '8 slots (2³ = 8, addresses 000 through 111)',
          isCorrect: true,
          feedback: 'Exact! Our Module 4 RAM bench uses a 3-to-8 decoder to address 8 bytes using just 3 address wires.',
        },
        {
          id: 'b',
          label: '6 slots (3 × 2)',
          isCorrect: false,
          feedback: 'Decoders grow exponentially (2^N), not linearly (2N).',
        },
        {
          id: 'c',
          label: '3 slots (one per wire)',
          isCorrect: false,
          feedback: 'The whole point of binary addressing is encoding 2^N locations with only N wires!',
        },
      ],
    },
    whyItWorks: {
      title: 'Exponential Addressing Saves Millions of Wires',
      prompt:
        'Each output line of a decoder is just one AND gate watching for its unique combination of inverted and non-inverted address bits.',
      equation: 'N address wires → 2^N one-hot output lines',
      equationCaption: '32 address wires can uniquely point to over 4 billion bytes (4 GiB) of memory.',
      workedExample: {
        title: 'Internal Gate for Line Y2 (Address 10₂)',
        problem: 'Which gate drives output Y2?',
        steps: [
          { expression: 'Y2 = A1 AND (NOT A0)', explanation: 'Outputs 1 if and only if A1=1 and A0=0.' },
          { expression: 'All other lines (Y0, Y1, Y3) output 0', explanation: 'Guarantees zero accidental writes to neighboring slots.' },
        ],
        takeaway: 'Decoders turn numbers into physical locations — the foundation of RAM and CPU instruction decoding.',
      },
      professorBody:
        'In Module 5, the CPU’s Control Unit uses an opcode decoder to wake up the exact datapath wires for `LOAD`, `ADD`, or `JUMP`.',
    },
    yourTurn: {
      title: 'How Many Address Wires for 16 Registers?',
      prompt: 'A processor has **16 general-purpose registers** (`R0` through `R15`).',
      quizPrompt: 'How many address bits must an instruction spend to pick one register?',
      options: [
        {
          id: 'a',
          label: '4 bits (2⁴ = 16)',
          isCorrect: true,
          feedback: 'Correct! 4 bits encode 0000 (R0) through 1111 (R15).',
        },
        {
          id: 'b',
          label: '8 bits',
          isCorrect: false,
          feedback: '8 bits address 256 slots — twice as many wires as needed for 16 registers.',
        },
        {
          id: 'c',
          label: '16 bits',
          isCorrect: false,
          feedback: 'That would be one-hot encoding before decoding; binary addressing only needs log₂(16) = 4 bits.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-3-3',
    unitId: 'ce-m3',
    courseCode: 'CE3.3',
    title: 'The Half Adder: Adding Two Single Bits',
    subtitle: 'Combining XOR and AND to add 1-bit inputs — and spotting what it still cannot do',
    centralQuestion: 'How do two logic gates add `A + B`, and why does a half adder hit a wall at column 2?',
    interactionSummary: 'Probe a 1-bit adder with Cin held at 0 to verify Sum = A XOR B and Carry = A AND B',
    observableOutcome: 'Explain why adding multi-bit numbers requires a third input (Carry-In) that a half adder lacks',
    prerequisiteIds: ['ce-c-2-5', 'ce-c-3-1'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Build 1-Bit Addition With Cin = 0',
      prompt:
        'Keep `Cin = 0` on the adder bench below so it behaves as a **Half Adder**. Test all four `(A, B)` pairs and probe **Wire 1: A XOR B** (Sum) and **Wire 2: A AND B** (Carry).',
      widget: { type: 'ce-compute-probe', mode: 'full-adder', initialA: 1, initialB: 1, initialSel: 0 },
      insightCallout:
        'When A=1 and B=1, XOR gives Sum=0 (1s place) and AND gives Carry=1 (2s place) → 10₂ = 2!',
    },
    buildDiscover: {
      title: 'Hit the Half Adder’s Limitation',
      prompt:
        'Now try adding two 2-bit numbers: `01 + 01`. Column 0 (`1 + 1`) produces a carry of `1` heading into Column 1. Try setting `Cin = 1` on the bench — a 2-input Half Adder has nowhere to plug that carry wire in!',
      widget: { type: 'ce-compute-probe', mode: 'full-adder', initialA: 0, initialB: 1, initialSel: 1 },
      quizPrompt: 'Why is a Half Adder called "HALF" an adder?',
      options: [
        {
          id: 'a',
          label: 'It adds A and B, but has no Carry-In input to accept a carry from the previous bit column',
          isCorrect: true,
          feedback: 'Exact! A half adder only works for the rightmost column (Bit 0). Every column to the left needs a 3-input Full Adder.',
        },
        {
          id: 'b',
          label: 'It can only output a Sum bit, never a Carry-Out',
          isCorrect: false,
          feedback: 'A half adder DOES output Carry-Out (A AND B) — what it lacks is Carry-IN!',
        },
        {
          id: 'c',
          label: 'It only works half the time',
          isCorrect: false,
          feedback: 'It is 100% deterministic for two bits, just missing the third Carry-In wire.',
        },
      ],
    },
    whyItWorks: {
      title: 'Two Gates Compute Both Places of 1-Bit Addition',
      prompt:
        'Adding two bits yields a 2-bit answer (`00`, `01`, or `10`). `XOR` produces the low bit (`Sum`), and `AND` produces the high bit (`Carry`).',
      equation: 'Sum = A ⊕ B   |   Carry = A · B',
      equationCaption: 'The Half Adder is the rightmost building block of binary arithmetic.',
      workedExample: {
        title: 'Checking 1 + 1 in Hardware',
        problem: 'Evaluate Sum and Carry when A=1, B=1.',
        steps: [
          { expression: 'Sum = 1 ⊕ 1 = 0', explanation: 'Both bits are 1, so the 1s column resets to 0.' },
          { expression: 'Carry = 1 · 1 = 1', explanation: 'Carry-out sends 1 into the 2s column → 10₂ = 2.' },
        ],
        takeaway: 'To add numbers wider than 1 bit, we must upgrade from a 2-input Half Adder to a 3-input Full Adder.',
      },
      professorBody:
        'You can also explore Odyssey’s original Flagship Half-Adder lesson (`ce-half-adder`) directly from the Computer Engineering map.',
    },
    yourTurn: {
      title: 'Verify Every Half Adder Case',
      prompt: 'You feed `A = 1` and `B = 0` into a Half Adder.',
      quizPrompt: 'What are (Carry, Sum)?',
      options: [
        {
          id: 'a',
          label: 'Carry = 0, Sum = 1  (01₂ = 1)',
          isCorrect: true,
          feedback: 'Correct! 1 + 0 = 1 with no carry out.',
        },
        {
          id: 'b',
          label: 'Carry = 1, Sum = 0',
          isCorrect: false,
          feedback: '10₂ = 2, which only occurs when both A=1 and B=1.',
        },
        {
          id: 'c',
          label: 'Carry = 1, Sum = 1',
          isCorrect: false,
          feedback: '11₂ = 3 is impossible with only two 1-bit inputs (max sum is 2)!',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-3-4',
    unitId: 'ce-m3',
    courseCode: 'CE3.4',
    title: 'The Full Adder: Chaining Carries Across Bit Columns',
    subtitle: 'Adding three bits (`A`, `B`, `Cin`) and probing the two internal carry paths',
    centralQuestion: 'How do two Half Adders plus one OR gate accept a Carry-In and pass a Carry-Out to the next column?',
    interactionSummary: 'Toggle A, B, and Cin on a 1-Bit Full Adder and probe Wire 1 (A⊕B), Wire 2 (A·B), and Wire 3 (Cin·(A⊕B))',
    observableOutcome: 'Distinguish a generated carry (A=B=1) from a propagated carry (Cin=1 with A≠B)',
    prerequisiteIds: ['ce-c-3-3'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Test All Three Inputs ON (1 + 1 + 1 = 3)',
      prompt:
        'Turn **A = 1**, **B = 1**, and **Cin = 1** (`1 + 1 + 1 = 11₂ = 3`). Notice BOTH **Sum** and **Carry-Out** light up! Now switch to `A=1, B=0, Cin=1` and probe **Wire 2** vs **Wire 3** to see which carry path fired.',
      widget: { type: 'ce-compute-probe', mode: 'full-adder', initialA: 1, initialB: 1, initialSel: 1 },
      insightCallout:
        'A Full Adder outputs Cout=1 whenever AT LEAST TWO of its three inputs (A, B, Cin) are 1.',
    },
    buildDiscover: {
      title: 'Generate vs. Propagate Carry',
      prompt:
        'Set `A = 1`, `B = 0`, `Cin = 1`. Click **Wire 2: A AND B** and **Wire 3: Cin AND (A⊕B)** to see why `Cout` still equals `1`.',
      widget: { type: 'ce-compute-probe', mode: 'full-adder', initialA: 1, initialB: 0, initialSel: 1 },
      quizPrompt: 'For A=1, B=0, Cin=1, which internal wire drives Carry-Out = 1?',
      options: [
        {
          id: 'a',
          label: 'Wire 3: Cin AND (A ⊕ B) = 1 (propagated carry)',
          isCorrect: true,
          feedback: 'Exact! A AND B is 0, so the carry was NOT generated locally — instead, Cin=1 met half-sum (A⊕B)=1 and propagated forward!',
        },
        {
          id: 'b',
          label: 'Wire 2: A AND B = 1',
          isCorrect: false,
          feedback: 'With A=1 and B=0, A AND B equals 0. Probe Wire 3 to see the active carry path!',
        },
        {
          id: 'c',
          label: 'Neither — Cout is 0',
          isCorrect: false,
          feedback: '1 + 0 + 1 = 2 (10₂), so Sum = 0 and Cout = 1.',
        },
      ],
    },
    whyItWorks: {
      title: 'Two Half Adders + One OR Gate = Unlimited Width',
      prompt:
        'Half Adder 1 adds `A + B`. Half Adder 2 adds that half-sum to `Cin`. An OR gate merges their carries because a carry happens if either stage overflows.',
      equation: 'Sum = (A ⊕ B) ⊕ Cin   |   Cout = (A · B) + (Cin · (A ⊕ B))',
      equationCaption: 'Wire Cout of Bit k into Cin of Bit k+1 to build an adder of ANY bit width.',
      workedExample: {
        title: 'Checking 1 + 1 + 1',
        problem: 'Trace A=1, B=1, Cin=1 through the Full Adder.',
        steps: [
          { expression: 'A ⊕ B = 0;  Sum = 0 ⊕ 1 = 1', explanation: 'Half-sum is 0, then XOR with Cin=1 gives Sum=1.' },
          { expression: 'A · B = 1;  Cout = 1 OR 0 = 1', explanation: 'Outputs Cout=1, Sum=1 → 11₂ = 3.' },
        ],
        takeaway: 'Chaining Full Adders turns simple switches into multi-bit arithmetic — next, watch what happens when a carry runs off the end!',
      },
      professorBody:
        'Because each bit waits for the previous carry, a simple chain is called a **ripple-carry adder** — its speed is set by the worst-case carry chain!',
    },
    yourTurn: {
      title: 'How Many Full Adders for an 8-Bit Byte?',
      prompt: 'You want to add two 8-bit unsigned numbers (`A7..A0` and `B7..B0`) with an optional carry-in `Cin` on Bit 0.',
      quizPrompt: 'How many 1-bit Full Adders are chained together?',
      options: [
        {
          id: 'a',
          label: '8 Full Adders (one per bit column, Cout → next Cin)',
          isCorrect: true,
          feedback: 'Correct! And if Bit 7 outputs Cout = 1, the 8-bit sum exceeded 255!',
        },
        {
          id: 'b',
          label: '4 Full Adders',
          isCorrect: false,
          feedback: 'Each Full Adder handles 1 bit column, so 4 Full Adders only add 4-bit numbers.',
        },
        {
          id: 'c',
          label: '16 Full Adders',
          isCorrect: false,
          feedback: 'Each Full Adder accepts BOTH A_i and B_i (plus Cin), so you need 1 per bit column (8 total).',
        },
      ],
    },
  }),

  // =========================================================================
  // MODEL LESSON CE3.5: "Where did the 4 go?"
  // =========================================================================
  {
    id: 'ce-c-3-5',
    subjectId: 'ce',
    unitId: 'ce-m3',
    track: 'course',
    badgeLabel: 'Model Lesson · CE3.5',
    courseCode: 'CE3.5',
    centralQuestion: 'When you add 11₂ + 01₂ (3 + 1) on a 2-bit adder and the lamps read 00, where did the 4 go?',
    interactionSummary: 'Uncover the hidden Carry-Out wire on a 2-bit adder, trace Bit 0 → Bit 1 carries, then design a 0..20 counter',
    observableOutcome: 'Explain unsigned overflow from physical carry-out and pick the exact 5-bit width needed to count 0..20',
    prerequisiteIds: ['ce-c-3-4'],
    title: 'Where Did the 4 Go? Multi-Bit Addition & Overflow',
    subtitle: 'Model Lesson: Tracing a vanished carry bit from 2-bit hardware to fixed-width counter design',
    durationMinutes: 10,
    difficulty: 'Intermediate',
    learningObjectives: [
      'Predict and verify why 11₂ + 01₂ reads 00 on a 2-lamp unsigned adder',
      'Uncover the hidden Carry-Out wire (Cout) and trace how the carry ripples from Bit 0 through Bit 1',
      'Design an unsigned binary counter for 0..20 and verify rollover on 4-bit vs. 5-bit hardware',
    ],
    prerequisites: ['ce-c-3-4'],
    standardsTag: 'CE-Model-Lesson',
    steps: [
      {
        id: 'ce-c-3-5-try',
        phase: 'Try First',
        title: 'Enter 11 + 01 and Spot the Missing 4',
        prompt:
          'This 2-bit unsigned adder starts with **Input A = `11₂` (3)** and **Input B = `01₂` (1)**, and only **two sum lamps** (`S1`, `S0`) are uncovered. Look at the display: **`3 + 1` reads `00` (zero)!** Try a few other pairs (like `10 + 10`), then click **Uncover Hidden Carry-Out Lamp (`Cout`)** to see where the 4 actually went.',
        widget: {
          type: 'ce-adder-overflow',
          initialTab: 'two-bit-adder',
          initialA: 3,
          initialB: 1,
          targetMaxCount: 20,
        },
        insightCallout:
          'Hardware never magically deletes a bit — when a sum outgrows the available wires, the carry bit falls off the left edge into Cout!',
      },
      {
        id: 'ce-c-3-5-trace',
        phase: 'Build & Discover',
        title: 'Trace the Carry Ripple From Bit 0 to Cout',
        prompt:
          'Keep `A = 11` (3) and `B = 01` (1). Click **Trace Carry Signal** twice to step through **Bit 0 (1s place)** and **Bit 1 (2s place)**, watching the carry wave propagate all the way into `Cout = 1` (4s place).',
        widget: {
          type: 'ce-adder-overflow',
          initialTab: 'two-bit-adder',
          initialA: 3,
          initialB: 1,
          targetMaxCount: 20,
        },
        quiz: {
          prompt: 'When adding 11₂ + 01₂, why did both S1 and S0 turn OFF (00) while Cout turned ON (1)?',
          allowRetry: true,
          options: [
            {
              id: 'a',
              label: 'Bit 0 gave S0=0 with C1=1; then Bit 1 added 1+0+C1(1) giving S1=0 and Cout=1 → 100₂ = 4',
              isCorrect: true,
              feedback: 'Exact! The carry rippled across both columns and landed on the 4s-place wire (Cout). Ignoring Cout leaves only the low 2 bits (00).',
            },
            {
              id: 'b',
              label: 'The adder reset itself to 00 because 4 is an illegal input',
              isCorrect: false,
              feedback: 'No reset circuit ran! The gates faithfully computed 100₂ — the 2-lamp display simply hid the 3rd wire (Cout).',
            },
            {
              id: 'c',
              label: 'Bit 1 only added 1 + 0 and ignored the carry from Bit 0',
              isCorrect: false,
              feedback: 'If Bit 1 ignored C1, S1 would be 1 (reading 10₂ = 2). Receiving C1=1 made 1+0+1 = 10₂, setting S1=0 and Cout=1.',
            },
          ],
        },
      },
      {
        id: 'ce-c-3-5-why',
        phase: 'Why It Works',
        title: 'Fixed Bit Width Means Modular Wrap-Around (Overflow)',
        prompt:
          'Every real hardware register has a fixed physical number of wires (`N` bits). An `N`-bit unsigned adder computes the exact sum **modulo `2^N`** on its `N` sum wires and puts the extra `2^N` chunk on the **Carry-Out (`Cout`)** flag wire.',
        formulaReveal: {
          equation: 'N-bit Unsigned Max = 2^N − 1   |   Overflow occurs whenever True Sum ≥ 2^N',
          caption: 'A 2-bit register holds 0..3; adding 3 + 1 wraps to 00 with Cout = 1 (worth 4).',
        },
        workedExample: {
          title: 'What Does 11₂ + 11₂ (3 + 3) Show on 2 Lamps vs. 3 Lamps?',
          problem: 'Trace 3 + 3 on the 2-bit ripple-carry adder.',
          steps: [
            { expression: 'Bit 0: 1 + 1 → S0 = 0, C1 = 1', explanation: '1s column is 0, carry 1 to 2s column.' },
            { expression: 'Bit 1: 1 + 1 + C1(1) → S1 = 1, Cout = 1', explanation: '3-wire value is 110₂ = 6; 2-lamp view shows only 10₂ = 2 (6 − 4)!' },
          ],
          takeaway: 'Overflow is not random corruption — it is a carry-out wire that your register was too narrow to store.',
        },
        professorNote: {
          title: 'Real-World Overflow Bugs',
          formula: '64-bit unsigned max = 18,446,744,073,709,551,615',
          body: 'Famous aerospace and clock bugs (like the 1996 Ariane 5 rocket and the upcoming Year 2038 32-bit Unix timestamp rollover) happen for the exact same physical reason you just probed on a 2-bit adder: a number exceeded the bit width of its container.',
          dimensionalOrEngineeringNote: 'CPUs expose Cout as the Carry Flag (C) so software can either detect overflow or chain multi-word additions.',
        },
      },
      {
        id: 'ce-c-3-5-design',
        phase: 'Apply It',
        title: 'Design Problem: Build a Counter That Counts 0 to 20',
        prompt:
          'Switch to **Tab 2: Design a 0..20 Counter** below. First test a **4-bit** counter starting at `15` and click **Pulse Clock ↑ (+1)** to watch rollover wrap `15 → 0`. Then pick the **smallest** bit width that steps cleanly from `15 → 16` and reaches `20` without wrapping!',
        widget: {
          type: 'ce-adder-overflow',
          initialTab: 'counter-design',
          initialA: 3,
          initialB: 1,
          targetMaxCount: 20,
        },
        quiz: {
          prompt: 'What is the SMALLEST unsigned bit width that can count from 0 through 20 without rolling over, and what happens on a 4-bit counter at 15 + 1?',
          allowRetry: true,
          options: [
            {
              id: 'a',
              label: '5 bits (max 31); a 4-bit counter maxes at 15 (1111) and rolls over to 0 (0000)',
              isCorrect: true,
              feedback: 'Nailed it! 4 bits only hold 0..15 (16 states), so 15 + 1 overflows back to 0. Adding 1 flip-flop gives 5 bits (0..31), reaching 20 cleanly.',
            },
            {
              id: 'b',
              label: '4 bits (max 20); a 4-bit counter stops cleanly at 20',
              isCorrect: false,
              feedback: 'Test 4-bit on the bench at 15 and pulse the clock — 4 bits only reach 2⁴ − 1 = 15 before rolling over to 0!',
            },
            {
              id: 'c',
              label: '8 bits is the smallest width that can reach 20',
              isCorrect: false,
              feedback: '8 bits (max 255) works, but wastes 3 flip-flops — 5 bits (max 31) is the smallest width that meets the 0..20 spec!',
            },
          ],
        },
      },
    ],
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Fixed-Width Integer Overflow',
        bridgeTitle: 'Why Software Integers Wrap Around',
        explanation:
          'When a 32-bit integer overflows in code, the CPU ALU is literally dropping Cout off the 32nd bit column — the exact same phenomenon as 11₂ + 01₂ → 00.',
      },
      {
        targetSubjectId: 'math',
        targetConcept: 'Powers of Two & Modular Arithmetic',
        bridgeTitle: 'Binary Carry Is Base-2 Regrouping',
        explanation:
          'Just as 9 + 1 regroups into a 10s column in base 10, 1 + 1 regroups into the next power-of-two wire in binary.',
      },
    ],
  },

  buildCeCourseLesson({
    id: 'ce-c-3-6',
    unitId: 'ce-m3',
    courseCode: 'CE3.6',
    title: 'Subtraction With the Same Adder (Two’s Complement)',
    subtitle: 'Adding one inverter bank and Cin=1 so we never need a separate subtractor circuit',
    centralQuestion: 'Do we have to double our chip area by building a separate subtractor next to the adder?',
    interactionSummary: 'Switch the 4-bit ALU between ADD and SUB and inspect how ~B + Cin=1 computes A − B',
    observableOutcome: 'Verify that A − B = A + (~B) + 1 produces exact signed and unsigned differences on the 4-bit ALU',
    prerequisiteIds: ['ce-c-2-3', 'ce-c-3-5'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Subtract Using an Adder',
      prompt:
        'Select **SUB** on the 4-bit ALU below, set `A = 9` (`1001`) and `B = 4` (`0100`), and read the **Datapath Probe** at the bottom. Notice the ALU never uses a "subtractor" — it flips `B` to `~B` and injects `Cin = 1` into the adder!',
      widget: { type: 'ce-compute-probe', mode: 'alu-4bit', initialA: 9, initialB: 4, initialOp: 'SUB' },
      insightCallout:
        'Reusing the adder for subtraction cuts arithmetic silicon nearly in half!',
    },
    buildDiscover: {
      title: 'Watch Zero Flag Light Up on Equal Inputs',
      prompt:
        'Keep **SUB** selected and set `A = 6` and `B = 6`. Look at the **Output** (`0000`) and the green **Z=1** status flag!',
      widget: { type: 'ce-compute-probe', mode: 'alu-4bit', initialA: 6, initialB: 6, initialOp: 'SUB' },
      quizPrompt: 'How does the 4-bit ALU compute 6 − 6 using its existing ripple-carry adder?',
      options: [
        {
          id: 'a',
          label: 'Computes 6 + (~6) + 1 = 0110 + 1001 + 1 = (1)0000, setting result = 0 and Zero Flag Z = 1',
          isCorrect: true,
          feedback: 'Exact! And that Z=1 flag is literally how a CPU checks "if a == b"!',
        },
        {
          id: 'b',
          label: 'Computes 6 AND 6',
          isCorrect: false,
          feedback: 'Bitwise 6 AND 6 (0110 & 0110) equals 6 (0110), not 0—only subtracting B via two’s complement produces 0 when A equals B.',
        },
        {
          id: 'c',
          label: 'Turns off power to the adder when A equals B',
          isCorrect: false,
          feedback: 'The adder always runs; it computes A + (~B) + 1 and a NOR gate across the 4 result bits detects Z = 1.',
        },
      ],
    },
    whyItWorks: {
      title: 'Controlled Inversion Turns ADD Into SUB',
      prompt:
        'By placing a row of XOR gates in front of input `B` and tying a `SUB` control wire to both the XOR gates and `Cin`, setting `SUB=0` computes `A + B + 0` and setting `SUB=1` computes `A + (~B) + 1`.',
      equation: 'A − B  ≡  A + (B ⊕ 1111) + 1  (mod 16)',
      equationCaption: 'One control bit converts an adder into an adder/subtractor.',
      workedExample: {
        title: 'Computing 5 − 3 on a 4-Bit Adder',
        problem: 'Check 0101 − 0011 via two’s complement addition.',
        steps: [
          { expression: '~(0011) = 1100 (12)', explanation: 'Flip all 4 bits of B.' },
          { expression: '0101 + 1100 + 1 = 10010 → low 4 bits = 0010 (2)', explanation: 'Exact answer 5 − 3 = 2!' },
        ],
        takeaway: 'Hardware economy: one cleverly controlled adder performs addition, subtraction, and equality comparison.',
      },
      professorBody:
        'In Module 5, our `SUBI` instruction sets the exact `Z` flag you just saw so `JZ` and `JNZ` can make branches and loops!',
    },
    yourTurn: {
      title: 'Predict Signed Result of 3 − 5',
      prompt: 'On a 4-bit ALU in **SUB** mode, you input `A = 3` (`0011`) and `B = 5` (`0101`).',
      quizPrompt: 'What 4-bit pattern appears on the output (representing −2 in signed two’s complement)?',
      options: [
        {
          id: 'a',
          label: '1110 (signed −2, unsigned 14)',
          isCorrect: true,
          feedback: 'Correct! −8 + 4 + 2 + 0 = −2, which is also 3 + (~5) + 1 = 3 + 10 + 1 = 14 = 1110₂.',
        },
        {
          id: 'b',
          label: '0010 (+2)',
          isCorrect: false,
          feedback: '0010 is +2 (which is 5 − 3, not 3 − 5).',
        },
        {
          id: 'c',
          label: '0000 (0)',
          isCorrect: false,
          feedback: 'Unsigned hardware does not clamp negative subtractions at 0 — it wraps modulo 16 into two’s complement −2 (1110).',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-3-7',
    unitId: 'ce-m3',
    courseCode: 'CE3.7',
    title: 'Assembling a 4-Bit Arithmetic Logic Unit (ALU)',
    subtitle: 'Putting arithmetic, bitwise logic, and a MUX together into the CPU’s calculator',
    centralQuestion: 'How does one hardware block switch seamlessly between ADD, SUB, AND, OR, XOR, and comparison?',
    interactionSummary: 'Test all 6 operations on the 4-bit ALU and observe how the output MUX and flags (Z, C, V) respond',
    observableOutcome: 'Select the right ALU operation and interpret its Z (Zero), C (Carry), and V (Signed Overflow) flags',
    prerequisiteIds: ['ce-c-3-6'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Drive All 6 ALU Operations',
      prompt:
        'Keep `A = 12` (`1100`) and `B = 10` (`1010`). Click through **ADD**, **SUB**, **AND**, **OR**, **XOR**, and **SLT** (Set Less Than) on the ALU workbench and watch the 4-bit output and flags shift instantaneously.',
      widget: { type: 'ce-compute-probe', mode: 'alu-4bit', initialA: 12, initialB: 10, initialOp: 'AND' },
      insightCallout:
        'Inside an ALU, the adder and logic banks run in parallel — an output MUX simply selects which answer leaves the ALU!',
    },
    buildDiscover: {
      title: 'Use Bitwise AND as a Mask',
      prompt:
        'Set `A = 13` (`1101`) and `B = 3` (`0011`) and select **AND**. Notice how `B = 0011` keeps ONLY the lowest 2 bits of `A` and zeroes the top 2 bits.',
      widget: { type: 'ce-compute-probe', mode: 'alu-4bit', initialA: 13, initialB: 3, initialOp: 'AND' },
      quizPrompt: 'What is 1101 AND 0011?',
      options: [
        {
          id: 'a',
          label: '0001 (decimal 1)',
          isCorrect: true,
          feedback: 'Exact! Only bit 0 is 1 in both 1101 and 0011. Hardware drivers use bitwise AND masks constantly to inspect specific sensor bits.',
        },
        {
          id: 'b',
          label: '1111 (decimal 15)',
          isCorrect: false,
          feedback: '1111 is 1101 OR 0011; AND requires BOTH corresponding bits to be 1.',
        },
        {
          id: 'c',
          label: '1110 (decimal 14)',
          isCorrect: false,
          feedback: '1110 is 1101 XOR 0011 (bits that differ), whereas bitwise AND keeps only bit positions where BOTH operands are 1.',
        },
      ],
    },
    whyItWorks: {
      title: 'Parallel Compute + MUX Select + Status Flags',
      prompt:
        'An ALU is pure **combinational logic**: give it `A`, `B`, and an opcode (`Op`), and its gates compute the answer and status flags (`Z`, `C`, `V`) in one propagation pass.',
      equation: 'ALU(A, B, Op) → (Result, Z, C, V)',
      equationCaption: 'Zero (Z), Carry (C), and Signed Overflow (V) guide CPU conditional branches.',
      workedExample: {
        title: 'Spotting Signed Overflow (V=1)',
        problem: 'In 4-bit signed arithmetic (−8..+7), add A = 5 (0101) and B = 4 (0100).',
        steps: [
          { expression: '0101 + 0100 = 1001', explanation: 'Unsigned sum is 9 (no carry out, C=0).' },
          { expression: 'Signed reading of 1001 is −7! → V = 1', explanation: 'Two positives produced a negative — Signed Overflow flag V alerts the CPU!' },
        ],
        takeaway: 'C tracks unsigned overflow; V tracks signed overflow; Z tracks equality to zero.',
      },
      professorBody:
        'Notice what our ALU STILL cannot do: the instant you change `A` or `B`, the old answer vanishes forever! To remember results, we will need memory circuits in Module 4.',
    },
    yourTurn: {
      title: 'Compare C Flag vs. V Flag',
      prompt: 'You run `ADD` with `A = 7` (`0111`) and `B = 1` (`0001`) on the 4-bit ALU.',
      quizPrompt: 'Which overflow flag lights up on 0111 + 0001 = 1000?',
      options: [
        {
          id: 'a',
          label: 'V = 1 (Signed overflow: +7 + 1 wrapped to −8), while C = 0 (unsigned 8 still fits!)',
          isCorrect: true,
          feedback: 'Masterful distinction! Unsigned 7+1=8 fits in 4 bits (C=0), but signed 4-bit maxes at +7 so V=1.',
        },
        {
          id: 'b',
          label: 'C = 1 and V = 0',
          isCorrect: false,
          feedback: 'Unsigned 8 (1000) fits in 4 bits without a carry out (C=0).',
        },
        {
          id: 'c',
          label: 'Neither C nor V lights up',
          isCorrect: false,
          feedback: 'Adding two positive signed numbers (+7 and +1) yielded a negative bit pattern (1000 = −8), triggering V=1.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-3-8',
    unitId: 'ce-m3',
    courseCode: 'CE3.8',
    title: 'Propagation Delay & Why Combinational Circuits Forget',
    subtitle: 'The physical speed limit of rippling signals — and the problem that forces us to invent clocks',
    centralQuestion: 'Our ALU can compute — why can’t combinational gates alone run a multi-step program or remember a running total?',
    interactionSummary: 'Inspect worst-case carry ripple across a 2-bit/4-bit adder and see why outputs vanish without memory',
    observableOutcome: 'Explain both propagation delay (critical path) and why feedback loops need clocked memory elements',
    prerequisiteIds: ['ce-c-3-7'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Watch the Worst-Case Carry Chain',
      prompt:
        'Set `A = 15` (`1111`) and `B = 1` (`0001`) in **ADD** mode on the 4-bit ALU. Think about how the carry from Bit 0 has to pass through Bit 1, Bit 2, AND Bit 3 before the final answer `0000, C=1` settles!',
      widget: { type: 'ce-compute-probe', mode: 'alu-4bit', initialA: 15, initialB: 1, initialOp: 'ADD' },
      insightCallout:
        'Real gates take tiny fractions of a nanosecond to switch. While a carry ripples, intermediate wires briefly glitch before settling!',
    },
    buildDiscover: {
      title: 'What Happens Without a Snapshot?',
      prompt:
        'Now imagine wiring the ALU output straight back into input `A` to keep a running total (`total = total + 1`) with NO clock or flip-flop. Every nanosecond the wire changes, it immediately feeds back into itself uncontrollably!',
      widget: { type: 'ce-compute-probe', mode: 'alu-4bit', initialA: 1, initialB: 1, initialOp: 'ADD' },
      quizPrompt: 'What two problems stop pure combinational gates (without clocks or memory) from running a multi-step program?',
      options: [
        {
          id: 'a',
          label: 'They cannot hold previous values once inputs change, and unclocked feedback races wildly during signal delays',
          isCorrect: true,
          feedback: 'Spot on! That exact limitation motivates Module 4: clocks, flip-flops, registers, and RAM!',
        },
        {
          id: 'b',
          label: 'Combinational gates cannot add numbers larger than 2',
          isCorrect: false,
          feedback: 'Our combinational 4-bit ALU already adds up to 15 + 15!',
        },
        {
          id: 'c',
          label: 'Combinational gates run too slowly to ever produce an output',
          isCorrect: false,
          feedback: 'They settle in nanoseconds — the problem is coordinating multi-step state updates safely.',
        },
      ],
    },
    whyItWorks: {
      title: 'Critical Path Sets Maximum Clock Speed',
      prompt:
        'Every gate adds a small **propagation delay** (`t_pd`). The longest chain of gates from input to output — the **critical path** — sets how long we must wait before taking a clean snapshot of the answer.',
      equation: 'Max Clock Frequency  ≤  1 / Critical Path Delay',
      equationCaption: 'Shorter critical paths allow faster gigahertz clock speeds.',
      workedExample: {
        title: 'Estimating Ripple Delay',
        problem: 'If each 1-bit Full Adder takes 0.2 ns to pass a carry, how long is the worst-case carry chain in a 32-bit ripple adder?',
        steps: [
          { expression: '32 stages × 0.2 ns/stage = 6.4 ns', explanation: 'For 0xFFFFFFFF + 1, the carry travels across all 32 columns.' },
          { expression: '1 / 6.4 ns ≈ 156 MHz max clock', explanation: 'Real gigahertz CPUs use faster carry-lookahead adders to shorten this path!' },
        ],
        takeaway: 'To build a computer that remembers and steps cleanly from instruction to instruction, we need synchronized memory — enter Module 4!',
      },
      professorBody:
        'A CPU’s gigahertz rating is not arbitrary: overclock a chip past its critical path delay, and flip-flops latch glitching intermediate voltages, crashing the system.',
    },
    yourTurn: {
      title: 'Why Wait Before Latching?',
      prompt: 'An adder’s critical path takes **2.0 ns** to settle after inputs change.',
      quizPrompt: 'What happens if a clock pulses every 1.0 ns (faster than the 2.0 ns critical path)?',
      options: [
        {
          id: 'a',
          label: 'The register captures stale or mid-ripple wrong bits before the carry finishes arriving',
          isCorrect: true,
          feedback: 'Exact! The clock period must always exceed the worst-case combinational critical path.',
        },
        {
          id: 'b',
          label: 'The adder automatically speeds up to 1.0 ns',
          isCorrect: false,
          feedback: 'Transistor switching speed is fixed by physics and voltage — pulsing faster does not speed up the gates.',
        },
        {
          id: 'c',
          label: 'The clock stops automatically',
          isCorrect: false,
          feedback: 'The clock ticks blindly; timing violations corrupt stored data.',
        },
      ],
    },
  }),
];
