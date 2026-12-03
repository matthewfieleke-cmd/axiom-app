import type { Lesson } from '../../types/curriculum';

export const csBinarySearchLesson: Lesson = {
  id: 'cs-binary-search',
  subjectId: 'cs',
  unitId: 'cs-u1',
  title: 'Why Binary Search Beats Brute Force',
  subtitle: 'How can you find one person’s name in a sorted directory of 1,000,000,000 people in at most 30 guesses?',
  durationMinutes: 7,
  difficulty: 'Foundational',
  standardsTag: 'AP CS A & Algorithms · O(log n) Search',
  prerequisites: ['Sorted lists & indexing', 'Powers of 2'],
  learningObjectives: [
    'Contrast linear scanning O(n) with logarithmic halving O(log₂ n).',
    'Maintain the binary search invariant [low, high] cleanly at every step.',
    'Identify why sorted order is the essential precondition for binary search.',
  ],
  steps: [
    {
      id: 'cs-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: Why Order Is a Superpower',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'When you look up "Orbit" in a thick paper dictionary, you never start reading on page 1—you flip straight toward the middle.',
        basicPrinciple:
          'Because the pages are arranged in alphabetical order—just like a {{term:sorted-array|sorted array}}—looking at one middle entry tells you immediately whether your target sits to the left or the right. That single check lets a smart {{term:algorithm|algorithm}} called {{term:binary-search|binary search}} throw away half the remaining items in one move.',
        diagramId: 'cs',
        diagramCaption:
          'Checking the middle element of an ordered list eliminates half of the search space in a single comparison.',
      },
    },
    {
      id: 'cs-s1',
      phase: 'Curiosity Hook',
      title: 'The Billion-Page Phonebook Challenge',
      prompt:
        'Imagine a massive {{term:sorted-array|sorted archive}} containing 1,000,000,000 numbered records. Checking one record per second from start to finish (linear search) could take 31.7 years. Yet a simple computer {{term:algorithm|algorithm}} finds ANY record—or proves it is missing—in under 30 seconds. What gives it that superpower?',
      insightCallout:
        'Information theory secret: every single comparison in a sorted list can eliminate half of all remaining possibilities at once.',
      widget: {
        type: 'algorithm-trace',
        array: [4, 9, 15, 22, 31, 40, 52, 63, 71, 84, 92, 99, 108, 121, 137],
        target: 99,
        compareLinear: true,
        allowTargetChange: false,
        promptHint: 'Click "Step Forward" to watch how the middle check discards an entire half immediately.',
      },
      professorNote: {
        title: "Professor's Note: Information-Theoretic Lower Bound",
        formula: 'Comparisons ≥ ⌈log₂(n + 1)⌉',
        body: 'Each 3-way comparison (<, =, >) yields at most 1 bit of directional information about which half holds the target. Therefore, no comparison-based search on a sorted array can beat Ω(log₂ n) in the worst case—binary search is asymptotically optimal.',
      },
    },
    {
      id: 'cs-s2',
      phase: 'Predict First',
      title: 'Doubling the Problem Size',
      prompt:
        'Suppose you already know that binary search takes at most 20 comparisons to search a sorted list of 1,000,000 items. Now we DOUBLE the dataset to 2,000,000 sorted items. How many worst-case comparisons does binary search need now?',
      quiz: {
        prompt: 'When a sorted list doubles from 1,000,000 to 2,000,000 items, worst-case binary search steps become:',
        allowRetry: true,
        options: [
          {
            id: '40',
            label: '40 comparisons (it doubles)',
            isCorrect: false,
            feedback:
              'That is how linear search scales—doubling input doubles the work. Binary search cuts the list in half on its very first step!',
          },
          {
            id: '21',
            label: '21 comparisons (just +1 extra step)',
            isCorrect: true,
            feedback:
              'Brilliant! A single comparison right in the middle reduces 2,000,000 items back down to 1,000,000—the exact problem we already knew takes 20 steps.',
          },
          {
            id: '30',
            label: '30 comparisons (50% more work)',
            isCorrect: false,
            feedback:
              'You do not need 10 extra steps—10 extra steps would let you search 2¹⁰ = 1,024 times as many items (over 1 billion)!',
          },
          {
            id: '20',
            label: 'Still 20 comparisons (constant time)',
            isCorrect: false,
            feedback:
              'Hash tables average constant time O(1), but binary search still needs 1 extra split to collapse the doubled search space back to 1,000,000.',
          },
        ],
      },
    },
    {
      id: 'cs-s3',
      phase: 'Interactive Exploration',
      title: 'Trace the Invariant Live',
      prompt:
        'Choose different targets below—including a value near the right edge (137) and a missing value (50)—and step through {{term:binary-search|binary search}}. Watch how low, mid, and high preserve our {{term:invariant|loop invariant}}, wrapping the only region where the target could possibly live.',
      widget: {
        type: 'algorithm-trace',
        array: [4, 9, 15, 22, 31, 40, 52, 63, 71, 84, 92, 99, 108, 121, 137],
        target: 137,
        compareLinear: true,
        allowTargetChange: true,
        promptHint: 'Switch targets (try 50, which is absent!) and press Play or Step Forward to inspect the loop invariant.',
      },
      professorNote: {
        title: 'Engineering Nuance: The Famous Integer Overflow Bug',
        formula: 'mid = low + Math.floor((high - low) / 2)',
        body: 'In fixed-width 32-bit languages like C and Java, writing (low + high) / 2 overflows into a negative number when low + high exceeds 2³¹ − 1 (~2.14 billion). Joshua Bloch famously documented this bug hiding in the JDK for nearly a decade!',
        dimensionalOrEngineeringNote:
          'Even in sorted arrays, CPU cache locality means linear scan can beat binary search on tiny arrays (n < 32) due to branch mispredictions.',
      },
    },
    {
      id: 'cs-s4',
      phase: 'Formalize & Connect',
      title: 'Logarithms Are Repeated Halving',
      prompt:
        'Each iteration multiplies the remaining search window by ½. Counting how many halvings it takes to shrink n items down to 1 is the exact meaning of a base-2 {{term:logarithm|logarithm}}:',
      formulaReveal: {
        equation: 'k ≤ ⌊log₂(n)⌋ + 1   →   O(log n)',
        caption: 'Because 2³⁰ ≈ 1.07 billion, just 30 halvings ({{term:logarithm|log₂}}) conquer a billion sorted items.',
      },
      workedExample: {
        title: 'Worked Example: Proving Correctness & Worst-Case Bound for n = 15',
        problem: 'Trace the loop invariant I(low, high): "If target exists in A, its index lies in [low, high]" while searching for 50 (absent) in a 15-element sorted array.',
        steps: [
          {
            expression: '[0, 14] → mid = 7 (A[7] = 63 > 50)  ⇒  high = 6  (window = 7)',
            explanation: 'Because A is sorted and 50 < 63, no index ≥ 7 can equal 50; invariant holds on [0, 6].',
          },
          {
            expression: '[0, 6] → mid = 3 (22 < 50) ⇒ [4, 6] → mid = 5 (40 < 50) ⇒ [6, 6] (52 > 50)',
            explanation: 'Each comparison strictly shrinks (high − low + 1) by at least half, guaranteeing termination.',
          },
          {
            expression: 'low = 6 > high = 5  ⇒  empty interval ⇒ return −1 in 4 = ⌊log₂ 15⌋ + 1 steps',
            explanation: 'When the invariant holds on an empty interval, non-existence is mathematically proven.',
          },
        ],
        takeaway: 'Loop invariants prove correctness; the shrinking measure (high − low + 1) proves termination and the exact logarithmic bound.',
      },
      insightCallout:
        'Trade-off alert: sorting an unsorted array first takes O(n log n). If you only search once, linear scan O(n) wins. If you search thousands of times, sorting once and using binary search is vastly faster.',
      professorNote: {
        title: 'Master Theorem, Decision-Tree Lower Bound & Eytzinger Memory Layouts',
        formula: 'T(n) = T(⌊n/2⌋) + Θ(1) = Θ(log n)   |   Comparisons ≥ ⌈log₂(n + 1)⌉',
        body: 'In the comparison-tree model, a binary decision tree distinguishing n + 1 outcomes (n indices plus "absent") must have height at least ⌈log₂(n + 1)⌉, proving binary search is information-theoretically optimal up to additive constants. On real CPUs, however, standard sorted-array midpoints jump across cache lines; storing keys in breadth-first Eytzinger order (or B-trees of cache-line width B) cuts L1/L2 cache misses and enables branchless cmov instructions.',
        dimensionalOrEngineeringNote:
          'Model assumption: O(log n) assumes O(1) random access (contiguous arrays). On a singly linked list, finding mid costs O(n), degrading binary search to O(n); for dynamic workloads with frequent insertions, self-balancing trees (Red–Black, B+ trees) or skip lists replace static sorted arrays.',
      },
    },
    {
      id: 'cs-s5',
      phase: 'Mastery Challenge',
      title: 'When Does Binary Search Break?',
      prompt:
        'A teammate proposes running binary search on an unsorted array of 10,000 sensor readings to find the exact reading 42.0 faster. What will happen?',
      quiz: {
        prompt: 'Why does standard binary search fail on an unsorted array?',
        allowRetry: true,
        options: [
          {
            id: 'slower',
            label: 'It still finds 42.0 correctly, just slower than linear search.',
            isCorrect: false,
            feedback:
              'It will actually return the wrong answer! Binary search discards half the array on every step without ever looking at it.',
          },
          {
            id: 'discards-target',
            label: 'Comparing the middle element gives no guarantee about which half contains 42.0, so it may discard the target.',
            isCorrect: true,
            feedback:
              'Exactly. Without monotonic order, seeing midValue > 42.0 tells you nothing about whether 42.0 sits to the left or right—the loop invariant breaks.',
          },
          {
            id: 'infinite-loop',
            label: 'It always enters an infinite loop because mid never moves.',
            isCorrect: false,
            feedback:
              'As long as low = mid + 1 and high = mid - 1 update strictly, the window still shrinks and terminates in O(log n) steps—it just terminates with a false "not found".',
          },
          {
            id: 'memory',
            label: 'It runs out of memory trying to copy both halves.',
            isCorrect: false,
            feedback:
              'Iterative binary search uses O(1) extra memory—only three index integers (low, mid, high). Memory is not the issue; correctness is.',
          },
        ],
      },
      professorNote: {
        title: 'Beyond Arrays: Binary Search on the Answer',
        body: 'Binary search works on ANY monotonic predicate P(x) that transitions from false to true—such as finding the minimum shipping capacity to deliver packages in D days, or locating the root of a continuous function (bisection method in calculus).',
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'math',
      targetConcept: 'Logarithms & Bisection Method',
      bridgeTitle: 'Binary Search Finds Roots of Curves',
      explanation:
        'In numerical calculus, the Bisection Method applies the exact same halving logic to continuous functions to trap roots where f(x) = 0.',
      targetLessonId: 'math-derivative',
    },
    {
      targetSubjectId: 'ce',
      targetConcept: 'Binary Address Decoding',
      bridgeTitle: 'Hardware Thinks in Powers of Two',
      explanation:
        'Every extra bit in a computer’s memory address bus doubles addressable memory—the exact inverse of binary search halving.',
      targetLessonId: 'ce-half-adder',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Logarithmic Time Scales',
      bridgeTitle: 'Logarithms Compress Cosmic Scales',
      explanation:
        'Just as log₂ tames a billion database rows into 30 steps, Big History uses log₁₀ timelines to view 13.8 billion years alongside human history.',
      targetLessonId: 'bighistory-stars',
    },
  ],
};
