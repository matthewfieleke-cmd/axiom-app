import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_5_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-c-5-1',
    unitId: 'ce-m5',
    courseCode: 'CE5.1',
    title: 'Stored Programs: Instructions Are Just Bits in Memory',
    subtitle: 'Why a computer never needs rewiring to solve a brand-new task',
    centralQuestion: 'An ALU + registers can compute one fixed task — how does storing instructions as numbers in memory make a general-purpose computer?',
    interactionSummary: 'Inspect Instruction Memory alongside Python lines and see each instruction encoded as a 16-bit hex word',
    observableOutcome: 'Explain how opcode and operand fields inside a binary instruction tell the CPU what to do next',
    prerequisiteIds: ['ce-c-4-7'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Read Machine Code Beside Python',
      prompt:
        'Look at the dark **Instruction Memory** panel below. Every Python line (`a = 5`, `b = 3`, `a = a + b`) is stored as a numbered instruction (`[0] LOADI R0, 5`, `[1] LOADI R1, 3`, `[2] ADD R0, R1`). Click **Next Micro-Step** once to watch `FETCH` load `[0]` into `IR`!',
      widget: { type: 'ce-cpu-stepper', programId: 'single-add' },
      insightCallout:
        'This is the Von Neumann stored-program breakthrough: instructions live in memory just like data, so changing software changes what the hardware does!',
    },
    buildDiscover: {
      title: 'Step Through `LOADI R0, 5`',
      prompt:
        'Click **Next Micro-Step** until `PC` moves from `0` to `1` and `R0` becomes `5`. Watch the `FETCH → DECODE → EXECUTE` badges cycle cleanly.',
      widget: { type: 'ce-cpu-stepper', programId: 'single-add' },
      quizPrompt: 'During FETCH of instruction [0], which register tells Instruction Memory which slot to read?',
      options: [
        {
          id: 'a',
          label: 'Program Counter (PC = 0)',
          isCorrect: true,
          feedback: 'Exact! PC holds the address of the current instruction, and IR latches the fetched instruction word.',
        },
        {
          id: 'b',
          label: 'Register R3',
          isCorrect: false,
          feedback: 'R0..R3 hold program data (like a and b); PC specifically tracks the next instruction address.',
        },
        {
          id: 'c',
          label: 'Zero Flag (Z)',
          isCorrect: false,
          feedback: 'Z only stores whether the last ALU result was zero.',
        },
      ],
    },
    whyItWorks: {
      title: 'Anatomy of a Machine Instruction Word',
      prompt:
        'Each instruction is simply a fixed-width bit pattern split into fields: an **Opcode** (what operation?) and **Operands** (which registers or immediate number?).',
      equation: '[ Opcode (4 bits) | Dest Reg (4 bits) | Src / Immediate (8 bits) ]',
      equationCaption: 'For example, 0x1005 means Opcode 1 (LOADI), Reg 0 (R0), Immediate 0x05 (5).',
      workedExample: {
        title: 'Decoding 0x3001',
        problem: 'Break 0x3001 into its three hardware fields.',
        steps: [
          { expression: 'Opcode 0x3 → ADD', explanation: 'Tells ALU to add and Control Unit to enable register writeback.' },
          { expression: 'Dest = 0 (R0), Src = 1 (R1) → R0 = R0 + R1', explanation: 'Matches Python `a = a + b`!' },
        ],
        takeaway: 'Software is not magic mist — it is literally a sequence of binary numbers steering hardware switches.',
      },
      professorBody:
        'The set of all opcodes and register rules a CPU understands is called its **Instruction Set Architecture (ISA)** — like ARM, RISC-V, or x86.',
    },
    yourTurn: {
      title: 'Why Stored Programs Beat Hardwired Circuits',
      prompt: 'Early 1940s machines like ENIAC required engineers to unplug and re-plug cables for hours to run a new calculation.',
      quizPrompt: 'What changed with stored-program architecture?',
      options: [
        {
          id: 'a',
          label: 'Loading new instruction bits into memory reconfigures the CPU’s behavior in microseconds without touching a single wire',
          isCorrect: true,
          feedback: 'Spot on! One fixed hardware datapath can run a spreadsheet, a game, or a field-station logger simply by swapping memory contents.',
        },
        {
          id: 'b',
          label: 'Stored-program CPUs no longer need transistors or an ALU',
          isCorrect: false,
          feedback: 'They use the exact same ALU, registers, and transistors — just steered by instructions fetched from memory.',
        },
        {
          id: 'c',
          label: 'Instructions can only be written in Python inside silicon',
          isCorrect: false,
          feedback: 'Silicon executes binary machine code; compilers or interpreters translate Python into those binary instructions.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-5-2',
    unitId: 'ce-m5',
    courseCode: 'CE5.2',
    title: 'Datapath Anatomy: PC, IR, Register File, ALU & Buses',
    subtitle: 'Connecting every Module 3 & 4 building block into one working processor',
    centralQuestion: 'How are the Program Counter, Instruction Register, Register File, ALU, and RAM wired together so data flows cleanly?',
    interactionSummary: 'Step `single-add` instruction-by-instruction and verify how R0, R1, ALU Bus, PC, and IR update in lockstep',
    observableOutcome: 'Identify the exact hardware unit responsible for each part of executing `ADD R0, R1`',
    prerequisiteIds: ['ce-c-5-1'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Watch R0, R1, and the ALU Bus Collaborate',
      prompt:
        'Click **Step 1 Instruction** three times to run `LOADI R0, 5`, `LOADI R1, 3`, and `ADD R0, R1`. Watch **ALU Bus** display `ALU: R0(5) + R1(3) = 8` and write `8` straight back into `R0`!',
      widget: { type: 'ce-cpu-stepper', programId: 'single-add' },
      insightCallout:
        'Every single block inside this CPU — MUX, Decoder, ALU, Flip-Flop, Register, Counter, RAM — is one you already built in Modules 1–4!',
    },
    buildDiscover: {
      title: 'Track Where `8` Lives After `ADD R0, R1`',
      prompt:
        'Reset and step through `ADD R0, R1` again. Check `R0`, `R1`, and `PC` right after `ADD R0, R1` completes.',
      widget: { type: 'ce-cpu-stepper', programId: 'single-add' },
      quizPrompt: 'After `ADD R0, R1` finishes executing (starting with R0=5, R1=3), what are R0, R1, and PC?',
      options: [
        {
          id: 'a',
          label: 'R0 = 8, R1 = 3 (unchanged), PC = 3 (pointing to HALT)',
          isCorrect: true,
          feedback: 'Exact! The ALU read R0 and R1, wrote the sum into destination R0, left source R1 untouched, and incremented PC to 3.',
        },
        {
          id: 'b',
          label: 'R0 = 8, R1 = 0 (erased when read), PC = 3',
          isCorrect: false,
          feedback: 'Reading a register copies its voltage onto the bus without erasing the flip-flops inside R1.',
        },
        {
          id: 'c',
          label: 'R0 = 5, R1 = 8, PC = 2',
          isCorrect: false,
          feedback: 'In `ADD Rd, Rs`, the first register (R0) is the destination, and PC always advances to the next instruction (3).',
        },
      ],
    },
    whyItWorks: {
      title: 'Datapath vs. Control Unit',
      prompt:
        'Engineers divide a processor into two halves: the **Datapath** (registers, ALU, memory, and buses that carry numbers) and the **Control Unit** (the FSM that decodes `IR` and flips the right MUXes and Load Enables).',
      equation: 'CPU  =  Datapath (Muscles)  +  Control Unit (Conductor)',
      equationCaption: 'Neither half works without the other.',
      workedExample: {
        title: 'Control Signals Fired During `ADD R0, R1`',
        problem: 'List the exact hardware switches the Control Unit sets on EXECUTE of `ADD R0, R1`.',
        steps: [
          { expression: 'Read MUX A ← R0; Read MUX B ← R1; ALU_Op ← ADD', explanation: 'Routes 5 and 3 into the adder.' },
          { expression: 'Load_R0 ← 1; Load_R1..R3 ← 0; PC_Next ← PC + 1', explanation: 'Latches 8 into R0 and advances PC on Clock ↑.' },
        ],
        takeaway: 'There is no "tiny human" inside a CPU — just decoded opcode bits driving MUX select and Load Enable wires.',
      },
      professorBody:
        'Look at the `Cycles / Instrs` counter on the bench: because each instruction takes 3 micro-steps (`FETCH`, `DECODE`, `EXECUTE`), 4 instructions take 12 clock cycles.',
    },
    yourTurn: {
      title: 'Spot the Missing Hardware Unit',
      prompt: 'Suppose a toy CPU has `PC`, `IR`, `R0..R3`, and `Instruction Memory`, but its `ALU` is removed.',
      quizPrompt: 'Which instruction from `single-add` can NO LONGER run?',
      options: [
        {
          id: 'a',
          label: 'ADD R0, R1 (needs the adder inside the ALU)',
          isCorrect: true,
          feedback: 'Correct! Loading immediates only routes bits into registers, whereas ADD requires arithmetic circuitry.',
        },
        {
          id: 'b',
          label: 'HALT',
          isCorrect: false,
          feedback: 'HALT only tells the Control Unit FSM to stop advancing the clock.',
        },
        {
          id: 'c',
          label: 'LOADI R0, 5',
          isCorrect: false,
          feedback: 'LOADI moves an immediate constant straight from IR into R0.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-5-3',
    unitId: 'ce-m5',
    courseCode: 'CE5.3',
    title: 'Single-Stepping the Fetch–Decode–Execute Cycle',
    subtitle: 'Tracing every micro-step from RAM to Registers, through the ALU, and back to RAM',
    centralQuestion: 'What happens inside the processor during each individual clock tick of `FETCH`, `DECODE`, and `EXECUTE`?',
    interactionSummary: 'Micro-step `load-add-store` (RAM[0]=19 + RAM[1]=2 → RAM[2]=21) watching PC, IR, R0/R1, ALU, and RAM[2]',
    observableOutcome: 'Predict the exact register or RAM slot that updates on the next EXECUTE micro-step',
    prerequisiteIds: ['ce-c-5-2'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Trace a Sensor Calibration Offset From RAM to RAM',
      prompt:
        'Look at **Data RAM**: `RAM[0] = 19` (raw temperature) and `RAM[1] = 2` (calibration offset), while `RAM[2] = 0`. Click **Next Micro-Step** repeatedly and watch the three phases (`FETCH → DECODE → EXECUTE`) read `19` and `2`, add them into `21`, and write `21` into `RAM[2]`!',
      widget: { type: 'ce-cpu-stepper', programId: 'load-add-store' },
      insightCallout:
        'Notice that `FETCH` and `DECODE` never modify `R0..R3` or `RAM` — all state changes happen cleanly on `EXECUTE`!',
    },
    buildDiscover: {
      title: 'Predict Before `STOREM R0, [2]` Executes',
      prompt:
        'Step until `PC = 3` (`STOREM R0, [2]`) has been **FETCHED** and **DECODED** (so the next phase badge is **EXECUTE**). Before clicking once more, check `R0` (`21`) and `RAM[2]` (`0`), then click **Next Micro-Step**.',
      widget: { type: 'ce-cpu-stepper', programId: 'load-add-store' },
      quizPrompt: 'Why does `load-add-store` use FOUR separate instructions (`LOADM`, `LOADM`, `ADD`, `STOREM`) just to compute `ram[2] = ram[0] + ram[1]`?',
      options: [
        {
          id: 'a',
          label: 'The ALU’s inputs connect to fast Registers (R0..R3), so values must be loaded from RAM, computed, and stored back',
          isCorrect: true,
          feedback: 'Exact! That is called a Load–Store architecture (used by ARM and RISC-V processors in virtually every smartphone!).',
        },
        {
          id: 'b',
          label: 'Because RAM cannot hold numbers larger than 10',
          isCorrect: false,
          feedback: 'Each 8-bit RAM slot holds 0..255 (RAM[0] already holds 19!).',
        },
        {
          id: 'c',
          label: 'Because the CPU can only execute 1 instruction per program',
          isCorrect: false,
          feedback: 'The CPU executes all 5 instructions sequentially via PC = 0, 1, 2, 3, 4.',
        },
      ],
    },
    whyItWorks: {
      title: 'Three Micro-Steps Keep Buses Conflict-Free',
      prompt:
        'Splitting each instruction into **FETCH** (read instruction at `PC` → `IR`), **DECODE** (identify opcode and source registers), and **EXECUTE** (run ALU / RAM / update `PC`) prevents two units from fighting over the same bus at once.',
      equation: 'Cycle 1: IR ← IMEM[PC]   |   Cycle 2: Decode(IR)   |   Cycle 3: Execute & PC ← NextPC',
      equationCaption: 'Every computer from an 8-bit microcontroller to a supercomputer is built on this cycle.',
      workedExample: {
        title: 'Counting Cycles for `load-add-store`',
        problem: 'How many total micro-cycles does this 5-instruction program take to reach HALT?',
        steps: [
          { expression: '5 instructions × 3 phases/instruction = 15 cycles', explanation: 'LOADM, LOADM, ADD, STOREM, and HALT each take FETCH, DECODE, EXECUTE.' },
          { expression: 'Final state: R0=21, R1=2, RAM[2]=21, Halted=true', explanation: 'Verified on the live CPU stepper!' },
        ],
        takeaway: 'Every single line of high-level arithmetic decomposes into crisp, predictable FETCH–DECODE–EXECUTE beats.',
      },
      professorBody:
        'Modern high-performance CPUs overlap phases from consecutive instructions like a factory assembly line (**pipelining**) so they finish ~1 instruction per clock cycle instead of every 3!',
    },
    yourTurn: {
      title: 'Which Phase Modifies `IR` vs. `RAM`?',
      prompt: 'You pause the CPU right after `FETCH` of `[3] STOREM R0, [2]`.',
      quizPrompt: 'Has `RAM[2]` changed to 21 yet?',
      options: [
        {
          id: 'a',
          label: 'No — FETCH only loaded the instruction into IR; RAM[2] updates two ticks later during EXECUTE',
          isCorrect: true,
          feedback: 'Spot on! Knowing which phase updates which register lets you predict any micro-step accurately.',
        },
        {
          id: 'b',
          label: 'Yes — RAM updates immediately during FETCH',
          isCorrect: false,
          feedback: 'During FETCH, the CPU hasn’t even decoded what opcode it just read yet!',
        },
        {
          id: 'c',
          label: 'RAM[2] never changes until HALT runs',
          isCorrect: false,
          feedback: 'RAM[2] updates on EXECUTE of STOREM (before HALT is even fetched).',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-5-4',
    unitId: 'ce-m5',
    courseCode: 'CE5.4',
    title: 'Flags and Conditional Branches (How "if" Runs in Silicon)',
    subtitle: 'Letting the ALU’s Zero Flag steer the Program Counter over skipped instructions',
    centralQuestion: 'A counter normally advances `PC` by `+1` every time — how does hardware skip code when an `if` condition is true?',
    interactionSummary: 'Step `branch-zero` (`SUBI R0, 4` → `Z=1` → `JZ 4`) and verify instruction `[3] LOADI R1, 99` is completely skipped',
    observableOutcome: 'Explain how ALU status flags control the PC jump multiplexer during conditional branches',
    prerequisiteIds: ['ce-c-5-3'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Watch `JZ 4` Leap Right Over Instruction `[3]`',
      prompt:
        'Step through `branch-zero`. Watch `[1] SUBI R0, 4` compute `4 − 4 = 0` and light up the green **`Z=1`** flag. Now watch `[2] JZ 4` (Jump if Zero): instead of advancing `PC` to `3`, it loads `PC = 4`, skipping `LOADI R1, 99` completely!',
      widget: { type: 'ce-cpu-stepper', programId: 'branch-zero' },
      insightCallout:
        'That is literally how every `if` statement in Python, C, or JavaScript works inside silicon: subtract/compare → set flag → conditionally overwrite PC!',
    },
    buildDiscover: {
      title: 'Verify `RAM[0]` Never Receives `99`',
      prompt:
        'Step `branch-zero` all the way to `HALT`. Inspect `R1` and `RAM[0]`: both hold `1` (`matched`), and instruction `[3]` never executed once!',
      widget: { type: 'ce-cpu-stepper', programId: 'branch-zero' },
      quizPrompt: 'What would have happened at `[2] JZ 4` if `[0]` had loaded `R0 = 5` instead of `4`?',
      options: [
        {
          id: 'a',
          label: 'SUBI R0, 4 would leave R0=1 and Z=0, so JZ 4 would NOT jump — PC would step to [3] LOADI R1, 99',
          isCorrect: true,
          feedback: 'Exact! When Z=0, JZ lets the PC MUX pick PC+1 instead of the jump target 4.',
        },
        {
          id: 'b',
          label: 'JZ 4 always jumps to 4 regardless of Z',
          isCorrect: false,
          feedback: 'That would be an unconditional JMP; JZ specifically checks whether Zero Flag Z == 1.',
        },
        {
          id: 'c',
          label: 'The CPU would crash with a syntax error',
          isCorrect: false,
          feedback: 'Hardware simply falls through to PC+1 when a conditional branch is not taken.',
        },
      ],
    },
    whyItWorks: {
      title: 'One Flag Wire + One MUX = Decision-Making Hardware',
      prompt:
        'Remember our PC Counter from Module 4? Wire `BranchTaken = (Opcode == JZ) AND (Z == 1)` directly to the select line of the PC’s input MUX: `0` selects `PC + 1`, `1` selects `TargetAddress`!',
      equation: 'PC_next = BranchTaken ? TargetPC : (PC + 1)',
      equationCaption: 'Software control flow (`if / else`) reduces to a single MUX in front of the Program Counter.',
      workedExample: {
        title: 'Hardware Implementation of `if x == 4:`',
        problem: 'How does a compiler turn `if x == 4:` into CPU instructions?',
        steps: [
          { expression: 'SUBI R0, 4  (sets Z=1 iff R0 was 4)', explanation: 'ALU subtraction checks equality automatically.' },
          { expression: 'JZ target_if_true', explanation: 'Branches if Z=1, otherwise falls through to the else path.' },
        ],
        takeaway: 'Without conditional branches modifying PC, a CPU would just be a fixed straight-line calculator.',
      },
      professorBody:
        'In modern CPUs, branch predictors actually guess whether `JZ` will jump BEFORE the ALU finishes subtracting — and roll back if they guessed wrong!',
    },
    yourTurn: {
      title: 'Check `JNZ` (Jump if Not Zero)',
      prompt: 'After `SUBI R1, 1`, register `R1` changes from `2` to `1`, so `Z = 0`. The next instruction is `[4] JNZ 2`.',
      quizPrompt: 'What will PC become after `[4] JNZ 2` executes?',
      options: [
        {
          id: 'a',
          label: 'PC = 2 (Branch TAKEN because Z = 0 means non-zero!)',
          isCorrect: true,
          feedback: 'Spot on! Jumping backward to an earlier PC (from 4 back to 2) is literally how hardware builds a LOOP — our next lesson!',
        },
        {
          id: 'b',
          label: 'PC = 5 (Branch not taken)',
          isCorrect: false,
          feedback: 'JNZ jumps when Z=0 (not zero); it only falls through to 5 when R1 reaches 0 (Z=1).',
        },
        {
          id: 'c',
          label: 'PC = 0',
          isCorrect: false,
          feedback: 'The target operand of `JNZ 2` is address 2, not 0.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-5-5',
    unitId: 'ce-m5',
    courseCode: 'CE5.5',
    title: 'Backward Branches: How a "while" Loop Runs in Hardware',
    subtitle: 'Reusing 3 instructions repeatedly to sum 3 + 2 + 1 = 6 without unrolling code',
    centralQuestion: 'How can 7 instructions in memory do thousands of steps of work?',
    interactionSummary: 'Step `countdown-loop` and watch `JNZ 2` loop PC backward 2→3→4→2 until R1 hits 0 and stores R0=6 in RAM[0]',
    observableOutcome: 'Trace every iteration of R0 (0→3→5→6) and R1 (3→2→1→0) and explain what terminates the loop',
    prerequisiteIds: ['ce-c-5-4'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Watch a Hardware Loop Sum 3 + 2 + 1',
      prompt:
        'Click **Step 1 Instruction** repeatedly on `countdown-loop`. Watch `R1` count down `3 → 2 → 1 → 0` while `R0` accumulates `0 → 3 → 5 → 6`. Pay special attention at `[4] JNZ 2`: twice it jumps backward to `[2]`, and on the third pass (`R1=0, Z=1`) it falls through to `[5] STOREM R0, [0]`!',
      widget: { type: 'ce-cpu-stepper', programId: 'countdown-loop' },
      insightCallout:
        'A loop is nothing more than a conditional branch whose target address is SMALLER than the current PC!',
    },
    buildDiscover: {
      title: 'Count the Loop Executions',
      prompt:
        'Run `countdown-loop` to `HALT` and check **Cycles / Instrs**, `R0`, `R1`, and `RAM[0]`. Notice only 7 instructions sit in memory, yet **13 instructions executed**!',
      widget: { type: 'ce-cpu-stepper', programId: 'countdown-loop' },
      quizPrompt: 'In `countdown-loop`, how many times did `[2] ADD R0, R1` execute before the CPU halted?',
      options: [
        {
          id: 'a',
          label: '3 times (adding 3, then 2, then 1 into R0 = 6)',
          isCorrect: true,
          feedback: 'Exact! The 3-instruction loop body ([2], [3], [4]) ran 3 times, turning 7 stored words into 13 executed operations.',
        },
        {
          id: 'b',
          label: '1 time',
          isCorrect: false,
          feedback: 'Because JNZ 2 jumped backward while R1 was 2 and 1, [2] ran 3 times total.',
        },
        {
          id: 'c',
          label: 'Forever (infinite loop)',
          isCorrect: false,
          feedback: 'SUBI R1, 1 eventually brings R1 to 0, setting Z=1 and breaking out of JNZ 2!',
        },
      ],
    },
    whyItWorks: {
      title: 'Finite Memory, Arbitrarily Long Computation',
      prompt:
        'By combining a loop counter register (`R1`), an ALU decrement (`SUBI R1, 1`), and a backward branch (`JNZ 2`), a tiny program in memory can process millions of sensor samples.',
      equation: 'Loop Body = Compute + Decrement Counter + Branch Backward While Z == 0',
      equationCaption: 'Every Python `for` or `while` loop compiles down to this exact hardware pattern.',
      workedExample: {
        title: 'Tracing `R0` and `R1` Pass by Pass',
        problem: 'Verify the register values at `[4] JNZ 2` on each pass.',
        steps: [
          { expression: 'Pass 1: R0=0+3=3, R1=3−1=2 (Z=0) → JNZ jumps to PC=2', explanation: 'Loop continues.' },
          { expression: 'Pass 2: R0=3+2=5, R1=2−1=1 (Z=0) → JNZ jumps to PC=2', explanation: 'Loop continues.' },
          { expression: 'Pass 3: R0=5+1=6, R1=1−1=0 (Z=1) → falls through to PC=5', explanation: 'STOREM saves 6 into RAM[0] and HALTs.' },
        ],
        takeaway: 'You just traced a real Turing-complete computation all the way from transistors to a working loop!',
      },
      professorBody:
        'What happens if a programmer accidentally forgets `SUBI R1, 1`? Then `Z` stays `0` forever and the CPU spins at `[2]→[4]→[2]` endlessly — a hardware-level infinite loop!',
    },
    yourTurn: {
      title: 'Spot the Infinite Loop Bug',
      prompt: 'Someone edits `[1] LOADI R1, 3` to `[1] LOADI R1, 0` in `countdown-loop` (where `SUBI R1, 1` runs BEFORE `JNZ 2`).',
      quizPrompt: 'What happens to 8-bit unsigned `R1` when `SUBI R1, 1` runs on `R1 = 0`?',
      options: [
        {
          id: 'a',
          label: 'R1 underflows from 0 to 255 (Z=0), making the loop run 256 unexpected times!',
          isCorrect: true,
          feedback: 'Classic systems bug! Remember Module 3 overflow/underflow: 0 − 1 wraps to 255 in 8-bit arithmetic, keeping Z=0!',
        },
        {
          id: 'b',
          label: 'R1 stays at 0 and exits immediately',
          isCorrect: false,
          feedback: 'An 8-bit ALU does not clamp at 0; 0 − 1 wraps to 0xFF (255), so Z becomes 0!',
        },
        {
          id: 'c',
          label: 'The CPU automatically skips ADD and halts',
          isCorrect: false,
          feedback: 'Because the branch check is at the bottom of the loop, the loop body runs once first and underflows R1.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-5-6',
    unitId: 'ce-m5',
    courseCode: 'CE5.6',
    title: 'How High-Level Python Maps to Machine Instructions',
    subtitle: 'Bridging Odyssey’s Computer Science course straight down to silicon registers',
    centralQuestion: 'When you write `total = total + n` in Python, what exact sequence of silicon actions actually happens?',
    interactionSummary: 'Compare the 6-line Python loop side-by-side with its 7 machine instructions on the CPU stepper',
    observableOutcome: 'Translate simple variable assignments, array writes, and `if`/`while` statements into register-level CPU instructions',
    prerequisiteIds: ['ce-c-5-5'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Watch Python Lines Light Up as Machine Instructions',
      prompt:
        'Look at the right-hand side of every row inside **Instruction Memory** on `countdown-loop`: `total = 0` ↔ `LOADI R0, 0`, `n = 3` ↔ `LOADI R1, 3`, `total = total + n` ↔ `ADD R0, R1`, `ram[0] = total` ↔ `STOREM R0, [0]`. Step through and watch Python variables live inside physical registers!',
      widget: { type: 'ce-cpu-stepper', programId: 'countdown-loop' },
      insightCallout:
        'Variables like `total` and `n` do not exist as text names inside the CPU — the compiler assigns each variable a register (`R0`, `R1`) or a RAM address!',
    },
    buildDiscover: {
      title: 'Match High-Level Code to Hardware Operations',
      prompt:
        'Now inspect `load-add-store`: notice `temp = ram[0]`, `offset = ram[1]`, `temp = temp + offset`, `ram[2] = temp`. Step it once to see `LOADM` and `STOREM` bridge Python list indexing to RAM addresses.',
      widget: { type: 'ce-cpu-stepper', programId: 'load-add-store' },
      quizPrompt: 'In `countdown-loop`, what is the physical hardware location of the Python variable `total` during the loop?',
      options: [
        {
          id: 'a',
          label: 'The 8 flip-flops of Register R0 (until STOREM copies it to RAM[0])',
          isCorrect: true,
          feedback: 'Exact! High-level variable names are human labels that map to concrete registers or RAM addresses at runtime.',
        },
        {
          id: 'b',
          label: 'The string "total" is stored inside the ALU',
          isCorrect: false,
          feedback: 'The ALU has no storage and never sees variable names — only 8-bit numbers from registers.',
        },
        {
          id: 'c',
          label: 'Inside the Program Counter (PC)',
          isCorrect: false,
          feedback: 'PC only holds the address of the current instruction, never program variables.',
        },
      ],
    },
    whyItWorks: {
      title: 'The Abstraction Stack From Silicon to Python',
      prompt:
        'You have now climbed the entire computing stack: **Volts & Transistors → Logic Gates → ALU & Registers → Machine Code → Python**. Every layer hides lower-level detail while resting physically on the layer below.',
      equation: 'Python  →  Assembly / Machine Code  →  CPU Control + ALU  →  Gates  →  Transistors',
      equationCaption: 'Every bug, speed limit, and memory limit in software ultimately traces back to these layers.',
      workedExample: {
        title: 'Translating `ram[4] = ram[0] - ram[1]`',
        problem: 'Write the 4 assembly steps our 8-bit CPU needs.',
        steps: [
          { expression: 'LOADM R0, [0]  ;  LOADM R1, [1]', explanation: 'Fetch both array entries from RAM into registers.' },
          { expression: 'SUB R0, R1     ;  STOREM R0, [4]', explanation: 'Compute difference in ALU and store back to RAM[4].' },
        ],
        takeaway: 'Understanding hardware makes you a sharper programmer — you can literally see the registers and buses behind your code.',
      },
      professorBody:
        'Compilers like GCC, Clang, and JIT engines spend enormous intelligence keeping hot loop variables in fast registers (`R0..R3`) instead of spilling them to slow RAM.',
    },
    yourTurn: {
      title: 'Count the Instructions Behind One Python Line',
      prompt: 'You write a single Python statement: `ram[2] = ram[0] + ram[1]`.',
      quizPrompt: 'On a Load–Store CPU like ours, why can ONE line of Python take 4 machine instructions (12 clock cycles)?',
      options: [
        {
          id: 'a',
          label: 'Hardware must separately load ram[0], load ram[1], add them in the ALU, and store the sum to ram[2]',
          isCorrect: true,
          feedback: 'Correct! One concise line of high-level code often expands into multiple atomic hardware steps.',
        },
        {
          id: 'b',
          label: 'Because Python always repeats every line 4 times',
          isCorrect: false,
          feedback: 'Each instruction does a distinct hardware step (2 loads, 1 add, 1 store).',
        },
        {
          id: 'c',
          label: 'Because the ALU can only add 1 bit per instruction',
          isCorrect: false,
          feedback: 'The ALU adds all 8 bits in parallel in a single ADD instruction!',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-5-7',
    unitId: 'ce-m5',
    courseCode: 'CE5.7',
    title: 'Memory-Mapped I/O: Connecting a CPU to Sensors and LEDs',
    subtitle: 'How a processor talks to the physical world without inventing special "LED instructions"',
    centralQuestion: 'Our CPU can read and write RAM — how does it read a real temperature sensor or turn on an Alert LED?',
    interactionSummary: 'Explore how dedicating a special address to a sensor ADC or LED lets standard LOADM/STOREM control real hardware',
    observableOutcome: 'Explain Memory-Mapped I/O and trace how writing 1 to an output register address lights a physical LED',
    prerequisiteIds: ['ce-c-5-6'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Preview the Field Station Hardware Pipeline',
      prompt:
        'Look at how a real embedded system bridges physics and a CPU: **TP1 (Sensor Voltage)** → **TP2 (8-bit ADC byte)** → **TP3 (RAM slot)** → **TP4 (Alert LED)**. Move the minute slider to **t = 6 min** to see the spike travel straight from analog volts into binary RAM and the Alert LED!',
      widget: { type: 'ce-field-station-hw', initialTab: 'assemble-trace', initialThresholdC: 28, memorySlots: 8 },
      insightCallout:
        'With Memory-Mapped I/O, reading address `0xFE` reads the ADC temperature byte, and writing `1` to address `0xFF` turns ON the physical Alert LED!',
    },
    buildDiscover: {
      title: 'Why Address Decoding Makes I/O Effortless',
      prompt:
        'Remember our Address Decoder from Module 3? If addresses `0..5` wake up RAM chips, address `6` wakes up the Temperature ADC register, and address `7` wakes up the Alert LED latch, then ordinary `LOADM` and `STOREM` instructions control the real world!',
      widget: { type: 'ce-cpu-stepper', programId: 'branch-zero' },
      quizPrompt: 'In a CPU using Memory-Mapped I/O where address [0] is wired to the Alert LED latch, what does `STOREM R1, [0]` (with R1 = 1) physically do?',
      options: [
        {
          id: 'a',
          label: 'Latches 1 onto the LED’s output pin, driving voltage HIGH and lighting the physical Alert LED',
          isCorrect: true,
          feedback: 'Exact! The CPU doesn’t even need a special "LIGHT_LED" opcode — standard address decoding turns a store instruction into physical action!',
        },
        {
          id: 'b',
          label: 'Deletes the CPU’s instruction memory',
          isCorrect: false,
          feedback: 'Instruction memory is separate from the memory-mapped I/O output latch.',
        },
        {
          id: 'c',
          label: 'Changes the temperature of the room',
          isCorrect: false,
          feedback: 'Writing to the LED output latch lights the LED indicator; it cannot alter ambient weather.',
        },
      ],
    },
    whyItWorks: {
      title: 'Address Decoders Unify Memory and Peripherals',
      prompt:
        'By assigning fixed addresses to sensors, timers, UART radios, and LEDs, the exact same data bus and `LOADM / STOREM` instructions talk to every peripheral on the circuit board.',
      equation: 'LOADM R0, [ADC_ADDR]  (read world)   |   STOREM R1, [LED_ADDR]  (act on world)',
      equationCaption: 'Memory-Mapped I/O is how almost every modern ARM, RISC-V, and Arduino microcontroller talks to hardware.',
      workedExample: {
        title: 'Checking a Sensor Inside a Loop',
        problem: 'How does firmware check a temperature sensor and light an LED if hot?',
        steps: [
          { expression: 'LOADM R0, [ADC_ADDR]', explanation: 'Reads the latest 8-bit digitized temperature into R0.' },
          { expression: 'Compare R0 against threshold → STOREM R1, [LED_ADDR]', explanation: 'Writes 1 to light the LED or 0 to turn it off.' },
        ],
        takeaway: 'With I/O connected, we are ready for Module 6: real-world embedded systems, ADCs, interrupts, and our Field Station Capstone!',
      },
      professorBody:
        'GPUs, network cards, and USB controllers inside your laptop all communicate with the CPU through memory-mapped registers (MMIO) just like this.',
    },
    yourTurn: {
      title: 'What Happens When You Read an Input-Only Sensor Address?',
      prompt: 'Address `0xFE` is wired to a read-only Temperature ADC output register.',
      quizPrompt: 'Which CPU instruction brings the current digitized temperature into register `R0`?',
      options: [
        {
          id: 'a',
          label: 'LOADM R0, [0xFE]',
          isCorrect: true,
          feedback: 'Correct! LOADM puts 0xFE on the address bus, waking up the ADC’s output bus so R0 latches the temperature byte.',
        },
        {
          id: 'b',
          label: 'STOREM R0, [0xFE]',
          isCorrect: false,
          feedback: 'STOREM writes FROM R0 TO the address; you want to READ from the sensor into R0.',
        },
        {
          id: 'c',
          label: 'HALT',
          isCorrect: false,
          feedback: 'HALT stops the CPU without reading any sensor.',
        },
      ],
    },
  }),
];
