import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_2_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-c-2-1',
    unitId: 'ce-m2',
    courseCode: 'CE2.1',
    title: 'From Voltage Wires to Binary Place Value',
    subtitle: 'Packing numbers onto multiple parallel wires using powers of two',
    centralQuestion: 'One digital wire can only hold 0 or 1 — how do four wires represent numbers up to 15?',
    interactionSummary: 'Toggle 4 parallel bit wires (weights 8, 4, 2, 1) and match target decimal values',
    observableOutcome: 'Encode and decode any 4-bit unsigned integer between 0 and 15',
    prerequisiteIds: ['ce-c-1-7'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Light Up the Place-Value Weights',
      prompt:
        'A single wire holds only two states (`0` or `1`). Place **4 wires side by side** with weights **8, 4, 2, 1**. Click the bit switches below to build **11** (`1011₂`), then **15** (`1111₂`).',
      widget: { type: 'ce-bits-gate-lab', mode: 'bit-width', bitWidth: 4, initialValue: 5 },
      insightCallout:
        'Every added wire doubles the number of distinct voltage combinations the hardware can distinguish.',
    },
    buildDiscover: {
      title: 'Count the Distinct States',
      prompt:
        'Toggle all four wires OFF (`0000` = 0) and then all four ON (`1111` = 15). Notice how many total patterns exist including zero.',
      widget: { type: 'ce-bits-gate-lab', mode: 'bit-width', bitWidth: 4, initialValue: 0 },
      quizPrompt: 'Which 4-bit wire pattern represents the decimal number 13?',
      options: [
        {
          id: 'a',
          label: '1101 (8 + 4 + 0 + 1)',
          isCorrect: true,
          feedback: 'Correct! 8 + 4 + 1 = 13, so wires 8, 4, and 1 are HIGH and wire 2 is LOW.',
        },
        {
          id: 'b',
          label: '1011 (8 + 0 + 2 + 1)',
          isCorrect: false,
          feedback: '8 + 2 + 1 = 11. Swap the 4s wire and 2s wire to get 13.',
        },
        {
          id: 'c',
          label: '1110 (8 + 4 + 2 + 0)',
          isCorrect: false,
          feedback: '8 + 4 + 2 = 14 — one too high!',
        },
      ],
    },
    whyItWorks: {
      title: 'Powers of Two Maximize Efficiency',
      prompt:
        'With two reliable voltage levels per wire (`0` and `1`), base-2 place values (`1, 2, 4, 8, 16, ...`) assign a unique number to every single combination of switches.',
      equation: 'N bits → 2^N states, unsigned range 0 to (2^N − 1)',
      equationCaption: 'Each extra bit wire doubles the representable range.',
      workedExample: {
        title: 'Converting 1010₂ to Decimal',
        problem: 'Read the unsigned decimal value on a 4-wire bus carrying 1010.',
        steps: [
          { expression: '1×8 + 0×4 + 1×2 + 0×1', explanation: 'Multiply each wire state by its power-of-two weight.' },
          { expression: '8 + 2 = 10', explanation: 'Sum the active weights.' },
        ],
        takeaway: 'Adding 1 wire doubles capacity; 8 wires (1 byte) hold 256 states (0..255).',
      },
      professorBody:
        'We call a bundle of parallel wires carrying one multi-bit number a **bus** — like an 8-bit data bus or a 64-bit address bus.',
    },
    yourTurn: {
      title: 'How Many Wires for 0 to 100?',
      prompt: 'A temperature logger must store unsigned integers from **0 to 100**.',
      quizPrompt: 'What is the minimum number of bit wires required?',
      options: [
        {
          id: 'a',
          label: '7 bits (range 0..127)',
          isCorrect: true,
          feedback: 'Exact! 6 bits only reach 63 (2^6 − 1), whereas 7 bits reach 127 (2^7 − 1), comfortably holding 100.',
        },
        {
          id: 'b',
          label: '6 bits (range 0..63)',
          isCorrect: false,
          feedback: '6 bits top out at 63, which is too small for 100.',
        },
        {
          id: 'c',
          label: '100 bits (one wire per number)',
          isCorrect: false,
          feedback: 'Binary place values grow exponentially — you only need 7 wires, not 100!',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-2-2',
    unitId: 'ce-m2',
    courseCode: 'CE2.2',
    title: 'Hexadecimal Shorthand for Long Bit Patterns',
    subtitle: 'Why hardware engineers group 4 wires into one hex digit',
    centralQuestion: 'Reading 11010110 by eye invites mistakes — how do engineers write 8-bit patterns compactly without losing the exact bits?',
    interactionSummary: 'Toggle an 8-bit register and watch each 4-bit nibble map cleanly to one hexadecimal digit',
    observableOutcome: 'Convert between 8-bit binary patterns and two-digit hex values like 0xA5 or 0xFF',
    prerequisiteIds: ['ce-c-2-1'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Two Nibbles, Two Hex Digits',
      prompt:
        'Watch the **Hexadecimal** box as you toggle the left 4 bits vs. the right 4 bits on this **8-bit** inspector. Notice the left 4 bits change ONLY the first hex digit, and the right 4 bits change ONLY the second!',
      widget: { type: 'ce-bits-gate-lab', mode: 'bit-width', bitWidth: 8, initialValue: 165 },
      insightCallout:
        'Decimal digits do not line up with groups of bits, but 16 = 2⁴ means one hex digit (0–9, A–F) maps to exactly 4 wires.',
    },
    buildDiscover: {
      title: 'Decode 0x0F vs. 0xF0',
      prompt:
        'Flip the right four switches ON (`00001111`), then swap to the left four ON (`11110000`). Check the hex and unsigned readouts.',
      widget: { type: 'ce-bits-gate-lab', mode: 'bit-width', bitWidth: 8, initialValue: 15 },
      quizPrompt: 'Which 8-bit binary pattern corresponds to 0xA3?',
      options: [
        {
          id: 'a',
          label: '1010 0011 (A = 10 = 1010, 3 = 0011)',
          isCorrect: true,
          feedback: 'Spot on! Each hex character translates independently into 4 bits: A(10) = 1010 and 3 = 0011.',
        },
        {
          id: 'b',
          label: '1100 0011',
          isCorrect: false,
          feedback: '1100 is 12 (0xC), not 10 (0xA). Remember A=10, B=11, C=12, D=13, E=14, F=15.',
        },
        {
          id: 'c',
          label: '1010 0110',
          isCorrect: false,
          feedback: '0110 is 6, so 1010 0110 is 0xA6 instead of 0xA3.',
        },
      ],
    },
    whyItWorks: {
      title: 'Base 16 Aligns With 4-Bit Hardware Nibbles',
      prompt:
        'Hexadecimal is not a separate number system inside the CPU — the hardware still only holds binary voltages. Hex is human-friendly shorthand where every 4 bits collapse to one symbol (`0–9, A–F`).',
      equation: '4 bits = 1 hex digit (0..F)   |   8 bits (1 byte) = 2 hex digits (0x00..0xFF)',
      equationCaption: 'Every byte is exactly two hexadecimal characters.',
      workedExample: {
        title: 'Reading a Machine Instruction 0x3001',
        problem: 'How many physical wires carry a 4-hex-digit instruction like 0x3001?',
        steps: [
          { expression: '4 hex digits × 4 bits/digit = 16 bits', explanation: 'Each hex digit represents 4 bits.' },
          { expression: '0x3 = 0011, 0x0 = 0000, 0x0 = 0000, 0x1 = 0001', explanation: 'You can inspect any field immediately without dividing by 10.' },
        ],
        takeaway: 'Engineers use hex for memory addresses, register dumps, and machine code because bit boundaries stay visible.',
      },
      professorBody:
        'In Module 5, every instruction in our CPU simulator displays its exact hex machine word (like `0x1005` for `LOADI R0, 5`).',
    },
    yourTurn: {
      title: 'Read the Maximum 8-Bit Byte',
      prompt: 'All 8 wires on an 8-bit data bus are driven HIGH (`1111 1111`).',
      quizPrompt: 'What are its hexadecimal and unsigned decimal values?',
      options: [
        {
          id: 'a',
          label: '0xFF and 255',
          isCorrect: true,
          feedback: 'Exact! Both 4-bit nibbles are 1111 = F, and 2⁸ − 1 = 255.',
        },
        {
          id: 'b',
          label: '0xFF and 256',
          isCorrect: false,
          feedback: 'There are 256 total patterns (0 through 255), so the largest number is 255.',
        },
        {
          id: 'c',
          label: '0x88 and 128',
          isCorrect: false,
          feedback: '0x88 is 1000 1000 (136). All ones is 0xFF (255).',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-2-3',
    unitId: 'ce-m2',
    courseCode: 'CE2.3',
    title: 'Bit Width, Unsigned Limits, and Signed Two’s Complement',
    subtitle: 'How the exact same 4 wires represent negative numbers without needing a minus-sign wire',
    centralQuestion: 'Wires only carry 0 or 1 — how can fixed-width hardware represent negative temperatures or offsets?',
    interactionSummary: 'Compare Unsigned vs. Signed Two’s Complement values on the same 4-bit switch pattern',
    observableOutcome: 'Explain why 1111₂ equals 15 unsigned and −1 in 4-bit two’s complement',
    prerequisiteIds: ['ce-c-2-2'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Flip the MSB and Watch Signed Jump Negative',
      prompt:
        'On this 4-bit inspector, notice the leftmost wire is labeled **MSB (−8)**. Turn all four switches ON (`1111`). Look at **Unsigned** (`15`) right next to **Signed (2’s Comp)** (`−1`)!',
      widget: { type: 'ce-bits-gate-lab', mode: 'bit-width', bitWidth: 4, initialValue: 15 },
      insightCallout:
        'In two’s complement, the leftmost bit has negative weight (−8 for 4-bit, −128 for 8-bit). Thus 1111 = −8 + 4 + 2 + 1 = −1!',
    },
    buildDiscover: {
      title: 'Why Two’s Complement Beats Sign-Magnitude',
      prompt:
        'Try adding `1111` (−1) and `0001` (+1) in normal 4-bit binary: `1111 + 0001 = (1)0000`. Drop the 5th bit and you get `0000` (0)! Check `1000` on the inspector now.',
      widget: { type: 'ce-bits-gate-lab', mode: 'bit-width', bitWidth: 4, initialValue: 8 },
      quizPrompt: 'In 4-bit two’s complement, what decimal value does 1000₂ represent?',
      options: [
        {
          id: 'a',
          label: '−8 (only the −8 weight bit is ON)',
          isCorrect: true,
          feedback: 'Correct! 4-bit two’s complement spans −8 to +7, with only ONE zero (0000).',
        },
        {
          id: 'b',
          label: '−0 (negative zero)',
          isCorrect: false,
          feedback: 'That quirk happens in sign-magnitude; two’s complement eliminates negative zero and uses 1000 for −8!',
        },
        {
          id: 'c',
          label: '+8',
          isCorrect: false,
          feedback: '+8 is the unsigned reading. In 4-bit signed two’s complement, the maximum positive number is +7 (0111).',
        },
      ],
    },
    whyItWorks: {
      title: 'One Adder Hardware Works for Both Signed and Unsigned',
      prompt:
        'Hardware designers love two’s complement because the exact same binary adder circuit adds positive and negative numbers with zero special sign-checking circuitry.',
      equation: '4-bit signed range: −2^(N−1) to +(2^(N−1) − 1)  =  −8 .. +7',
      equationCaption: 'Negate any number in two’s complement by flipping all bits and adding 1: −x = (~x) + 1.',
      workedExample: {
        title: 'Encoding −3 in 4-Bit Two’s Complement',
        problem: 'Find the 4-bit two’s complement pattern for −3.',
        steps: [
          { expression: '+3 = 0011', explanation: 'Start with positive 3.' },
          { expression: 'Invert bits → 1100; add 1 → 1101', explanation: 'Check weights: −8 + 4 + 0 + 1 = −3!' },
        ],
        takeaway: 'Hardware does not "know" whether 1101 is 13 or −3 — the instruction and program decide how to interpret the bits.',
      },
      professorBody:
        'In Module 3, our 4-bit ALU subtracts `A − B` by literally computing `A + (~B) + 1` using the exact same adder!',
    },
    yourTurn: {
      title: 'Check the Weight Sum',
      prompt: 'A 4-bit signed register holds `1011₂`.',
      quizPrompt: 'What signed decimal number is stored in that register?',
      options: [
        {
          id: 'a',
          label: '−5  (−8 + 0 + 2 + 1)',
          isCorrect: true,
          feedback: 'Spot on! −8 + 2 + 1 = −5 (unsigned it would be 11).',
        },
        {
          id: 'b',
          label: '−3',
          isCorrect: false,
          feedback: '−3 is 1101 (−8 + 4 + 1). Look at the 2s and 1s wires in 1011: −8 + 2 + 1 = −5.',
        },
        {
          id: 'c',
          label: '+11',
          isCorrect: false,
          feedback: '+11 is the unsigned interpretation; when signed, MSB=1 means negative.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-2-4',
    unitId: 'ce-m2',
    courseCode: 'CE2.4',
    title: 'Logic Gates and Truth Tables: AND, OR, NOT',
    subtitle: 'Abstracting transistor switches into clean input-output rules',
    centralQuestion: 'How can we specify a logic block completely without drawing every transistor inside it?',
    interactionSummary: 'Probe an unknown gate with input pairs (00, 01, 10, 11) to reconstruct its complete truth table',
    observableOutcome: 'Identify an AND gate uniquely using minimal distinguishing test inputs',
    prerequisiteIds: ['ce-c-1-7', 'ce-c-2-1'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Probe the Black-Box Gate',
      prompt:
        'Instead of cracking open the silicon chip, treat it as a black box. Toggle **Input A** and **Input B**, click **Probe Output**, and watch the candidate list shrink until only ONE gate fits your measurements.',
      widget: { type: 'ce-bits-gate-lab', mode: 'mystery-gate', mysteryGate: 'AND' },
      insightCallout:
        'A truth table lists every possible input combination and its output — two circuits with the exact same truth table are logically interchangeable.',
    },
    buildDiscover: {
      title: 'Distinguish AND From OR',
      prompt:
        'Suppose you already tested `A=0, B=0 → Y=0` and `A=1, B=1 → Y=1`. Notice BOTH **AND** and **OR** match those two rows! Which probe separates them?',
      widget: { type: 'ce-bits-gate-lab', mode: 'mystery-gate', mysteryGate: 'OR' },
      quizPrompt: 'Which input pair immediately distinguishes an AND gate from an OR gate?',
      options: [
        {
          id: 'a',
          label: 'A=0, B=1 (or A=1, B=0) — AND outputs 0 while OR outputs 1',
          isCorrect: true,
          feedback: 'Exact! Mixed inputs separate AND (needs both 1) from OR (needs at least one 1).',
        },
        {
          id: 'b',
          label: 'A=1, B=1',
          isCorrect: false,
          feedback: 'Both AND and OR output 1 when A=1 and B=1, so that input cannot tell them apart.',
        },
        {
          id: 'c',
          label: 'A=0, B=0',
          isCorrect: false,
          feedback: 'Both AND and OR output 0 when A=0 and B=0.',
        },
      ],
    },
    whyItWorks: {
      title: 'Truth Tables Are Complete Specifications',
      prompt:
        'A 2-input gate has only `2² = 4` possible input rows (`00, 01, 10, 11`). Testing all four — or choosing distinguishing rows strategically — completely pins down its behavior.',
      equation: 'N binary inputs → 2^N rows in a truth table',
      equationCaption: 'Every combinational circuit is defined uniquely by its truth table.',
      workedExample: {
        title: 'Comparing AND vs. OR Rows',
        problem: 'Compare the 4-row outputs of AND and OR.',
        steps: [
          { expression: 'AND (00,01,10,11) → 0, 0, 0, 1', explanation: 'Outputs 1 only when every input is 1.' },
          { expression: 'OR  (00,01,10,11) → 0, 1, 1, 1', explanation: 'Outputs 1 whenever at least one input is 1.' },
        ],
        takeaway: 'Good hardware testing picks inputs where competing hypotheses disagree.',
      },
      professorBody:
        'Real silicon factories run automated test vectors — carefully chosen input patterns — on every single chip before it leaves the fab.',
    },
    yourTurn: {
      title: 'Minimum Probes to Rule Out Candidates',
      prompt: 'A 2-input gate outputs **1** when you apply `A=0, B=0`.',
      quizPrompt: 'Which of AND, OR, XOR are immediately eliminated by that single probe?',
      options: [
        {
          id: 'a',
          label: 'All three (AND, OR, and XOR all output 0 on 0,0)',
          isCorrect: true,
          feedback: 'Sharp deduction! Outputting 1 on (0,0) immediately narrows candidates to inverting gates like NAND or NOR.',
        },
        {
          id: 'b',
          label: 'Only AND',
          isCorrect: false,
          feedback: 'OR(0,0) = 0 and XOR(0,0) = 0 too — all three are eliminated!',
        },
        {
          id: 'c',
          label: 'None of them',
          isCorrect: false,
          feedback: 'None of AND, OR, or XOR can output 1 when both inputs are 0.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-2-5',
    unitId: 'ce-m2',
    courseCode: 'CE2.5',
    title: 'Exclusive-OR (XOR): The Equality & Addition Gate',
    subtitle: 'Why OR fails when you need "one or the other, but NOT both"',
    centralQuestion: 'Why can’t an OR gate add two bits (`1 + 1`) cleanly — and which gate fixes it?',
    interactionSummary: 'Discover a hidden XOR gate on the Mystery Gate bench by probing `(1, 1)`',
    observableOutcome: 'Distinguish XOR from OR using input (1,1) and explain XOR as "inputs differ"',
    prerequisiteIds: ['ce-c-2-4'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Uncover the Mystery Gate',
      prompt:
        'Suppose you test `(0,0)→0`, `(0,1)→1`, and `(1,0)→1`. It looks just like an OR gate — until you probe **(1, 1)**! Run the probes below and identify the secret gate.',
      widget: { type: 'ce-bits-gate-lab', mode: 'mystery-gate', mysteryGate: 'XOR' },
      insightCallout:
        'XOR outputs 1 when the two inputs are DIFFERENT, and 0 when they are EQUAL — which matches the 1s-place sum bit of binary addition!',
    },
    buildDiscover: {
      title: 'Compare Binary Sum Bit Against XOR',
      prompt:
        'Look at the 1s-place digit of `0+0=0`, `0+1=1`, `1+0=1`, and `1+1=10` (1s place is `0`!). Verify on the mystery box that XOR matches all four rows.',
      widget: { type: 'ce-bits-gate-lab', mode: 'mystery-gate', mysteryGate: 'XOR' },
      quizPrompt: 'What is the ONLY input pair where XOR and OR produce different outputs?',
      options: [
        {
          id: 'a',
          label: 'A=1, B=1 (OR gives 1, XOR gives 0)',
          isCorrect: true,
          feedback: 'Exact! Inclusive OR allows both true; Exclusive OR (XOR) outputs 0 when both are 1.',
        },
        {
          id: 'b',
          label: 'A=0, B=0',
          isCorrect: false,
          feedback: 'Both OR and XOR output 0 on (0,0).',
        },
        {
          id: 'c',
          label: 'A=0, B=1',
          isCorrect: false,
          feedback: 'Both OR and XOR output 1 on (0,1).',
        },
      ],
    },
    whyItWorks: {
      title: 'XOR Detects Difference and Computes Mod-2 Sum',
      prompt:
        'XOR appears everywhere in computer engineering: half adders, equality comparators, parity error checks, and controlled bit inverters (since `A XOR 1 = NOT(A)` and `A XOR 0 = A`).',
      equation: 'A ⊕ B = 1  iff  A ≠ B',
      equationCaption: 'XOR is 1 precisely when an odd number of inputs are 1.',
      workedExample: {
        title: 'Using XOR as a Controlled Inverter',
        problem: 'Compute A ⊕ Control when Control = 0 vs. Control = 1.',
        steps: [
          { expression: 'Control = 0 → A ⊕ 0 = A', explanation: 'Passes bit A unchanged.' },
          { expression: 'Control = 1 → A ⊕ 1 = NOT(A)', explanation: 'Flips bit A — the trick an ALU uses to switch between ADD and SUB!' },
        ],
        takeaway: 'XOR is simultaneously an adder sum gate, a difference detector, and a programmable inverter.',
      },
      professorBody:
        'When we build a 4-bit ALU in Module 3, a single `SUB` control wire wired into XOR gates flips all 4 bits of `B` on demand!',
    },
    yourTurn: {
      title: 'Check a Parity Bit',
      prompt: 'A memory chip checks whether two bits `A` and `B` are equal by wiring them into an XOR gate.',
      quizPrompt: 'If the XOR output reads 0, what do you know about A and B?',
      options: [
        {
          id: 'a',
          label: 'A and B are equal (either both 0 or both 1)',
          isCorrect: true,
          feedback: 'Correct! XOR outputs 0 whenever both inputs match.',
        },
        {
          id: 'b',
          label: 'Both A and B must be 0',
          isCorrect: false,
          feedback: 'Don’t forget (1,1): 1 XOR 1 is also 0!',
        },
        {
          id: 'c',
          label: 'A and B are different',
          isCorrect: false,
          feedback: 'Different inputs make XOR output 1.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-2-6',
    unitId: 'ce-m2',
    courseCode: 'CE2.6',
    title: 'Universal Gates: Building Everything From NAND Alone',
    subtitle: 'Why silicon fabs can construct an entire CPU using just one repeating gate type',
    centralQuestion: 'Do we really need separate physical silicon designs for NOT, AND, and OR — or can one gate build them all?',
    interactionSummary: 'Wire NAND-only configurations for NOT, AND, and OR on the Universal NAND Workbench',
    observableOutcome: 'Verify by toggling inputs that NAND alone reproduces NOT, AND, and OR truth tables',
    prerequisiteIds: ['ce-c-2-5'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Turn NAND Into NOT, AND, and OR',
      prompt:
        'Remember from Module 1 that a **NAND** gate takes just two series NMOS switches! Select **Build NOT**, **Build AND**, and **Build OR** below, toggle `A` and `B`, and trace the intermediate wires.',
      widget: { type: 'ce-bits-gate-lab', mode: 'nand-builder' },
      insightCallout:
        'Because NAND can build NOT, AND, and OR, NAND is called functionally complete (a universal gate).',
    },
    buildDiscover: {
      title: 'Verify the 1-Gate Inverter Trick',
      prompt:
        'Switch the workbench to **Build NOT** and toggle `Input A` between `0` and `1`. Look at how tying both NAND inputs together works.',
      widget: { type: 'ce-bits-gate-lab', mode: 'nand-builder' },
      quizPrompt: 'How many 2-input NAND gates are needed to build an OR gate using De Morgan’s Law?',
      options: [
        {
          id: 'a',
          label: '3 NAND gates (invert A, invert B, then NAND the two inverted wires)',
          isCorrect: true,
          feedback: 'Exact! NAND(NOT A, NOT B) = NOT(NOT A AND NOT B) = A OR B by De Morgan’s Law.',
        },
        {
          id: 'b',
          label: '1 NAND gate',
          isCorrect: false,
          feedback: '1 NAND gate outputs 1 on (0,0) and 0 on (1,1) — opposite of OR on those rows.',
        },
        {
          id: 'c',
          label: '2 NAND gates',
          isCorrect: false,
          feedback: '2 NAND gates in series make an AND gate (NAND followed by NOT). OR requires inverting both inputs first (3 NANDs).',
        },
      ],
    },
    whyItWorks: {
      title: 'De Morgan’s Law Connects NAND to OR',
      prompt:
        'De Morgan’s Law states `NOT(A AND B) = (NOT A) OR (NOT B)`. That algebraic identity lets engineers trade ANDs for ORs simply by moving inverters across gates.',
      equation: 'NAND(A, A) = ¬A   |   NAND(¬A, ¬B) = A ∨ B',
      equationCaption: 'Every Boolean expression can be compiled down to pure NAND gates.',
      workedExample: {
        title: 'Checking NAND(¬A, ¬B) on A=0, B=1',
        problem: 'Verify the 3-NAND OR circuit when A=0 and B=1.',
        steps: [
          { expression: '¬A = NAND(0,0) = 1;  ¬B = NAND(1,1) = 0', explanation: 'First two NANDs invert the inputs.' },
          { expression: 'Out = NAND(1, 0) = 1', explanation: 'Matches OR(0, 1) = 1!' },
        ],
        takeaway: 'Standard-cell chip libraries optimize NAND/NOR layouts to perfection because every higher circuit reduces to them.',
      },
      professorBody:
        'Flash SSD storage is literally called **NAND Flash** because its memory cells are wired in a compact series NAND string!',
    },
    yourTurn: {
      title: 'Spot the NAND-Built AND Gate',
      prompt: 'You see a circuit with `NAND(A, B)` feeding into a second NAND gate whose two inputs are tied together.',
      quizPrompt: 'What overall logic function does this 2-NAND circuit compute?',
      options: [
        {
          id: 'a',
          label: 'AND(A, B)',
          isCorrect: true,
          feedback: 'Correct! The second NAND acts as a NOT gate, canceling the inversion of the first NAND: NOT(NAND(A,B)) = AND(A,B).',
        },
        {
          id: 'b',
          label: 'OR(A, B)',
          isCorrect: false,
          feedback: 'Inverting the output of NAND gives AND, not OR.',
        },
        {
          id: 'c',
          label: 'XOR(A, B)',
          isCorrect: false,
          feedback: 'Building XOR from NANDs takes 4 NAND gates.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-2-7',
    unitId: 'ce-m2',
    courseCode: 'CE2.7',
    title: 'Mystery Gate Detective: Minimal Diagnostic Probing',
    subtitle: 'Designing smart test vectors to identify unknown hardware in the fewest steps',
    centralQuestion: 'When a circuit fails or a chip label is scratched off, which inputs reveal the truth fastest?',
    interactionSummary: 'Identify hidden NAND and NOR gates on the detective bench using at most 2–3 targeted probes',
    observableOutcome: 'Select distinguishing input vectors that eliminate half or more remaining hypotheses per probe',
    prerequisiteIds: ['ce-c-2-6'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Solve the Black Box in 2 Probes',
      prompt:
        'A mystery chip is wired on the bench. Instead of clicking blindly, read the **Next Distinguishing Probe** hint after each measurement and try to uniquely identify this gate in **2 probes**!',
      widget: { type: 'ce-bits-gate-lab', mode: 'mystery-gate', mysteryGate: 'NAND' },
      insightCallout:
        'Probing (0,0) immediately splits the 5 gates into {AND, OR, XOR} vs. {NAND, NOR}!',
    },
    buildDiscover: {
      title: 'Separate NAND From NOR',
      prompt:
        'Now test a second scratched chip. First probe `(0,0)` to see it outputs `1` (narrowing to NAND or NOR). Which single next probe settles the case?',
      widget: { type: 'ce-bits-gate-lab', mode: 'mystery-gate', mysteryGate: 'NOR' },
      quizPrompt: 'After observing (0,0) → 1, which single probe distinguishes NAND from NOR?',
      options: [
        {
          id: 'a',
          label: 'A=0, B=1 (NAND outputs 1; NOR outputs 0)',
          isCorrect: true,
          feedback: 'Exact! On mixed inputs (0,1) or (1,0), NAND is still 1 while NOR drops to 0.',
        },
        {
          id: 'b',
          label: 'A=1, B=1',
          isCorrect: false,
          feedback: 'Both NAND(1,1) and NOR(1,1) output 0, so (1,1) cannot separate them!',
        },
        {
          id: 'c',
          label: 'Probe (0,0) a second time',
          isCorrect: false,
          feedback: 'A deterministic combinational gate always gives the same output for the same input.',
        },
      ],
    },
    whyItWorks: {
      title: 'Information-Maximizing Hardware Debugging',
      prompt:
        'Diagnostic probing is binary search applied to physical circuits: pick a test point or input vector that splits the surviving hypotheses as evenly as possible.',
      equation: 'Best probe splits remaining candidates into two non-empty groups',
      equationCaption: 'Every distinguishing measurement cuts the search space.',
      workedExample: {
        title: 'Two-Probe Decision Tree for 5 Gates',
        problem: 'Identify any gate in {AND, OR, XOR, NAND, NOR} in at most 3 probes.',
        steps: [
          { expression: 'Probe (0,0): Y=1 → {NAND, NOR}; Y=0 → {AND, OR, XOR}', explanation: 'First split separates inverting from non-inverting gates.' },
          { expression: 'Probe (0,1): splits {NAND} vs {NOR}, and splits {AND} vs {OR, XOR}', explanation: 'If {OR, XOR} remain, Probe (1,1) finishes immediately.' },
        ],
        takeaway: 'Never guess blindly when debugging hardware — choose the test vector where candidate behaviors diverge.',
      },
      professorBody:
        'This exact diagnostic mindset scales straight up to debugging CPUs and embedded field stations with an oscilloscope or logic analyzer.',
    },
    yourTurn: {
      title: 'Pick the Tie-Breaker Input',
      prompt: 'Your probe log shows `(0,1) → 1` and `(1,0) → 1`. Candidates left: `OR`, `XOR`, `NAND`.',
      quizPrompt: 'Which probe narrows the list to ONE gate if the output is 1?',
      options: [
        {
          id: 'a',
          label: 'A=0, B=0 (only NAND outputs 1; OR and XOR output 0)',
          isCorrect: true,
          feedback: 'Brilliant! On (0,0), NAND outputs 1 while OR and XOR output 0. (And probing (1,1) similarly isolates OR if Y=1.)',
        },
        {
          id: 'b',
          label: 'A=0, B=1 again',
          isCorrect: false,
          feedback: 'You already know (0,1) → 1 for all three remaining gates.',
        },
        {
          id: 'c',
          label: 'None — all three are identical',
          isCorrect: false,
          feedback: 'They differ on both (0,0) and (1,1)!',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-2-8',
    unitId: 'ce-m2',
    courseCode: 'CE2.8',
    title: 'From Truth Tables to Combinational Circuits',
    subtitle: 'Turning any desired specification into a working network of gates',
    centralQuestion: 'Given a brand-new problem like a 2-sensor safety alarm, how do you systematically design the gate circuit?',
    interactionSummary: 'Verify a multi-gate combinational specification by matching every row of its truth table',
    observableOutcome: 'Translate a plain-English hardware rule into a Sum-of-Products gate expression',
    prerequisiteIds: ['ce-c-2-7'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Preview: Gates Wired Into a Selector',
      prompt:
        'Before building adders and CPUs in Module 3, look at how 4 simple gates (`NOT`, two `AND`s, one `OR`) combine into a useful component: a **2-to-1 Selector**. Toggle `D0`, `D1`, and `Sel`, and click the internal wires to trace the signal.',
      widget: { type: 'ce-compute-probe', mode: 'mux-2to1', initialA: 1, initialB: 0, initialSel: 0 },
      insightCallout:
        'Every combinational circuit is just AND-ing the active conditions and OR-ing the rows where the output should be 1!',
    },
    buildDiscover: {
      title: 'Trace Sum-of-Products',
      prompt:
        'Set `D0 = 0`, `D1 = 1`, `Sel = 1`. Click **Top AND**, **Bot AND**, and **Final OR** to see which product term activates.',
      widget: { type: 'ce-compute-probe', mode: 'mux-2to1', initialA: 0, initialB: 1, initialSel: 1 },
      quizPrompt: 'Why is the output of a 2-to-1 selector written as (D0 AND NOT Sel) OR (D1 AND Sel)?',
      options: [
        {
          id: 'a',
          label: 'Each AND gate activates one case (Sel=0 vs Sel=1), and the OR merges whichever lane is active',
          isCorrect: true,
          feedback: 'Exact! That is the Sum-of-Products recipe: build an AND detector for each desired case, then OR them together.',
        },
        {
          id: 'b',
          label: 'Both AND gates must output 1 at the same time',
          isCorrect: false,
          feedback: 'Because Sel and NOT Sel are opposites, at most one AND gate can pass its data bit at any moment.',
        },
        {
          id: 'c',
          label: 'The OR gate inverts the selected wire',
          isCorrect: false,
          feedback: 'The OR gate passes the active lane unchanged (X OR 0 = X).',
        },
      ],
    },
    whyItWorks: {
      title: 'The Universal Recipe: Sum of Products',
      prompt:
        'Any truth table — no matter how complex — can be turned directly into hardware by writing one AND clause for every row whose output is `1`, then combining all those clauses with an OR gate.',
      equation: 'Out = (Row_1_AND) ∨ (Row_2_AND) ∨ ...',
      equationCaption: 'Every combinational circuit is guaranteed to be constructible from NOT, AND, and OR.',
      workedExample: {
        title: 'Designing an Overheat-While-Armed Alarm',
        problem: 'Sound Alarm=1 ONLY when Armed(A)=1 AND Hot(H)=1 AND NOT Mute(M)=1.',
        steps: [
          { expression: 'Invert Mute → ¬M', explanation: 'We need Mute to be OFF (0).' },
          { expression: 'Alarm = A AND H AND (¬M)', explanation: 'Single 3-input AND gate satisfies the exact truth table row.' },
        ],
        takeaway: 'With Sum-of-Products mastered, you are ready to build real computing circuits in Module 3!',
      },
      professorBody:
        'Chip synthesis tools automate this exact process — taking hardware code (Verilog) and minimizing Sum-of-Products networks into millions of optimized gates.',
    },
    yourTurn: {
      title: 'Check a Two-Row Specification',
      prompt: 'A circuit must output `1` ONLY when `(A=1, B=0)` OR `(A=0, B=1)`.',
      quizPrompt: 'Which single standard gate equals the Sum-of-Products expression (A AND ¬B) OR (¬A AND B)?',
      options: [
        {
          id: 'a',
          label: 'XOR(A, B)',
          isCorrect: true,
          feedback: 'Spot on! You just derived how an XOR gate is built internally from NOT, AND, and OR gates.',
        },
        {
          id: 'b',
          label: 'AND(A, B)',
          isCorrect: false,
          feedback: 'AND is only 1 on (1,1), whereas this expression is 0 on (1,1).',
        },
        {
          id: 'c',
          label: 'NOR(A, B)',
          isCorrect: false,
          feedback: 'NOR is only 1 on (0,0) and outputs 0 on (0,1) and (1,0), whereas this expression must be 1 when inputs differ.',
        },
      ],
    },
  }),
];
