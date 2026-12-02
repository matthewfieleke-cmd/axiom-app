import type { Lesson } from '../../types/curriculum';
import { buildCsCourseLesson } from './lessonFactory';

export const CS_MODULE_5_LESSONS: Lesson[] = [
  buildCsCourseLesson({
    id: 'cs-c-5-1',
    courseCode: 'CS5.1',
    unitId: 'cs-m5',
    title: 'Systematic Test Design: Empty, Repeated & Boundary Suites',
    centralQuestion: 'How do you design a tiny 5-case test suite that catches bugs a 50-case random test misses?',
    interactionSummary: 'Test and repair a Python deduplicator against empty, single, repeated, and negative edge cases.',
    observableOutcome: 'Design compact test suites covering empty, single, repeated, boundary, and unsorted inputs.',
    prerequisiteIds: ['cs-c-4-3'],
    prerequisites: ['CS4.3 Binary Search & Edge Cases'],
    standardsTag: 'CSTA 3A-AP-21 · Systematic Test Suites',
    tryFirst: {
      title: 'Why 50 Similar Tests Can Still Miss 1 Obvious Bug',
      prompt:
        'A team tests their `find_missing_minutes` function on 50 different sorted datasets that all start at minute 1 and have readings on the final minute. What hidden bugs can survive all 50 tests?',
      quiz: {
        prompt: 'Which bug easily slips past all 50 of those tests?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'An off-by-one bug using `range(start, end)` instead of `range(start, end + 1)`, plus crashes on empty datasets!',
            isCorrect: true,
            feedback: 'Yes! If the final minute is never missing in your tests, `range(start, end)` passes every single one even though it is broken!',
          },
          {
            id: 'b',
            label: 'None — 50 passing tests guarantee zero bugs.',
            isCorrect: false,
            feedback: 'Variety of edge cases beats sheer volume of repetitive tests every time.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Expose & Fix a Subtle Bug with Edge-Case Tests',
      prompt:
        'Look at `first_gap(nums)` below — it should return the first missing integer between `nums[0]` and `nums[-1]` (or `None` if no gap or fewer than 2 items). Run the tests to see which edge cases expose bugs, then fix it!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def first_gap(nums):
    # Buggy: forgets empty/single guard and fails on unsorted input!
    ordered = sorted(nums)
    if len(ordered) < 2:
        return None
    for i in range(len(ordered) - 1):
        if ordered[i + 1] - ordered[i] > 1:
            return ordered[i] + 1
    return None`,
        editorHint: 'Try breaking the code first (e.g., remove `sorted(nums)` or the `< 2` check) and press Run to see which test catches each bug!',
        functionTest: {
          fnName: 'first_gap',
          cases: [
            { label: 'Unsorted [14, 10, 12, 11] → 13', args: [[14, 10, 12, 11]], expected: 13 },
            { label: 'Repeated values [10, 10, 11, 13] → 12', args: [[10, 10, 11, 13]], expected: 12 },
            { label: 'No gap [5, 6, 7] → None', args: [[5, 6, 7]], expected: null },
            { label: 'Single item [8] → None', args: [[8]], expected: null },
            { label: 'Empty list [] → None', args: [[]], expected: null },
          ],
        },
        promptHint: 'Press Run & Check Tests, then intentionally break one line at a time to verify every test pulls its weight!',
      },
    },
    whyItWorks: {
      title: 'Mutation Testing: Does Your Test Suite Catch Real Bugs?',
      prompt:
        'A test is only valuable if it FAILS when the code is wrong. Engineers test their own test suites by temporarily introducing bugs ("mutants") and verifying that at least one test turns red!',
      workedExample: {
        title: 'The 5-Category Test Matrix',
        problem: 'Build a bulletproof suite for any list/interval function.',
        steps: [
          { expression: '1. Empty / Minimal: [] and [x]', explanation: 'Catches IndexError and ZeroDivisionError.' },
          { expression: '2. Boundary Endpoints: match exactly at start and end', explanation: 'Catches `<` vs `<=` and `range(a, b)` vs `range(a, b + 1)`.' },
          { expression: '3. Repeated Values: duplicate timestamps or identical temps', explanation: 'Catches set-collapsing and strict-inequality bugs.' },
          { expression: '4. Unsorted & Negative Values: out-of-order rows, -5°C', explanation: 'Catches missing sorts and `best = 0` bugs.' },
        ],
        takeaway: 'Every category targets a distinct class of real-world programmer mistakes.',
      },
      goDeeper: {
        title: 'Property-Based Testing',
        body: 'Beyond hand-picked examples, property-based testing checks universal laws across hundreds of generated inputs — for example, `len(sort_readings(xs)) == len(xs)` and every pair in the output satisfies `out[i][0] <= out[i+1][0]`.',
      },
    },
    yourTurn: {
      title: 'Pick the Test That Kills the Mutant',
      prompt: 'A buggy interval filter writes `minute > start and minute <= end` (missing `=` on `start`). Which single test catches it?',
      quiz: {
        prompt: 'Choose the test that exposes `>` instead of `>=`:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'A reading at `minute = 10` queried with `start = 10, end = 15`',
            isCorrect: true,
            feedback: 'Bullseye! Placing a reading right on the lower boundary `start = 10` separates `>` from `>=`.',
          },
          {
            id: 'b',
            label: 'A reading at `minute = 12` queried with `start = 10, end = 15`',
            isCorrect: false,
            feedback: '12 passes both `> 10` and `>= 10`, letting the bug slip through undetected!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Think Like an Adversary',
      prompt: 'You will soon test another student’s Field Station code. If you suspect they forgot to handle duplicate minutes AND forgot to sort, what is the shortest dataset that catches BOTH?',
      quiz: {
        prompt: 'Choose the compact counterexample dataset:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Minutes `[12, 10, 12]` — unsorted AND contains a repeated minute!',
            isCorrect: true,
            feedback: 'Just 3 rows expose both flaws cleanly — minimal counterexamples make debugging effortless!',
          },
          {
            id: 'b',
            label: 'Minutes `[10, 11, 12, 13]`',
            isCorrect: false,
            feedback: 'Already sorted with all unique minutes — it fails to trigger either bug.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Debugging by Bisection',
        bridgeTitle: 'Next: Debugging by Bisection — Pinpointing the First Divergent Line',
        explanation: 'Use binary-search thinking inside your own program to hunt bugs in half the time!',
        targetLessonId: 'cs-c-5-2',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-5-2',
    courseCode: 'CS5.2',
    unitId: 'cs-m5',
    title: 'Debugging by Bisection: Pinpointing the First Divergent Line',
    centralQuestion: 'How does binary search help you debug a 200-line program in just 8 checks?',
    interactionSummary: 'Step through a multi-stage data pipeline and pinpoint the exact first line where state diverges from expected.',
    observableOutcome: 'Locate bugs systematically by checking intermediate state halfway through a pipeline to halve the search region.',
    prerequisiteIds: ['cs-c-5-1', 'cs-c-4-2'],
    prerequisites: ['CS5.1 Systematic Tests', 'CS4.2 Binary Search'],
    standardsTag: 'CSTA 3A-AP-21 · Debugging by Bisection',
    tryFirst: {
      title: 'Binary Search for Bugs',
      prompt:
        'A 4-stage pipeline transforms raw sensor data: `Stage 1 (Parse) → Stage 2 (Sort) → Stage 3 (Filter) → Stage 4 (Average)`. The final average is wrong. You inspect the output right after Stage 2 (the midpoint) and see it is 100% CORRECT. Where must the bug live?',
      quiz: {
        prompt: 'What did checking the midpoint immediately eliminate?',
        allowRetry: true,
        options: [
          {
            id: 'right',
            label: 'Stages 1 and 2 are ruled out! The first divergence MUST be in Stage 3 or Stage 4.',
            isCorrect: true,
            feedback: 'Binary search inside your own code! One midpoint inspection just cut your debugging search space in half.',
          },
          {
            id: 'left',
            label: 'The bug must be in Stage 1.',
            isCorrect: false,
            feedback: 'Since the state leaving Stage 2 is completely right, Stages 1 and 2 did their jobs correctly!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Trace a Multi-Step Pipeline to the First Divergence',
      prompt:
        'This script should compute the average of readings in `[10, 12]` for `[[10, 20], [11, 30], [15, 100]]` (expected: `25.0`). Step through and pause to spot the FIRST line where `kept` or `avg` diverges!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'trace-predict',
        code: `rows = [[10, 20], [11, 30], [15, 100]]
kept = []
for row in rows:
    if row[0] >= 10 or row[0] <= 12:
        kept.append(row[1])
avg = sum(kept) / len(kept)
print(avg)`,
        pauseBeforeStep: 10,
        predictQuestion: 'On `row = [15, 100]`, line 4 checks `row[0] >= 10 or row[0] <= 12`. What does that condition evaluate to?',
        predictOptions: [
          {
            id: 'true',
            label: 'True! Because `15 >= 10` is True, `or` lets 100 slip into `kept`! Line 4 needed `and`, not `or`.',
            isCorrect: true,
            feedback: 'Direct hit on the exact first divergence! Changing `or` to `and` fixes `kept` to `[20, 30]` and `avg` to `25.0`.',
          },
          {
            id: 'false',
            label: 'False, because 15 is greater than 12.',
            isCorrect: false,
            feedback: 'Look carefully at the keyword on line 4: it says `or`! With `or`, just ONE True side (`15 >= 10`) makes the whole condition True.',
          },
        ],
        promptHint: 'Step through row [10, 20] and [11, 30], then watch [15, 100] trigger the divergence!',
      },
    },
    whyItWorks: {
      title: 'Reproduce → Minimize → Bisect → Fix → Regression Test',
      prompt:
        'Professional debugging follows a calm 5-step scientific method: (1) reproduce on a small input, (2) shrink the failing input, (3) bisect intermediate state to the first divergent line, (4) fix the root cause, (5) add that failing input to your permanent tests.',
      workedExample: {
        title: 'Why Shrinking Input Speeds Up Debugging',
        problem: 'A 10,000-row CSV produces the wrong average.',
        steps: [
          { expression: 'Test first 5,000 rows → still wrong (discard second half!)', explanation: 'Binary search on the input data itself!' },
          { expression: 'Repeat until 2 rows fail: [[10, 20], [15, 100]]', explanation: 'In ~13 splits, 10,000 rows shrink to a 2-row minimal reproducer.' },
          { expression: 'Trace 2 rows → spot `or` vs `and` in 10 seconds', explanation: 'Root cause becomes unmistakable.' },
        ],
        takeaway: 'Never debug on 10,000 rows when 2 rows trigger the exact same bug.',
      },
      goDeeper: {
        title: '`git bisect` in Real Engineering',
        body: 'Software teams even run binary search across commit history (`git bisect`) — finding which single change out of 1,000 commits introduced a regression in just 10 test runs!',
      },
    },
    yourTurn: {
      title: 'Trace the First Wrong Variable',
      prompt:
        'Code trying to double every number in `[2, 5, 8]`:\n```python\nout = []\nfor x in [2, 5, 8]:\n    y = x * 2\nout.append(y)\n```\nWhy is `out` equal to `[16]` instead of `[4, 10, 16]`?',
      quiz: {
        prompt: 'Pinpoint the exact structural bug:',
        allowRetry: true,
        options: [
          {
            id: 'indent',
            label: '`out.append(y)` is unindented outside the loop, so it runs only ONCE at the end with the last `y` (16)!',
            isCorrect: true,
            feedback: 'Yes! Indenting `out.append(y)` under `for` appends 4, then 10, then 16.',
          },
          {
            id: 'mul',
            label: '`x * 2` only worked on 8.',
            isCorrect: false,
            feedback: '`y` became 4, then 10, then 16 inside the loop — it just never got appended until after the loop ended.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Lock in the Fix Permanently',
      prompt: 'After fixing a bug where an empty sensor window crashed your app, what is the final step of disciplined debugging?',
      quiz: {
        prompt: 'What prevents that exact bug from ever sneaking back in later?',
        allowRetry: true,
        options: [
          {
            id: 'reg',
            label: 'Add an automated regression test with an empty sensor window so future edits get checked automatically.',
            isCorrect: true,
            feedback: 'Yes! Every bug you fix makes your test suite permanently stronger.',
          },
          {
            id: 'delete',
            label: 'Delete all test data with empty windows.',
            isCorrect: false,
            feedback: 'Hiding edge-case data never fixes the software — real field stations will always produce empty windows!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Parsing CSV Data',
        bridgeTitle: 'Next: Reading & Parsing Structured Data (CSV)',
        explanation: 'Turn raw text lines from real files into clean, typed Python records.',
        targetLessonId: 'cs-c-5-3',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-5-3',
    courseCode: 'CS5.3',
    unitId: 'cs-m5',
    title: 'Reading & Parsing Structured Data (CSV Rows to Records)',
    centralQuestion: 'How does a program transform raw comma-separated text from a file into typed Python numbers?',
    interactionSummary: 'Write and test a Python CSV row parser converting `" 14 , 18.6 "` into `[14, 18.6]` while skipping headers and blanks.',
    observableOutcome: 'Parse CSV text lines using `.strip()`, `.split(",")`, `int()`, and `float()` cleanly.',
    prerequisiteIds: ['cs-c-2-2', 'cs-c-3-2'],
    prerequisites: ['CS2.2 Types & Encoding', 'CS3.2 List Patterns'],
    standardsTag: 'CSTA 3A-DA-11 · Parsing Structured Text',
    tryFirst: {
      title: 'Why Raw CSV Lines Need Parsing',
      prompt:
        'A field station saves a text file containing:\n```text\nminute,temperature_c\n14,18.6\n10,17.2\n```\nWhen Python reads line 2, it gets the single string `"14,18.6"`. What three steps turn `"14,18.6"` into `[14, 18.6]`?',
      quiz: {
        prompt: 'Choose the exact parsing pipeline:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '1. `.strip()` whitespace, 2. `.split(",")` into `["14", "18.6"]`, 3. convert with `int()` and `float()`.',
            isCorrect: true,
            feedback: 'Spot on! Skipping the header line and converting types produces clean numeric records ready for sorting and math.',
          },
          {
            id: 'b',
            label: 'Call `int("14,18.6")` directly.',
            isCorrect: false,
            feedback: '`int()` cannot parse a comma or decimal point — you must split the two fields first!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Build `parse_row(line)` in Python',
      prompt:
        'Complete `parse_row(line)` below so it trims whitespace, splits on `","`, and returns `[int(minute), float(temp)]` — returning `None` for blank lines or headers!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def parse_row(line):
    clean = line.strip()
    if clean == "" or clean.lower() == "minute,temperature_c":
        return None
    parts = clean.split(",")
    # Return [int(parts[0]), float(parts[1])]
    return [0, 0.0]`,
        editorHint: 'Replace `return [0, 0.0]` with `return [int(parts[0].strip()), float(parts[1].strip())]`.',
        functionTest: {
          fnName: 'parse_row',
          cases: [
            { label: 'Normal row "14,18.6"', args: ['14,18.6'], expected: [14, 18.6] },
            { label: 'Extra spaces " 10 , -2.5 "', args: [' 10 , -2.5 '], expected: [10, -2.5] },
            { label: 'Header row skipped', args: ['minute,temperature_c'], expected: null },
            { label: 'Blank line skipped', args: ['   '], expected: null },
          ],
        },
        promptHint: 'Update the return line to parse int and float, then run all 4 tests.',
      },
    },
    whyItWorks: {
      title: 'Parse Once at the Boundary, Keep Core Logic Clean',
      prompt:
        'By converting raw strings to clean typed lists `[minute, temperature_c]` at the very front of your program, every downstream function (`sort_readings`, `interval_stats`, `find_missing_minutes`) can trust its inputs.',
      workedExample: {
        title: 'Parsing a Full Multi-Line CSV String',
        problem: 'Convert a CSV text block into a list of `[minute, temp]` pairs.',
        steps: [
          { expression: 'for line in csv_text.split("\\n"):', explanation: 'Split raw file text into individual lines.' },
          { expression: '    row = parse_row(line)', explanation: 'Reuse your tested single-row parser.' },
          { expression: '    if row != None: readings.append(row)', explanation: 'Skip headers and trailing blank lines safely.' },
        ],
        takeaway: 'Clean boundaries separate messy file formats from clean mathematical logic.',
      },
      goDeeper: {
        title: 'Real-World CSV Gotchas',
        body: 'In production Python, the standard `csv` module handles quoted commas (like `"Portland, OR",18.6`) and Windows `\\r\\n` line endings automatically!',
      },
    },
    yourTurn: {
      title: 'Catch the Unstripped Space Bug',
      prompt: 'If a line is `"  \\n"` (only spaces), what does `"  ".strip()` equal?',
      quiz: {
        prompt: 'What does `"   ".strip()` return?',
        allowRetry: true,
        options: [
          {
            id: 'empty',
            label: '`""` (empty string) — making `if clean == ""` catch whitespace-only lines cleanly!',
            isCorrect: true,
            feedback: 'Exactly! Always `.strip()` before checking whether a line is blank.',
          },
          {
            id: 'spaces',
            label: 'It leaves spaces untouched and only removes newlines.',
            isCorrect: false,
            feedback: '`.strip()` removes leading and trailing spaces, tabs, AND newlines.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Why Parse Before Sorting?',
      prompt: 'Suppose a CSV file has minutes `10`, `2`, `15`, and `9`. What happens if you sort the raw text lines BEFORE parsing `minute` to `int`?',
      quiz: {
        prompt: 'What order does sorting raw text lines produce?',
        allowRetry: true,
        options: [
          {
            id: 'lex',
            label: '`"10,..."`, `"15,..."`, `"2,..."`, `"9,..."` — alphabetical order breaks chronological time!',
            isCorrect: true,
            feedback: 'Yes! Parse strings into ints FIRST, then sort numerically.',
          },
          {
            id: 'num',
            label: '2, 9, 10, 15 in numeric order.',
            isCorrect: false,
            feedback: 'Text comparison compares first character `"1"` before `"2"` and `"9"`, misordering 10 and 15 before 2!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Data Cleaning & Validation',
        bridgeTitle: 'Next: Validating & Cleaning Messy Real-World Input',
        explanation: 'Handle duplicates, out-of-order rows, and impossible sensor spikes without corrupting results.',
        targetLessonId: 'cs-c-5-4',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-5-4',
    courseCode: 'CS5.4',
    unitId: 'cs-m5',
    title: 'Validating & Cleaning Messy Real-World Input',
    centralQuestion: 'What should software do when a real sensor sends out-of-order packets, duplicate timestamps, or an impossible `-999°C` glitch?',
    interactionSummary: 'Write a Python validator that filters out physically impossible temperature glitches before computing stats.',
    observableOutcome: 'Separate valid domain extremes (like -20°C winter cold) from invalid sensor glitches and reject bad inputs cleanly.',
    prerequisiteIds: ['cs-c-5-3'],
    prerequisites: ['CS5.3 CSV Parsing'],
    standardsTag: 'CSTA 3A-DA-11 · Input Validation',
    tryFirst: {
      title: 'When `-999°C` Ruins an Entire Day’s Average',
      prompt:
        'A mountain weather station records `[14.2, 14.5, -999.0, 14.8]` (the sensor emits `-999.0` when a probe disconnects). What happens if your code averages all 4 values blindly?',
      quiz: {
        prompt: 'Why must physical validation happen BEFORE statistical aggregation?',
        allowRetry: true,
        options: [
          {
            id: 'corrupt',
            label: 'One `-999.0` glitch drags the reported average down to `-238.9°C` — colder than liquid nitrogen!',
            isCorrect: true,
            feedback: 'Garbage in, garbage out! Explicit domain validation (e.g., `-90°C <= temp <= 60°C`) protects downstream analytics.',
          },
          {
            id: 'ignore',
            label: 'Python’s `sum()` automatically ignores `-999.0`.',
            isCorrect: false,
            feedback: 'Python treats `-999.0` as an ordinary float — only YOUR validation rule knows Earth’s atmosphere never hits -999°C!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Filter Impossible Sensor Glitches in Python',
      prompt:
        'Complete `clean_readings(readings)` so it keeps only rows whose `temperature_c` is physically valid on Earth (`-90 <= temp <= 60`), preserving valid below-zero winter readings!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def clean_readings(readings):
    valid = []
    for row in readings:
        temp = row[1]
        # Keep row if -90 <= temp <= 60
        pass
    return valid`,
        editorHint: 'Replace `pass` with:\n        if temp >= -90 and temp <= 60:\n            valid.append(row)',
        functionTest: {
          fnName: 'clean_readings',
          cases: [
            { label: 'Drops -999 glitch, keeps -12.5 winter temp', args: [[[10, 14.2], [11, -999.0], [12, -12.5]]], expected: [[10, 14.2], [12, -12.5]] },
            { label: 'Drops +200 overheat glitch', args: [[[1, 200.0], [2, 22.0]]], expected: [[2, 22.0]] },
            { label: 'Empty input → []', args: [[]], expected: [] },
          ],
        },
        promptHint: 'Add the physical bounds check and verify all 3 tests pass.',
      },
    },
    whyItWorks: {
      title: 'Distinguish Legitimate Extremes from Invalid Data',
      prompt:
        'Never blindly reject negative temperatures (winter is real!) or duplicate timestamps (two sensors might report at once!). Only reject values that violate explicit domain or format rules.',
      workedExample: {
        title: 'Three Questions for Every Input Rule',
        problem: 'Validate a `[minute, temperature_c]` station record.',
        steps: [
          { expression: 'Format check: exactly 2 fields, minute is int, temp is float', explanation: 'Rejects truncated or corrupted lines.' },
          { expression: 'Domain check: minute >= 0 and -90 <= temp <= 60', explanation: 'Rejects `-999` error codes while keeping genuine `-15°C` frost!' },
          { expression: 'Non-destructive: log/count rejected rows', explanation: 'Never silently alter valid readings.' },
        ],
        takeaway: 'Good validation is strict on impossible data and respectful of legitimate edge cases.',
      },
      goDeeper: {
        title: 'Defensive Programming at System Boundaries',
        body: 'In cybersecurity and data engineering, every external input (files, forms, API queries, sensors) is untrusted until validated at the boundary.',
      },
    },
    yourTurn: {
      title: 'Don’t Over-Validate!',
      prompt: 'A student adds `if temp > 0:` as their validation rule for outdoor temperatures. Which legitimate real-world reading gets wrongly deleted?',
      quiz: {
        prompt: 'What legitimate data does `temp > 0` mistakenly erase?',
        allowRetry: true,
        options: [
          {
            id: 'freeze',
            label: 'Freezing and winter temperatures (`0.0°C`, `-5.5°C`) — which are often the exact frost events scientists care most about!',
            isCorrect: true,
            feedback: 'Great catch! Overly tight validation can silently throw away your most important real-world observations.',
          },
          {
            id: 'hot',
            label: 'Summer readings around 30°C.',
            isCorrect: false,
            feedback: '30 > 0 is True, so summer readings pass; it is 0°C and below-zero winter readings that vanish!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Validating an Interval Query',
      prompt: 'A user asks for statistics on `[start_min = 25, end_min = 10]`. What should the validator return before querying storage?',
      quiz: {
        prompt: 'How should the program respond when `start_min > end_min`?',
        allowRetry: true,
        options: [
          {
            id: 'err',
            label: 'Return an explicit validation error (`start_min must be <= end_min`) rather than silently pretending the station had zero readings.',
            isCorrect: true,
            feedback: 'Exactly! Confusing a caller typo (`25..10`) with "station was offline" misleads scientists.',
          },
          {
            id: 'zero',
            label: 'Return `average = 0°C`.',
            isCorrect: false,
            feedback: 'Returning 0°C invents a fake freezing measurement out of thin air!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Range Queries',
        bridgeTitle: 'Next: Querying a File or Table by Range',
        explanation: 'Answer questions about a specific time interval cleanly and inspect empty windows.',
        targetLessonId: 'cs-c-5-5',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-5-5',
    courseCode: 'CS5.5',
    unitId: 'cs-m5',
    title: 'Querying a File or Table by Range',
    centralQuestion: 'How do you answer count, min, max, and average questions over an inclusive time window `[start_min, end_min]`?',
    interactionSummary: 'Trace valid, empty, and invalid range queries through the Request Pipeline Tracer.',
    observableOutcome: 'Implement inclusive range queries returning count, min, max, and average safely even on empty windows.',
    prerequisiteIds: ['cs-c-5-4'],
    prerequisites: ['CS5.4 Validation'],
    standardsTag: 'CSTA 3A-DA-11 · Range Queries & Aggregation',
    tryFirst: {
      title: 'Inclusive Endpoints Matter',
      prompt:
        'Readings exist at minutes `10, 11, 12, 14, 15`. Someone asks for the observation window `[10, 14]`. Which minutes belong inside that inclusive interval?',
      quiz: {
        prompt: 'How many readings fall inside `[10, 14]` inclusive?',
        allowRetry: true,
        options: [
          {
            id: '4',
            label: '4 readings (minutes 10, 11, 12, and 14 — both endpoints included!)',
            isCorrect: true,
            feedback: 'Yes! `start_min <= minute and minute <= end_min` includes both boundaries cleanly.',
          },
          {
            id: '3',
            label: '3 readings (minutes 10, 11, 12 — excluding 14)',
            isCorrect: false,
            feedback: 'Watch out for the classic `< end_min` off-by-one bug! Square brackets `[10, 14]` include minute 14.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Test Valid vs. Empty Range Queries Live',
      prompt:
        'Use the Request Tracer below to run **Valid Query** (`[10, 14]`) and then **Empty Window** (`[20, 25]`). Notice how the Format stage avoids ZeroDivisionError on the empty window!',
      widget: {
        type: 'cs-request-trace',
        initialStation: 'north-ridge',
        initialStart: 10,
        initialEnd: 14,
        promptHint: 'Click Empty Window and Invalid Range to trace how each stage reacts.',
      },
    },
    whyItWorks: {
      title: 'Filter → Guard Empty → Aggregate',
      prompt:
        'Every range query follows one reliable 3-step pipeline: collect matching values, guard `len == 0`, then compute count/min/max/average.',
      workedExample: {
        title: 'Computing `interval_stats` Safely',
        problem: 'Return `[count, min_temp, max_temp, avg_temp]` for `[start_min, end_min]`.',
        steps: [
          { expression: 'in_range = [row[1] for row where start_min <= row[0] <= end_min]', explanation: 'Filter inclusive boundaries.' },
          { expression: 'if len(in_range) == 0: return [0, None, None, None]', explanation: 'Avoids min([]), max([]), and ZeroDivisionError!' },
          { expression: 'avg = round(sum(in_range) / len(in_range), 2)', explanation: 'Clean rounded average ready for callers and tests.' },
        ],
        takeaway: 'Never initialize `min_temp = 0` or `max_temp = 0` — compute from `in_range` only after confirming `len(in_range) > 0`.',
      },
      goDeeper: {
        title: 'Speeding Up Range Queries with Binary Search',
        body: 'Scanning all rows takes O(n) per query. If the table is sorted by minute, binary searching `start_min` and `end_min` finds a 10-minute slice out of 10,000,000 rows in O(log n + k) — exactly how database B-tree indexes work!',
      },
    },
    yourTurn: {
      title: 'Spot the `max = 0` Trap',
      prompt: 'For readings `[[10, -4.0], [11, -2.5]]` in window `[10, 11]`, what is the true `[count, min, max]`?',
      quiz: {
        prompt: 'Select the accurate interval summary:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '[2, -4.0, -2.5]',
            isCorrect: true,
            feedback: 'Exact! Both temperatures are negative, so max is -2.5 (NOT 0).',
          },
          {
            id: 'b',
            label: '[2, -4.0, 0]',
            isCorrect: false,
            feedback: '0 never appeared in the readings — that is the classic `max_temp = 0` initialization bug!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Single-Minute Window `[12, 12]`',
      prompt: 'Is a query with `start_min == end_min == 12` valid, and what does it mean?',
      quiz: {
        prompt: 'What does `[12, 12]` ask for?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Valid! It asks for all readings recorded at exact minute 12 (`12 <= minute <= 12`).',
            isCorrect: true,
            feedback: 'Yes! Inclusive bounds make single-minute point queries work seamlessly with zero special code.',
          },
          {
            id: 'b',
            label: 'Invalid — `start_min` must be strictly less than `end_min`.',
            isCorrect: false,
            feedback: 'Only `start_min > end_min` is invalid; equal endpoints simply query one specific minute!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Missing-Data Detection',
        bridgeTitle: 'Next: Detecting Gaps & Missing Observations in Sequences',
        explanation: 'Use a Set and an inclusive `range()` loop to pinpoint every silent outage minute.',
        targetLessonId: 'cs-c-5-6',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-5-6',
    courseCode: 'CS5.6',
    unitId: 'cs-m5',
    title: 'Detecting Gaps & Missing Observations in Sequences',
    centralQuestion: 'Given a noisy, unsorted log of sensor readings, how do you list every missing minute in `[start_min, end_min]` cleanly and in O(n) time?',
    interactionSummary: 'Write and test `find_missing_minutes(readings, start_min, end_min)` in Python against unsorted, duplicate, and empty datasets.',
    observableOutcome: 'Combine a Python `set` with `range(start_min, end_min + 1)` to detect all missing observations in linear time.',
    prerequisiteIds: ['cs-c-3-3', 'cs-c-5-5'],
    prerequisites: ['CS3.3 Sets', 'CS5.5 Range Queries'],
    standardsTag: 'CSTA 3A-AP-15 · Gap Detection with Sets',
    tryFirst: {
      title: 'Why Counting Rows Isn’t Enough',
      prompt:
        'An observation window `[10, 14]` spans 5 minutes (`10, 11, 12, 13, 14`). You receive 5 rows: minutes `[10, 10, 11, 12, 14]`. Why does checking `len(rows) == 5` falsely claim nothing is missing?',
      quiz: {
        prompt: 'What fooled the simple row-count check?',
        allowRetry: true,
        options: [
          {
            id: 'dup',
            label: 'Minute 10 was reported TWICE while minute 13 was completely missing!',
            isCorrect: true,
            feedback: 'Aha! Duplicate minutes inflate the row count and hide real gaps. Putting observed minutes into a `set` solves this cleanly!',
          },
          {
            id: 'len',
            label: '`[10, 14]` only spans 4 minutes.',
            isCorrect: false,
            feedback: 'Count inclusively: 10, 11, 12, 13, 14 is 5 minutes — the hidden culprit is the duplicate minute 10 masking missing minute 13!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Write `find_missing_minutes` in Python',
      prompt:
        'Complete `find_missing_minutes` below using a `seen = set()` and `range(start_min, end_min + 1)` so all 4 tests pass — including duplicate minutes, unsorted input, and a completely empty dataset!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def find_missing_minutes(readings, start_min, end_min):
    seen = set()
    for row in readings:
        seen.add(row[0])
    missing = []
    # Fix range() so end_min is included and append missing minutes!
    for m in range(start_min, end_min):
        if m not in seen:
            missing.append(m)
    return missing`,
        editorHint: 'Change `range(start_min, end_min)` to `range(start_min, end_min + 1)`.',
        functionTest: {
          fnName: 'find_missing_minutes',
          cases: [
            { label: 'Missing end minute [10, 11] in [10, 12] → [12]', args: [[[10, 15], [11, 16]], 10, 12], expected: [12] },
            { label: 'Duplicate minute 10 masks gap 13 → [13]', args: [[[14, 18], [10, 17], [10, 17], [11, 17], [12, 17]], 10, 14], expected: [13] },
            { label: 'Empty dataset [] in [5, 7] → [5, 6, 7]', args: [[], 5, 7], expected: [5, 6, 7] },
            { label: 'Complete window → []', args: [[[1, 10], [2, 11]], 1, 2], expected: [] },
          ],
        },
        promptHint: 'Run first to watch test #1 catch the missing `+ 1` on end_min, then fix it!',
      },
    },
    whyItWorks: {
      title: 'Set Lookup + Inclusive Range = Clean, Fast, Duplicate-Proof',
      prompt:
        'Notice three simultaneous wins from `seen = set(...)`: (1) unsorted rows work automatically, (2) duplicate timestamps never fool it, (3) every `m not in seen` check runs in O(1) average time!',
      workedExample: {
        title: 'Complexity of `find_missing_minutes`',
        problem: 'Analyze time and space for R readings and a window of W minutes.',
        steps: [
          { expression: 'Building `seen` set: O(R) time, O(R) space', explanation: 'Inserts each reading’s minute once.' },
          { expression: 'Checking `range(start, end + 1)`: O(W) time', explanation: 'Each `m not in seen` is O(1).' },
          { expression: 'Total: O(R + W) time!', explanation: 'Linear — instead of O(R × W) if `seen` were a list!' },
        ],
        takeaway: 'Good data-structure choice makes code simultaneously SHORTER, FASTER, and MORE CORRECT.',
      },
      goDeeper: {
        title: 'Why Ordering Is Free Here',
        body: 'Because `for m in range(start_min, end_min + 1):` steps upward in strict order, `missing` is guaranteed to come out sorted even when `readings` arrived scrambled!',
      },
    },
    yourTurn: {
      title: 'What About Readings Outside `[start_min, end_min]`?',
      prompt: 'If `readings` has extra rows at minutes `1` and `99`, and we call `find_missing_minutes(readings, 10, 12)`, do minutes `1` or `99` break the set algorithm?',
      quiz: {
        prompt: 'What happens to out-of-window timestamps in `seen`?',
        allowRetry: true,
        options: [
          {
            id: 'harmless',
            label: 'Completely harmless! The loop only inspects `m` inside `10, 11, 12`, so extra keys in `seen` are never queried.',
            isCorrect: true,
            feedback: 'Clean design! Only minutes inside `[start_min, end_min]` can ever be appended to `missing`.',
          },
          {
            id: 'crash',
            label: 'They get appended to `missing`.',
            isCorrect: false,
            feedback: '`missing.append(m)` only appends values of `m` from `range(10, 13)`.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Outage Percentage',
      prompt: 'If `find_missing_minutes(readings, 0, 59)` returns 6 missing minutes in a 60-minute hour, what percentage of the hour was missing?',
      mathInput: {
        prompt: 'Enter the missing percentage:',
        placeholder: 'e.g. 10',
        unitSuffix: '%',
        acceptedAnswers: ['10', '10%'],
        hint: '6 out of 60 minutes = 6 / 60 = 0.10 = 10%.',
        misconceptions: [
          { match: '6', feedback: '6 is the count of minutes; divide 6 by the 60 total minutes in `[0, 59]`.' },
        ],
        fallbackFeedback: 'Compute (6 / 60) × 100.',
        successFeedback: 'Exactly 10% outage — and notice `[0, 59]` has `59 - 0 + 1 = 60` inclusive minutes!',
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'End-to-End Request Tracing',
        bridgeTitle: 'Next: Tracing a Request End-to-End',
        explanation: 'Connect your tested query functions to files, databases, and client responses.',
        targetLessonId: 'cs-c-5-7',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-5-7',
    courseCode: 'CS5.7',
    unitId: 'cs-m5',
    title: 'Tracing a Request End-to-End: Client → Server → Storage → Response',
    centralQuestion: 'What actually happens step by step between asking a program for data and getting a result back?',
    interactionSummary: 'Send valid, empty-window, invalid-range, and blank-station requests through the live Request Pipeline Tracer.',
    observableOutcome: 'Trace a query through Request, Validation, Storage Lookup, Formatting, and Response stages, explaining HTTP 200 vs. 400.',
    prerequisiteIds: ['cs-c-5-5'],
    prerequisites: ['CS5.5 Range Queries'],
    standardsTag: 'CSTA 3A-CS-02 · Request-Response Architecture',
    tryFirst: {
      title: 'Where Should Bad Input Be Stopped?',
      prompt:
        'A user sends a query with `start = 20, end = 10` (backwards range). At which stage should the server reject it?',
      quiz: {
        prompt: 'When should the server stop processing an invalid request?',
        allowRetry: true,
        options: [
          {
            id: 'val',
            label: 'Immediately at Stage 2 (Validate) — returning a clear 400 error BEFORE wasting a database query!',
            isCorrect: true,
            feedback: 'Fail fast! Validating upfront saves database load and gives the caller a clear, actionable error message.',
          },
          {
            id: 'resp',
            label: 'Run the database scan anyway and return a blank screen.',
            isCorrect: false,
            feedback: 'Scanning storage for an impossible range wastes work and hides the caller’s mistake.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Trace All 4 Scenarios Through the Server Pipeline',
      prompt:
        'Click each of the 4 preset buttons below (**Valid Query**, **Empty Window**, **Invalid Range**, **Blank Station**) and also try editing `station` to `"valley-floor"`. Watch which stages run and how the payload transforms at every hop!',
      widget: {
        type: 'cs-request-trace',
        initialStation: 'north-ridge',
        initialStart: 10,
        initialEnd: 14,
        promptHint: 'Compare HTTP 200 (with data), HTTP 200 (empty count=0), and HTTP 400 (validation rejected).',
      },
    },
    whyItWorks: {
      title: 'Every Real Web App Is a Pipeline of Small Functions',
      prompt:
        'A request isn’t magic: it is structured input passed through Validation → Storage Query → Pure Computation → Structured Response (JSON). Each stage has one job and one clear contract.',
      workedExample: {
        title: 'Tracing `GET /readings?station=valley-floor&start=10&end=11`',
        problem: 'Follow the data from URL text to JSON response.',
        steps: [
          { expression: '1. Request: parse query params → station="valley-floor", start=10, end=11', explanation: 'Extract & type-convert strings from URL.' },
          { expression: '2. Validate: non-empty station & 10 <= 11 → OK', explanation: 'Guard invalid requests early.' },
          { expression: '3. Storage Query: filter rows → [15.2, 15.4]', explanation: 'Retrieve matching records from file/DB.' },
          { expression: '4. Format & Response: 200 OK `{"count": 2, "average_c": 15.3}`', explanation: 'Serialize clean JSON back to caller.' },
        ],
        takeaway: 'Every layer you studied in Modules 1–5 (types, validation, filtering, sets, edge cases) shows up inside one HTTP request!',
      },
      goDeeper: {
        title: 'Separation of Concerns',
        body: 'Keeping storage access separate from pure math functions means you can swap a CSV file for a PostgreSQL database without rewriting a single line of `interval_stats` or `find_missing_minutes`!',
      },
    },
    yourTurn: {
      title: 'Diagnose a Pipeline Failure',
      prompt: 'A request for `station = "north-ridge"`, `start = 20`, `end = 25` returns HTTP 200 with `count: 0, average_c: null`. Why is returning `null` (None) better than returning `0`?',
      quiz: {
        prompt: 'Why use `null` / `None` instead of `0` for an empty window’s average?',
        allowRetry: true,
        options: [
          {
            id: 'dist',
            label: '`0°C` is a real freezing temperature! `null`/`None` unambiguously means "no measurements existed in this window."',
            isCorrect: true,
            feedback: 'Critical distinction! Never overload a real data value (`0`) to mean "missing".',
          },
          {
            id: 'json',
            label: 'JSON cannot represent the number 0.',
            isCorrect: false,
            feedback: 'JSON represents 0 fine — the issue is human and scientific ambiguity between "0°C" and "no data".',
          },
        ],
      },
    },
    applyIt: {
      title: 'Where Did the Request Stop?',
      prompt: 'If a client sends a blank station name `""`, how many of the 5 pipeline stages (`Request → Validate → Storage Query → Format → Response`) execute?',
      quiz: {
        prompt: 'Select the stages that execute:',
        allowRetry: true,
        options: [
          {
            id: '2',
            label: 'Just Request and Validate (2 stages) — Storage Query never runs!',
            isCorrect: true,
            feedback: 'Clean early exit! Bad input never reaches storage or math.',
          },
          {
            id: '5',
            label: 'All 5 stages.',
            isCorrect: false,
            feedback: 'Because Validate rejects the blank station immediately, Storage Query and Format are skipped.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Modular Software Design',
        bridgeTitle: 'Next: Designing Software Modularly',
        explanation: 'Wire clean helper functions into a complete software architecture before tackling the Field Station Capstone.',
        targetLessonId: 'cs-c-5-8',
      },
    ],
  }),

  buildCsCourseLesson({
    id: 'cs-c-5-8',
    courseCode: 'CS5.8',
    unitId: 'cs-m5',
    title: 'Designing Software Modularly: Clean Functions & Contracts',
    centralQuestion: 'How do you decompose a multi-feature software project so every piece stays simple, readable, and testable?',
    interactionSummary: 'Compose three helper functions into a complete Python station summary report and verify every contract.',
    observableOutcome: 'Decompose a software problem into cohesive single-responsibility functions with explicit data contracts.',
    prerequisiteIds: ['cs-c-5-6', 'cs-c-5-7'],
    prerequisites: ['CS5.6 Missing Observations', 'CS5.7 Request Tracing'],
    standardsTag: 'CSTA 3A-AP-17 · Modular Decomposition',
    tryFirst: {
      title: 'One Giant Function vs. Three Focused Helpers',
      prompt:
        'You need to build Odyssey’s Field Station software: (1) order readings, (2) answer interval questions, (3) list missing minutes. Why should each capability be its own named function?',
      quiz: {
        prompt: 'What makes a 3-function design stronger than 1 giant function?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Each function has one clear job, can be unit-tested in isolation, and can be reused independently by different callers.',
            isCorrect: true,
            feedback: 'Exactly! Single-responsibility functions turn a daunting problem into three calm, bite-sized pieces.',
          },
          {
            id: 'b',
            label: 'Three functions run 3× faster automatically.',
            isCorrect: false,
            feedback: 'Modularity is about human clarity, correctness, and maintainability — speed comes from your algorithms and data structures.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Compose a Complete Station Report Function',
      prompt:
        'Below, `station_report` combines `sort_readings` and `missing_count`. Complete `missing_count` so `station_report` returns `[earliest_min, latest_min, missing_cnt]` cleanly!',
      widget: {
        type: 'cs-code-stepper',
        mode: 'python-editor',
        code: `def missing_count(readings, start_min, end_min):
    seen = set()
    for r in readings:
        seen.add(r[0])
    # Count how many minutes in [start_min, end_min] are not in seen
    return 0

def station_report(readings, start_min, end_min):
    ordered = sorted(readings)
    if len(ordered) == 0:
        return [None, None, missing_count(readings, start_min, end_min)]
    return [ordered[0][0], ordered[-1][0], missing_count(readings, start_min, end_min)]`,
        editorHint: 'Inside `missing_count`, count `m` in `range(start_min, end_min + 1)` where `m not in seen`.',
        functionTest: {
          fnName: 'station_report',
          cases: [
            { label: 'Unsorted with 1 gap [14, 10, 12, 11] in [10, 14]', args: [[[14, 18.6], [10, 17.2], [12, 17.9], [11, 17.5]], 10, 14], expected: [10, 14, 1] },
            { label: 'Empty log [] in [10, 12] → 3 missing', args: [[], 10, 12], expected: [null, null, 3] },
          ],
        },
        promptHint: 'Implement missing_count and watch station_report pass both cases!',
      },
    },
    whyItWorks: {
      title: 'Design Top-Down, Build & Test Bottom-Up',
      prompt:
        'First sketch the high-level contract (what functions exist and what they return). Then implement and test the smallest helper first so every higher layer rests on rock-solid foundations.',
      workedExample: {
        title: 'Capstone Architecture Blueprint',
        problem: 'Design the 3-function API for the Odyssey Field Station.',
        steps: [
          { expression: 'sort_readings(readings) → ordered list of [minute, temp]', explanation: 'Non-destructive chronological ordering.' },
          { expression: 'interval_stats(readings, start, end) → [count, min, max, avg]', explanation: 'Inclusive window analytics with empty guard.' },
          { expression: 'find_missing_minutes(readings, start, end) → sorted list of ints', explanation: 'O(R + W) gap detection resistant to duplicates and scrambling.' },
        ],
        takeaway: 'With these three contracts locked in, you are ready to build and battle-test the Capstone!',
      },
      goDeeper: {
        title: 'Contracts Enable Teamwork',
        body: 'Once two engineers agree on function names, parameter types, and return shapes, Engineer A can write the test suite BEFORE Engineer B finishes implementing the functions (Test-Driven Development)!',
      },
    },
    yourTurn: {
      title: 'Check the Return Contract',
      prompt: 'If `interval_stats` returns `[0, None, None, None]` for an empty interval, why is returning a consistent 4-item list better than returning the string `"No data"`?',
      quiz: {
        prompt: 'Why keep return types consistent across empty and non-empty cases?',
        allowRetry: true,
        options: [
          {
            id: 'same',
            label: 'Callers can always unpack `count, lo, hi, avg = interval_stats(...)` without crashing on a surprise string!',
            isCorrect: true,
            feedback: 'Clean API design! Predictable return shapes prevent cascading TypeErrors across your codebase.',
          },
          {
            id: 'str',
            label: 'Python functions cannot return strings.',
            isCorrect: false,
            feedback: 'Python allows returning mixed types — that’s WHY disciplined engineers enforce consistent return shapes themselves!',
          },
        ],
      },
    },
    applyIt: {
      title: 'Ready for Launch: Capstone Checklist',
      prompt: 'Before building our Odyssey Field Station Capstone next, which four edge cases should you verify automatically?',
      quiz: {
        prompt: 'Pick the complete Field Station verification checklist:',
        allowRetry: true,
        options: [
          {
            id: 'all',
            label: 'Out-of-order rows, inclusive start/end boundaries, empty interval/dataset, and negative temps + duplicate timestamps.',
            isCorrect: true,
            feedback: 'All systems go! Launch CS5.9 to build the software and design an adversarial test dataset!',
          },
          {
            id: 'happy',
            label: 'Only 5 pre-sorted positive readings with no gaps.',
            isCorrect: false,
            feedback: 'That only tests the sunny-day case and misses every real-world field station hazard.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Field Station Capstone',
        bridgeTitle: 'Final Capstone: Build the Software for an Odyssey Field Station',
        explanation: 'Write & verify the full Python station pipeline, then invent an adversarial dataset that breaks buggy solutions!',
        targetLessonId: 'cs-c-5-9',
      },
    ],
  }),

  // ==========================================================================
  // CAPSTONE LESSON (CS5.9): "Build the software for an Odyssey field station"
  // ==========================================================================
  buildCsCourseLesson({
    id: 'cs-c-5-9',
    courseCode: 'CS5.9',
    unitId: 'cs-m5',
    badgeLabel: 'Capstone',
    title: 'Capstone: Build the Software for an Odyssey Field Station',
    centralQuestion: 'Can you build reliable field-station software for `minute,temperature_c` logs — and invent an adversarial dataset that exposes subtle bugs in someone else’s code?',
    interactionSummary: 'Write, debug, and verify Python code for sorting, interval queries, and missing minutes, then invent a custom CSV test dataset that catches 4 buggy student solutions.',
    observableOutcome: 'Deliver verified Python software for ordered logs, interval queries, and gap detection, and construct counterexample datasets that expose hidden bugs.',
    prerequisiteIds: ['cs-c-5-8'],
    prerequisites: ['CS5.8 Modular Design'],
    durationMinutes: 15,
    difficulty: 'Intermediate',
    standardsTag: 'CSTA 3A-AP-21 · Full-Course Capstone',
    tryFirst: {
      title: 'Inspect the Incoming Field Station Log',
      prompt:
        'Our Odyssey Field Station beams back raw CSV rows (`minute,temperature_c`):\n```text\n14,18.6\n10,17.2\n12,17.9\n15,19.1\n11,17.5\n```\nBefore running code, look closely at the period `[10, 15]`: what is the ordered sequence, and which minute went missing?',
      quiz: {
        prompt: 'In the observation window `[10, 15]`, which minute has NO reading?',
        allowRetry: true,
        options: [
          {
            id: '13',
            label: 'Minute 13 — once ordered (10, 11, 12, 14, 15), the gap at 13 jumps right out!',
            isCorrect: true,
            feedback: 'Spot on! Now let’s build the Python software to automate ordering, interval questions, and gap detection for ANY dataset.',
          },
          {
            id: 'none',
            label: 'No minutes are missing because there are 5 rows.',
            isCorrect: false,
            feedback: 'Count inclusively from 10 to 15: 10, 11, 12, 13, 14, 15 is 6 minutes, and minute 13 is absent!',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Part 1 — Build, Debug & Verify the Field Station Python Software',
      prompt:
        'In the Capstone Studio below, try clicking **Load Buggy Draft to Debug** first and running the 6-check test suite to see real edge-case failures in action — then repair the code (or inspect the clean reference) until all **6 / 6 tests pass**!',
      widget: {
        type: 'cs-field-station',
        initialTab: 'code-runner',
        promptHint: 'Verify sorting, inclusive [10, 14] stats, empty [20, 25] guard, missing minute 13, empty dataset, and negative/duplicate readings.',
      },
      insightCallout:
        'Notice how every module from this course lives inside these 25 lines of Python: algorithmic precision (M1), loops/functions/guards (M2), lists & O(1) sets (M3), O(n log n) sorting & complexity (M4), and boundary test verification (M5)!',
    },
    whyItWorks: {
      title: 'Why This 3-Function Design Scales & Survives Real Data',
      prompt:
        'Let’s review the exact complexity and safety guarantees of each function in your Field Station software.',
      workedExample: {
        title: 'Engineering Audit of the Odyssey Field Station Pipeline',
        problem: 'Verify correctness and Big-O scaling across all 3 functions.',
        steps: [
          { expression: 'sort_readings(readings) → O(n log n) time, O(n) space', explanation: 'Uses `sorted()` non-destructively so raw logs stay intact.' },
          { expression: 'interval_stats(readings, start, end) → O(n) time, inclusive <=', explanation: 'Guards `len == 0` before `min/max/division` and never assumes `max >= 0`.' },
          { expression: 'find_missing_minutes(readings, start, end) → O(R + W) time', explanation: 'Builds `seen = set()` once and iterates `range(start, end + 1)` inclusively — immune to duplicates and scrambled rows.' },
        ],
        takeaway: 'Clear contracts + right data structures + edge-case guards = software you can explain and trust.',
      },
      goDeeper: {
        title: 'Scaling to Years of Continuous Telemetry',
        body: 'If a station runs for 5 years (~2.6 million minutes), sorting once and indexing sorted rows with binary search (`CS4.2`) answers any interval query in milliseconds instead of rescanning millions of rows!',
      },
    },
    yourTurn: {
      title: 'Part 2 — Invent a Dataset That Breaks Someone Else’s Solution!',
      prompt:
        'Switch to **2. Invent Test Dataset** below. Craft your own `minute,temperature_c` CSV and observation window `[start_min, end_min]` to expose hidden bugs in 4 other student implementations (Assumes Sorted, Off-by-One End Boundary, Empty-Interval Crash, and Duplicates/Below-Zero Assumption). See if you can catch them all!',
      widget: {
        type: 'cs-field-station',
        initialTab: 'adversarial-tester',
        promptHint: 'Edit the CSV and window manually (or test the presets) to expose bugs A, B, C, and D!',
      },
      quiz: {
        prompt: 'Why can NO single dataset simultaneously trigger BOTH "Empty Interval Crash" AND "All-Negative Temps in Interval"?',
        allowRetry: true,
        options: [
          {
            id: 'suite',
            label: 'Because an interval cannot have 0 readings and also contain negative readings at the same time — that is why real testing uses a multi-case test SUITE!',
            isCorrect: true,
            feedback: 'Deep testing wisdom! One dataset can catch A + B + D, and a second empty-window query catches C — together, 2 compact tests expose all 4 bugs!',
          },
          {
            id: 'bug',
            label: 'Because negative temperatures count as 0 readings.',
            isCorrect: false,
            feedback: 'Negative temperatures are real non-empty readings! You simply need at least two distinct test cases in a suite to cover mutually exclusive conditions.',
          },
        ],
      },
    },
    applyIt: {
      title: 'Explain Why Your Software Works',
      prompt:
        'A colleague asks: "We already know our station transmits one reading per minute, so why did you bother sorting, using a `set` for missing minutes, and guarding empty intervals?" What is the strongest engineering explanation?',
      quiz: {
        prompt: 'Choose the most accurate, complete explanation:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Network delays scramble order, retries create duplicate minutes, outages leave empty intervals, and a `set` guarantees O(R + W) gap checks without being fooled by duplicates.',
            isCorrect: true,
            feedback: 'Course complete! You can now turn real questions into computational problems, choose structures and algorithms with clear complexity trade-offs, test edge cases systematically, and explain exactly why your code works.',
          },
          {
            id: 'b',
            label: 'Just to make the code look longer and more advanced.',
            isCorrect: false,
            feedback: 'Every single guard and data structure in your Capstone exists to defeat a specific real-world failure mode!',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Flagship Binary Search',
        bridgeTitle: 'CS Flagship: Why Binary Search Beats Brute Force',
        explanation: 'Revisit logarithmic scaling on 1 billion records with interactive traces.',
        targetLessonId: 'cs-binary-search',
      },
      {
        targetSubjectId: 'math',
        targetConcept: 'Connected Mathematics Course',
        bridgeTitle: 'Mathematics: 68-Lesson Self-Paced Course',
        explanation: 'Strengthen logarithms, functions, statistics, and proofs behind computer science.',
        targetLessonId: 'math-c-1-1',
      },
    ],
  }),
];
