import type { Lesson } from '../../types/curriculum';
import { buildBiologyLesson } from './lessonFactory';

const MODEL_LESSON_B2_2: Lesson = {
  id: 'bio-c-2-2',
  subjectId: 'biology',
  unitId: 'bio-u2',
  track: 'course',
  courseCode: 'B2.2',
  badgeLabel: 'Model Lesson',
  centralQuestion: 'Where did the carbon atoms in a solid wooden spoon actually come from—and how could one of them return to the air?',
  interactionSummary: 'Zoom from a maple spoon to cellulose fibers, weigh growing saplings against dry soil, trace ¹³CO₂ isotopes into wood, and test fungal decomposition.',
  observableOutcome: 'Distinguish matter inputs (CO₂ and H₂O) from energy input (sunlight), narrow competing hypotheses with mass-balance and isotope data, and trace carbon return via decomposers.',
  prerequisiteIds: ['bio-c-2-1'],
  title: 'Where Did the Carbon in a Wooden Spoon Come From?',
  subtitle: 'Model Lesson: Tracing atoms from thin air into solid maple wood—and back through a fallen log',
  durationMinutes: 20,
  difficulty: 'Intermediate',
  learningObjectives: [
    'Trace solid wood down through growth rings and cell walls to carbon-rich cellulose polymers (C₆H₁₀O₅)ₙ',
    'Use replicate sapling-and-soil dry-mass measurements to distinguish narrowed-down hypotheses from open ones',
    'Interpret ¹³CO₂ isotope-labeling trials to separate carbon matter inputs from sunlight energy input',
    'Construct and test a three-step fungal decomposition explanation returning wood carbon to atmospheric CO₂',
  ],
  prerequisites: ['Cells and membranes (Unit 1)', 'Enzymes and ATP energy coupling (B2.1)'],
  standardsTag: 'NGSS HS-LS1-5 · HS-LS1-7 · Carbon & Energy Conservation',
  steps: [
    {
      id: 'bio-c-2-2-s1',
      phase: 'Investigate First',
      title: 'Zoom Into the Spoon & Weigh a Growing Sapling',
      prompt:
        'Hold an ordinary carved maple spoon in mind. It feels dense and solid—nothing like invisible air. Step down through three magnifications, commit to a prediction for where its carbon atoms came from, and then examine four replicate potted saplings weighed carefully against their dry soil.',
      insightCallout:
        'Notice what the dry-mass data actually prove—and what they leave open: soil lost less than 2 g while each sapling gained ~480 g of dry matter, ruling out soil as the main bulk source while leaving water and air both open for a follow-up test.',
      widget: {
        type: 'bio-wooden-spoon-lab',
        mode: 'zoom-and-mass',
      },
    },
    {
      id: 'bio-c-2-2-s2',
      phase: 'Evidence & Scale',
      title: 'Follow Heavy Carbon Atoms Into Living Wood',
      prompt:
        'Mass balance narrowed down the soil hypothesis, but cannot by itself tell whether carbon atoms arrived via H₂O, CO₂, or something else. Compare two matched maple saplings: a Control Tree in ordinary air and an Experimental Tree fed air enriched in heavy carbon-13 (¹³CO₂). Predict where the heavy label will appear before inspecting the measured leaf sugar and new wood readings.',
      insightCallout:
        'Conservation of atoms is non-negotiable: sunlight supplies the electromagnetic energy that drives chemical bonds uphill, while atmospheric CO₂ supplies the carbon backbone of sugar and cellulose.',
      widget: {
        type: 'bio-wooden-spoon-lab',
        mode: 'isotope-trace',
      },
    },
    {
      id: 'bio-c-2-2-s3',
      phase: 'Investigate First',
      title: 'By What Route Could That Carbon Return to the Air?',
      prompt:
        'A maple branch falls to the forest floor and is colonized by turkey-tail bracket fungus (Trametes versicolor). Without reading a textbook answer first, build a three-step explanation for how a single carbon atom locked inside wood cellulose can return to atmospheric CO₂—then test your explanation against sealed chamber measurements.',
      insightCallout:
        'Decomposers do not make matter disappear. Fungal hyphae secrete extracellular enzymes that break tough wood polymers into sugars, then oxidize those sugars in cellular respiration, releasing CO₂ back to the sky.',
      widget: {
        type: 'bio-wooden-spoon-lab',
        mode: 'decomposer-return',
      },
    },
    {
      id: 'bio-c-2-2-s4',
      phase: 'Your Turn',
      title: 'Formalize the Cycle & Test Your Understanding',
      prompt:
        'Now put the whole conservation ledger together: carbon atoms cycle continuously between gas (CO₂), living polymers (cellulose), and decomposer respiration, while energy flows one way from sunlight to chemical bonds to heat.',
      formulaReveal: {
        equation: '6 CO₂ (gas) + 6 H₂O + Light Energy → C₆H₁₂O₆ (sugar) + 6 O₂ → (C₆H₁₀O₅)ₙ (wood)',
        caption: 'Photosynthesis fixes gaseous carbon into organic molecules; condensation links glucose rings into rigid cellulose wood walls.',
      },
      workedExample: {
        title: 'Carbon Mass Budget of a 48 g Maple Spoon',
        problem: 'Dry maple wood is roughly 49% carbon by mass. Approximately how many grams of atmospheric CO₂ had to be pulled from the air to supply the carbon in one 48 g wooden spoon?',
        steps: [
          { expression: 'Carbon mass in spoon = 48 g × 0.49 ≈ 23.5 g C', explanation: 'Nearly half the dry mass of the spoon is pure carbon atoms linked in cellulose and lignin.' },
          { expression: 'Mass of CO₂ = 23.5 g C × (44 g CO₂ / 12 g C) ≈ 86 g CO₂', explanation: 'Each 12 g of carbon arrived bound inside 44 g of CO₂ gas—roughly 44 liters of pure CO₂ pulled out of thin air!' },
        ],
        takeaway: 'Every wooden spoon, floorboard, and tree trunk is solidified air woven together with water and powered by sunlight.',
      },
      professorNote: {
        title: 'Separating Matter Conservation From Energy Flow',
        formula: 'Δm_dry,tree ≈ m_C,fixed + m_H2O,incorporated − m_respired + m_minerals',
        body:
          'Even advanced university students frequently conflate matter and energy when asked how trees gain mass. Van Helmont’s famous 1648 willow experiment ruled out soil as the primary mass source, yet he mistakenly concluded the willow was built purely from water because gases were not yet weighed. Modern ¹³CO₂ and ¹⁴CO₂ pulse-chase studies resolve every atom cleanly: carbon enters from CO₂, oxygen in glucose comes from CO₂, released O₂ gas originates from split H₂O molecules, and sunlight provides free energy rather than atomic mass.',
        dimensionalOrEngineeringNote:
          'Mass-balance precision note: soil minerals (N, P, K, Ca, Mg) account for only ~0.4–1.5% of dry wood mass yet are strictly indispensable for chlorophyll, enzymes, and DNA.',
      },
      howWeKnow: {
        dataKind: 'simulated-model',
        dataLabel: 'Calibrated Mass-Balance & ¹³CO₂ Pulse-Chase Model',
        whatItEstablishes: 'Gravimetric tree-growth experiments, ¹³C/¹⁴C isotope tracing (Calvin, Benson, Bassham), and fungal respirometry establish that >95% of dry wood carbon originates from atmospheric CO₂ and returns to CO₂ via biological respiration or combustion.',
        whatRemainsUncertain: 'Partitioning rates of forest-floor carbon between rapid fungal respiration and long-term mineral-associated soil organic matter remain an active climate-ecology research question.',
        analogyLimit: 'Saying trees "eat sunlight" is scientifically misleading: photons supply energy to drive endergonic bond formation, never carbon atoms. Unlike food, light contributes zero atomic nuclei to the cellulose skeleton.',
        sources: [
          {
            citation: 'Calvin, M. (1962). The Path of Carbon in Photosynthesis (Nobel Lecture).',
            institutionOrJournal: 'Science / Nobel Prize Foundation',
            url: 'https://www.nobelprize.org/prizes/chemistry/1961/calvin/lecture/',
          },
          {
            citation: 'Körner, C. et al. (2005). Carbon flux and growth in mature deciduous forest trees exposed to elevated CO₂ (Swiss Canopy Crane ¹³C tracer study).',
            institutionOrJournal: 'Science (AAAS)',
            url: 'https://www.science.org/doi/10.1126/science.1113977',
          },
          {
            citation: 'Floudas, D. et al. (2012). The Paleozoic Origin of Enzymatic Lignin Decomposition Reconstructed from 31 Fungal Genomes.',
            institutionOrJournal: 'Science (AAAS)',
            url: 'https://www.science.org/doi/10.1126/science.1221748',
          },
        ],
      },
      quiz: {
        prompt: 'A student seals a potted maple sapling inside a bright glass terrarium with moist nutrient-rich soil and measures its dry mass after two months, while scrubbing every trace of CO₂ out of the terrarium air.',
        allowRetry: true,
        options: [
          {
            id: 'grows-from-light',
            label: 'The sapling gains normal wood mass because bright sunlight and soil minerals provide plenty of material',
            isCorrect: false,
            feedback: 'Sunlight provides energy rather than carbon atoms, and soil minerals contribute less than 1% of dry wood mass—without CO₂, net cellulose synthesis halts.',
          },
          {
            id: 'no-net-gain',
            label: 'The sapling cannot build net new cellulose and actually loses dry mass as respiration consumes stored sugars',
            isCorrect: true,
            feedback: 'Correct. Without atmospheric CO₂ to supply carbon atoms, photosynthesis cannot fix new organic matter while cellular respiration keeps oxidizing stored reserves.',
          },
          {
            id: 'switches-soil',
            label: 'The sapling switches its roots to pull carbon atoms directly out of rocks and water',
            isCorrect: false,
            feedback: 'Water (H₂O) contains no carbon atoms at all, and roots do not assimilate solid mineral carbon into cellulose.',
          },
          {
            id: 'heavy-water',
            label: 'The sapling builds wood entirely from oxygen and hydrogen atoms in water',
            isCorrect: false,
            feedback: 'Wood cellulose (C₆H₁₀O₅)ₙ requires six carbon atoms per glucose monomer; water alone cannot furnish carbon.',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Conservation of Mass & Stoichiometry',
      bridgeTitle: 'Atoms Never Vanish in Biology',
      explanation: 'Every gram of maple wood obeys strict chemical stoichiometry—tracing isotopes across a tree is conservation of atoms in living form.',
      targetLessonId: 'chem-c-4-1',
    },
    {
      targetSubjectId: 'biology',
      targetConcept: 'Autumn Leaf Decomposition',
      bridgeTitle: 'Scaling One Fallen Branch to a Forest Floor',
      explanation: 'In Unit 8 we scale this exact fungal decomposition pathway up to an entire autumn woodland to ask where last year’s leaves go.',
      targetLessonId: 'bio-c-8-1',
    },
  ],
  howWeKnow: {
    dataKind: 'simulated-model',
    dataLabel: 'Calibrated Mass-Balance & ¹³CO₂ Pulse-Chase Model',
    whatItEstablishes: 'Gravimetric sapling budgets, ¹³C isotope tracing, and fungal chamber respirometry establish that solid wood carbon enters as atmospheric CO₂ and returns as CO₂ during decomposer respiration.',
    whatRemainsUncertain: 'Long-term persistence fractions of fungal-processed carbon in deep forest soils vary widely with climate and soil mineralogy.',
    analogyLimit: 'Saying plants "turn sunlight into wood" confuses energy with matter; photons energize electrons so enzymes can stitch CO₂ and H₂O atoms together.',
    sources: [
      {
        citation: 'Calvin, M. (1962). The Path of Carbon in Photosynthesis (Nobel Lecture).',
        institutionOrJournal: 'Science / Nobel Prize Foundation',
        url: 'https://www.nobelprize.org/prizes/chemistry/1961/calvin/lecture/',
      },
      {
        citation: 'Körner, C. et al. (2005). Carbon flux and growth in mature deciduous forest trees exposed to elevated CO₂.',
        institutionOrJournal: 'Science (AAAS)',
        url: 'https://www.science.org/doi/10.1126/science.1113977',
      },
    ],
  },
};

export const MODULE_2_METABOLISM_CARBON: Lesson[] = [
  buildBiologyLesson({
    id: 'bio-c-2-1',
    unitId: 'bio-u2',
    courseCode: 'B2.1',
    title: 'Enzymes, Activation Barriers, and ATP',
    subtitle: 'How living cells run room-temperature chemistry without catching fire',
    durationMinutes: 15,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-6 · Catalysis & Energy Coupling',
    centralQuestion: 'A sugar cube sits unchanged on a kitchen plate for years, yet a yeast cell breaks down that exact same sugar in seconds at room temperature—how?',
    interactionSummary: 'Inspect an enzyme-ATP coupling diagram and compare activation energy barriers with and without biological catalysts.',
    observableOutcome: 'Explain how enzymes lower activation barriers without being consumed, and why ATP hydrolysis couples exergonic release to uphill cellular work.',
    prerequisiteIds: ['bio-c-1-5'],
    prerequisites: ['Cellular compartments and membranes (Unit 1)'],
    learningObjectives: [
      'Explain why biologically favorable reactions still sit idle without enzymes to lower activation energy',
      'Describe how active-site geometry stabilizes transition states and why extreme heat or pH breaks catalysis',
      'Distinguish ATP as a rapidly recycled energy carrier rather than a long-term energy warehouse',
    ],
    investigateTitle: 'Inspect Room-Temperature Catalysis & ATP Coupling',
    investigatePrompt:
      'Tap each station on this enzyme and ATP coupling diagram. Notice why an enzyme changes the speed of a reaction by millions of times without ever changing the starting or ending energy of the molecules.',
    investigateCallout:
      'Your body turns over roughly your entire body weight in ATP every single day—not by making new atoms, but by recharging the same small pool of ADP + P_i back into ATP thousands of times.',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'enzyme-atp-svg',
      specimenTitle: 'Enzyme Activation Barrier & ATP–ADP Energy Cycle',
      dataKind: 'scientific-reconstruction',
      scaleLabel: 'Molecular Scale: ~5 nm Enzyme · ΔG°′ ≈ −30.5 kJ/mol',
      caption: 'Reaction coordinate comparing uncatalyzed vs. enzyme-catalyzed barriers alongside the rechargeable ATP/ADP cycle.',
      hotspots: [
        {
          id: 'ea-uncat',
          label: 'Uncatalyzed Barrier',
          xPct: 24,
          yPct: 36,
          scaleNote: 'High activation peak (E_a)',
          observation: 'Without a catalyst, sucrose molecules at 25 °C rarely collide with enough energy to bend their bonds into the transition state.',
          biologicalRole: 'Keeps food molecules stable until a specific enzyme grants permission for the reaction to proceed.',
        },
        {
          id: 'ea-cat',
          label: 'Enzyme-Lowered Path',
          xPct: 30,
          yPct: 58,
          scaleNote: 'Catalyzed peak lowered by active site',
          observation: 'The enzyme’s folded pocket cradles substrates in exact orientation, cutting the activation barrier dramatically.',
          biologicalRole: 'Accelerates reactions by 10⁶ to 10¹² times at gentle body temperature without altering overall ΔG.',
        },
        {
          id: 'atp',
          label: 'ATP Hydrolysis',
          xPct: 77,
          yPct: 48,
          scaleNote: 'ATP + H₂O → ADP + P_i + energy',
          observation: 'Transferring the terminal phosphate group releases ~30.5 kJ/mol (up to ~50 kJ/mol inside living cells).',
          biologicalRole: 'Drives uphill work—pumping ions across membranes, flexing muscle proteins, and stitching cellulose or DNA.',
        },
      ],
      analogyLimit:
        'Calling ATP a "high-energy bond" is slightly imprecise: breaking any covalent bond absorbs energy. Energy is released because the products (ADP + inorganic phosphate) are much more stable and better hydrated than crowded, negatively charged ATP.',
    },
    explainTitle: 'Lowering Barriers and Paying Uphill Costs',
    explainPrompt:
      'Every living cell faces two thermodynamic jobs: making slow downhill reactions happen on cue (enzymes) and driving uphill reactions forward by coupling them to ATP hydrolysis.',
    formulaEquation: 'ΔG_coupled = ΔG_uphill + ΔG_ATP < 0',
    formulaCaption: 'An energetically unfavorable step (ΔG > 0) proceeds spontaneously when coupled to ATP hydrolysis (ΔG ≈ −30.5 to −50 kJ/mol).',
    workedExample: {
      title: 'Coupling Glucose Phosphorylation Inside a Cell',
      problem: 'Attaching a phosphate to glucose has ΔG°′ = +13.8 kJ/mol (uphill). ATP hydrolysis provides ΔG°′ = −30.5 kJ/mol. Find the net ΔG°′ of the hexokinase-coupled reaction.',
      steps: [
        { expression: 'ΔG°′_net = (+13.8) + (−30.5) kJ/mol', explanation: 'Hexokinase transfers the phosphate directly from ATP to glucose in one active site.' },
        { expression: 'ΔG°′_net = −16.7 kJ/mol (strongly favorable)', explanation: 'Because the combined free-energy change is negative, glucose is trapped inside the cell ready for metabolism.' },
      ],
      takeaway: 'Enzymes never violate thermodynamics—they couple reactions so the total free energy still runs downhill.',
    },
    professorNoteTitle: 'Why Boiled Enzymes Fail Permanently',
    professorNoteFormula: 'v = V_max [S] / (K_m + [S])',
    professorNoteBody:
      'Enzyme velocity obeys Michaelis–Menten saturation kinetics because a finite pool of active sites becomes occupied at high substrate concentration [S]. Because active-site precision depends on weak hydrogen bonds and hydrophobic packing across a folded polypeptide chain, modest warming speeds collisions whereas excessive heat or extreme pH denatures the 3D fold and collapses catalytic rate.',
    professorNoteValidity:
      'Simple Michaelis–Menten curves assume steady state and non-cooperative single active sites; allosteric regulatory enzymes exhibit sigmoidal response curves.',
    quizTitle: 'Explain Why Fever Becomes Dangerous Above 41 °C',
    quizPrompt: 'Raising temperature from 20 °C to 37 °C speeds up human enzyme reactions, yet pushing body temperature above 42 °C can rapidly become fatal.',
    quizQuestion: 'What happens at the molecular level when temperature rises too high for an enzyme?',
    quizOptions: [
      {
        id: 'denature',
        label: 'Excess thermal agitation breaks weak bonds holding the enzyme’s 3D active site together, causing denaturation and loss of catalysis',
        isCorrect: true,
        feedback: 'Correct. Once heat disrupts the weak interactions stabilizing active-site geometry, substrates can no longer bind cleanly and vital metabolic pathways stall.',
      },
      {
        id: 'used-up',
        label: 'High heat turns enzymes into substrates so they are permanently consumed in the reaction',
        isCorrect: false,
        feedback: 'Enzymes are not chemically consumed into products; heat disrupts their folded structure rather than turning them into reactants.',
      },
      {
        id: 'reverse-atp',
        label: 'High heat makes ATP hold infinite energy so reactions stop',
        isCorrect: false,
        feedback: 'ATP hydrolysis still releases free energy at 42 °C; the bottleneck is protein unfolding and membrane instability.',
      },
      {
        id: 'raise-dg',
        label: 'Heat turns enzymes into cellulose walls',
        isCorrect: false,
        feedback: 'Enzymes are folded proteins made of amino acids, whereas cellulose is a carbohydrate polymer made of glucose.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: 'Enzyme Kinetics & X-Ray Crystallography',
      whatItEstablishes: 'Spectrophotometric rate assays and atomic-resolution protein crystal structures directly show transition-state stabilization inside enzyme active sites.',
      whatRemainsUncertain: 'Quantifying the exact contribution of femtosecond protein vibrations to catalytic barrier crossing remains an active topic in physical biochemistry.',
      analogyLimit: 'The classic "lock-and-key" picture is too rigid; real enzymes operate by induced fit, flexing subtly around the substrate to strain target bonds toward the transition state.',
      sources: [
        {
          citation: 'Nelson, D. L. & Cox, M. M. (2021). Lehninger Principles of Biochemistry, 8th ed., Ch. 6: Enzymes & Ch. 13: Bioenergetics.',
          institutionOrJournal: 'Macmillan Learning',
          url: 'https://www.macmillanlearning.com/college/us/product/Lehninger-Principles-of-Biochemistry/p/1319228003',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Reaction Rates & Catalysts',
        bridgeTitle: 'Biochemistry Is Guided Reaction Kinetics',
        explanation: 'Enzymes follow the exact same Arrhenius activation-energy mechanics as industrial metal catalysts, just with exquisite biological specificity.',
        targetLessonId: 'chem-c-6-2',
      },
    ],
  }),

  MODEL_LESSON_B2_2,

  buildBiologyLesson({
    id: 'bio-c-2-3',
    unitId: 'bio-u2',
    courseCode: 'B2.3',
    title: 'How Can a Seedling Grow in Total Darkness?',
    subtitle: 'Solving the dry-mass paradox of a sprouting common bean before its first leaf sees light',
    durationMinutes: 16,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-7 · Cellular Respiration',
    centralQuestion: 'A bean seed buried in a dark cupboard sprouts a 15 cm stem in five days—so does its total dry mass go up, stay the same, or actually go down?',
    interactionSummary: 'Predict wet vs. dry mass changes in dark-sprouting versus sunlit bean seedlings, then inspect replicate trial data.',
    observableOutcome: 'Explain why a dark-grown seedling gains wet mass (from water) while losing dry mass (as cellular respiration oxidizes stored seed starch into CO₂).',
    prerequisiteIds: ['bio-c-2-2'],
    prerequisites: ['Carbon mass balance and photosynthesis vs. respiration (B2.2)'],
    learningObjectives: [
      'Distinguish wet mass (mostly absorbed water) from dry organic mass in growing seedlings',
      'Trace how embryonic cells respire stored cotyledon starch and oils to build ATP and new stem tissue before leaves open',
      'Predict the exact reversal in dry-mass trajectory once seedlings reach light and expand green leaves',
    ],
    investigateTitle: 'Weigh Dark-Grown vs. Sunlit Bean Seedlings',
    investigatePrompt:
      'Every gardener has seen a seed shoot upward in pitch-black soil. Four groups of 5 common bean seeds (Phaseolus vulgaris) were weighed dry before planting, then grown for 7 days in either total darkness or bright sunlight. Predict what the oven-dried final mass will show!',
    investigateCallout:
      'A dark-grown sprout looks huge—yet oven-drying reveals it weighs LESS than the dry seed it started from! Its height came from water-swollen cells powered by burning its own lunchbox of stored starch into CO₂.',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'bean-dark-photo',
      experimentTitle: '7-Day Common Bean (Phaseolus vulgaris) Dry-Mass Budget',
      dataKind: 'simulated-model',
      dataSourceNote: 'Simulated dry-mass trial calibrated to classic plant physiology germination budgets (n = 5 beans per treatment, initial dry seed mass ≈ 0.40 g each).',
      question: 'Compared to the 0.40 g dry bean seed you started with, how does the FINAL DRY MASS of a 7-day dark-grown sprout compare?',
      predictionOptions: [
        {
          id: 'gains-dry',
          label: 'Dry mass increases strongly because the seedling grew a tall 15 cm stem and roots',
          isSupported: false,
          feedback: 'Height and fresh weight soared because cells absorbed water—not because new carbon arrived. In total darkness, photosynthesis is zero while respiration vents CO₂.',
        },
        {
          id: 'loses-dry',
          label: 'Dry mass DECREASES below 0.40 g because cellular respiration burned stored seed reserves into CO₂ gas',
          isSupported: true,
          feedback: 'Supported! Even though the dark sprout is 15 cm tall and heavy with water, its dry organic mass dropped from 0.40 g to ~0.27 g as cotyledon starch fueled ATP production.',
        },
        {
          id: 'same-dry',
          label: 'Dry mass stays exactly 0.40 g because seed starch simply reshaped into a stem with zero loss',
          isCorrect: undefined as never,
          isSupported: false,
          feedback: 'Building new cell walls and running metabolism costs ATP; generating that ATP oxidizes part of the stored starch completely into escaping CO₂ gas.',
        },
      ].map(({ id, label, isSupported, feedback }) => ({ id, label, isSupported, feedback })),
      metricLabel: 'Final Dry Mass per Seedling',
      unit: 'g',
      treatments: [
        {
          id: 'seed-baseline',
          label: 'Ungerminated Dry Seeds (Day 0 Control)',
          isControl: true,
          setupSummary: '5 dormant dry bean seeds oven-dried to constant mass before watering.',
          replicates: [0.39, 0.41, 0.40, 0.38, 0.42],
          unit: 'g',
          modelPrediction: 0.40,
          interpretation: 'Baseline dry organic carbon packed by the parent bean plant into the seed’s two cotyledons.',
        },
        {
          id: 'dark-7d',
          label: 'Wet + Total Darkness (7 Days)',
          setupSummary: 'Tall pale 15 cm sprouts with folded yellow hooks; fresh mass ~2.6 g each before oven-drying.',
          replicates: [0.26, 0.28, 0.25, 0.29, 0.27],
          unit: 'g',
          modelPrediction: 0.27,
          interpretation: 'Lost ~32% of original dry mass! Stored cotyledon starch was partly rebuilt into stem cellulose and partly oxidized into CO₂ for ATP.',
        },
        {
          id: 'light-7d',
          label: 'Wet + Sunlight (7 Days)',
          setupSummary: 'Shorter sturdy 8 cm green seedlings with open true leaves; fresh mass ~2.2 g before oven-drying.',
          replicates: [0.54, 0.58, 0.52, 0.56, 0.55],
          unit: 'g',
          modelPrediction: 0.55,
          interpretation: 'Once green leaves opened around Day 4, CO₂ fixation outpaced respiration and pushed dry mass +38% above the original seed.',
        },
      ],
      revisionPrompt:
        'Look at the surprise: the dark sprout was nearly twice as TALL (15 cm vs. 8 cm) as the sunlit seedling, yet held less than HALF the dry organic mass (0.27 g vs. 0.55 g). Why would natural selection favor stretching rapidly upward in the dark?',
      analogyLimit:
        'Calling a seed a "lunchbox" helps explain stored starch, yet unlike a static sandwich, cotyledons actively mobilize enzymes (amylases) and remodel themselves into the seedling’s first photosynthetic organs once they breach the soil.',
    },
    explainTitle: 'Respiration Runs the Race to the Sun',
    explainPrompt:
      'Every underground seed is racing a ticking clock: it must spend its finite maternal carbon savings via cellular respiration to push its shoot into sunlight before the bank account hits zero.',
    formulaEquation: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ (gas lost) + 6 H₂O + ~30–32 ATP + heat',
    formulaCaption: 'Aerobic cellular respiration oxidizes stored glucose into CO₂ gas—lowering dry mass while powering growth.',
    workedExample: {
      title: 'Accounting for the Missing 0.13 g of Dry Bean Mass',
      problem: 'Over 7 days in darkness, a bean seedling’s dry mass falls from 0.40 g to 0.27 g. Where did the missing 0.13 g go?',
      steps: [
        { expression: 'Δm_dry = 0.27 g − 0.40 g = −0.13 g', explanation: 'Water was already removed by oven-drying, so this loss is genuine organic matter.' },
        { expression: '0.13 g C₆H₁₀O₅ respired → CO₂ + H₂O vented to chamber air', explanation: 'If you seal dark sprouting beans inside a jar with a CO₂ sensor, you directly measure CO₂ rising and O₂ falling in exact proportion.' },
      ],
      takeaway: 'Plants perform cellular respiration 24 hours a day—they are not opposites of animals, they simply add photosynthesis on top when light is present.',
    },
    professorNoteTitle: 'Why Fresh Weight Tricks Beginners',
    professorNoteFormula: 'm_fresh = m_water (~85–90%) + m_dry (~10–15%)',
    professorNoteBody:
      'Cell expansion in a dark-growing stem (etiolation) is driven primarily by vacuolar water uptake loosening acid-softened cell walls, so fresh mass multiplies sixfold even while total dry carbon steadily declines. Weighing oven-dried tissue removes water inflation and reveals true net carbon balance: Net Carbon Gain = Gross Photosynthesis − Total Respiration.',
    professorNoteValidity:
      'Yield of ~30–32 ATP per glucose reflects modern proton-motive stoichiometry in eukaryotic mitochondria (slightly lower than older textbook estimates of 36–38 ATP due to proton-leak and transport costs).',
    quizTitle: 'Predict the Fate of a Bean Left in Darkness for 25 Days',
    quizPrompt: 'Suppose you keep watering the dark-grown bean seedling every day and supply plenty of soil fertilizer, but never turn on a light.',
    quizQuestion: 'What eventually happens to the seedling after 3–4 weeks?',
    quizOptions: [
      {
        id: 'starves',
        label: 'It exhausts its stored cotyledon reserves, stops growing, and dies once respiration consumes all available organic carbon',
        isCorrect: true,
        feedback: 'Correct. Neither water nor mineral fertilizer provides carbon atoms or energy; once maternal seed reserves run out in darkness, the seedling starves.',
      },
      {
        id: 'soil-food',
        label: 'Its roots switch to absorbing organic food from the fertilizer so it grows into a pale adult bean vine',
        isCorrect: false,
        feedback: 'Standard bean seedlings cannot feed heterotrophically on mineral fertilizer to replace photosynthesis; they require light-driven carbon fixation.',
      },
      {
        id: 'dormant',
        label: 'It shrinks smoothly back into a dormant seed until light returns',
        isCorrect: false,
        feedback: 'Germination and stem elongation are irreversible developmental transitions; spent respiratory CO₂ cannot be re-packed into a seed in the dark.',
      },
      {
        id: 'ferments',
        label: 'It begins fixing CO₂ using water pressure instead of sunlight',
        isCorrect: false,
        feedback: 'Hydrostatic water pressure cannot supply the chemical free energy needed to reduce CO₂ into sugar.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Gravimetric Germination & Respirometry Benchmarks',
      whatItEstablishes: 'Dry-mass germination curves and infrared gas analysis (IRGA) consistently show net CO₂ efflux and 25–40% dry-mass loss during dark heterotrophic seedling emergence.',
      whatRemainsUncertain: 'Exact carbon-use efficiency ratios vary across species depending on whether seeds store mainly starch (beans, maize) or lipid oils (sunflower, castor bean).',
      analogyLimit: 'Saying respiration "burns" sugar is an energy analogy only—inside mitochondria, electrons step gradually down protein complexes to trap ~35–40% of free energy as ATP instead of exploding as flame.',
      sources: [
        {
          citation: 'Bewley, J. D., Bradford, K., Hilhorst, H., & Nonogaki, H. (2013). Seeds: Physiology of Development, Germination and Dormancy, 3rd ed.',
          institutionOrJournal: 'Springer',
          url: 'https://link.springer.com/book/10.1007/978-1-4614-4693-4',
        },
        {
          citation: 'Rich, P. R. (2003). The molecular machinery of Keilin’s respiratory chain.',
          institutionOrJournal: 'Biochemical Society Transactions / PubMed',
          url: 'https://pubmed.ncbi.nlm.nih.gov/14641005/',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Etiolation & Light Signals',
        bridgeTitle: 'How Darkness Changes Plant Body Plan',
        explanation: 'In Unit 5 you will inspect the exact photoreceptors and hormones that tell a buried bean to stretch fast and stay pale until it hits daylight.',
        targetLessonId: 'bio-c-5-5',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-2-4',
    unitId: 'bio-u2',
    courseCode: 'B2.4',
    badgeLabel: 'Unfamiliar Case',
    title: 'Unfamiliar Case: The Ghostly White Forest Plant',
    subtitle: 'How Monotropa uniflora thrives in deep shade with zero chlorophyll—and how isotopes settle two competing stories',
    durationMinutes: 16,
    difficulty: 'Intermediate',
    standardsTag: 'NGSS HS-LS1-5 · HS-LS2-3 · Mycoheterotrophy',
    centralQuestion: 'Walk into a dark maple-beech woodland and you may find Ghost Pipe (Monotropa uniflora)—a flowering plant that is pure waxy white with zero green chlorophyll. Where does it get its carbon?',
    interactionSummary: 'Inspect an unfamiliar chlorophyll-free flowering plant where two forest-floor carbon routes initially look plausible, then select the decisive isotopic/anatomical test.',
    observableOutcome: 'Apply carbon-tracing logic to an unfamiliar non-photosynthetic plant and distinguish direct decomposition from fungal-network parasitism.',
    prerequisiteIds: ['bio-c-2-2', 'bio-c-2-3'],
    prerequisites: ['Isotope carbon tracing and fungal decomposition (B2.2–B2.3)'],
    learningObjectives: [
      'Identify why a white flowering plant with no chlorophyll cannot fix atmospheric CO₂ itself',
      'Evaluate two competing heterotrophic explanations (direct leaf-litter digestion vs. tapping mycorrhizal fungi linked to trees)',
      'Interpret root microscopy and ¹⁴C/¹³C tree-labeling data that uncover hidden underground carbon transfer',
    ],
    investigateTitle: 'Investigate the Chlorophyll-Free Forest Flower',
    investigatePrompt:
      'Ghost Pipe (Monotropa uniflora) produces unmistakable flowering stems and seeds, yet lacks green chlorophyll completely and grows in deep forest shade where seedlings usually starve. Inspect the forest-floor system, compare the two viable hypotheses, and pick the decisive test.',
    investigateCallout:
      'Even a pure-white plant still runs on sunlight—it simply steals photosynthetic sugars second-hand by tapping into the underground fungal threads connected to nearby maple and beech trees!',
    investigateWidget: {
      type: 'bio-specimen-lab',
      visualKind: 'bracket-fungus-photo',
      specimenTitle: 'Forest-Floor Fungal Network & Ghost Pipe Carbon Mystery',
      dataKind: 'direct-measurement',
      scaleLabel: 'Field Ecology & Isotope Tracing · Deep Woodland Floor',
      caption: 'Underneath decaying leaves and fungi, branching mycelial networks bridge both dead wood and living tree roots.',
      hotspots: [
        {
          id: 'no-chl',
          label: 'Zero Chlorophyll Tissue',
          xPct: 52,
          yPct: 36,
          scaleNote: 'Pure white waxy shoots; absorbs no red/blue light',
          observation: 'Spectrophotometry confirms zero chlorophyll a or b; shoots emit CO₂ even in direct midday light.',
          biologicalRole: 'Proves Ghost Pipe must obtain 100% of its organic carbon from an external living or dead source.',
        },
        {
          id: 'mycelium',
          label: 'Dense White Fungal Threads',
          xPct: 52,
          yPct: 68,
          scaleNote: 'Russulaceae fungal hyphae sheathing stubby roots',
          observation: 'Microscopic cross-sections show every Ghost Pipe root wrapped tightly in fungal hyphae.',
          biologicalRole: 'Crucial clue—but by itself, hyphae on roots could either digest dead leaves directly OR funnel sugars from nearby green trees.',
        },
      ],
      mysteryPrompt:
        'Look at the two carbon routes that BOTH fit seeing a white plant wrapped in fungal threads on decaying leaf litter. Pick an initial hypothesis, then select the decisive follow-up experiment.',
      explanations: [
        {
          id: 'saprotroph',
          label: 'Hypothesis A: Ghost Pipe (or its fungus) directly digests dead rotting leaves in the soil',
          summary: 'Predicts Ghost Pipe carbon will match old decaying leaf litter and will NOT receive fresh labeled sugar from a neighboring green tree.',
          consistentWithInitialData: true,
        },
        {
          id: 'mycoheterotroph',
          label: 'Hypothesis B: Ghost Pipe taps mycorrhizal fungi that are drawing fresh sugars from nearby green trees',
          summary: 'Predicts labeling a nearby maple or spruce tree with ¹³CO₂/¹⁴CO₂ will send labeled carbon underground into the white Ghost Pipe within days.',
          consistentWithInitialData: true,
        },
        {
          id: 'sun-moon',
          label: 'Hypothesis C: Ghost Pipe performs invisible moonlight photosynthesis using white pigments',
          summary: 'Contradicted by gas-exchange measurements showing net CO₂ release in all light conditions and lack of functional photosynthetic genes.',
          consistentWithInitialData: false,
        },
      ],
      followUpObservations: [
        {
          id: 'tree-tracer',
          label: 'Feed ¹⁴CO₂ gas to a neighboring green canopy tree while bagging Ghost Pipe off from the air, then test Ghost Pipe tissues 5 days later',
          whatItMeasures: 'Direct carbon transfer from a living photosynthetic tree through underground fungal hyphae into Ghost Pipe.',
          observedOutcome: 'Strong radioactive ¹⁴C sugar signal appears in the underground fungal mantle and inside Ghost Pipe stems within days!',
          distinguishes: true,
          interpretation: 'Decisive! Björkman’s classic 1960 isotope experiment proved Ghost Pipe is a mycoheterotroph—an indirect parasite on nearby photosynthetic trees via Russula fungi.',
        },
        {
          id: 'measure-height',
          label: 'Measure the stem height of 30 Ghost Pipe plants across the forest',
          whatItMeasures: 'Plant size distribution.',
          observedOutcome: 'Stems average 12–18 cm tall.',
          distinguishes: false,
          interpretation: 'Interesting field description, but height alone cannot tell whether the carbon came from rotting leaves or living trees.',
        },
        {
          id: 'check-seeds',
          label: 'Count how many tiny seeds each Ghost Pipe capsule produces',
          whatItMeasures: 'Reproductive output.',
          observedOutcome: 'Thousands of dust-like seeds with tiny reserves.',
          distinguishes: false,
          interpretation: 'Explains why Ghost Pipe seedlings desperately need a fungal partner immediately, but does not identify where the fungus gets its carbon.',
        },
      ],
      analogyLimit:
        'Calling Ghost Pipe a "cheater" in the "wood-wide web" is vivid shorthand, yet plants and fungi have no conscious intentions—natural selection simply favored lineages that lost costly photosynthesis where forest floors are dark and host fungi are abundant.',
    },
    explainTitle: 'Hidden Underground Pipelines of Carbon',
    explainPrompt:
      'Applying the exact ¹³C/¹⁴C tracing tool from Lesson B2.2 to a woodland mystery reveals an entire unseen economy beneath forest soil: mycorrhizal fungi trade soil phosphorus and nitrogen to trees for ~10–20% of the trees’ photosynthetic sugar.',
    formulaEquation: 'Air CO₂ → Canopy Tree Leaf → Phloem Sap → Mycorrhizal Fungus → Ghost Pipe',
    formulaCaption: 'Four-step carbon transfer chain discovered by isotope pulse-chase experiments in living forests.',
    workedExample: {
      title: 'Tracing Carbon Trophic Steps to Ghost Pipe',
      problem: 'If a sugar maple fixes ¹³CO₂ into sucrose on Monday morning, how many biological membranes or interfaces must that carbon cross to build a Ghost Pipe flower?',
      steps: [
        { expression: 'Maple chloroplast → phloem → root tip → Russula fungal hypha', explanation: 'The tree exports sucrose to its mycorrhizal fungal partner in exchange for soil minerals.' },
        { expression: 'Russula fungal hypha → specialized peg → Ghost Pipe root cell', explanation: 'Ghost Pipe taps the fungal network without returning photosynthetic sugar—a strategy called mycoheterotrophy.' },
      ],
      takeaway: 'Every non-photosynthetic organism in a forest—from white Ghost Pipe to bracket fungi to robins—still traces its organic carbon back to photosynthetic primary producers.',
    },
    professorNoteTitle: 'Why Isotopes Beat Pure Observation in Soil Ecology',
    professorNoteFormula: 'δ¹³C = [ (¹³C/¹²C)_sample / (¹³C/¹²C)_standard − 1 ] × 1000 ‰',
    professorNoteBody:
      'Soil is opaque and packed with both saprotrophic (decomposer) and ectomycorrhizal (tree-symbiotic) fungi intertwined at micrometer scales. Stable carbon (δ¹³C) and nitrogen (δ¹⁵N) isotope signatures, combined with Björkman’s historic ¹⁴CO₂ canopy pulse-chase experiments, allow ecologists to separate fungal carbon sourced from living trees from carbon decomposed out of aged leaf litter.',
    professorNoteValidity:
      'Mycoheterotrophy applies to ~400+ flowering plant species (including Monotropa and coralroot orchids); most green woodland plants remain primarily autotrophic.',
    quizTitle: 'Predict What Happens After Clear-Cutting Canopy Trees',
    quizPrompt: 'If every mature living tree within 50 meters of a Ghost Pipe patch is cut down (leaving dead stumps and plenty of rotting leaves on the ground), what happens to the Ghost Pipe population over the next two years?',
    quizQuestion: 'Which prediction best matches what isotope tracing established about Ghost Pipe?',
    quizOptions: [
      {
        id: 'thrive-light',
        label: 'Ghost Pipe thrives and grows twice as tall because it finally receives direct sunlight',
        isCorrect: false,
        feedback: 'Ghost Pipe lacks chlorophyll and functional photosystems, so direct sunlight cannot power carbon fixation and actually dries out its delicate shade-adapted shoots.',
      },
      {
        id: 'vanish',
        label: 'Ghost Pipe collapses because its host mycorrhizal fungi lose their living tree sugar supply',
        isCorrect: true,
        feedback: 'Correct. Because its partner fungi depend on living tree roots rather than rotting leaves, killing the host trees cuts off Ghost Pipe’s carbon pipeline.',
      },
      {
        id: 'eat-stumps',
        label: 'Ghost Pipe sprouts roots directly into dead logs and turns into a bracket fungus',
        isCorrect: false,
        feedback: 'Ghost Pipe is a flowering plant (family Ericaceae), not a fungus, and relies specifically on living ectomycorrhizal Russulaceae partners.',
      },
      {
        id: 'turn-green',
        label: 'Exposure to sunlight restores lost chlorophyll genes inside Ghost Pipe within a week',
        isCorrect: false,
        feedback: 'Many core photosynthetic genes have been permanently deleted or mutated into pseudogenes in Monotropa’s plastid genome.',
      },
    ],
    howWeKnow: {
      dataKind: 'direct-measurement',
      dataLabel: '¹⁴CO₂ Pulse-Chase & Stable Isotope Ecology',
      whatItEstablishes: 'Björkman (1960) radiotracer experiments and modern DNA sequencing of root fungi prove Monotropa uniflora draws photosynthetic carbon exclusively through Russulaceae fungi linked to living host trees.',
      whatRemainsUncertain: 'How much carbon moves reciprocally between green trees via shared mycorrhizal networks under natural field conditions remains actively debated.',
      analogyLimit: 'Avoid imagining mycorrhizal networks as benevolent "internet cables"—fungi regulate nutrient trade based on local chemical gradients and self-interest.',
      sources: [
        {
          citation: 'Björkman, E. (1960). Monotropa hypopitys L. — an epiparasite on tree roots.',
          institutionOrJournal: 'Physiologia Plantarum',
          url: 'https://onlinelibrary.wiley.com/doi/10.1111/j.1399-3054.1960.tb08034.x',
        },
        {
          citation: 'Bidartondo, M. I. (2005). The evolutionary ecology of myco-heterotrophy.',
          institutionOrJournal: 'New Phytologist',
          url: 'https://nph.onlinelibrary.wiley.com/doi/10.1111/j.1469-8137.2005.01429.x',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Woodland Mycorrhizal Webs',
        bridgeTitle: 'Hidden Symbiosis Under Every Forest Footstep',
        explanation: 'In Unit 8 we explore how the same fungal networks shape competition, mutualism, and community biodiversity.',
        targetLessonId: 'bio-c-8-3',
      },
    ],
  }),

  buildBiologyLesson({
    id: 'bio-c-2-5',
    unitId: 'bio-u2',
    courseCode: 'B2.5',
    badgeLabel: 'Daily-Life Observation',
    title: 'Everyday Lens: Rising Bread Dough & Warm Compost',
    subtitle: 'Watching yeast fermentation and microbial respiration turn invisible energy transfers into gas bubbles and heat',
    durationMinutes: 14,
    difficulty: 'Foundational',
    standardsTag: 'NGSS HS-LS1-7 · Fermentation & Respiration',
    centralQuestion: 'Why does a bowl of warm bread dough double in volume inside an hour—and why does a pile of damp autumn leaves steam on a chilly morning?',
    interactionSummary: 'Compare yeast gas production across sugar and temperature replicates to separate anaerobic fermentation from aerobic microbial heat release.',
    observableOutcome: 'Explain bread rise and compost heat from cellular respiration and fermentation equations, recognizing the ATP trade-off when oxygen is scarce.',
    prerequisiteIds: ['bio-c-2-1', 'bio-c-2-3'],
    prerequisites: ['Enzymes, ATP, and cellular respiration (B2.1–B2.3)'],
    learningObjectives: [
      'Compare CO₂ production by baker’s yeast (Saccharomyces cerevisiae) with sugar, without sugar, and after boiling',
      'Explain why anaerobic fermentation yields ~2 ATP per glucose versus ~30–32 ATP with oxygen, while still regenerating NAD⁺',
      'Connect steaming compost piles directly to waste heat released during microbial aerobic respiration',
    ],
    investigateTitle: 'Measure Baker’s Yeast Gas Production Across Controls',
    investigatePrompt:
      'Baker’s yeast is a living single-celled fungus. Four sets of 5 sealed test flasks receive warm water and yeast under different conditions—including a boiled-yeast control and a no-sugar control. Predict which flasks inflate their gas traps fastest!',
    investigateCallout:
      'Every pocket inside a slice of sourdough or sandwich bread is a fossilized bubble of CO₂ exhaled by millions of fermenting yeast cells—and the boiled control proves living enzymes are doing the work.',
    investigateWidget: {
      type: 'bio-trial-experiment',
      visualKind: 'enzyme-atp-svg',
      experimentTitle: 'Baker’s Yeast CO₂ Evolution Across 4 Experimental Controls (30 min)',
      dataKind: 'simulated-model',
      dataSourceNote: 'Simulated respirometry data calibrated to standard S. cerevisiae fermentation assays (n = 5 flasks per group, 35 °C bath, 30 min).',
      question: 'Which treatment produces the highest volume of CO₂ gas bubbles over 30 minutes?',
      predictionOptions: [
        {
          id: 'warm-sugar',
          label: 'Live yeast + glucose at 35 °C produces abundant CO₂, while boiled yeast + glucose stays near zero',
          isSupported: true,
          feedback: 'Supported! Live yeast enzymes rapidly ferment glucose into ethanol + CO₂ at 35 °C, whereas boiling denatures the enzymes and confirms sugar alone does not fizz.',
        },
        {
          id: 'boiled-fast',
          label: 'Boiled yeast + glucose produces the most gas because hotter temperatures always speed up biological reactions',
          isSupported: false,
          feedback: 'At 100 °C, yeast enzymes denature permanently and membranes rupture, dropping biological CO₂ output to zero.',
        },
        {
          id: 'no-sugar',
          label: 'Live yeast in plain warm water produces the same CO₂ as yeast with sugar because yeast breathes air directly',
          isSupported: false,
          feedback: 'Without an organic carbon substrate like glucose, yeast can only trickle along on tiny internal glycogen reserves.',
        },
      ],
      metricLabel: 'CO₂ Gas Collected in 30 min',
      unit: 'mL',
      treatments: [
        {
          id: 'boiled-ctrl',
          label: 'Boiled Yeast + 5% Glucose (Negative Control)',
          isControl: true,
          setupSummary: 'Yeast boiled 5 min before cooling to 35 °C and adding glucose.',
          replicates: [0.0, 0.2, 0.1, 0.0, 0.1],
          unit: 'mL',
          modelPrediction: 0.1,
          interpretation: 'Rules out spontaneous chemical fizzing; intact living enzymes are required.',
        },
        {
          id: 'no-sugar-ctrl',
          label: 'Live Yeast + Plain Water (No-Substrate Control)',
          setupSummary: 'Living yeast at 35 °C with zero added sugar.',
          replicates: [1.4, 1.8, 1.2, 1.6, 1.5],
          unit: 'mL',
          modelPrediction: 1.5,
          interpretation: 'Tiny trickle from internal stored reserves—cannot sustain dough rise.',
        },
        {
          id: 'cold-sugar',
          label: 'Live Yeast + 5% Glucose at 8 °C (Fridge)',
          setupSummary: 'Living yeast with plenty of glucose chilled in a refrigerator.',
          replicates: [4.2, 5.1, 4.6, 4.9, 4.7],
          unit: 'mL',
          modelPrediction: 4.7,
          interpretation: 'Slower molecular collisions cut catalytic rate ~7×—explaining why bakers chill dough overnight for slow flavor development.',
        },
        {
          id: 'warm-sugar',
          label: 'Live Yeast + 5% Glucose at 35 °C (Warm Proof)',
          setupSummary: 'Optimal proofing warmth with abundant glucose.',
          replicates: [31.5, 34.2, 32.8, 35.1, 33.4],
          unit: 'mL',
          modelPrediction: 33.4,
          interpretation: 'Vigorous glycolysis and ethanol fermentation release steady CO₂ bubbles that stretch gluten dough.',
        },
      ],
      revisionPrompt:
        'Why does a deep damp compost heap reach 55–65 °C inside without any fire or sunlight? Connect the ~60% of glucose energy NOT captured as ATP to what your hand feels above a warm compost pile.',
      analogyLimit:
        'Fermentation is often called "inefficient" because it nets 2 ATP per glucose instead of ~30, yet in sugar-rich, low-oxygen dough it runs much faster per unit enzyme mass and keeps glycolysis alive by recycling NAD⁺.',
    },
    explainTitle: 'Fermentation Bubbles and Respiratory Waste Heat',
    explainPrompt:
      'Whether in a mixing bowl or a forest compost heap, living microbes obey the second law of thermodynamics: every ATP-making step leaks a fraction of chemical energy as heat.',
    formulaEquation: 'C₆H₁₂O₆ → 2 C₂H₅OH (ethanol) + 2 CO₂ (gas) + 2 ATP + heat',
    formulaCaption: 'Alcoholic fermentation in baker’s yeast trades lower ATP yield per glucose for rapid survival without oxygen.',
    workedExample: {
      title: 'Why Compost Piles Steam on Frosty Mornings',
      problem: 'Aerobic bacteria and fungi capture ~38% of glucose’s free energy in ATP. What becomes of the remaining ~62% inside a big insulated pile of damp autumn leaves?',
      steps: [
        { expression: 'Heat fraction ≈ 100% − 38% = 62% of oxidized chemical energy', explanation: 'Thermodynamic inefficiency releases continuous thermal energy into the moist pile.' },
        { expression: 'Large pile = low surface-area-to-volume ratio → heat traps inside', explanation: 'Just like large cells in Unit 1, a big mound loses heat slowly from its surface, driving core temperatures to 55–65 °C.' },
      ],
      takeaway: 'Every steaming compost mound is visible proof that decomposers are oxidizing leaf sugars into CO₂ and heat.',
    },
    professorNoteTitle: 'Why Yeast Ferments Even Around Oxygen (Crabtree Effect)',
    professorNoteFormula: 'NADH + acetaldehyde + H⁺ → NAD⁺ + ethanol',
    professorNoteBody:
      'The chemical bottleneck of anaerobic glycolysis is regenerating oxidized NAD⁺ so glyceraldehyde-3-phosphate dehydrogenase does not stall. Yeast solves this by decarboxylating pyruvate (releasing bread-raising CO₂) and reducing acetaldehyde to ethanol; vertebrate muscles instead reduce pyruvate to lactate. Remarkably, at high sugar concentrations baker’s yeast ferments even when oxygen is available—a competitive strategy (the Crabtree effect) that converts sugar quickly into antiseptic ethanol.',
    professorNoteValidity:
      'Optimal fermentation near 30–37 °C applies to mesophilic S. cerevisiae; thermophilic compost bacteria thrive up to ~65 °C using heat-stabilized enzymes.',
    quizTitle: 'Diagnose a Flat Loaf of Bread',
    quizPrompt: 'A baker mixes yeast with boiling water (95 °C) instead of lukewarm water (35 °C) before stirring in flour and sugar. After two hours, the dough has not risen a single millimeter.',
    quizQuestion: 'Which biological explanation matches the experimental controls you just analyzed?',
    quizOptions: [
      {
        id: 'denatured',
        label: 'The 95 °C water denatured the yeast’s glycolytic and fermentation enzymes, killing the cells before they could produce CO₂',
        isCorrect: true,
        feedback: 'Correct. Just like the boiled negative control flask (0.1 mL CO₂), heat-killed yeast cannot catalyze sugar breakdown into CO₂ bubbles.',
      },
      {
        id: 'oxygen-boiled',
        label: 'Boiling removed dissolved oxygen, and yeast cannot release CO₂ without oxygen',
        isCorrect: false,
        feedback: 'Alcoholic fermentation is anaerobic and generates abundant CO₂ precisely when oxygen is scarce.',
      },
      {
        id: 'sugar-destroyed',
        label: 'Hot water broke glucose molecules into solid cellulose so yeast could not eat them',
        isCorrect: false,
        feedback: 'Glucose dissolves cleanly in hot water without turning into cellulose; the heat damaged the living yeast cells.',
      },
      {
        id: 'cold-needed',
        label: 'Yeast only produces CO₂ below 10 °C',
        isCorrect: false,
        feedback: 'The 8 °C chilled replicate produced 7× less CO₂ than the 35 °C warm treatment.',
      },
    ],
    howWeKnow: {
      dataKind: 'simulated-model',
      dataLabel: 'Classical Pasteur Fermentation & Modern Respirometry',
      whatItEstablishes: 'Louis Pasteur’s sterile-control experiments and modern gas chromatography confirm that yeast fermentation requires living enzymatic cells and stoichiometrically yields ethanol and CO₂.',
      whatRemainsUncertain: 'Fine-scale ecological trade-offs driving aerobic fermentation (Crabtree/Warburg effects) across wild yeast strains and cancer cells remain active research areas.',
      analogyLimit: 'Baking kills yeast and drives off ethanol in the oven—so bread texture records past microbial metabolism rather than ongoing respiration.',
      sources: [
        {
          citation: 'Barnett, J. A. (2003). Beginnings of microbiology and biochemistry: the contribution of yeast research.',
          institutionOrJournal: 'Microbiology / PubMed',
          url: 'https://pubmed.ncbi.nlm.nih.gov/12634325/',
        },
        {
          citation: 'Pfeiffer, T. & Morley, A. (2014). An evolutionary perspective on the Crabtree effect.',
          institutionOrJournal: 'Frontiers in Molecular Biosciences',
          url: 'https://www.frontiersin.org/articles/10.3389/fmolb.2014.00017/full',
        },
      ],
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Sourdough Bread Across Scales',
        bridgeTitle: 'From Neolithic Grain to Kitchen Bubbles',
        explanation: 'Humans domesticated this exact yeast fermentation pathway thousands of years ago to turn wild grass seeds into leavened bread.',
        targetLessonId: 'bh-c-8-5',
      },
    ],
  }),
];
