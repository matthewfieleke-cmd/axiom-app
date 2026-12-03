import type { Lesson } from '../../../types/curriculum';

export const expCsCaesarCipherLesson: Lesson = {
  id: 'exp-cs-caesar-cipher',
  subjectId: 'cs',
  unitId: 'cs-u4',
  track: 'explorer',
  badgeLabel: '8th Grade Explorer',
  title: 'Crack the Caesar Cipher',
  subtitle: 'Turn an ancient Roman spy wheel to unscramble a secret message using pattern recognition.',
  durationMinutes: 6,
  difficulty: 'Foundational',
  standardsTag: '8th Grade Explorer · CSTA 2-NI-06 Cybersecurity & Encryption',
  prerequisites: ['Alphabet Order'],
  learningObjectives: [
    'Explain how encryption uses a shift key to scramble and unscramble text.',
    'Use pattern recognition and short-word clues to crack a Caesar shift cipher.',
    'Explain why 25 possible keys is easy for a computer to brute-force.',
  ],
  steps: [
    {
      id: 'exp-cs-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Secret Letter Shifts',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Every time you send a text or log into a game, {{term:encryption|encryption}} scrambles your words so eavesdroppers only see gibberish.',
        basicPrinciple:
          'One of history’s earliest {{term:cipher|ciphers}} was used by Julius Caesar: shift every letter forward by a {{term:key-shift|secret key}} number. Anyone who knows the shift simply slides the alphabet backward to read it.',
        diagramId: 'exp-caesar-cipher',
        diagramCaption:
          'Shifting C-A-T forward by +3 produces F-D-W; shifting backward by −3 restores CAT.',
      },
    },
    {
      id: 'exp-cs-s1',
      phase: 'The Intuition Trap',
      title: 'How Hard Is a Caesar Cipher to Crack?',
      prompt:
        'Suppose a spy hides a secret password with a Caesar shift. Without knowing the key, how many different shifts could possibly exist in the 26-letter English alphabet?',
      quiz: {
        prompt: 'Pick your gut estimate before testing the wheel:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Millions of combinations',
            isCorrect: false,
            feedback:
              'It looks mysterious at first glance, but every letter shifts by the exact same number—so once you pick A’s new letter, the whole alphabet locks into place!',
          },
          {
            id: 'b',
            label: 'Only 25 possible secret shifts',
            isCorrect: true,
            feedback:
              'Sharp eye! Shift 0 changes nothing, and shifts 1 through 25 are the ONLY unique keys—meaning a laptop can test every single one in a millionth of a second.',
          },
          {
            id: 'c',
            label: '26 × 26 = 676 shifts',
            isCorrect: false,
            feedback:
              'Good math instinct, but Caesar ciphers do not let each letter pick its own shift—every letter moves together as one locked wheel.',
          },
        ],
      },
    },
    {
      id: 'exp-cs-s2',
      phase: 'Playable Mission Toy',
      title: 'Crack the Intercepted Spy Message',
      prompt:
        'We intercepted a scrambled note! Tap + / − to spin the decoder wheel until real English words snap into focus.',
      widget: {
        type: 'caesar-cipher',
        ciphertext: 'TLLA HA AOL ZLJYLA SHI',
        targetShift: 7,
        expectedPlaintext: 'MEET AT THE SECRET LAB',
        promptHint:
          'Spy Clue: Look at the 3-letter word "AOL" — try shifting until it turns into "THE"!',
      },
    },
    {
      id: 'exp-cs-s3',
      phase: 'The "Aha!" Reveal',
      title: 'Patterns Give Simple Ciphers Away',
      prompt:
        'Because Caesar ciphers never hide word lengths or letter repeats, {{term:frequency-analysis|pattern recognition}} cracks them fast. Modern apps use huge 256-bit keys so no computer can guess them.',
      formulaReveal: {
        equation: 'Plain = (Cipher − Key) mod 26',
        caption: 'The "mod 26" wrap-around loops cleanly from A back to Z using the {{term:key-shift|secret shift key}}.',
      },
      workedExample: {
        title: 'Worked Example: Cracking "AOL" Algebraically in ℤ/26ℤ',
        problem: 'Given ciphertext word "AOL" (0-indexed: A=0, O=14, L=11) suspected to encode the most common English 3-letter word "THE" (T=19, H=7, E=4), solve for the shift key k.',
        steps: [
          {
            expression: 'k ≡ (0 − 19) mod 26 ≡ −19 + 26 = 7',
            explanation: 'Test whether A (0) shifted from T (19) gives a consistent forward key k = +7.',
          },
          {
            expression: 'Check O: (7 + 7) = 14 (O) ✓   |   Check L: (4 + 7) = 11 (L) ✓',
            explanation: 'All three letters satisfy the exact same modular offset k = 7, confirming the key uniquely.',
          },
        ],
        takeaway: 'Because a Caesar shift is a translation in the cyclic group (ℤ/26ℤ, +), knowing a single plaintext–ciphertext letter pair breaks the entire message.',
      },
      bigHistoryBadge: {
        title: 'Big History Connection · Written Code & Trust',
        targetSubjectId: 'bighistory',
        summary:
          'From ancient Roman generals to modern banking, {{term:encryption|encryption}} lets human {{term:collective-learning|collective learning}} share ideas safely across global networks.',
      },
      professorNote: {
        title: 'Shannon Unicity Distance, Entropy & Quantum Brute-Force Limits',
        formula: 'H(K) = log₂(25) ≈ 4.64 bits   |   U ≈ H(K) / D_English ≈ 1.5 chars',
        body: 'In Claude Shannon’s information-theoretic cryptanalysis, a cipher’s unicity distance U is the minimum ciphertext length after which only one meaningful plaintext survives. With key entropy just 4.64 bits and English redundancy D ≈ 3.2 bits/char, a Caesar cipher breaks uniquely after ~2 characters (or automatically via χ² goodness-of-fit against English frequencies). Modern AES-256 obeys Kerckhoffs’s principle—security rests solely in a 256-bit key—so even Grover’s quantum search (O(2ⁿᐟ²)) leaves 2¹²⁸ operations, far beyond thermodynamic bounds.',
        dimensionalOrEngineeringNote:
          'Security assumption: Only a truly random, single-use One-Time Pad (H(K) ≥ H(M)) achieves information-theoretic perfect secrecy; practical symmetric ciphers like AES rely on computational hardness and proper authenticated modes (GCM) rather than raw block permutation alone.',
      },
    },
    {
      id: 'exp-cs-s4',
      phase: 'Mini-Boss Challenge',
      title: 'Mini-Boss: One-Word Spy Signal',
      prompt:
        'A spy sends the scrambled 3-letter alert "UWT" using a Caesar shift of +5 (A → F). What is the real English word?',
      quiz: {
        prompt: 'Shift each letter of U-W-T backward by 5 steps:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'PRO',
            isCorrect: true,
            feedback:
              'Mission accomplished! U(21)−5 = P(16), W(23)−5 = R(18), and T(20)−5 = O(15) → PRO!',
          },
          {
            id: 'b',
            label: 'ZBY',
            isCorrect: false,
            feedback:
              'Close! You shifted FORWARD by +5 instead of BACKWARD by −5 to decode.',
          },
          {
            id: 'c',
            label: 'SPY',
            isCorrect: false,
            feedback:
              'Good spy hunch, but check the first letter: U minus 5 steps is T→S→R→Q→P, not S!',
          },
        ],
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'math',
      targetConcept: 'Exponential Keyspace',
      bridgeTitle: 'Why Modern Encryption Needs Exponential Keys',
      explanation:
        '25 keys is tiny, but 2²⁵⁶ keys uses exponential growth so vast that even billions of supercomputers cannot brute-force it.',
      targetLessonId: 'exp-math-paper-fold',
    },
    {
      targetSubjectId: 'ce',
      targetConcept: 'Hardware Security Logic',
      bridgeTitle: 'From Secret Codes to Physical Logic Locks',
      explanation:
        'Software checks passwords with math, while Computer Engineering enforces access rules right inside physical logic gates.',
      targetLessonId: 'exp-ce-vault-lock',
    },
  ],
};
