import type { Lesson } from '../../types/curriculum';
import { buildCeCourseLesson } from './lessonFactory';

export const CE_MODULE_1_LESSONS: Lesson[] = [
  buildCeCourseLesson({
    id: 'ce-c-1-1',
    unitId: 'ce-m1',
    courseCode: 'CE1.1',
    title: 'Voltage, Current, and Closed Loops',
    subtitle: 'Why a wire needs both a voltage difference and a return path to do work',
    centralQuestion: 'What physically makes electric charge move through a circuit?',
    interactionSummary: 'Sweep supply voltage (0–12 V) on a closed bench loop and read live current in mA',
    observableOutcome: 'Predict the ammeter reading when supply voltage doubles at fixed resistance',
    prerequisiteIds: [],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Push Charge Around a Loop',
      prompt:
        'Start with supply voltage at **5.0 V** and resistance at **1000 Ω**. Slide voltage up to **10.0 V** and watch the ammeter (`mA`) and power meter (`mW`). What happens if you drop voltage to **0.0 V**?',
      widget: { type: 'ce-signal-bench', mode: 'ohms-meter', initialVoltage: 5, initialR1: 1000 },
      insightCallout:
        'Voltage is electrical pressure difference between two points; current is the rate of charge flowing through the closed loop.',
    },
    buildDiscover: {
      title: 'Predict Before You Slide',
      prompt:
        'Keep the resistor fixed at **1000 Ω** and set the supply to **5.0 V** (5.00 mA). Now predict what happens when you double the supply to **10.0 V**, then verify on the meter.',
      widget: { type: 'ce-signal-bench', mode: 'ohms-meter', initialVoltage: 5, initialR1: 1000 },
      quizPrompt: 'At fixed R = 1000 Ω, doubling supply voltage from 5 V to 10 V changes current to:',
      options: [
        {
          id: 'a',
          label: '10.00 mA (exactly double)',
          isCorrect: true,
          feedback: 'Correct! With resistance fixed, current scales directly with voltage: 10 V / 1000 Ω = 0.010 A = 10.00 mA.',
        },
        {
          id: 'b',
          label: '2.50 mA (half as much)',
          isCorrect: false,
          feedback: 'Halving happens when you double resistance, not voltage. Higher voltage pushes more current through the same resistor.',
        },
        {
          id: 'c',
          label: '5.00 mA (unchanged)',
          isCorrect: false,
          feedback: 'Check the live ammeter after sliding V to 10.0 V — current increases proportionally with voltage.',
        },
      ],
    },
    whyItWorks: {
      title: 'Voltage Is Push, Current Is Flow',
      prompt:
        'Every circuit inside a computer needs a high rail (like **5.0 V** or **3.3 V**) and a return reference called **Ground (0.0 V)**. Without a voltage difference across a closed loop, net current is zero.',
      equation: 'I = V / R',
      equationCaption: "Ohm's Law relates voltage (V), current (A), and resistance (Ω).",
      workedExample: {
        title: 'Converting Amps to Milliamps',
        problem: 'Find the current in a 5 V loop with a 500 Ω resistor.',
        steps: [
          { expression: 'I = 5 V / 500 Ω = 0.01 A', explanation: 'Divide voltage in volts by resistance in ohms.' },
          { expression: '0.01 A × 1000 = 10 mA', explanation: 'Small digital circuits typically run in milliamps (1/1000 A).' },
        ],
        takeaway: 'Keep units consistent: volts / ohms = amps; multiply by 1000 for milliamps.',
      },
      professorBody:
        'Ground (GND) is not a magic drain — it is simply the shared 0 V reference node that completes every loop back to the power supply.',
      engineeringNote: 'Never measure current without a series resistance — a 0 Ω short across 5 V draws destructive current.',
    },
    yourTurn: {
      title: 'Diagnose a Zero-Current Bench',
      prompt:
        'A circuit has a 5 V supply and a 1000 Ω resistor, yet the ammeter reads **0.00 mA** while the supply reads 5.0 V.',
      quizPrompt: 'Which physical fault best explains 0.00 mA with 5.0 V still present at the battery?',
      options: [
        {
          id: 'a',
          label: 'The loop is broken (open circuit) so charge has no return path to GND',
          isCorrect: true,
          feedback: 'Exact diagnosis! Voltage can exist across an open gap, but current requires a continuous closed loop.',
        },
        {
          id: 'b',
          label: 'The resistor value dropped to 100 Ω',
          isCorrect: false,
          feedback: 'A smaller resistor would increase current to 50 mA, not drop it to 0 mA.',
        },
        {
          id: 'c',
          label: 'The voltage was doubled to 10 V',
          isCorrect: false,
          feedback: 'Higher voltage increases current across a closed loop.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-1-2',
    unitId: 'ce-m1',
    courseCode: 'CE1.2',
    title: 'Resistance and Current Limiting',
    subtitle: 'Why a bare wire burns out components — and how resistors tame current',
    centralQuestion: 'How do we stop a 5 V power rail from destroying a delicate indicator or chip pin?',
    interactionSummary: 'Adjust resistance (100–2000 Ω) to bring an over-current circuit safely below 25 mA',
    observableOutcome: 'Calculate the minimum safe resistance to cap current at a target milliamp budget',
    prerequisiteIds: ['ce-c-1-1'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Tame an Over-Current Loop',
      prompt:
        'The bench starts at **5.0 V** and **150 Ω**, pushing **33.33 mA** — above a 25 mA LED limit! Slide **Resistance (R)** upward until the alert clears and current drops safely below **20 mA**.',
      widget: { type: 'ce-signal-bench', mode: 'ohms-meter', initialVoltage: 5, initialR1: 150 },
      insightCallout:
        'A bare power rail cannot limit its own current. Resistance is the throttle that protects every pin.',
    },
    buildDiscover: {
      title: 'Inverse Scaling Test',
      prompt:
        'Set **V = 6.0 V** and **R = 300 Ω** (20.00 mA). Now double resistance to **600 Ω** and watch both current and power.',
      widget: { type: 'ce-signal-bench', mode: 'ohms-meter', initialVoltage: 6, initialR1: 300 },
      quizPrompt: 'At constant V = 6.0 V, doubling R from 300 Ω to 600 Ω makes the current:',
      options: [
        {
          id: 'a',
          label: 'Drop by half, from 20.00 mA to 10.00 mA',
          isCorrect: true,
          feedback: 'Yes! Because I = V / R, doubling the denominator cuts current in half.',
        },
        {
          id: 'b',
          label: 'Double from 20.00 mA to 40.00 mA',
          isCorrect: false,
          feedback: 'Resistance opposes current flow; larger resistance always means smaller current for the same voltage.',
        },
        {
          id: 'c',
          label: 'Drop to 0 mA immediately',
          isCorrect: false,
          feedback: '600 Ω still allows 10 mA to flow; only an infinite resistance (open wire) stops current completely.',
        },
      ],
    },
    whyItWorks: {
      title: 'Limiting Current and Heat (Power)',
      prompt:
        'Resistance converts electrical push into gentle heat (`P = V × I`). Picking the right resistor keeps both current and heat within safe component ratings.',
      equation: 'R = V / I   and   P = V × I',
      equationCaption: 'Solve for resistance from a current budget, and check dissipated power in milliwatts.',
      workedExample: {
        title: 'Sizing a Protection Resistor',
        problem: 'You have a 5 V supply and want no more than 10 mA (0.010 A). What resistor do you need?',
        steps: [
          { expression: 'R = 5 V / 0.010 A = 500 Ω', explanation: 'Divide voltage by target current in amps.' },
          { expression: 'P = 5 V × 0.010 A = 50 mW', explanation: 'Well below a standard 250 mW (1/4 W) resistor rating.' },
        ],
        takeaway: 'If your calculated resistance is not a standard value, round UP to keep current safely below the limit.',
      },
      professorBody:
        'Every resistor trades electrical energy into thermal energy. Inside CPUs, billions of switching resistances add up to tens of watts, which is why processors need metal heatsinks.',
    },
    yourTurn: {
      title: 'Choose a Safe Pull-Up Resistor',
      prompt: 'A 5 V logic output must sink at most **5 mA (0.005 A)** when pulled to Ground.',
      quizPrompt: 'What is the smallest resistor that keeps current at or below 5 mA?',
      options: [
        {
          id: 'a',
          label: '1000 Ω (1 kΩ)',
          isCorrect: true,
          feedback: 'Spot on! 5 V / 1000 Ω = 0.005 A = 5 mA right on budget.',
        },
        {
          id: 'b',
          label: '250 Ω',
          isCorrect: false,
          feedback: 'At 250 Ω, current is 5 V / 250 Ω = 20 mA — four times over your 5 mA budget.',
        },
        {
          id: 'c',
          label: '100 Ω',
          isCorrect: false,
          feedback: '100 Ω lets 50 mA flow, ten times the safe limit.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-1-3',
    unitId: 'ce-m1',
    courseCode: 'CE1.3',
    title: 'Voltage Dividers and Turning Sensors Into Signals',
    subtitle: 'How two resistors in series produce any intermediate voltage we need',
    centralQuestion: 'A single resistor only limits current — how can a circuit create a changing voltage from a sensor?',
    interactionSummary: 'Move the bench probe across TP1/TP2/TP3 on a two-resistor divider while varying R2',
    observableOutcome: 'Predict Vout from R1 and R2 and verify that changing a sensor resistance shifts Vout',
    prerequisiteIds: ['ce-c-1-2'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Probe the Midpoint Between Two Resistors',
      prompt:
        'A single resistor connected between 5 V and GND always has 5 V on top and 0 V on bottom. Stack **two** resistors (`R1` and `R2`) and probe **TP2: Midpoint (Vout)**. Slide `R2` up and down to see Vout respond smoothly.',
      widget: { type: 'ce-signal-bench', mode: 'divider-sensor', initialVoltage: 5, initialR1: 1000, initialR2: 1000 },
      insightCallout:
        'A temperature thermistor or light sensor changes its resistance — placing it as R2 converts physical change into a voltage signal!',
    },
    buildDiscover: {
      title: 'Predict Equal vs. Unequal Resistors',
      prompt:
        'Set `R1 = 1000 Ω` and `R2 = 3000 Ω` with a **5.0 V** supply. Before sliding, predict what fraction of 5.0 V appears across `R2`, then verify at TP2.',
      widget: { type: 'ce-signal-bench', mode: 'divider-sensor', initialVoltage: 5, initialR1: 1000, initialR2: 1000 },
      quizPrompt: 'With Vdd = 5.0 V, R1 = 1000 Ω, and R2 = 3000 Ω, what does TP2 (Vout) read?',
      options: [
        {
          id: 'a',
          label: '3.75 V (three-quarters of 5 V)',
          isCorrect: true,
          feedback: 'Right! R2 holds 3000 / (1000 + 3000) = 3/4 of the total resistance, so it drops 3/4 of 5 V = 3.75 V.',
        },
        {
          id: 'b',
          label: '1.25 V (one-quarter of 5 V)',
          isCorrect: false,
          feedback: '1.25 V is dropped across the smaller top resistor R1; Vout measures the voltage across the bottom resistor R2.',
        },
        {
          id: 'c',
          label: '2.50 V (always half)',
          isCorrect: false,
          feedback: 'Vout is half only when R1 equals R2. When R2 is larger than R1, Vout rises above 2.5 V.',
        },
      ],
    },
    whyItWorks: {
      title: 'Same Current, Proportional Voltage Drops',
      prompt:
        'Because `R1` and `R2` are in series, the exact same current flows through both. Therefore, the bigger resistor claims a proportionally bigger share of the supply voltage.',
      equation: 'Vout = Vdd × R2 / (R1 + R2)',
      equationCaption: 'The voltage divider ratio depends only on the resistance ratio.',
      workedExample: {
        title: 'Reading a Warming Thermistor',
        problem: 'A 5 V divider has fixed R1 = 1000 Ω. When the sensor cools so R2 = 1000 Ω, what is Vout? If warming drops R2 to 400 Ω, does Vout rise or fall?',
        steps: [
          { expression: 'At R2 = 1000 Ω: Vout = 5 × 1000 / 2000 = 2.50 V', explanation: 'Equal resistors split 5 V evenly.' },
          { expression: 'At R2 = 400 Ω: Vout = 5 × 400 / 1400 = 1.43 V', explanation: 'Smaller bottom resistor drops less voltage, so Vout falls.' },
        ],
        takeaway: 'A voltage divider turns any changing resistance into a measurable voltage that an ADC can digitize.',
      },
      professorBody:
        'Later in our Capstone Field Station (CE6.7), a temperature sensor outputs an analog voltage that feeds directly into an Analog-to-Digital Converter (ADC).',
    },
    yourTurn: {
      title: 'Shift Vout Below 1.0 V',
      prompt: 'You have a 5 V supply with `R1 = 2000 Ω`. You want `Vout` to drop to **1.0 V**.',
      quizPrompt: 'What value of R2 gives Vout = 1.0 V (one-fifth of 5 V)?',
      options: [
        {
          id: 'a',
          label: '500 Ω',
          isCorrect: true,
          feedback: 'Exact! 500 / (2000 + 500) = 500 / 2500 = 1/5, and (1/5) × 5 V = 1.0 V.',
        },
        {
          id: 'b',
          label: '2000 Ω',
          isCorrect: false,
          feedback: '2000 Ω gives 2000 / 4000 = 1/2 -> 2.5 V.',
        },
        {
          id: 'c',
          label: '4000 Ω',
          isCorrect: false,
          feedback: 'Making R2 larger raises Vout (to 3.33 V) instead of lowering it.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-1-4',
    unitId: 'ce-m1',
    courseCode: 'CE1.4',
    title: 'Analog Signals vs. Digital Voltage Ranges',
    subtitle: 'Why real computers represent 0 and 1 as wide voltage bands instead of exact numbers',
    centralQuestion: 'If wires always pick up electrical noise, how can a computer never confuse a 0 with a 1?',
    interactionSummary: 'Inject +/-1.5 V electrical noise onto a 5 V logic wire and observe LOW, Forbidden, and HIGH bands',
    observableOutcome: 'Explain how noise margins protect digital bits and why voltages inside 0.8–2.4 V are invalid',
    prerequisiteIds: ['ce-c-1-3'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Attack a Logic Wire With Noise',
      prompt:
        'Start with a nominal **4.5 V** HIGH signal (`1`). Drag **Inject Electrical Noise** down to **−1.2 V** — notice the receiver STILL cleanly reads **HIGH (1)**! Now push the wire into the amber **0.8 V–2.4 V Forbidden Band** to see what breaks.',
      widget: { type: 'ce-signal-bench', mode: 'digital-threshold', initialVoltage: 4.5 },
      insightCallout:
        'An exact threshold (like "5.000 V = 1") would fail instantly from tiny wire noise. Wide voltage bands make digital computing reliable.',
    },
    buildDiscover: {
      title: 'Test the Noise Margin Limits',
      prompt:
        'Set **Nominal Wire Signal = 0.2 V** (a clean LOW `0`). Slowly add positive noise until the receiver enters the **FORBIDDEN** zone.',
      widget: { type: 'ce-signal-bench', mode: 'digital-threshold', initialVoltage: 0.2 },
      quizPrompt: 'On this 5 V logic standard (LOW ≤ 0.8 V, HIGH ≥ 2.4 V), how much positive noise can a 0.2 V LOW signal tolerate before leaving the valid LOW band?',
      options: [
        {
          id: 'a',
          label: 'Up to +0.6 V (reaching 0.8 V)',
          isCorrect: true,
          feedback: 'Correct! 0.8 V − 0.2 V = 0.6 V of noise margin. Above 0.8 V, the wire enters the indeterminate forbidden zone.',
        },
        {
          id: 'b',
          label: 'Up to +2.2 V (reaching 2.4 V)',
          isCorrect: false,
          feedback: 'Between 0.8 V and 2.4 V is NOT a valid LOW — it is the forbidden zone where hardware behavior is undefined.',
        },
        {
          id: 'c',
          label: '0.0 V — any noise immediately flips the bit',
          isCorrect: false,
          feedback: 'That is the exact problem digital voltage bands solve! Try adding +0.4 V noise on the bench — it stays cleanly LOW (0).',
        },
      ],
    },
    whyItWorks: {
      title: 'Why Digital Signals Survive Billions of Copies',
      prompt:
        'Analog signals accumulate distortion every time you copy or transmit them. Digital gates **regenerate** clean rails (`0.0 V` or `5.0 V`) at every stage as long as the input stays outside the forbidden band.',
      equation: 'LOW ≤ 0.8 V   |   0.8–2.4 V Forbidden   |   HIGH ≥ 2.4 V',
      equationCaption: 'Representative 5 V educational digital voltage thresholds.',
      workedExample: {
        title: 'Checking Signal Integrity',
        problem: 'A sender drives 4.2 V on a cable that picks up −1.1 V of motor interference. Does the receiver still read a valid 1?',
        steps: [
          { expression: '4.2 V − 1.1 V = 3.1 V at receiver pin', explanation: 'Subtract the worst-case voltage dip.' },
          { expression: '3.1 V ≥ 2.4 V -> valid HIGH (1)', explanation: 'Still 0.7 V above the HIGH floor, so the gate restores a clean 5 V output.' },
        ],
        takeaway: 'Digital abstraction works because hardware snaps noisy voltage ranges back to crisp 0 and 1 rails.',
      },
      professorBody:
        'Modern CPUs use smaller rails (around 0.8 V–1.2 V) to save power (`P ∝ V²`), which shrinks noise margins and demands meticulous circuit board design.',
    },
    yourTurn: {
      title: 'Spot the Invalid Signal',
      prompt: 'You probe four pins on a 5 V digital circuit: Pin A = `0.3 V`, Pin B = `1.6 V`, Pin C = `3.9 V`, Pin D = `4.8 V`.',
      quizPrompt: 'Which pin indicates a hardware fault (like two outputs fighting or a floating input)?',
      options: [
        {
          id: 'a',
          label: 'Pin B (1.6 V) — sitting inside the 0.8–2.4 V forbidden zone',
          isCorrect: true,
          feedback: 'Sharp eye! A steady 1.6 V pin on 5 V logic means something is wrong (often a floating wire or bus contention).',
        },
        {
          id: 'b',
          label: 'Pin C (3.9 V) — not all the way at 5.0 V',
          isCorrect: false,
          feedback: '3.9 V is well above the 2.4 V HIGH floor, so it is a completely valid logic 1.',
        },
        {
          id: 'c',
          label: 'Pin A (0.3 V) — not exactly 0.0 V',
          isCorrect: false,
          feedback: 'Real transistors rarely pull all the way to 0.00 V; 0.3 V is safely inside the ≤ 0.8 V LOW band.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-1-5',
    unitId: 'ce-m1',
    courseCode: 'CE1.5',
    title: 'The Transistor as an Electronically Controlled Switch',
    subtitle: 'Why a mechanical switch cannot run a computer — and how a MOSFET replaces your finger with voltage',
    centralQuestion: 'How can one voltage signal turn another electrical path ON or OFF with no moving parts?',
    interactionSummary: 'Drive a MOSFET Gate pin between 0 V and 5 V and probe Drain-to-Ground conduction',
    observableOutcome: 'Verify that Gate voltage ≥ 2.0 V closes the channel without any mechanical movement',
    prerequisiteIds: ['ce-c-1-4'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Switch a Circuit Using Only Voltage',
      prompt:
        'A human flipping a wall switch manages ~5 toggles per second; a CPU needs billions. Toggle **Gate A** between **0.0 V** and **5.0 V** on this NMOS transistor switch and watch **Path to GND** and **Output Vout** respond instantly.',
      widget: { type: 'ce-signal-bench', mode: 'mosfet-switch', switchTopology: 'single-nmos', initialGateV: 0 },
      insightCallout:
        'Because the output is ALSO a voltage (0.1 V or 5.0 V), one transistor can directly control the gate of the next transistor!',
    },
    buildDiscover: {
      title: 'Check What Happens When Gate Goes HIGH',
      prompt:
        'Click **5.0 V (HIGH)** on Gate A. Look closely at **Path to GND**, **Output Vout**, and **Pull-Up Current**.',
      widget: { type: 'ce-signal-bench', mode: 'mosfet-switch', switchTopology: 'single-nmos', initialGateV: 0 },
      quizPrompt: 'When Gate A rises to 5.0 V on an NMOS switch with a pull-up resistor, what happens to Vout?',
      options: [
        {
          id: 'a',
          label: 'The NMOS channel closes, pulling Vout down to ~0.1 V (logic 0)',
          isCorrect: true,
          feedback: 'Yes! Closing the bottom switch connects the output wire directly to Ground, dropping Vout to ~0.1 V.',
        },
        {
          id: 'b',
          label: 'Vout rises to 10.0 V',
          isCorrect: false,
          feedback: 'A transistor cannot create higher voltage than the 5 V supply rail; closing the path to GND pulls Vout LOW.',
        },
        {
          id: 'c',
          label: 'Nothing changes until you press a mechanical button',
          isCorrect: false,
          feedback: 'The electric field at the Gate opens or closes the silicon channel purely electronically.',
        },
      ],
    },
    whyItWorks: {
      title: 'Voltage Controls Conductivity',
      prompt:
        'An **NMOS MOSFET** has three terminals: **Gate** (control), **Drain** (top), and **Source** (connected to GND). Putting voltage above the threshold (`Vth ≈ 2 V`) on the Gate creates a conductive silicon channel from Drain to Source.',
      equation: 'Vgate ≥ Vth  ⇒  Switch CLOSED (Drain connected to GND)',
      equationCaption: 'No moving metal contacts — just an electric field switching silicon conductivity.',
      workedExample: {
        title: 'Why Computers Can Cascade Decisions',
        problem: 'Why is a voltage-controlled switch a bigger breakthrough than a hand-operated toggle switch?',
        steps: [
          { expression: 'Stage 1 Output (0 V or 5 V) → Stage 2 Gate', explanation: 'The output of one switch is the exact kind of signal that controls the next switch.' },
          { expression: 'Switching time ≈ picoseconds (10⁻¹² s)', explanation: 'No physical inertia means billions of decisions per second.' },
        ],
        takeaway: 'Every logic gate, register, and CPU core is built by wiring voltage-controlled transistor switches together.',
      },
      professorBody:
        'In real CMOS chips, engineers pair a top PMOS switch with a bottom NMOS switch instead of a pull-up resistor so almost zero current flows while holding a steady 0 or 1.',
    },
    yourTurn: {
      title: 'Predict Output When Gate Is LOW',
      prompt: 'Suppose Gate A drops to **0.0 V** on the pull-up NMOS circuit.',
      quizPrompt: 'What holds Vout at 5.0 V (logic 1) when the NMOS transistor is OPEN?',
      options: [
        {
          id: 'a',
          label: 'The pull-up resistor connected to the 5 V supply rail',
          isCorrect: true,
          feedback: 'Exactly! With the path to GND blocked, zero current flows through the pull-up resistor, so Vout sits cleanly at 5.0 V.',
        },
        {
          id: 'b',
          label: 'The Ground wire pushes 5 V upward',
          isCorrect: false,
          feedback: 'Ground is always 0 V; the top supply rail through the pull-up resistor provides the 5 V.',
        },
        {
          id: 'c',
          label: 'The transistor generates 5 V internally',
          isCorrect: false,
          feedback: 'Transistors only switch paths to the power supply rails — they never generate power.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-1-6',
    unitId: 'ce-m1',
    courseCode: 'CE1.6',
    title: 'Building a NOT Gate (Inverter) From One Transistor',
    subtitle: 'Your first logic gate: turning a physical switch into boolean negation',
    centralQuestion: 'How does one transistor plus a pull-up path physically compute NOT(A)?',
    interactionSummary: 'Test both input states (0 V and 5 V) on an NMOS inverter and record its voltage truth table',
    observableOutcome: 'Confirm that Input 0 -> Output 1 and Input 1 -> Output 0 from physical circuit paths',
    prerequisiteIds: ['ce-c-1-5'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Verify the Inverter Truth Table',
      prompt:
        'You just built an inverter without realizing it! Toggle **Gate A** between **0.0 V (Bit 0)** and **5.0 V (Bit 1)** and watch **Output Vout** always do the exact opposite.',
      widget: { type: 'ce-signal-bench', mode: 'mosfet-switch', switchTopology: 'inverter', initialGateV: 0 },
      insightCallout:
        'This is the exact bridge from physics (volts & transistors) to computer science (logical 0s and 1s).',
    },
    buildDiscover: {
      title: 'Chain Two Inverters Mentally',
      prompt:
        'Test `Gate A = 5.0 V` (output becomes `0`) and `Gate A = 0.0 V` (output becomes `1`). Now imagine wiring the output of Inverter 1 into the Gate of Inverter 2.',
      widget: { type: 'ce-signal-bench', mode: 'mosfet-switch', switchTopology: 'inverter', initialGateV: 5 },
      quizPrompt: 'If you send Input = 1 (5.0 V) through TWO inverters in a row, what is the final output?',
      options: [
        {
          id: 'a',
          label: '1 (5.0 V) — and with freshly restored noise margins!',
          isCorrect: true,
          feedback: 'Yes! NOT(NOT(1)) = 1. Two inverters in series form a digital buffer that cleans up a noisy signal!',
        },
        {
          id: 'b',
          label: '0 (0.1 V) — both inverters pull LOW',
          isCorrect: false,
          feedback: 'Inverter 1 outputs 0 V, which turns Inverter 2 OFF (open), so Inverter 2 outputs 5.0 V (logic 1).',
        },
        {
          id: 'c',
          label: '2.5 V — they cancel halfway',
          isCorrect: false,
          feedback: 'Each inverter snaps cleanly to a full rail (0.1 V or 5.0 V).',
        },
      ],
    },
    whyItWorks: {
      title: 'Physical Inversion Creates Logic',
      prompt:
        'Because an NMOS transistor connects the output to Ground when its Gate is HIGH, the simplest single-transistor logic circuit naturally **inverts** its input.',
      equation: 'Y = NOT(A)   (0 → 1,  1 → 0)',
      equationCaption: 'The NOT gate is the simplest logical operation in silicon.',
      workedExample: {
        title: 'From Volts to Bits',
        problem: 'Translate the two voltage measurements of our NMOS inverter into a logic truth table.',
        steps: [
          { expression: 'A = 0.0 V (0) → NMOS OPEN → Vout = 5.0 V (1)', explanation: 'Row 1: Input 0 produces Output 1.' },
          { expression: 'A = 5.0 V (1) → NMOS CLOSED → Vout = 0.1 V (0)', explanation: 'Row 2: Input 1 produces Output 0.' },
        ],
        takeaway: 'Logic gates are not abstract symbols — they are physical switching networks.',
      },
      professorBody:
        'Because inverting networks are the easiest to build physically with transistors, real chip designers rely heavily on inverting gates like NAND and NOR.',
    },
    yourTurn: {
      title: 'Why Use a Double Inverter (Buffer)?',
      prompt: 'A signal travels across a long circuit board wire and degrades from 5.0 V down to 3.0 V.',
      quizPrompt: 'What happens if you pass that noisy 3.0 V signal through two inverters in series?',
      options: [
        {
          id: 'a',
          label: 'It comes out as a crisp ~5.0 V logic 1 (regenerated!)',
          isCorrect: true,
          feedback: 'Exactly! Stage 1 sees 3.0 V as HIGH and outputs 0.1 V; Stage 2 sees 0.1 V as LOW and outputs a fresh 5.0 V.',
        },
        {
          id: 'b',
          label: 'It comes out even weaker at 1.5 V',
          isCorrect: false,
          feedback: 'Each inverter draws fresh power from the 5 V supply rail rather than passing the weak input directly.',
        },
        {
          id: 'c',
          label: 'It flips permanently to 0',
          isCorrect: false,
          feedback: 'Two inversions cancel out: NOT(NOT(1)) = 1.',
        },
      ],
    },
  }),

  buildCeCourseLesson({
    id: 'ce-c-1-7',
    unitId: 'ce-m1',
    courseCode: 'CE1.7',
    title: 'Series & Parallel Transistors: NAND and NOR in Silicon',
    subtitle: 'Combining two switches to make a circuit that requires BOTH or EITHER input',
    centralQuestion: 'A single inverter only looks at one input — how do two transistors combine two signals into one decision?',
    interactionSummary: 'Test all 4 input pairs (00, 01, 10, 11) on two series NMOS switches to verify a physical NAND gate',
    observableOutcome: 'Explain why series pull-down transistors implement NAND and parallel pull-down transistors implement NOR',
    prerequisiteIds: ['ce-c-1-6'],
    difficulty: 'Foundational',
    tryFirst: {
      title: 'Two Switches in Series (NAND)',
      prompt:
        'An inverter cannot check whether TWO conditions are true at once. Here, two NMOS switches are wired **in series** between `Vout` and `GND`. Test all four combinations of **Gate A** and **Gate B** and see the ONLY case where `Vout` drops to `0`.',
      widget: { type: 'ce-signal-bench', mode: 'mosfet-switch', switchTopology: 'nand-series', initialGateV: 0 },
      insightCallout:
        'Series switches need BOTH gates HIGH to pull Vout to Ground — so Vout is 0 ONLY when A=1 AND B=1. That is a NAND gate!',
    },
    buildDiscover: {
      title: 'Now Compare Parallel Switches (NOR)',
      prompt:
        'This bench wires the two NMOS switches **in parallel** side by side. Try `A=5 V, B=0 V` and `A=0 V, B=5 V`, then `A=0 V, B=0 V`.',
      widget: { type: 'ce-signal-bench', mode: 'mosfet-switch', switchTopology: 'nor-parallel', initialGateV: 0 },
      quizPrompt: 'With two NMOS transistors wired in PARALLEL to Ground, when is Output Vout equal to HIGH (1)?',
      options: [
        {
          id: 'a',
          label: 'Only when BOTH Gate A = 0 V AND Gate B = 0 V (NOR gate)',
          isCorrect: true,
          feedback: 'Spot on! If EITHER switch closes, Vout drains to GND (0). Only when both are open does Vout stay HIGH (1) — a NOR gate.',
        },
        {
          id: 'b',
          label: 'Whenever either Gate A or Gate B is 5 V',
          isCorrect: false,
          feedback: 'Closing either parallel switch opens a drain path to Ground, pulling Vout LOW (0).',
        },
        {
          id: 'c',
          label: 'Only when both gates are 5 V',
          isCorrect: false,
          feedback: 'With both gates at 5 V, both parallel paths drain Vout straight to GND (0).',
        },
      ],
    },
    whyItWorks: {
      title: 'Geometry Becomes Boolean Logic',
      prompt:
        'Just two physical wiring patterns — **series** (must pass through A AND B) and **parallel** (can pass through A OR B) — unlock every logic gate in digital engineering.',
      equation: 'Series pull-down = NAND(A, B)   |   Parallel pull-down = NOR(A, B)',
      equationCaption: 'Wiring transistors in series or parallel directly implements multi-input logic.',
      workedExample: {
        title: 'Building an AND Gate From Transistors',
        problem: 'How do chip designers build a non-inverting AND gate?',
        steps: [
          { expression: 'Stage 1: Two series NMOS switches → NAND(A, B)', explanation: 'Outputs 0 only when A=1 and B=1.' },
          { expression: 'Stage 2: Add one Inverter → NOT(NAND(A, B)) = AND(A, B)', explanation: 'Outputs 1 only when A=1 and B=1.' },
        ],
        takeaway: 'Every complex chip — from a calculator to a GPU — is built by scaling up series and parallel transistor switches.',
      },
      professorBody:
        'In Module 2, we climb one abstraction level up: instead of tracing individual voltages every time, we work directly with bits, binary numbers, and logic gates.',
    },
    yourTurn: {
      title: 'Troubleshoot a Series NAND Gate',
      prompt: 'You build a 2-input series NMOS NAND gate. You set `Gate A = 5 V` and `Gate B = 0 V`, and probe `Vout`.',
      quizPrompt: 'What should your voltmeter read at Vout, and why?',
      options: [
        {
          id: 'a',
          label: '5.0 V (logic 1), because Switch B is open and breaks the series path to GND',
          isCorrect: true,
          feedback: 'Correct! In series, one open switch blocks the entire path to Ground, so the pull-up holds Vout at 5.0 V.',
        },
        {
          id: 'b',
          label: '0.1 V (logic 0), because Switch A is closed',
          isCorrect: false,
          feedback: 'Switch A alone cannot reach Ground when Switch B in series below it is open.',
        },
        {
          id: 'c',
          label: '2.5 V, because half the switches are closed',
          isCorrect: false,
          feedback: 'An open switch has effectively infinite resistance, so zero current flows and Vout stays at the full 5.0 V rail.',
        },
      ],
    },
  }),
];
