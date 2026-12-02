import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

export const CS_MODULE_4_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-c-4-1',
    courseCode: 'CS4.1',
    unitId: 'cs-m4',
    title: 'Linear Search & Counting Comparisons as Inputs Grow',
    centralQuestion: 'When a list is completely unsorted, why must any guaranteed search inspect up to all `n` items?',
    interactionSummary: 'Scale input size `n` in the Complexity Observatory and count worst-case comparisons for linear scan.',
    observableOutcome: 'Implement linear search in Python and analyze its best-case (1) and worst-case (n) comparison counts.',
    prerequisiteIds: ['cs-c-3-1'],
    prerequisites: ['CS3.1 Lists & Indexing'],
    standardsTag: 'CSTA 3A-AP-15 · Linear Search & Worst-Case Cost',
    tryFirst: {
      title: 'Searching a Shuffled Deck',
      prompt:
        'You have 31 face-down cards in a completely random order and want to prove whether the year `1947` is in the deck. If you stop after checking 30 cards and haven’t seen 1947 yet, can you be sure it’s missing?',
      quiz: {
        prompt: 'How many cards must you check in the worst case on an unsorted deck of 31 cards?',
        allowRetry: true,
        options: [
          {
            id: '31',
            label: 'All 31 cards — the very last unchecked card could still be 1947!',
            isCorrect: true,
            feedback: 'Exactly! Without order, every unchecked slot gives zero clues about any other slot, so worst-case cost is n comparisons.',
          },
          {
            id: '16',
            label: '16 cards (about half).',
            isCorrect: false,
            feedback: '16 is the AVERAGE when the target is present, not the worst case — if the card is last or absent, you must check all 31.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Measure How Linear Search Scales with `n`',
      prompt:
        'Switch `n` from 16 to 10,000 below and compare `O(n) Linear scan` against `O(log n) Binary search`. Notice what happens to linear scan every time `n` multiplies by 10!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'search-compare',
        initialN: 64,
        promptHint: 'Click n = 64, 1,024, and 10,000 to watch linear work grow directly proportional to n.',
      },
    },
    whyItWorks: {
      title: 'Linear Growth: Double the Input, Double the Worst-Case Work',
      prompt:
        'Linear search checks index `0, 1, 2, ..., len(xs) - 1` one by one and returns `-1` if the loop finishes without a match.',
      workedExample: {
        title: 'Linear Search in Python',
        problem: 'Return the first index of `target` in `items`, or `-1` if absent.',
        steps: [
          { expression: 'for i in range(len(items)):', explanation: 'Scans every valid index from 0 to len(items) - 1.' },
          { expression: '    if items[i] == target: return i', explanation: 'Best case: target at index 0 → 1 comparison!' },
          { expression: 'return -1', explanation: 'Worst case (target absent or last): n comparisons → O(n).' },
        ],
        takeaway: 'Linear search requires ZERO assumptions about order — it works on unsorted data, empty lists, and duplicates alike.',
      },
      goDeeper: {
        title: 'Adversary Lower Bound for Unsorted Search',
        body: 'An adversary can always hide the target in whichever single slot your algorithm hasn’t inspected yet. Therefore, NO deterministic algorithm can beat n comparisons in the worst case on unsorted data.',
      },
    },
    yourTurn: {
      title: 'Count Worst-Case Comparisons',
      prompt: 'If a linear search takes 2 milliseconds to scan 100,000 unsorted records, roughly how long will it take on 1,000,000 unsorted records?',
      mathInput: {
        prompt: 'Enter the estimated time in milliseconds:',
        placeholder: 'e.g. 20',
        unitSuffix: 'ms',
        acceptedAnswers: ['20'],
        hint: '1,000,000 is 10 times larger than 100,000 — and linear work scales proportionally.',
        misconceptions: [
          { match: '200', feedback: '100× growth would be quadratic O(n²); linear O(n) scales 10× when input grows 10×.' },
        ],
        fallbackFeedback: 'Multiply 2 ms by the factor 1,000,000 / 100,000 = 10.',
        successFeedback: 'Exactly 20 ms! Linear growth is steady and predictable — until you unlock sorted order next lesson.',
      },
    },
    applyIt: {
      title: 'When Linear Search Still Wins',
      prompt:
        'You receive an unsorted list of 5,000 sensor readings and need to check ONCE whether `-999` (error code) appears. Should you sort the list first just to use binary search?',
      quiz: {
        prompt: 'Which strategy does less total work for a SINGLE search on unsorted data?',
        allowRetry: true,
        options: [
          {
            id: 'lin',
            label: 'Just run linear search once — sorting alone takes O(n log n), which is MORE work than one O(n) scan!',
            isCorrect: true,
            feedback: 'Smart trade-off! Sorting pays off when you answer MANY searches against the same sorted list.',
          },
          {
            id: 'sort',
            label: 'Sort first and then binary search — binary search is always faster overall.',
            isCorrect: false,
            feedback: 'Sorting 5,000 items inspects them tens of thousands of times — far more work than scanning 5,000 items once!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Model Lesson: 31-Card Binary Search',
        bridgeTitle: 'Next: Model Lesson — Can You Find One Year in Five Reveals?',
        explanation: 'Discover how sorted order turns 31 cards into a 5-reveal guarantee — and watch exactly where shuffling breaks it!',
        targetLessonId: 'cs-c-4-2',
      },
    ],
  }),

  // ==========================================================================
  // MODEL LESSON (CS4.2): "Can you find one year in five reveals?"
  // ==========================================================================
  buildCsCourseLesson({
    id: 'cs-c-4-2',
    courseCode: 'CS4.2',
    unitId: 'cs-m4',
    badgeLabel: 'Model Lesson',
    title: 'Can You Find One Year in Five Reveals?',
    centralQuestion: 'How can one strategy guarantee finding any year among 31 ordered Big History cards in at most 5 reveals — and where exactly does it break if the deck is shuffled?',
    interactionSummary: 'Reveal cards from 31 sorted Big History events, mark remaining intervals, trace Python binary search side-by-side, then shuffle the deck to pinpoint where reasoning breaks.',
    observableOutcome: 'Discover binary search by halving intervals, trace `low/mid/high` alongside Python code, and demonstrate the exact step where unsorted data breaks the invariant.',
    prerequisiteIds: ['cs-c-4-1', 'cs-c-2-8'],
    prerequisites: ['CS4.1 Linear Search', 'CS2.8 While Loops'],
    durationMinutes: 12,
    standardsTag: 'CSTA 3A-AP-15 · Binary Search & Invariants',
    tryFirst: {
      title: 'Your First Strategy Before Any Formula',
      prompt:
        'Ahead of you sit **31 face-down Big History event cards**, arranged strictly from earliest year on the left (`#0`) to latest year on the right (`#30`), every year distinct. You are hunting for **1947** (First Transistor). Which first card guarantees the smallest remaining pile no matter whether 1947 turns out to be earlier or later?',
      quiz: {
        prompt: 'Which first reveal minimizes your worst-case remaining cards?',
        allowRetry: true,
        options: [
          {
            id: 'mid',
            label: 'Card #15 (the exact middle) — leaving at most 15 cards on either side!',
            isCorrect: true,
            feedback: 'Exact insight! Revealing #15 splits 31 into 15 on the left, 1 revealed, and 15 on the right — cutting the worst case in half in one move.',
          },
          {
            id: 'left',
            label: 'Card #0 (the far left) — work methodically from start to finish.',
            isCorrect: false,
            feedback: 'If #0 is 105, you ruled out only 1 card and still face 30 cards! Aim for a reveal that eliminates HALF the deck even if you are unlucky.',
          },
          {
            id: 'quarter',
            label: 'Card #7 (a quarter of the way in).',
            isCorrect: false,
            feedback: 'If the target is later than #7, you still have 23 cards left to search! Splitting evenly at #15 guarantees ≤ 15 cards left either way.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Play the 31 Big History Cards — Then Sync with Python & Shuffle!',
      prompt:
        'Start in **1. Play 31 Cards**: reveal any card, then mark which side can still contain **1947** (if you pick the wrong side, the revealed year stays visible so you can check the direction!). Once you find 1947 in ≤ 5 reveals, open **2. Side-by-Side Python** to watch `low`, `mid`, and `high` mirror your moves, then open **3. Shuffle & Break** to see the exact step where unsorted cards break the logic!',
      widget: {
        type: 'cs-bighistory-search',
        initialPhase: 'discover',
        targetYear: 1947,
        promptHint: 'Try revealing Card #15 first! Then switch to tabs 2 (Side-by-Side Python) and 3 (Shuffle & Break).',
      },
      insightCallout:
        'Count the halving ladder: 31 → 15 → 7 → 3 → 1. Each reveal eliminates the middle card PLUS half of what remains, guaranteeing success in at most 5 reveals for ANY of the 31 years!',
    },
    whyItWorks: {
      title: 'The Sorted-Order Invariant: Why 31 Cards Collapse in 5 Steps',
      prompt:
        'Binary search works because ONE promise holds before every step: **if `target` is in the deck, it MUST lie inside `cards[low .. high]`**. Sorted order is what lets a single comparison (`cards[mid] < target`) rule out an entire half safely.',
      formulaReveal: {
        equation: '31 → 15 → 7 → 3 → 1   (2⁵ − 1 = 31 cards in ≤ 5 reveals)',
        caption: 'In general, k reveals search up to 2ᵏ − 1 sorted cards — so worst-case reveals ≤ ⌊log₂(n)⌋ + 1.',
      },
      workedExample: {
        title: 'Tracing `find_year(years, 1947)` Step by Step',
        problem: 'Trace `[low, high]` on the 31 sorted Big History cards for target `1947` (at index 25).',
        steps: [
          { expression: 'Step 1: [0..30], mid=15 → 1820 < 1947 → low = 16', explanation: '15 cards left [16..30]; cards #0..#15 all ≤ 1820 so safely discarded.' },
          { expression: 'Step 2: [16..30], mid=23 → 1928 < 1947 → low = 24', explanation: '7 cards left [24..30]; cards #16..#23 safely discarded.' },
          { expression: 'Step 3: [24..30], mid=27 → 1969 > 1947 → high = 26', explanation: '3 cards left [24..26]; cards #27..#30 safely discarded.' },
          { expression: 'Step 4: [24..26], mid=25 → 1947 == 1947 → return 25!', explanation: 'Found in 4 reveals (and even the hardest slot takes at most 5)!' },
        ],
        takeaway: 'Every step cuts the remaining interval `[low..high]` in half while keeping the invariant intact.',
      },
      goDeeper: {
        title: 'Exact Proof of the 2ᵏ − 1 Limit',
        body: 'With 1 reveal you can guarantee finding a target among 1 card (2¹ − 1). Each extra reveal inspects 1 middle card separating two sub-decks of size 2ᵏ⁻¹ − 1, giving 1 + 2(2ᵏ⁻¹ − 1) = 2ᵏ − 1. For k = 5, 2⁵ − 1 = 31!',
      },
    },
    yourTurn: {
      title: 'Pinpoint Where Shuffling Breaks Binary Search',
      prompt:
        'Open the **3. Shuffle & Break** deck below (or trace it right here): the same 31 Big History cards are shuffled so `1947` now sits at index `#4`, while the middle card `#15` holds `1687`. Step through binary search — at which exact step does the algorithm discard `1947`?',
      widget: {
        type: 'cs-bighistory-search',
        initialPhase: 'shuffle-break',
        targetYear: 1947,
        promptHint: 'Step through the shuffled deck and click "Reveal Where 1947 Was Hiding" to inspect the exact failure.',
      },
      quiz: {
        prompt: 'Why did binary search fail on Step 1 of the shuffled deck?',
        allowRetry: true,
        options: [
          {
            id: 'broke',
            label: 'It saw card #15 = 1687 < 1947 and discarded #0..#15 — throwing away 1947 at #4 because sorted order was violated.',
            isCorrect: true,
            feedback: 'Exact divergence! Without sorted order, `cards[15] < 1947` proves NOTHING about cards #0..#14, so `low = mid + 1` destroys the invariant on Step 1.',
          },
          {
            id: 'slow',
            label: 'It still found 1947, it just needed 6 reveals instead of 5.',
            isCorrect: false,
            feedback: 'Binary search never looks back at a discarded half — it finishes in 5 steps and returns `-1` (falsely claiming 1947 is absent)!',
          },
          {
            id: 'mid',
            label: 'It computed the wrong midpoint index.',
            isCorrect: false,
            feedback: '`mid = (0 + 30) // 2 = 15` was completely right; the broken assumption was trusting `1687 < 1947` on an unsorted deck.',
          },
        ],
      },
    },
    applyIt: {
      title: 'How Many Cards Can 6 Reveals Guarantee?',
      prompt:
        'Now that you know 5 reveals guarantee finding any target among `31` (`2⁵ − 1`) sorted cards, what is the MAXIMUM number of sorted cards you can guarantee searching in **6 reveals**?',
      mathInput: {
        prompt: 'Enter the maximum sorted deck size for 6 reveals:',
        placeholder: 'e.g. 63',
        acceptedAnswers: ['63'],
        hint: 'Your 1st reveal checks 1 middle card, leaving TWO sub-decks of 31 cards each: 31 + 1 + 31.',
        misconceptions: [
          { match: '62', feedback: 'Close! Don’t forget the middle card itself: 31 on the left + 1 middle + 31 on the right = 63!' },
          { match: '64', feedback: '2⁶ = 64; one slot short for guaranteed match on reveal 6 without checking the last split, so 2⁶ − 1 = 63.' },
          { match: '37', feedback: 'Each extra reveal DOUBLES capacity (plus 1), rather than adding 6.' },
        ],
        fallbackFeedback: 'Calculate 31 + 1 + 31 (or 2⁶ − 1).',
        successFeedback: 'Brilliant! 31 + 1 + 31 = 63 cards in 6 reveals — and 1,073,741,823 cards in just 30 reveals!',
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Bug-Free Binary Search Code',
        bridgeTitle: 'Next: Writing Binary Search Without Off-by-One Bugs',
        explanation: 'Translate the 31-card strategy into airtight Python and test empty, 1-card, and missing targets.',
        targetLessonId: 'cs-c-4-3',
      },
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Collective Learning Milestones',
        bridgeTitle: 'Big History: From Stars to Silicon',
        explanation: 'Explore the 13.8-billion-year timeline behind the scientific milestones in your 31-card deck.',
        targetLessonId: 'bighistory-stars',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-4-3',
    courseCode: 'CS4.3',
    unitId: 'cs-m4',
    title: 'Writing Binary Search Without Off-by-One Bugs',
    centralQuestion: 'Why do so many programmers get `low < high` vs `low <= high` wrong on their first binary search?',
    interactionSummary: 'Fix an off-by-one bug in a live Python `binary_search` function and verify 5 edge-case tests.',
    observableOutcome: 'Write iterative binary search in Python that passes empty, single-element, boundary, and absent-target tests.',
    prerequisiteIds: ['cs-c-4-2'],
    prerequisites: ['CS4.2 Model Lesson: Binary Search'],
    standardsTag: 'CSTA 3A-AP-15 · Loop Invariants & Off-by-One',
    tryFirst: {
      title: 'The 1-Element Failure',
      prompt:
        'A programmer writes `while low < high:` (strict `<` instead of `<=`). What happens when calling `binary_search([1947], 1947)` where `low = 0` and `high = 0`?',
      quiz: {
        prompt: 'What does `while low < high:` return for `binary_search([1947], 1947)`?',
        allowRetry: true,
        options: [
          {
            id: 'neg1',
            label: '`-1`! Because `0 < 0` is False, the loop never even checks index 0!',
            isCorrect: true,
            feedback: 'Exact first divergence! When `low == high`, 1 candidate card still remains — so the loop condition MUST be `low <= high`.',
          },
          {
            id: '0',
            label: 'It returns `0`.',
            isCorrect: false,
            feedback: 'Trace `low = 0, high = 0`: is `0 < 0` True? No! The loop exits immediately and returns `-1`.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Debug & Verify Binary Search in Python',
      prompt:
        'Run the tests below first — notice two subtle bugs (`low < high` AND `low = mid` infinite-loop trap!). Fix both lines so all 5 test cases pass.',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def binary_search(nums, target):
    low = 0
    high = len(nums) - 1
    while low < high:
        mid = (low + high) // 2
        if nums[mid] == target:
            return mid
        elif nums[mid] < target:
            low = mid
        else:
            high = mid - 1
    return -1`,
        editorHint: 'Fix line 4 to `while low <= high:` and line 9 to `low = mid + 1`.',
        functionTest: {
          fnName: 'binary_search',
          cases: [
            { label: 'Found in middle [2, 5, 9, 14, 21], target 9 → 2', args: [[2, 5, 9, 14, 21], 9], expected: 2 },
            { label: 'Right edge [2, 5, 9, 14, 21], target 21 → 4', args: [[2, 5, 9, 14, 21], 21], expected: 4 },
            { label: 'Single item [1947], target 1947 → 0', args: [[1947], 1947], expected: 0 },
            { label: 'Absent target [2, 5, 9], target 7 → -1', args: [[2, 5, 9], 7], expected: -1 },
            { label: 'Empty list [], target 5 → -1', args: [[], 5], expected: -1 },
          ],
        },
        promptHint: 'Run first to see the failures, fix both bugs, then verify 5/5 pass!',
      },
    },
    whyItWorks: {
      title: 'Three Rules Keep Binary Search Bug-Free',
      prompt:
        'Every time you write binary search with inclusive bounds `[low, high]`, verify three checkpoints: (1) `high = len(nums) - 1`, (2) `while low <= high`, (3) `low = mid + 1` and `high = mid - 1`.',
      workedExample: {
        title: 'Checking Empty List `[]`',
        problem: 'Trace `binary_search([], 5)`.',
        steps: [
          { expression: 'low = 0, high = 0 - 1 = -1', explanation: 'Interval `[0, -1]` is empty.' },
          { expression: 'while 0 <= -1 → False', explanation: 'Loop exits immediately without touching `nums[0]`.' },
          { expression: 'return -1', explanation: 'Cleanly reports not found with zero IndexErrors!' },
        ],
        takeaway: 'Good invariants handle empty and 1-element edge cases automatically without messy special-case `if`s.',
      },
      goDeeper: {
        title: 'Duplicate Targets & Leftmost Binary Search',
        body: 'When a sorted list contains repeated values like `[4, 7, 7, 7, 9]`, standard binary search can return ANY index of 7. Saving `ans = mid; high = mid - 1` finds the exact FIRST occurrence!',
      },
    },
    yourTurn: {
      title: 'Trace an Absent Target',
      prompt: 'On `nums = [10, 20, 30]` searching for `25`, how many iterations of `while low <= high` run before returning `-1`?',
      mathInput: {
        prompt: 'Enter the number of loop iterations:',
        placeholder: 'e.g. 2',
        acceptedAnswers: ['2'],
        hint: 'Iter 1: [0..2], mid=1 (20 < 25) → low=2. Iter 2: [2..2], mid=2 (30 > 25) → high=1. Now low(2) <= high(1) is False!',
        misconceptions: [
          { match: '3', feedback: 'Trace carefully: step 1 cuts [0..2] to [2..2]; step 2 checks index 2 (30) and sets high=1, stopping after just 2 checks.' },
        ],
        fallbackFeedback: 'Check step 1 (mid=1 → 20) and step 2 (mid=2 → 30).',
        successFeedback: 'Exactly 2 iterations! Even absent targets finish in ≤ ⌊log₂ n⌋ + 1 steps.',
      },
    },
    applyIt: {
      title: 'Spot the Infinite Loop Input',
      prompt: 'If a buggy binary search uses `high = mid` instead of `high = mid - 1`, which tiny sorted input + target triggers an infinite loop?',
      quiz: {
        prompt: 'Pick the minimal counterexample:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '`nums = [10]`, `target = 5` — mid is 0, 10 > 5 sets high = 0 again forever!',
            isCorrect: true,
            feedback: 'Smallest possible counterexample! When `low = high = mid = 0`, setting `high = mid` makes zero progress.',
          },
          {
            id: 'b',
            label: '`nums = [10]`, `target = 10`',
            isCorrect: false,
            feedback: 'When target matches `nums[0]`, it returns `0` immediately on the first check.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Sorting Algorithms',
        bridgeTitle: 'Next: Selection & Insertion Sort',
        explanation: 'Binary search needs sorted data — now see how computers actually put lists into order.',
        targetLessonId: 'cs-c-4-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-4-4',
    courseCode: 'CS4.4',
    unitId: 'cs-m4',
    title: 'Selection & Insertion Sort: Counting Comparisons and Moves',
    centralQuestion: 'Why does Insertion Sort fly on nearly sorted sensor logs while Selection Sort still does full quadratic work?',
    interactionSummary: 'Switch between Mixed, Already Sorted, Reversed, and Repeated inputs in the Sorting Cost Instrument and compare exact comparisons and moves.',
    observableOutcome: 'Contrast Selection Sort and Insertion Sort by counting comparisons and moves across best-case and worst-case inputs.',
    prerequisiteIds: ['cs-c-4-1'],
    prerequisites: ['CS4.1 Linear Search'],
    standardsTag: 'CSTA 3B-AP-11 · Quadratic Sorting',
    tryFirst: {
      title: 'Sorting an Already-Sorted Hand of Cards',
      prompt:
        'Suppose 10 timestamped readings arrive ALREADY in ascending order `[1, 2, 3, ..., 10]`. Which sorting strategy notices right away in ~9 comparisons?',
      quiz: {
        prompt: 'Which sort finishes an already-sorted 10-item list in just 9 comparisons?',
        allowRetry: true,
        options: [
          {
            id: 'ins',
            label: 'Insertion Sort — each card compares once against its left neighbor, sees it’s already in place, and stops!',
            isCorrect: true,
            feedback: 'Exactly! Insertion Sort adapts to existing order — O(n) best case, O(n²) worst case.',
          },
          {
            id: 'sel',
            label: 'Selection Sort',
            isCorrect: false,
            feedback: 'Selection Sort scans the ENTIRE remaining unsorted suffix every single round to find the minimum — always 45 comparisons on 10 items!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Instrument Comparisons, Moves & Memory Live',
      prompt:
        'Click through **Mixed**, **Already Sorted**, **Reversed (Worst)**, and **Repeated Values** below. Watch how Insertion Sort’s comparison count plunges on Already Sorted while Selection Sort stays stuck at 45!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'sort-compare',
        promptHint: 'Compare Already Sorted vs Reversed across Selection, Insertion, and Merge Sort.',
      },
    },
    whyItWorks: {
      title: 'Two Nested Loops Produce n(n − 1) / 2 Comparisons',
      prompt:
        'Selection Sort scans `n − 1`, then `n − 2`, ..., down to `1` item: `1 + 2 + ... + (n − 1) = n(n − 1)/2`, which grows like `n² / 2` (O(n²)).',
      workedExample: {
        title: 'Tracing Insertion Sort on `[8, 3, 5, 1]`',
        problem: 'Insert each card into the sorted prefix on the left.',
        steps: [
          { expression: 'Insert 3 into [8] → [3, 8]', explanation: '1 comparison, 1 shift.' },
          { expression: 'Insert 5 into [3, 8] → [3, 5, 8]', explanation: 'Shifts 8 right, stops at 3.' },
          { expression: 'Insert 1 into [3, 5, 8] → [1, 3, 5, 8]', explanation: 'Shifts 8, 5, 3 right — worst case when smallest item arrives last!' },
        ],
        takeaway: 'Both Selection and Insertion Sort use O(1) extra memory (in-place), but both hit O(n²) comparisons on reversed lists.',
      },
      goDeeper: {
        title: 'Why Python’s Built-in `Timsort` Uses Insertion Sort Inside',
        body: 'Python’s `sorted()` uses Timsort — a hybrid of Merge Sort and Insertion Sort! On small or nearly-sorted chunks of real-world data, Insertion Sort’s O(n) best case and tiny overhead make it blazingly fast.',
      },
    },
    yourTurn: {
      title: 'Calculate Selection Sort Comparisons',
      prompt: 'For a list of `n = 10` items, Selection Sort always performs `10 × 9 / 2 = 45` comparisons. If you double the list to `n = 20`, how many comparisons does Selection Sort perform?',
      mathInput: {
        prompt: 'Enter the exact number of comparisons for n = 20:',
        placeholder: 'e.g. 190',
        acceptedAnswers: ['190'],
        hint: 'Use n × (n − 1) / 2 = 20 × 19 / 2.',
        misconceptions: [
          { match: '90', feedback: '90 is 2 × 45 (linear scaling) — quadratic O(n²) roughly QUADRUPLES when n doubles!' },
          { match: '200', feedback: 'Almost! Remember we do not compare an element with itself: 20 × 19 / 2 = 190.' },
        ],
        fallbackFeedback: 'Compute 20 × 19 / 2.',
        successFeedback: '190 comparisons — over 4× as much work when input merely doubled!',
      },
    },
    applyIt: {
      title: 'When Nearly-Sorted Sensor Data Arrives',
      prompt: 'A field station logs readings once per minute; occasionally a network packet arrives 1–2 minutes late. Which simple sort handles this almost-sorted stream with near-O(n) effort?',
      quiz: {
        prompt: 'Choose the adaptive sort:',
        allowRetry: true,
        options: [
          {
            id: 'ins',
            label: 'Insertion Sort — out-of-order packets shift back just 1 or 2 slots.',
            isCorrect: true,
            feedback: 'Yes! Insertion Sort takes O(n + k) time where k is the number of inverted pairs.',
          },
          {
            id: 'sel',
            label: 'Selection Sort',
            isCorrect: false,
            feedback: 'Selection Sort cannot take advantage of near-sortedness — it still performs all n(n − 1)/2 comparisons.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Merge Sort (O(n log n))',
        bridgeTitle: 'Next: Divide & Conquer — Merge Sort',
        explanation: 'Break the O(n²) barrier by splitting lists in half and merging sorted halves.',
        targetLessonId: 'cs-c-4-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-4-5',
    courseCode: 'CS4.5',
    unitId: 'cs-m4',
    title: 'Divide & Conquer: Merge Sort and Why Splitting Wins',
    centralQuestion: 'How does splitting a list into halves drop sorting from 1,000,000 operations down to ~10,000?',
    interactionSummary: 'Compare Merge Sort’s comparisons and extra memory against Selection and Insertion Sort on reversed inputs.',
    observableOutcome: 'Trace the split-and-merge phases of Merge Sort and explain its O(n log n) time and O(n) space trade-off.',
    prerequisiteIds: ['cs-c-4-4'],
    prerequisites: ['CS4.4 Quadratic Sorting'],
    standardsTag: 'CSTA 3B-AP-11 · Divide & Conquer',
    tryFirst: {
      title: 'Merging Two Already-Sorted Piles',
      prompt:
        'Suppose you hold two ALREADY sorted stacks of 50 cards each (`[1, 4, 9, ...]` and `[2, 3, 10, ...]`). How many comparisons at most does it take to merge them into one sorted stack of 100?',
      quiz: {
        prompt: 'What is the worst-case comparison count to merge two sorted lists totaling 100 items?',
        allowRetry: true,
        options: [
          {
            id: 'lin',
            label: 'At most 99 comparisons — just compare the two front cards and take the smaller one each time!',
            isCorrect: true,
            feedback: 'Yes! Merging two sorted halves is strictly linear O(n) because you only ever inspect the two fronts.',
          },
          {
            id: 'quad',
            label: 'About 5,000 comparisons.',
            isCorrect: false,
            feedback: 'Because each half is ALREADY sorted, the smallest remaining card MUST be at the front of either the left or right half!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Compare Merge Sort on Reversed Data',
      prompt:
        'Select **Reversed (Worst)** in the Sorting Cost Instrument below. Compare Merge Sort’s comparisons against Insertion/Selection Sort — AND notice the **extra slots** column!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'sort-compare',
        promptHint: 'Switch to Reversed (Worst): Merge Sort uses far fewer comparisons, but allocates O(n) extra memory slots.',
      },
    },
    whyItWorks: {
      title: 'log₂(n) Levels × O(n) Merge Work per Level = O(n log n)',
      prompt:
        'Splitting `n` items in half reaches single-item lists (already sorted!) in `log₂(n)` levels. Merging back up across each level touches all `n` items once → `n × log₂(n)` total work!',
      formulaReveal: {
        equation: 'Levels = ⌈log₂(n)⌉   ×   Work per level = n   →   O(n log n)',
        caption: 'For n = 1,000: n² = 1,000,000 vs n log₂ n ≈ 10,000 — a 100× speedup!',
      },
      workedExample: {
        title: 'Tracing Merge Sort on `[9, 3, 7, 1]`',
        problem: 'Split to size 1, then merge pairs.',
        steps: [
          { expression: 'Split: [9, 3, 7, 1] → [9, 3] and [7, 1] → [9], [3], [7], [1]', explanation: 'Base case: every 1-element list is trivially sorted!' },
          { expression: 'Merge level 1: [3, 9] and [1, 7]', explanation: '2 small linear merges.' },
          { expression: 'Merge level 2: [3, 9] + [1, 7] → [1, 3, 7, 9]', explanation: 'Compare fronts: 1 < 3, 3 < 7, 7 < 9, then append 9.' },
        ],
        takeaway: 'Merge Sort guarantees O(n log n) even on worst-case reversed input — at the cost of O(n) extra memory for the merged array.',
      },
      goDeeper: {
        title: 'Comparison-Sort Lower Bound Ω(n log n)',
        body: 'Because n items have n! possible orderings and each comparison yields 1 bit of information, NO comparison-based sort can beat log₂(n!) ≈ n log₂ n comparisons in the worst case!',
      },
    },
    yourTurn: {
      title: 'Spot the Time-Space Trade-Off',
      prompt: 'Merge Sort beats Selection Sort dramatically on time for large `n`, yet what resource does Merge Sort use MORE of?',
      quiz: {
        prompt: 'What extra cost does standard Merge Sort pay?',
        allowRetry: true,
        options: [
          {
            id: 'mem',
            label: 'Extra memory: O(n) auxiliary space to hold merged lists (vs O(1) for Selection/Insertion Sort).',
            isCorrect: true,
            feedback: 'Exact! Buying faster speed with extra RAM is one of the deepest recurring themes in computer science.',
          },
          {
            id: 'sorted',
            label: 'It requires the input to already be sorted first.',
            isCorrect: false,
            feedback: 'Merge Sort sorts ANY input order — binary search is what requires sorted input.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Stability on Tied Timestamps',
      prompt:
        'When merging two halves with equal minute timestamps (`left[i] == right[j]`), taking `left[i]` first (`<=`) keeps earlier records before later ones. Why is that "stability" useful for field station logs?',
      quiz: {
        prompt: 'Why does a stable sort matter for multi-column data?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'If two readings share the same minute, their original arrival order is preserved predictably.',
            isCorrect: true,
            feedback: 'Yes! Both Merge Sort (with `<=`) and Python’s built-in `sorted()` are guaranteed stable.',
          },
          {
            id: 'b',
            label: 'It deletes duplicate timestamps automatically.',
            isCorrect: false,
            feedback: 'Sorting never deletes elements — stability preserves the relative order of equal keys.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Introductory Recursion',
        bridgeTitle: 'Next: Introductory Recursion — Base Cases & Shrinking Problems',
        explanation: 'See how Merge Sort splits itself using a function that calls itself on smaller slices.',
        targetLessonId: 'cs-c-4-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-4-6',
    courseCode: 'CS4.6',
    unitId: 'cs-m4',
    title: 'Introductory Recursion: Base Cases & Shrinking Problems',
    centralQuestion: 'How can a function call ITSELF without spiraling into infinity?',
    interactionSummary: 'Step through a recursive Python `factorial(4)` function and watch each call shrink toward the base case.',
    observableOutcome: 'Identify the base case and shrinking recursive step of a recursive Python function and trace its return values.',
    prerequisiteIds: ['cs-c-2-10', 'cs-c-3-5'],
    prerequisites: ['CS2.10 Scope', 'CS3.5 Stacks'],
    standardsTag: 'CSTA 3B-AP-13 · Recursion Fundamentals',
    tryFirst: {
      title: 'Two Essential Ingredients',
      prompt:
        'Look at:\n```python\ndef countdown(n):\n    print(n)\n    countdown(n - 1)\n```\nWhat is missing from this recursive function?',
      quiz: {
        prompt: 'Why does `countdown(3)` crash with RecursionError?',
        allowRetry: true,
        options: [
          {
            id: 'base',
            label: 'It has no BASE CASE (`if n <= 0: return`) to stop calling itself!',
            isCorrect: true,
            feedback: 'Exactly! Without a base case, it prints 3, 2, 1, 0, -1, -2... until Python’s call stack overflows.',
          },
          {
            id: 'syntax',
            label: 'Python forbids a function from calling itself.',
            isCorrect: false,
            feedback: 'Python supports recursion natively — it just needs a stopping base case!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Step Through Recursive `factorial(4)` Live',
      prompt:
        'Step through `factorial(4)` below. Watch `n` shrink `4 → 3 → 2 → 1` down to the base case, and then watch the products unwind back up!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)
ans = factorial(4)
print(ans)`,
        pauseBeforeStep: 6,
        predictQuestion: 'When `factorial(1)` hits line 2 (`if n <= 1:`), what value does it return back to `factorial(2)`?',
        predictOptions: [
          {
            id: '1',
            label: '1 — then factorial(2) computes 2 * 1 = 2, factorial(3) computes 6, factorial(4) computes 24!',
            isCorrect: true,
            feedback: 'Clean call-stack unwinding! 1 → 2 → 6 → 24.',
          },
          {
            id: '0',
            label: '0',
            isCorrect: false,
            feedback: 'If the base case returned 0, every product `n * 0` would collapse to 0! Line 3 returns `1`.',
          },
        ],
        promptHint: 'Step through the shrinking calls 4 → 3 → 2 → 1 and watch `ans` become 24.',
      },
    },
    whyItWorks: {
      title: 'Base Case + Strictly Smaller Subproblem',
      prompt:
        'Recursion is mathematical induction in code: (1) solve the tiniest input directly (base case); (2) express a larger input in terms of a STRICTLY SMALLER call that moves toward the base case.',
      workedExample: {
        title: 'Recursive List Sum',
        problem: 'Sum `[5, 2, 8]` recursively.',
        steps: [
          { expression: 'Base case: if len(xs) == 0: return 0', explanation: 'Empty list sums to 0.' },
          { expression: 'Recursive step: return xs[0] + rec_sum(xs[1:])', explanation: 'Each slice `xs[1:]` is 1 item shorter → guaranteed to hit `[]`!' },
          { expression: '5 + (2 + (8 + 0)) = 15', explanation: 'Each stack frame holds its own `xs[0]` waiting for the subcall.' },
        ],
        takeaway: 'Every active recursive call sits on the Call Stack — so recursion depth uses O(depth) stack memory!',
      },
      goDeeper: {
        title: 'Recursion vs. Iteration',
        body: 'Anything written recursively can also be written iteratively with a loop (and explicit stack if needed). Recursion shines brightest on branching structures like trees and divide-and-conquer!',
      },
    },
    yourTurn: {
      title: 'Trace a Recursive Function',
      prompt:
        'What does `mystery(4)` return?\n```python\ndef mystery(n):\n    if n == 0:\n        return 0\n    return n + mystery(n - 1)\n```',
      mathInput: {
        prompt: 'Enter the return value of mystery(4):',
        placeholder: 'e.g. 10',
        acceptedAnswers: ['10'],
        hint: 'Unwind: 4 + mystery(3) = 4 + 3 + 2 + 1 + 0.',
        misconceptions: [
          { match: '24', feedback: 'Check the operator on line 4: it is `+` (sum), not `*` (factorial)!' },
        ],
        fallbackFeedback: 'Add 4 + 3 + 2 + 1 + 0.',
        successFeedback: 'Exactly 10! Recursive sum of 1..n.',
      },
    },
    applyIt: {
      title: 'Spot the Non-Shrinking Recursive Call',
      prompt: 'If someone writes `def bad(n): if n == 0: return 0; return bad(n + 1)` and calls `bad(3)`, why does it crash even though it HAS a base case?',
      quiz: {
        prompt: 'What rule of recursion did `bad(3)` violate?',
        allowRetry: true,
        options: [
          {
            id: 'dir',
            label: '`n + 1` moves AWAY from the base case `n == 0` (3 → 4 → 5 → ...), never reaching it!',
            isCorrect: true,
            feedback: 'Yes! A base case alone isn’t enough — every recursive call must make strict progress TOWARD the base case.',
          },
          {
            id: 'zero',
            label: 'Base cases cannot test `n == 0`.',
            isCorrect: false,
            feedback: '`n == 0` is a great base case — the bug is incrementing `n + 1` instead of decrementing `n - 1`!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Tree Recursion',
        bridgeTitle: 'Next: Recursion on Trees & Nested Structures',
        explanation: 'See where recursion truly beats plain loops: nested folders and branching trees.',
        targetLessonId: 'cs-c-4-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-4-7',
    courseCode: 'CS4.7',
    unitId: 'cs-m4',
    title: 'Recursion on Trees & Nested Structures',
    centralQuestion: 'Why is a 4-line recursive function the cleanest way to measure the size of arbitrarily deep nested folders?',
    interactionSummary: 'Click any folder or leaf file in the Tree Hierarchy Lab to watch base cases vs. recursive sums evaluate.',
    observableOutcome: 'Explain how tree recursion decomposes a hierarchy into leaf base cases and child subproblems.',
    prerequisiteIds: ['cs-c-4-6', 'cs-c-3-7'],
    prerequisites: ['CS4.6 Recursion', 'CS3.7 Trees'],
    standardsTag: 'CSTA 3B-AP-13 · Recursive Tree Traversal',
    tryFirst: {
      title: 'Why Plain `for` Loops Struggle with Unknown Depth',
      prompt:
        'A folder might contain files, OR subfolders, OR sub-sub-subfolders 10 levels deep. Why can’t a fixed pair of nested `for` loops handle arbitrary folder depth?',
      quiz: {
        prompt: 'Why is recursion ideal for trees of unknown depth?',
        allowRetry: true,
        options: [
          {
            id: 'sub',
            label: 'Every subfolder is itself a smaller tree, so calling `total_size(child)` handles 1 level or 100 levels with the exact same 4 lines.',
            isCorrect: true,
            feedback: 'Exact! The structure of the code mirrors the self-similar structure of the data.',
          },
          {
            id: 'fast',
            label: 'Recursion skips reading leaf files.',
            isCorrect: false,
            feedback: 'It still visits every leaf file once — its superpower is handling arbitrary nesting depth cleanly.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Explore Base Cases vs. Recursive Nodes',
      prompt:
        'Click leaf files (`day1.csv`, `frost.txt`) and then parent folders (`logs/`, `odyssey_station/`) below. Notice how every leaf hits the base case immediately, while every folder sums its recursive child calls.',
      widget: {
        type: 'cs-graph-tree',
        mode: 'tree-folders',
        promptHint: 'Compare leaf base cases (fixed KB) against folder recursive cases (sum of children).',
      },
    },
    whyItWorks: {
      title: 'Tree Depth = Maximum Call Stack Height',
      prompt:
        'Because every child sits one level closer to the leaves, recursion is guaranteed to hit a leaf base case and stop — visiting every node in the tree exactly once (O(N) time).',
      workedExample: {
        title: 'Computing Tree Height Recursively',
        problem: 'Find the maximum depth of a folder tree.',
        steps: [
          { expression: 'Base case (leaf): return 0', explanation: 'A file has 0 levels beneath it.' },
          { expression: 'Recursive case: return 1 + max(height(c) for c in children)', explanation: 'One step deeper than the tallest child subtree.' },
          { expression: 'odyssey_station/ → 1 + max(1, 1, 0) = 2', explanation: 'Depth is 2 steps from root to day1.csv.' },
        ],
        takeaway: 'Tree algorithms follow one universal blueprint: handle leaf (or empty node), recurse on each child, combine results.',
      },
      goDeeper: {
        title: 'Why Balanced Trees Stay Fast',
        body: 'A balanced binary tree of 1,000,000 nodes has height ~20 (O(log n)), whereas a lopsided chain tree has height 1,000,000 (O(n)) — keeping trees balanced keeps recursive lookup lightning-fast!',
      },
    },
    yourTurn: {
      title: 'Count Total Visits',
      prompt: 'If a folder tree has 5 folders and 20 files (25 nodes total), how many times is `total_size(node)` called when starting at the root?',
      mathInput: {
        prompt: 'Enter the total number of calls:',
        placeholder: 'e.g. 25',
        acceptedAnswers: ['25'],
        hint: 'Each node in a tree has exactly one parent (except the root), so every single node is visited exactly once.',
        misconceptions: [
          { match: '20', feedback: 'Don’t forget the 5 folder nodes themselves — `total_size` is called on every folder AND every file!' },
        ],
        fallbackFeedback: 'Add 5 folders + 20 files = 25 total nodes.',
        successFeedback: 'Exactly 25 calls — linear O(N) in the total number of nodes!',
      },
    },
    applyIt: {
      title: 'Empty Folder Edge Case',
      prompt: 'What should `total_size(empty_folder)` return if a folder exists with `children = []` (zero files inside)?',
      quiz: {
        prompt: 'What is the clean return value for an empty folder?',
        allowRetry: true,
        options: [
          {
            id: '0',
            label: '0 KB — looping over `children = []` runs 0 times and sums cleanly to 0!',
            isCorrect: true,
            feedback: 'Clean! Initializing `total = 0` before looping over children handles empty folders with zero crashes.',
          },
          {
            id: 'err',
            label: 'It must crash because there are no files.',
            isCorrect: false,
            feedback: 'Empty folders are completely valid in real filesystems — `total = 0` handles them naturally.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Time Complexity & Big-O',
        bridgeTitle: 'Next: Time Complexity — Recognizing O(1), O(log n), O(n), O(n log n), O(n²)',
        explanation: 'Unify every search, sort, and data structure you built onto one clear growth map.',
        targetLessonId: 'cs-c-4-8',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-4-8',
    courseCode: 'CS4.8',
    unitId: 'cs-m4',
    title: 'Time Complexity: Recognizing O(1), O(log n), O(n), O(n log n), O(n²)',
    centralQuestion: 'Why does Big-O care about the SHAPE of growth as `n` gets huge rather than exact millisecond timings?',
    interactionSummary: 'Sweep input size `n` from 16 to 10,000 in the Complexity Observatory to compare all five core Big-O classes.',
    observableOutcome: 'Classify common code patterns into O(1), O(log n), O(n), O(n log n), or O(n²) and predict scaling behavior.',
    prerequisiteIds: ['cs-c-4-2', 'cs-c-4-5'],
    prerequisites: ['CS4.2 Binary Search', 'CS4.5 Merge Sort'],
    standardsTag: 'CSTA 3B-AP-11 · Asymptotic Time Complexity',
    tryFirst: {
      title: 'Faster Laptop vs. Better Algorithm',
      prompt:
        'Suppose Alice runs an O(n²) algorithm on a supercomputer 100× faster than Bob’s laptop, while Bob runs an O(n log n) algorithm. As `n` grows to 1,000,000, who finishes first?',
      quiz: {
        prompt: 'Who wins at n = 1,000,000?',
        allowRetry: true,
        options: [
          {
            id: 'bob',
            label: 'Bob by a landslide! n² = 10¹² (even ÷100 is 10¹⁰ ops), while n log₂ n ≈ 2 × 10⁷ — Bob is ~500× faster!',
            isCorrect: true,
            feedback: 'That is why algorithm design beats hardware upgrades whenever data scales!',
          },
          {
            id: 'alice',
            label: 'Alice, because a 100× faster CPU always wins.',
            isCorrect: false,
            feedback: 'A constant 100× speedup only helps for tiny n — once n passes ~1,000, n² overwhelms n log n completely.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Watch the Five Big-O Classes Separate',
      prompt:
        'Click `n = 16`, `64`, `256`, `1,024`, and `10,000` below. Observe how O(1) never moves, O(log n) barely budges (4 → 14), while O(n²) explodes to 100,000,000!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'complexity-scale',
        initialN: 256,
        promptHint: 'Compare O(log n) vs O(n²) at n = 10,000 — a ratio of over 7,000,000×!',
      },
    },
    whyItWorks: {
      title: 'Reading Big-O Directly from Code Structure',
      prompt:
        'Big-O drops constant factors (`3n + 5 → O(n)`) so we can see how work scales when `n` grows 10× or 1,000×.',
      workedExample: {
        title: 'Quick Pattern Recognition Guide',
        problem: 'Recognize the Big-O of five everyday Python snippets.',
        steps: [
          { expression: 'O(1): xs[0], d[key], x in my_set', explanation: 'Constant work independent of n.' },
          { expression: 'O(log n): while low <= high: halve interval', explanation: 'Binary search on sorted data.' },
          { expression: 'O(n): single loop `for x in xs:`', explanation: 'Linear scan, sum, min/max, filter.' },
          { expression: 'O(n log n): sorted(xs) / Merge Sort', explanation: 'Splitting log n levels × n work per level.' },
          { expression: 'O(n²): nested loops comparing all pairs `(i, j)`', explanation: 'Checking every pair or Selection/Insertion Sort worst case.' },
        ],
        takeaway: 'Always ask: "If my dataset grows 10× tomorrow, does my runtime grow 1×, +3 steps, 10×, ~13×, or 100×?"',
      },
      goDeeper: {
        title: 'Hidden Loops Inside One-Liners!',
        body: 'Watch out for hidden O(n) operations inside a loop! Writing `for m in range(n): if m in my_list:` looks like ONE loop, but `m in my_list` is itself an O(n) scan — making the whole loop O(n²)! Switching `my_list` to `my_set` fixes it to O(n).',
      },
    },
    yourTurn: {
      title: 'Spot the Hidden O(n²) Loop',
      prompt:
        'Look at:\n```python\nfor m in range(start, end + 1):\n    if m not in observed_minutes_list:\n        missing.append(m)\n```\nWhat is the time complexity if `observed_minutes_list` is a `list` vs a `set` (both size n)?',
      quiz: {
        prompt: 'Compare `list` vs `set` inside that loop:',
        allowRetry: true,
        options: [
          {
            id: 'n2-n',
            label: 'O(n²) with a `list`, dropping to O(n) when `observed_minutes` is a `set`!',
            isCorrect: true,
            feedback: 'Brilliant! Checking `m not in list` scans up to n items on EVERY iteration of the outer loop.',
          },
          {
            id: 'both-n',
            label: 'Both are O(n) because there is only one `for` keyword.',
            isCorrect: false,
            feedback: 'Python’s `in` operator on a `list` hides an internal linear scan loop!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Rank Growth Rates from Fastest to Slowest',
      prompt: 'For large `n = 100,000`, which ordering ranks algorithms from FEWEST operations to MOST operations?',
      quiz: {
        prompt: 'Choose the correct ascending order of operation counts:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'O(1) < O(log n) < O(n) < O(n log n) < O(n²)',
            isCorrect: true,
            feedback: 'Exact hierarchy! Keep this ladder in mind whenever you choose an algorithm or data structure.',
          },
          {
            id: 'b',
            label: 'O(1) < O(n) < O(log n) < O(n²) < O(n log n)',
            isCorrect: false,
            feedback: 'Remember `log₂(100,000) ≈ 17` is vastly smaller than `100,000`, so `O(log n)` beats `O(n)` and `O(n log n)` beats `O(n²)`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Space Complexity & Trade-offs',
        bridgeTitle: 'Next: Space Complexity & Time-Space Trade-offs',
        explanation: 'Count extra memory alongside time so you know when trading RAM for speed is worth it.',
        targetLessonId: 'cs-c-4-9',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-4-9',
    courseCode: 'CS4.9',
    unitId: 'cs-m4',
    title: 'Space Complexity & Time-Space Trade-offs',
    centralQuestion: 'When is it smart to spend extra memory to make a program dramatically faster?',
    interactionSummary: 'Compare extra memory slots vs. operation counts across sorting and duplicate-detection strategies.',
    observableOutcome: 'Analyze auxiliary space complexity (O(1) vs O(n)) and justify deliberate time-space trade-offs.',
    prerequisiteIds: ['cs-c-4-8', 'cs-c-3-3'],
    prerequisites: ['CS4.8 Time Complexity', 'CS3.3 Sets'],
    standardsTag: 'CSTA 3B-AP-11 · Space Complexity',
    tryFirst: {
      title: 'Detecting Duplicate Timestamps Two Ways',
      prompt:
        'You need to check whether a list of `n` timestamps contains any duplicate. Way A compares every pair `(i, j)` using zero extra collections. Way B adds each timestamp into a `seen = set()` and stops if it’s already in `seen`. Compare their time AND extra memory!',
      quiz: {
        prompt: 'How do Way A and Way B trade off time and extra space?',
        allowRetry: true,
        options: [
          {
            id: 'trade',
            label: 'Way A: O(n²) time, O(1) space. Way B: O(n) time, O(n) space.',
            isCorrect: true,
            feedback: 'Classic time-space trade-off! Spending O(n) memory for a `seen` set slashes runtime from O(n²) to O(n).',
          },
          {
            id: 'both1',
            label: 'Way B uses O(1) extra space because a set is one variable.',
            isCorrect: false,
            feedback: 'One variable pointing to a set of `n` items still holds up to `n` elements in RAM → O(n) space!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Inspect Memory Slots vs. Comparisons',
      prompt:
        'Look at the extra memory slots in the Sorting Lab below: Selection & Insertion Sort use just 2 extra slots (O(1)), while Merge Sort allocates `n` extra slots (O(n)) to earn O(n log n) speed!',
      widget: {
        type: 'cs-algorithm-lab',
        mode: 'sort-compare',
        promptHint: 'Compare the extra memory slots column alongside comparisons on Reversed input.',
      },
    },
    whyItWorks: {
      title: 'Auxiliary Space Counts What YOUR Algorithm Allocates',
      prompt:
        'Space complexity measures extra memory beyond the input itself: a few loop counters (`low, mid, high`) = O(1); copying lists, building a `seen` set, or recursing `n` frames deep = O(n).',
      workedExample: {
        title: 'Three Ways to Check Duplicates on `n = 100,000`',
        problem: 'Compare memory and runtime across three designs.',
        steps: [
          { expression: 'Nested pair check: O(n²) time, O(1) space', explanation: 'Tiny RAM, painfully slow (5 billion checks!).' },
          { expression: 'Sort in-place, then check adjacent items: O(n log n) time, O(1) space', explanation: 'Great middle ground when RAM is tight (like a tiny field-station microcontroller).' },
          { expression: 'Hash set `seen`: O(n) time, O(n) space', explanation: 'Fastest option when you have spare RAM.' },
        ],
        takeaway: 'There is rarely one "always best" algorithm — engineering means matching time and space limits to the real hardware.',
      },
      goDeeper: {
        title: 'Call-Stack Space in Recursion',
        body: 'Even if a recursive function creates zero lists, `factorial(10000)` puts 10,000 frames on the call stack (O(n) space), whereas an iterative `for` loop computes it in O(1) space!',
      },
    },
    yourTurn: {
      title: 'Space Complexity of Iterative Binary Search',
      prompt: 'Iterative binary search stores only `low`, `high`, and `mid` while searching 1,000,000 sorted items. What is its auxiliary space complexity?',
      quiz: {
        prompt: 'Choose the auxiliary space complexity of iterative binary search:',
        allowRetry: true,
        options: [
          {
            id: 'o1',
            label: 'O(1) — just 3 integer variables regardless of whether n is 31 or 1,000,000!',
            isCorrect: true,
            feedback: 'Yes! Iterative binary search is O(log n) time and O(1) extra space.',
          },
          {
            id: 'on',
            label: 'O(n), because it copies half the array each time.',
            isCorrect: false,
            feedback: 'Using `low` and `high` indices never copies the array — it only moves two integer pointers!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Pick the Right Strategy for a Tiny Sensor Chip',
      prompt: 'A battery-powered mountain weather logger has only 8 KB of free RAM, so it cannot copy a large array into a second hash set, yet it has 2,000 readings to check for duplicate minutes. Which strategy fits?',
      quiz: {
        prompt: 'Choose the best engineering compromise:',
        allowRetry: true,
        options: [
          {
            id: 'sort',
            label: 'Sort in-place (low memory) and scan adjacent pairs `readings[i] == readings[i - 1]` in one pass.',
            isCorrect: true,
            feedback: 'Smart systems engineering! Once sorted, any duplicate MUST sit right next to its twin.',
          },
          {
            id: 'set',
            label: 'Copy all 2,000 records into three extra dictionaries.',
            isCorrect: false,
            feedback: 'That violates the strict 8 KB RAM budget!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Systematic Testing & Real-World Data',
        bridgeTitle: 'Next Module: Testing, Debugging & Connecting to the Outside World',
        explanation: 'Put everything together: build bulletproof test suites, parse real CSV files, trace server requests, and build the Odyssey Field Station Capstone!',
        targetLessonId: 'cs-c-5-1',
      },
    ],
  }),
];
