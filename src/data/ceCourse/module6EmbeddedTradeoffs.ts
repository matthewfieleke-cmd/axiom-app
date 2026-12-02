import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_6_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-c-6-1',
    unitId: 'ce-m6',
    courseCode: 'CE6.1',
    title: 'Digitizing the Analog World: Sensors and the 8-Bit ADC',
    subtitle: 'Quantizing continuous sensor voltages into 256 discrete binary steps',
    centralQuestion: 'Temperature changes smoothly, but CPUs only store bits — how does an Analog-to-Digital Converter (ADC) bridge the gap?',
    interactionSummary: 'Scrub the Field Station minute timeline and compare TP1 Sensor Voltage (V) against TP2 8-bit ADC binary code',
    observableOutcome: 'Compute the 8-bit ADC step resolution across a 0–50°C (0–5 V) temperature range',
    prerequisiteIds: ['ce-c-1-3', 'ce-c-5-7'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Compare Analog Volts to 8-Bit Binary Codes',
      prompt:
        'Scrub **Probe Signal at Minute t** across `t = 0..15` (and click **Inject 36°C Spike**). Watch **TP1 · Sensor** (`0.1 V / °C`) turn into an 8-bit binary pattern at **TP2 · 8-Bit ADC** (`00000000` to `11111111`, codes `0..255`).',
      widget: { type: 'ce-field-station-hw', initialTab: 'assemble-trace', initialThresholdC: 28, memorySlots: 8 },
      insightCallout:
        'An 8-bit ADC slices 0.0–5.0 V into 256 discrete levels (~0.02 V or ~0.2°C per step), trading tiny quantization rounding for noise-proof digital storage!',
    },
    buildDiscover: {
      title: 'Calculate Resolution for 8-Bit vs. 4-Bit ADCs',
      prompt:
        'At `t = 6 min` (`34°C` → `3.40 V`), check **TP2 · 8-Bit ADC**: `code 173` (`10101101₂`), representing `33.9°C` — within `0.1°C` of truth! What if we cheaped out and used a 4-bit ADC (only 16 steps across 50°C)?',
      widget: { type: 'ce-field-station-hw', initialTab: 'assemble-trace', initialThresholdC: 28, memorySlots: 8 },
      quizPrompt: 'Across a 0–50°C range, approximately how wide is ONE step of a 4-bit ADC (16 levels) compared to an 8-bit ADC (256 levels)?',
      options: [
        {
          id: 'a',
          label: '4-bit has ~3.3°C coarse steps vs. 8-bit’s ~0.2°C fine steps (16× finer resolution!)',
          isCorrect: true,
          feedback: 'Exact! 50 / 15 ≈ 3.3°C per step for 4-bit vs. 50 / 255 ≈ 0.20°C per step for 8-bit.',
        },
        {
          id: 'b',
          label: '4-bit is twice as accurate as 8-bit',
          isCorrect: false,
          feedback: 'More bits = more discrete buckets = smaller rounding (quantization) error.',
        },
        {
          id: 'c',
          label: 'Both have zero rounding error',
          isCorrect: false,
          feedback: 'Every ADC rounds a continuous analog voltage to its nearest discrete binary code — called quantization error.',
        },
      ],
    },
    whyItWorks: {
      title: 'Quantization Precision Scales as 2^N',
      prompt:
        'An `N`-bit ADC maps an input voltage `[0, Vref]` to an integer code `0 .. (2^N − 1)`. Every added bit doubles the number of levels and halves the worst-case rounding error.',
      equation: 'ADC Code = round((V_in / V_ref) × (2^N − 1))',
      equationCaption: 'For 8 bits over 50°C: 1 LSB ≈ 50°C / 255 ≈ 0.196°C.',
      workedExample: {
        title: 'Digitizing 25.0°C (2.50 V)',
        problem: 'Find the 8-bit ADC code for 2.50 V on a 0–5.0 V reference.',
        steps: [
          { expression: 'Code = round((2.50 / 5.00) × 255) = round(127.5) = 128', explanation: 'Halfway up the 0..255 scale.' },
          { expression: '128₁₀ = 10000000₂ (0x80)', explanation: 'Clean single MSB HIGH!' },
        ],
        takeaway: 'Choose ADC bit width to match your sensor’s real accuracy — paying for 24 bits on a ±1°C sensor wastes power and memory.',
      },
      professorBody:
        'The same quantization principle powers digital audio: CDs use 16-bit ADCs (65,536 levels per sample) so human ears cannot hear quantization stair-steps.',
    },
    yourTurn: {
      title: 'Diagnose a Stuck-Zero ADC Reading',
      prompt: 'Your thermometer reads `22°C`, yet `TP2 (ADC)` outputs `00000000` (`0.0°C`). You probe `TP1 (Sensor)` and see `0.00 V`.',
      quizPrompt: 'Where is the fault located?',
      options: [
        {
          id: 'a',
          label: 'Upstream at the Sensor or its power/wiring (TP1 is already 0.00 V before reaching the ADC)',
          isCorrect: true,
          feedback: 'Smart probe-based troubleshooting! Splitting the pipeline at TP1 proved the ADC is faithfully digitizing 0.00 V.',
        },
        {
          id: 'b',
          label: 'Inside the Alert LED',
          isCorrect: false,
          feedback: 'The LED is downstream at TP4 and cannot zero out TP1.',
        },
        {
          id: 'c',
          label: 'The 8-bit ADC needs 16 bits',
          isCorrect: false,
          feedback: 'Even a 16-bit ADC converts 0.00 V into 0!',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-6-2',
    unitId: 'ce-m6',
    courseCode: 'CE6.2',
    title: 'Hardware Timers & Periodic Sampling',
    subtitle: 'Using counters to take clean, evenly spaced measurements without burning CPU cycles',
    centralQuestion: 'Why use a dedicated hardware timer to trigger samples every 1 minute instead of spinning the CPU in an empty loop?',
    interactionSummary: 'Experiment with sampling intervals (1, 2, 4, 8 min) on the Field Station bench and watch RAM slots fill',
    observableOutcome: 'Explain how a timer counter paces periodic sampling and calculates total logged duration (`slots × interval`)',
    prerequisiteIds: ['ce-c-4-4', 'ce-c-6-1'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Switch Sampling Intervals on an 8-Slot Logger',
      prompt:
        'Open **Tab 2: 8-Slot Memory Tradeoff** below. Click **Every 1m**, **Every 2m**, **Every 4m**, and **Every 8m** and watch **History Window** stretch from `8 min` all the way to `64 min` — while watching what happens to **Logged in RAM?**!',
      widget: { type: 'ce-field-station-hw', initialTab: 'memory-tradeoff', initialThresholdC: 28, memorySlots: 8 },
      insightCallout:
        'A hardware timer counter ticks quietly on microwatts of power while the CPU sleeps, waking it only when a new sample is due!',
    },
    buildDiscover: {
      title: 'When a Brief Spike Slips Between Samples',
      prompt:
        'Select **Every 4m** (`32 min` history) with **Interrupt Latch OFF**. Notice samples happen at `0m, 4m, 8m, 12m, ...` — the 2-minute spike at **`6–7 min`** falls right into the gap between `4m` and `8m`!',
      widget: { type: 'ce-field-station-hw', initialTab: 'memory-tradeoff', initialThresholdC: 28, memorySlots: 8 },
      quizPrompt: 'With sampling every 4 minutes (at t = 0, 4, 8, 12, ...), why did RAM miss the 34°C heat spike during minutes 6 and 7?',
      options: [
        {
          id: 'a',
          label: 'The spike started and ended completely between the t=4 min and t=8 min timer ticks',
          isCorrect: true,
          feedback: 'Exact! Slowing the sampling clock stretches your memory window, but creates blind intervals between samples (undersampling).',
        },
        {
          id: 'b',
          label: 'The temperature sensor stopped working at minute 6',
          isCorrect: false,
          feedback: 'The analog sensor saw 34°C live at minute 6 — the timer simply wasn’t looking at that moment!',
        },
        {
          id: 'c',
          label: '8 RAM slots cannot hold numbers above 30',
          isCorrect: false,
          feedback: 'Each slot stores an 8-bit ADC reading up to 50°C.',
        },
      ],
    },
    whyItWorks: {
      title: 'Sampling Rate vs. Event Duration',
      prompt:
        'To guarantee periodic sampling catches every pulse of duration `D`, your sampling interval `Δt` must be **strictly shorter than `D`** (and for reconstructing waves, Nyquist requires sampling more than twice per cycle).',
      equation: 'History Capacity = MemorySlots × SamplingInterval',
      equationCaption: 'Fixed memory forces a direct tradeoff between time resolution and total logged duration.',
      workedExample: {
        title: 'Computing Field Station Coverage',
        problem: 'With 8 RAM slots, compare 1-minute sampling vs. 4-minute sampling.',
        steps: [
          { expression: 'Every 1 min: 8 × 1 = 8 min history (catches 2-min spike!)', explanation: 'High time resolution, short rolling buffer.' },
          { expression: 'Every 4 min: 8 × 4 = 32 min history (misses 2-min spike at t=6..7!)', explanation: '4× longer history, but blind to brief events.' },
        ],
        takeaway: 'Every real engineering design balances finite hardware budgets — next, see how ring buffers and hardware interrupts change the game!',
      },
      professorBody:
        'On battery-powered weather stations in Antarctica or on Mars rovers, waking the CPU only on timer ticks stretches battery life from hours to years.',
    },
    yourTurn: {
      title: 'Guarantee Capturing a 3-Minute Event',
      prompt: 'A periodic logger (with NO interrupt latch) must never miss any heat spike lasting **3 minutes**.',
      quizPrompt: 'Which sampling interval guarantees at least one sample lands inside every 3-minute spike?',
      options: [
        {
          id: 'a',
          label: 'Every 2 minutes (or faster, e.g., every 1 minute)',
          isCorrect: true,
          feedback: 'Correct! With Δt ≤ 2 min, no 3-minute window can ever slip between two ticks.',
        },
        {
          id: 'b',
          label: 'Every 4 minutes',
          isCorrect: false,
          feedback: 'A 3-minute spike at t=4.5..7.5 slips cleanly between ticks at t=4 and t=8!',
        },
        {
          id: 'c',
          label: 'Every 8 minutes',
          isCorrect: false,
          feedback: 'Even wider blind gaps — 8-minute intervals miss most 3-minute spikes.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-6-3',
    unitId: 'ce-m6',
    courseCode: 'CE6.3',
    title: 'Ring Buffers: Storing Endless History in Fixed RAM',
    subtitle: 'Using modulo counter wrap-around deliberately so a logger never crashes when full',
    centralQuestion: 'Our field station runs for days, but RAM only has 8 slots — what happens when the 9th sample arrives?',
    interactionSummary: 'Inspect the 8 RAM slots in Tab 2 after 32 minutes of 1-minute sampling and observe circular overwrite',
    observableOutcome: 'Calculate which slot index `(writeCount mod 8)` holds sample #10 and explain why ring buffers beat halting',
    prerequisiteIds: ['ce-c-4-5', 'ce-c-6-2'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Inspect 32 Minutes Packed Into 8 Slots',
      prompt:
        'Click **Every 1m** on **Tab 2** below and look closely at the 8 RAM slot timestamps at the bottom: `(24m, ...)`, `(25m, ...)`, ..., `(31m, ...)`! Samples `0..23` were cleanly overwritten by the newest 8 minutes — a **circular ring buffer**.',
      widget: { type: 'ce-field-station-hw', initialTab: 'memory-tradeoff', initialThresholdC: 28, memorySlots: 8 },
      insightCallout:
        'Because `8 = 2³`, a 3-bit write-pointer counter wraps `7 → 0` automatically in hardware with zero extra comparison logic!',
    },
    buildDiscover: {
      title: 'Compare `Every 1m` vs. `Every 4m` Slot Timestamps',
      prompt:
        'Toggle between **Every 1m** (slots hold minutes `24..31`) and **Every 4m** (slots hold minutes `0, 4, 8, 12, 16, 20, 24, 28`). Notice how at `Every 1m`, minute 6 WAS captured when it happened, then overwritten 8 minutes later!',
      widget: { type: 'ce-field-station-hw', initialTab: 'memory-tradeoff', initialThresholdC: 28, memorySlots: 8 },
      quizPrompt: 'On an 8-slot circular ring buffer (slots 0..7), which physical slot receives sample #11 (0-indexed)?',
      options: [
        {
          id: 'a',
          label: 'Slot 3  (11 mod 8 = 3, simply the lowest 3 bits of 11 = 1011₂ → 011₂)',
          isCorrect: true,
          feedback: 'Exact! Power-of-two buffer sizes make modulo wrap-around completely free in binary hardware!',
        },
        {
          id: 'b',
          label: 'Slot 7 (stays stuck at the last slot forever)',
          isCorrect: false,
          feedback: 'A ring buffer wraps back to Slot 0 after Slot 7 so it always keeps the freshest 8 readings.',
        },
        {
          id: 'c',
          label: 'Slot 11 (hardware creates 4 new slots automatically)',
          isCorrect: false,
          feedback: 'Physical RAM chips have a fixed number of slots — you cannot conjure extra silicon at runtime.',
        },
      ],
    },
    whyItWorks: {
      title: 'Power-of-Two Wrap-Around Turns Overflow Into a Feature',
      prompt:
        'Remember how rollover caused trouble in Model Lesson CE3.5? Here, engineers harness that exact 3-bit rollover (`111 + 1 → 000`) to build a zero-overhead circular log buffer!',
      equation: 'SlotIndex = WritePointer mod 2^K  =  lowest K bits of WritePointer',
      equationCaption: 'Always retains the most recent 2^K samples without ever running out of RAM.',
      workedExample: {
        title: 'Why Audio and Flight Recorders Use Ring Buffers',
        problem: 'An aircraft cockpit voice recorder has fixed flash memory and must fly for 14 hours.',
        steps: [
          { expression: 'Write new audio sequentially, wrapping back to start when full', explanation: 'Never stops recording mid-flight.' },
          { expression: 'Always holds the latest 2 hours of data cleanly', explanation: 'Guaranteed bounded memory with zero dynamic allocation.' },
        ],
        takeaway: 'Hardware engineers turn fixed bit-width rollover from a bug into an elegant data structure.',
      },
      professorBody:
        'This connects directly to Odyssey’s Computer Science **Queue** lesson — a circular ring buffer is the fastest, lowest-memory queue implementation in systems engineering.',
    },
    yourTurn: {
      title: 'Why Choose 8, 16, or 64 Slots Instead of 10?',
      prompt: 'An embedded engineer is sizing a tiny ring buffer in SRAM.',
      quizPrompt: 'Why do hardware designers strongly prefer 8 or 16 slots over 10 slots?',
      options: [
        {
          id: 'a',
          label: 'A 3-bit or 4-bit counter wraps modulo 8 or 16 automatically with zero extra comparator or reset gates',
          isCorrect: true,
          feedback: 'Spot on! Modulo 10 requires extra comparison logic to reset `1010 → 0000`, whereas modulo 8 happens naturally on 3 wires.',
        },
        {
          id: 'b',
          label: 'RAM cannot store 10 bytes',
          isCorrect: false,
          feedback: 'You can use 10 slots of a 16-byte RAM, you just need extra wrap-check logic.',
        },
        {
          id: 'c',
          label: '10 is not a valid binary number',
          isCorrect: false,
          feedback: '10 is 1010₂ — it just isn’t a power of two.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-6-4',
    unitId: 'ce-m6',
    courseCode: 'CE6.4',
    title: 'Hardware Comparators & Threshold Interrupt Latches',
    subtitle: 'Catching a brief temperature spike even while sampling slowly to save memory',
    centralQuestion: 'Can our field station BOTH keep 32 minutes of history (`Every 4m`) AND never miss a 2-minute heat spike?',
    interactionSummary: 'Set sampling to Every 4m (spike missed), then enable the Hardware Threshold Interrupt Latch to catch it instantly',
    observableOutcome: 'Demonstrate why asynchronous hardware interrupts solve the polling-vs-memory tradeoff',
    prerequisiteIds: ['ce-c-6-3'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Break the Tradeoff With a Hardware Interrupt',
      prompt:
        'Click **Every 4m** below (`32 min` history). Notice **Logged in RAM? = MISSED** and **Alert LED Fired? = NO (SILENT)** because the spike at `t=6..7` slipped between samples. Now toggle **Hardware Threshold Interrupt Latch → ENABLED** and watch **Alert LED Fired?** jump straight to **YES (ON)**!',
      widget: { type: 'ce-field-station-hw', initialTab: 'memory-tradeoff', initialThresholdC: 28, memorySlots: 8 },
      insightCallout:
        'Instead of polling frantically every second, a tiny comparator watches the sensor voltage continuously and sets a flip-flop latch the millisecond a threshold is crossed!',
    },
    buildDiscover: {
      title: 'Polling vs. Interrupts',
      prompt:
        'Toggle the **Interrupt Latch** OFF and ON while staying at **Every 4m** and read the bottom diagnostic bar. Periodic sampling still logs a clean 32-minute history, while the comparator latch guards against sudden emergencies!',
      widget: { type: 'ce-field-station-hw', initialTab: 'memory-tradeoff', initialThresholdC: 28, memorySlots: 8 },
      quizPrompt: 'How does adding a Hardware Threshold Interrupt Latch improve the 4-minute sampling field station?',
      options: [
        {
          id: 'a',
          label: 'It preserves the 32-minute history budget while still catching and latching brief spikes that occur between periodic samples',
          isCorrect: true,
          feedback: 'Exact! Combining slow periodic logging with fast hardware threshold interrupts is a classic real-world embedded architecture.',
        },
        {
          id: 'b',
          label: 'It magically doubles the number of physical RAM slots from 8 to 16',
          isCorrect: false,
          feedback: 'RAM still has 8 slots; the interrupt uses a single 1-bit flip-flop latch to capture the alert event.',
        },
        {
          id: 'c',
          label: 'It cools down the environment below 28°C',
          isCorrect: false,
          feedback: 'The comparator detects and latches the alert — it doesn’t control the weather!',
        },
      ],
    },
    whyItWorks: {
      title: 'Asynchronous Alert Detection Meets Synchronous Logging',
      prompt:
        'Polling checks a sensor on a fixed schedule (`if timer_tick: read()`). An **interrupt** lets hardware tap the CPU on the shoulder the exact instant an urgent condition happens (`V_sensor ≥ V_threshold`).',
      equation: 'InterruptLatched = (V_sensor ≥ V_threshold)  →  sets 1-bit Alert Flip-Flop & wakes CPU',
      equationCaption: 'Keyboards, mice, network packets, and overheat alarms all use hardware interrupts.',
      workedExample: {
        title: 'Why Your Keyboard Never Drops a Keypress',
        problem: 'If your CPU only checked the keyboard every 500 ms, fast typing would vanish. How does hardware fix it?',
        steps: [
          { expression: 'Keypress triggers a hardware interrupt pin', explanation: 'CPU pauses current work briefly to save the keycode.' },
          { expression: 'CPU returns to sleeping or running apps with zero wasted polling', explanation: 'Instant response + low power.' },
        ],
        takeaway: 'Hardware interrupts bridge slow periodic schedules and unpredictable real-world events.',
      },
      professorBody:
        'When an interrupt fires on a real CPU, the hardware automatically saves the current `PC`, jumps to an Interrupt Service Routine (ISR), and resumes right where it left off.',
    },
    yourTurn: {
      title: 'Why Must the Interrupt Output Be LATCHED?',
      prompt: 'Suppose a heat spike lasts 30 seconds and then fades back to 19°C before anyone walks by the field station.',
      quizPrompt: 'Why wire the comparator output into a 1-bit flip-flop latch instead of directly to the LED?',
      options: [
        {
          id: 'a',
          label: 'A latch keeps the Alert LED ON (remembering the spike occurred) even after the brief spike ends',
          isCorrect: true,
          feedback: 'Spot on! Without a latch, the LED would turn back off as soon as the spike faded, hiding the incident.',
        },
        {
          id: 'b',
          label: 'An LED cannot turn on without a flip-flop',
          isCorrect: false,
          feedback: 'An LED lights from any voltage, but it forgets the event the moment voltage drops again.',
        },
        {
          id: 'c',
          label: 'A latch lowers the threshold temperature by half',
          isCorrect: false,
          feedback: 'The comparator sets the threshold; the latch purely remembers that the threshold was crossed.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-6-5',
    unitId: 'ce-m6',
    courseCode: 'CE6.5',
    title: 'Fault Isolation & Signal Probing Across a Pipeline',
    subtitle: 'Using test points TP1–TP4 to pinpoint a broken hardware block in seconds',
    centralQuestion: 'Your finished circuit’s Alert LED won’t turn on — how do you prove WHICH of the 4 blocks failed without rebuilding everything?',
    interactionSummary: 'Disconnect individual blocks on the Field Station bench and inspect TP1, TP2, TP3, and TP4 to localize each fault',
    observableOutcome: 'Identify the exact failed stage from four test-point readings using binary-search signal tracing',
    prerequisiteIds: ['ce-c-6-4'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Sabotage One Block and Trace the Broken Signal',
      prompt:
        'Click **3. RAM Logger** to disconnect it (`OPEN`) while keeping `t = 6 min`. Look at the 4 test points: `TP1 = 3.40 V` (good!), `TP2 = 10101101` (good!), **`TP3 = Idle`** (broken!), while `TP4` still reads the ADC! Now try disconnecting **1. Temp Sensor** or **2. Sampler** and read the diagnostic probe.',
      widget: { type: 'ce-field-station-hw', initialTab: 'assemble-trace', initialThresholdC: 28, memorySlots: 8 },
      insightCallout:
        'Signal tracing is binary search on physical wires: probe the middle of the pipeline — if it’s good, the fault is downstream; if it’s dead, the fault is upstream!',
    },
    buildDiscover: {
      title: 'Diagnose a Mystery Hardware Failure',
      prompt:
        'Disconnect **2. 1-Min Timer & Sampler** (`OPEN`) and set `t = 6 min`. Notice `TP1 = 3.40 V` and `TP2 = 10101101` are BOTH healthy, yet `TP3 = Idle` and `TP4 = OFF`!',
      widget: { type: 'ce-field-station-hw', initialTab: 'assemble-trace', initialThresholdC: 28, memorySlots: 8 },
      quizPrompt: 'On a 4-stage pipeline, you measure TP1 = 3.40 V (valid), TP2 = 10101101 (valid), TP3 = Idle (no writes), TP4 = OFF. Which block is disconnected or dead?',
      options: [
        {
          id: 'a',
          label: 'Block 2 (Timer & Sampler) — valid sensor/ADC data never receives a clock trigger to latch into RAM or comparator',
          isCorrect: true,
          feedback: 'Exact! Because BOTH TP3 and TP4 stopped updating while TP1 & TP2 stayed live, the fault sits right at the Sampler Clock!',
        },
        {
          id: 'b',
          label: 'Block 1 (Temp Sensor + ADC)',
          isCorrect: false,
          feedback: 'TP1 = 3.40 V and TP2 = 10101101 prove Block 1 is working perfectly!',
        },
        {
          id: 'c',
          label: 'Only Block 4 (Alert LED)',
          isCorrect: false,
          feedback: 'If only Block 4 were broken, TP3 would still be writing samples into RAM slots.',
        },
      ],
    },
    whyItWorks: {
      title: 'Half-Splitting Beats Guesswork Every Time',
      prompt:
        'Professional hardware engineers place labeled **Test Points (`TP1, TP2, ...`)** between every major subsystem on a circuit board so a voltmeter or logic probe can split the pipeline in half and isolate any bug in `log₂(N)` measurements.',
      equation: 'Good Input + Bad Output at Stage k  ⇒  Fault is inside Stage k',
      equationCaption: 'Verify inputs before blaming a chip.',
      workedExample: {
        title: 'Isolating a Silent Alert LED',
        problem: 'LED stays OFF during a 36°C spike. Step through half-split probing.',
        steps: [
          { expression: 'Probe midpoint TP2 (ADC): reads 10111000 (36.1°C) → Stage 1 OK!', explanation: 'Rules out sensor & ADC in 1 measurement.' },
          { expression: 'Probe TP3 (RAM): shows Slot[6] written → Stage 2 & 3 OK → Fault is Stage 4 (Comparator/LED)!', explanation: 'Isolated in just 2 probes.' },
        ],
        takeaway: 'Never replace parts randomly — probe boundary test points until you bracket the exact failing block.',
      },
      professorBody:
        'Look closely at any real motherboard or Raspberry Pi: those tiny gold circles labeled `TP1`, `TP2`, `TP3` are literally the physical version of the probes you just used!',
    },
    yourTurn: {
      title: 'Pick the Best First Probe',
      prompt: 'An 8-stage signal pipeline has a healthy input at Stage 0 and a dead output at Stage 8.',
      quizPrompt: 'Which test point should you probe FIRST to eliminate half the circuit immediately?',
      options: [
        {
          id: 'a',
          label: 'Test Point 4 (the midpoint between Stage 4 and Stage 5)',
          isCorrect: true,
          feedback: 'Spot on! Just like binary search in Computer Science, probing the midpoint cuts the faulty region in half every step.',
        },
        {
          id: 'b',
          label: 'Test Point 0 (the input you already know is healthy)',
          isCorrect: false,
          feedback: 'You already verified Stage 0 is healthy.',
        },
        {
          id: 'c',
          label: 'Replace all 8 chips without probing',
          isCorrect: false,
          feedback: 'Shotgun replacement wastes parts and never teaches you the root cause.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-6-6',
    unitId: 'ce-m6',
    courseCode: 'CE6.6',
    title: 'Engineering Tradeoffs: Power, Memory, Speed & Cost',
    subtitle: 'Why there is no "one best chip" — only designs matched to physical constraints',
    centralQuestion: 'Why does a field-station microcontroller run at 16 MHz on a coin battery while a laptop CPU runs at 4 GHz with a cooling fan?',
    interactionSummary: 'Compare sampling speed, memory duration, bit width, and power budgets on real embedded hardware constraints',
    observableOutcome: 'Justify hardware specs (bit width, sampling rate, interrupt latch, power rail) for a real-world engineering brief',
    prerequisiteIds: ['ce-c-6-5'],
    difficulty: 'Intermediate',
    tryFirst: {
      title: 'Test Four Design Points on One Budget',
      prompt:
        'Switch across **Every 1m / 2m / 4m / 8m** and **Interrupt Latch OFF / ON** on the 8-slot hardware bench. Notice how **no single fixed-polling rate** maximizes BOTH 32-minute history AND 1-minute spike capture — until you spend 1 extra flip-flop on the interrupt latch!',
      widget: { type: 'ce-field-station-hw', initialTab: 'memory-tradeoff', initialThresholdC: 28, memorySlots: 8 },
      insightCallout:
        'Great hardware engineering isn’t throwing maximum specs at everything — it is finding clever architectures that hit the target within strict power, area, and memory budgets.',
    },
    buildDiscover: {
      title: 'How Clock Speed and Voltage Affect Heat',
      prompt:
        'Every time a CMOS transistor switches `0 ↔ 1`, it charges and discharges tiny wire capacitance, burning dynamic power proportional to **`f × V²`** (clock frequency times voltage squared)!',
      widget: { type: 'ce-signal-bench', mode: 'ohms-meter', initialVoltage: 5, initialR1: 500 },
      quizPrompt: 'A field station runs on a tiny solar battery. If you lower its clock speed from 16 MHz to 4 MHz (4× slower) and keep voltage the same, what happens to dynamic switching power?',
      options: [
        {
          id: 'a',
          label: 'Dynamic switching power drops by 4×, stretching battery life dramatically',
          isCorrect: true,
          feedback: 'Exact! Because P_dynamic ∝ C × V² × f, running only as fast as the physical sensors require saves massive energy.',
        },
        {
          id: 'b',
          label: 'Power rises by 4×',
          isCorrect: false,
          feedback: 'Fewer transistor transitions per second always burns LESS dynamic energy.',
        },
        {
          id: 'c',
          label: 'Power is completely unaffected by clock frequency',
          isCorrect: false,
          feedback: 'Dynamic power scales linearly with switching frequency f (and with the SQUARE of supply voltage V!).',
        },
      ],
    },
    whyItWorks: {
      title: 'The Four Axes of Computer Engineering',
      prompt:
        'Every real chip — from a $0.50 thermostat controller to a $10,000 AI accelerator — balances four coupled constraints: **Performance (Speed)**, **Power / Heat**, **Memory / Area**, and **Accuracy (Bit Width / Sampling Rate)**.',
      equation: 'P_dynamic  ∝  C · V² · f',
      equationCaption: 'Cutting supply voltage V in half reduces dynamic power by 4×!',
      workedExample: {
        title: 'Why Chips Stopped Scaling Above ~5 GHz',
        problem: 'In the 1990s, CPU clocks jumped from 66 MHz to 3 GHz. Why did single-core clocks plateau around 4–5 GHz?',
        steps: [
          { expression: 'Pushing f higher required higher V to beat critical-path delay', explanation: 'Higher V² × f caused runaway heat density.' },
          { expression: 'Engineers pivoted to multi-core + specialized accelerators', explanation: 'More work per watt instead of cranking one clock higher!' },
        ],
        takeaway: 'Every architectural choice you have learned now comes together in our final Capstone: building the Odyssey Field Station hardware!',
      },
      professorBody:
        'Notice how your Capstone (CE6.7) pairs directly with Odyssey’s Computer Science Field Station Capstone (`cs-c-5-8`) — the CS software literally reads the `(minute, temperature_c)` records your CE hardware logs!',
    },
    yourTurn: {
      title: 'Pick the Right Architecture for a Remote Glacier Sensor',
      prompt: 'A weather sensor sits on an arctic glacier for 1 year on a single lithium battery, logging air temperature every 10 minutes and flashing a beacon if ice melts above `0°C`.',
      quizPrompt: 'Which hardware design best fits the constraint?',
      options: [
        {
          id: 'a',
          label: 'Low-voltage sleep-mode microcontroller + 10-min hardware timer + 0°C threshold interrupt latch',
          isCorrect: true,
          feedback: 'Textbook embedded design! Micro-watt sleeping meets the 1-year battery budget, and the interrupt latch catches brief thaw spikes.',
        },
        {
          id: 'b',
          label: '4 GHz desktop gaming CPU polling the sensor 1,000,000 times per second',
          isCorrect: false,
          feedback: 'A 100 W gaming CPU would drain a field battery in minutes!',
        },
        {
          id: 'c',
          label: 'A 2-bit ADC with no memory slots',
          isCorrect: false,
          feedback: '2 bits only give 4 coarse temperature buckets and zero logged history.',
        },
      ],
    },
  }),

  // =========================================================================
  // CAPSTONE CE6.7: "Build the Hardware for an Odyssey Field Station"
  // =========================================================================
  {
    id: 'ce-c-6-7',
    subjectId: 'ce',
    unitId: 'ce-m6',
    track: 'course',
    badgeLabel: 'Capstone · CE6.7',
    courseCode: 'CE6.7',
    centralQuestion: 'How do sensors, an ADC, timers, RAM, and a comparator work together to build a complete Odyssey Field Station?',
    interactionSummary: 'Assemble 4 hardware blocks, inject a temperature spike, trace TP1→TP4 into RAM & LED, then solve the 8-slot sampling tradeoff',
    observableOutcome: 'Verify an end-to-end hardware pipeline from analog voltage to `(minute, temperature_c)` RAM records and alert LED, and justify a fixed-memory design',
    prerequisiteIds: ['ce-c-3-5', 'ce-c-5-7', 'ce-c-6-6'],
    title: 'Capstone: Build the Hardware for an Odyssey Field Station',
    subtitle: 'End-to-end embedded hardware lab connecting physics, bits, memory, and Odyssey’s CS Field Station software',
    durationMinutes: 12,
    difficulty: 'Honors',
    learningObjectives: [
      'Assemble and verify all four hardware stages: Temp Sensor + 8-bit ADC, 1-Min Timer/Sampler, RAM Logger, and Threshold Comparator + Alert LED',
      'Inject a brief temperature spike and trace its live transformation across TP1 (Volts), TP2 (8-bit binary), TP3 (RAM slot), and TP4 (Alert LED)',
      'Evaluate the fixed 8-slot memory tradeoff between history duration and spike capture, and deploy a hardware threshold interrupt latch',
    ],
    prerequisites: ['ce-c-3-5', 'ce-c-5-7', 'ce-c-6-6'],
    standardsTag: 'CE-Capstone',
    steps: [
      {
        id: 'ce-c-6-7-assemble',
        phase: 'Try First',
        title: 'Assemble & Probe the 4-Stage Hardware Pipeline',
        prompt:
          'Verify all 4 hardware blocks are **WIRED**, set your alert threshold to **28°C**, and click **Inject 36°C Spike (Min 6)**. Scrub `t = 5 → 6 → 7 → 8 min` and trace the exact signal path: **TP1 (`3.60 V`) → TP2 (`10111000`, code `184`) → TP3 (`Slot[6] (6m, 36.1°C)`) → TP4 (`LED ON!`)**.',
        widget: {
          type: 'ce-field-station-hw',
          initialTab: 'assemble-trace',
          initialThresholdC: 28,
          memorySlots: 8,
        },
        insightCallout:
          'Notice the exact data format saved at TP3: `(minute, temperature_c)` — the identical record structure consumed by Odyssey’s Computer Science Field Station Capstone!',
      },
      {
        id: 'ce-c-6-7-diagnose',
        phase: 'Build & Discover',
        title: 'Verify Fault Diagnostics Across Test Points',
        prompt:
          'Test your troubleshooting instincts: try clicking **3. RAM Logger** to open (`OPEN`) its bus while at `t = 6 min`, read the diagnostic bar, and then re-wire it. Next test raising the **Alert Threshold** above `36°C` (`40°C`) to verify why the LED turns OFF.',
        widget: {
          type: 'ce-field-station-hw',
          initialTab: 'assemble-trace',
          initialThresholdC: 28,
          memorySlots: 8,
        },
        quiz: {
          prompt: 'During a 36°C spike with threshold = 28°C, you trace TP1 = 3.60 V, TP2 = 10111000 (36.1°C), TP3 = Slot[6] written, and TP4 = OFF. What is the single most likely hardware fault?',
          allowRetry: true,
          options: [
            {
              id: 'a',
              label: 'Stage 4 (Threshold Comparator / Alert LED) is disconnected or mis-set above 36°C',
              isCorrect: true,
              feedback: 'Exact! TP1, TP2, and TP3 all show valid spike signals, proving the fault is isolated inside Stage 4.',
            },
            {
              id: 'b',
              label: 'Stage 1 (Temperature Sensor + ADC) failed',
              isCorrect: false,
              feedback: 'TP1 = 3.60 V and TP2 = 10111000 prove Stage 1 digitized the 36°C spike accurately!',
            },
            {
              id: 'c',
              label: 'Stage 2 (1-Min Timer) stopped ticking',
              isCorrect: false,
              feedback: 'TP3 confirmed Slot[6] was written on the minute-6 tick, so the timer is healthy.',
            },
          ],
        },
      },
      {
        id: 'ce-c-6-7-tradeoff',
        phase: 'Build & Discover',
        title: 'Solve the Fixed 8-Slot Memory Tradeoff',
        prompt:
          'Switch to **Tab 2: 8-Slot Memory Tradeoff**. With only **8 RAM slots** fixed in silicon, compare **Every 1m** (`8 min` history, captures the minute 6–7 spike) against **Every 4m** (`32 min` history, misses the spike). Then enable **Hardware Threshold Interrupt Latch** at **Every 4m** to see how hardware solves both goals at once!',
        widget: {
          type: 'ce-field-station-hw',
          initialTab: 'memory-tradeoff',
          initialThresholdC: 28,
          memorySlots: 8,
        },
        quiz: {
          prompt: 'With 8 fixed RAM slots and a brief 2-minute heat spike at minute 6–7, which statement accurately describes the engineering tradeoff?',
          allowRetry: true,
          options: [
            {
              id: 'a',
              label: '4-min sampling gives 32 min of history but misses the 2-min spike in RAM; adding a Hardware Interrupt Latch catches the spike and lights the Alert LED without sacrificing the 32-min log!',
              isCorrect: true,
              feedback: 'Master-level hardware engineering! You combined a long low-power periodic log with an instantaneous hardware threshold interrupt.',
            },
            {
              id: 'b',
              label: '8-min sampling gives both the longest history (64 min) and captures every 2-min spike in RAM',
              isCorrect: false,
              feedback: 'Test Every 8m on Tab 2: it logs 64 min of history, but completely misses the minute 6–7 spike in RAM!',
            },
            {
              id: 'c',
              label: '1-min sampling stores 64 minutes inside 8 RAM slots',
              isCorrect: false,
              feedback: '8 slots × 1 min/slot = 8 minutes of history before circular overwrite begins.',
            },
          ],
        },
      },
      {
        id: 'ce-c-6-7-synthesis',
        phase: 'Why It Works',
        title: 'From Changing a Voltage to Running a Complete System',
        prompt:
          'Step back and trace the entire 44-lesson arc inside this single field station: **Ohm’s Law & dividers** read the sensor → **MOSFET switches & gates** build the **ADC, comparator, and ALU** → **Flip-flops, counters, and RAM** pace sampling and log `(minute, temperature_c)` → **CPU & interrupts** turn physical events into reliable alerts and data.',
        formulaReveal: {
          equation: 'Physics (V)  →  ADC (8-bit)  →  Timer + Ring RAM (8 slots)  →  Comparator / CPU Alert',
          caption: 'Every computer is a layered bridge between physical electricity and logical information.',
        },
        workedExample: {
          title: 'Tracing One Real Field Event End-to-End',
          problem: 'Follow a 36.0°C heat spike at t = 6 min through every layer of the course.',
          steps: [
            { expression: 'Module 1 (Signals): Sensor outputs 3.60 V analog voltage', explanation: 'Continuous electrical signal.' },
            { expression: 'Module 2–3 (Bits & Compute): ADC digitizes to 10111000₂ (184); Comparator checks 36.1 ≥ 28 → 1', explanation: 'Clean digital bits & logic.' },
            { expression: 'Module 4–6 (Memory, CPU & I/O): Timer latches (6m, 36.1°C) into RAM[6] and lights Alert LED', explanation: 'Ready for software analysis in Odyssey CS!' },
          ],
          takeaway: 'You can now look at ANY computing device — phone, rover, microcontroller, or server — and trace how voltages become working instructions.',
        },
        professorNote: {
          title: 'Course Completion Milestone',
          body: 'You have completed Odyssey’s entire 44-lesson Computer Engineering virtual workbench — from Ohm’s Law and MOSFET switches through binary overflow, edge-triggered memory, a micro-stepped 8-bit CPU, and an embedded field station!',
          dimensionalOrEngineeringNote: 'Next step: jump over to Computer Science Capstone CS5.9 to write the Python software that analyzes the exact `(minute, temperature_c)` stream your hardware just logged!',
        },
      },
    ],
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Field Station Data Pipeline (CS5.9)',
        bridgeTitle: 'Hardware Logs What Software Analyzes',
        explanation:
          'Your CE6.7 hardware pipeline produces `(minute, temperature_c)` readings that feed directly into Odyssey’s CS5.9 Field Station Python analyzer!',
        targetLessonId: 'cs-c-5-9',
      },
      {
        targetSubjectId: 'ee',
        targetConcept: 'Sensors & Signal Conditioning',
        bridgeTitle: 'Analog Front-End Meets Digital Silicon',
        explanation:
          'Voltage dividers, RC filtering, and ADC reference rails form the bridge between Electrical Engineering and Computer Engineering.',
      },
    ],
  },
];
