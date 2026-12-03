import type { LessonNarrativeRegistry } from './types';

export const CS_LESSON_STORIES: LessonNarrativeRegistry = {
  'cs-binary-search': {
    storyTitle: 'Finding One Name in a Billion-Page Phonebook',
    storyHook:
      'Imagine hunting for “Rivera” inside a paper directory holding one billion alphabetized names. Flipping page 1, page 2, page 3 at one name per second would take thirty-one years—yet if you crack the spine open dead in the middle and tear away whichever half cannot hold Rivera, you find the exact line in thirty checks flat!',
    contextWhyItMatters:
      'Every database index, git bisect, dictionary lookup, and autocomplete bar relies on sorted structure to turn impossible needle-in-a-haystack scans into instant answers.',
    basicsPlainLanguage:
      'Brute-force scanning checks one item and crosses off one item. Binary search exploits a single promise—the list is SORTED—so peeking at the middle element tells you immediately whether your target must live to the left or to the right. Crossing off half of all remaining suspects on every single peek shrinks 1,000,000,000 down to 1 in log₂(n) ≈ 30 steps.',
    foundationalPrinciples: [
      {
        title: 'Sorted Order Turns One Peek Into Global Knowledge',
        explanation:
          'When items stand in strict order, seeing 60 at the midpoint guarantees every item left of it is ≤ 60 without inspecting them.',
      },
      {
        title: 'Halving Shrinks Billions in ~30 Steps',
        explanation:
          'Because 2¹⁰ ≈ 1,000 and 2³⁰ ≈ 1,073,741,824, doubling the entire dataset costs only ONE extra comparison.',
      },
      {
        title: 'Unsorted Data Breaks the Halving Guarantee',
        explanation:
          'Throw away sorted order and discarding half can throw away the answer—proving structure enables speed.',
      },
    ],
    storyResolution:
      'Thirty clean halvings beat a billion sequential checks—showing how organizing data thoughtfully is often worth more than buying a million faster processors.',
  },
  'exp-cs-caesar-cipher': {
    storyTitle: 'Julius Caesar’s Secret Battlefield Dispatches',
    storyHook:
      'Two thousand years ago, Roman couriers galloped through enemy territory carrying wax tablets that looked like pure gibberish—“KHOOR”—until Caesar’s generals slid every letter three steps backward in the alphabet to read “HELLO.” For centuries it fooled casual spies, until ninth-century scholar al-Kindi noticed a glaring flaw.',
    contextWhyItMatters:
      'Simple shift ciphers introduce modular wrap-around arithmetic, encryption keys, and why modern cryptography must hide statistical letter patterns.',
    basicsPlainLanguage:
      'Think of the 26 letters A–Z arranged around a circular decoder wheel numbered 0 to 25. Encrypting with key +k rotates every letter k clicks clockwise (wrapping Z smoothly back around to A); decrypting rotates k clicks counterclockwise. Because only 25 nonzero shifts exist—and English uses E, T, and A constantly—counting which scrambled letter appears most often cracks the wheel wide open!',
    foundationalPrinciples: [
      {
        title: 'Encryption Pairings Require Reversible Keys',
        explanation:
          'Shifting forward by +k and backward by −k act as exact inverses so intended readers recover every character intact.',
      },
      {
        title: 'Modular Wrap-Around Keeps the Alphabet Closed',
        explanation:
          'Taking (position + k) mod 26 loops past Z back to A cleanly, just like a 12-hour clock wrapping past 12 to 1.',
      },
      {
        title: 'Fixed Substitutions Leak Language Fingerprints',
        explanation:
          'Because every E becomes the exact same cipher letter, natural letter frequencies shine right through a fixed shift.',
      },
    ],
    storyResolution:
      'Al-Kindi’s frequency insight ended the era of single-shift secrets and launched the centuries-long duel between code-makers and code-breakers that secures the internet today.',
  },
  'cs-c-1-1': {
    storyTitle: 'The Peanut-Butter Robot Disaster in the Kitchen',
    storyHook:
      'Tell a human friend “Put peanut butter on the bread” and you get a lunch. Tell a literal-minded kitchen robot those exact words and it sets the unopened glass jar squarely on top of the plastic bread bag! Humans quietly fill in dozens of unspoken assumptions; computers have zero common sense.',
    contextWhyItMatters:
      'Algorithmic thinking starts by trading vague human hints for crisp, unambiguous actions whose inputs, steps, and stopping rules leave nothing to guesswork.',
    basicsPlainLanguage:
      'An algorithm is a step-by-step recipe so specific that two independent machines following it on the same input must do the exact same thing and stop with the exact same result. Words like “season to taste” or “sort of near the edge” fail in code because they lack a measurable rule—every step must name a concrete operation on known state and guarantee termination.',
    foundationalPrinciples: [
      {
        title: 'Every Step Must Leave Zero Room for Guesswork',
        explanation:
          'Replace subjective words like “big” or “nearby” with testable thresholds like “temperature > 30” or “1 step forward.”',
      },
      {
        title: 'Computers Do What You Wrote, Never What You Meant',
        explanation:
          'A bug is rarely the hardware misbehaving—it is almost always a literal execution of an underspecified instruction.',
      },
      {
        title: 'Finite Stopping Rules Separate Recipes From Loops',
        explanation:
          'Saying “lather, rinse, repeat” without saying how many times or until what condition runs forever.',
      },
    ],
    storyResolution:
      'Spelling out “twist lid counterclockwise, scoop 15 grams, spread across face-up slice” turns wishful thinking into a real algorithm any machine can execute.',
  },
  'cs-c-1-2': {
    storyTitle: 'Swapping Two Full Mugs Without a Third Cup',
    storyHook:
      'Hold hot coffee in your left mug and orange juice in your right mug. Try pouring coffee straight into the right mug to “swap” them and you ruin both drinks! Beginner programmers make that exact mistake writing `a = b; b = a`, accidentally overwriting `a` before saving it in a third temporary cup.',
    contextWhyItMatters:
      'Hand-tracing how variables change line by line over time is the #1 skill separating programmers who understand code from those who guess and hope.',
    basicsPlainLanguage:
      'Programs run sequentially from top to bottom unless told otherwise, updating a snapshot of memory called STATE at each step. Writing `x = x + 1` is NOT an algebra puzzle claiming 0 = 1—it means “read the current value in box x, add 1, and store that new result back into box x.” Drawing a tiny trace table of variable values after each line makes invisible state visible.',
    foundationalPrinciples: [
      {
        title: 'Order of Lines Reshapes the Final Outcome',
        explanation:
          'Doubling a score and then adding 5 produces a completely different result from adding 5 and then doubling.',
      },
      {
        title: 'Overwrite Wipes Previous Memory Permanently',
        explanation:
          'Storing a new value into a variable erases whatever lived there a microsecond earlier unless copied into `temp` first.',
      },
      {
        title: 'Paper Trace Tables Beat Mental Juggling',
        explanation:
          'Writing one row per executed step catches state-overwrite bugs in seconds before touching a keyboard.',
      },
    ],
    storyResolution:
      'Grabbing an empty `temp` mug (`temp = a; a = b; b = temp`) saves the coffee cleanly—and tracing each step proves both drinks land swapped without a drop spilled.',
  },
  'cs-c-1-3': {
    storyTitle: 'One Black Swan Sinks Ten Thousand White Ones',
    storyHook:
      'For centuries, Europeans used “all swans are white” as a proverb for absolute certainty—until explorers sailed up Australia’s Swan River in 1697 and spotted flocks of jet-black swans! Ten thousand matching examples cannot prove a rule always works, yet a single counterexample disproves it instantly.',
    contextWhyItMatters:
      'Great software engineers think like friendly adversaries toward their own rules—actively hunting for the one weird input where a shortcut quietly breaks.',
    basicsPlainLanguage:
      'Suppose someone proposes the rule: “To find the biggest number in a list, start `best = 0` and update whenever you see a bigger number.” Test `[3, 9, 4]` and it outputs `9`—looks great! Now feed it `[-8, -2, -5]`: it outputs `0`, a number not even in the list! That single all-negative input is a COUNTEREXAMPLE proving the rule’s assumption was flawed (`best` should start at `items[0]`).',
    foundationalPrinciples: [
      {
        title: 'Examples Suggest, Counterexamples Settle',
        explanation:
          'Passing three sunny-day examples only shows a rule can work; one valid input where it fails proves the rule is broken.',
      },
      {
        title: 'Probe Hidden Assumptions Like Positive-Only',
        explanation:
          'Ties, negatives, zeros, and unsorted inputs are prime hunting grounds where naive rules crack.',
      },
      {
        title: 'Repair the Logic Rather Than Patching One Number',
        explanation:
          'Fixing `best = items[0]` cures every negative list at once instead of adding brittle `if items == [-8,-2,-5]` hacks.',
      },
    ],
    storyResolution:
      'Finding that one all-negative counterexample on paper saves hours of mysterious production bugs—turning skepticism into cleaner, stronger algorithms.',
  },
  'cs-c-1-4': {
    storyTitle: 'Translating “When Was the Lake Warmest?” Into Data',
    storyHook:
      'A biologist walks up to your desk and asks, “Was July unusually warm at the mountain lake?” A computer cannot understand “unusually warm” until you sit down together and translate that human question into exact inputs (a list of daily °C readings and historical baseline) and an exact output!',
    contextWhyItMatters:
      'Every real software project starts before code—by framing messy human goals as a crisp contract between well-defined inputs and verifiable outputs.',
    basicsPlainLanguage:
      'Think of a program as a black box with a labeled mail slot on the left (INPUTS: what types, units, and constraints arrive?) and a delivery tray on the right (OUTPUT: a number? a boolean True/False? a tie-breaking timestamp?). Defining that input-output contract first—including what should happen if two days tie at 24.5°C—prevents building the right code for the wrong problem.',
    foundationalPrinciples: [
      {
        title: 'Specify Input Types, Units, and Preconditions',
        explanation:
          'Knowing whether temperatures arrive in Celsius floats or text strings shapes every line of code inside.',
      },
      {
        title: 'Settle Tie-Breakers Before Writing Loops',
        explanation:
          'Deciding upfront whether “warmest day” returns the first tied date, the last, or all tied dates avoids silent surprises.',
      },
      {
        title: 'Separate Problem Contract From Internal Method',
        explanation:
          'What a function promises to compute (its specification) stays clean even when you later upgrade how fast it computes it.',
      },
    ],
    storyResolution:
      'Turning a fuzzy hallway question into a clear input-output contract gives both human teammates and automated tests one unmistakable target.',
  },
  'cs-c-1-5': {
    storyTitle: 'Dividing the Restaurant Bill Among Zero Diners',
    storyHook:
      'An app calculates `share = total_bill / num_guests` and passes every test with 2, 4, and 8 friends at dinner. Launch day arrives, a user opens an empty table before inviting friends (`num_guests = 0`), and the entire app crashes with `ZeroDivisionError`!',
    contextWhyItMatters:
      'Most real-world crashes and security bugs hide not in ordinary 10-item lists, but right at the edges: empty lists `[]`, single items `[x]`, duplicates, and exact boundaries.',
    basicsPlainLanguage:
      'Think of inputs like a bridge: engineers don’t just drive one sedan across the middle—they test an empty bridge, a single heavy axle, and the exact weight limit! In code, always check four classic edge zones from day one: EMPTY (`[]` or `""`), SINGLETON (`[42]`), ALL-IDENTICAL (`[5, 5, 5]`), and BOUNDARY (`x == 0`, first index `0`, last index `n - 1`).',
    foundationalPrinciples: [
      {
        title: 'Empty Inputs Need Explicit Guard Clauses',
        explanation:
          'Checking `if len(items) == 0:` at the top of a function handles empty data gracefully before indexing `items[0]` or dividing.',
      },
      {
        title: 'Single-Element Inputs Expose Loop-Skip Assumptions',
        explanation:
          'Algorithms that compare adjacent pairs `i` and `i + 1` must still behave sensibly when only 1 item is present.',
      },
      {
        title: 'Fencepost Boundaries Separate `<` From `<=`',
        explanation:
          'Testing exact cutoff values (like `score == 90`) catches off-by-one boundary slips that `score == 95` never sees.',
      },
    ],
    storyResolution:
      'Asking “What if the list is empty or length one?” before hitting Run turns fragile student scripts into resilient, production-grade software.',
  },
  'cs-c-1-6': {
    storyTitle: 'Copy-Pasting Five Hundred Lines vs Writing Three',
    storyHook:
      'Suppose a weather station logs one reading every minute and you copy-paste `total = total + r1`, `total = total + r2`… twenty-four times—only to hear the scientist say, “Great, now run it on all 525,600 minutes of the year!” Copy-paste hits a brick wall; loops scale effortlessly.',
    contextWhyItMatters:
      'Spotting repeated structure and folding it into a loop lets three clean lines of code handle ten items or ten million items with zero extra typing.',
    basicsPlainLanguage:
      'Whenever you catch yourself repeating almost identical steps, separate what STAYS THE SAME (the loop body action) from what CHANGES slightly each turn (the loop variable or index). Even better, maintain a clear LOOP INVARIANT—a simple truth that holds before and after every single step, like “`running_sum` equals the sum of all items processed so far.”',
    foundationalPrinciples: [
      {
        title: 'Factor Repeated Actions Into One Parameterized Step',
        explanation:
          'One well-written loop body means fixing a bug or changing a unit conversion happens in ONE place, not fifty.',
      },
      {
        title: 'Initialize State Cleanly Before Iteration Starts',
        explanation:
          'Setting `count = 0` before the loop—never resetting it accidentally inside the loop!—lets progress accumulate across turns.',
      },
      {
        title: 'Loop Invariants Keep Every Step Honest',
        explanation:
          'If a statement starts true before step 1 and stays true across every step, it is guaranteed true when the loop finishes.',
      },
    ],
    storyResolution:
      'Three lines of loop logic process half a million minutes in milliseconds—unlocking the real reason computers exist.',
  },
  'cs-c-1-7': {
    storyTitle: 'Look Before You Step Off the Curb',
    storyHook:
      'Program a Mars rover to “drive forward 1 meter, then check the cliff sensor” and on step five your rover checks the cliff sensor from the bottom of a canyon! Putting the sensor check BEFORE the wheel command (`while not at_cliff: move()`) saves the mission.',
    contextWhyItMatters:
      'Autonomous rovers, thermostats, pacemakers, and games cannot rely on blind pre-counted steps when the outside world changes unpredictably.',
    basicsPlainLanguage:
      'Blind counted loops work only when the room map never changes. In dynamic environments, software uses a sense-decide-act cycle: inspect current sensor state first (`if path_ahead_clear:`), choose the safe branch (`step_forward()` else `turn_left()`), and re-check on every single tick so walls at step 0 or step 100 are handled identically.',
    foundationalPrinciples: [
      {
        title: 'Sense Before Acting on Uncertain Ground',
        explanation:
          'Checking a precondition before mutating state or moving prevents crashes even when you start nose-to-nose with an obstacle.',
      },
      {
        title: 'Mutually Exclusive Branches Avoid Double Moves',
        explanation:
          'Using `if ... else` guarantees the rover either advances OR turns on one tick, never doing both unexpectedly.',
      },
      {
        title: 'Reactive Rules Generalize Across Any Map Size',
        explanation:
          'A sensor-driven rule navigates a 3-tile corridor and a 90-tile hallway without changing a single number in the code.',
      },
    ],
    storyResolution:
      'Teaching the rover to sense before every wheel turn lets one tiny script navigate unknown Martian terrain safely.',
  },
  'cs-c-1-8': {
    storyTitle: 'Finding Which Domino Tipped the Wrong Way',
    storyHook:
      'A 15-step data script outputs `-40` instead of `+60`. Staring at all 15 lines at once or randomly changing `+` to `-` until a test turns green is exhausting—whereas checking where your expected hand-trace FIRST disagrees with the computer’s actual state catches the culprit immediately!',
    contextWhyItMatters:
      'Every bug has a single birth moment—the “first divergence” where actual program state departs from intended state—and finding that line turns debugging into calm detective work.',
    basicsPlainLanguage:
      'Even if line 15 prints the wrong answer, lines 10 through 15 might be working fine on corrupted data handed to them earlier! Walk through small concrete data and compare EXPECTED state against ACTUAL state step by step. The very first line where expected and actual diverge is the root-cause bug—everything downstream is just dominoes falling.',
    foundationalPrinciples: [
      {
        title: 'Final Wrong Output Rarely Lives on the Last Line',
        explanation:
          'Downstream code faithfully propagates an earlier sign slip or off-by-one index; hunt upstream for the first mismatch.',
      },
      {
        title: 'Shrink the Failing Input to the Smallest Case',
        explanation:
          'If a 1,000-row file fails, trim it to a 3-row example that still fails so you can inspect every variable clearly.',
      },
      {
        title: 'Change One Hypothesis at a Time',
        explanation:
          'Editing three lines simultaneously hides which change helped and often plants a fresh bug beside the old one.',
      },
    ],
    storyResolution:
      'Pinpointing the exact first divergent line transforms debugging from frustrating guesswork into a repeatable, satisfying superpower.',
  },
  'cs-c-2-1': {
    storyTitle: 'Counting to Thirty-One on One Hand',
    storyHook:
      'Most people can only count up to 5 on the fingers of one hand. Assign binary place values to your five fingers—1, 2, 4, 8, 16 from thumb to pinky—with “finger down = 0” and “finger up = 1,” and suddenly one hand counts every whole number from 0 all the way to 31!',
    contextWhyItMatters:
      'Inside silicon chips, tiny switches are far more reliable when they only distinguish OFF (0) from ON (1)—so all modern computing speaks binary.',
    basicsPlainLanguage:
      'Base-10 columns multiply by 10 leftward (1, 10, 100); base-2 (binary) columns simply double leftward (1, 2, 4, 8, 16, 32…). To read `1101₂`, just add the column weights where a `1` appears: `8 + 4 + 0 + 1 = 13`. And every time you add one more bit wire to a register, you DOUBLE how many distinct patterns you can represent (`2ⁿ` patterns for `n` bits)!',
    foundationalPrinciples: [
      {
        title: 'Binary Uses Powers-of-Two Place Columns',
        explanation:
          'Each bit position k from the right carries weight 2ᵏ (1, 2, 4, 8…), obeying the exact same positional logic as decimal.',
      },
      {
        title: 'Adding One Bit Doubles Capacity',
        explanation:
          '8 bits (1 byte) represent 2⁸ = 256 distinct patterns (0 through 255); 9 bits jump immediately to 512.',
      },
      {
        title: 'Left Shifts Multiply by Two in Hardware',
        explanation:
          'Appending a zero to `101₂` (5) produces `1010₂` (10), mirroring how appending zero in decimal multiplies by ten.',
      },
    ],
    storyResolution:
      'With just OFF and ON switches arranged in doubling columns, simple voltage wires can represent any number we ever need.',
  },
  'cs-c-2-2': {
    storyTitle: 'Is `01000001` the Number 65, the Letter A, or Dark Red?',
    storyHook:
      'Peek inside your computer’s memory and spot the 8-bit pattern `01000001`. Open it in a calculator and it means `65`; open it in a text editor and the capital letter `A` appears; feed it into the red channel of a pixel and a dim crimson glow lights up! The bits didn’t change—the agreed rulebook did.',
    contextWhyItMatters:
      'Understanding how agreed encodings turn raw numbers into text (Unicode), colors (RGB), sound, and structured records demystifies every file format on Earth.',
    basicsPlainLanguage:
      'Memory stores only bits. To store text, humanity agreed on lookup tables—ASCII and Unicode (UTF-8)—mapping `65 → \'A\'`, `97 → \'a\'`, and code points to every script and emoji worldwide. To store screen colors, RGB packs three bytes `(Red, Green, Blue)` from 0–255 per tiny pixel. Same bits underneath; DATA TYPE tells Python which lens to wear when interpreting them!',
    foundationalPrinciples: [
      {
        title: 'Bits Gain Meaning Only Through Context and Type',
        explanation:
          '`"65"` (two text characters) and `65` (one integer) have completely different bit patterns and behaviors in Python.',
      },
      {
        title: 'Standard Encodings Let Different Machines Agree',
        explanation:
          'UTF-8 ensures a message typed in Tokyo decodes to the exact same characters in London without garbled text.',
      },
      {
        title: 'Compound Media Combines Numbers on a Grid',
        explanation:
          'Images are 2D grids of `(R, G, B)` triples and audio is a 1D stream of air-pressure samples thousands of times per second.',
      },
    ],
    storyResolution:
      'Once everything—poems, photos, songs, sensor logs—maps cleanly onto numbers, one universal digital machine can process them all.',
  },
  'cs-c-2-3': {
    storyTitle: 'Sticky Notes With Strings, Not Sealed Cardboard Boxes',
    storyHook:
      'Write `a = 10`, then `b = a`, and then `a = 99`. Ask a beginner what `b` equals now: many guess `99`, imagining `b = a` glued the two names together forever like a spreadsheet formula! In Python, `b` stays calmly at `10`—because assignment ties `b` to the current value at that moment.',
    contextWhyItMatters:
      'Picturing Python variables as sticky name-tags pointing to values prevents aliasing confusion and makes reading code effortless.',
    basicsPlainLanguage:
      'Every `=` assignment statement always works in two strict beats: FIRST, fully evaluate the expression on the right-hand side to get a value object; SECOND, point the variable name on the left-hand side to that value! Rebinding `a = 99` moves `a`’s sticky tag over to `99` while leaving `b`’s sticky tag pointing peacefully at `10`.',
    foundationalPrinciples: [
      {
        title: 'Right Side Evaluates Completely Before Left Binds',
        explanation:
          'In `score = score + 5`, Python reads the old `score`, computes the sum, and only then re-attaches the name `score`.',
      },
      {
        title: 'Assignment Copies References, Not Future Formulas',
        explanation:
          'Writing `b = a` does NOT mean “update `b` whenever `a` changes later”; rebinding `a` leaves `b` untouched.',
      },
      {
        title: 'Descriptive Variable Names Document Intent',
        explanation:
          'Naming a value `celsius_temp` instead of `x` lets readers verify units and meaning without comments.',
      },
    ],
    storyResolution:
      'Evaluating right-then-left with sticky name tags turns every assignment sequence into a crystal-clear, predictable trace.',
  },
  'cs-c-2-4': {
    storyTitle: 'Why `0.1 + 0.2 == 0.3` Shocked the Accounting Intern',
    storyHook:
      'Type `0.1 + 0.2 == 0.3` into Python and watch it return `False` (`0.30000000000000004`)! Nothing is broken in your laptop—just as `1/3` repeats forever in base-10 (`0.333…`), the innocent fraction `1/10` repeats forever in base-2 (`0.000110011…₂`) and must be rounded at 53 bits.',
    contextWhyItMatters:
      'Knowing when to use exact integers (`//` and `%` or integer cents) versus floating-point tolerances (`abs(a - b) <= 1e-9`) prevents silent bugs in money, clocks, and science.',
    basicsPlainLanguage:
      'Python gives you distinct numeric tools for distinct jobs: true division `/` always yields a float (`7 / 2 → 3.5`), floor division `//` gives the whole-number quotient (`7 // 2 → 3`), and modulo `%` gives the leftover remainder (`7 % 2 → 1`). Use `//` and `%` for exact grid indices, even/odd checks, and wrapping minutes into hours—and compare floats using a tiny tolerance window instead of raw `==`!',
    foundationalPrinciples: [
      {
        title: 'Quotient and Remainder Reconstruct Every Integer',
        explanation:
          'Python guarantees `(a // b) * b + (a % b) == a`, making `//` and `%` exact partners for packing and clock wrap-around.',
      },
      {
        title: 'Binary Floats Approximate Most Base-Ten Decimals',
        explanation:
          'Only fractions whose denominators are powers of 2 store with zero rounding error in IEEE-754 floating point.',
      },
      {
        title: 'Compare Floats Within Epsilon, Store Money in Cents',
        explanation:
          'Check `abs(x - y) < 1e-9` for scientific floats, and count integer cents (`1999` instead of `19.99`) for exact currency.',
      },
    ],
    storyResolution:
      'Understanding exact `int` math alongside finite-bit `float` approximation keeps your clocks, indices, and financial totals rock-solid.',
  },
  'cs-c-2-5': {
    storyTitle: 'The English Trap Inside “If x Equals 5 or 6”',
    storyHook:
      'In everyday conversation, saying “Bring an umbrella if the forecast says rain or snow” makes total sense. Translate that habit literally into Python as `if x == 5 or 6:` and the condition ALWAYS evaluates to True—even when `x` is `999`! Why? Because Python reads `6` on its own as a nonzero “truthy” value.',
    contextWhyItMatters:
      'Boolean logic (`and`, `or`, `not`) and De Morgan’s laws are the decision gates controlling security permissions, database filters, and safety interlocks.',
    basicsPlainLanguage:
      '`and` requires BOTH complete comparisons to be True (`x == 5 and y == 6`); `or` requires AT LEAST ONE to be True (`x == 5 or x == 6`); and `not` flips True ↔ False. Better yet, Python evaluates left-to-right with SHORT-CIRCUITING: in `len(items) > 0 and items[0] > 10`, if the list is empty the left side is False, so Python stops early without crashing on `items[0]`!',
    foundationalPrinciples: [
      {
        title: 'Spell Out Complete Comparisons on Both Sides',
        explanation:
          'Always write `x == 5 or x == 6` (or `x in (5, 6)`) so both halves evaluate to genuine booleans.',
      },
      {
        title: 'Short-Circuiting Guards Risky Right-Hand Checks',
        explanation:
          'Placing `denom != 0` before `and (num / denom > 2)` prevents division by zero automatically.',
      },
      {
        title: 'De Morgan’s Laws Flip Negated Compound Rules Cleanly',
        explanation:
          '“Not (warm AND sunny)” means “NOT warm OR NOT sunny”—distribute `not` and swap `and` ↔ `or`.',
      },
    ],
    storyResolution:
      'Checking truth tables and De Morgan’s laws turns tangled nested conditions into crisp, bug-free one-liners.',
  },
  'cs-c-2-6': {
    storyTitle: 'Why Every 98% Student Accidentally Got a D',
    storyHook:
      'A teacher writes a grading script from lowest cutoff upward: `if score >= 60: return "D"` followed by `elif score >= 90: return "A"`. Feed in a 98% exam and the script proudly hands back `"D"`! Because 98 is indeed ≥ 60, the first branch fired and skipped every `elif` below it.',
    contextWhyItMatters:
      'Understanding top-down branch ordering and `if/elif/else` vs stacked `if` blocks eliminates unreachable dead code and double-execution bugs.',
    basicsPlainLanguage:
      'An `if / elif / else` ladder is a single-exit waterfall: Python tests conditions strictly from top to bottom, runs the body of the FIRST True condition it hits, and jumps past the entire rest of the ladder! Therefore, always put your MORE SPECIFIC or stricter cases (`score >= 90`) ABOVE broader catch-all thresholds (`score >= 60`), and use separate `if` statements only when multiple checks SHOULD trigger independently.',
    foundationalPrinciples: [
      {
        title: 'First Matching Branch Wins the Ladder',
        explanation:
          'At most one block in an `if / elif / else` chain can run; adding a final `else` guarantees exactly one runs.',
      },
      {
        title: 'Order Narrow Conditions Above Broad Ones',
        explanation:
          'In FizzBuzz, test `n % 15 == 0` BEFORE `n % 3 == 0` so multiples of both 3 and 5 aren’t swallowed early.',
      },
      {
        title: 'Stacked `if`s vs `elif`s Serve Different Goals',
        explanation:
          'Use separate `if`s to stack multiple independent badges, and `elif` to assign one mutually exclusive category.',
      },
    ],
    storyResolution:
      'Reordering thresholds from `>= 90` down to `>= 60` gives that 98% exam its rightful `"A"`—making branch waterfalls completely predictable.',
  },
  'cs-c-2-7': {
    storyTitle: 'One Tiny Rolling Snowball That Summarizes a Million Numbers',
    storyHook:
      'How can your fitness watch compute total steps, peak heart rate, active minutes, and average pace across 86,400 seconds without keepinggiant scratchpads? It uses one universal four-line pattern—the accumulator loop—updating a rolling summary as each reading streams by.',
    contextWhyItMatters:
      'Summing, counting, finding min/max, and filtering all share the exact same accumulator skeleton—mastering one pattern unlocks dozens of everyday data tasks.',
    basicsPlainLanguage:
      'Start an accumulator variable at its neutral starting value BEFORE the loop (`total = 0` for sums, `product = 1` for products, `best = items[0]` for max, `matches = []` for filtering). Then `for x in items:` fold one item `x` into your accumulator on each pass. When the loop finishes, your accumulator holds the answer for the entire collection!',
    foundationalPrinciples: [
      {
        title: 'Match Initializer to the Combining Operation',
        explanation:
          'Sums start at additive identity `0`, products start at multiplicative identity `1`, and min/max start from `items[0]`.',
      },
      {
        title: 'Conditional Guards Inside Loops Count or Filter',
        explanation:
          'Wrapping `count += 1` inside `if temp > 30:` turns a universal scan into a targeted conditional counter.',
      },
      {
        title: 'Streaming Accumulators Need Minimal Memory',
        explanation:
          'Computing a sum or maximum uses O(1) memory whether the stream holds ten readings or ten billion.',
      },
    ],
    storyResolution:
      'Once you see sums, counts, maximums, and filters as variations of one rolling accumulator, writing data loops becomes second nature.',
  },
  'cs-c-2-8': {
    storyTitle: 'The Thermostat Loop That Forgot to Update the Sensor',
    storyHook:
      'A student writes `temp = read_sensor()` outside a loop, followed by `while temp < 20: run_heater()`—and forgets to call `temp = read_sensor()` INSIDE the loop! Even as the room roasts at 35°C, the variable `temp` stays frozen at `16`, trapping the program in an infinite loop.',
    contextWhyItMatters:
      '`while` loops handle problems where you don’t know in advance how many steps you’ll need—like bisecting an interval, reading until EOF, or waiting for convergence—provided you guarantee termination.',
    basicsPlainLanguage:
      'Use `for` when iterating over a known collection; reach for `while condition:` when repeating UNTIL a state threshold is crossed. To prove a `while` loop will never hang forever, check two things: (1) if the condition starts False, the body safely runs 0 times; and (2) every pass through the body strictly shrinks a non-negative “distance to the exit” (a loop variant) so stopping is mathematically inescapable!',
    foundationalPrinciples: [
      {
        title: 'Body Must Mutate a Variable Checked in the Header',
        explanation:
          'If nothing inside `while cond:` changes the ingredients of `cond`, a True condition stays True forever.',
      },
      {
        title: 'Strictly Decreasing Variants Prove Termination',
        explanation:
          'Shrinking `hi - lo` by at least 1 each pass on integers guarantees hitting `hi < lo` in finitely many steps.',
      },
      {
        title: 'Zero-Iteration Safety Handles Already-Done Inputs',
        explanation:
          'Testing `cond` at the top before step 1 ensures that if the room is already 22°C, the heater runs zero times.',
      },
    ],
    storyResolution:
      'Refreshing state inside the loop and watching the gap toward the exit shrink every turn banishes infinite freezes for good.',
  },
  'cs-c-2-9': {
    storyTitle: 'Why `print(7)` Broke the Next Calculation With `None`',
    storyHook:
      'A coder writes `def to_celsius(f): print((f - 32) * 5 / 9)` and sees `20.0` appear nicely on the console! Next line, she writes `diff = to_celsius(68) - 15`—and Python crashes: `TypeError: unsupported operand type(s) for -: NoneType and int`. Displaying pixels on a screen is NOT handing a value back to the caller!',
    contextWhyItMatters:
      'Clean functions that accept parameters and `return` values—without tangled `print` or global side effects—are the LEGO bricks of composable, testable software.',
    basicsPlainLanguage:
      '`print(...)` paints ink on a terminal window for human eyes and hands nothing back to the code (so Python implicitly returns `None`). `return value` hands an actual number, string, or list back to whoever called the function—and immediately exits the function! Keep calculation functions pure (`return` answers), and let outer UI code decide when or how to `print`.',
    foundationalPrinciples: [
      {
        title: 'Return Hands Data to Code, Print Talks to Screens',
        explanation:
          'Only a `return`ed value can be stored in a variable, plugged into `2 * f(x)`, or checked in `assert f(68) == 20.0`.',
      },
      {
        title: 'Return Exits the Function Immediately',
        explanation:
          'Any lines written directly beneath an unconditional `return` in the same block are unreachable dead code.',
      },
      {
        title: 'Parameters Generalize Hardcoded Constants',
        explanation:
          'Passing `(amount, tax_rate)` as parameters lets one 2-line function serve every state and country cleanly.',
      },
    ],
    storyResolution:
      'Swapping `print(...)` for `return (f - 32) * 5 / 9` lets `to_celsius` snap cleanly into formulas, pipelines, and automated unit tests.',
  },
  'cs-c-2-10': {
    storyTitle: 'Why Two Rooms Can Both Have a Lamp Named `x`',
    storyHook:
      'In a 5,000-line codebase written by ten teammates, five different functions all name a loop counter `i` or a temporary variable `result`. Imagine the chaos if calling a helper function secretly scrambled the `result` variable in the function that called it! Local scope builds soundproof walls around each call.',
    contextWhyItMatters:
      'Understanding local call frames, variable shadowing, and systematic unit testing lets large teams collaborate without stepping on each other’s variables.',
    basicsPlainLanguage:
      'Every time a function is called, Python creates a fresh private scratchpad—a CALL FRAME—holding its parameters and local variables. Assigning `x = 10` inside `helper()` creates or updates a local `x` on `helper`’s scratchpad, leaving any outer `x = 99` completely untouched! When `helper()` returns, its private scratchpad vanishes cleanly—making each function safe to test in isolation.',
    foundationalPrinciples: [
      {
        title: 'Each Function Call Gets Its Own Private Frame',
        explanation:
          'Local variables live only during that specific call and never collide with identically named locals elsewhere.',
      },
      {
        title: 'Pass Inputs In and Return Outputs Out Explicitly',
        explanation:
          'Avoiding hidden global state mutations makes a function’s behavior depend 100% on its visible arguments.',
      },
      {
        title: 'Small `assert` Suites Lock Behavior Against Regressions',
        explanation:
          'Testing normal inputs, zero, negatives, and empty cases on pure functions catches future edits that break contracts.',
      },
    ],
    storyResolution:
      'Isolated call frames plus three-line `assert` checks let you refactor inside any function with complete confidence.',
  },
  'cs-c-3-1': {
    storyTitle: 'Ground Floor Zero in European Elevators',
    storyHook:
      'Step into an elevator in Paris or London: the street-level entrance is button `0` (“zero offset above street”), one flight up is `1`, and the top of a 5-level building is button `4`, NOT `5`! Python lists count offsets from the front door the exact same way—which is why `items[5]` on a 5-item list triggers `IndexError`.',
    contextWhyItMatters:
      'Ordered lists are workhorses of data science and apps; understanding zero-based offsets and O(1) index jumps vs O(n) front shifts prevents off-by-one crashes and slow loops.',
    basicsPlainLanguage:
      'Index `i` measures “how many steps past the start” an element sits: the first item sits `0` steps from the front (`L[0]`), and the last item of a length-`n` list sits at `L[n - 1]` (also reachable via `L[-1]`). Jumping to `L[i]` or appending at the end `L.append(x)` is instant O(1), whereas inserting/popping at index `0` slides all `n` items over in O(n) time!',
    foundationalPrinciples: [
      {
        title: 'Indices Measure Offset From Start (`0` to `n - 1`)',
        explanation:
          'A list of length `n` has valid non-negative indices `0, 1, ..., n - 1`, matching `range(len(L))` seamlessly.',
      },
      {
        title: 'Half-Open Slices `L[a:b]` Have Length `b - a`',
        explanation:
          'Including `a` and stopping right before `b` means `L[0:3]` + `L[3:7]` join cleanly at `3` with zero overlap or gap.',
      },
      {
        title: 'Random Access and End-Append Beat Front-Shifts',
        explanation:
          'Contiguous array slots compute memory addresses in one step (`O(1)`), but `pop(0)` forces every remaining item to shift left.',
      },
    ],
    storyResolution:
      'Thinking “offset from the front” makes `L[0]`, `L[len(L) - 1]`, and `L[a:b]` click into one unified, error-free mental model.',
  },
  'cs-c-3-2': {
    storyTitle: 'Pulling Bricks Out of the Staircase While You Walk Down It',
    storyHook:
      'Try removing negative numbers from `nums = [-2, -5, 4]` by writing `for x in nums: if x < 0: nums.remove(x)`—and watch `-5` sneak through untouched! Deleting `-2` at index 0 slid `-5` backward into index 0 right as the loop pointer stepped ahead to index 1, hopping right over `-5`!',
    contextWhyItMatters:
      'Mutating a list while iterating over it causes subtle, maddening skip bugs and hidden shared-reference side effects across real codebases.',
    basicsPlainLanguage:
      'Instead of yanking items out from under a moving loop cursor, build and return a FRESH output list! Loop cleanly over the untouched input—or write a crisp list comprehension `[f(x) for x in nums if x >= 0]`—so every single element gets inspected in order AND callers holding another reference to the original list never get their data mutated behind their backs.',
    foundationalPrinciples: [
      {
        title: 'Never Mutate a List While Iterating Forward Over It',
        explanation:
          'Deleting in-place shifts indices beneath the iterator, silently skipping adjacent matching elements.',
      },
      {
        title: 'Fresh Output Lists Protect Shared References',
        explanation:
          'When `backup = readings`, mutating `readings` in place also alters `backup`; returning a new list keeps `backup` safe.',
      },
      {
        title: 'Map Transforms Values, Filter Selects Survivors',
        explanation:
          'Comprehensions `[transform(x) for x in xs if keep(x)]` express both operations clearly in a single O(n) pass.',
      },
    ],
    storyResolution:
      'Building a fresh result list keeps `-5` from ever slipping through the cracks and leaves original datasets clean and reproducible.',
  },
  'cs-c-3-3': {
    storyTitle: 'Checking VIP Wristbands at a Concert Gate',
    storyHook:
      'Ten thousand fans walk up to a stadium gate and you need to block duplicate ticket scans. Keep scanned IDs in a `list` and every new fan forces Python to scan up to 10,000 prior IDs (~50 million checks total!). Store them in a `set`, and every single `ticket in seen` check finishes in ONE step!',
    contextWhyItMatters:
      'Replacing `x in my_list` inside a loop with `x in my_set` routinely speeds real-world Python scripts from ten minutes down to fifty milliseconds.',
    basicsPlainLanguage:
      'A `set` is like a wall of numbered cubbyholes powered by a HASH FUNCTION: feed in `"TICKET-842"` and arithmetic computes its exact cubbyhole address immediately (`O(1)` average lookup!), ignoring duplicates automatically. Sets trade away element order and duplicate counts in exchange for lightning-fast membership checks plus instant set math: intersection `&`, union `|`, and difference `-`.',
    foundationalPrinciples: [
      {
        title: 'Hash Cubbyholes Give Constant-Time Membership',
        explanation:
          'Checking `x in seen_set` jumps straight to `x`’s hash bucket in O(1) expected time instead of walking an O(n) list.',
      },
      {
        title: 'Sets Automatically Enforce Uniqueness',
        explanation:
          'Adding `"A"` five times to a set keeps a single `"A"`, making deduplication effortless.',
      },
      {
        title: 'Set Algebra Solves Overlap Questions Cleanly',
        explanation:
          '`station_a & station_b` finds shared timestamps and `expected - observed` pinpoints missing readings in one line.',
      },
    ],
    storyResolution:
      'Switching one container from `[]` to `set()` turns a sluggish quadratic bottleneck into a snappy O(n) concert gate.',
  },
  'cs-c-3-4': {
    storyTitle: 'Looking Up Locker Combinations by Name Instead of Slot #417',
    storyHook:
      'Imagine storing lake station temperatures in two parallel lists (`names` and `temps`) and scanning `names` every time someone asks for `"Tahoe"`. One misaligned insert ruins every station after it! A Python `dict` pairs `"Tahoe": 14.2` directly so meaningful keys jump straight to their values.',
    contextWhyItMatters:
      'Dictionaries (hash maps) are the single most versatile data structure in practical programming—powering JSON APIs, frequency counters, caches, and symbol tables.',
    basicsPlainLanguage:
      'Just like a `set` hashes keys into cubbyholes, a `dict` stores a `key → value` pair inside each cubbyhole—giving `O(1)` average lookup, insertion, and update by unique immutable key! Counting frequencies across a million words takes just three lines: `counts[w] = counts.get(w, 0) + 1`, safely returning default `0` the first time any new word appears.',
    foundationalPrinciples: [
      {
        title: 'Unique Immutable Keys Map to Arbitrary Values',
        explanation:
          'Strings, numbers, and tuples make valid keys; assigning a second value to an existing key updates it in place.',
      },
      {
        title: 'Safe `.get(key, default)` Prevents `KeyError` Crashes',
        explanation:
          'Using `d.get(k, 0)` gracefully supplies a fallback value whenever a key has not been recorded yet.',
      },
      {
        title: 'One Pass Builds O(1) Lookup Indexes and Histograms',
        explanation:
          'Indexing records by ID in one O(n) pass lets thousands of later queries answer instantly without rescanning.',
      },
    ],
    storyResolution:
      'Pairing `"Tahoe"` directly with `14.2` inside a dictionary keeps data self-labeled, synchronized, and instant to query.',
  },
  'cs-c-3-5': {
    storyTitle: 'Cafeteria Trays and Why Ctrl+Z Peels From the Top',
    storyHook:
      'Type `"Hello"`, bold it, and accidentally delete a paragraph—when you press `Ctrl+Z` (Undo), which action MUST undo first? Not `"Hello"` from ten minutes ago, but the deletion you did one second ago! Just like spring-loaded cafeteria trays, the LAST plate pushed down is the FIRST plate popped back up.',
    contextWhyItMatters:
      'Last-In, First-Out (LIFO) stacks power editor Undo/Redo, browser Back buttons, nested parenthesis checkers, and Python’s own function call stack.',
    basicsPlainLanguage:
      'A stack restricts all action to ONE end—the TOP: `stack.append(x)` pushes a new item onto the top in O(1) time, and `stack.pop()` removes and returns the most recent item in O(1) time. Try checking balanced brackets like `"{[()]}"`: push every opener onto a stack, and whenever a closer arrives, pop the top opener to verify they match!',
    foundationalPrinciples: [
      {
        title: 'Last-In First-Out Reverses Arrival Order',
        explanation:
          'Pushing A, then B, then C and popping three times yields C, B, A—naturally unwinding nested history backward.',
      },
      {
        title: 'End-of-List Operations Keep Push and Pop O(1)',
        explanation:
          'Using `append()` and `pop()` at the right end of a Python list avoids shifting any earlier elements.',
      },
      {
        title: 'Always Check Non-Empty Before Popping, Empty at Finish',
        explanation:
          'In bracket matching, seeing `")"` on an empty stack or finishing with leftover `"("` on the stack both catch errors cleanly.',
      },
    ],
    storyResolution:
      'Restricting access strictly to the top turns a humble list into the engine behind every Undo button and nested parser.',
  },
  'cs-c-3-6': {
    storyTitle: 'Why a Bakery Ticket Dispenser Beats a Pile on the Counter',
    storyHook:
      'Imagine a help desk that tosses incoming support tickets onto a STACK and always answers the newest ticket on top: during a busy afternoon, the poor customer who wrote in at 9:00 AM gets buried at the bottom forever! Fair service demands a QUEUE: First-In, First-Out.',
    contextWhyItMatters:
      'Queues schedule print jobs, web server requests, keyboard buffers, and shortest-hop Breadth-First Search without starving early arrivals.',
    basicsPlainLanguage:
      'A queue adds newcomers at the BACK (`enqueue`) and serves from the FRONT (`dequeue`), preserving exact arrival order (`FIFO`). One crucial Python detail: `list.pop(0)` shifts every remaining item left in `O(n)` time, slowing big queues to a crawl—whereas `collections.deque` (`append` right, `popleft` left) serves both ends in crisp `O(1)` constant time!',
    foundationalPrinciples: [
      {
        title: 'First-In First-Out Guarantees Fair Waiting Order',
        explanation:
          'Every item leaves in the exact sequence it arrived, preventing indefinite starvation under continuous traffic.',
      },
      {
        title: 'Use `deque.popleft()` Rather Than `list.pop(0)`',
        explanation:
          'A doubly-linked/block deque updates its front pointer in O(1) without sliding thousands of elements in memory.',
      },
      {
        title: 'Queues Explore Layer by Layer in Search',
        explanation:
          'Processing distance-1 neighbors before distance-2 neighbors is simply a queue doing its everyday FIFO job.',
      },
    ],
    storyResolution:
      'Pairing FIFO fairness with `deque` efficiency ensures the 9:00 AM customer gets helped first—even when a million requests stream through.',
  },
  'cs-c-3-7': {
    storyTitle: 'Why Laptop Folders Never Loop Back Inside Themselves',
    storyHook:
      'Open `Documents → School → Lab1`: every folder has one parent folder above it and zero or more items inside it, tracing one unique path back up to the root drive `/`. That branching, loop-free hierarchy—upside down with its root at the top!—is what computer scientists call a TREE.',
    contextWhyItMatters:
      'File systems, HTML/DOM web pages, organization charts, decision trees, and fast search indexes all organize data as trees.',
    basicsPlainLanguage:
      'A tree connects `V` nodes using `V − 1` parent-to-child links with ZERO cycles: one special ROOT node sits at the top, interior nodes branch downward, and LEAF nodes sit at the bottom with no children. The number of links from root to the deepest leaf is the tree’s HEIGHT—and in a balanced binary tree, each level doubles capacity so height stays tiny (`~log₂ V`)!',
    foundationalPrinciples: [
      {
        title: 'Unique Path From Root With Zero Cycles',
        explanation:
          'Every non-root node has exactly one parent, guaranteeing `|edges| = |nodes| − 1` and preventing circular folder loops.',
      },
      {
        title: 'Balanced Branching Compresses Height Logarithmically',
        explanation:
          'A balanced binary tree of height 20 holds over a million nodes while keeping every leaf within 20 steps of the root.',
      },
      {
        title: 'Every Child Subtree Is Itself a Smaller Tree',
        explanation:
          'Self-similar structure makes trees tailor-made for clean recursive algorithms.',
      },
    ],
    storyResolution:
      'From the DOM rendering this very screen to binary decision paths, trees organize complex hierarchies cleanly without tangles.',
  },
  'cs-c-3-8': {
    storyTitle: 'Königsberg’s Seven Bridges and When Roads Loop Around',
    storyHook:
      'In 1736, citizens of Königsberg wondered whether a Sunday stroller could cross all seven river bridges exactly once. Leonhard Euler realized the island shapes and bridge lengths didn’t matter at all—shrinking landmasses to DOTS (vertices) and bridges to LINES (edges) birthed graph theory!',
    contextWhyItMatters:
      'Road maps, airline routes, social networks, power grids, and package dependencies have loops and many-to-many links that trees cannot represent—requiring general graphs.',
    basicsPlainLanguage:
      'A graph `G = (V, E)` is simply a set of nodes `V` and connections `E`—either two-way (UNDIRECTED, like friendships or two-way streets) or one-way arrows (DIRECTED, like web links or prerequisites). In Python, the cleanest representation is an ADJACENCY LIST dictionary mapping each node to its neighbor collection: `graph["A"] = ["B", "C"]`.',
    foundationalPrinciples: [
      {
        title: 'Erase Irrelevant Geometry to Expose Pure Connectivity',
        explanation:
          'Whether drawn curved or straight, only which vertices share edges determines reachability and degrees.',
      },
      {
        title: 'Distinguish Undirected Symmetry From Directed Arrows',
        explanation:
          'In an undirected graph `u` lists `v` whenever `v` lists `u`, making total neighbor entries equal `2|E|`.',
      },
      {
        title: 'Adjacency Lists Stay Lean on Sparse Real Networks',
        explanation:
          'Storing only actual neighbors uses `O(|V| + |E|)` memory instead of a giant mostly-empty `|V| × |V|` grid.',
      },
    ],
    storyResolution:
      'Representing road maps and radio relays as a simple Python adjacency dictionary prepares us to compute optimal routes across any network.',
  },
  'cs-c-3-9': {
    storyTitle: 'Ripples Spreading Across a Pond to Find the Fewest Hops',
    storyHook:
      'Drop a pebble into a calm pond at Tower A: the circular ripple touches all 1-hop towers first, then all 2-hop towers second, then all 3-hop towers third! The exact instant that expanding ripple touches Tower Z, you are 100% guaranteed to have found a minimum-hop route.',
    contextWhyItMatters:
      'Breadth-First Search (BFS) combines a Queue, a Visited Set, and a Parent Map to power network routing, degrees-of-separation social graphs, and puzzle solvers.',
    basicsPlainLanguage:
      'Start a FIFO `queue` with `start`, mark `start` in a `visited` set (so cycles don’t spin you in circles!), and record `parent[neighbor] = curr` the FIRST time you discover each unvisited neighbor. Because the queue finishes all distance-`d` nodes before starting distance-`d+1`, walking backward through `parent` from target to start reconstructs a guaranteed shortest-hop path in `O(|V| + |E|)` time!',
    foundationalPrinciples: [
      {
        title: 'FIFO Queue Forces Expanding Distance Waves',
        explanation:
          'Swapping the Queue for a Stack would dive deep down one winding alley (DFS), losing the shortest-hop guarantee.',
      },
      {
        title: 'Mark Visited Upon Enqueue to Tame Cycles',
        explanation:
          'Recording a node in `visited` the moment it enters the queue prevents enqueuing duplicates on looping graphs.',
      },
      {
        title: 'Parent Pointers Reconstruct the Winning Route',
        explanation:
          'Remembering “who discovered me first” lets you trace back from goal to start and reverse into the exact path.',
      },
    ],
    storyResolution:
      'Three simple ingredients—a `deque`, a `set`, and a `dict`—unite inside BFS to navigate cyclic networks in linear time.',
  },
  'cs-c-4-1': {
    storyTitle: 'Hunting for Lost Keys in Unlabeled Coats',
    storyHook:
      'Suppose someone dropped a house key into one of 20 identical unlabeled coat pockets—or maybe forgot to bring the key inside at all! Even the cleverest genius on Earth has no shortcut: to be certain the key isn’t there, you MUST check all 20 pockets one by one.',
    contextWhyItMatters:
      'Linear search sets the honest baseline (`O(n)`) for unsorted data and proves mathematically why faster search requires investing in structure (like sorting or hashing).',
    basicsPlainLanguage:
      'Linear search walks index `0, 1, …, n − 1`, returning immediately if `items[i] == target` and returning `-1` (or `None`) only after checking every slot. In the best case the key sits in pocket `0` (1 check); on average when present it takes `(n + 1) / 2` checks; and in the worst case (at the end or missing) it takes all `n` checks—scaling linearly as `n` doubles.',
    foundationalPrinciples: [
      {
        title: 'No Structure Means Worst-Case Must Inspect All n',
        explanation:
          'Skip even one pocket in an unsorted list and an adversary could hide the target right inside the skipped slot.',
      },
      {
        title: 'Never Return Not-Found Inside the First Mismatch!',
        explanation:
          'A classic beginner bug writes `else: return -1` inside the `for` loop, giving up after checking only index `0`!',
      },
      {
        title: 'Linear Scan Still Wins for One-Off Queries',
        explanation:
          'If you only search an unsorted list ONCE, one `O(n)` scan beats spending `O(n log n)` sorting it first.',
      },
    ],
    storyResolution:
      'Knowing both the power and the `O(n)` ceiling of linear search tells you exactly when a simple loop is best and when indexing pays off.',
  },
  'cs-c-4-2': {
    storyTitle: 'Thirty-One Face-Down History Cards and Only Five Flips',
    storyHook:
      'Thirty-one Big History milestone cards lie face-down in chronological order across a long table, and you bet a friend you can find “1969 Moon Landing” in AT MOST 5 card flips! Flip card #16 (dead center): 15 cards sit left, 15 sit right. Whichever way you go, `31 → 15 → 7 → 3 → 1` corners ANY card in five flips!',
    contextWhyItMatters:
      'Watching `2⁵ − 1 = 31` work on ordered cards—and fail spectacularly the moment one card is shuffled out of place—makes binary search’s precondition unforgettable.',
    basicsPlainLanguage:
      'Every middle flip spends 1 reveal to inspect the center card AND eliminates half of the remaining deck if it isn’t a match. Starting from 31 cards, at most 15 survive flip 1, 7 survive flip 2, 3 survive flip 3, 1 survives flip 4, and flip 5 turns over that final survivor! Shuffle the deck, though, and flipping `1789` tells you nothing about which side `1969` sits on.',
    foundationalPrinciples: [
      {
        title: 'k Halving Reveals Cover Up to 2ᵏ − 1 Items',
        explanation:
          '5 flips handle 31 cards, 10 flips handle 1,023 cards, and 20 flips handle over a million ordered cards.',
      },
      {
        title: 'Midpoint Choice Minimizes the Worst-Case Survivor Pile',
        explanation:
          'Picking off-center (say card 5 of 31) leaves 26 cards on the large side, blowing the 5-flip guarantee.',
      },
      {
        title: 'Monotonic Order Is the Load-Bearing Beam',
        explanation:
          'One out-of-order card can trick a midpoint comparison into discarding the half that actually holds your target.',
      },
    ],
    storyResolution:
      'Winning that 31-card challenge every single time—and watching a shuffled card break it—proves why preconditions matter as much as code.',
  },
  'cs-c-4-3': {
    storyTitle: 'The Classic Binary Search Bug That Lurked in Libraries for Sixteen Years',
    storyHook:
      'Computer scientist Jon Bentley famously assigned seasoned professional programmers to write binary search—and found most had subtle off-by-one or infinite-loop bugs! Even Java’s standard library carried a midpoint overflow bug for over a decade before Joshua Bloch fixed it in 2006.',
    contextWhyItMatters:
      'Writing `while lo <= hi:` with a rock-solid closed-interval invariant `[lo, hi]` lets you write bug-free binary search from first principles instead of guessing `+ 1` or `- 1`.',
    basicsPlainLanguage:
      'Define one crystal-clear rule: “If `target` is in the list at all, it lives inside the inclusive window `[lo, hi]`.” Start `lo = 0` and `hi = len(a) - 1`. While `lo <= hi` (because when `lo == hi`, 1 candidate still remains to check!), test `mid = lo + (hi - lo) // 2`. Since `a[mid]` was ALREADY checked and didn’t match, exclude `mid` cleanly via `lo = mid + 1` or `hi = mid - 1`—guaranteeing the window strictly shrinks every turn!',
    foundationalPrinciples: [
      {
        title: 'Closed Interval `[lo, hi]` Explains `lo <= hi`',
        explanation:
          'Using `<` instead of `<=` on an inclusive `[lo, hi]` window skips checking the final 1-element case `lo == hi`!',
      },
      {
        title: 'Exclude Already-Tested `mid` via `mid + 1` and `mid - 1`',
        explanation:
          'Writing `lo = mid` instead of `mid + 1` can trap a 2-element window in an endless loop when `mid == lo`.',
      },
      {
        title: 'Offset Midpoint `lo + (hi - lo) // 2` Prevents Overflow',
        explanation:
          'Adding half the span to `lo` stays safely inside integer bounds in fixed-width languages like C, Java, and Rust.',
      },
    ],
    storyResolution:
      'Keeping the `[lo, hi]` invariant front and center makes `<=`, `mid + 1`, and `mid - 1` deduce themselves cleanly with zero memorization.',
  },
  'cs-c-4-4': {
    storyTitle: 'How Card Players Naturally Sort a Hand of Playing Cards',
    storyHook:
      'Watch someone pick up dealt playing cards one at a time: she holds a tidy sorted fan in her left hand, slides each new card leftward past larger cards until it clicks into its proper spot, and stops immediately if a new King is already biggest! That everyday instinct is Insertion Sort.',
    contextWhyItMatters:
      'Comparing Selection Sort against Insertion Sort reveals that two `O(n²)` algorithms can behave wildly differently on real-world nearly-sorted sensor streams.',
    basicsPlainLanguage:
      'SELECTION SORT scans the entire unsorted tail every round to find the minimum—always doing all `n(n − 1) / 2` comparisons even if the list arrived 100% sorted! INSERTION SORT slides each item left only until it meets a smaller neighbor: worst-case reverse order still takes `O(n²)`, but on an already-sorted or nearly-sorted log it finishes in blazing `O(n)` linear time!',
    foundationalPrinciples: [
      {
        title: 'Selection Sort Minimizes Swaps at Fixed Quadratic Cost',
        explanation:
          'Blind to existing order, Selection Sort performs the exact same comparison count on sorted and scrambled inputs.',
      },
      {
        title: 'Insertion Sort Adapts to Nearly-Sorted Streams',
        explanation:
          'Early stopping when `a[j] <= key` lets almost-ordered sensor timestamps sort in nearly one linear pass.',
      },
      {
        title: 'Quadratic `n²` Hits a Wall When `n` Grows Large',
        explanation:
          'Multiplying input size by 10× multiplies `n²` work by 100×—motivating divide-and-conquer for big scrambled datasets.',
      },
    ],
    storyResolution:
      'That card-player’s instinct explains why real production hybrids (like Python’s Timsort) still use Insertion Sort on small and nearly-ordered runs.',
  },
  'cs-c-4-5': {
    storyTitle: 'Zipping Two Sorted Stacks Together Face-Up',
    storyHook:
      'Sorting 1,000 scrambled exam papers by yourself takes up to half a million comparisons. Split them among helpers down to single sheets, then ZIP sorted pairs face-up—comparing ONLY the two top papers at any moment to pick the smaller one—and the whole job drops from ~1,000,000 steps to ~10,000!',
    contextWhyItMatters:
      'John von Neumann’s 1945 Merge Sort illustrates the magic of Divide & Conquer—turning slow `O(n²)` sorting into predictable `O(n log n)` performance.',
    basicsPlainLanguage:
      'A 0-item or 1-item list is ALREADY sorted! Merge Sort recursively splits a list in half (`⌈log₂ n⌉` levels deep) and merges pairs of sorted halves back together. Why is merging two sorted halves so fast? Because the overall smallest remaining item MUST sit at the front of either the left half or the right half—merging `n` items takes just `O(n)` total comparisons per level across `log₂ n` levels = `O(n log n)`!',
    foundationalPrinciples: [
      {
        title: 'Two Sorted Halves Zip Together in Linear O(n) Time',
        explanation:
          'Advancing whichever front pointer holds the smaller value merges `n` items with at most `n − 1` comparisons.',
      },
      {
        title: 'Logarithmic Tree Depth Multiplies Linear Level Work',
        explanation:
          '`log₂(n)` split levels × `n` merge steps per level yields `O(n log n)`—~20 million steps vs 1 trillion for `n = 10⁶`!',
      },
      {
        title: 'Predictable Speed Trades Off Scratch Workspace',
        explanation:
          'Unlike Insertion Sort, Merge Sort guarantees `O(n log n)` even on worst-case inputs, using `O(n)` helper slice space.',
      },
    ],
    storyResolution:
      'Splitting in half and zipping top cards shrinks a million-item sort from hours down to fractions of a second.',
  },
  'cs-c-4-6': {
    storyTitle: 'Asking the Person Ahead of You Which Row You’re Sitting In',
    storyHook:
      'In a dark movie theater, you want to know your row number without walking up the aisle. You tap the shoulder ahead: “What row are you?” They tap ahead, rippling forward until Row 1 replies “I’m Row 1!”—and `+1` ripples cleanly back to your seat!',
    contextWhyItMatters:
      'Recursion lets complex multi-step problems—fractals, divide-and-conquer, combinatorics, and parsers—express themselves cleanly in a few lines.',
    basicsPlainLanguage:
      'A recursive function solves a big problem by calling ITSELF on a strictly smaller copy of the exact same problem—remembering each paused call in its own frame on the call stack! Two rules keep it from spinning into `RecursionError`: (1) an explicit BASE CASE (like `n == 0`, Row 1!) that answers directly without recursing, and (2) every recursive call must step STRICTLY closer to that base case.',
    foundationalPrinciples: [
      {
        title: 'Base Cases Anchor the Bottom of Every Chain',
        explanation:
          'Without a non-recursive stopping condition like `if n <= 1: return 1`, recursive calls stack up until memory runs out.',
      },
      {
        title: 'Subproblems Must Shrink Strictly Toward the Base',
        explanation:
          'Calling `f(n - 1)` or `f(n // 2)` makes measurable progress, whereas accidentally calling `f(n)` loops in place.',
      },
      {
        title: 'Trust the Recursive Leap on Smaller Inputs',
        explanation:
          'Once base cases hold and `f(n)` combines `f(n - 1)` accurately, mathematical induction guarantees `f` works for all `n`.',
      },
    ],
    storyResolution:
      'Row 1’s base-case answer rippling `+ 1` back down the theater aisle demystifies call stacks and recursive returns forever.',
  },
  'cs-c-4-7': {
    storyTitle: 'Adding Up Gigabytes Hidden Five Folders Deep',
    storyHook:
      'Right-click a project folder to check its total disk size: inside sit 3 files, 2 subfolders, a sub-subfolder, and another folder 8 levels deep! Writing fixed nested `for` loops fails because you never know before opening a folder how many levels deep its subfolders go—whereas a 4-line recursive function handles ANY depth effortlessly.',
    contextWhyItMatters:
      'Nested JSON payloads, file directories, AST compilers, and UI component trees are inherently recursive data structures best processed by structural recursion.',
    basicsPlainLanguage:
      'Define total folder size in one self-similar sentence: “A plain file’s size is just its own bytes (BASE CASE); a folder’s size is the sum of calling `total_size(child)` on every item inside it (RECURSIVE STEP)!” Because real folder trees are finite and cycle-free, every branch eventually bottoms out at leaf files and sums cleanly back up to the root.',
    foundationalPrinciples: [
      {
        title: 'Code Shape Mirrors Data Shape',
        explanation:
          'When data consists of leaves and nested containers, handling leaves directly and recursing over children fits like a glove.',
      },
      {
        title: 'Empty Containers Sum Naturally to Identity',
        explanation:
          'An empty folder with `children = []` runs zero recursive calls and returns `0` bytes cleanly with no special hacks.',
      },
      {
        title: 'Preorder vs Postorder Controls Visit Timing',
        explanation:
          'Process a node before its children to print indented outlines, or after its children to aggregate bottom-up totals.',
      },
    ],
    storyResolution:
      'Four lines of structural recursion navigate a 2-level folder or a 20-level hierarchy without changing a single character.',
  },
  'cs-c-4-8': {
    storyTitle: 'Why a Fast Laptop Losing on Big-O Gets Crushed by an Old Phone',
    storyHook:
      'Pit a supercomputer running an `O(n²)` duplicate-finder against a budget smartphone running an `O(n)` hash-set version. At `n = 50` items the supercomputer wins; scale to `n = 10,000,000` sensor rows and the smartphone finishes in half a second while the supercomputer grinds for HOURS!',
    contextWhyItMatters:
      'Big-O notation strips away hardware clock speeds to reveal how an algorithm’s step count scales as data grows tenfold or a thousandfold.',
    basicsPlainLanguage:
      'Count how operations grow with input size `n` and keep only the fastest-growing dominant term (dropping constant multipliers): `O(1)` stays flat (dict lookup); `O(log n)` barely blinks (binary search); `O(n)` grows 10× when `n` grows 10× (single pass); `O(n log n)` scales smoothly (Merge Sort); and `O(n²)` explodes 100× whenever `n` grows 10× (nested full loops)!',
    foundationalPrinciples: [
      {
        title: 'Growth Shape Beats Constant Factors at Scale',
        explanation:
          '`100n` always overtakes `0.5n²` once `n > 200`, which is why algorithmic family matters far more than micro-tuning.',
      },
      {
        title: 'Sequential Blocks Add, Nested Loops Multiply',
        explanation:
          'Two back-to-back `O(n)` passes stay `O(n)`, whereas an `O(n)` loop inside an `O(n)` loop multiplies into `O(n²)`.',
      },
      {
        title: 'Hidden `in list` Checks Can Smuggle `O(n²)` Inside One Loop',
        explanation:
          'Calling `x in my_list` (`O(n)`) inside a `for` loop (`O(n)`) secretly runs quadratic work even with only one `for` keyword!',
      },
    ],
    storyResolution:
      'Spotting the curve family before coding saves you from writing algorithms that pass tiny toy tests and freeze on real-world files.',
  },
  'cs-c-4-9': {
    storyTitle: 'Writing Answers on Index Cards vs Recomputing From Scratch',
    storyHook:
      'Ask someone `17 × 24` ten times in an hour: she can either multiply it out from scratch ten times (zero paper used, extra time spent) OR jot `408` on a small sticky note after the first time (tiny memory spent, instant answers thereafter)! Almost every systems breakthrough trades space against time.',
    contextWhyItMatters:
      'Embedded microcontrollers have kilobytes of RAM while cloud servers want microsecond latency—knowing how to trade auxiliary memory for speed lets you engineer for either world.',
    basicsPlainLanguage:
      'SPACE COMPLEXITY counts the extra working memory an algorithm allocates beyond its raw input: updating variables in place uses `O(1)` auxiliary space, while building a lookup `dict`, cache, or recursion stack of depth `n` uses `O(n)` space. Spending `O(n)` memory on a hash table often slashes query time from `O(n²)` down to `O(n)`—unless RAM is tight, where sorting in-place shines!',
    foundationalPrinciples: [
      {
        title: 'Count Extra Scratch Memory Alongside Call Stack Depth',
        explanation:
          'Even without creating lists, a recursive chain `n` calls deep occupies `O(n)` stack frames in RAM simultaneously.',
      },
      {
        title: 'Precomputed Indexes Trade O(n) RAM for O(1) Lookups',
        explanation:
          'Memoization, caches, and hash maps remember work once so repeated queries never pay to recompute it.',
      },
      {
        title: 'Hardware Constraints Pick the Right Side of the Trade',
        explanation:
          'A battery watch sensor favors `O(1)` streaming space; an interactive search bar favors `O(n)` RAM indexes.',
      },
    ],
    storyResolution:
      'Seeing time and memory as two dials on an engineering balance lets you choose the right data structure for any device.',
  },
  'cs-c-5-1': {
    storyTitle: 'Why Fifty Random Tests Missed What Five Thoughtful Tests Caught',
    storyHook:
      'A student tests a `median(nums)` function on 50 random 7-element lists—100% pass! In production, the very first 6-element (even-length!) list returns the wrong number because all 50 random tests happened to have odd length! Quantity of tests never substitutes for covering distinct behavioral categories.',
    contextWhyItMatters:
      'Systematic partition & boundary testing catches 95% of real defects in a compact, fast, readable test suite that runs in milliseconds.',
    basicsPlainLanguage:
      'Design test suites by partitioning the input world into distinct regimes rather than rolling dice: (1) a clear HAPPY PATH you worked by hand; (2) STRUCTURAL VARIATIONS (odd vs even length, sorted vs unsorted, ties/duplicates, negative values); (3) BOUNDARIES & EMPTY/SINGLETON cases; and (4) INVARIANT checks (like verifying a sort preserves exact length and element counts)!',
    foundationalPrinciples: [
      {
        title: 'One Representative per Partition Beats Redundant Clones',
        explanation:
          'Testing `[1, 2, 3]` and `[10, 20, 30]` exercises the exact same path; swap the second for `[3, 1, 3, 2]` (even + tie!).',
      },
      {
        title: 'Bugs Cluster Right on Decision Boundaries',
        explanation:
          'For a rule at `temp >= 0`, always test `-1`, `0`, and `+1` to expose `<` versus `<=` slips immediately.',
      },
      {
        title: 'Test Properties Alongside Exact Expected Values',
        explanation:
          'Checking `len(out) == len(inp)` and `out[i] <= out[i+1]` verifies structural guarantees across any test case.',
      },
    ],
    storyResolution:
      'Five surgical test cases covering empty, singleton, even/odd, negatives, and ties catch bugs fifty casual checks walk right past.',
  },
  'cs-c-5-2': {
    storyTitle: 'Isolating a Leaky Pipe Behind a Two-Hundred-Meter Wall',
    storyHook:
      'Water drips out the far end of a 200-meter factory pipe, and knocking open all 200 wall panels one by one would take days. Open ONE inspection hatch right at 100 meters: if pressure is healthy there, the leak MUST sit between 100 and 200! Eight midpoint checks pinpoint 1 bad joint among 256.',
    contextWhyItMatters:
      'Debugging by bisection (`git bisect` across commits or midpoint print/assert probes across pipeline stages) finds bugs in logarithmic `O(log N)` probes instead of linear slogging.',
    basicsPlainLanguage:
      'Whenever state starts GOOD at line 1 (or commit 1) and turns BAD by line 200 (or commit 200), resist reading from line 1 downward! Inspect the state right at midpoint ~100: if state matches expectation at 100, the first divergence happened in `100..200`; if state is already broken at 100, the culprit hides in `1..100`. Halving narrows 200 lines down to the exact broken line in 8 checks!',
    foundationalPrinciples: [
      {
        title: 'Good-to-Bad Transitions Unlock Binary Search on Code',
        explanation:
          'Any sequential pipeline or commit history that flips from working to broken satisfies the monotonic condition for bisection.',
      },
      {
        title: 'Check Concrete Intermediate State at the Midpoint',
        explanation:
          'Assert or log data shape, count, and sample values halfway through the pipeline to cut the suspect zone in half.',
      },
      {
        title: 'Turn Every Squashed Bug Into a Permanent Regression Test',
        explanation:
          'Locking the tricky input into your unit tests ensures that exact bug can never sneak back in months later.',
      },
    ],
    storyResolution:
      'Applying binary search to your own debugging cuts bug-hunting time dramatically—even inside unfamiliar thousand-line pipelines.',
  },
  'cs-c-5-3': {
    storyTitle: 'Why `"100" < "20"` Shocked the Weather Script',
    storyHook:
      'Read a raw CSV file line `"45,100.5\\n"`, split on commas, and immediately ask Python for `max(temps)` without converting types first: Python compares `"9.2"` vs `"100.5"` alphabetically as STRINGS—and crowns `"9.2"` hotter than `"100.5"` because character `"9"` comes after `"1"`!',
    contextWhyItMatters:
      'Every data pipeline begins at the text boundary—stripping whitespace, skipping headers/blank lines, splitting delimiters, and casting strings into real `int` and `float` records.',
    basicsPlainLanguage:
      'Files arrive from disk or sensors as plain text strings, complete with trailing `\\n` newlines! A clean parser follows four calm steps: `.strip()` outer whitespace, skip empty lines or the header row (`minute,temperature_c`), `.split(",")` into fields, and explicitly cast `int(parts[0])` and `float(parts[1])` into a clean dictionary or record before any math or sorting happens.',
    foundationalPrinciples: [
      {
        title: 'Raw File Text Is Strings Until Explicitly Cast',
        explanation:
          '`"12" + "5"` concatenates to `"125"` and `"9" > "100"` is True—always cast numeric columns at ingestion time.',
      },
      {
        title: 'Strip Whitespace and Skip Blank/Header Lines First',
        explanation:
          'Trailing newlines or a blank final line in a CSV will crash `float("")` unless trimmed and filtered upfront.',
      },
      {
        title: 'Pack Columns Into Named Records Immediately',
        explanation:
          'Returning `{"minute": m, "temp_c": t}` beats juggling nameless `row[0]` and `row[1]` indices across ten functions.',
      },
    ],
    storyResolution:
      'Parsing raw CSV strings into typed records right at the front door keeps string-sorting ghosts out of your entire analysis.',
  },
  'cs-c-5-4': {
    storyTitle: 'The Arctic Buoy That Reported Boiling Ocean Water (`999.9°C`)',
    storyHook:
      'Real-world field sensors lose radio packets, resend duplicate minutes when an antenna hiccups, and occasionally spit out `-999.0` error codes when a probe iced over! Feed that raw log straight into `average()` and one `-999.0` reading drags an entire month’s climate record twenty degrees below freezing.',
    contextWhyItMatters:
      'Trustworthy scientific and financial software NEVER silently drops bad data OR blindly averages garbage—it validates, deduplicates, quarantines bad rows, and reports transparent counts.',
    basicsPlainLanguage:
      'Build a validation gate right after parsing: check that required fields parsed cleanly, check plausible physical bounds (e.g., `-60.0 <= temp_c <= 60.0`), deduplicate repeated timestamps deterministically, and sort out-of-order arrivals by timestamp. Crucially, QUARANTINE rejected rows alongside a count (`rejected_count = 3`) instead of silently erasing evidence!',
    foundationalPrinciples: [
      {
        title: 'Physical Plausibility Bounds Catch Sensor Error Codes',
        explanation:
          'Sentinel glitches like `-999` or `NaN` are valid floats syntactically yet physically impossible for lake water.',
      },
      {
        title: 'Quarantine and Count Rather Than Silently Dropping',
        explanation:
          'Reporting “1,437 valid rows, 3 quarantined glitches” lets scientists spot a failing sensor before total outage.',
      },
      {
        title: 'Deduplicate and Sort Before Downstream Analysis',
        explanation:
          'Enforcing unique, ascending timestamps once in the cleaning stage simplifies every range and gap query downstream.',
      },
    ],
    storyResolution:
      'Quarantining that `-999.0` sensor spike keeps the lake’s true mean accurate while alerting engineers that probe #4 needs a checkup.',
  },
  'cs-c-5-5': {
    storyTitle: 'Zooming Into Storm Window `[120, 180]` Without Off-by-One Cuts',
    storyHook:
      'A hydrologist asks: “What were the minimum, maximum, and mean lake temperatures between minute 120 and minute 180, inclusive?” One careless `< 180` instead of `<= 180` drops the peak storm reading at minute 180—and if no readings arrived during a radio blackout in `[300, 310]`, dividing by `count = 0` crashes!',
    contextWhyItMatters:
      'Inclusive/exclusive time-window queries power financial charts, database `BETWEEN` clauses, observability dashboards, and scientific logs.',
    basicsPlainLanguage:
      'Filter records satisfying `start_min <= r["minute"] <= end_min` (checking exact endpoint inclusivity!). If the matching window is empty (`count == 0`), return an explicit safe summary (`count: 0, mean: None`) rather than dividing by zero. Even faster: when timestamps are sorted, binary search jumps straight to `start_min` in `O(log n)` time and reads only the `k` matching rows (`O(log n + k)`)!',
    foundationalPrinciples: [
      {
        title: 'Match Boundary Operators to Inclusive vs Half-Open Specs',
        explanation:
          'Inclusive `[a, b]` uses `a <= t <= b`; half-open `[a, b)` uses `a <= t < b` so back-to-back hourly bins never double-count.',
      },
      {
        title: 'Empty Windows Must Return Cleanly Without Dividing by Zero',
        explanation:
          'A blackout window with zero observations is a normal real-world query outcome, never a reason to crash.',
      },
      {
        title: 'Sorted Logs Unlock Logarithmic Window Jumps',
        explanation:
          'Bisecting to the window start avoids scanning ten million earlier rows just to inspect the final sixty minutes.',
      },
    ],
    storyResolution:
      'Guarding endpoints and empty windows makes every dashboard zoom clean, accurate, and crash-proof.',
  },
  'cs-c-5-6': {
    storyTitle: 'Spotting the Silent Minutes Nobody Logged',
    storyHook:
      'Look at a sensor table showing `minute 10: 14.1°C`, `minute 11: 14.2°C`, `minute 15: 14.8°C`. Every visible row looks healthy—the real story is the SILENCE between 11 and 15 where minutes 12, 13, and 14 vanished during a power brownout!',
    contextWhyItMatters:
      'Detecting missing heartbeats, dropped network packets, and skipped invoice numbers is essential across telemetry, medicine, and auditing.',
    basicsPlainLanguage:
      'Two clean O(n) strategies uncover missing minutes inside `[start_min, end_min]`. Either put observed valid minutes into a `set` and collect `[m for m in range(start_min, end_min + 1) if m not in observed_set]`, OR sort unique timestamps and scan adjacent pairs `(t_i, t_{i+1})`—whenever `t_{i+1} - t_i > 1`, every integer strictly between them (plus leading/trailing gaps to the window edges!) was missed.',
    foundationalPrinciples: [
      {
        title: 'Absence of Evidence Hides Between Valid Rows',
        explanation:
          'Row-by-row range checks never flag missing rows; you must compare observed timestamps against expected cadence.',
      },
      {
        title: 'Check Window Start and Window End Alongside Interior Gaps',
        explanation:
          'Comparing only adjacent logged pairs misses outages right at `start_min` before the first row or after the last row!',
      },
      {
        title: 'Hash Sets or Sorted Neighbor Scans Keep It Linear',
        explanation:
          'Avoid calling `m not in observed_list` inside a loop (`O(n²)`); a `set` or sorted pass finds every gap in crisp `O(n)`.',
      },
    ],
    storyResolution:
      'Flagging minutes `[12, 13, 14]`—including outages at the window edges—gives field engineers complete visibility into silent dropouts.',
  },
  'cs-c-5-7': {
    storyTitle: 'Following One Tap From Your Screen to a Server and Back',
    storyHook:
      'Tap “Load Station Summary” on a dashboard and 80 milliseconds later a chart appears. What actually happened during that blink of an eye—and when the screen flashes an error, how do you tell whether your query was invalid (`400`), the station ID didn’t exist (`404`), or the database crashed (`500`)?',
    contextWhyItMatters:
      'Tracing requests across Client → API Handler → Storage → Response demystifies how every web app, mobile app, and microservice actually communicates.',
    basicsPlainLanguage:
      'Picture a restaurant kitchen: the CLIENT (table) sends a structured request (`GET /stations/tahoe?start=0&end=60`); the API HANDLER (counter) validates parameters first (`start <= end`, rejecting bad inputs with status `400` before bothering the kitchen!); STORAGE looks up the clean data (returning `404` if unknown); and the server sends back a structured JSON payload + honest status code (`200 OK`).',
    foundationalPrinciples: [
      {
        title: 'Validate Untrusted Inputs at the Server Boundary',
        explanation:
          'Never assume client requests arrive well-formed; check types and `start <= end` on the server before querying storage.',
      },
      {
        title: 'Status Codes Separate Client Mistakes From Server Faults',
        explanation:
          '`2xx` signals success, `4xx` tells the caller how to fix their request, and `5xx` alerts engineers to an internal failure.',
      },
      {
        title: 'Idempotent Read Requests Leave Storage Unchanged',
        explanation:
          'Refreshing a summary query twice should return consistent data without mutating or duplicating stored records.',
      },
    ],
    storyResolution:
      'Tracing each hop from client request to status-coded response turns “the network feels like magic” into four clear, debuggable stages.',
  },
  'cs-c-5-8': {
    storyTitle: 'Why One 300-Line Mega-Function Turned Simple Edits Into Jenga',
    storyHook:
      'Imagine cramming CSV parsing, `-999` glitch filtering, gap detection, math averages, and HTML string formatting into one giant 300-line `do_everything()` function! Change the date format by one comma and three unrelated calculations break—and you cannot test the math without creating fake files on disk.',
    contextWhyItMatters:
      'Modular design—splitting a system into small, single-purpose functions connected by clean data contracts—is how real teams build million-line software without losing their minds.',
    basicsPlainLanguage:
      'Give each function ONE clear job and zero knowledge of the others’ internals: `parse_csv(text) → raw_rows`, `clean_rows(raw_rows) → (valid_rows, quarantined)`, `summarize_window(valid_rows, a, b) → stats`, and `format_report(stats) → text`. Now you can swap CSV for JSON by touching ONLY `parse`, and unit-test `summarize_window` directly on a 3-item Python list!',
    foundationalPrinciples: [
      {
        title: 'Single Responsibility Keeps Functions Easy to Reason About',
        explanation:
          'When a function does one cohesive transformation, its name, inputs, output, and unit tests fit on a single screen.',
      },
      {
        title: 'Data Contracts Decouple Upstream From Downstream',
        explanation:
          '`summarize_window` doesn’t care whether its clean list came from a CSV file, a sensor socket, or a unit test.',
      },
      {
        title: 'Pure Core Logic Inside Thin I/O Shells',
        explanation:
          'Keeping file/network I/O at the outer edges and pure data transformations in the center makes 90% of code trivially testable.',
      },
    ],
    storyResolution:
      'Snapping `parse → validate → query → format` together like clean pipes turns fragile spaghetti into calm, modular engineering.',
  },
  'cs-c-5-9': {
    storyTitle: 'The Odyssey Field Station Goes Live—And Faces an Adversarial Storm',
    storyHook:
      'Your automated Odyssey Field Station software is ready to deploy on a remote alpine lake—until another engineering team challenges your code with a devilish log packed with unsorted arrivals, duplicate minutes, `-999` ice glitches, blank lines, and a silent 4-minute radio dropout right at the window edge!',
    contextWhyItMatters:
      'This capstone unites parsing, validation, hash sets, sorting, range queries, gap detection, modular contracts, and adversarial test design into one real end-to-end system.',
    basicsPlainLanguage:
      'Your mission has two halves that sharpen each other: first, assemble a rock-solid pipeline (`ingest → validate/quarantine → deduplicate & sort → window stats & missing-minute audit`); second, put on your red-team hat and craft a compact adversarial dataset specifically engineered to catch naive implementations (like ones that forget to sort before gap-checking or divide by zero on empty windows)!',
    foundationalPrinciples: [
      {
        title: 'Clean Canonical State Simplifies Every Query',
        explanation:
          'Normalizing messy input once into sorted, deduplicated, range-checked records makes min, max, mean, and gap checks effortless.',
      },
      {
        title: 'Honest Telemetry Reports Both Answers and Data Health',
        explanation:
          'Returning valid stats alongside quarantined counts and missing timestamps tells scientists the full truth about the lake.',
      },
      {
        title: 'Building Adversarial Tests Makes Your Own Code Unbreakable',
        explanation:
          'Once you know how to break careless assumptions—unsorted gaps, boundary ties, empty slices—you automatically guard against them.',
      },
    ],
    storyResolution:
      'From ambiguous robot toast in CS1.1 to a resilient, self-auditing Field Station pipeline, you now think, build, and verify like a computer scientist.',
  },
};
