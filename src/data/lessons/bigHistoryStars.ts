import type { Lesson } from '../../types/curriculum';

export const bigHistoryStarsLesson: Lesson = {
  id: 'bighistory-stars',
  subjectId: 'bighistory',
  unitId: 'bh-u1',
  title: 'Goldilocks Conditions: How Stars Forged the Atoms in Your Body',
  subtitle: 'Take a breath. The iron carrying oxygen in your blood and the carbon in your DNA did not exist after the Big Bang—they were forged inside dying stars.',
  durationMinutes: 8,
  difficulty: 'Foundational',
  standardsTag: 'Big History Project · Thresholds 1–3 & Cosmic Scale',
  prerequisites: ['None — connects Physics, Chemistry, and History'],
  learningObjectives: [
    'Navigate a logarithmic 13.8-billion-year timeline to compare cosmic, biological, and human eras.',
    'Explain how Goldilocks Conditions unlock sudden leaps in complexity across Big History thresholds.',
    'Trace how nuclear fusion and supernovae created the periodic table required for planets and life.',
  ],
  steps: [
    {
      id: 'bh-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: How Stardust Became Your Blood',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Every time your heart beats, iron atoms inside your red blood cells carry oxygen—and every single one of those iron atoms was forged inside an ancient star before Earth even existed.',
        basicPrinciple:
          'Right after {{term:big-bang|the Big Bang}}, the young universe contained almost nothing except simple Hydrogen and Helium gas. Only when {{term:goldilocks-conditions|Goldilocks Conditions}} aligned inside massive stars could {{term:nuclear-fusion|nuclear fusion}} and explosive {{term:supernova|supernovae}} cook up the carbon, oxygen, silicon, and iron needed for planets, life, and human {{term:collective-learning|collective learning}}.',
        diagramId: 'bighistory',
        diagramCaption:
          'Primordial Hydrogen and Helium collapsed into stars, whose fusion and explosions seeded the elements of Earth and life.',
      },
    },
    {
      id: 'bh-s1',
      phase: 'Curiosity Hook',
      title: 'A Universe With Almost No Chemistry',
      prompt:
        'Three minutes after {{term:big-bang|the Big Bang}}, Big Bang Nucleosynthesis forged the first atomic nuclei—ONLY Hydrogen (~75% by mass), Helium-4 (~25%), and traces of Deuterium, Helium-3, and Lithium-7 (neutral atoms did not form until Recombination ~380,000 years later, when the cosmos cooled to ~3,000 K). Still: no carbon for DNA, no oxygen to breathe, no silicon for chips, and no iron for Earth’s core. Where did the rest of the periodic table come from?',
      insightCallout:
        'If 13.8 billion years were compressed into a single calendar year, human civilization would appear in the final 30 seconds before midnight on December 31.',
      widget: {
        type: 'cosmic-timeline',
        initialThresholdIndex: 0,
        highlightElements: true,
        promptHint: 'Drag the logarithmic timeline scrubber from Threshold 1 (Big Bang) to Threshold 3 (New Chemical Elements).',
      },
      professorNote: {
        title: "Professor's Note: Why Big Bang Nucleosynthesis Stopped at Mass-7",
        formula: 'Y_p = 2(n/p) / (1 + n/p) ≈ 0.247  |  T_BBN ≈ 10⁹ K (3 min)  vs.  T_rec ≈ 3,000 K (380 kyr)',
        body: 'During the first three minutes, cosmic expansion cooled and diluted the primordial plasma so rapidly that weak-interaction freeze-out left a neutron-to-proton ratio n/p ≈ 1/7 before free neutrons beta-decayed (τ_n ≈ 878 s). Because no stable nuclei exist at mass numbers A = 5 or A = 8, fusion stalled until dense stellar cores (>10⁸ K) bridged the gap via the resonant triple-alpha process (3 ⁴He → ¹²C, mediated by the 7.65 MeV Hoyle state).',
        dimensionalOrEngineeringNote:
          'Regime check: BBN yields depend sensitively on the baryon-to-photon ratio η ≈ 6.1 × 10⁻¹⁰, independently cross-checked against Cosmic Microwave Background (CMB) acoustic peaks.',
      },
    },
    {
      id: 'bh-s2',
      phase: 'Predict First',
      title: 'Why Doesn’t Our Sun Forge Gold or Uranium?',
      prompt:
        'Ordinary stars like our Sun fuse Hydrogen into Helium at ~15 million Kelvin—and late in life can fuse Helium into Carbon and Oxygen. Why can’t a Sun-sized star forge heavy elements like Iron, Gold, or Uranium?',
      quiz: {
        prompt: 'What Goldilocks Condition is missing inside an ordinary star like our Sun to forge elements heavier than Iron?',
        allowRetry: true,
        options: [
          {
            id: 'not-enough-hydrogen',
            label: 'The Sun ran out of hydrogen too quickly to start making heavier atoms.',
            isCorrect: false,
            feedback:
              'Our Sun actually has enough hydrogen to burn calmly for ~10 billion years! Mass—and the extreme core temperatures/pressures gravity creates—is the true bottleneck.',
          },
          {
            id: 'temperature-and-iron-wall',
            label: 'Fusing heavier nuclei demands billions of Kelvin, and fusing Iron actually ABSORBS energy instead of releasing it—requiring catastrophic supernovae and neutron-star mergers.',
            isCorrect: true,
            feedback:
              'Exactly! Nickel-62 actually holds the highest binding energy per nucleon (8.795 MeV/nucleon), while Iron-56 has the lowest mass per nucleon; massive stars end hydrostatic silicon burning with a Nickel-56 core (which beta-decays to Iron-56). Fusing past the iron peak is endothermic, triggering core collapse, while rapid neutron capture (r-process) in neutron-star mergers and supernovae forges gold and uranium.',
          },
          {
            id: 'no-gravity',
            label: 'Gravity turns off inside stars once Carbon forms.',
            isCorrect: false,
            feedback:
              'Gravity never turns off—in fact, it is gravity crushing a massive star’s core after fuel runs out that triggers the supernova explosion!',
          },
          {
            id: 'wrong-galaxy',
            label: 'Heavy elements only formed inside the Big Bang itself and drifted into our galaxy later.',
            isCorrect: false,
            feedback:
              'Big Bang nucleosynthesis stopped at Hydrogen, Helium, and tiny traces of Lithium. Every atom of carbon, oxygen, iron, and gold came from stellar lifecycles.',
          },
        ],
      },
    },
    {
      id: 'bh-s3',
      phase: 'Interactive Exploration',
      title: 'Scrub Across 8 Thresholds of Increasing Complexity',
      prompt:
        'Explore the logarithmic timeline below—from 13.8 billion years ago to the modern silicon era. Notice how each threshold requires specific {{term:goldilocks-conditions|Goldilocks Conditions}} (not too hot, not too cold; rich ingredients + steady energy flows)—from {{term:nuclear-fusion|nuclear fusion}} in stars to human {{term:collective-learning|collective learning}}.',
      widget: {
        type: 'cosmic-timeline',
        initialThresholdIndex: 2,
        highlightElements: true,
        promptHint: 'Jump between Thresholds 1 through 8 and observe how available elements and energy density climb dramatically.',
      },
      professorNote: {
        title: 'Astrophysicist Eric Chaisson’s Free Energy Rate Density (Φ_m)',
        formula: 'Sun: ~2 erg·s⁻¹·g⁻¹  |  Plants: ~10³  |  Human Brain: ~2×10⁵  |  Silicon CPU: ~10⁷',
        body: 'How do you measure "complexity" objectively across physics, biology, and history? Astrophysicist Eric Chaisson proposed free energy rate density—the amount of energy flowing through a system per gram per second. Gram for gram, a human brain processes 100,000× more energy per second than the Sun!',
      },
    },
    {
      id: 'bh-s4',
      phase: 'Formalize & Connect',
      title: 'Goldilocks Conditions Unlock New Thresholds',
      prompt:
        'Big History reveals a unifying pattern running through every subject in this app: complex systems emerge only when fragile ingredients, energy gradients, and precise {{term:goldilocks-conditions|Goldilocks Conditions}} align:',
      formulaReveal: {
        equation: 'Ingredients + Goldilocks Conditions + Energy Flow  ⟶  New Complexity',
        caption: 'Stars forge elements via {{term:nuclear-fusion|fusion}} → Planets host water → Molecules replicate → Minds share tools via {{term:collective-learning|collective learning}}.',
      },
      workedExample: {
        title: 'Worked Example: Predicting the Primordial Helium-4 Mass Fraction',
        problem: 'At BBN onset (~3 min after the Big Bang), neutron freeze-out and beta decay leave roughly 1 neutron for every 7 protons (n/p ≈ 1/7). If virtually all neutrons lock into ⁴He (2 protons + 2 neutrons), what fraction of cosmic baryonic mass becomes Helium-4?',
        steps: [
          {
            expression: 'Count 2 neutrons + 14 protons = 16 total nucleons',
            explanation: 'Scale the 1 : 7 ratio so we have enough neutrons to assemble one complete ⁴He nucleus.',
          },
          {
            expression: '⁴He uses 2n + 2p = 4 nucleons; remaining 12p stay ¹H',
            explanation: 'Tight nuclear binding (~28.3 MeV per ⁴He) sweeps almost every free neutron into alpha particles.',
          },
          {
            expression: 'Y_p = 4 / 16 = 0.25  (25% He, 75% H by mass)',
            explanation: 'A pure back-of-the-envelope conservation count reproduces the observed ~24.7% primordial helium abundance!',
          },
        ],
        takeaway: 'Because cosmic expansion outpaced the mass-5/8 bottlenecks, every heavier element in your body had to await stellar nucleosynthesis.',
      },
      insightCallout:
        'The atoms in your left hand and your right hand likely came from two different ancient {{term:supernova|supernovae}} that exploded billions of years before Earth existed.',
      professorNote: {
        title: 'Non-Equilibrium Thermodynamics & Complexity',
        formula: 'dS_total/dt = dS_sys/dt + dS_env/dt ≥ 0   (with dS_sys/dt < 0 allowed in open systems)',
        body: 'Rising cosmic complexity never violates the Second Law of Thermodynamics. Stars, biospheres, and silicon chips are open dissipative structures (Prigogine) that maintain local low entropy strictly by degrading low-entropy gradients—ultimately radiating high-entropy infrared photons into the 2.725 K cosmic background.',
        dimensionalOrEngineeringNote:
          'Scope & caveat: Chaisson’s Φ_m captures energy throughput per mass, not algorithmic or structural information directly; extreme transient events (e.g., bomb blasts) have high Φ_m without sustained self-organization.',
      },
    },
    {
      id: 'bh-s5',
      phase: 'Mastery Challenge',
      title: 'Connect the Entire Curriculum',
      prompt:
        'Suppose you hold a modern smartphone in your hand. Tracing its silicon microchip, copper wires, and lithium battery back across Big History, which sequence of thresholds had to occur in order before that device was physically possible?',
      quiz: {
        prompt: 'Which causal chain accurately traces a smartphone back to cosmic origins?',
        allowRetry: true,
        options: [
          {
            id: 'direct-big-bang',
            label: 'Threshold 1 (Big Bang) created silicon directly, then Threshold 8 invented microchips.',
            isCorrect: false,
            feedback:
              'The Big Bang produced only H, He, and trace Li—no silicon, copper, or oxygen existed until stars lived and died in Threshold 3!',
          },
          {
            id: 'stars-planets-learning',
            label: 'Stars forged Si, Cu, and O (Threshold 3) → Planetary accretion concentrated minerals (Threshold 4) → Collective Learning built math, physics, and logic gates (Thresholds 6–8).',
            isCorrect: true,
            feedback:
              'Masterful synthesis! Every modern circuit unites astrophysics (element creation), chemistry (doped silicon), electrical engineering (fields), computer engineering (logic gates), and human collective learning.',
          },
          {
            id: 'biology-forged-silicon',
            label: 'Early microbes in Threshold 5 fused hydrogen into silicon and copper inside oceans.',
            isCorrect: false,
            feedback:
              'Biological organisms rearrange chemical bonds—they cannot perform nuclear fusion! Nuclei were forged inside stars billions of years earlier.',
          },
          {
            id: 'agriculture-only',
            label: 'Only Threshold 7 (Agriculture) mattered because cities are independent of cosmic chemistry.',
            isCorrect: false,
            feedback:
              'Agriculture and collective learning were crucial for engineering knowledge, but without stellar nucleosynthesis and rocky planet formation, there would be no metals, minerals, or carbon-based humans at all.',
          },
        ],
      },
      professorNote: {
        title: 'Why Logarithmic Thinking Matters for Citizens & Scientists',
        body: 'Human intuition evolved for linear timescales (days to decades). A linear 13.8-billion-year timeline 10 meters long would squeeze all of recorded human history into less than 4 micrometers—thinner than a red blood cell! Logarithmic scaling lets us reason accurately across 10 orders of magnitude.',
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'physics',
      targetConcept: 'Gravity & Nuclear Energy',
      bridgeTitle: 'Gravity Is the Engine of Starlight',
      explanation:
        'The same gravitational law governing Newton’s cannonball compressed primordial hydrogen clouds until fusion ignited Threshold 2.',
      targetLessonId: 'physics-orbit',
    },
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Origin of the Periodic Table',
      bridgeTitle: 'Supernovae Stocked the Chemistry Lab',
      explanation:
        'Electronegativity trends and covalent/ionic bonding only became possible once dying stars synthesized 90+ distinct chemical elements.',
      targetLessonId: 'chem-bonding',
    },
    {
      targetSubjectId: 'biology',
      targetConcept: 'Carbon & Genetic Information',
      bridgeTitle: 'Stardust Learned to Copy Itself',
      explanation:
        'Stellar carbon, nitrogen, oxygen, and phosphorus combined on early Earth to form self-replicating DNA and folding proteins.',
      targetLessonId: 'bio-code-of-life',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Big History Self-Paced Course · Unit 2',
      bridgeTitle: 'Investigate Supernovae & Neutron-Star Mergers in the Course',
      explanation:
        'Continue into BH2.3 and BH2.4 to inspect X-ray supernova spectra and the 2017 GW170817 neutron-star merger.',
      targetLessonId: 'bh-c-2-3',
    },
  ],
  howWeKnow: {
    dataKind: 'direct-measurement',
    dataLabel: 'Quasar BBN Spectroscopy, Solar Neutrinos & X-Ray Supernova Remnants',
    whatItEstablishes:
      'Primordial gas contained ~75% H and ~25% He with virtually no heavy elements; stars and supernovae synthesized C, O, Si, and Fe across billions of years before Earth formed.',
    datingMethod: 'Planck 2018 CMB age (13.787 Gyr), U–Pb meteorite isochrons (4.567 Ga), and stellar spectroscopy.',
    whatRemainsUncertain:
      'The exact relative shares of galactic r-process heavy elements (gold, uranium) from neutron-star mergers versus rare collapsar supernovae remain actively refined.',
    sources: [
      {
        citation: 'Burbidge, E. M., Burbidge, G. R., Fowler, W. A. & Hoyle, F. (1957), Synthesis of the Elements in Stars (B²FH)',
        institutionOrJournal: 'Reviews of Modern Physics 29(4), 547–650',
        url: 'https://doi.org/10.1103/RevModPhys.29.547',
      },
      {
        citation: 'Planck Collaboration (2020), Planck 2018 results VI: Cosmological parameters',
        institutionOrJournal: 'Astronomy & Astrophysics 641, A6',
        url: 'https://doi.org/10.1051/0004-6361/201833910',
      },
    ],
  },
};
