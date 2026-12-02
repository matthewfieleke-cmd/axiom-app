import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

export const CS_MODULE_3_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-c-3-1',
    courseCode: 'CS3.1',
    unitId: 'cs-m3',
    title: 'Lists & Indexing: Ordered Collections & Off-by-One Traps',
    centralQuestion: 'Why does the last item of a 5-element list sit at index 4 instead of index 5?',
    interactionSummary: 'Inspect 0-based and negative list indices interactively and append new readings.',
    observableOutcome: 'Access first, last, and interior elements of Python lists without IndexError off-by-one mistakes.',
    prerequisiteIds: ['cs-c-2-10'],
    prerequisites: ['CS2.10 Scope & Functions'],
    standardsTag: 'CSTA 3A-AP-14 · Lists & Indexing',
    tryFirst: {
      title: 'The IndexError at `len(xs)`',
      prompt:
        'Suppose `years = [1543, 1687, 1859, 1947]`. A programmer tries to read the last year with `years[len(years)]`. What happens?',
      quiz: {
        prompt: 'What happens when Python evaluates `years[4]`?',
        allowRetry: true,
        options: [
          {
            id: 'oob',
            label: 'IndexError! Valid indices are 0, 1, 2, 3 — the last item is `years[len(years) - 1]` (or `years[-1]`).',
            isCorrect: true,
            feedback: 'Yes! Because counting starts at 0 (offset from the start), a list of length N ends at index N − 1.',
          },
          {
            id: '1947',
            label: 'It returns 1947.',
            isCorrect: false,
            feedback: 'Count from 0: index 0 is 1543, 1 is 1687, 2 is 1859, 3 is 1947 — index 4 steps right past the end!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Inspect Positive & Negative Indices Live',
      prompt:
        'Click items in the list below and append new ones. Notice how index `[0]` is always the first item, `[len - 1]` and `[-1]` always point to the last item!',
      widget: {
        type: 'cs-data-structure',
        mode: 'list',
        initialItems: ['mercury', 'venus', 'earth', 'mars'],
        promptHint: 'Append "jupiter" and observe how both len(items) and the negative indices update.',
      },
    },
    whyItWorks: {
      title: 'An Index Is a Distance from the Start',
      prompt:
        'In computer memory, a list stores items consecutively. Index `i` means "jump `i` slots past the start" — so the very first slot is 0 jumps away!',
      workedExample: {
        title: 'Safe First & Last Access',
        problem: 'Read the earliest and latest sorted timestamps from `mins`.',
        steps: [
          { expression: 'if len(mins) == 0: return None', explanation: 'Even mins[0] crashes on an empty list!' },
          { expression: 'first = mins[0]', explanation: '0 steps from start.' },
          { expression: 'last = mins[len(mins) - 1]  # same as mins[-1]', explanation: 'Avoids off-by-one past the end.' },
        ],
        takeaway: '0-based indexing means `len(xs)` is always ONE PAST the final valid index.',
      },
      goDeeper: {
        title: 'Why O(1) Random Access Works',
        body: 'Because elements live contiguously in memory, finding `arr[i]` takes a single address calculation `base + i * item_size` — just as fast for item 999,999 as for item 0!',
      },
    },
    yourTurn: {
      title: 'Trace List Slicing',
      prompt: 'If `xs = [10, 20, 30, 40, 50]`, what list does the slice `xs[1:4]` produce?',
      quiz: {
        prompt: 'Select the exact slice `xs[1:4]`:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '[20, 30, 40] (starts at index 1, stops BEFORE index 4)',
            isCorrect: true,
            feedback: 'Clean! Just like `range(1, 4)`, slices include the start index and exclude the stop index — so length is always `4 - 1 = 3`.',
          },
          {
            id: 'b',
            label: '[10, 20, 30, 40]',
            isCorrect: false,
            feedback: 'Index 1 is 20 (index 0 is 10).',
          },
          {
            id: 'c',
            label: '[20, 30, 40, 50]',
            isCorrect: false,
            feedback: 'The stop index `4` is exclusive, so index 4 (50) is not included.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Binary Search Sets `high = len(cards) - 1`',
      prompt:
        'In our 31-card Big History binary search, why must we initialize `high = len(cards) - 1` (30) instead of `high = len(cards)` (31)?',
      quiz: {
        prompt: 'What breaks if `high` starts at 31 on a 31-card list?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'When searching for a value larger than every card, `mid` can reach 31 and crash with IndexError.',
            isCorrect: true,
            feedback: 'Exactly! Keeping `[low, high]` strictly inside `0..len-1` preserves the valid-index invariant.',
          },
          {
            id: 'b',
            label: 'It makes binary search skip card #0.',
            isCorrect: false,
            feedback: 'Card #0 is still reachable via `low = 0`; the danger is indexing `cards[31]` off the right edge!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'List Transformation',
        bridgeTitle: 'Next: Transforming & Filtering Lists Safely',
        explanation: 'Build new transformed lists cleanly without corrupting loops.',
        targetLessonId: 'cs-c-3-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-3-2',
    courseCode: 'CS3.2',
    unitId: 'cs-m3',
    title: 'Transforming & Filtering Lists Safely',
    centralQuestion: 'Why is building a fresh output list safer than deleting items from a list while looping over it?',
    interactionSummary: 'Write a Python filter function that extracts readings inside a time window without mutating the original list.',
    observableOutcome: 'Implement map (transform) and filter patterns cleanly in Python while preserving input immutability.',
    prerequisiteIds: ['cs-c-3-1'],
    prerequisites: ['CS3.1 Lists & Indexing'],
    standardsTag: 'CSTA 3A-AP-14 · List Patterns',
    tryFirst: {
      title: 'The Skipped Element Bug',
      prompt:
        'Suppose you iterate over `[2, 4, 6]` by index and delete `2` at index 0. Now `4` shifts left into index 0! When the loop moves on to index 1, which element gets skipped?',
      quiz: {
        prompt: 'Which element is silently skipped when mutating during iteration?',
        allowRetry: true,
        options: [
          {
            id: '4',
            label: '4 — it slid into index 0 right behind the loop’s back!',
            isCorrect: true,
            feedback: 'Classic mutation trap! Building a fresh `kept = []` list avoids shifting indices completely.',
          },
          {
            id: '6',
            label: '6',
            isCorrect: false,
            feedback: 'After deleting index 0 (`2`), index 0 holds `4` and index 1 holds `6` — so stepping to index 1 jumps right over `4`!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Filter Positive Readings into a New List',
      prompt:
        'Complete `keep_warm(temps, cutoff)` so it returns a new list containing only temperatures `>= cutoff`, without changing the caller’s list.',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def keep_warm(temps, cutoff):
    result = []
    for t in temps:
        # Append t to result if t >= cutoff
        pass
    return result`,
        editorHint: 'Replace `pass` with:\n        if t >= cutoff:\n            result.append(t)',
        functionTest: {
          fnName: 'keep_warm',
          cases: [
            { label: 'Mixed readings, cutoff 15', args: [[12, 15, 21, 9, 18], 15], expected: [15, 21, 18] },
            { label: 'None match', args: [[1, 2, 3], 10], expected: [] },
            { label: 'Empty input', args: [[], 0], expected: [] },
          ],
        },
        promptHint: 'Add the if check and result.append(t), then run all 3 tests.',
      },
    },
    whyItWorks: {
      title: 'Map and Filter: Two Pillar Operations on Sequences',
      prompt:
        'Transform (map) produces a new list of the same length; Filter produces a new list of only matching elements. Neither harms the original input data.',
      workedExample: {
        title: 'Chaining Filter → Transform',
        problem: 'Take `[minute, temp]` rows, keep minutes `10..14`, and extract only `temp`.',
        steps: [
          { expression: 'temps = []', explanation: 'Allocate a clean result list.' },
          { expression: 'for row in readings:', explanation: 'Read each `[minute, temp]` pair without modifying `readings`.' },
          { expression: '    if row[0] >= 10 and row[0] <= 14: temps.append(row[1])', explanation: 'Filter by minute and extract temperature in one clean pass!' },
        ],
        takeaway: 'Non-destructive filtering lets you run many different queries on the exact same dataset.',
      },
      goDeeper: {
        title: 'Aliasing Bugs with Lists',
        body: 'Unlike integers, writing `b = a` on a list makes both names point to the SAME list in memory! Calling `b.append(9)` also mutates `a` unless you make a copy (`b = a.copy()` or build a new list).',
      },
    },
    yourTurn: {
      title: 'Catch the List Aliasing Surprise',
      prompt:
        'Trace:\n```python\na = [1, 2]\nb = a\nb.append(3)\nprint(len(a))\n```\nWhat does `print(len(a))` display?',
      quiz: {
        prompt: 'What is `len(a)`?',
        allowRetry: true,
        options: [
          {
            id: '3',
            label: '3 — `a` and `b` point to the exact same list object!',
            isCorrect: true,
            feedback: 'Critical Python rule! Mutating a shared list affects every variable referencing it.',
          },
          {
            id: '2',
            label: '2 — `a` is unaffected when `b` changes.',
            isCorrect: false,
            feedback: 'Lists are mutable objects: `b = a` shares the reference rather than copying the elements. Use `a.copy()` for an independent list.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Keep Raw Station Logs Untouched',
      prompt:
        'In the Odyssey Field Station software, `sort_readings(readings)` uses `sorted(readings)` instead of `readings.sort()`. Why?',
      quiz: {
        prompt: 'What is the difference between `sorted(readings)` and `readings.sort()`?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '`sorted(readings)` returns a brand-new sorted list while leaving the original raw log unchanged.',
            isCorrect: true,
            feedback: 'Exactly! `readings.sort()` mutates in place and returns `None` — a frequent source of bugs when callers expect a returned list.',
          },
          {
            id: 'b',
            label: '`sorted()` only sorts integers, never nested lists.',
            isCorrect: false,
            feedback: '`sorted([[14, 18.6], [10, 17.2]])` compares element 0 first and sorts rows cleanly by minute!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Sets & Membership',
        bridgeTitle: 'Next: Sets — Membership & Deduplication',
        explanation: 'Discover when a `set` beats a `list` by a factor of a thousand.',
        targetLessonId: 'cs-c-3-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-3-3',
    courseCode: 'CS3.3',
    unitId: 'cs-m3',
    title: 'Sets: Membership & Deduplication Without Repeated Scans',
    centralQuestion: 'Why is checking `minute in seen_set` dramatically faster than scanning a list every time?',
    interactionSummary: 'Add repeated elements in the Set Lab to observe automatic deduplication and instant membership.',
    observableOutcome: 'Use Python sets to deduplicate data and answer fast membership queries like missing-minute detection.',
    prerequisiteIds: ['cs-c-3-2'],
    prerequisites: ['CS3.2 List Patterns'],
    standardsTag: 'CSTA 3A-AP-14 · Sets & Hash Lookup',
    tryFirst: {
      title: 'Spotting Missing Minutes in 10,000 Readings',
      prompt:
        'Suppose you check every minute `m` from 1 to 10,000 with `if m not in readings_list:`. Why does using a `list` take up to 100,000,000 checks while a `set` takes only ~10,000?',
      quiz: {
        prompt: 'Why is `m in seen_set` so much faster than `m in seen_list`?',
        allowRetry: true,
        options: [
          {
            id: 'hash',
            label: 'A list scans elements one-by-one O(n), whereas a set jumps directly to the item’s hash bucket in O(1) average time.',
            isCorrect: true,
            feedback: 'Exactly! Choosing a `set` shrinks a nested O(n²) scan down to a crisp O(n) pass.',
          },
          {
            id: 'small',
            label: 'Sets can only hold 10 items at a time.',
            isCorrect: false,
            feedback: 'Sets can hold millions of items and STILL check membership in constant average time!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Watch a Set Collapse Duplicates Instantly',
      prompt:
        'Append duplicate elements like "carbon" or "oxygen" below. Compare the growing list on the left with the unique set on the right.',
      widget: {
        type: 'cs-data-structure',
        mode: 'set',
        initialItems: ['carbon', 'oxygen', 'carbon', 'iron', 'oxygen'],
        promptHint: 'Append "carbon" again — notice list grows by 1 while set size stays unchanged!',
      },
    },
    whyItWorks: {
      title: 'Choose a Set When Order and Duplicates Don’t Matter',
      prompt:
        'A Python `set` stores each unique member at most once and answers `x in my_set` in O(1) average time. You give up indexing (`my_set[0]` is illegal) in exchange for instant membership and deduplication.',
      workedExample: {
        title: 'Finding Missing Minutes in O(n) Time',
        problem: 'Given observed minutes `[14, 10, 12, 15, 11]`, find missing minutes in `[10, 15]`.',
        steps: [
          { expression: 'seen = set([14, 10, 12, 15, 11])', explanation: 'Build the set once in O(n) time.' },
          { expression: 'for m in range(10, 16):', explanation: 'Visit every expected minute inclusively (10..15).' },
          { expression: '    if m not in seen: missing.append(m)', explanation: 'Each lookup is O(1) → returns `[13]`!' },
        ],
        takeaway: 'That exact 5-line pattern powers `find_missing_minutes` in our Field Station Capstone!',
      },
      goDeeper: {
        title: 'Hash Tables Under the Hood',
        body: 'Python sets hash each item into a numeric slot index in an internal table. Even with 1,000,000 items, checking membership probes ~1 slot instead of scanning 1,000,000 items.',
      },
    },
    yourTurn: {
      title: 'When Should You NOT Use a Set?',
      prompt:
        'A station records `[18.5, 18.5, 20.0]` over three consecutive minutes and wants the true average temperature. What goes wrong if you convert the temperatures to a `set` first?',
      quiz: {
        prompt: 'Why does converting temperatures to a set corrupt the average?',
        allowRetry: true,
        options: [
          {
            id: 'drop',
            label: 'The set collapses the two 18.5s into one `{18.5, 20.0}`, changing the average from 19.0 to 19.25!',
            isCorrect: true,
            feedback: 'Brilliant catch! Use a set for unique IDs or present timestamps, never when repeated measurements carry weight.',
          },
          {
            id: 'crash',
            label: 'Sets cannot store decimal numbers.',
            isCorrect: false,
            feedback: 'Sets store floats fine — the bug is silently erasing repeated readings!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Count Unique Active Sensors',
      prompt: 'Given `pings = ["S1", "S2", "S1", "S3", "S2", "S1"]`, what does `len(set(pings))` return?',
      mathInput: {
        prompt: 'Enter the value of len(set(pings)):',
        placeholder: 'e.g. 3',
        acceptedAnswers: ['3'],
        hint: 'Count only the distinct sensor IDs: "S1", "S2", "S3".',
        misconceptions: [
          { match: '6', feedback: '6 is `len(pings)` (total pings); `set(pings)` removes duplicates first.' },
        ],
        fallbackFeedback: 'List the unique strings in pings and count them.',
        successFeedback: 'Exactly 3 unique sensors!',
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Dictionaries & Key-Value Maps',
        bridgeTitle: 'Next: Dictionaries — Fast Lookup by Meaningful Key',
        explanation: 'Attach values to unique keys for instant lookups and frequency counts.',
        targetLessonId: 'cs-c-3-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-3-4',
    courseCode: 'CS3.4',
    unitId: 'cs-m3',
    title: 'Dictionaries: Fast Lookup by Meaningful Key',
    centralQuestion: 'How do you look up a student’s score or a station’s temperature by name instead of remembering an index number?',
    interactionSummary: 'Append observations in the Dictionary Lab and watch key → frequency counts update in real time.',
    observableOutcome: 'Use Python dictionaries (`dict`) for key-value lookups and frequency counting, handling missing keys safely.',
    prerequisiteIds: ['cs-c-3-3'],
    prerequisites: ['CS3.3 Sets'],
    standardsTag: 'CSTA 3A-AP-14 · Dictionaries / Hash Maps',
    tryFirst: {
      title: 'Looking Up by Name Instead of Slot #',
      prompt:
        'Suppose you store station temperatures in a dict: `temps = {"north": 12.4, "valley": 15.2}`. What happens if you run `temps["summit"]` when `"summit"` is not in the dictionary?',
      quiz: {
        prompt: 'How does Python respond to a missing key with `temps["summit"]` vs `temps.get("summit", None)`?',
        allowRetry: true,
        options: [
          {
            id: 'keyerr',
            label: '`temps["summit"]` raises KeyError; `temps.get("summit", None)` safely returns `None`.',
            isCorrect: true,
            feedback: 'Yes! Knowing `.get(key, default)` prevents missing-key crashes on real-world data.',
          },
          {
            id: 'zero',
            label: 'Both automatically return 0.',
            isCorrect: false,
            feedback: 'Square brackets `d[missing]` crash with KeyError — use `if k in d:` or `d.get(k, 0)`!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Build a Live Frequency Counter Dictionary',
      prompt:
        'Append new words below (try repeating "iron" or adding "neon") and watch the dictionary update each key’s count directly in O(1) time.',
      widget: {
        type: 'cs-data-structure',
        mode: 'dict',
        initialItems: ['carbon', 'oxygen', 'carbon', 'iron', 'oxygen'],
        promptHint: 'Append "iron" twice and watch counts["iron"] jump from 1 to 3.',
      },
    },
    whyItWorks: {
      title: 'The Universal Frequency-Counter Pattern',
      prompt:
        'Dictionaries pair every unique key with a value using the same O(1) hash lookup as sets. Counting occurrences across 1,000,000 events takes just one pass!',
      workedExample: {
        title: 'Counting Readings per Station',
        problem: 'Count how many logs arrived from each station in `logs`.',
        steps: [
          { expression: 'counts = {}', explanation: 'Start with an empty dictionary.' },
          { expression: 'for name in logs:', explanation: 'Visit each station name once.' },
          { expression: '    counts[name] = counts.get(name, 0) + 1', explanation: 'First sighting starts at 0 + 1 = 1; repeats increment cleanly!' },
        ],
        takeaway: '`counts[k] = counts.get(k, 0) + 1` is one of the most useful single lines in Python.',
      },
      goDeeper: {
        title: 'Duplicate Keys Overwrite',
        body: 'Dictionary keys are unique! If two sensor readings share the same minute (e.g., minute 12), storing `by_minute[12] = temp` overwrites the first reading — to keep duplicates, map each minute to a LIST of temperatures (`by_minute[12].append(temp)`).',
      },
    },
    yourTurn: {
      title: 'Trace a Dictionary Update',
      prompt:
        'Trace:\n```python\nd = {"a": 2}\nd["b"] = d.get("a", 0) + 3\nd["a"] = d.get("c", 1)\n```\nWhat is `d["a"] + d["b"]`?',
      mathInput: {
        prompt: 'Enter d["a"] + d["b"]:',
        placeholder: 'e.g. 6',
        acceptedAnswers: ['6'],
        hint: 'Line 2 sets d["b"] = 2 + 3 = 5. Line 3 looks up missing key "c" with default 1, so d["a"] becomes 1.',
        misconceptions: [
          { match: '7', feedback: 'Line 3 overwrote d["a"] with `d.get("c", 1)` which is 1 (not 2)!' },
        ],
        fallbackFeedback: 'd["b"] = 5 and d["a"] = 1, so their sum is 6.',
        successFeedback: 'Exact! 1 + 5 = 6.',
      },
    },
    applyIt: {
      title: 'Preserve Duplicate Timestamps',
      prompt:
        'Two sensors at the same station both report at minute `12` (17.8°C and 18.2°C). Why would storing `readings_by_min = {12: 17.8}` lose data when the second reading arrives?',
      quiz: {
        prompt: 'How do you keep BOTH temperatures for minute 12 in a dictionary?',
        allowRetry: true,
        options: [
          {
            id: 'list',
            label: 'Map each minute key to a list of temperatures: `{12: [17.8, 18.2]}`.',
            isCorrect: true,
            feedback: 'Clean data modeling! Mapping keys to lists handles repeated timestamps without losing a single reading.',
          },
          {
            id: 'overwrite',
            label: 'Assign `readings_by_min[12] = 18.2` — Python automatically keeps old values too.',
            isCorrect: false,
            feedback: 'Assigning to an existing dictionary key overwrites and erases the previous value 17.8!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Stacks (LIFO)',
        bridgeTitle: 'Next: Stacks — Build an Undo Button',
        explanation: 'Restrict insertions and removals to one end to solve history and nesting problems.',
        targetLessonId: 'cs-c-3-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-3-5',
    courseCode: 'CS3.5',
    unitId: 'cs-m3',
    title: 'Stacks: Last-In, First-Out & Building an Undo Button',
    centralQuestion: 'Why does every text editor’s Undo button use a Stack instead of a Queue?',
    interactionSummary: 'Save edits, press Undo (pop) and Redo in the live Undo Stack lab and watch both stacks update.',
    observableOutcome: 'Model Last-In, First-Out (LIFO) workflows using Python list `.append()` (push) and `.pop()`.',
    prerequisiteIds: ['cs-c-3-1'],
    prerequisites: ['CS3.1 Lists'],
    standardsTag: 'CSTA 3B-AP-12 · Stacks (LIFO)',
    tryFirst: {
      title: 'Which Edit Should Undo Revert?',
      prompt:
        'You type "A", then change it to "AB", then change it to "ABC". When you press Undo once, which earlier state must come back FIRST?',
      quiz: {
        prompt: 'Which state does Undo restore first?',
        allowRetry: true,
        options: [
          {
            id: 'ab',
            label: '"AB" — the MOST RECENT saved state (Last-In, First-Out).',
            isCorrect: true,
            feedback: 'Yes! Reversing actions always unwinds the latest step first — the exact definition of a Stack.',
          },
          {
            id: 'a',
            label: '"A" — the oldest saved state.',
            isCorrect: false,
            feedback: 'Jumping straight to the oldest edit would wipe out everything in between! Undo unwinds in reverse order.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Operate a Live Undo / Redo Stack',
      prompt:
        'Save two new edits below, then click Undo twice and watch states move from the top of `undo_stack` to `redo_stack`. Now save a brand-new edit — notice what happens to `redo_stack`!',
      widget: {
        type: 'cs-data-structure',
        mode: 'stack-undo',
        promptHint: 'Test Edit → Edit → Undo → Redo → Edit and observe how redo_stack clears on a new branch!',
      },
    },
    whyItWorks: {
      title: 'Push to the Top, Pop from the Top — Both O(1)',
      prompt:
        'In Python, a regular list works as a fast stack: `stack.append(x)` pushes onto the right end in O(1), and `stack.pop()` removes from the right end in O(1).',
      workedExample: {
        title: 'Checking Balanced Parentheses with a Stack',
        problem: 'Verify whether `"(()())"` vs `"())("` has properly matched brackets.',
        steps: [
          { expression: 'See "(": stack.append("(")', explanation: 'Remember each opened bracket waiting to close.' },
          { expression: 'See ")": if len(stack) == 0: return False; stack.pop()', explanation: 'Matches the MOST RECENTLY opened "(". Guard empty stack!' },
          { expression: 'End: return len(stack) == 0', explanation: 'If any "(" remains unclosed, return False.' },
        ],
        takeaway: 'Whenever inner work must finish before outer work (Undo, brackets, function calls), reach for a Stack.',
      },
      goDeeper: {
        title: 'Your Computer’s Call Stack',
        body: 'When `f()` calls `g()` which calls `h()`, the CPU pushes each return address onto the Call Stack so `h()` returns to `g()`, and `g()` returns to `f()` — LIFO in hardware!',
      },
    },
    yourTurn: {
      title: 'Trace Stack Operations',
      prompt:
        'Start with `s = []`. Run: `s.append(10)`, `s.append(20)`, `s.pop()`, `s.append(30)`, `x = s.pop()`. What is `x`?',
      mathInput: {
        prompt: 'Enter the value of x:',
        placeholder: 'e.g. 30',
        acceptedAnswers: ['30'],
        hint: 'Trace the stack after each step: [10] → [10, 20] → [10] → [10, 30] → pop 30.',
        misconceptions: [
          { match: '10', feedback: '10 sits at the BOTTOM of the stack; `.pop()` always removes from the TOP (30).' },
          { match: '20', feedback: '20 was already removed by the first `.pop()`!' },
        ],
        fallbackFeedback: 'Remember LIFO: `.pop()` removes the most recently appended item.',
        successFeedback: 'Exact! `x = 30`, leaving `[10]` on the stack.',
      },
    },
    applyIt: {
      title: 'Empty-Stack Edge Case',
      prompt: 'What happens if a user clicks Undo when `undo_stack` is already empty and the code blindly calls `undo_stack.pop()`?',
      quiz: {
        prompt: 'How must a safe Undo button guard against an empty stack?',
        allowRetry: true,
        options: [
          {
            id: 'guard',
            label: 'Check `if len(undo_stack) > 0:` before calling `.pop()`, otherwise Python raises IndexError.',
            isCorrect: true,
            feedback: 'Always guard `.pop()` on an empty stack — empty-input thinking strikes again!',
          },
          {
            id: 'none',
            label: '`.pop()` on an empty list quietly returns `None`.',
            isCorrect: false,
            feedback: 'In Python, `[].pop()` immediately crashes with `IndexError: pop from empty list`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Queues (FIFO)',
        bridgeTitle: 'Next: Queues — Managing a Line of Requests',
        explanation: 'Flip LIFO to FIFO so waiting requests are served fairly in arrival order.',
        targetLessonId: 'cs-c-3-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-3-6',
    courseCode: 'CS3.6',
    unitId: 'cs-m3',
    title: 'Queues: First-In, First-Out & Managing a Line of Requests',
    centralQuestion: 'Why does serving requests from a Stack cause starvation, while a Queue guarantees fairness?',
    interactionSummary: 'Enqueue incoming sensor requests at the back and serve them from the front in the Request Queue Lab.',
    observableOutcome: 'Contrast FIFO queues with LIFO stacks and choose the right one for real-world request pipelines.',
    prerequisiteIds: ['cs-c-3-5'],
    prerequisites: ['CS3.5 Stacks'],
    standardsTag: 'CSTA 3B-AP-12 · Queues (FIFO)',
    tryFirst: {
      title: 'The Starving Request',
      prompt:
        'A busy weather server receives Request #1, #2, #3... every second. If it stores them in a Stack (serving the newest arrival first), what happens to Request #1?',
      quiz: {
        prompt: 'What goes wrong with using a Stack for incoming web requests?',
        allowRetry: true,
        options: [
          {
            id: 'starve',
            label: 'Request #1 gets buried at the bottom and may wait forever while newer requests cut in front!',
            isCorrect: true,
            feedback: 'Exactly! Fairness requires First-In, First-Out (FIFO): enqueue at the back, dequeue from the front.',
          },
          {
            id: 'fast',
            label: 'Nothing — Request #1 is always served first in a Stack.',
            isCorrect: false,
            feedback: 'In a Stack (LIFO), the LAST request in is served first — burying #1!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Dispatch Requests Fairly in FIFO Order',
      prompt:
        'Enqueue two new requests and click "Serve Next (front)" repeatedly. Watch the order in "Served in Order" match exact arrival order!',
      widget: {
        type: 'cs-data-structure',
        mode: 'queue-requests',
        initialItems: ['Req #101 (Temp)', 'Req #102 (Wind)', 'Req #103 (Solar)'],
        promptHint: 'Enqueue Req #104, serve two items, and verify #101 leaves before #104.',
      },
    },
    whyItWorks: {
      title: 'FIFO Preserves Arrival Order — and Powers Breadth-First Search',
      prompt:
        'A Queue adds to the back and removes from the front. In Python, `collections.deque` makes both ends O(1) (whereas `list.pop(0)` has to shift every remaining item left in O(n)!).',
      workedExample: {
        title: 'Tracing a Queue vs. a Stack on [A, B, C]',
        problem: 'Push/enqueue A, then B, then remove one, then add C, then remove one.',
        steps: [
          { expression: 'Queue: [A] → [A, B] → serve A ([B]) → [B, C] → serve B ([C])', explanation: 'Served order: A, then B.' },
          { expression: 'Stack: [A] → [A, B] → pop B ([A]) → [A, C] → pop C ([A])', explanation: 'Popped order: B, then C (A still waiting!).' },
        ],
        takeaway: 'Same inputs, opposite order — picking the right data structure determines system behavior.',
      },
      goDeeper: {
        title: 'Why `deque.popleft()` Beats `list.pop(0)`',
        body: 'Removing index 0 of a 100,000-element Python list copies 99,999 pointers one slot left. A double-ended queue (`deque`) simply moves the head pointer in O(1).',
      },
    },
    yourTurn: {
      title: 'Stack or Queue?',
      prompt: 'A printer receives jobs Doc1, Doc2, Doc3 while busy. Which structure ensures Doc1 prints before Doc2 and Doc3?',
      quiz: {
        prompt: 'Choose the right data structure:',
        allowRetry: true,
        options: [
          {
            id: 'queue',
            label: 'Queue (FIFO) — earliest submitted job prints first.',
            isCorrect: true,
            feedback: 'Correct! Print spoolers, task queues, and network packet buffers are all FIFO queues.',
          },
          {
            id: 'stack',
            label: 'Stack (LIFO)',
            isCorrect: false,
            feedback: 'A Stack would print Doc3 first and leave Doc1 waiting at the bottom.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Combine a Queue with Empty Guards',
      prompt: 'A worker loop runs `while len(queue) > 0: serve(queue.pop(0))`. What happens when the queue starts empty?',
      quiz: {
        prompt: 'Trace the loop on an empty queue:',
        allowRetry: true,
        options: [
          {
            id: 'safe',
            label: 'The condition `len(queue) > 0` is False immediately, so it exits cleanly with 0 crashes.',
            isCorrect: true,
            feedback: 'Clean! The `while` condition doubles as the empty-queue guard.',
          },
          {
            id: 'crash',
            label: 'It crashes trying to pop index 0.',
            isCorrect: false,
            feedback: '`while` checks its condition BEFORE entering the loop body, so `pop(0)` never runs when `len(queue) == 0`.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Trees & Hierarchies',
        bridgeTitle: 'Next: Trees — Hierarchies, Folders & Decision Paths',
        explanation: 'Organize nested relationships where every item has one parent and zero or more children.',
        targetLessonId: 'cs-c-3-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-3-7',
    courseCode: 'CS3.7',
    unitId: 'cs-m3',
    title: 'Trees: Hierarchies, Folders & Decision Paths',
    centralQuestion: 'Why is a tree the natural structure for folders, family trees, and binary search decisions?',
    interactionSummary: 'Click folders and files in the Tree Hierarchy Lab to see how every subtree computes its total size.',
    observableOutcome: 'Identify root, parent, child, and leaf nodes in a tree and explain why trees have no cycles.',
    prerequisiteIds: ['cs-c-3-4'],
    prerequisites: ['CS3.4 Dictionaries'],
    standardsTag: 'CSTA 3B-AP-12 · Trees',
    tryFirst: {
      title: 'Why Lists Aren’t Enough for Nested Folders',
      prompt:
        'A field station stores files inside subfolders inside folders (`odyssey_station/logs/day1.csv`). Why does a flat list fail to capture that organization?',
      quiz: {
        prompt: 'What relationship does a Tree capture that a flat list cannot directly express?',
        allowRetry: true,
        options: [
          {
            id: 'hier',
            label: 'Parent-child nesting (hierarchy) with a single root and branching subtrees.',
            isCorrect: true,
            feedback: 'Yes! Every file or subfolder has one parent folder, and each folder can branch into children.',
          },
          {
            id: 'sort',
            label: 'Alphabetical order of filenames.',
            isCorrect: false,
            feedback: 'A flat list can sort strings alphabetically — what it lacks is nested parent-child containment.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Inspect Subtrees in the Folder Hierarchy',
      prompt:
        'Click `odyssey_station/`, `logs/`, `alerts/`, and individual leaf files below. Watch how each folder’s size equals the sum of its children’s sizes!',
      widget: {
        type: 'cs-graph-tree',
        mode: 'tree-folders',
        promptHint: 'Compare leaf files (base cases) with parent folders (recursive sums of children).',
      },
    },
    whyItWorks: {
      title: 'A Tree Has Exactly One Simple Path Between Any Two Nodes',
      prompt:
        'A tree starts at a single **root**, branches downward from **parents** to **children**, ends at **leaves** (nodes with no children), and never loops back in a cycle.',
      workedExample: {
        title: 'Counting Folder Size Bottom-Up',
        problem: 'Find the total size of `odyssey_station/`.',
        steps: [
          { expression: 'logs/ = day1.csv (12) + day2.csv (18) = 30 KB', explanation: 'Sum the leaf children of logs/.' },
          { expression: 'alerts/ = frost.txt (4) = 4 KB', explanation: 'Single leaf child.' },
          { expression: 'odyssey_station/ = 30 + 4 + README.md (2) = 36 KB', explanation: 'Combine child subtrees + direct leaf.' },
        ],
        takeaway: 'Every child of a tree is itself a smaller tree — which is why recursion pairs with trees like a key in a lock.',
      },
      goDeeper: {
        title: 'Binary Decision Trees & Binary Search',
        body: 'Every yes/no or left/right decision splits possibilities into a binary tree of height h with up to 2ʰ leaves — that is why 5 binary decisions distinguish 2⁵ = 32 outcomes (and 31 sorted cards)!',
      },
    },
    yourTurn: {
      title: 'Identify the Leaves',
      prompt: 'In the `odyssey_station/` tree (`logs/` → `day1.csv`, `day2.csv`; `alerts/` → `frost.txt`; `README.md`), how many **leaf** nodes are there?',
      mathInput: {
        prompt: 'Enter the number of leaf nodes:',
        placeholder: 'e.g. 4',
        acceptedAnswers: ['4'],
        hint: 'Leaves are nodes with zero children (the 4 files: day1.csv, day2.csv, frost.txt, README.md).',
        misconceptions: [
          { match: '7', feedback: '7 is the total number of nodes including folders; leaves are only the nodes with NO children.' },
        ],
        fallbackFeedback: 'Count only the files at the ends of branches (zero children).',
        successFeedback: 'Exactly 4 leaf nodes!',
      },
    },
    applyIt: {
      title: 'Tree vs. Cycle',
      prompt: 'If a shortcut inside `alerts/` pointed back up to `odyssey_station/`, what would go wrong with a naive recursive size calculator?',
      quiz: {
        prompt: 'Why must a standard tree never contain a cycle?',
        allowRetry: true,
        options: [
          {
            id: 'inf',
            label: 'Following children from `odyssey_station/` → `alerts/` → `odyssey_station/` loops forever!',
            isCorrect: true,
            feedback: 'Spot on! Once cycles appear, you have a general Graph and must track a `visited` set!',
          },
          {
            id: 'zero',
            label: 'It would return 0 KB.',
            isCorrect: false,
            feedback: 'It would never even finish summing — it would recurse infinitely until RecursionError!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Graphs & Networks',
        bridgeTitle: 'Next: Graphs — Modeling Connections, Roads & Networks',
        explanation: 'Allow multiple paths and cycles to model real road, radio, and internet networks.',
        targetLessonId: 'cs-c-3-8',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-3-8',
    courseCode: 'CS3.8',
    unitId: 'cs-m3',
    title: 'Graphs: Modeling Connections, Roads & Networks',
    centralQuestion: 'How do you represent a map of radio towers or city roads inside a Python dictionary?',
    interactionSummary: 'Inspect an adjacency-list network of Odyssey weather stations and trace connections across cycles.',
    observableOutcome: 'Represent an undirected graph as a Python adjacency-list dictionary and distinguish graphs from trees.',
    prerequisiteIds: ['cs-c-3-7'],
    prerequisites: ['CS3.7 Trees'],
    standardsTag: 'CSTA 3B-AP-12 · Graphs & Adjacency Lists',
    tryFirst: {
      title: 'Trees vs. Real Networks',
      prompt:
        'Odyssey links 6 weather stations by radio relays so that if one relay fails, a backup route still reaches HQ. Why is this network a **Graph** rather than a Tree?',
      quiz: {
        prompt: 'What feature makes a redundant radio network a Graph instead of a Tree?',
        allowRetry: true,
        options: [
          {
            id: 'cycles',
            label: 'It contains loops (cycles) and multiple alternative routes between stations.',
            isCorrect: true,
            feedback: 'Exactly! Redundancy creates cycles, which means a node can be reached by more than one path.',
          },
          {
            id: 'labels',
            label: 'Its nodes have text names instead of numbers.',
            isCorrect: false,
            feedback: 'Both trees and graphs can have text names — the structural difference is cycles and multiple paths.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Explore the Station Relay Network',
      prompt:
        'Look at the station network below. Notice `HQ → Valley → Relay → HQ (via Ridge)` forms a cycle! Step through how the explorer uses a `visited` set so it never loops forever.',
      widget: {
        type: 'cs-graph-tree',
        mode: 'graph-bfs',
        startNode: 'HQ',
        goalNode: 'Relay',
        promptHint: 'Step through the graph and notice each node is added to visited once.',
      },
    },
    whyItWorks: {
      title: 'Adjacency Lists Turn Pictures into Python Dictionaries',
      prompt:
        'To store a graph in Python, map each node (vertex) to a list of its directly connected neighbors (edges).',
      workedExample: {
        title: 'Writing a Graph in Python',
        problem: 'Encode HQ connected to Ridge and Valley, and Ridge connected to Relay.',
        steps: [
          { expression: 'graph = { "HQ": ["Ridge", "Valley"], "Ridge": ["HQ", "Relay"], ... }', explanation: 'In an undirected graph, if Ridge is in HQ’s list, HQ is also in Ridge’s list.' },
          { expression: 'neighbors = graph["HQ"] → ["Ridge", "Valley"]', explanation: 'O(1) dict lookup fetches all direct links from any station!' },
          { expression: 'visited = set(["HQ"])', explanation: 'Always pair graph traversal with a `visited` set to guard against cycles.' },
        ],
        takeaway: 'Vertices (things) + Edges (connections) stored as a dictionary of neighbor lists = Adjacency List.',
      },
      goDeeper: {
        title: 'Directed vs. Undirected Graphs',
        body: 'Two-way radio links are undirected (`A ↔ B`). One-way streets, web hyperlinks, and course prerequisite maps (like Odyssey’s own curriculum DAG!) are directed (`A → B`).',
      },
    },
    yourTurn: {
      title: 'Spot the Missing Reverse Edge',
      prompt:
        'In an undirected road map, `graph["A"] = ["B"]` and `graph["B"] = []`. What bug happens when a route starts at `B` trying to reach `A`?',
      quiz: {
        prompt: 'What happens when searching from B to A?',
        allowRetry: true,
        options: [
          {
            id: 'dead',
            label: 'B has no outgoing edges in the dictionary, so the program falsely reports A is unreachable from B!',
            isCorrect: true,
            feedback: 'Yes! For two-way links, add both `graph[u].append(v)` AND `graph[v].append(u)`.',
          },
          {
            id: 'works',
            label: 'Python automatically searches backwards through `graph["A"]`.',
            isCorrect: false,
            feedback: 'Python dictionaries only store what you put in them; `graph["B"]` is literally `[]`.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Model Course Prerequisites as a Graph',
      prompt: 'Should Odyssey’s lesson prerequisite map (`CS1.1 → CS1.2 → CS1.3`) be a directed or undirected graph?',
      quiz: {
        prompt: 'Choose the right graph type:',
        allowRetry: true,
        options: [
          {
            id: 'dir',
            label: 'Directed (and acyclic — a DAG), because CS1.1 comes before CS1.2, not vice versa.',
            isCorrect: true,
            feedback: 'Exactly! Prerequisite order is one-way and cannot contain a circular dependency.',
          },
          {
            id: 'undir',
            label: 'Undirected, because every edge goes both ways.',
            isCorrect: false,
            feedback: 'If edges went both ways, CS1.2 would be a prerequisite for CS1.1 — a circular deadlock!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'BFS Shortest Routes',
        bridgeTitle: 'Next: Finding Routes Through a Network (BFS)',
        explanation: 'Combine our Queue (CS3.6) and Graph (CS3.8) to guarantee the fewest-hop route!',
        targetLessonId: 'cs-c-3-9',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-3-9',
    courseCode: 'CS3.9',
    unitId: 'cs-m3',
    title: 'Finding Routes Through a Network (BFS Shortest Hops)',
    centralQuestion: 'How does putting a Queue inside a Graph search guarantee the shortest route in hops?',
    interactionSummary: 'Step Breadth-First Search wave-by-wave across the station network to discover the shortest route to Summit.',
    observableOutcome: 'Trace Breadth-First Search (BFS) with a queue and visited set and explain why it finds minimum-hop paths.',
    prerequisiteIds: ['cs-c-3-6', 'cs-c-3-8'],
    prerequisites: ['CS3.6 Queues', 'CS3.8 Graphs'],
    standardsTag: 'CSTA 3B-AP-12 · Breadth-First Search',
    tryFirst: {
      title: 'Expanding Like Ripples in a Pond',
      prompt:
        'Starting at `HQ`, you want the path to `Summit` using the FEWEST radio hops. Why should you explore ALL 1-hop stations before exploring ANY 2-hop stations?',
      quiz: {
        prompt: 'Why does exploring layer by layer (distance 1, then 2, then 3) guarantee the shortest path?',
        allowRetry: true,
        options: [
          {
            id: 'wave',
            label: 'The very first time the expanding ripple touches Summit, no shorter-hop route could possibly exist!',
            isCorrect: true,
            feedback: 'Beautiful intuition! Because a FIFO Queue finishes every k-hop node before dequeuing any (k+1)-hop node, the first discovery is guaranteed optimal.',
          },
          {
            id: 'random',
            label: 'It explores fewer nodes than any possible algorithm, even on straight lines.',
            isCorrect: false,
            feedback: 'The guarantee is optimality in hops — checking distance 1, then 2, then 3 ensures you never settle for a 5-hop detour when a 3-hop route exists.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Trace BFS Wave-by-Wave to Summit',
      prompt:
        'Click "Next Wave" below to watch the FIFO `queue` explore 1-hop neighbors (Ridge, Valley), then 2-hop neighbors (Relay, River), and finally reach Summit in 3 hops!',
      widget: {
        type: 'cs-graph-tree',
        mode: 'graph-bfs',
        startNode: 'HQ',
        goalNode: 'Summit',
        promptHint: 'Watch how the queue drains distance-1 nodes before touching distance-2 nodes.',
      },
    },
    whyItWorks: {
      title: 'Three Data Structures Working Together',
      prompt:
        'Notice how Module 3 clicks together right here: BFS uses a **Dictionary** (graph + parent pointers), a **Set** (visited), and a **Queue** (frontier)!',
      workedExample: {
        title: 'Core BFS Loop in Python',
        problem: 'Explore from `start` until `goal` is reached.',
        steps: [
          { expression: 'queue = [start]; visited = {start}', explanation: 'Mark start visited immediately when enqueued.' },
          { expression: 'while len(queue) > 0: cur = queue.pop(0)', explanation: 'FIFO pops the closest unexpanded station.' },
          { expression: 'for nb in graph[cur]: if nb not in visited: visited.add(nb); queue.append(nb)', explanation: 'Never enqueue the same node twice — guarantees O(V + E) time!' },
        ],
        takeaway: 'Swap the Queue for a Stack and BFS turns into Depth-First Search (DFS), which dives deep first and no longer guarantees shortest hops!',
      },
      goDeeper: {
        title: 'From Unweighted Hops to Weighted Roads (Dijkstra)',
        body: 'BFS minimizes hop count when all edges have equal cost. When roads have different travel times, replacing the FIFO queue with a Priority Queue turns BFS into Dijkstra’s shortest-path algorithm.',
      },
    },
    yourTurn: {
      title: 'What If You Forget `visited`?',
      prompt: 'In our station network with cycle `HQ — Valley — Relay — Ridge — HQ`, what happens if you run BFS without a `visited` set and search for a nonexistent station `"Mars"`?',
      quiz: {
        prompt: 'What happens without a `visited` set?',
        allowRetry: true,
        options: [
          {
            id: 'loop',
            label: 'Stations keep re-entering the queue around the cycle forever — infinite loop!',
            isCorrect: true,
            feedback: 'Yes! On any cyclic graph, `visited` is the termination guarantee.',
          },
          {
            id: 'none',
            label: 'It returns "not found" after checking 6 nodes.',
            isCorrect: false,
            feedback: 'Without remembering which nodes were already seen, HQ enqueues Valley which enqueues HQ again forever!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Choose the Right Data Structure',
      prompt: 'Match each task to the best data structure from Module 3: (1) Undo button, (2) Instant missing-minute check, (3) Fewest-hop radio route.',
      quiz: {
        prompt: 'Pick the matching trio:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '(1) Stack, (2) Set, (3) Graph + Queue (BFS)',
            isCorrect: true,
            feedback: 'Module 3 mastered! Every data structure earns its place by matching the exact operations a problem demands.',
          },
          {
            id: 'b',
            label: '(1) Queue, (2) List, (3) Stack',
            isCorrect: false,
            feedback: 'Check each: Undo needs LIFO (Stack), fast membership needs Set, and shortest-hop routing needs Graph + FIFO Queue.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Linear vs Binary Search',
        bridgeTitle: 'Next Module: Designing & Comparing Algorithms',
        explanation: 'Count comparisons, moves, and memory as inputs grow — including our 31-Card Big History Binary Search lab!',
        targetLessonId: 'cs-c-4-1',
      },
    ],
  }),
];
