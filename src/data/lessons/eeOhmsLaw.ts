import type { Lesson } from '../../types/curriculum';

export const eeOhmsLawLesson: Lesson = {
  id: 'ee-ohms-law',
  subjectId: 'ee',
  unitId: 'ee-u1',
  title: 'Voltage, Current, and Resistance: The Water-Pipe Myth vs. Reality',
  subtitle: 'If electrons crawl through a copper wire slower than a garden snail, why does a lamp switch on instantaneously?',
  durationMinutes: 8,
  difficulty: 'Foundational',
  standardsTag: 'AP Physics 2 & Intro EE · DC Circuits & Fields',
  prerequisites: ['Proportional ratios', 'Basic atomic structure'],
  learningObjectives: [
    'Quantify current and power using Ohm’s Law (I = V / R) and P = V · I.',
    'Contrast electromagnetic signal propagation (~0.7c) with electron drift velocity (~0.1 mm/s).',
    'Design a resistive voltage divider to step down supply voltage reliably.',
  ],
  steps: [
    {
      id: 'ee-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: The Bicycle Chain Inside Every Wire',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'When you push a bicycle pedal, the back wheel spins immediately—even though each individual metal chain link is moving slowly around the loop.',
        basicPrinciple:
          'Copper wires are already packed full of mobile electrons from end to end. A battery supplies {{term:voltage|voltage}} (the push), which sends an electric {{term:current|current}} flowing around the entire loop at once while {{term:resistance|resistance}} acts like a gentle brake that limits the flow.',
        diagramId: 'ee',
        diagramCaption:
          'A battery pushes the entire loop of electrons simultaneously, so energy arrives at the lamp almost instantly.',
      },
    },
    {
      id: 'ee-s1',
      phase: 'Curiosity Hook',
      title: 'Faster Than Light, or Slower Than a Snail?',
      prompt:
        'Textbooks often compare electricity to water rushing through an empty garden hose. When you flip a light switch on the wall, the bulb lights up in a fraction of a nanosecond. How fast is the actual {{term:drift-velocity|drift velocity}} of electrons moving from the switch to the lamp?',
      insightCallout:
        'Surprise: a wire is already packed wall-to-wall with free electrons—like a completely full pipe of marbles. The electromagnetic push travels near light speed even while each electron’s {{term:drift-velocity|drift velocity}} barely creeps.',
      widget: {
        type: 'circuit-sandbox',
        mode: 'ohms-law',
        initialVoltage: 12,
        initialR1: 100,
        showDriftComparison: true,
        promptHint: 'Adjust Voltage and Resistance to compare current (mA) against physical electron drift speed (mm/s).',
      },
      professorNote: {
        title: "Professor's Note: The Poynting Vector & Energy Flow",
        formula: 'v_d = I / (n · q · A) ≈ 0.009 mm/s at 120 mA (18 AWG Cu)',
        body: 'In a typical copper wire carrying 120 mA, individual electrons drift at less than 0.01 mm/s—taking hours to cross a single room! Electrical energy actually travels at ~60–75% the speed of light in the electromagnetic field (Poynting vector S = E × H) surrounding the wire, guided by surface charges.',
      },
    },
    {
      id: 'ee-s2',
      phase: 'Predict First',
      title: 'Predict the Circuit’s Response',
      prompt:
        'You have a 12 V battery connected to a 100 Ω resistor. Without changing the battery, you swap in a 200 Ω resistor (doubling the resistance). What happens to the current I and the electrical power P dissipated as heat?',
      quiz: {
        prompt: 'If Voltage stays at 12 V and Resistance doubles from 100 Ω to 200 Ω:',
        allowRetry: true,
        options: [
          {
            id: 'both-double',
            label: 'Current halves, but power doubles because more resistance creates more friction.',
            isCorrect: false,
            feedback:
              'A very common trap! P = I²R has R in the numerator, so it looks like bigger R makes more heat—but I gets cut in HALF, and (½)² = ¼, so overall power drops by half (P = V²/R)!',
          },
          {
            id: 'both-halve',
            label: 'Both current and dissipated power drop to half their original values.',
            isCorrect: true,
            feedback:
              'Spot on! Current drops from 120 mA to 60 mA (I = V/R), and since P = V·I with fixed V, power also halves from 1.44 W to 0.72 W.',
          },
          {
            id: 'current-same',
            label: 'Current stays the same because the 12 V battery always pushes a fixed current.',
            isCorrect: false,
            feedback:
              'An ideal battery holds VOLTAGE (energy per coulomb) constant, not current. The circuit’s total resistance decides how much current the battery supplies.',
          },
          {
            id: 'quarter',
            label: 'Current drops to a quarter and power stays constant.',
            isCorrect: false,
            feedback:
              'Ohm’s Law is linear (I = V/R), not inverse-square. Doubling R halves I.',
          },
        ],
      },
    },
    {
      id: 'ee-s3',
      phase: 'Interactive Exploration',
      title: 'Build a Voltage Divider',
      prompt:
        'Real microcontrollers often run at 3.3 V or 5 V, while sensors or batteries supply 12 V. Put two resistors R₁ and R₂ in series below to share the voltage drop. Experiment until you step a 12 V supply down to exactly 4.0 V at Vout.',
      widget: {
        type: 'circuit-sandbox',
        mode: 'voltage-divider',
        initialVoltage: 12,
        initialR1: 200,
        initialR2: 100,
        showDriftComparison: false,
        promptHint: 'Adjust Supply Voltage, R₁, and R₂. Notice how Vout depends only on the RATIO R₂ / (R₁ + R₂)!',
      },
      professorNote: {
        title: 'Kirchhoff’s Voltage Law & Loading Effects',
        formula: 'V_out = V_in · [ R₂ / (R₁ + R₂) ]',
        body: 'Because R₁ and R₂ are in series, the exact same current I = V_in / (R₁ + R₂) flows through both. Multiplying I by R₂ gives the voltage across R₂. In practical engineering, connecting a low-resistance load in parallel with R₂ drags V_out down—which is why dividers feed high-impedance inputs or op-amp buffers, not motors.',
        dimensionalOrEngineeringNote:
          'Units check: Volt = Joule/Coulomb (J/C); Ampere = Coulomb/second (C/s); therefore P = V·I = (J/C)·(C/s) = J/s = Watts.',
      },
    },
    {
      id: 'ee-s4',
      phase: 'Formalize & Connect',
      title: 'Potential Difference Drives Current',
      prompt:
        '{{term:voltage|Voltage}} is not a "force"—it is electric potential energy per unit charge (Joules per Coulomb). {{term:resistance|Resistance}} measures how strongly a material scatters drifting charge carriers into lattice heat:',
      formulaReveal: {
        equation: 'I = V / R     |     P = V · I = V² / R',
        caption: '{{term:ohms-law|Ohm’s Law}} links {{term:voltage|voltage}} (V), {{term:current|current}} (A), and {{term:resistance|resistance}} (Ω).',
      },
      insightCallout:
        'Because electrons drift slowly while the electric field propagates near light speed, alternating current (AC) powers homes even though the electrons inside your walls merely jiggle back and forth by micrometers!',
    },
    {
      id: 'ee-s5',
      phase: 'Mastery Challenge',
      title: 'Why High-Voltage Power Lines Save Energy',
      prompt:
        'Utility companies step transmission lines up to 500,000 Volts to carry power across hundreds of miles before stepping it back down near your home. Why does raising transmission voltage dramatically cut heat wasted in the power lines?',
      quiz: {
        prompt: 'Why does high voltage reduce resistive wire losses for the same delivered power P = V · I?',
        allowRetry: true,
        options: [
          {
            id: 'lower-resistance',
            label: 'High voltage melts impurities out of aluminum cables, lowering their resistance R.',
            isCorrect: false,
            feedback:
              'Wire resistance depends on geometry, material, and temperature—in fact hotter wires have slightly higher resistance.',
          },
          {
            id: 'less-current',
            label: 'Delivering the same power at 100× higher voltage requires 100× less current, slashing I²R heat loss by 10,000×.',
            isCorrect: true,
            feedback:
              'Exactly right! Line loss is P_loss = I²R_wire. Cutting current by a factor of 100 slashes wasted heat by 100² = 10,000.',
          },
          {
            id: 'faster-electrons',
            label: 'Higher voltage makes electrons move faster than light so they skip past atoms.',
            isCorrect: false,
            feedback:
              'Nothing moves faster than light, and electrons still scatter off the metal lattice—the win comes purely from needing far fewer amps to deliver the same watts.',
          },
          {
            id: 'no-current',
            label: 'High-voltage lines carry voltage without any current at all.',
            isCorrect: false,
            feedback:
              'If current were zero, delivered power P = V · I would also be zero! Current is small relative to power, never zero.',
          },
        ],
      },
      professorNote: {
        title: 'Engineering Trade-Off: Corona Discharge & Insulation',
        body: 'If higher voltage always cuts I²R losses, why not transmit at 10,000,000 V? Above ~765 kV, the intense electric field ionizes surrounding air molecules (corona discharge), causing humming power loss and requiring massive tower clearances.',
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'ce',
      targetConcept: 'Digital Logic Voltage Rails',
      bridgeTitle: 'Logic Gates Are Controlled Resistive Switches',
      explanation:
        'A Half-Adder works because transistors rapidly switch between tiny resistance (conducting 1) and huge resistance (blocking 0) to charge output nodes.',
      targetLessonId: 'ce-half-adder',
    },
    {
      targetSubjectId: 'physics',
      targetConcept: 'Potential Energy & Fields',
      bridgeTitle: 'Voltage Mirrors Gravitational Potential',
      explanation:
        'Just as gravitational potential energy per kilogram shapes planetary orbits, electric potential (Joules per Coulomb) shapes charge motion in circuits.',
      targetLessonId: 'physics-orbit',
    },
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Metallic Bonding & Free Electrons',
      bridgeTitle: 'Why Copper Conducts While Glass Insulates',
      explanation:
        'Copper’s delocalized valence electrons form a mobile sea that responds to electric fields, whereas glass locks electrons tightly in polar covalent bonds.',
      targetLessonId: 'chem-bonding',
    },
  ],
};
