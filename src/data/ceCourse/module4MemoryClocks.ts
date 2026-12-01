import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_4_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-c-4-1',
    unitId: 'ce-m4',
    courseCode: 'CE4.1',
    title: 'Feedback Loops and Remembering a Single Bit',
    subtitle: 'How wiring a gate’s output back to its input lets silicon hold a 0 or 1 indefinitely',
    centralQuestion: 'Every gate in Module 3 forgot its answer the instant inputs changed — how can gates hold onto a bit after you let go?',
    interactionSummary: 'Toggle Input D between clock edges and watch Stored Q stay rock-steady until a clock edge arrives',
    observableOutcome: 'Distinguish combinational logic (no state) from sequential memory (holds state across input changes)',
    prerequisiteIds: ['ce-c-3-8'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Change Input D Without Changing Stored Q',
      prompt:
        'Click **D = 1** to flip `D` back and forth between `0` and `1` **without** clicking the Clock button. Watch **Stored Q** stay completely frozen! Only a memory circuit can ignore input changes until told to capture.',
      widget: { type: 'ce-memory-clock', mode: 'd-flipflop' },
      insightCallout:
        'Cross-coupled gates feed their outputs back into each other, creating two stable physical equilibrium states: latched 0 and latched 1.',
    },
    buildDiscover: {
      title: 'Capture a New Bit on Demand',
      prompt:
        'Set `D = 1`, predict `Q = 1`, and click **Clock ↑ Edge**. Now flip `D` back to `0` without pulsing the clock. What does `Q` hold?',
      widget: { type: 'ce-memory-clock', mode: 'd-flipflop' },
      quizPrompt: 'After latching D=1 on a clock edge, if D drops back to 0 between clock edges, what happens to Q?',
      options: [
        {
          id: 'a',
          label: 'Q stays 1 — the flip-flop remembers the captured bit until the next rising clock edge',
          isCorrect: true,
          feedback: 'Exact! Holding Q steady while inputs change is the defining superpower of sequential memory.',
        },
        {
          id: 'b',
          label: 'Q immediately drops back to 0',
          isCorrect: false,
          feedback: 'Try it on the bench! Flipping D between clock edges does NOT change Q.',
        },
        {
          id: 'c',
          label: 'Q oscillates between 0 and 1',
          isCorrect: false,
          feedback: 'Feedback latches are bistable — they stay locked in 0 or 1 until explicitly updated.',
        },
      ],
    },
    whyItWorks: {
      title: 'Bistable Feedback Holds State as Long as Power Is On',
      prompt:
        'If two inverters (or cross-coupled NOR/NAND gates) feed each other in a loop, `0 → 1 → 0` reinforces itself forever while power is supplied. Adding input control gates lets us overwrite that stored bit intentionally.',
      equation: 'Q_next = D  (at rising clock edge ↑);   Q_next = Q  (between edges)',
      equationCaption: 'The characteristic rule of a positive edge-triggered D flip-flop.',
      workedExample: {
        title: 'Why Latches Are Volatile',
        problem: 'What happens to a cross-coupled transistor latch if you unplug the 5 V battery?',
        steps: [
          { expression: 'No 5 V rail → transistors cannot hold output voltages HIGH', explanation: 'Stored bit collapses to 0 V.' },
          { expression: 'Result: SRAM and CPU registers are volatile memory', explanation: 'Permanent storage needs non-volatile Flash/SSD cells.' },
        ],
        takeaway: 'Feedback turns stateless logic gates into 1-bit memory cells.',
      },
      professorBody:
        'Modern CPU caches (L1/L2/L3 SRAM) store every single bit inside a tiny 6-transistor cross-coupled feedback loop.',
    },
    yourTurn: {
      title: 'Spot Sequential vs. Combinational Hardware',
      prompt: 'Circuit X always outputs `1` when its input is `1` and `0` when its input is `0`. Circuit Y sometimes outputs `1` and sometimes `0` for the exact same input `D = 0`, depending on its past.',
      quizPrompt: 'Which circuit contains internal memory (state)?',
      options: [
        {
          id: 'a',
          label: 'Circuit Y — its output depends on stored history, not just the current input',
          isCorrect: true,
          feedback: 'Correct! Combinational circuits depend only on present inputs; sequential circuits depend on present inputs plus stored state.',
        },
        {
          id: 'b',
          label: 'Circuit X',
          isCorrect: false,
          feedback: 'Circuit X is a plain combinational buffer with zero memory.',
        },
        {
          id: 'c',
          label: 'Neither circuit has memory',
          isCorrect: false,
          feedback: 'If identical current inputs can yield different outputs cleanly, internal state is storing the past.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-4-2',
    unitId: 'ce-m4',
    courseCode: 'CE4.2',
    title: 'Clocks and Edge-Triggered D Flip-Flops',
    subtitle: 'Why an entire computer marches to a single rising clock edge',
    centralQuestion: 'How does an edge-triggered flip-flop stop a changing signal from racing through ten stages at once?',
    interactionSummary: 'Modify D between clock edges, predict the next Q value, then pulse Clock ↑ to check your prediction',
    observableOutcome: 'Predict Q across a sequence of D changes and rising clock edges with 100% accuracy',
    prerequisiteIds: ['ce-c-4-1'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Predict Q Before Every Rising Clock Edge',
      prompt:
        'Practice the rhythm of synchronous hardware: (1) Toggle **D** between edges, (2) click your **Predict Q** choice (`0` or `1`), and (3) click **Clock ↑ Edge**. Notice the timing log records every intermediate wiggle of `D` as ignored!',
      widget: { type: 'ce-memory-clock', mode: 'd-flipflop' },
      insightCallout:
        'Only the value of D at the exact instant of the rising edge ↑ matters — glitches earlier in the cycle are completely ignored!',
    },
    buildDiscover: {
      title: 'Test a Mid-Cycle Glitch',
      prompt:
        'Start with `Q = 0`. Flip `D` to `1`, then flip `D` back to `0` BEFORE clicking **Clock ↑ Edge**. Predict what `Q` will be when the edge hits, then check.',
      widget: { type: 'ce-memory-clock', mode: 'd-flipflop' },
      quizPrompt: 'Q starts at 0. Between edges, D rises to 1 and then falls back to 0 before Clock ↑ arrives. After Clock ↑, what is Q?',
      options: [
        {
          id: 'a',
          label: 'Q = 0 (only the value of D at the rising edge is sampled)',
          isCorrect: true,
          feedback: 'Spot on! That is why combinational adder glitches between clock edges never corrupt synchronous registers!',
        },
        {
          id: 'b',
          label: 'Q = 1 (because D was 1 earlier in the cycle)',
          isCorrect: false,
          feedback: 'An edge-triggered D flip-flop does NOT remember peaks between edges; it snapshots D strictly at the rising edge ↑.',
        },
        {
          id: 'c',
          label: 'Q becomes indeterminate',
          isCorrect: false,
          feedback: 'As long as D settles cleanly before the rising edge (setup time), Q latches 0 cleanly.',
        },
      ],
    },
    whyItWorks: {
      title: 'Two Back-to-Back Latches Create a Crisp Edge Camera',
      prompt:
        'Internally, a D flip-flop chains a "leader" latch (open when Clock=0) into a "follower" latch (open when Clock=1). That master-slave airlock ensures only one snapshot crosses per rising edge!',
      equation: 'Clock Period T = 1 / f   (e.g., 1 GHz ⇒ 1.0 ns per rising edge)',
      equationCaption: 'Every rising edge advances the entire processor by one synchronized beat.',
      workedExample: {
        title: 'Tracing 3 Clock Cycles',
        problem: 'Q starts at 0. At edge 1, D=1. Between edges 1 and 2, D toggles 0→1→0. At edge 2, D=0. What is Q after edge 1 and edge 2?',
        steps: [
          { expression: 'Edge 1 (D=1) → Q latches 1', explanation: 'First rising edge captures 1.' },
          { expression: 'Edge 2 (D=0) → Q latches 0', explanation: 'Mid-cycle toggles are ignored; Edge 2 captures 0.' },
        ],
        takeaway: 'Edge triggering turns messy continuous time into crisp, discrete steps — the foundation of digital state machines.',
      },
      professorBody:
        'Think of a D flip-flop as a camera shutter driven by the clock: combinational gates prepare the scene while the shutter is closed, and the rising edge snaps one sharp photo.',
    },
    yourTurn: {
      title: 'Why Not Leave the Shutter Open?',
      prompt: 'Imagine wiring an ALU’s output back to its own input through a transparent door that stayed open for the whole half-cycle instead of an edge-triggered flip-flop.',
      quizPrompt: 'What would go wrong when you tried to compute `R0 = R0 + 1` once per cycle?',
      options: [
        {
          id: 'a',
          label: 'The +1 result would rush back around the loop multiple times during one clock pulse, adding an unpredictable amount',
          isCorrect: true,
          feedback: 'Exact! Edge-triggered flip-flops break the loop cleanly so each clock pulse performs exactly ONE update.',
        },
        {
          id: 'b',
          label: 'R0 would never change at all',
          isCorrect: false,
          feedback: 'With the door held open, signals race around continuously instead of holding still.',
        },
        {
          id: 'c',
          label: 'R0 would always subtract 1 instead of adding',
          isCorrect: false,
          feedback: 'The adder still adds; the timing race causes uncontrolled repeated additions.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-4-3',
    unitId: 'ce-m4',
    courseCode: 'CE4.3',
    title: 'Registers and Load Enable Control',
    subtitle: 'Grouping flip-flops into multi-bit registers that only overwrite when commanded',
    centralQuestion: 'A single flip-flop holds 1 bit and overwrites on every clock tick — how does a CPU register store a 4-bit number and keep it untouched across idle cycles?',
    interactionSummary: 'Drive a 4-bit Register with Load Enable toggled between 1 (WRITE) and 0 (HOLD) across clock pulses',
    observableOutcome: 'Verify that Load=0 holds Stored Q3..Q0 unchanged even when Data-In changes and Clock pulses',
    prerequisiteIds: ['ce-c-4-2'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Write Once, Then Hold Across Clock Pulses',
      prompt:
        'Set **Data Bus In** to `1010` (`10`) with **Load Enable = 1 (WRITE)** and click **Pulse Clock ↑** to capture `1010`. Now click **Load Enable** to switch it to **0 (HOLD)**, change Data Bus In to `0011`, and pulse the clock again — watch `Stored Q3..Q0` protect `1010`!',
      widget: { type: 'ce-memory-clock', mode: 'register-4bit', initialBits: 10 },
      insightCallout:
        'A Register is just N parallel D flip-flops sharing a Clock wire plus a 2-to-1 MUX in front of each D pin controlled by Load Enable!',
    },
    buildDiscover: {
      title: 'How Load Enable Works Under the Hood',
      prompt:
        'Think back to Module 3’s 2-to-1 MUX! If `Load = 0`, the MUX feeds `Q` right back into `D`. If `Load = 1`, the MUX feeds `Data-In` into `D`. Test both settings on the bench.',
      widget: { type: 'ce-memory-clock', mode: 'register-4bit', initialBits: 12 },
      quizPrompt: 'When Load Enable = 0 and Clock ↑ fires, why does the register keep its old value cleanly?',
      options: [
        {
          id: 'a',
          label: 'The internal MUX feeds each flip-flop’s own Q output back to its D input, re-latching the same bits',
          isCorrect: true,
          feedback: 'Spot on! Feeding Q back to D via a MUX keeps the clock clean and glitch-free (no risky clock-wire gating needed).',
        },
        {
          id: 'b',
          label: 'The flip-flops disconnect from power until Load=1',
          isCorrect: false,
          feedback: 'Disconnecting power would erase the stored bits! They stay powered and simply re-capture Q.',
        },
        {
          id: 'c',
          label: 'The data bus automatically erases itself to match Q',
          isCorrect: false,
          feedback: 'Other devices can freely put new numbers on the shared data bus while this register ignores them.',
        },
      ],
    },
    whyItWorks: {
      title: 'Shared Buses + Individual Load Enables = Register Files',
      prompt:
        'Inside a CPU, `R0`, `R1`, `R2`, and `R3` all sit on the same ALU result bus. The Control Unit asserts `Load = 1` on **only the destination register** using a 2-to-4 Decoder from Module 3!',
      equation: 'D_i = MUX(Q_i, DataIn_i, LoadEnable)',
      equationCaption: 'Combining Module 3’s MUX with Module 4’s D flip-flop creates controllable storage.',
      workedExample: {
        title: 'Executing LOADI R2, 9',
        problem: 'If the shared bus carries 9 (1001) and R0..R3 all receive the same Clock ↑, how does only R2 change?',
        steps: [
          { expression: 'Decoder sets Load_R2 = 1; Load_R0 = Load_R1 = Load_R3 = 0', explanation: 'Only R2’s input MUXes listen to the data bus.' },
          { expression: 'Clock ↑ fires → R2 latches 9, while R0, R1, R3 keep their old values', explanation: 'Clean, collision-free register write.' },
        ],
        takeaway: 'Registers + MUXes + Decoders give the CPU fast scratchpad variables right next to the ALU.',
      },
      professorBody:
        'CPU registers are the fastest memory in the entire machine — accessible in a single clock cycle (< 1 nanosecond), unlike external RAM.',
    },
    yourTurn: {
      title: 'Predict a Register Sequence',
      prompt: 'A 4-bit register currently stores `0101` (`5`). You put `1111` (`15`) on Data-In, set `Load = 0`, and pulse Clock ↑ twice.',
      quizPrompt: 'What is stored in the register afterward?',
      options: [
        {
          id: 'a',
          label: '0101 (5) — unchanged because Load Enable stayed 0',
          isCorrect: true,
          feedback: 'Correct! Without Load=1, any number of clock pulses safely preserves the stored value.',
        },
        {
          id: 'b',
          label: '1111 (15)',
          isCorrect: false,
          feedback: '1111 is ignored while Load Enable is 0.',
        },
        {
          id: 'c',
          label: '0000 (0)',
          isCorrect: false,
          feedback: 'Load=0 holds the current value; it does not clear the register.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-4-4',
    unitId: 'ce-m4',
    courseCode: 'CE4.4',
    title: 'Binary Counters and Clock Rollover',
    subtitle: 'Wiring a register back through a +1 adder to count ticks and step through programs',
    centralQuestion: 'How does a circuit automatically advance 0, 1, 2, 3, ... on every clock beat without a human feeding new inputs?',
    interactionSummary: 'Clock a 4-bit synchronous counter from 13 through 15 and watch it roll over to 0000',
    observableOutcome: 'Explain how a Register + Incrementer builds both timers and a CPU’s Program Counter (PC)',
    prerequisiteIds: ['ce-c-3-5', 'ce-c-4-3'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Step Past 15 and Watch Rollover',
      prompt:
        'This **4-bit Synchronous Counter** starts at `13` (`1101`). Click **Pulse Clock ↑ (+1)** three times to watch `13 → 14 → 15 → 0`, and watch the **Rollovers** counter increment when all four bits flip from `1111` back to `0000`!',
      widget: { type: 'ce-memory-clock', mode: 'counter-rollover', bitWidth: 4, initialBits: 13 },
      insightCallout:
        'A counter is literally a Register whose Q output feeds into a (+1) adder and loops straight back into its own D input!',
    },
    buildDiscover: {
      title: 'Connect Counters to Timers and Program Counters',
      prompt:
        'Pulse the counter several more times and watch the rightmost bit (`Bit 0`) toggle on every single tick, while `Bit 1` toggles every 2 ticks, `Bit 2` every 4 ticks, and `Bit 3` every 8 ticks!',
      widget: { type: 'ce-memory-clock', mode: 'counter-rollover', bitWidth: 4, initialBits: 0 },
      quizPrompt: 'If a 4-bit counter receives a 16 Hz clock signal, how often does it complete one full rollover (0..15 → 0)?',
      options: [
        {
          id: 'a',
          label: 'Once per second (1 Hz — every 16 clock pulses)',
          isCorrect: true,
          feedback: 'Exact! Dividing a fast crystal clock down with binary counters is how every microcontroller creates a 1-second or 1-minute sampling timer!',
        },
        {
          id: 'b',
          label: '4 times per second (4 Hz)',
          isCorrect: false,
          feedback: 'A 4-bit counter has 2⁴ = 16 states (not 4), so it rolls over once every 16 ticks.',
        },
        {
          id: 'c',
          label: '16 times per second (16 Hz)',
          isCorrect: false,
          feedback: '16 Hz is the input clock rate; one full cycle across 16 states takes 16 ticks = 1 second.',
        },
      ],
    },
    whyItWorks: {
      title: 'Frequency Division and Sequential Addressing',
      prompt:
        'Counters solve two huge problems at once: (1) dividing a megahertz crystal down to human time intervals (like our Field Station’s 1-minute sampler), and (2) advancing a CPU’s **Program Counter (`PC`)** from instruction `0 → 1 → 2 → 3` automatically!',
      equation: 'Q_next = (Q + 1) mod 2^N',
      equationCaption: 'Add a Load MUX in front of D, and the counter can ALSO jump to any branch address!',
      workedExample: {
        title: 'From Counter to Program Counter (PC)',
        problem: 'What single extra part turns a plain counter into a CPU Program Counter that supports `if` and `while` jumps?',
        steps: [
          { expression: 'Normal step: MUX selects Q + 1', explanation: 'CPU advances to the next sequential instruction.' },
          { expression: 'Branch taken: MUX selects Target Address', explanation: 'PC jumps directly to the loop start or target label!' },
        ],
        takeaway: 'A Program Counter is just a binary counter with a jump-load input.',
      },
      professorBody:
        'Remember Model Lesson CE3.5: always pick enough counter bits (`2^N > max_count`) so your counter never rolls over prematurely!',
    },
    yourTurn: {
      title: 'Predict Counter State After 5 Pulses',
      prompt: 'A 4-bit counter starts at `13` (`1101`). You send **5** rising clock pulses.',
      quizPrompt: 'What value does the counter hold after 5 pulses?',
      options: [
        {
          id: 'a',
          label: '2 (0010) — (13 + 5) mod 16 = 2',
          isCorrect: true,
          feedback: 'Spot on! 13 → 14 → 15 → 0 → 1 → 2.',
        },
        {
          id: 'b',
          label: '18',
          isCorrect: false,
          feedback: '4 bits max out at 15 and roll over modulo 16!',
        },
        {
          id: 'c',
          label: '15 (clamped at max)',
          isCorrect: false,
          feedback: 'Standard binary counters wrap cleanly to 0 on overflow rather than clamping.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-4-5',
    unitId: 'ce-m4',
    courseCode: 'CE4.5',
    title: 'Memory Arrays and Addressed RAM',
    subtitle: 'Combining Decoders, Registers, and Write Enable into Random-Access Memory',
    centralQuestion: 'We have 4-bit registers — how do we organize 8, 1024, or billions of bytes so a CPU can read or write ANY slot by number?',
    interactionSummary: 'Select addresses 0..7 on an 8×8-bit SRAM, toggle Write Enable (WE), and pulse Clock ↑ to read and write bytes',
    observableOutcome: 'Store a byte at RAM[4] without disturbing any other slot, and verify WE=0 protects memory during reads',
    prerequisiteIds: ['ce-c-3-2', 'ce-c-4-3'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Write a Byte to Address 4, Then Protect It',
      prompt:
        'Click **ADDR [4] (`100`)**, drag **Data-In Byte** to **99**, ensure **Write Enable (WE) = 1 (WRITE)**, and click **Pulse Clock ↑**. Now toggle **WE** to **0 (READ ONLY)**, change Data-In to **0**, pulse Clock ↑ again, and confirm `RAM[4]` stays safely at `99`!',
      widget: { type: 'ce-memory-clock', mode: 'ram-8x8' },
      insightCallout:
        'RAM is "Random Access" because you can jump straight to ANY address (0..7) in one cycle — no rewinding like a cassette tape!',
    },
    buildDiscover: {
      title: 'Trace What Happens When WE = 0 vs. WE = 1',
      prompt:
        'Click between `ADDR [0]`, `ADDR [1]`, and `ADDR [2]` while `WE = 0 (READ ONLY)`. Notice **Selected RAM Output** updates immediately as you switch addresses, without overwriting any cell.',
      widget: { type: 'ce-memory-clock', mode: 'ram-8x8' },
      quizPrompt: 'Inside our 8×8-bit RAM, which two Module 3 & 4 components work together so only ONE selected slot writes when WE=1?',
      options: [
        {
          id: 'a',
          label: 'A 3-to-8 Address Decoder AND-ed with Write Enable drives the Load pin of only the addressed 8-bit register',
          isCorrect: true,
          feedback: 'Exact! Decoder output Y_k AND WE = 1 enables ONLY slot k. Every other slot sees Load = 0 and holds its byte untouched.',
        },
        {
          id: 'b',
          label: 'A binary counter scans all 8 slots one by one until it finds the address',
          isCorrect: false,
          feedback: 'Scanning sequentially would be O(N) slow! A decoder wakes up the exact target slot immediately in O(1) time.',
        },
        {
          id: 'c',
          label: 'All 8 slots write the same byte and delete it afterward',
          isCorrect: false,
          feedback: 'Only the single slot selected by the decoder receives a write enable pulse.',
        },
      ],
    },
    whyItWorks: {
      title: 'Address Bus + Data Bus + Control Bus',
      prompt:
        'Every RAM chip speaks the same three-bus language: (1) **Address Bus** (which slot?), (2) **Data Bus** (what byte?), and (3) **Write Enable (`WE`)** (reading or writing?).',
      equation: 'Total Bits = (2^AddressBits) × WordWidth',
      equationCaption: '3 address wires × 8-bit words = 8 × 8 = 64 bits (8 bytes) of RAM.',
      workedExample: {
        title: 'Sizing a Tiny Field Station Memory',
        problem: 'A logger stores 256 temperature readings of 1 byte (8 bits) each. How many address wires does its RAM need?',
        steps: [
          { expression: '2^A = 256  ⇒  A = 8 address wires', explanation: 'Addresses 0x00 through 0xFF.' },
          { expression: 'Total storage = 256 × 8 = 2,048 bits (256 bytes)', explanation: 'Compact, low-power embedded SRAM.' },
        ],
        takeaway: 'RAM is simply an indexed cabinet of registers selected by a decoder on writes and a multiplexer on reads.',
      },
      professorBody:
        'Notice how clean the Computer Science bridge is here: a Python array `ram[addr]` maps directly to putting `addr` on the RAM Address Bus!',
    },
    yourTurn: {
      title: 'Diagnose a Stuck Memory Write',
      prompt: 'You set `Address = 5`, put `Data-In = 77`, and pulse `Clock ↑`, yet `RAM[5]` stays `0`. You probe `Address = 101₂` (correct) and `Data-In = 77` (correct).',
      quizPrompt: 'Which control wire should you probe next?',
      options: [
        {
          id: 'a',
          label: 'Write Enable (WE) — if WE is stuck at 0, RAM stays in Read-Only mode and ignores writes',
          isCorrect: true,
          feedback: 'Textbook hardware debugging! Always check control enable pins (WE / Load) when data fails to latch.',
        },
        {
          id: 'b',
          label: 'The voltage of RAM[0]',
          isCorrect: false,
          feedback: 'RAM[0] is unrelated to writing Address 5.',
        },
        {
          id: 'c',
          label: 'Change Data-In from 77 to 78',
          isCorrect: false,
          feedback: 'If writes are disabled, changing the data byte still won’t latch anything.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-4-6',
    unitId: 'ce-m4',
    courseCode: 'CE4.6',
    title: 'Finite State Machines: Circuits That Follow a Recipe',
    subtitle: 'Combining registers and combinational logic to step through FETCH → DECODE → EXECUTE',
    centralQuestion: 'Now that we have memory and an ALU, how does hardware know WHICH step to do next — like a traffic light or CPU controller?',
    interactionSummary: 'Trace a repeating state sequence using clocked flip-flops and predict the next state from current state + inputs',
    observableOutcome: 'Explain the State Register + Next-State Logic loop that powers every digital controller',
    prerequisiteIds: ['ce-c-4-4', 'ce-c-4-5'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Watch a 3-State Machine Drive a Real CPU',
      prompt:
        'Look at the **FETCH / DECODE / EXECUTE** badges in the top-right corner of this CPU bench. Click **Next Micro-Step** three times and watch the controller cycle cleanly through those three states on every instruction!',
      widget: { type: 'ce-cpu-stepper', programId: 'single-add' },
      insightCallout:
        'A Finite State Machine (FSM) is just a tiny Register holding the current state number, wired to combinational logic that decides the next state!',
    },
    buildDiscover: {
      title: 'How Many Flip-Flops Does a 3-State Controller Need?',
      prompt:
        'Step through one complete instruction (`FETCH → DECODE → EXECUTE → FETCH`). Think: to store 3 distinct state codes (`00=FETCH`, `01=DECODE`, `10=EXECUTE`), how many flip-flops are inside the state register?',
      widget: { type: 'ce-cpu-stepper', programId: 'single-add' },
      quizPrompt: 'What is the minimum number of flip-flops needed to encode a 4-state Finite State Machine (e.g., FETCH, DECODE, EXECUTE, HALT)?',
      options: [
        {
          id: 'a',
          label: '2 flip-flops (2² = 4 binary state codes: 00, 01, 10, 11)',
          isCorrect: true,
          feedback: 'Exact! Just 2 flip-flops plus a handful of combinational gates can orchestrate an entire CPU cycle.',
        },
        {
          id: 'b',
          label: '1 flip-flop',
          isCorrect: false,
          feedback: '1 flip-flop can only represent 2 states (0 or 1), not 4.',
        },
        {
          id: 'c',
          label: '8 flip-flops',
          isCorrect: false,
          feedback: '8 flip-flops hold 256 states — far more than needed for 4 states.',
        },
      ],
    },
    whyItWorks: {
      title: 'State Register + Next-State Logic + Output Logic',
      prompt:
        'Every digital controller in the world — from a microwave timer to an elevator to a processor’s Control Unit — shares one universal blueprint: a **State Register** updated on `Clock ↑`, plus combinational gates computing **Next State** and **Control Signals**.',
      equation: 'NextState = f(CurrentState, Inputs)   |   Controls = g(CurrentState)',
      equationCaption: 'On each Clock ↑, CurrentState ← NextState.',
      workedExample: {
        title: 'Traffic Light FSM',
        problem: 'Map a 3-color traffic light (Green → Yellow → Red → Green) to an FSM.',
        steps: [
          { expression: 'State Register (2 bits): 00=Green, 01=Yellow, 10=Red', explanation: 'Holds which light is currently on.' },
          { expression: 'Next-State Logic: 00→01, 01→10, 10→00 on timer tick', explanation: 'Deterministic loop with zero software required.' },
        ],
        takeaway: 'An FSM turns static hardware blocks (ALU, registers, RAM) into an active, self-directing machine.',
      },
      professorBody:
        'In Module 5, this exact FSM becomes the CPU’s **Control Unit**, asserting Load Enables and MUX selectors in perfect rhythm!',
    },
    yourTurn: {
      title: 'Trace a State Transition',
      prompt: 'An FSM is in state `EXECUTE` and the current instruction in `IR` is `HALT`.',
      quizPrompt: 'What should the Next-State Logic transition to on the rising clock edge?',
      options: [
        {
          id: 'a',
          label: 'HALT state (stops advancing PC and freezes registers cleanly)',
          isCorrect: true,
          feedback: 'Correct! Inputs (like opcode == HALT) let an FSM branch out of its normal FETCH→DECODE→EXECUTE loop.',
        },
        {
          id: 'b',
          label: 'Keep looping forever through random RAM garbage',
          isCorrect: false,
          feedback: 'That is exactly why the HALT opcode exists — to give the FSM a clean terminal state.',
        },
        {
          id: 'c',
          label: 'Erase all registers to 0',
          isCorrect: false,
          feedback: 'Halting freezes registers so you can inspect the computed results (like R0 = 8)!',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-4-7',
    unitId: 'ce-m4',
    courseCode: 'CE4.7',
    title: 'Memory Hierarchy & Timing Setup (Registers vs. RAM)',
    subtitle: 'Why computers have tiny ultra-fast registers right next to bigger, slower RAM',
    centralQuestion: 'If registers and RAM are both built from transistors, why don’t we build 16 GB of CPU registers?',
    interactionSummary: 'Compare single-cycle register writes against addressed RAM reads/writes and inspect timing constraints',
    observableOutcome: 'Explain the speed-vs-capacity-vs-cost tradeoff between CPU registers, SRAM cache, and DRAM',
    prerequisiteIds: ['ce-c-4-6'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Compare Direct Register Access vs. Addressed RAM',
      prompt:
        'Inspect the 8×8 SRAM bench: notice every access requires sending an **Address** through a decoder, waiting for the bit-line to settle, and enabling **WE** on the clock. Multiply that overhead by billions of bytes and wire delay dominates!',
      widget: { type: 'ce-memory-clock', mode: 'ram-8x8' },
      insightCallout:
        'Physics forces a tradeoff: bigger memory arrays have longer wires and larger decoders, which physically makes them slower and hungrier for chip area.',
    },
    buildDiscover: {
      title: 'Check Setup Time and Hold Time',
      prompt:
        'Return mentally to our D Flip-Flop: `D` must settle **before** `Clock ↑` (**Setup Time**) and stay steady briefly **after** `Clock ↑` (**Hold Time**). If a huge RAM takes 50 ns to respond, a 3 GHz CPU cannot read it in one 0.33 ns tick!',
      widget: { type: 'ce-memory-clock', mode: 'd-flipflop' },
      quizPrompt: 'How do modern computer engineers get BOTH tiny-register speed AND gigabytes of capacity?',
      options: [
        {
          id: 'a',
          label: 'Build a Memory Hierarchy: tiny fast registers + SRAM caches close to the ALU, backed by huge slower DRAM and Flash',
          isCorrect: true,
          feedback: 'Spot on! Keeping frequently used values in registers/cache gives near-register speed with gigabyte capacity.',
        },
        {
          id: 'b',
          label: 'Make the clock run 1000× slower so the CPU always waits for the SSD',
          isCorrect: false,
          feedback: 'That would throw away 99.9% of the ALU’s speed!',
        },
        {
          id: 'c',
          label: 'Eliminate registers and connect the ALU straight to the SSD',
          isCorrect: false,
          feedback: 'An SSD is tens of thousands of times slower than CPU registers.',
        },
      ],
    },
    whyItWorks: {
      title: 'Locality Makes the Hierarchy Feel Fast AND Big',
      prompt:
        'Programs reuse the same handful of variables in tight loops (**temporal locality**) and scan adjacent array slots (**spatial locality**). Keeping hot data in registers/cache satisfies >95% of accesses at top speed.',
      equation: 'Registers (<1 ns)  <  L1/L2 Cache (1–5 ns)  <  DRAM (~60 ns)  <  SSD (~50,000 ns)',
      equationCaption: 'Each tier trades ~10× slower latency for ~100× larger capacity.',
      workedExample: {
        title: 'Why Load-Store CPUs Exist',
        problem: 'In our Module 5 CPU, why do instructions `LOADM` from RAM into `R0..R3`, compute in registers, and `STOREM` back?',
        steps: [
          { expression: 'Load once from RAM → R0, R1', explanation: 'Pay memory-bus cost once.' },
          { expression: 'Loop ADD/SUB inside fast registers R0..R3', explanation: 'Zero RAM traffic inside tight loops!' },
        ],
        takeaway: 'You now have EVERY hardware ingredient — gates, ALU, registers, counters, RAM, and an FSM controller — ready to assemble a full CPU in Module 5!',
      },
      professorBody:
        'In Module 6, we will see this exact memory-size constraint come alive on our 8-slot Field Station hardware!',
    },
    yourTurn: {
      title: 'Rank Storage From Fastest to Largest',
      prompt: 'A designer lists three memories inside a laptop: `CPU Registers`, `16 GB Main DRAM`, and `1 TB NVMe SSD`.',
      quizPrompt: 'Which order goes from FASTEST (smallest) to SLOWEST (largest)?',
      options: [
        {
          id: 'a',
          label: 'CPU Registers → 16 GB Main DRAM → 1 TB NVMe SSD',
          isCorrect: true,
          feedback: 'Correct! Speed drops and capacity rises by orders of magnitude at every tier.',
        },
        {
          id: 'b',
          label: '1 TB NVMe SSD → 16 GB Main DRAM → CPU Registers',
          isCorrect: false,
          feedback: 'That order is largest-to-smallest (slowest-to-fastest).',
        },
        {
          id: 'c',
          label: '16 GB Main DRAM → CPU Registers → 1 TB NVMe SSD',
          isCorrect: false,
          feedback: 'CPU registers sit directly beside the ALU and are ~100× faster than main DRAM.',
        },
      ],
    },
  }),
];
