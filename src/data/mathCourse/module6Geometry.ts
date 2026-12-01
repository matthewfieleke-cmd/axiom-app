import { buildMathCourseLesson } from './lessonFactory';
import type { Lesson } from '../../types/curriculum';

export const MODULE_6_LESSONS: Lesson[] = [
  // M6.1
  buildMathCourseLesson({
    id: 'math-c-6-1',
    courseCode: 'M6.1',
    unitId: 'math-m6',
    title: 'Measurement, Units, and Precision',
    centralQuestion: 'Why is every physical measurement an interval rather than an infinitely exact number?',
    observableOutcome: 'Select appropriate 1D, 2D, and 3D measurement units and interpret instrument precision and rounding error.',
    interactionSummary: 'Inspect ruler tick marks and see how precision narrows the uncertainty interval around a measured length.',
    prerequisiteIds: ['math-c-1-5', 'math-c-3-8'],
    prerequisites: ['Rounding & estimation', 'Unit conversions'],
    standardsTag: 'CCSS HSN-Q.A.3',
    tryFirst: {
      title: 'Two Rulers, One Pencil',
      prompt: 'A pencil is measured as 14 cm on a ruler marked only in whole centimeters. What is the widest range of true lengths that round to 14 cm?',
      quiz: {
        prompt: 'Range of true lengths rounding to 14 cm:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '13.5 cm to 14.5 cm (±0.5 cm)',
            isCorrect: true,
            feedback: 'Yes! Half the smallest ruler tick (0.5 cm) is the natural precision margin around 14 cm.',
          },
          {
            id: 'b',
            label: 'Exactly 14.000 cm',
            isCorrect: false,
            feedback: 'A ruler marked only in whole centimeters cannot distinguish 13.8 cm from 14.2 cm.',
          },
          {
            id: 'c',
            label: '13 cm to 15 cm (±1 cm)',
            isCorrect: false,
            feedback: '13.2 cm would clearly be closer to the 13 cm mark than the 14 cm mark.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Zoom In on Measurement Precision',
      prompt: 'Move the marker on the scale and notice how rounding to the nearest whole unit compresses an entire interval into one reported reading.',
      widget: {
        type: 'math-number-line',
        mode: 'round',
        min: 10,
        max: 20,
        step: 0.1,
        initialValue: 14.3,
        roundTo: 1,
        unitLabel: 'cm',
        promptHint: 'Test 13.5, 14.0, and 14.4—all three report as 14 cm at 1 cm resolution.',
      },
    },
    whyItWorks: {
      title: 'Dimensions Must Match What You Measure',
      prompt: 'Length counts 1D segments (m), area counts 2D squares (m²), and volume counts 3D cubes (m³). Every instrument reports to a finite tick size—meaning 14.0 cm carries 10 times tighter precision than 14 cm.',
      formulaReveal: {
        equation: '1D: m   |   2D: m²   |   3D: m³     (uncertainty ≈ ±½ tick)',
        caption: 'Units tell you the dimension; digits tell you the precision.',
      },
      workedExample: {
        title: 'Why 1 m² Is NOT 100 cm²',
        problem: 'Convert 1 square meter (1 m²) into square centimeters (cm²).',
        steps: [
          { expression: '1 m = 100 cm', explanation: 'Each side of a 1 m × 1 m square is 100 cm long.' },
          { expression: '1 m² = (100 cm) × (100 cm) = 10,000 cm²', explanation: 'Both length and width convert by 100!' },
        ],
        takeaway: 'When converting area, square the length factor; when converting volume, cube it.',
      },
      goDeeper: {
        title: 'Significant Figures in Science',
        formula: '14 cm (2 sig figs)  vs.  14.00 cm (4 sig figs)',
        body: 'In lab reports, trailing zeros after a decimal promise that the measuring instrument actually resolved hundredths of a centimeter.',
      },
    },
    yourTurn: {
      title: 'Square Unit Conversion',
      prompt: 'A tile is 1 ft × 1 ft (1 ft²). Since 1 ft = 12 in, how many square inches equal 1 ft²?',
      mathInput: {
        prompt: '1 ft² in square inches:',
        placeholder: 'e.g. 144',
        unitSuffix: 'in²',
        acceptedAnswers: ['144'],
        misconceptions: [
          { match: '12', feedback: '12 is the conversion for 1D length (1 ft = 12 in). A 1 ft square is 12 in wide AND 12 in tall!' },
          { match: '24', feedback: 'Multiply 12 × 12 rather than adding 12 + 12.' },
        ],
        hint: 'Picture a 12 in by 12 in grid of 1-inch squares.',
        fallbackFeedback: '12 × 12 = 144 square inches.',
        successFeedback: '144 in²! Area conversions always square the linear factor.',
      },
    },
    applyIt: {
      title: 'Greatest Possible Perimeter',
      prompt: 'Each side of a square is measured as 5 cm to the nearest centimeter (so the true side could be up to 5.5 cm). What is the upper bound on the square’s perimeter?',
      mathInput: {
        prompt: 'Upper bound on perimeter:',
        placeholder: 'e.g. 22',
        unitSuffix: 'cm',
        acceptedAnswers: ['22'],
        misconceptions: [
          { match: '20.5', feedback: 'Every one of the 4 sides can be up to 0.5 cm longer, so the total error multiplies by 4!' },
          { match: '20', feedback: '20 cm uses the nominal 5 cm side; use the 5.5 cm upper bound.' },
        ],
        hint: 'Multiply 4 × 5.5 cm.',
        fallbackFeedback: '4 sides × 5.5 cm = 22 cm.',
        successFeedback: '22 cm! Measurement uncertainties propagate through every calculation you perform.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Experimental Uncertainty & Error Bars',
        bridgeTitle: 'Why Measurements Always Carry ± Bounds',
        explanation: 'Every scientific discovery checks whether an effect exceeds the precision limits of the instruments.',
      },
    ],
  }),

  // M6.2
  buildMathCourseLesson({
    id: 'math-c-6-2',
    courseCode: 'M6.2',
    unitId: 'math-m6',
    title: 'Angles as Turns: Lines and Triangles',
    centralQuestion: 'Why do the three interior angles of every flat triangle always add up to 180°?',
    observableOutcome: 'Find missing angles using straight lines (180°), full turns (360°), parallel lines, and the triangle angle-sum property.',
    interactionSummary: 'Rotate a ray on a protractor-like angle lab to see supplementary pairs and triangle angle sums lock to 180°.',
    prerequisiteIds: ['math-c-6-1', 'math-c-5-6'],
    prerequisites: ['Measurement', 'Solving one-step equations'],
    standardsTag: 'CCSS 7.G.B.5 · 8.G.A.5',
    tryFirst: {
      title: 'Angles Along a Straight Line',
      prompt: 'Two angles sit side-by-side along a straight line. One measures 65°. What must the other measure?',
      quiz: {
        prompt: 'Supplementary partner of 65°:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '25°',
            isCorrect: false,
            feedback: '25° + 65° = 90° (a right angle). A straight line is a half-turn: 180°.',
          },
          {
            id: 'b',
            label: '115°',
            isCorrect: true,
            feedback: 'Right! A straight line is 180°, so 180° − 65° = 115°. They are supplementary.',
          },
          {
            id: 'c',
            label: '295°',
            isCorrect: false,
            feedback: '295° + 65° = 360° (a full circle), whereas a straight line is half a circle (180°).',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Turn the Angle and Watch Its Partner',
      prompt: 'Adjust the angle slider and observe how the angle and its supplement always sum to 180°—a straight line.',
      widget: {
        type: 'math-geometry-lab',
        mode: 'angles',
        initialAngle: 65,
        promptHint: 'Notice right angles at 90°, acute (<90°), obtuse (>90°), and straight (180°).',
      },
    },
    whyItWorks: {
      title: 'Parallel Line Proof of 180°',
      prompt: 'Draw a line through the top vertex of any triangle parallel to its base. Alternate interior angles copy the two base angles right next to the top angle. Together all three angles form one straight line—so they MUST total 180°!',
      formulaReveal: {
        equation: 'α + β + γ = 180°',
        caption: 'True for every triangle on a flat (Euclidean) plane.',
      },
      workedExample: {
        title: 'Solving for an Unknown Triangle Angle',
        problem: 'A triangle has angles 42°, 73°, and x. Find x.',
        steps: [
          { expression: '42 + 73 + x = 180', explanation: 'All three interior angles sum to 180°.' },
          { expression: '115 + x = 180  ⇒  x = 65°', explanation: 'Subtract 115° from 180°.' },
        ],
        takeaway: 'Every angle puzzle chains together 90° (right), 180° (straight/triangle), and 360° (full turn).',
      },
      goDeeper: {
        title: 'Curved Surfaces Break 180°!',
        formula: 'On a sphere: α + β + γ > 180°',
        body: 'Walk from the North Pole to the Equator, turn 90° east for a quarter of the globe, and turn 90° north back to the pole: you made a triangle with THREE 90° angles (270°)!',
      },
    },
    yourTurn: {
      title: 'Missing Angle in a Right Triangle',
      prompt: 'A right triangle has one 90° angle and one 34° angle. What is the third angle (in degrees)?',
      mathInput: {
        prompt: 'Third angle:',
        placeholder: 'e.g. 56',
        unitSuffix: '°',
        acceptedAnswers: ['56'],
        misconceptions: [
          { match: '146', feedback: '146° is 180° − 34°, forgetting to subtract the 90° right angle too.' },
        ],
        hint: 'In any right triangle, the two acute angles add up to 90°.',
        fallbackFeedback: '180 − 90 − 34 = 56°.',
        successFeedback: '56°! Because one angle already uses 90°, the other two are always complementary (sum to 90°).',
      },
    },
    applyIt: {
      title: 'Isosceles Roof Truss',
      prompt: 'A symmetric roof truss is an isosceles triangle whose two equal base angles are each 38°. What is the peak (top) angle?',
      mathInput: {
        prompt: 'Peak angle:',
        placeholder: 'e.g. 104',
        unitSuffix: '°',
        acceptedAnswers: ['104'],
        misconceptions: [
          { match: '142', feedback: 'There are TWO base angles of 38° (total 76°), not just one.' },
        ],
        hint: 'Subtract both 38° base angles from 180°.',
        fallbackFeedback: '180 − 38 − 38 = 104°.',
        successFeedback: '104°! Symmetry doubles the information you get from a single measurement.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Vectors & Orbital Geometry',
        bridgeTitle: 'Angles Set Direction in Space',
        explanation: 'Launch angles, reflection of light, and bridge truss forces all depend on exact angle relationships.',
      },
    ],
  }),

  // M6.3
  buildMathCourseLesson({
    id: 'math-c-6-3',
    courseCode: 'M6.3',
    unitId: 'math-m6',
    title: 'Polygons, Circles, and Structural Properties',
    centralQuestion: 'How does splitting any polygon into triangles unlock its interior angle sum?',
    observableOutcome: 'Classify polygons by side/angle properties and compute interior angle sums of any n-sided polygon using (n − 2) × 180°.',
    interactionSummary: 'Explore polygon angles and see how each extra side adds one more 180° triangle.',
    prerequisiteIds: ['math-c-6-2'],
    prerequisites: ['Triangle angle sum = 180°'],
    standardsTag: 'CCSS 4.G.A.2 · HSG-CO.C.11',
    tryFirst: {
      title: 'Four Sides = Two Triangles',
      prompt: 'Draw one diagonal across any quadrilateral (4-sided polygon). It splits into 2 triangles. What must the 4 interior angles of ANY quadrilateral add up to?',
      quiz: {
        prompt: 'Interior angle sum of any quadrilateral:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '180°',
            isCorrect: false,
            feedback: '180° is one triangle. A quadrilateral splits into two triangles!',
          },
          {
            id: 'b',
            label: '360°',
            isCorrect: true,
            feedback: 'Yes! 2 × 180° = 360°—not just for rectangles, but for every quadrilateral.',
          },
          {
            id: 'c',
            label: 'It depends on whether it is a square or kite',
            isCorrect: false,
            feedback: 'Every quadrilateral decomposes into two triangles, so the sum is always 360°.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Test Regular Polygon Angles',
      prompt: 'Inspect how angle measures change as you move from triangles (60° each) to squares (90°) to hexagons (120°).',
      widget: {
        type: 'math-geometry-lab',
        mode: 'angles',
        initialAngle: 120,
        promptHint: 'Notice 120° × 3 = 360°—that is why regular hexagons tile a floor with zero gaps!',
      },
    },
    whyItWorks: {
      title: 'Triangulation Builds Every Polygon',
      prompt: 'From one corner of an n-sided polygon, diagonals partition it into exactly (n − 2) triangles. Since each triangle holds 180°, the total interior angle sum is always (n − 2) × 180°.',
      formulaReveal: {
        equation: 'Sum of interior angles = (n − 2) × 180°',
        caption: 'Each new side adds one more triangle (another 180°).',
      },
      workedExample: {
        title: 'One Corner of a Regular Hexagon',
        problem: 'Find each interior angle of a regular 6-sided hexagon (like a honeycomb cell).',
        steps: [
          { expression: 'Total sum = (6 − 2) × 180° = 720°', explanation: 'A hexagon splits into 4 triangles.' },
          { expression: 'Each angle = 720° ÷ 6 = 120°', explanation: 'All 6 angles are equal in a regular polygon.' },
        ],
        takeaway: 'Breaking complex shapes into triangles is one of geometry’s most powerful strategies.',
      },
      goDeeper: {
        title: 'Why Only 3 Regular Polygons Tile the Plane',
        formula: '360° ÷ 60° = 6,  360° ÷ 90° = 4,  360° ÷ 120° = 3',
        body: 'For identical regular polygons to meet around a point with no gap, their corner angle must divide 360° evenly. Only triangles (60°), squares (90°), and hexagons (120°) work!',
      },
    },
    yourTurn: {
      title: 'Angle Sum of a Pentagon',
      prompt: 'What is the sum of the 5 interior angles of any pentagon (n = 5)?',
      mathInput: {
        prompt: 'Interior angle sum:',
        placeholder: 'e.g. 540',
        unitSuffix: '°',
        acceptedAnswers: ['540'],
        misconceptions: [
          { match: '900', feedback: '900° is 5 × 180°. A pentagon splits into (5 − 2) = 3 triangles, not 5.' },
        ],
        hint: 'Compute (5 − 2) × 180°.',
        fallbackFeedback: '3 × 180° = 540°.',
        successFeedback: '540°! That means each corner of a regular pentagon is 540° ÷ 5 = 108°.',
      },
    },
    applyIt: {
      title: 'Stop Sign Corner Angle',
      prompt: 'A standard stop sign is a regular octagon (n = 8 equal sides and 8 equal angles). What is the measure of one interior angle?',
      mathInput: {
        prompt: 'One interior angle of a regular octagon:',
        placeholder: 'e.g. 135',
        unitSuffix: '°',
        acceptedAnswers: ['135'],
        misconceptions: [
          { match: '1080', feedback: '1,080° is the sum of ALL 8 angles. Divide by 8 to find a single corner.' },
        ],
        hint: 'Find (8 − 2) × 180° = 1080°, then divide by 8.',
        fallbackFeedback: '1080 ÷ 8 = 135°.',
        successFeedback: '135°! Or even faster: each exterior turn is 360° ÷ 8 = 45°, so interior = 180° − 45° = 135°.',
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Hexagonal Ice & Carbon Rings',
        bridgeTitle: '120° Angles in Honeycombs and Graphene',
        explanation: 'Water ice and benzene/graphene sheets form hexagonal rings because bond angles lock cleanly into 120° geometry.',
        targetLessonId: 'exp-chem-ice-floats',
      },
    ],
  }),

  // M6.4
  buildMathCourseLesson({
    id: 'math-c-6-4',
    courseCode: 'M6.4',
    unitId: 'math-m6',
    title: 'Symmetry, Reflections, and Rigid Transformations',
    centralQuestion: 'What stays unchanged when you slide, flip, or rotate a figure in the plane?',
    observableOutcome: 'Predict coordinates under reflections, translations, and rotations, and identify line and rotational symmetry.',
    interactionSummary: 'Toggle reflection axes and rotations on an interactive shape to see invariant side lengths and angles.',
    prerequisiteIds: ['math-c-5-9', 'math-c-6-2'],
    prerequisites: ['Coordinate plane', 'Angles as turns'],
    standardsTag: 'CCSS 8.G.A.1 · 8.G.A.3',
    tryFirst: {
      title: 'Mirror Across the y-Axis',
      prompt: 'You reflect the point (3, 5) across the vertical y-axis (like folding a page along the y-axis). Where does it land?',
      quiz: {
        prompt: 'Image of (3, 5) across the y-axis:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '(−3, 5)',
            isCorrect: true,
            feedback: 'Yes! Flipping horizontally across the y-axis negates x while keeping the height y unchanged.',
          },
          {
            id: 'b',
            label: '(3, −5)',
            isCorrect: false,
            feedback: '(3, −5) flips vertically across the x-axis. Reflecting across the vertical y-axis flips left-to-right.',
          },
          {
            id: 'c',
            label: '(−3, −5)',
            isCorrect: false,
            feedback: 'Negating both coordinates is a 180° rotation about the origin, not a single reflection.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Test Rigid Motions & Symmetry',
      prompt: 'Explore reflections and rotations. Notice that every rigid transformation preserves lengths and angles—producing a congruent figure.',
      widget: {
        type: 'math-geometry-lab',
        mode: 'symmetry',
        initialAngle: 90,
        promptHint: 'Compare line symmetry (mirror flip) with rotational symmetry (turn onto itself).',
      },
    },
    whyItWorks: {
      title: 'Rigid Motions Define Congruence',
      prompt: 'Translations (slides), reflections (flips), and rotations (turns) never stretch or distort a shape. Two figures are congruent precisely when a sequence of rigid motions maps one exactly onto the other.',
      formulaReveal: {
        equation: 'Across y-axis: (x, y) → (−x, y)   |   Across x-axis: (x, y) → (x, −y)',
        caption: 'Coordinate rules make reflections and translations exact.',
      },
      workedExample: {
        title: 'Translating a Triangle',
        problem: 'Translate vertex (−2, 4) by 5 units right and 3 units down.',
        steps: [
          { expression: 'x′ = −2 + 5 = 3', explanation: 'Right adds to x.' },
          { expression: 'y′ = 4 − 3 = 1', explanation: 'Down subtracts from y.' },
          { expression: 'New point: (3, 1)', explanation: 'Every vertex shifts by the same (+5, −3) vector.' },
        ],
        takeaway: 'Symmetry is simply a rigid motion that maps a shape back onto itself.',
      },
      goDeeper: {
        title: 'Why Two Reflections Make a Rotation',
        formula: 'Reflect across line 1, then line 2 at angle θ  ⇒  rotate by 2θ',
        body: 'In 2D, every rigid motion is built from at most three reflections! A kaleidoscope reflects across two mirrors at 60° to create 120° rotational symmetry.',
      },
    },
    yourTurn: {
      title: 'Lines of Symmetry of a Square',
      prompt: 'How many distinct lines of mirror symmetry does a square have?',
      mathInput: {
        prompt: 'Lines of symmetry:',
        placeholder: 'e.g. 4',
        acceptedAnswers: ['4'],
        misconceptions: [
          { match: '2', feedback: 'Don’t forget the two diagonal fold lines in addition to the horizontal and vertical midlines!' },
        ],
        hint: 'Count vertical, horizontal, and both diagonals.',
        fallbackFeedback: '1 vertical + 1 horizontal + 2 diagonals = 4.',
        successFeedback: '4 lines of symmetry! A non-square rectangle only has 2 because its diagonals don’t match corners when folded.',
      },
    },
    applyIt: {
      title: '180° Rotation About the Origin',
      prompt: 'A robotic arm rotates a part at (4, −7) by 180° around the origin (0, 0), negating both coordinates. What is the new y-coordinate?',
      mathInput: {
        prompt: 'New y-coordinate:',
        placeholder: 'e.g. 7',
        acceptedAnswers: ['7', '+7'],
        misconceptions: [
          { match: '-4', feedback: '−4 is the new x-coordinate at (−4, 7). Check the y-coordinate!' },
        ],
        hint: '180° rotation maps (x, y) → (−x, −y).',
        fallbackFeedback: '−(−7) = +7, so the image is (−4, 7).',
        successFeedback: '+7 (at (−4, 7))! A 180° rotation sends every point directly across the origin.',
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Bilateral & Radial Body Plans',
        bridgeTitle: 'Symmetry in Evolution',
        explanation: 'Jellyfish display rotational symmetry for sensing all directions, while vertebrates evolved bilateral mirror symmetry for directed motion.',
      },
    ],
  }),

  // M6.5 — FEATURED BENCHMARK: Fixed-perimeter rectangle optimization
  buildMathCourseLesson({
    id: 'math-c-6-5',
    courseCode: 'M6.5',
    unitId: 'math-m6',
    title: 'Perimeter vs. Area: Fixed-Perimeter Optimization',
    centralQuestion: 'If you have a fixed length of fencing, why do different rectangles enclose wildly different areas—and which shape maximizes area?',
    observableOutcome: 'Distinguish perimeter from area and prove by exploration and symmetry that among rectangles of fixed perimeter, a square encloses the maximum area.',
    interactionSummary: 'Stretch a fixed-24 m rectangle from skinny to square and watch perimeter stay locked while area peaks at 6 × 6 = 36 m².',
    prerequisiteIds: ['math-c-6-1', 'math-c-1-6'],
    prerequisites: ['Length vs. area units', 'Multiplication'],
    standardsTag: 'CCSS 3.MD.D.8 · 7.G.B.6',
    tryFirst: {
      title: 'Same Fence, Same Garden?',
      prompt: 'You have exactly 24 meters of garden fencing to build a rectangular bed. Someone says: "Since the perimeter is fixed at 24 m, every rectangle you build has the same area." True or false?',
      quiz: {
        prompt: 'Compare a 1 m × 11 m bed and a 6 m × 6 m bed (both have perimeter 24 m):',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'True — fixed perimeter forces fixed area',
            isCorrect: false,
            feedback: 'Calculate both areas! 1 × 11 = 11 m², while 6 × 6 = 36 m²—more than triple the garden space from the exact same fence.',
          },
          {
            id: 'b',
            label: 'False — the 6 × 6 square encloses 36 m², over 3 times the 11 m² of the 1 × 11 strip',
            isCorrect: true,
            feedback: 'Right! Perimeter (1D boundary) and area (2D interior) are independent. Skinny shapes waste boundary length.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Stretch a Fixed-Perimeter Rectangle',
      prompt: 'Drag the width slider with perimeter locked at 24 m. Watch the height adjust automatically (h = 12 − w) and track where the area hits its peak!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'fixed-perimeter',
        perimeter: 24,
        initialWidth: 2,
        promptHint: 'Sweep width from 1 m to 11 m. Where does the area peak?',
      },
      insightCallout: 'Notice the symmetry: 2 × 10 and 10 × 2 give the same area (20 m²), and the peak sits dead center where width equals height (6 × 6 = 36 m²).',
    },
    whyItWorks: {
      title: 'Why the Square Wins',
      prompt: 'With perimeter P = 24, width + height stays fixed at 12. Write the sides as (6 − d) and (6 + d), where d is how far you stray from a square. Their area is (6 − d)(6 + d) = 36 − d². Since d² ≥ 0, moving away from a square ALWAYS subtracts area!',
      formulaReveal: {
        equation: 'Area = (6 − d)(6 + d) = 36 − d²  ≤  36',
        caption: 'Area peaks at d = 0 (width = height = 6), a perfect square.',
      },
      workedExample: {
        title: 'Testing Near the Peak',
        problem: 'Compare areas for perimeter 20 m (so w + h = 10).',
        steps: [
          { expression: 'w = 1, h = 9  →  Area = 9 m²', explanation: 'Very skinny: d = 4, Area = 25 − 16 = 9.' },
          { expression: 'w = 4, h = 6  →  Area = 24 m²', explanation: 'Almost square: d = 1, Area = 25 − 1 = 24.' },
          { expression: 'w = 5, h = 5  →  Area = 25 m²', explanation: 'Square: d = 0, maximum possible rectangular area.' },
        ],
        takeaway: 'Fixed perimeter does NOT fix area; compact shapes maximize area per unit boundary.',
      },
      goDeeper: {
        title: 'What If You Aren’t Restricted to Rectangles?',
        formula: 'Circle with P = 24 m  ⇒  r = 24/(2π)  ⇒  Area ≈ 45.84 m²',
        body: 'Allowing curved fences beats the square: a circle encloses ~45.8 m² with 24 m of fence—the isoperimetric theorem proves the circle maximizes area for any closed curve of fixed perimeter. That is why bubbles are round!',
      },
    },
    yourTurn: {
      title: 'Maximize a 40-Meter Enclosure',
      prompt: 'You have 40 meters of fencing to make a rectangular dog run. What is the maximum area (in m²) you can enclose?',
      mathInput: {
        prompt: 'Maximum area:',
        placeholder: 'e.g. 100',
        unitSuffix: 'm²',
        acceptedAnswers: ['100'],
        misconceptions: [
          { match: '400', feedback: '400 is 20 × 20, which would use 80 m of fencing! Divide 40 by 4 sides to get 10 m per side.' },
          { match: '1600', feedback: '40 is the total perimeter around all 4 sides, not the length of one side.' },
        ],
        hint: 'Split 40 m equally among 4 sides (10 m each), then multiply 10 × 10.',
        fallbackFeedback: 'A square with perimeter 40 m has side 10 m and area 10 × 10 = 100 m².',
        successFeedback: '100 m² (a 10 m × 10 m square)! Every other rectangle with 40 m perimeter encloses strictly less.',
      },
    },
    applyIt: {
      title: 'Fence Against a Barn Wall',
      prompt: 'Now suppose one long side of your rectangular garden is an existing brick wall, so your 24 m of fence only covers THREE sides (two ends of width w and one front side of length 24 − 2w). What is the area at w = 6 m?',
      mathInput: {
        prompt: 'Area when w = 6 m (3 fenced sides total 24 m):',
        placeholder: 'e.g. 72',
        unitSuffix: 'm²',
        acceptedAnswers: ['72'],
        misconceptions: [
          { match: '36', feedback: 'With the wall providing the 4th side free, two widths of 6 m leave 24 − 12 = 12 m for the front! Multiply 6 × 12.' },
        ],
        hint: 'Two ends take 2 × 6 = 12 m, leaving 12 m for the front side. Multiply 6 × 12.',
        fallbackFeedback: 'Width = 6 m, length = 12 m → 6 × 12 = 72 m².',
        successFeedback: '72 m²—double the 36 m² freestanding square! Reflecting across the wall creates a 12 × 12 virtual square.',
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Cell Surface-to-Volume & Heat Loss',
        bridgeTitle: 'Why Shape Controls Heat and Absorption',
        explanation: 'Compact shapes minimize boundary (conserving heat in Arctic animals), while folded, skinny shapes maximize boundary (like lung alveoli and tree leaves).',
        targetLessonId: 'exp-bio-ice-age-creature',
      },
    ],
  }),

  // M6.6
  buildMathCourseLesson({
    id: 'math-c-6-6',
    courseCode: 'M6.6',
    unitId: 'math-m6',
    title: 'Area of Parallelograms, Triangles, and Composite Shapes',
    centralQuestion: 'Why does the area of a triangle use perpendicular height rather than slanted side length?',
    observableOutcome: 'Derive and apply area formulas for parallelograms, triangles, trapezoids, and composite shapes by cutting and rearranging into rectangles.',
    interactionSummary: 'Compare rectangular grids and decomposed shapes to connect base × perpendicular height across polygons.',
    prerequisiteIds: ['math-c-6-5', 'math-c-6-3'],
    prerequisites: ['Rectangle area', 'Polygons'],
    standardsTag: 'CCSS 6.G.A.1',
    tryFirst: {
      title: 'Slanted Parallelogram',
      prompt: 'A parallelogram has base 10 cm, slanted side 6 cm, and perpendicular height 5 cm. What is its area?',
      quiz: {
        prompt: 'Area of the parallelogram:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '60 cm² (10 × 6)',
            isCorrect: false,
            feedback: '60 cm² would be a full 10 × 6 rectangle. Tilting a rectangle flattens its height and shrinks its area!',
          },
          {
            id: 'b',
            label: '50 cm² (10 × 5)',
            isCorrect: true,
            feedback: 'Yes! Slice the right triangle off one end and slide it to the other end—it becomes a 10 × 5 rectangle of area 50 cm².',
          },
          {
            id: 'c',
            label: '25 cm²',
            isCorrect: false,
            feedback: '25 cm² is half of 50 (a triangle). A parallelogram is a full base × height.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Area Comes From Rectangles',
      prompt: 'Use the interactive rectangle grid to see how cutting a rectangle along its diagonal always splits its area into two identical halves: Area(triangle) = ½bh.',
      widget: {
        type: 'math-geometry-lab',
        mode: 'fixed-perimeter',
        perimeter: 20,
        initialWidth: 6,
        promptHint: 'Every rectangle of width b and height h splits into two triangles of area ½bh.',
      },
    },
    whyItWorks: {
      title: 'Cut, Slide, and Halve',
      prompt: 'Every polygon area formula comes from turning the shape into a rectangle. Cut-and-slide turns any parallelogram into a b × h rectangle. Doubling any triangle and rotating the copy 180° forms a parallelogram of area bh—so one triangle is always ½bh.',
      formulaReveal: {
        equation: 'Parallelogram: A = bh   |   Triangle: A = ½bh',
        caption: 'h must ALWAYS be perpendicular (at 90°) to the chosen base b.',
      },
      workedExample: {
        title: 'Composite L-Shape',
        problem: 'A 10 m × 8 m rectangle has a 4 m × 3 m corner cut out. Find the remaining area.',
        steps: [
          { expression: 'Full rectangle = 10 × 8 = 80 m²', explanation: 'Compute the enclosing box.' },
          { expression: 'Cutout = 4 × 3 = 12 m²', explanation: 'Compute the missing corner.' },
          { expression: 'Remaining area = 80 − 12 = 68 m²', explanation: 'Subtracting a cutout is often faster than adding pieces.' },
        ],
        takeaway: 'Decompose messy shapes into rectangles and triangles—by adding pieces or subtracting holes.',
      },
      goDeeper: {
        title: 'Trapezoid Area by Averaging Bases',
        formula: 'A = ½(b₁ + b₂) · h',
        body: 'Flip a second copy of a trapezoid upside down beside the first: together they form a parallelogram of base (b₁ + b₂) and height h, so one trapezoid is half of that.',
      },
    },
    yourTurn: {
      title: 'Triangle Area With Extra Information',
      prompt: 'A triangle has base 12 cm, slanted sides 7 cm and 9 cm, and perpendicular height 5 cm. What is its area?',
      mathInput: {
        prompt: 'Triangle area:',
        placeholder: 'e.g. 30',
        unitSuffix: 'cm²',
        acceptedAnswers: ['30'],
        misconceptions: [
          { match: '60', feedback: '60 is base × height (a full parallelogram). Divide by 2 for a triangle!' },
          { match: '42', feedback: 'You used a slanted side (7) instead of the perpendicular height (5).' },
        ],
        hint: 'Use A = ½ × base × perpendicular height = ½ × 12 × 5.',
        fallbackFeedback: '0.5 × 12 × 5 = 30 cm².',
        successFeedback: '30 cm²! Ignoring the slanted side lengths and using perpendicular height is the key.',
      },
    },
    applyIt: {
      title: 'House Gable Wall',
      prompt: 'A wall consists of a 10 m × 4 m rectangle topped by a triangular gable of base 10 m and height 3 m. How many square meters of paint are needed?',
      mathInput: {
        prompt: 'Total wall area:',
        placeholder: 'e.g. 55',
        unitSuffix: 'm²',
        acceptedAnswers: ['55'],
        misconceptions: [
          { match: '70', feedback: 'You forgot the ½ on the triangular roof! Triangle area is ½ × 10 × 3 = 15 m².' },
        ],
        hint: 'Rectangle (10 × 4) + Triangle (½ × 10 × 3).',
        fallbackFeedback: '40 + 15 = 55 m².',
        successFeedback: '55 m²! Complex architectural surfaces break cleanly into rectangles and triangles.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Distance as Area Under a Velocity Graph',
        bridgeTitle: 'Triangles Measure Accelerating Motion',
        explanation: 'When a car accelerates from 0 to v over time t, its velocity graph is a triangle—so distance traveled is literally ½vt!',
      },
    ],
  }),

  // M6.7
  buildMathCourseLesson({
    id: 'math-c-6-7',
    courseCode: 'M6.7',
    unitId: 'math-m6',
    title: 'Circles: Circumference, Area, and Where π Comes From',
    centralQuestion: 'What actually is π, and why does cutting a circle into wedges reveal Area = πr²?',
    observableOutcome: 'Explain π as the constant ratio C/d and calculate circumference and area of circles in exact (π) and decimal forms.',
    interactionSummary: 'Scale a shape and observe how radius scales linearly while area scales with r².',
    prerequisiteIds: ['math-c-6-6', 'math-c-3-1'],
    prerequisites: ['Parallelogram & triangle area', 'Ratios'],
    standardsTag: 'CCSS 7.G.B.4',
    tryFirst: {
      title: 'Wrapping a String Around Any Circle',
      prompt: 'Measure the distance around any circle (circumference C) and divide by its width across the center (diameter d). What happens as the circle gets bigger?',
      quiz: {
        prompt: 'What happens to the ratio C / d when you double a circle’s diameter?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'C / d doubles too',
            isCorrect: false,
            feedback: 'Both C and d double together, so their ratio cancels out and stays constant!',
          },
          {
            id: 'b',
            label: 'C / d stays locked at the exact same constant π ≈ 3.14159...',
            isCorrect: true,
            feedback: 'Yes! That universal ratio of circumference to diameter for EVERY circle is the definition of π.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Watch Linear vs. Area Scaling',
      prompt: 'Change the scale factor k from 1 to 2 to 3. Notice how any 1D measure (like radius or circumference) multiplies by k, while area multiplies by k²—just like A = πr²!',
      widget: {
        type: 'math-geometry-lab',
        mode: 'scale-area',
        initialScale: 2,
        promptHint: 'Doubling radius doubles circumference (2×) but quadruples area (4×)!',
      },
    },
    whyItWorks: {
      title: 'Why Area = πr² (The Pizza-Wedge Proof)',
      prompt: 'Slice a circle of radius r into many thin pizza wedges and interlock them alternating up and down. As the slices get thinner, they form a rectangle of height r and width equal to HALF the circumference (½ · 2πr = πr). Multiply base × height: (πr) × r = πr²!',
      formulaReveal: {
        equation: 'C = πd = 2πr     |     A = πr²',
        caption: 'π = C/d defines circumference; rearranging wedges turns C into A = (½C)r = πr².',
      },
      workedExample: {
        title: 'Using Radius vs. Diameter',
        problem: 'Find the area of a circular pizza with diameter 12 inches (use π ≈ 3.14).',
        steps: [
          { expression: 'r = d / 2 = 6 in', explanation: 'Always convert diameter to radius before squaring!' },
          { expression: 'A = π(6²) = 36π ≈ 113.04 in²', explanation: 'Keep 36π for exactness, or 113.04 in² for decimals.' },
        ],
        takeaway: 'Check whether you were given radius r or diameter d before applying πr².',
      },
      goDeeper: {
        title: 'Why a 16-Inch Pizza Beats Two 10-Inch Pizzas',
        formula: 'π(8²) = 64π  >  2 · π(5²) = 50π',
        body: 'Because area grows with r², a single 16-inch pizza (64π ≈ 201 in²) gives 28% MORE pizza than two 10-inch pizzas combined (50π ≈ 157 in²)!',
      },
    },
    yourTurn: {
      title: 'Circle Circumference',
      prompt: 'A bicycle wheel has radius 0.35 m. Using π ≈ 22/7, how many meters does the bike roll forward in one full wheel turn (C = 2πr)?',
      mathInput: {
        prompt: 'Distance in one turn:',
        placeholder: 'e.g. 2.2',
        unitSuffix: 'm',
        acceptedAnswers: ['2.2', '11/5'],
        tolerance: 0.02,
        misconceptions: [
          { match: '1.1', feedback: '1.1 m is πr (half a turn). Circumference is 2πr = πd!' },
        ],
        hint: '2 × (22/7) × 0.35 = 2 × 22 × 0.05.',
        fallbackFeedback: 'Multiply 2 × (22/7) × 0.35 = 2.2 m.',
        successFeedback: '2.2 m! Every full wheel rotation unrolls one circumference along the ground.',
        keypad: ['.'],
      },
    },
    applyIt: {
      title: 'Compare Two Circular Mirrors',
      prompt: 'Mirror B has 3 times the radius of Mirror A. How many times greater is the glass area of Mirror B than Mirror A?',
      mathInput: {
        prompt: 'Area multiplier:',
        placeholder: 'e.g. 9',
        acceptedAnswers: ['9'],
        misconceptions: [
          { match: '3', feedback: 'Circumference triples (3×), but area depends on r², so 3² = 9×!' },
          { match: '6', feedback: 'Square the scale factor (3² = 9), don’t double it.' },
        ],
        hint: 'Replace r with 3r inside πr²: π(3r)² = 9πr².',
        fallbackFeedback: '3² = 9 times the area.',
        successFeedback: '9 times the area! That quadratic scaling rule governs everything from pizza pricing to telescope mirrors.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Circular Orbits & Telescope Light Gathering',
        bridgeTitle: 'Orbital Distance 2πr and Mirror Area πr²',
        explanation: 'A telescope with double the mirror diameter gathers 4 times more starlight because collecting area scales with πr².',
        targetLessonId: 'physics-orbit',
      },
    ],
  }),

  // M6.8
  buildMathCourseLesson({
    id: 'math-c-6-8',
    courseCode: 'M6.8',
    unitId: 'math-m6',
    title: 'Volume and Surface Area: Packing 3D Space',
    centralQuestion: 'How do you measure the inside capacity (volume) vs. the outside skin (surface area) of a 3D solid?',
    observableOutcome: 'Compute volume (Base Area × height) and surface area of rectangular prisms and cylinders, and distinguish their units and real-world uses.',
    interactionSummary: 'Resize a 3D prism’s length, width, and height to watch volume (cubic units) and surface area (square units) respond differently.',
    prerequisiteIds: ['math-c-6-5', 'math-c-6-7'],
    prerequisites: ['Area of rectangles & circles'],
    standardsTag: 'CCSS 6.G.A.2 · 7.G.B.6 · 8.G.C.9',
    tryFirst: {
      title: 'Two Ways to Stack 12 Cubes',
      prompt: 'You arrange 12 unit cubes (1 × 1 × 1) either into a long 12 × 1 × 1 bar or into a compact 3 × 2 × 2 block. Both have volume 12. Which needs less wrapping paper (surface area)?',
      quiz: {
        prompt: 'Compare surface area of the two 12-cube shapes:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'They have the same surface area because both use 12 cubes',
            isCorrect: false,
            feedback: 'Gluing cubes face-to-face hides faces inside! The compact block hides far more faces.',
          },
          {
            id: 'b',
            label: 'The compact 3 × 2 × 2 block (SA = 32 vs. 50 for the bar)',
            isCorrect: true,
            feedback: 'Yes! 3 × 2 × 2 has SA = 2(6 + 6 + 4) = 32, while 12 × 1 × 1 has SA = 2(12 + 12 + 1) = 50. Same volume, way less skin!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Pack Layers Into 3D Space',
      prompt: 'Adjust length, width, and height in the 3D prism lab. Notice how volume equals (one bottom layer of cubes) × (number of layers high), while surface area sums all 6 outer faces.',
      widget: {
        type: 'math-geometry-lab',
        mode: 'volume',
        initialWidth: 4,
        initialHeight: 3,
        initialA: 5,
        promptHint: 'Check how V = l · w · h counts 3D cubes while SA = 2(lw + lh + wh) counts 2D outer squares.',
      },
    },
    whyItWorks: {
      title: 'Base Layer × Height',
      prompt: 'Any straight-walled solid (prism or cylinder) is just a stack of identical base slices. So its volume is ALWAYS V = (Base Area) × height. Meanwhile, surface area is the total area of the flattened 2D net that wraps the outside.',
      formulaReveal: {
        equation: 'Prism / Cylinder: V = B · h     |     Box SA = 2(lw + lh + wh)',
        caption: 'Volume fills the interior (m³); surface area coats the exterior (m²).',
      },
      workedExample: {
        title: 'Cylinder Water Tank',
        problem: 'Find the volume of a cylindrical tank with radius 2 m and height 5 m (use π ≈ 3.14).',
        steps: [
          { expression: 'Base Area B = πr² = π(2²) = 4π ≈ 12.56 m²', explanation: 'Area of one circular floor layer.' },
          { expression: 'V = B · h = 4π × 5 = 20π ≈ 62.8 m³', explanation: 'Stack 5 meters of circular layers.' },
        ],
        takeaway: 'Never memorize ten separate volume formulas—almost all prisms and cylinders share V = B · h!',
      },
      goDeeper: {
        title: 'Cones and Pyramids Are Exactly One-Third',
        formula: 'V(cone or pyramid) = (1/3) · B · h',
        body: 'Three identical square pyramids with the same base and height pack seamlessly to fill one cube/prism—giving the famous 1/3 factor.',
      },
    },
    yourTurn: {
      title: 'Box Volume and Surface Area',
      prompt: 'A shipping box measures 5 cm × 4 cm × 3 cm. What is its volume (in cm³)?',
      mathInput: {
        prompt: 'Volume:',
        placeholder: 'e.g. 60',
        unitSuffix: 'cm³',
        acceptedAnswers: ['60'],
        misconceptions: [
          { match: '94', feedback: '94 cm² is the surface area 2(20 + 15 + 12). Volume multiplies length × width × height.' },
          { match: '12', feedback: '12 is 5 + 4 + 3 (adding edges). Volume multiplies 5 × 4 × 3.' },
        ],
        hint: 'Multiply base area (5 × 4 = 20) by height (3).',
        fallbackFeedback: '5 × 4 × 3 = 60 cm³.',
        successFeedback: '60 cm³! And its surface area is 94 cm²—completely different quantities with different units.',
      },
    },
    applyIt: {
      title: 'Surface Area of an Open-Top Aquarium',
      prompt: 'A glass aquarium has no lid (only 1 bottom and 4 side walls). It is 60 cm long, 30 cm wide, and 40 cm tall. How many cm² of glass are needed?',
      mathInput: {
        prompt: 'Glass area (5 faces):',
        placeholder: 'e.g. 9000',
        unitSuffix: 'cm²',
        acceptedAnswers: ['9000'],
        misconceptions: [
          { match: '10800', feedback: '10,800 cm² includes a top lid! Subtract the 60 × 30 = 1,800 cm² open top.' },
          { match: '72000', feedback: '72,000 cm³ is the water volume inside, not the glass area.' },
        ],
        hint: 'Bottom (60×30) + two front/back walls (2×60×40) + two ends (2×30×40).',
        fallbackFeedback: '1800 + 4800 + 2400 = 9000 cm².',
        successFeedback: '9,000 cm² (0.9 m²)! Reading real geometry carefully means counting only the faces that physically exist.',
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Why Cells Stay Microscopic',
        bridgeTitle: 'Surface Feeds Volume',
        explanation: 'A cell absorbs nutrients through its surface area (r²) to feed its interior volume (r³), capping how large a single cell can grow.',
      },
    ],
  }),

  // M6.9
  buildMathCourseLesson({
    id: 'math-c-6-9',
    courseCode: 'M6.9',
    unitId: 'math-m6',
    title: 'Similarity, Scale Drawings, and the Square–Cube Law',
    centralQuestion: 'If you double every edge of a 3D object, why does its weight multiply by 8 while its bone strength only multiplies by 4?',
    observableOutcome: 'Use similar triangles and scale drawings to find unknown distances, and apply linear (k), area (k²), and volume (k³) scaling laws.',
    interactionSummary: 'Slide a scale factor k and watch lengths multiply by k, areas by k², and volumes by k³ simultaneously.',
    prerequisiteIds: ['math-c-6-8', 'math-c-3-7'],
    prerequisites: ['Volume & surface area', 'Proportions'],
    standardsTag: 'CCSS 7.G.A.1 · 8.G.A.4',
    tryFirst: {
      title: 'Giant Ant Thought Experiment',
      prompt: 'If an ant were scaled up 10× in length, width, and height, its mass (proportional to volume) would grow by 10³ = 1,000×. How many times stronger would its legs (proportional to cross-sectional area) become?',
      quiz: {
        prompt: 'Leg cross-section area growth at 10× scale:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '1,000× stronger (matching mass)',
            isCorrect: false,
            feedback: 'Cross-section is a 2D area, not a 3D volume! Area grows by k², while volume grows by k³.',
          },
          {
            id: 'b',
            label: '100× stronger (10²), so its legs would buckle under 10× more stress!',
            isCorrect: true,
            feedback: 'Exactly! That is Galileo’s Square–Cube Law—and why elephants have thick column legs instead of giant ant legs.',
          },
          {
            id: 'c',
            label: '10× stronger',
            isCorrect: false,
            feedback: '10× is linear scaling; a 2D cross-section scales in both width and depth: 10 × 10 = 100×.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'See k, k², and k³ Separate',
      prompt: 'Sweep the scale factor k from 1 to 4. Notice how angles never change (similarity), lengths scale by k, areas scale by k², and volumes explode by k³.',
      widget: {
        type: 'math-geometry-lab',
        mode: 'scale-area',
        initialScale: 2,
        promptHint: 'Compare k = 2 (2× length, 4× area, 8× volume) and k = 3 (3×, 9×, 27×).',
      },
    },
    whyItWorks: {
      title: 'Same Shape, Different Size',
      prompt: 'Two figures are similar when all corresponding angles match and all corresponding lengths share one constant scale factor k. Because area multiplies two lengths and volume multiplies three, scaling by k always scales lengths by k, areas by k², and volumes by k³.',
      formulaReveal: {
        equation: 'Length × k    |    Area × k²    |    Volume × k³',
        caption: 'One scaling law explains shadows, maps, models, and animal anatomy.',
      },
      workedExample: {
        title: 'Measuring a Tree With Its Shadow',
        problem: 'A 1.5 m pole casts a 2 m shadow. At the same moment, a tree casts a 14 m shadow. How tall is the tree?',
        steps: [
          { expression: 'Scale factor k = 14 / 2 = 7', explanation: 'Sun rays create similar right triangles.' },
          { expression: 'Tree height = 1.5 × 7 = 10.5 m', explanation: 'Multiply the pole’s height by the same scale factor.' },
        ],
        takeaway: 'Similar triangles let you measure skyscrapers, mountains, and even the distance to the Moon without climbing them.',
      },
      goDeeper: {
        title: 'Blueprint Area Trap',
        formula: 'Map scale 1 : 50  ⇒  Real Area = 50² × Map Area = 2,500 × Map Area',
        body: 'Architects and GIS analysts must always square the map scale when converting drawn room areas into real square meters.',
      },
    },
    yourTurn: {
      title: 'Scaling a 3D Model',
      prompt: 'A 1:4 scale model of a bronze statue weighs 2 kg. Made of the same solid bronze, how many kilograms will the full-size statue weigh?',
      mathInput: {
        prompt: 'Full-size statue weight:',
        placeholder: 'e.g. 128',
        unitSuffix: 'kg',
        acceptedAnswers: ['128'],
        misconceptions: [
          { match: '8', feedback: '8 kg multiplies by 4 (linear). Weight tracks 3D volume, which scales by 4³ = 64!' },
          { match: '32', feedback: '32 kg multiplies by 4² = 16 (surface area). Volume scales by 4³ = 64.' },
        ],
        hint: 'Multiply 2 kg by 4³ = 64.',
        fallbackFeedback: '2 × 4 × 4 × 4 = 128 kg.',
        successFeedback: '128 kg! Scaling up 4× in length multiplies mass by 64×.',
      },
    },
    applyIt: {
      title: 'Shadow Height of a Radio Tower',
      prompt: 'A 2 m signpost casts a 2.5 m shadow while a nearby radio tower casts a 35 m shadow. How tall is the tower?',
      mathInput: {
        prompt: 'Tower height:',
        placeholder: 'e.g. 28',
        unitSuffix: 'm',
        acceptedAnswers: ['28'],
        misconceptions: [
          { match: '43.75', feedback: 'Check which side is taller: the 2 m post is shorter than its 2.5 m shadow, so the tower must be shorter than 35 m!' },
        ],
        hint: 'Set up h / 35 = 2 / 2.5 (or scale factor 35 ÷ 2.5 = 14).',
        fallbackFeedback: '14 × 2 = 28 m.',
        successFeedback: '28 m! Similar triangles turn sunlight into a giant measuring tape.',
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Bergmann’s Rule & Ice Age Mammals',
        bridgeTitle: 'Square–Cube Law Drives Evolution',
        explanation: 'Larger Ice Age mammals retain heat better because volume (heat generation, k³) outpaces surface area (heat loss, k²).',
        targetLessonId: 'exp-bio-ice-age-creature',
      },
    ],
  }),

  // M6.10
  buildMathCourseLesson({
    id: 'math-c-6-10',
    courseCode: 'M6.10',
    unitId: 'math-m6',
    title: 'The Pythagorean Theorem: Squares on a Right Triangle',
    centralQuestion: 'Why does a² + b² = c² hold for every right triangle—and how does it measure diagonal distance anywhere?',
    observableOutcome: 'Explain the geometric area proof of a² + b² = c² and compute unknown leg lengths, hypotenuses, and coordinate distances.',
    interactionSummary: 'Resize the two legs a and b of a right triangle and watch the areas of the three attached squares lock to a² + b² = c².',
    prerequisiteIds: ['math-c-6-6', 'math-c-4-7', 'math-c-5-9'],
    prerequisites: ['Area of triangles & squares', 'Square roots', 'Coordinate plane'],
    standardsTag: 'CCSS 8.G.B.6 · 8.G.B.7 · 8.G.B.8',
    tryFirst: {
      title: 'Cutting Across a Rectangular Park',
      prompt: 'A rectangular park is 30 m wide and 40 m long. Walking around the corner takes 30 + 40 = 70 m. Roughly how long is the straight diagonal path?',
      quiz: {
        prompt: 'Diagonal length across a 30 m × 40 m park:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '70 m',
            isCorrect: false,
            feedback: 'A straight line is always strictly shorter than going around two sides of a triangle!',
          },
          {
            id: 'b',
            label: '50 m',
            isCorrect: true,
            feedback: 'Yes! 30² + 40² = 900 + 1600 = 2500, and √2500 = 50 m (the classic 3-4-5 right triangle scaled by 10).',
          },
          {
            id: 'c',
            label: '35 m',
            isCorrect: false,
            feedback: 'The diagonal must be longer than the longest leg (40 m)!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Build Squares on All Three Sides',
      prompt: 'Adjust legs a and b and watch the areas a², b², and c² update live. Notice that the two smaller square areas ALWAYS add up exactly to the hypotenuse square area.',
      widget: {
        type: 'math-geometry-lab',
        mode: 'pythagorean',
        initialA: 3,
        initialB: 4,
        promptHint: 'Try (3, 4) → 5, (5, 12) → 13, and (6, 8) → 10.',
      },
    },
    whyItWorks: {
      title: 'The Rearrangement Proof',
      prompt: 'Take a large square of side (a + b) and place four copies of your right triangle inside it. Arranged one way, the leftover uncovered space is a single tilted square of area c². Slide the four triangles into two rectangles, and the exact same leftover area becomes two squares of areas a² and b². Therefore a² + b² = c²!',
      formulaReveal: {
        equation: 'a² + b² = c²     (where c is the longest side, opposite the 90° angle)',
        caption: 'It is a statement about AREAS of squares built on the three sides.',
      },
      workedExample: {
        title: 'Finding a Missing Leg (Not the Hypotenuse)',
        problem: 'A 13 m ladder leans against a wall with its base 5 m from the wall. How high up the wall does it reach?',
        steps: [
          { expression: '5² + h² = 13²', explanation: 'The ladder (13 m) is the hypotenuse c—opposite the 90° corner.' },
          { expression: '25 + h² = 169  ⇒  h² = 144', explanation: 'Subtract 25 instead of adding!' },
          { expression: 'h = √144 = 12 m', explanation: 'Check: 5² + 12² = 25 + 144 = 169 = 13² ✓.' },
        ],
        takeaway: 'Always identify the hypotenuse c first: add squares to find c, subtract squares to find a leg.',
      },
      goDeeper: {
        title: 'The Coordinate Distance Formula Is Just Pythagoras',
        formula: 'd = √[(x₂ − x₁)² + (y₂ − y₁)²]',
        body: 'Between any two points in the plane, Δx and Δy form the legs of a right triangle and the straight distance d is its hypotenuse.',
      },
    },
    yourTurn: {
      title: 'Find the Missing Leg',
      prompt: 'A right triangle has hypotenuse 10 cm and one leg 6 cm. What is the length of the other leg?',
      mathInput: {
        prompt: 'Other leg length:',
        placeholder: 'e.g. 8',
        unitSuffix: 'cm',
        acceptedAnswers: ['8'],
        misconceptions: [
          { match: '11.66', feedback: 'You computed √(10² + 6²), treating 10 as a leg! Because 10 is the hypotenuse, subtract: 10² − 6².' },
          { match: '64', feedback: '64 is b². Remember to take the square root: √64 = 8!' },
        ],
        hint: '6² + b² = 10² → 36 + b² = 100.',
        fallbackFeedback: 'b² = 100 − 36 = 64, so b = 8 cm.',
        successFeedback: '8 cm! Another scaled 3-4-5 triangle (6-8-10).',
      },
    },
    applyIt: {
      title: 'Straight-Line Drone Distance',
      prompt: 'A delivery drone flies directly from coordinate (−1, 2) to (5, 10) on a 1 km grid. What is the straight-line distance in kilometers?',
      mathInput: {
        prompt: 'Straight-line distance:',
        placeholder: 'e.g. 10',
        unitSuffix: 'km',
        acceptedAnswers: ['10'],
        misconceptions: [
          { match: '14', feedback: '14 km is the grid-street distance (6 km east + 8 km north). Compute the diagonal √(6² + 8²).' },
        ],
        hint: 'Horizontal change Δx = 5 − (−1) = 6; vertical change Δy = 10 − 2 = 8.',
        fallbackFeedback: '√(6² + 8²) = √(36 + 64) = √100 = 10 km.',
        successFeedback: '10 km! Combining coordinates with the Pythagorean theorem gives GPS navigation its distance formula.',
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Resultant Velocity & Force Vectors',
        bridgeTitle: 'Combining Perpendicular Forces',
        explanation: 'A plane flying 300 km/h north in a 400 km/h crosswind moves at √(300² + 400²) = 500 km/h over the ground.',
      },
    ],
  }),
];
