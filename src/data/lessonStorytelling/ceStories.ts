import type { LessonNarrativeRegistry } from './types';

export const CE_LESSON_STORIES: LessonNarrativeRegistry = {
  'ce-half-adder': {
    storyTitle: 'Teaching Dumb Copper Switches How to Add One Plus One',
    storyHook:
      'Crack open a calculator or processor chip and you won’t find a tiny mathematician scribbling sums inside—only microscopic electrical switches that know OFF (0 volts) and ON (high volts). Yet wire just TWO logic gates to the same pair of input switches, and `1 + 1` lights up `Carry = 1, Sum = 0` (`10₂` = two) automatically!',
    contextWhyItMatters:
      'Claude Shannon’s 1937 insight that Boolean logic gates directly execute binary arithmetic is the exact bridge turning physics into every computer on Earth.',
    basicsPlainLanguage:
      'Write out all four 1-bit addition cases: `0+0=00`, `0+1=01`, `1+0=01`, and `1+1=10` (one Two and zero Ones). Look at the Ones column (`Sum`): it turns ON only when inputs DIFFER—that’s an XOR gate! Look at the Twos column (`Carry`): it turns ON only when BOTH inputs are 1—that’s an AND gate! Wiring one XOR and one AND in parallel builds a working 1-bit Half-Adder.',
    foundationalPrinciples: [
      {
        title: 'Truth Tables Translate Math Into Gate Shapes',
        explanation:
          'Listing every input combination reveals `Sum = A XOR B` and `Carry = A AND B` by pure pattern matching.',
      },
      {
        title: 'Binary Overflow Spills Into the Next Place Column',
        explanation:
          'Just as `5 + 5 = 10` carries a 1 to tens, `1 + 1 = 10₂` carries a 1 into the twos wire.',
      },
      {
        title: 'Chaining Multi-Bit Numbers Needs a Carry-In Wire',
        explanation:
          'A Half-Adder handles the rightmost column; higher columns upgrade to Full-Adders so incoming carries get added too.',
      },
    ],
    storyResolution:
      'Two humble logic gates—XOR and AND—turn blind electrical voltage into genuine arithmetic billions of times every second.',
  },
  'exp-ce-vault-lock': {
    storyTitle: 'Two Bank Officers, One Alarm Sensor, Zero Mistakes',
    storyHook:
      'A museum vault must unlock ONLY when Director A turns her key AND Security Chief B turns his key—AND ONLY while the tamper alarm sensor is completely quiet (`0`)! Instead of trusting software that could freeze, hardware engineers wire three physical logic gates so the bolt obeys that rule at the speed of electricity.',
    contextWhyItMatters:
      'Combinational logic interlocks protect elevators, medical lasers, nuclear controls, and CPU instruction decoders with deterministic hardware certainty.',
    basicsPlainLanguage:
      'Three basic gates act like tiny decision bricks: an AND gate outputs `1` only when BOTH inputs are `1`; an OR gate outputs `1` when EITHER input is `1`; and a NOT gate (inverter) flips `0 → 1` and `1 → 0`. Flip the quiet alarm (`0`) through a NOT gate to get `1` (“safe!”), then feed Key A, Key B, and that safe signal into AND logic—and the vault opens in exactly one row of the truth table!',
    foundationalPrinciples: [
      {
        title: 'AND Enforces Simultaneous Requirements',
        explanation:
          'Every security key wired through AND acts as a veto—if even one key is `0`, the output stays locked at `0`.',
      },
      {
        title: 'NOT Turns Absence Into an Active Go-Ahead',
        explanation:
          'Inverting `Alarm = 0` produces `Safe = 1`, letting “no danger” combine cleanly with required keys.',
      },
      {
        title: 'Truth Tables Prove Every Edge Case Exhaustively',
        explanation:
          'With 3 binary inputs, checking all `2³ = 8` rows proves mathematically that no sneaky combination unlocks during an alarm.',
      },
    ],
    storyResolution:
      'Wiring `A AND B AND (NOT Alarm)` builds an unbribeable hardware lock verified across 100% of possible input states.',
  },
  'ce-c-1-1': {
    storyTitle: 'Why a Flashlight Bulb Stays Dark on One Wire',
    storyHook:
      'Touch the bottom tip of a tiny bulb to the `+` bump of a AA battery with no second wire back to `−`: even though `+` is packed with electrical push, nothing lights up! Electricity isn’t a one-way garden hose spraying into thin air—it works like a taut bicycle chain that only moves in a complete closed loop.',
    contextWhyItMatters:
      'Every digital pin, sensor wire, and motherboard trace requires both a signal path AND a shared ground return loop before a single bit can travel.',
    basicsPlainLanguage:
      'A battery creates VOLTAGE (`V`, electrical pressure difference between `+` and `−`), driving CURRENT (`I`, charge flowing around the loop). Break the loop anywhere with an open switch and current drops to zero EVERYWHERE around the loop at once—while the full battery voltage now sits waiting across the open switch gap!',
    foundationalPrinciples: [
      {
        title: 'Current Demands an Unbroken Return Loop',
        explanation:
          'Charge cannot pile up endlessly at a dead end; without a closed path back to source `−`, steady current is zero.',
      },
      {
        title: 'Voltage Pushes Across Points, Current Flows Through Paths',
        explanation:
          'Voltage can exist across an open switch with zero current, just like water pressure behind a closed faucet.',
      },
      {
        title: 'Single-Loop Current Matches Everywhere',
        explanation:
          'Along one unbranched wire loop, the exact same current leaving `+` returns into `−` with none "used up" inside the lamp.',
      },
    ],
    storyResolution:
      'Closing that return wire completes the loop—instantly waking the bulb and grounding our journey from raw electricity to working CPUs.',
  },
  'ce-c-1-2': {
    storyTitle: 'Why Connecting a Bare Wire Across a Battery Sparks Hot',
    storyHook:
      'Clip an LED or bare wire straight across a 5-volt USB supply with zero resistance in the way and current surges until the LED pops or the supply shuts down! Adding a tiny striped resistor acts like narrowing a wide highway into a controlled toll lane, taming current to a safe, predictable value.',
    contextWhyItMatters:
      'Pull-up resistors, LED indicators, current limits, and RC timing inside digital hardware all lean directly on Ohm’s Law `I = V / R`.',
    basicsPlainLanguage:
      'RESISTANCE (`R`, measured in ohms `Ω`) measures how strongly a component opposes current flow. Ohm’s Law connects all three quantities cleanly: `I = V / R`. Hold voltage steady at `5 V` and increase resistance from `100 Ω` to `1,000 Ω` (1 kΩ): current drops tenfold from `50 mA` down to a gentle `5 mA`!',
    foundationalPrinciples: [
      {
        title: 'Current Scales Up With Voltage and Down With Resistance',
        explanation:
          'Doubling supply voltage doubles current (`I = V/R`), while doubling resistance cuts current cleanly in half.',
      },
      {
        title: 'Resistors Convert Excess Electrical Push Into Heat',
        explanation:
          'Dropping `3 V` across a series resistor protects delicate silicon junctions while dissipating `P = V · I` safely.',
      },
      {
        title: 'Kilohm Values Keep Logic Circuits Cool and Frugal',
        explanation:
          'Digital pull-up resistors typically use `1 kΩ–10 kΩ` so signals switch cleanly while sipping fractions of a milliamp.',
      },
    ],
    storyResolution:
      'Choosing one `330 Ω` resistor turns a destructive surge into a crisp, long-lived indicator—giving engineers exact control over current.',
  },
  'ce-c-1-3': {
    storyTitle: 'How a Light-Sensitive Stone Talks to a Computer Chip',
    storyHook:
      'A photoresistor changes its resistance from `1 kΩ` in bright noon sun to `9 kΩ` at dusk—yet microcontrollers cannot “feel ohms” directly; their input pins only sense VOLTAGE! How do you translate a changing resistance into a clean, readable voltage wire?',
    contextWhyItMatters:
      'Two series resistors forming a voltage divider turn thermistors, light sensors, flex strips, and joysticks into analog voltages ready for digitization.',
    basicsPlainLanguage:
      'Stack top resistor `R₁` and bottom resistor `R₂` in series between `V_in` (say `5 V`) and `0 V` Ground, and tap the midpoint wire `V_out` between them! Because the exact same current flows through both resistors, they split the `5 V` supply in exact proportion to their resistances: `V_out = V_in × R₂ / (R₁ + R₂)`. Equal resistors split `5 V` right in half (`2.5 V`)!',
    foundationalPrinciples: [
      {
        title: 'Midpoint Voltage Follows the Bottom Resistor’s Share',
        explanation:
          'When `R₂` grows much larger than `R₁`, `V_out` climbs close to `V_in`; when `R₂` shrinks toward `0`, `V_out` drops near `0 V`.',
      },
      {
        title: 'Ratios Matter, Not Absolute Ohms Alone',
        explanation:
          'Both `100 Ω / 100 Ω` and `10 kΩ / 10 kΩ` produce `2.5 V` at the midpoint—though `10 kΩ` wastes 100× less battery current!',
      },
      {
        title: 'Sensor Placement Flips Rising vs Falling Polarity',
        explanation:
          'Putting a thermistor on bottom vs top reverses whether warming up makes `V_out` rise or fall.',
      },
    ],
    storyResolution:
      'Pairing that light sensor with one fixed resistor converts invisible resistance changes into a smooth voltage signal any chip can read.',
  },
  'ce-c-1-4': {
    storyTitle: 'Why Copying a Cassette Tape Ten Times Hisses, While Copying a PDF Ten Thousand Times Is Identical',
    storyHook:
      'Dub an old analog cassette tape ten generations in a row and background hiss swallows the music—because every tiny `0.02 V` wobble gets copied as part of the song! Email a digital photo across the planet ten thousand times and every single pixel arrives 100% bit-for-bit identical. How does digital hardware erase physical electrical noise?',
    contextWhyItMatters:
      'Voltage bands and noise margins are the secret sauce allowing billions of imperfect, noisy silicon transistors to compute for years without a single bit error.',
    basicsPlainLanguage:
      'Instead of asking `0.000 V` to mean `0` and `3.300 V` to mean `1`, digital logic defines wide SAFE BANDS separated by a forbidden middle “no-man’s-land”: say `0.0–0.8 V` counts as clean `0`, `2.0–3.3 V` counts as clean `1`, and every logic gate actively snaps sloppy incoming voltages (like `0.4 V` with noise) back to crisp `0.0 V` or `3.3 V` at its output!',
    foundationalPrinciples: [
      {
        title: 'Wide Voltage Bands Absorb Real-World Wire Noise',
        explanation:
          'A `0.3 V` electromagnetic glitch nudges `0.1 V` to `0.4 V`—still safely inside the Logic `0` band with zero bit flip!',
      },
      {
        title: 'Forbidden Middle Zones Flag Ambiguous Transitions',
        explanation:
          'Signals only race rapidly through the `0.8–2.0 V` middle gap during clock edges; lingering there causes unpredictable reads.',
      },
      {
        title: 'Every Logic Gate Regenerates Clean Signal Levels',
        explanation:
          'Active restoration prevents small voltage droop from accumulating across fifty chained stages.',
      },
    ],
    storyResolution:
      'Quantizing continuous voltage into two wide bands with active snap-back turns messy analog physics into crystal-clear digital perfection.',
  },
  'ce-c-1-5': {
    storyTitle: 'Replacing Clunky Clicking Mechanical Relays With Silent Silicon',
    storyHook:
      'Early 1940s computers used thousands of mechanical relay switches that clicked loudly, wore out, and literally got jammed by a real moth taped into Harvard’s 1947 logbook (“first actual case of bug being found”)! Replacing moving metal arms with solid-state MOSFET transistors shrunk room-sized calculators onto a fingernail.',
    contextWhyItMatters:
      'Every modern smartphone chip packs billions of MOSFET transistors—each acting as a tiny voltage-controlled switch with zero moving parts.',
    basicsPlainLanguage:
      'Picture an N-type MOSFET as a spring-closed water valve with three legs: Gate (the control knob), Drain, and Source. When Gate sits LOW (`0 V`), the channel between Drain and Source is an OPEN switch—blocking current. Raise Gate HIGH (`3.3 V`), and an electric field instantly opens a conductive channel so current flows cleanly— letting one electrical signal flip another switch Billions of times per second!',
    foundationalPrinciples: [
      {
        title: 'Voltage on the Gate Controls the Drain-Source Path',
        explanation:
          'A tiny electrical charge on the insulated Gate turns the main path ON or OFF without human fingers or moving gears.',
      },
      {
        title: 'N-Type Pulls Down When High, Complementary P-Type Pulls Up',
        explanation:
          'CMOS pairs an N-type switch to Ground with a P-type switch to Supply so outputs drive briskly both LOW and HIGH.',
      },
      {
        title: 'Electronic Switching Enables Cascaded Logic Chains',
        explanation:
          'Because a transistor’s output is itself a voltage, one transistor’s output can directly drive the Gate of the next!',
      },
    ],
    storyResolution:
      'With zero moving parts to wear out, silent silicon transistors unlock switching speeds a million times faster than any mechanical click.',
  },
  'ce-c-1-6': {
    storyTitle: 'How Turning a Switch ON Pulls the Output Wire DOWN to Zero',
    storyHook:
      'Wire a top pull-up resistor to `3.3 V`, an N-MOSFET switch on the bottom to `0 V` Ground, and tap `V_out` right between them. Counterintuitively, setting `Input = HIGH` turns the bottom transistor ON, yanking `V_out` straight down to `LOW (0 V)`! Congratulations—you just built a working NOT gate (inverter) from one transistor.',
    contextWhyItMatters:
      'The inverter is the fundamental building block of digital electronics, illustrating pull-up vs pull-down tug-of-war and Signal Regeneration.',
    basicsPlainLanguage:
      'Watch the two states of that midpoint wire `V_out`: when `Input = 0`, the bottom transistor switch is OPEN (infinite resistance), so zero current flows and the top pull-up resistor gently lifts `V_out` all the way to `3.3 V (1)`. When `Input = 1`, the bottom transistor snaps CLOSED (`~1 Ω` shortcut to Ground), effortlessly winning the tug-of-war against the `10 kΩ` pull-up and pulling `V_out` down near `0 V (0)`!',
    foundationalPrinciples: [
      {
        title: 'Open Pull-Down Lets Pull-Up Float Output High',
        explanation:
          'With no path to Ground, zero drop occurs across the top resistor, holding `V_out` cleanly at Logic `1`.',
      },
      {
        title: 'Closed Low-Resistance Switch Wins Against High Pull-Up',
        explanation:
          'By voltage division, `1 Ω` over `10,001 Ω` pulls `V_out` below `0.001 V`—deep inside Logic `0`.',
      },
      {
        title: 'CMOS Replaces the Resistor With an Opposite P-Switch',
        explanation:
          'Swapping the fixed resistor for a P-MOSFET that opens when N closes eliminates steady-state current waste!',
      },
    ],
    storyResolution:
      'That simple pull-up versus pull-down tug-of-war flips `0 ↔ 1` cleanly—turning raw transistors into our very first logic gate.',
  },
  'ce-c-1-7': {
    storyTitle: 'Two Switches in a Hallway vs Two Doors Side by Side',
    storyHook:
      'Put two transistor switches in SERIES along one hallway to Ground: BOTH guards must open their doors to pull the output wire down to `0`—forming a NAND gate! Put those same two switches in PARALLEL side-by-side to Ground: EITHER guard opening pulls the output down to `0`—forming a NOR gate!',
    contextWhyItMatters:
      'In real CMOS silicon, NAND and NOR are actually simpler, smaller, and faster than AND and OR—making NAND the physical workhorse of microchips.',
    basicsPlainLanguage:
      'Remember our inverter rule: pulling the output wire down to Ground outputs `0`! Two N-transistors in SERIES pull down to `0` only when `A = 1 AND B = 1`, so `Out = NOT(A AND B) = NAND`. Two N-transistors in PARALLEL pull down to `0` whenever `A = 1 OR B = 1`, so `Out = NOT(A OR B) = NOR`. Attach a NOT gate afterward whenever you want plain AND or OR!',
    foundationalPrinciples: [
      {
        title: 'Series Switches Compute AND on the Pull-Down Path',
        explanation:
          'Current reaches Ground only if Switch A AND Switch B are simultaneously closed, naturally inverting into NAND.',
      },
      {
        title: 'Parallel Switches Compute OR on the Pull-Down Path',
        explanation:
          'Any single closed parallel branch creates a shortcut to Ground, naturally inverting into NOR.',
      },
      {
        title: 'NAND and NOR Are Native First-Class Silicon Gates',
        explanation:
          'A CMOS NAND gate needs just 4 transistors whereas a CMOS AND gate actually builds a 4-transistor NAND plus a 2-transistor NOT!',
      },
    ],
    storyResolution:
      'Series and parallel transistor paths bridge physics to Boolean algebra—completing your climb from raw voltage wires up to logic gates!',
  },
  'ce-c-2-1': {
    storyTitle: 'Reading Eight Glowing Bus Wires as One Number',
    storyHook:
      'Hook an 8-channel logic analyzer onto a CPU data bus and see eight wires glowing `HIGH LOW HIGH LOW LOW HIGH HIGH LOW`. Without agreed bit positions—which wire is the `128`s column (MSB) and which is the `1`s column (LSB)?—two engineers reading the exact same cable decode two completely different numbers!',
    contextWhyItMatters:
      'Mapping physical wire bundles `[b₇…b₀]` onto powers of two connects circuit voltages directly to integer values, sensor counts, and memory addresses.',
    basicsPlainLanguage:
      'Arrange `N` wires side by side from Most Significant Bit (`b_{N-1}`, weight `2^{N-1}`) on the left down to Least Significant Bit (`b₀`, weight `2⁰ = 1`) on the right. Every `HIGH (1)` wire contributes its column power of two; every `LOW (0)` wire contributes zero. Flipping just the single leftmost MSB wire changes an 8-bit bus by `128`, whereas flipping the rightmost LSB nudges it by `1`!',
    foundationalPrinciples: [
      {
        title: 'MSB Sets Coarse Scale, LSB Sets Unit Parity',
        explanation:
          'Bit `b₀` alone decides whether an unsigned integer is odd (`1`) or even (`0`), while `b₇` contributes `+128`.',
      },
      {
        title: 'N Parallel Wires Carry `2ᴺ` Distinct Patterns',
        explanation:
          '4 wires represent `0..15` (`16` states); 8 wires (1 byte) represent `0..255` (`256` states); 16 wires reach `65,535`.',
      },
      {
        title: 'All-Ones Equals One Less Than the Next Power of Two',
        explanation:
          '`11111111₂` never needs long addition—it always equals `2⁸ − 1 = 255` because adding `+1` rolls cleanly to `256`.',
      },
    ],
    storyResolution:
      'Once MSB and LSB weights are labeled, eight parallel copper traces stop looking like blinkenlights and read as clear numbers.',
  },
  'ce-c-2-2': {
    storyTitle: 'Why Engineers Write `0xFF` Instead of Counting Eight Ones in a Row',
    storyHook:
      'Stare at a 32-bit memory address `11011010011111110000110010100101` during a late-night hardware debug session and try dictating it aloud to a lab partner without dropping a `1`! Grouping every 4 bits into a single base-16 hexadecimal digit shrinks 32 blurry bits into `0xDA7F0CA5`—crisp, compact, and error-free.',
    contextWhyItMatters:
      'Memory dumps, MAC network addresses, CSS color codes (`#D95826`), and machine-code opcodes all use hexadecimal because `16 = 2⁴` aligns on exact 4-bit nibbles.',
    basicsPlainLanguage:
      'Decimal doesn’t line up cleanly with binary (`10` is not a power of `2`), but `16 = 2⁴` fits FOUR bits per hex digit with zero spillover! Hex uses `0–9` for zero through nine, and `A, B, C, D, E, F` for `10, 11, 12, 13, 14, 15` (`1111₂ = F`). Best of all, you NEVER need whole-number division to convert binary ↔ hex: just slice bits into 4-bit nibbles from the right and translate each nibble independently!',
    foundationalPrinciples: [
      {
        title: 'One Hex Digit Equals Exactly One Four-Bit Nibble',
        explanation:
          'Two hex digits (`0x00` to `0xFF`) always describe exactly 1 eight-bit byte—no more, no less.',
      },
      {
        title: 'Letters A Through F Stand for 10 Through 15',
        explanation:
          'Memorizing three anchors—`A = 10 (1010₂)`, `C = 12 (1100₂)`, `F = 15 (1111₂)`—lets you read any nibble in a split second.',
      },
      {
        title: 'Hex Changes Human Display Only, Never Silicon Bits',
        explanation:
          'Inside the chip, `255`, `0b11111111`, and `0xFF` turn on the exact same eight high wires.',
      },
    ],
    storyResolution:
      'Chunking `1111_0000₂` straight into `0xF0` saves your eyes and makes reading raw hardware registers effortless.',
  },
  'ce-c-2-3': {
    storyTitle: 'Rolling a Car Odometer Backward One Mile Past `0000`',
    storyHook:
      'Roll a 4-digit mechanical counter backward 1 click from `0000`: it wraps to `9999`! Notice something magical: add `0003 + 9999` on that 4-digit wheel and the overflow `1` drops off the left edge, leaving `0002`—meaning `9999` naturally behaved like `-1`! Hardware engineers use that exact binary wrap-around—Two’s Complement—so CPUs don’t need a separate subtractor.',
    contextWhyItMatters:
      'Fixed-width signed integers (`int8`, `int32`) in C, Rust, Java, and every CPU ALU use Two’s Complement to represent negative numbers with zero duplicate `-0` waste.',
    basicsPlainLanguage:
      'With 4 unsigned bits you count `0..15`. In 4-bit TWO’S COMPLEMENT, keep `0..7` (`0000..0111`) positive, and give the leftmost bit NEGATIVE weight (`−8` instead of `+8`!), covering `−8` (`1000`) up to `+7` (`0111`). Shortcut to negate any number: flip all bits (`0↔1`) and add `1`! Why does everyone love it? Because `+3 + (−1)` is `0011 + 1111 = (1)0010 = +2` using the EXACT same unsigned adder!',
    foundationalPrinciples: [
      {
        title: 'Sign Bit Carries Negative Place Weight `−2ᴺ⁻¹`',
        explanation:
          'In 8-bit two’s complement, `11111111₂` equals `−128 + 64 + … + 1 = −1`, giving an asymmetric range `−128..+127`.',
      },
      {
        title: 'Invert All Bits Plus One Negates Cleanly',
        explanation:
          'Because `x + (~x) = 1111₂ = −1`, adding `1` gives `x + (~x + 1) = 0`, proving `~x + 1` is the exact additive inverse `−x`.',
      },
      {
        title: 'One Hardware Adder Handles Both Positive and Negative',
        explanation:
          'Unlike naive sign-magnitude (which had both `+0` and `−0`), two’s complement adds signed values with zero special sign gates.',
      },
    ],
    storyResolution:
      'Letting `1111₂` act as `−1` via odometer wrap-around means every CPU subtracts using the exact adder it already built.',
  },
  'ce-c-2-4': {
    storyTitle: 'Exhaustively Proving a Circuit Across Every Possible Universe',
    storyHook:
      'In software, testing `add(x, y)` on every 64-bit pair would take centuries. On a 3-input combinational gate network, though, there are only `2³ = 8` possible input patterns in the entire universe—so an 8-row truth table proves 100% mathematically how the circuit behaves under every condition!',
    contextWhyItMatters:
      'AND, OR, NOT, and truth tables form the exact specification language for digital hardware, FPGA logic, and safety interlocks.',
    basicsPlainLanguage:
      'Count rows systematically in binary (`000, 001, 010, …, 111`) so you never miss a case! Evaluate multi-gate diagrams from left (inputs) to right (output) one wire at a time: `AND` outputs `1` only if all its inputs are `1` (multiplication-like); `OR` outputs `1` if at least one input is `1`; and `NOT` flips a wire’s state. Two circuits with identical output columns across all rows are logically equivalent!',
    foundationalPrinciples: [
      {
        title: '`N` Inputs Produce Exactly `2ᴺ` Truth-Table Rows',
        explanation:
          'Counting inputs in binary order guarantees every combination appears once without omissions.',
      },
      {
        title: 'Intermediate Wire Columns Eliminate Mental Tangles',
        explanation:
          'Labeling internal wires `w₁ = A AND B` before computing `Out = w₁ OR (NOT C)` makes multi-gate tracing foolproof.',
      },
      {
        title: 'Identical Truth Columns Prove Circuit Equivalence',
        explanation:
          'De Morgan’s laws—`NOT(A AND B) ≡ (NOT A) OR (NOT B)`—let engineers swap gate types without changing behavior.',
      },
    ],
    storyResolution:
      'Filling out those `2ᴺ` rows gives hardware designers something software rarely enjoys: complete, airtight proof before etching silicon.',
  },
  'ce-c-2-5': {
    storyTitle: 'Two Staircase Switches Controlling One Upstairs Hall Light',
    storyHook:
      'Stand at the bottom of your stairs: flipping the downstairs switch toggles the hall light ON or OFF, AND flipping the upstairs switch ALSO toggles that exact same light! Neither `AND` nor `OR` works here—that everyday hallway puzzle is literally an Exclusive-OR (`XOR`) gate on your wall!',
    contextWhyItMatters:
      'XOR is the secret weapon of digital engineering—simultaneously acting as a difference detector, controllable inverter, parity error checker, cipher mixer, and binary sum bit.',
    basicsPlainLanguage:
      'Inclusive `OR` says “one or the other OR BOTH.” Exclusive `XOR` (`A ⊕ B`) says “one or the other, NOT BOTH!”—outputting `1` when `A` and `B` DIFFER (`0⊕1=1`, `1⊕0=1`) and `0` when they MATCH (`0⊕0=0`, `1⊕1=0`). Even cooler: hold control wire `C = 0` and `A ⊕ 0 = A` passes `A` straight through; flip `C = 1` and `A ⊕ 1 = NOT A` inverts `A` on command!',
    foundationalPrinciples: [
      {
        title: 'XOR Detects Inequality and Odd Parity',
        explanation:
          '`A ⊕ B = 1` whenever the two bits disagree—and chaining `XOR` across a byte outputs `1` whenever an odd number of `1`s is present.',
      },
      {
        title: 'Controllable Inverter Unifies Add and Subtract',
        explanation:
          'Feeding `Sub = 1` into `B ⊕ Sub` flips every bit of `B` automatically whenever an ALU switches from addition to subtraction!',
      },
      {
        title: 'XORing Twice With the Same Key Restores Original Bits',
        explanation:
          'Because `(M ⊕ K) ⊕ K = M ⊕ (K ⊕ K) = M ⊕ 0 = M`, XOR drives stream ciphers and RAID parity recovery.',
      },
    ],
    storyResolution:
      'From hallway light switches to ALU subtractors and cryptographic streams, `XOR` packs five hardware superpowers into one 4-row gate.',
  },
  'ce-c-2-6': {
    storyTitle: 'How Apollo’s Moon Guidance Computer Was Built From One Single Gate Type',
    storyHook:
      'When MIT engineers designed the Apollo Guidance Computer that landed astronauts on the Moon in 1969, they didn’t stock ten different chip varieties that could each fail in different ways—they built the ENTIRE computer out of thousands of identical 3-input NOR gates! How can one single gate type build NOT, AND, OR, XOR, adders, and memory?',
    contextWhyItMatters:
      'Functional completeness (“universal gates” NAND and NOR) explains why modern flash memory (“NAND Flash”!) and standard-cell ASICs manufacture uniform arrays of one gate.',
    basicsPlainLanguage:
      'Plain `AND` and `OR` alone can NEVER invert `1 → 0`, so they aren’t universal. Take `NAND`, though: tie both inputs together (`A NAND A`) and you immediately get `NOT A`! Feed `A NAND B` into that NAND-inverter and double negation cancels out to give `A AND B`! Invert `A` and `B` first before feeding a NAND and De Morgan’s law gives `A OR B`! Once you have NOT, AND, and OR, you can build any circuit imaginable.',
    foundationalPrinciples: [
      {
        title: 'Tying Inputs Together Turns NAND Into NOT',
        explanation:
          'Since `1 AND 1 = 1` and `0 AND 0 = 0`, `NOT(A AND A)` equals `NOT A` using a single 2-input NAND.',
      },
      {
        title: 'De Morgan’s Law Builds OR From Three NANDs',
        explanation:
          '`(NOT A) NAND (NOT B) = NOT((NOT A) AND (NOT B)) = A OR B`—turning inverted inputs into clean inclusive OR.',
      },
      {
        title: 'Uniform Silicon Cells Simplify Chip Manufacturing',
        explanation:
          'Perfecting and mass-repeating one tiny CMOS NAND cell across billions of sites maximizes yield and reliability.',
      },
    ],
    storyResolution:
      'One humble four-transistor NAND brick—wired to itself in three patterns—is rich enough to construct an entire spacecraft computer.',
  },
  'ce-c-2-7': {
    storyTitle: 'Diagnosing a Sealed Mystery Chip in Two Clever Probes',
    storyHook:
      'A technician hands you a black 2-input logic chip whose painted part label rubbed off—it could be `AND`, `OR`, `XOR`, `NAND`, or `NOR`—and your test rig charges battery budget for every probe vector you apply. Instead of blindly testing all 4 rows (`00, 01, 10, 11`), which first input slices the suspect list cleanest?',
    contextWhyItMatters:
      'Diagnostic test-vector selection is how factory wafer testers verify billions of chips per day in milliseconds and how engineers isolate board faults.',
    basicsPlainLanguage:
      'Look at what each input vector distinguishes across `(AND, OR, XOR, NAND, NOR)`: probing `00` immediately splits positive-default gates (`0, 0, 0`) from inverted-zero gates (`NAND=1, NOR=1`)! Next probe `11` (`1, 1, 0` vs `0, 0`), and `01` separates `AND (0)` from `OR/XOR (1)`! Choosing the probe whose `0` vs `1` outcomes split remaining suspects most evenly minimizes total measurements.',
    foundationalPrinciples: [
      {
        title: 'Pick Probes That Partition Remaining Suspects Evenly',
        explanation:
          'Just like binary search, an input where half the candidate gates output `0` and half output `1` yields maximum diagnostic info.',
      },
      {
        title: 'Symmetric Gates Give Zero New Clues Between `01` and `10`',
        explanation:
          'Because standard 2-input gates are symmetric, testing `10` right after `01` repeats the exact same signature unless hunting a stuck pin.',
      },
      {
        title: 'Stuck-At Faults Show Up on Opposite-Value Tests',
        explanation:
          'To prove a wire isn’t shorted permanently to `0`, drive a pattern guaranteed to force that wire to `1` and observe the output.',
      },
    ],
    storyResolution:
      'Three targeted probes—`00`, `11`, and `01`—unmask all five 2-input gates cleanly without a single wasted measurement.',
  },
  'ce-c-2-8': {
    storyTitle: 'Turning Any English Rulebook Straight Into Gate Schematic',
    storyHook:
      'Suppose a greenhouse fan must turn ON whenever “(Temp High AND Window Closed) OR Manual Override = 1.” Does designing a custom circuit require waiting for a flash of artistic inspiration? Never! Sum-of-Products synthesis turns ANY truth table mechanically into a working two-level gate circuit.',
    contextWhyItMatters:
      'Canonical truth-table synthesis is the foundation of hardware description compilers (Verilog/VHDL) that automatically turn human rules into millions of gates.',
    basicsPlainLanguage:
      'Follow a foolproof 3-step recipe on any truth table: (1) circle ONLY the rows where the desired output is `1`; (2) for each circled row, write an `AND` term (“minterm”) that turns ON for that exact row by leaving `1`-inputs plain and putting `NOT` on `0`-inputs (e.g., row `A=1, B=0` becomes `A · B̄`); (3) join all those row detectors together into one big `OR` gate! Afterward, merge neighbor terms (`AB + AB̄ = A`) to trim extra gates.',
    foundationalPrinciples: [
      {
        title: 'One AND Detector per Output-One Row',
        explanation:
          'Inverting the `0` variables in a row creates an AND term that fires `1` on that exact input row and `0` on every other row.',
      },
      {
        title: 'OR Combines All Winning Rows Into One Output',
        explanation:
          'Because at most one minterm fires at a time, ORing them together reproduces every `1` in the truth table faithfully.',
      },
      {
        title: 'Boolean Simplification Cuts Area and Power',
        explanation:
          'Combining `A·B + A·(NOT B)` into plain `A` drops three gates down to a single wire while preserving identical behavior.',
      },
    ],
    storyResolution:
      'That mechanical `truth table → minterms → OR → simplify` pipeline guarantees you can turn any specification into working logic gates on demand.',
  },
  'ce-c-3-1': {
    storyTitle: 'A Railroad Track Switch for Digital Wires',
    storyHook:
      'Inside a CPU, the ALU might compute `A + B`, `A AND B`, and `A XOR B` all at the exact same instant—so how does ONLY the chosen instruction’s result reach the destination register without wires fighting each other? A MULTIPLEXER (`MUX`) acts like an electronic railroad switch controlled by a selector wire!',
    contextWhyItMatters:
      'Multiplexers steer operands, select ALU results, choose `PC + 1` vs jump targets, and implement lookup tables inside FPGAs.',
    basicsPlainLanguage:
      'A 2-to-1 MUX takes two data inputs (`D₀`, `D₁`), one select wire (`S`), and outputs `Y`: when `S = 0`, `Y` connects to `D₀`; when `S = 1`, `Y` connects to `D₁`! Under the hood it’s just three gates: `Y = (NOT S · D₀) OR (S · D₁)`. Scale up to `K` select bits and a `2ᴷ`-to-1 MUX picks cleanly among `4`, `8`, or `16` multi-bit buses at once!',
    foundationalPrinciples: [
      {
        title: 'Select Bits Address `2ᴷ` Input Channels',
        explanation:
          '1 select bit picks between 2 inputs; 2 select bits (`00..11`) steer among 4 inputs; 3 select bits steer among 8.',
      },
      {
        title: 'AND-Mask Plus OR Prevents Bus Collisions',
        explanation:
          'Zeroing out unselected channels via `AND 0` ensures two drivers never short `3.3 V` directly against `0 V` on one shared wire.',
      },
      {
        title: 'Bus-Wide MUXes Switch Whole Bytes in Lockstep',
        explanation:
          'Eight parallel 2-to-1 MUXes sharing one `S` line steer an entire 8-bit register bus in a single gate delay.',
      },
    ],
    storyResolution:
      'Whenever a CPU chooses between two paths—branch taken or not, register or immediate—a multiplexer throws the track switch.',
  },
  'ce-c-3-2': {
    storyTitle: 'Dialing One Apartment Buzzer Out of Two Hundred Fifty-Six',
    storyHook:
      'Walk up to an apartment intercom and punch `010` (apartment #2): out of eight apartments in the building, ONLY apartment #2’s bell rings while the other seven stay silent (`00100000`)! In hardware, that address-to-one-hot translator is a DECODER—and no memory chip could find a byte without one.',
    contextWhyItMatters:
      'Decoders wake up the exact addressed word line in RAM, enable the destination register in a register file, and decode CPU opcodes into control signals.',
    basicsPlainLanguage:
      'A `K`-to-`2ᴷ` decoder takes a compact `K`-bit binary number on its input and drives EXACTLY ONE of its `2ᴷ` output wires HIGH (“one-hot” encoding), keeping all other `2ᴷ − 1` outputs LOW! Add an `Enable` pin (`EN`): when `EN = 0`, ALL outputs stay quietly `0`—so you don’t accidentally overwrite a register during clock steps when writing is disabled!',
    foundationalPrinciples: [
      {
        title: 'Binary In Produces One-Hot Out',
        explanation:
          '3 address wires select among `2³ = 8` distinct lines; 10 address wires wake 1 row out of `1,024`.',
      },
      {
        title: 'Enable Pin Gates When Selection Takes Effect',
        explanation:
          'ANDing `RegWrite` into the decoder’s Enable ensures registers update ONLY during instructions meant to write.',
      },
      {
        title: 'Decoders and MUXes Are Complementary Twins',
        explanation:
          'A decoder activates 1 destination out of `2ᴷ` to write to; a MUX funnels 1 source out of `2ᴷ` to read from.',
      },
    ],
    storyResolution:
      'Pairing a decoder on write lines with a MUX on read lines gives us the exact addressing skeleton of RAM and CPU register files.',
  },
  'ce-c-3-3': {
    storyTitle: 'Why `1 + 1` Needs Two Output Wires Instead of One',
    storyHook:
      'Try building a 1-bit adder with just a single output wire: `0+0=0`, `0+1=1`, `1+0=1`, and then `1+1 = ???`—a single wire can only show `0` or `1`, never `2`! The instant we add a second wire for the `2`s place (`Carry`), `1 + 1` writes `10₂` cleanly and arithmetic comes alive.',
    contextWhyItMatters:
      'Inspecting the Half Adder up close shows how multi-output combinational blocks compute two distinct Boolean functions from shared inputs simultaneously.',
    basicsPlainLanguage:
      'Feed single bits `A` and `B` into two gates side by side: `Sum = A ⊕ B` (ones column, weight `1`) and `Carry = A · B` (twos column, weight `2`). Notice that the numeric equation `2·Carry + Sum = A + B` holds across ALL FOUR rows (`0, 1, 1, 2`)! Its only limitation? It has no third input pin for an incoming carry from a column to its right—setting up the Full Adder next.',
    foundationalPrinciples: [
      {
        title: 'Weighted Outputs Satisfy `2·Carry + Sum = A + B`',
        explanation:
          'Checking arithmetic weights verifies that two Boolean wires represent exact integer sums `0, 1, 1, 2`.',
      },
      {
        title: 'Shared Inputs Fan Out to Parallel Gates',
        explanation:
          'Wires `A` and `B` split cleanly into both the `XOR` and `AND` inputs so Sum and Carry compute at the exact same instant.',
      },
      {
        title: 'Rightmost Bit Column Needs Zero Incoming Carry',
        explanation:
          'Column 0 has no lower column to receive a carry from, making a Half Adder sufficient for bit 0 of unsigned addition.',
      },
    ],
    storyResolution:
      'Understanding why the Half Adder shines on column 0—and lacks a `C_in` pin for column 1—leads straight to chaining multi-bit adders.',
  },
  'ce-c-3-4': {
    storyTitle: 'Passing the Baton Across Multi-Digit Binary Columns',
    storyHook:
      'Add `011 + 001` in binary: column 0 computes `1 + 1 = 0` carry `1`; now column 1 must add THREE bits at once—`A₁ (1) + B₁ (0) + C_in (1)`! A Half Adder only has two front doors, so engineers snap two Half Adders and an OR gate together to build the universal column brick: the FULL ADDER.',
    contextWhyItMatters:
      'Once you have one 1-bit Full Adder, you can snap 8, 32, or 64 of them side-by-side like LEGO bricks to add numbers of any width!',
    basicsPlainLanguage:
      'A Full Adder counts how many of its THREE 1-bit inputs (`A, B, C_in`) equal `1` (total `0, 1, 2, or 3`): `Sum = A ⊕ B ⊕ C_in` turns ON for odd counts (`1` or `3`), while `C_out` turns ON whenever AT LEAST TWO inputs are `1` (`2` or `3`—a majority vote!). Snap two Half Adders in sequence (`A+B` first, then `+ C_in` second) and OR their two carries together—done!',
    foundationalPrinciples: [
      {
        title: 'Sum Computes 3-Bit Odd Parity (`A ⊕ B ⊕ C_in`)',
        explanation:
          'Totals `1` (`01₂`) and `3` (`11₂`) both have a `1` in the ones place, captured cleanly by chained XOR.',
      },
      {
        title: 'Carry-Out Acts as a Two-of-Three Majority Gate',
        explanation:
          'Whenever two or all three inputs are `1`, total ≥ 2 (`10₂` or `11₂`), asserting `C_out = 1` for the next column left.',
      },
      {
        title: 'Modular Composition Builds Bigger Bricks From Smaller Ones',
        explanation:
          'Instead of designing a giant 8-bit truth table (`65,536` rows!), chaining 1-bit Full Adders scales linearly with bit width.',
      },
    ],
    storyResolution:
      'That 3-input Full Adder brick turns multi-bit addition from an exponential nightmare into a simple daisy-chain of identical cells.',
  },
  'ce-c-3-5': {
    storyTitle: 'Adding `3 + 1` on Two Wires and Watching the `4` Fall Off a Cliff',
    storyHook:
      'Chain two Full Adders to build a 2-bit unsigned adder (`max = 3`) and feed in `3 + 1` (`11₂ + 01₂`): the two Sum LEDs go pitch dark (`00₂ = 0`) while the final `Carry_out` wire lights up! Ignore that overflow wire in software and adding `+1` to your rocket’s speed suddenly resets speed to ZERO!',
    contextWhyItMatters:
      'Arithmetic overflow bugs have crashed real rockets (Ariane 5, 1996) and opened security vulnerabilities; CPU hardware sets separate Carry (`C`) and signed Overflow (`V`) flags to catch both.',
    basicsPlainLanguage:
      'Fixed `N`-bit registers hold only the lowest `N` sum bits (`mod 2ᴺ`). Hardware tracks TWO distinct overflow alarms because unsigned and signed math interpret the top bit differently! UNSIGNED overflow (`Carry` flag `C = 1`) happens whenever `C_out` spills past the top bit (`255 + 1 → 0`). SIGNED two’s-complement overflow (`V = 1`) happens ONLY when two same-sign numbers add to produce the OPPOSITE sign (`+7 + +1 = 0111 + 0001 = 1000₂ = −8`)!',
    foundationalPrinciples: [
      {
        title: 'Fixed Bit Widths Wrap Modulo `2ᴺ`',
        explanation:
          'A 4-bit unsigned bus drops the `16`s bit, turning `15 + 2 = 17` into `17 mod 16 = 1` alongside `Carry = 1`.',
      },
      {
        title: 'Unsigned Overflow Watches Carry-Out, Signed Watches Sign Flip',
        explanation:
          'Adding `−1 + 1` (`1111 + 0001 = (1)0000 = 0`) sets `Carry = 1` yet has ZERO signed overflow (`V = 0`)—proving `C` and `V` differ!',
      },
      {
        title: 'Opposite-Sign Signed Addition Can Never Overflow',
        explanation:
          'Adding a positive and a negative always lands safely between the two operands, never exceeding signed range.',
      },
    ],
    storyResolution:
      'Watching `C` for unsigned math and `V` for signed sign-flips ensures overflow never silently corrupts a calculation.',
  },
  'ce-c-3-6': {
    storyTitle: 'Getting Subtraction for Free Out of an Adder Plus Four XOR Gates',
    storyHook:
      'Early chip designers wondered if they had to spend double the silicon area building a separate 32-bit subtractor beside their 32-bit adder. Then someone smiled: since `A − B = A + (~B + 1)`, wire `XOR` gates onto `B` AND feed the `Sub` control pin straight into the rightmost Full Adder’s `C_in` pin—and ONE circuit does both!',
    contextWhyItMatters:
      'This `B ⊕ Sub` + `C_in = Sub` trick is one of the most elegant, universal hardware optimizations inside every microprocessor ever made.',
    basicsPlainLanguage:
      'Trace both settings of the single `Sub` control wire! When `Sub = 0` (ADD mode): `B ⊕ 0 = B` passes `B` unchanged and `C_in = 0`, so the adder computes `A + B + 0 = A + B`. Flip `Sub = 1` (SUBTRACT mode): `B ⊕ 1 = ~B` inverts every bit of `B` AND `C_in = 1` injects the `+ 1` for free into column 0, computing `A + ~B + 1 = A − B` in the exact same hardware!',
    foundationalPrinciples: [
      {
        title: 'Unused `C_in` on Bit Zero Supplies the Free `+ 1`',
        explanation:
          'Instead of building a second adder just to compute `~B + 1`, feeding `Sub = 1` into `C₀` completes two’s-complement negation instantly.',
      },
      {
        title: 'XOR Array Toggles Pass-Through vs Bitwise Invert',
        explanation:
          'Four XOR gates on a 4-bit `B` bus switch cleanly between `+ B` (`Sub = 0`) and `+ ~B` (`Sub = 1`).',
      },
      {
        title: 'Subtraction Powers Hardware Comparisons (`A < B`)',
        explanation:
          'CPUs evaluate `if A == B` and `if A < B` simply by running `A − B` and inspecting the Zero and Sign/Overflow flags!',
      },
    ],
    storyResolution:
      'Four tiny XOR gates and one clever wire to `C_in` cut arithmetic silicon nearly in half while giving us hardware comparisons too.',
  },
  'ce-c-3-7': {
    storyTitle: 'Inside the CPU’s Calculator Engine: The Arithmetic Logic Unit',
    storyHook:
      'Every clock cycle, a processor might add two pointers, mask bits with `AND`, toggle flags with `XOR`, or subtract to test a loop counter. How do all those operations live inside one neat triangle symbol on a CPU diagram? Meet the ALU: parallel functional units feeding one shared output MUX!',
    contextWhyItMatters:
      'Assembling a 4-bit ALU unites everything from Modules 2 and 3—bitwise gates, add/subtract hardware, multiplexers, and status flags—into the computational heart of a processor.',
    basicsPlainLanguage:
      'Feed buses `A` and `B` into your Add/Sub block, bitwise `AND` block, `OR` block, and `XOR` block all in parallel! A 2-or-3-bit `ALUOp` control code drives an output MUX that selects WHICH result goes onto the `Result` bus. Alongside `Result`, simple flag gates report `Zero` (`Result == 0000`, a big NOR gate!), `Negative` (top sign bit `Result[3]`), `Carry`, and `Overflow`.',
    foundationalPrinciples: [
      {
        title: 'Compute Parallel Candidates, Select One via `ALUOp`',
        explanation:
          'Combinational blocks evaluate together; the output MUX cleanly steers the requested operation’s answer onto the bus.',
      },
      {
        title: 'NOR Across All Result Bits Generates the `Zero` Flag',
        explanation:
          '`Z = NOT(R₃ + R₂ + R₁ + R₀)` outputs `1` if and only if every single result bit is `0`—driving `BEQ` (`if a == b`) branches!',
      },
      {
        title: 'Pure Combinational ALUs Still Have Zero Memory',
        explanation:
          'Change `A` or `B` and `Result` changes nanoseconds later; holding answers across steps requires sequential registers next.',
      },
    ],
    storyResolution:
      'With `Result` and status flags `Z, N, C, V` working together, your combinational ALU is ready to compute and compare for a real CPU.',
  },
  'ce-c-3-8': {
    storyTitle: 'The Domino Speed Limit That Caps Gigahertz Clock Rates',
    storyHook:
      'Add `0111 + 0001` on a 4-bit ripple-carry adder in super-slow motion: bit 0’s carry takes `2 ns` to wake bit 1, which takes `2 ns` to wake bit 2, which takes `2 ns` to flip bit 3—so for the first `6 nanoseconds`, the output wires flash transient garbage numbers before settling on `1000`!',
    contextWhyItMatters:
      'Propagation delay along the longest gate chain (“critical path”) sets your processor’s maximum clock speed (`f_max`), and combinational amnesia explains why Module 4 must invent memory!',
    basicsPlainLanguage:
      'Real transistors charge tiny wire capacitances, so every gate takes a non-zero propagation delay `t_pd` to settle. A circuit’s speed is limited by its CRITICAL PATH—the slowest chain of dependent gates from any input to any output (like carry rippling across all `N` Full Adders). And notice: unplug the inputs from a combinational ALU and its output vanishes instantly—combinational circuits CANNOT remember!',
    foundationalPrinciples: [
      {
        title: 'Longest Gate Chain Sets Minimum Settling Time',
        explanation:
          'Parallel gates finish together, whereas chained series stages add delays (`N × t_carry`), capping safe clock frequency.',
      },
      {
        title: 'Transient Glitches Appear Before Signals Settle',
        explanation:
          'Reading a bus before critical-path delay finishes captures half-baked intermediate bits—why synchronous clocks wait first!',
      },
      {
        title: 'Memoryless Logic Cannot Count `x = x + 1` Alone',
        explanation:
          'Wiring an adder’s output straight back to its own input without a clocked latch races out of control instead of counting cleanly.',
      },
    ],
    storyResolution:
      'Seeing both ripple delay and combinational amnesia sets the stage for Module 4: feedback latches and edge-triggered clocks that freeze clean results in time.',
  },
  'ce-c-4-1': {
    storyTitle: 'Two Inverters Holding Hands to Remember a Bit Forever',
    storyHook:
      'How do you make forgetful logic gates REMEMBER whether a button was pressed ten minutes ago after your finger leaves the button? Wire two inverters (or two NOR/NAND gates) in a tiny circle so Gate 1’s output feeds Gate 2’s input and Gate 2’s output feeds Gate 1’s input—creating a bistable seesaw that locks onto `0` or `1` indefinitely!',
    contextWhyItMatters:
      'Cross-coupled feedback loops (SR latches and 6-transistor SRAM cells) are the physical basis of CPU caches, registers, and hardware state.',
    basicsPlainLanguage:
      'Follow the loop: if `Q = 1`, Inverter 1 outputs `0`, which makes Inverter 2 output `1` right back into `Q`—reinforcing `Q = 1` forever as long as power stays on! Swap the inverters for two cross-coupled NOR gates to add `Set (S)` and `Reset (R)` pushbuttons: pulsing `S = 1` tips the seesaw to `Q = 1`; returning `S = 0, R = 0` HOLDS `Q = 1` from memory; and pulsing `R = 1` clears `Q = 0`!',
    foundationalPrinciples: [
      {
        title: 'Positive Feedback Creates Two Stable Equilibrium States',
        explanation:
          'An even number of inversions around a loop locks steadily into either `(Q=1, Q̄=0)` or `(Q=0, Q̄=1)`.',
      },
      {
        title: 'Hold State `(S=0, R=0)` Proves Genuine Memory',
        explanation:
          'For identical inputs `S=0, R=0`, output `Q` can be `0` OR `1` depending on past history—the hallmark of sequential logic!',
      },
      {
        title: 'Avoid Forbidden `(S=1, R=1)` Simultaneous Commands',
        explanation:
          'Telling a latch to Set and Reset at once forces both outputs to `0` and triggers an unpredictable race if released together.',
      },
    ],
    storyResolution:
      'Closing one tiny feedback loop transforms forgetful gates into persistent 1-bit memory cells.',
  },
  'ce-c-4-2': {
    storyTitle: 'A Camera Shutter That Snaps Only on the Conductor’s Downbeat',
    storyHook:
      'If registers stayed transparent throughout an entire `HIGH` clock half-cycle, `x = x + 1` would race around the loop dozens of times during a single pulse! Instead, CPUs use EDGE-TRIGGERED D Flip-Flops—acting like a high-speed camera shutter that samples input `D` ONLY at the razor-thin instant the clock rises `0 → 1` (`↑`).',
    contextWhyItMatters:
      'Edge-triggered D flip-flops tame combinational glitches and feedback races, letting billions of transistors march in clean, discrete clock-tick steps.',
    basicsPlainLanguage:
      'A D Flip-Flop eliminates the forbidden `S=R=1` state by taking ONE data wire `D` plus a `CLK` wire: right at the rising clock edge (`↑`), whatever value (`0` or `1`) is sitting calmly on `D` gets copied onto output `Q`—and for the ENTIRE rest of the cycle (`CLK = 1`, falling edge, `CLK = 0`), `Q` ignores `D` completely! Just hold `D` steady for tiny Setup/Hold windows around the edge.',
    foundationalPrinciples: [
      {
        title: 'Sample on the Rising Edge, Hold Steady Everywhere Else',
        explanation:
          '`Q(next) = D` updates once per period at `CLK ↑`, blocking noisy mid-cycle ALU glitches from ever sneaking into state.',
      },
      {
        title: 'Break Continuous Loops Into Discrete Time Steps',
        explanation:
          'Putting a D flip-flop between `Q` and `Q + 1` ensures each clock tick advances the sum by EXACTLY `+1`, never racing.',
      },
      {
        title: 'Clock Period Must Exceed Logic Delay Plus Setup Time',
        explanation:
          '`T_clk ≥ t_clk-to-Q + t_logic + t_setup` guarantees new data arrives and stabilizes at `D` before the next shutter snap.',
      },
    ],
    storyResolution:
      'That rising-edge shutter turns messy continuous physics into crisp, step-by-step digital time.',
  },
  'ce-c-4-3': {
    storyTitle: 'Keeping `R1` Safe While `R2` Updates on Every Clock Tick',
    storyHook:
      'Inside a CPU, the crystal clock ticks nonstop 3 billion times a second on EVERY register simultaneously! If `R1` holds your loop limit `100` while ten other instructions run, how do you stop `R1` from overwriting `100` on the next clock edge WITHOUT dangerously gating the clock wire itself?',
    contextWhyItMatters:
      'Multi-bit registers with synchronous `Load Enable` MUXes are the architectural registers (`R0..R7`, `PC`, `IR`) holding all live variables inside a CPU.',
    basicsPlainLanguage:
      'Line up 8 D Flip-Flops side-by-side sharing one clean `CLK` wire to form an 8-bit REGISTER. In front of each flip-flop’s `D` input, place a 2-to-1 MUX controlled by `Load`: when `Load = 1`, the MUX feeds `Data_In` into `D` (capturing the new byte at `CLK ↑`); when `Load = 0`, the MUX recycles the register’s OWN current output `Q` back into `D`—cleanly re-saving its existing value on every tick!',
    foundationalPrinciples: [
      {
        title: 'Recycle `Q → D` via MUX Instead of Gating the Clock',
        explanation:
          'Putting logic gates on `CLK` adds dangerous clock skew; MUXing `Q` vs `In` keeps every flip-flop on one synchronous beat.',
      },
      {
        title: 'Parallel Bits Capture Whole Bytes Atomically',
        explanation:
          'All 8 or 64 bits snap together on the exact same rising edge, preventing half-old / half-new torn values.',
      },
      {
        title: 'Asynchronous Reset Forces a Known Power-On State',
        explanation:
          'A `Reset` line initializes `PC = 0x00` cleanly at startup rather than waking up in random power-on states.',
      },
    ],
    storyResolution:
      'One `Load`-controlled MUX in front of parallel D flip-flops gives software rock-solid registers that hold values until explicitly written.',
  },
  'ce-c-4-4': {
    storyTitle: 'How the Program Counter Steps Automatically From Line to Line',
    storyHook:
      'When your CPU runs instructions at addresses `0, 1, 2, 3…`, nobody sits inside pushing a button for each line—an N-bit BINARY COUNTER wires a register’s output through a `+ 1` incrementer right back to its own input, stepping forward one count on every rising clock edge!',
    contextWhyItMatters:
      'Binary counters drive the CPU Program Counter (`PC`), hardware millisecond timers, PWM motor controllers, and frequency dividers (watch crystals!).',
    basicsPlainLanguage:
      'Connect `NextCount = Count + 1` across an `N`-bit register: on consecutive clock ticks a 4-bit counter marches `0000 → 0001 → 0010 … → 1111 (15)`, and on the next tick ROLLS OVER cleanly back to `0000`! Look closely at the bit columns during counting: `b₀` toggles EVERY tick (`÷2` frequency), `b₁` toggles every 2 ticks (`÷4`), and `b₂` toggles every 4 ticks (`÷8`)—halving clock frequency automatically!',
    foundationalPrinciples: [
      {
        title: 'Register Plus Incrementer Steps Modulo `2ᴺ`',
        explanation:
          'Adding `+1` synchronously advances state once per rising clock edge and wraps `2ᴺ − 1 → 0` deterministically.',
      },
      {
        title: 'Each Higher Bit Divides Clock Frequency by Two',
        explanation:
          'A `32,768 Hz` (`2¹⁵ Hz`) quartz watch crystal divided through a 15-bit counter ticks the final bit at an exact `1 Hz` second!',
      },
      {
        title: 'Load Override Unlocks Jumps and Loops',
        explanation:
          'Adding a `Load` input lets a Program Counter march `PC + 1` normally OR jump immediately to `TargetAddr` on a branch.',
      },
    ],
    storyResolution:
      'With `+1` stepping and `Load` jump override, you have built the exact Program Counter that drives stored-program execution.',
  },
  'ce-c-4-5': {
    storyTitle: 'Why Random-Access Memory Reaches Address `#250` as Fast as `#0`',
    storyHook:
      'Rewinding an old magnetic tape to reach song #12 took thirty seconds of whirring spools (“sequential access”). In RAM (“Random-Access Memory”), feeding address `0xFA` into the address decoder wakes row `#250` in the exact same single nanosecond as row `#0`!',
    contextWhyItMatters:
      'Understanding address width (`2ᴬ` locations) × data width (`W` bits per location) explains memory capacity limits (like why 32-bit PCs maxed out at `4 GB` RAM!).',
    basicsPlainLanguage:
      'Picture RAM as a tall grid of `2ᴬ` numbered mail slots, each holding `W` bits (typically `W = 8` bits = 1 byte): `A` address wires feed a decoder to select ONE slot; when `WriteEnable = 0`, an output selector puts `Mem[Addr]` onto `DataOut` cleanly; when `WriteEnable = 1`, the next rising clock edge stores `DataIn` into `Mem[Addr]` while every other slot stays untouched!',
    foundationalPrinciples: [
      {
        title: '`A` Address Bits Index `2ᴬ` Locations (`Capacity = 2ᴬ × W`)',
        explanation:
          '10 address bits reach `1,024` (`1 KiB`) bytes; 20 reach `1 MiB`; 32 address bits reach `2³² = 4 GiB`.',
      },
      {
        title: 'Reads Observe Nondestructively, Writes Require Enable + Clock',
        explanation:
          'Reading `Mem[5]` copies its bits onto `DataOut` without erasing slot 5; writing mutates ONLY slot `Addr` when `WE = 1`.',
      },
      {
        title: 'Volatile RAM Needs Power, Non-Volatile Flash Persists',
        explanation:
          'SRAM/DRAM lose state when unplugged, whereas Flash/ROM keep boot code intact across power cycles.',
      },
    ],
    storyResolution:
      'Combining decoders, registers, and MUXes builds addressable RAM—giving our processor a spacious library for both data and code.',
  },
  'ce-c-4-6': {
    storyTitle: 'The Traffic Light Controller With Only Four Brain States',
    storyHook:
      'How does an intersection controller cycle `North-Green → North-Yellow → East-Green → East-Yellow` smoothly—and skip East if no car waits on the loop sensor—without a full operating system? It uses a 2-bit register and a handful of gates arranged as a FINITE STATE MACHINE (`FSM`)!',
    contextWhyItMatters:
      'FSMs are the control brains inside elevator controllers, network protocol parsers, vending machines, and multi-cycle CPU control units.',
    basicsPlainLanguage:
      'Every FSM splits cleanly into three parts: (1) a STATE REGISTER (`k` flip-flops remembering which named state we are in right now); (2) combinational NEXT-STATE LOGIC computing `NextState = f(State, Inputs)` ready for the next `CLK ↑`; and (3) combinational OUTPUT LOGIC driving lights or control wires `Outputs = g(State)`! Draw circles for states and labeled arrows for transitions, then encode states in binary.',
    foundationalPrinciples: [
      {
        title: 'Separate State Memory From Combinational Transition Logic',
        explanation:
          'Flip-flops hold current state; pure truth-table gates decide both next state and active control outputs.',
      },
      {
        title: '`k` Flip-Flops Encode Up to `2ᵏ` Distinct States',
        explanation:
          '4 traffic phases need just `2` flip-flops (`00, 01, 10, 11`); 8 CPU micro-steps need just `3` flip-flops.',
      },
      {
        title: 'Moore Outputs Depend Only on State for Glitch-Free Signals',
        explanation:
          'Tying outputs strictly to registered state (`Moore`) keeps control lines rock-steady between clock edges.',
      },
    ],
    storyResolution:
      'Once any step-by-step recipe can be drawn as bubbles and arrows, FSM synthesis turns recipes directly into synchronous silicon.',
  },
  'ce-c-4-7': {
    storyTitle: 'Workbench vs Warehouse Across the Street: Registers vs RAM',
    storyHook:
      'A carpenter keeps 8 favorite chisels right on her workbench (`1 second` reach) and 10,000 spare boards in a huge warehouse down the block (`5 minute` walk). Why doesn’t a CPU just build 16 gigabytes of ultra-fast registers right inside the ALU? Because physics forces an inescapable trade-off between SIZE and SPEED!',
    contextWhyItMatters:
      'Memory hierarchy (Registers → L1/L2 Cache → DRAM → SSD) shapes both CPU architecture (`LOAD`/`STORE` designs) and high-performance software.',
    basicsPlainLanguage:
      'Bigger memory arrays mean longer copper wires, heavier capacitance, and larger decoders—making giant RAM physically slower per access than a tiny 8-or-32-register file sitting millimeters from the ALU! So CPUs keep hot loop variables in fast REGISTERS (~0.3 ns), stage active blocks in SRAM caches (~1–4 ns), and hold gigabytes in dense 1-transistor-1-capacitor DRAM (~50 ns)—always respecting setup time on the slowest path.',
    foundationalPrinciples: [
      {
        title: 'Smaller and Closer Always Beats Huge and Distant on Latency',
        explanation:
          'Wire capacitance and decoder fan-out ensure no single technology can be simultaneously tiny-fast, multi-gigabyte, and cheap.',
      },
      {
        title: 'Locality Lets Small Caches Hit 95%+ at Register-Like Speed',
        explanation:
          'Programs reuse recent variables (temporal locality) and neighbor array slots (spatial locality), hiding slow DRAM latency.',
      },
      {
        title: 'Load-Store Discipline Keeps ALU Paths Fast',
        explanation:
          'Fetching operands from RAM into registers once, computing ten fast register ops, and storing back maximizes clock rate.',
      },
    ],
    storyResolution:
      'Pairing a nimble register file with spacious RAM sets every piece on the board to assemble a complete working processor in Module 5.',
  },
  'ce-c-5-1': {
    storyTitle: 'Rewiring Patch Cables for Days vs Loading a New Program in a Blink',
    storyHook:
      'To make the 1945 ENIAC calculate a new physics problem, operators spent DAYS unplugging hundreds of heavy patch cords by hand! Then the von Neumann stored-program breakthrough changed history: encode instructions themselves as ordinary BINARY NUMBERS in the exact same RAM that holds data—so changing the machine’s job is just loading new bytes!',
    contextWhyItMatters:
      'Stored-program encoding (`Opcode | Rd | Rs | Imm`) is why one smartphone chip can be a camera at 9:01, a synthesizer at 9:02, and a Python interpreter at 9:03.',
    basicsPlainLanguage:
      'Every machine instruction is just a fixed-width bit word split into clean bit-fields: e.g., top 4 bits = OPCODE (`0001 = ADD`, `0010 = SUB`, `0100 = LOAD`), next 2 bits = destination register `Rd`, and bottom bits = source register `Rs` or immediate constant! In memory, `0x19` looks identical to the integer `25`—only the fact that the Program Counter (`PC`) fetches it into the Instruction Register makes it execute as code!',
    foundationalPrinciples: [
      {
        title: 'Code and Data Are Identical Bits Until Fetched via `PC`',
        explanation:
          'This unity lets compilers output binary programs as ordinary data files that the OS then jumps into and executes!',
      },
      {
        title: 'Fixed Bit-Fields Let Simple Wires Slice Out Meaning',
        explanation:
          'Routing `IR[7:4]` to the Control Decoder and `IR[3:2]` to the Register MUX requires zero complex string parsing—just wire splits!',
      },
      {
        title: 'Assembly Mnemonics Map One-to-One Onto Machine Words',
        explanation:
          'Human-readable `ADD R1, R2` is simply a friendly nickname for the exact bit pattern `0001_01_10₂`.',
      },
    ],
    storyResolution:
      'Treating instructions as binary words in RAM unlocked general-purpose computing—turning fixed calculators into programmable computers.',
  },
  'ce-c-5-2': {
    storyTitle: 'Connecting Five Hardware Neighborhoods Into One Working Datapath',
    storyHook:
      'Look inside our CPU and you’ll recognize EVERY single part from earlier modules! Nothing mystical was added: a Program Counter (`PC`), Instruction Register (`IR`), Register File (`R0..R3`), `ALU`, and `RAM` connected by shared highways (buses) and steered by multiplexers.',
    contextWhyItMatters:
      'Tracing which MUX and which `WriteEnable` wire lights up for an instruction demystifies processor schematics completely.',
    basicsPlainLanguage:
      'Think of the DATAPATH as the highways and workshops where data moves (`PC` holds next instruction address, `IR` holds current instruction bits, `Register File` feeds operands `A` and `B` into the `ALU`, and `Writeback MUX` picks between ALU output vs RAM data), while the CONTROL UNIT acts as the traffic conductor reading `Opcode` bits and raising exact `MUX` select and `WriteEnable` wires!',
    foundationalPrinciples: [
      {
        title: 'Datapath Moves Bits, Control Unit Steers Switches',
        explanation:
          'Separating brawn (registers, ALU, RAM) from brain (opcode decoder) keeps CPU design modular and clean.',
      },
      {
        title: 'Multiplexers Prevent Multiple Sources Colliding on Buses',
        explanation:
          '`ALUSrc` picks Register `B` vs Immediate constant; `MemToReg` picks ALU result vs RAM read data for register writeback.',
      },
      {
        title: 'Only Enabled Destinations Capture State on the Clock Edge',
        explanation:
          'Even if ALU results sit on the writeback bus, RAM stays untouched unless `MemWrite = 1`, and registers stay safe unless `RegWrite = 1`.',
      },
    ],
    storyResolution:
      'Every block you built in Modules 2–4 snaps together on one clean blueprint—ready to step through live instructions.',
  },
  'ce-c-5-3': {
    storyTitle: 'The Three-Beat Heartbeat Running Three Billion Times a Second',
    storyHook:
      'Freeze time inside a running processor and step forward one micro-beat at a time: FETCH the instruction at `Mem[PC]` and bump `PC ← PC + 1`; DECODE its opcode fields and read source registers; EXECUTE in the ALU (or RAM) and WRITE BACK the result! Every app you have ever used is just that heartbeat repeating.',
    contextWhyItMatters:
      'Single-stepping Fetch–Decode–Execute (`F–D–E`) links assembly code directly to hardware bus waveforms and lays the foundation for CPU pipelining.',
    basicsPlainLanguage:
      'Watch `ADD R1, R2` travel through all beats: (1) FETCH sends `PC` to instruction memory, loads the machine word into `IR`, and computes `PC + 1`; (2) DECODE slices `IR` fields to read `R1` and `R2` onto the ALU’s `A` and `B` inputs while setting `ALUOp = ADD`; (3) EXECUTE/WRITEBACK computes `R1 + R2` and latches that sum back into `R1` on the rising clock edge!',
    foundationalPrinciples: [
      {
        title: '`PC ← PC + 1` Prepares the Next Sequential Line Automatically',
        explanation:
          'Incrementing `PC` during Fetch means straight-line programs flow forward with zero extra jump instructions.',
      },
      {
        title: 'Each Instruction Activates a Unique Subset of Control Wires',
        explanation:
          '`ADD` asserts `RegWrite=1, MemWrite=0`, whereas `STORE` asserts `MemWrite=1, RegWrite=0` on the exact same datapath!',
      },
      {
        title: 'Overlapping F–D–E Across Instructions Births Pipelining',
        explanation:
          'Like an assembly line washing, drying, and folding three loads at once, pipelining boosts throughput dramatically.',
      },
    ],
    storyResolution:
      'Stepping one instruction end-to-end removes the final curtain between software lines and physical transistor switches.',
  },
  'ce-c-5-4': {
    storyTitle: 'How Silicon Decides an `if` Statement Without Thinking',
    storyHook:
      'Without conditional jumps, even a 10-GHz processor is just a glorified music box playing the exact same tune from start to finish! Add ONE tiny AND gate combining the ALU’s `Zero` (`Z`) flag with a `Branch` opcode wire to steer the `PC` input MUX—and suddenly silicon can make decisions!',
    contextWhyItMatters:
      'Status flags (`Z, N, C, V`) + conditional branches (`BEQ`, `BNE`, `BLT`) are how every `if / elif / else` in Python, C, and JavaScript runs on real hardware.',
    basicsPlainLanguage:
      'To compile `if R1 == R2:`, the CPU first runs `CMP R1, R2`—which simply tells the ALU to compute `R1 − R2`, throw away the numeric difference, and save the `Zero` flag (`Z = 1` if `R1 − R2 == 0`, else `0`) in a 1-bit flag register! Next instruction: `BEQ target` checks `BranchTaken = Branch AND Z`. If `1`, the `PC` MUX loads `target`; if `0`, `PC` calmly advances to `PC + 1`!',
    foundationalPrinciples: [
      {
        title: 'Compare Instructions Are Subtractions That Save Only Flags',
        explanation:
          '`R1 == R2` iff `R1 − R2 == 0` (`Z = 1`), reusing our existing subtractor to answer equality and `<` checks.',
      },
      {
        title: 'One `AND` Gate Decides `PC + 1` vs `BranchTarget`',
        explanation:
          '`PCSrc = isBranch AND conditionMet` switches the `PC` MUX cleanly on the next rising clock edge.',
      },
      {
        title: 'Skipping the `then` Block Compiles `if` Forward',
        explanation:
          'Compilers invert high-level `if x == 0:` into `BNE skip_label` so false conditions hop cleanly past the guarded body.',
      },
    ],
    storyResolution:
      'Linking ALU subtraction flags to the Program Counter MUX gives dumb silicon the power of conditional choice.',
  },
  'ce-c-5-5': {
    storyTitle: 'Jumping Backward in Memory to Spin a Million-Step Loop',
    storyHook:
      'How can a program only 6 instructions long process a million sensor readings without filling a million bytes of RAM with code? By pointing a branch instruction BACKWARD to an earlier address (`PC ← PC − 4`)—re-executing those exact same 4 instructions until a counter hits zero!',
    contextWhyItMatters:
      'Backward branches turn finite program memory into arbitrarily long computations (Turing completeness)—while illustrating why missing counter updates freeze hardware too.',
    basicsPlainLanguage:
      'Watch a hardware `while (R1 > 0)` loop run in 4 instructions at address `0x04`: check `CMP R1, 0`; forward-exit `BEQ exit_0x10` if already zero; do useful body work (`ADD total, R1`, `SUB R1, 1`); and unconditional backward `JMP 0x04` back to the top! Every pass decrements `R1` closer to `0`, until `Z = 1` triggers the forward exit cleanly.',
    foundationalPrinciples: [
      {
        title: 'Forward Branch Exits, Backward Jump Repeats',
        explanation:
          'Pairing a top guard (`BEQ done`) with a bottom backward jump (`JMP loop_top`) implements `while` cleanly in four lines.',
      },
      {
        title: 'Signed Negative Offsets Step `PC` Backward',
        explanation:
          'Adding a two’s-complement negative offset like `−4` to `PC` reuses the exact same adder to jump earlier in memory!',
      },
      {
        title: 'Cycle Count Scales Linearly With Iterations',
        explanation:
          '`k` loop iterations × `m` instructions per pass + loop overhead predicts exact execution microseconds on embedded chips.',
      },
    ],
    storyResolution:
      'Seeing a `while` loop as four bytes of machine code jumping backward connects Python loops straight down to clock cycles.',
  },
  'ce-c-5-6': {
    storyTitle: 'Peeling the Hood Off One Line of Python: `total += scores[i]`',
    storyHook:
      'In Python, `total += scores[i]` looks like a single effortless step. Peek under the compiler/interpreter hood, though, and watch the CPU run a crisp choreography of address math (`base + i`), a RAM `LOAD`, an ALU `ADD`, and register writeback—explaining instantly why clean loops run fast and sloppy inner lookups lag!',
    contextWhyItMatters:
      'Tracing high-level expressions down to assembly (`LOAD / ALU / STORE / BRANCH`) bridges computer science and computer engineering into one unified mental picture.',
    basicsPlainLanguage:
      'Variables that fit in CPU registers (`total`, `i`) compute in single-cycle `ADD` instructions. Array elements live out in RAM, so `scores[i]` computes effective address `Addr = base_scores + i`, executes `LOAD R_val, [Addr]` to copy that byte into a temporary register, and then runs `ADD R_total, R_val`! Every Python construct—variables, lists, `if`, `while`—lowers cleanly onto our tiny instruction set.',
    foundationalPrinciples: [
      {
        title: 'One High-Level Statement Expands Into Several Machine Ops',
        explanation:
          'Compound expressions unpack into explicit temporary registers, memory loads, ALU steps, and stores.',
      },
      {
        title: 'Base-Plus-Index Addressing Walks Arrays Cleanly',
        explanation:
          'Adding loop index `i` (scaled by element byte size) to array start address `Base` locates `scores[i]` in one addition.',
      },
      {
        title: 'Keeping Loop Totals in Registers Saves RAM Traffic',
        explanation:
          'Accumulating `total` in a register and writing to RAM once after the loop finishes runs dramatically faster than storing every turn.',
      },
    ],
    storyResolution:
      'Nothing between your Python keyboard and glowing MOSFET gates is a black box anymore—you can trace the entire stack top to bottom!',
  },
  'ce-c-5-7': {
    storyTitle: 'How Writing to Magic Address `0xFF` Turns On a Physical Real-World LED',
    storyHook:
      'Our CPU only knows how to `LOAD` and `STORE` memory addresses—it doesn’t even have a special `TURN_ON_MOTOR` instruction! So how does software blink an LED, spin a drone propeller, or read a thermometer? Through a brilliant hardware illusion called MEMORY-MAPPED I/O (`MMIO`)!',
    contextWhyItMatters:
      'Almost every modern ARM, RISC-V, and embedded microcontroller controls pins, timers, UART serial ports, and displays via special reserved memory addresses.',
    basicsPlainLanguage:
      'Reserve the top slice of the address map—say `0xF0..0xFF`—for physical hardware peripherals instead of normal RAM! An address decoder watches the address bus: addresses `0x00..0xEF` route to normal RAM, while `STORE 0xFF, 1` routes straight to an output latch wired to a real LED pin, and `LOAD R1, [0xFE]` reads live sensor switches straight onto the data bus!',
    foundationalPrinciples: [
      {
        title: 'Address Decoders Carve One Map Into RAM vs Peripherals',
        explanation:
          'High address bits (`Addr >= 0xF0`) steer reads and writes to I/O registers using standard `LOAD` and `STORE` instructions.',
      },
      {
        title: 'Output Latches Hold Pin State Steady Between Writes',
        explanation:
          'Writing `1` to LED register `0xFF` latches into a D flip-flop so the LED stays lit while the CPU goes off doing other math.',
      },
      {
        title: 'Hardware Registers Can Change Without CPU Writes (`volatile`)',
        explanation:
          'Unlike normal RAM, sensor input `0xFE` changes whenever the outside world changes—so compilers must never cache away live reads!',
      },
    ],
    storyResolution:
      'With Memory-Mapped I/O, our stored-program CPU breaks out of silicon isolation to sense and control the physical world!',
  },
  'ce-c-6-1': {
    storyTitle: 'Slicing Smooth Lake Temperature Into 256 Digital Stairsteps',
    storyHook:
      'A lake thermistor outputs a smooth analog voltage anywhere between `0.000 V` and `3.300 V`—say `1.654321… V`—yet an 8-bit CPU register can only hold integers `0` through `255`! An Analog-to-Digital Converter (`ADC`) acts as the border translator, snapping smooth voltage onto the nearest integer rung of a 256-step ladder.',
    contextWhyItMatters:
      'ADC resolution (`2ᴺ` levels) and quantization step size (`ΔV = V_ref / 2ᴺ`) govern digital microphones, cameras, medical ECGs, and environmental sensors.',
    basicsPlainLanguage:
      'An `N`-bit ADC divides reference range `[0, V_ref]` into `2ᴺ` steps of height `LSB = V_ref / 2ᴺ` (for 8 bits on `3.3 V`, about `12.9 mV` per step!). An input voltage converts to integer code `Code = floor((V_in / V_ref) × 2ᴺ)` (clamped at `2ᴺ − 1`). Every extra bit of ADC resolution cuts step rounding error in half—upgrading from 8-bit (`256` steps) to 12-bit (`4,096` steps) shrinks steps down below `1 mV`!',
    foundationalPrinciples: [
      {
        title: '`N` Bits Partition `V_ref` Into `2ᴺ` Discrete Codes',
        explanation:
          '8 bits yield codes `0..255`; 10 bits yield `0..1023`; 12 bits yield `0..4095`.',
      },
      {
        title: 'Quantization Error Lives Within One Step Size',
        explanation:
          'Rounding continuous voltage onto discrete codes introduces an unavoidable tiny rounding gap bounded by step size `ΔV`.',
      },
      {
        title: 'Voltages Above `V_ref` Saturate (Clip) at Max Code',
        explanation:
          'Feeding `4.0 V` into a `3.3 V` 8-bit ADC pins the output flat at `255`, losing peak detail unless scaled beforehand.',
      },
    ],
    storyResolution:
      'Translating `V_in` cleanly into `0..255` digital codes brings live analog sensor readings right onto our CPU’s memory-mapped bus.',
  },
  'ce-c-6-2': {
    storyTitle: 'Why Counting Busy-Wait Loops Drift While Hardware Timers Stay Metronome-True',
    storyHook:
      'Try sampling a sensor “once per second” by writing a software delay loop `for i in range(1000000): pass`: the moment an `if` branch takes longer on a hot sample, your 1-second spacing drifts out of rhythm! Dedicated HARDWARE TIMERS count crystal clock ticks independently in silicon so sampling stays dead-accurate while the CPU sleeps.',
    contextWhyItMatters:
      'Hardware prescalers and auto-reload period registers keep pacemakers, audio codecs (`48 kHz`), motor loops, and field loggers locked to exact wall-clock intervals while saving 99% battery.',
    basicsPlainLanguage:
      'A hardware timer feeds the fast system clock (`f_clk`, say `1 MHz`) through a PRESCALER divider (`÷P`) into an up-counter compared against a target `Reload` register (`ARR`). Every `(P × (ARR + 1)) / f_clk` seconds, the counter hits target, resets automatically to `0` on the very next tick, and raises a `TimerTick` flag (or wakes the sleeping CPU) with zero cumulative drift!',
    foundationalPrinciples: [
      {
        title: 'Prescaler Times Reload Period Sets Exact Cadence',
        explanation:
          'Dividing `1,000,000 Hz` by prescaler `1,000` gives a `1 kHz` (`1 ms`) tick; counting `1,000` ticks triggers at an exact `1.000 s`!',
      },
      {
        title: 'Hardware Auto-Reload Eliminates Software Jitter',
        explanation:
          'Because the counter wraps in silicon regardless of what code branch the CPU is running, sample timestamps never drift.',
      },
      {
        title: 'Sleep-Between-Ticks Slashes Embedded Battery Drain',
        explanation:
          'Waking for `0.2 ms` each second and sleeping `999.8 ms` lets a coin-cell sensor run for months instead of hours.',
      },
    ],
    storyResolution:
      'Handing timekeeping to a hardware counter gives our Field Station Swiss-watch sampling precision at a tiny fraction of active power.',
  },
  'ce-c-6-3': {
    storyTitle: 'Dashcams That Record All Day Inside a Tiny Memory Card',
    storyHook:
      'A car dashcam or an embedded sensor with only `64 bytes` of RAM runs nonstop for six months—where do a million readings go without crashing `OutOfMemory`? Into a RING BUFFER (circular buffer) that wraps its write pointer modulo `N`, smoothly overwriting the oldest history with the newest!',
    contextWhyItMatters:
      'Fixed-size power-of-two ring buffers are universal in UART serial drivers, audio streaming, flight data recorders (“black boxes”), and embedded telemetry.',
    basicsPlainLanguage:
      'Allocate a fixed array `buf[0..N-1]` plus `head` (write index) and `tail` (read index) or `count`. Every write stores at `buf[head]` and advances `head = (head + 1) mod N`! Pick `N` as a power of two—like `N = 8` or `64`—and `(head + 1) mod 8` simplifies in hardware to a single zero-delay bitwise mask: `(head + 1) & 0b0111`!',
    foundationalPrinciples: [
      {
        title: 'Modulo Wrap-Around Bounds Memory Strictly at `O(N)`',
        explanation:
          'Whether running for ten seconds or ten years, a circular buffer never allocates a single extra byte of RAM.',
      },
      {
        title: 'Power-of-Two Sizes Turn Modulo Into Bitwise `AND`',
        explanation:
          '`x mod 2ᵏ` equals `x & (2ᵏ − 1)`, replacing an expensive multi-cycle divider circuit with simple wire masking!',
      },
      {
        title: 'Track `count` to Distinguish Completely Empty From Full',
        explanation:
          'Because `head == tail` occurs both when empty (`count = 0`) and completely full (`count = N`), maintaining `count` removes ambiguity.',
      },
    ],
    storyResolution:
      'One tiny circular array keeps the freshest `N` lake readings ready at all times without ever overflowing microcontroller RAM.',
  },
  'ce-c-6-4': {
    storyTitle: 'Catching a Microsecond Lightning Spike While the CPU Naps',
    storyHook:
      'Suppose our timer wakes the CPU once per second—and at `t = 0.412 s`, a dangerous `2-millisecond` voltage spike hits the probe and vanishes before `t = 1.000 s`! Software polling misses it completely! A hardware COMPARATOR feeding a Set-Reset INTERRUPT LATCH catches the transient in nanoseconds and holds the alarm flag raised until software checks in.',
    contextWhyItMatters:
      'Hardware comparators + sticky interrupt latches power smoke detectors, overcurrent breakers, airbag triggers, and wake-on-threshold IoT sensors.',
    basicsPlainLanguage:
      'An analog/digital COMPARATOR continuously watches `Signal > Threshold` with zero software CPU involvement. Wire its output into the `Set` input of an SR Latch (`AlertFlag`): even if `Signal` spikes above `Threshold` for a single microsecond and drops right back down, `AlertFlag` snaps to `1` and STAYS `1` (“sticky latch”) until the CPU reads the event and writes `1` to `ClearAlert`!',
    foundationalPrinciples: [
      {
        title: 'Continuous Hardware Watch Catches Between-Sample Spikes',
        explanation:
          'Unlike periodic software polling, a comparator monitors the wire continuously so sub-millisecond transients never slip by.',
      },
      {
        title: 'Sticky Latch Remembers Brief Events Until Cleared',
        explanation:
          'Latching `Set` decouples fast physical event duration from slower software response and radio reporting schedules.',
      },
      {
        title: 'Interrupt Wakeup Combines Deep Sleep With Instant Reflex',
        explanation:
          'Routing `AlertFlag` to the CPU’s interrupt wakeup pin lets the system sleep at microwatts and wake within microseconds of an emergency.',
      },
    ],
    storyResolution:
      'Pairing a continuous comparator with a sticky latch guarantees no fleeting hazard ever escapes while the processor conserves power.',
  },
  'ce-c-6-5': {
    storyTitle: 'Why the Screen Reads Zero When Four Stages Sit in Between',
    storyHook:
      'Your embedded readout suddenly displays `0x00` regardless of water temperature! Five stages sit in the chain: `Sensor → Voltage Divider → ADC → MMIO Bus → CPU Firmware`. Replacing parts at random wastes hours—probing the midpoint boundary (`ADC Output`) slices the entire hardware+software chain in half on Probe #1!',
    contextWhyItMatters:
      'Cross-boundary hardware/firmware fault isolation is the daily superpower of embedded systems, robotics, and spacecraft engineers.',
    basicsPlainLanguage:
      'Treat `Sensor → Analog Wire → ADC Code → MMIO Read → Display` as a 5-stage pipeline where signals must match physics at each boundary! Probe right at the Analog/Digital border first: if `V_analog = 1.65 V` is healthy going INTO the ADC while `ADC_code = 0x00` coming OUT, you just exonerated the sensor, wires, AND CPU firmware in one check—the fault lives inside the ADC (like missing `CLK` or `V_ref`)!',
    foundationalPrinciples: [
      {
        title: 'Midpoint Boundary Probes Halve Hardware+Software Chains',
        explanation:
          'Checking the ADC boundary immediately tells you whether to grab a voltmeter (analog upstream) or a debugger (digital downstream).',
      },
      {
        title: 'Known Test Injections Isolate Broken Sensors From Broken Code',
        explanation:
          'Feeding a known `1.65 V` test source into the ADC proves whether downstream digitization and software scale `128` properly.',
      },
      {
        title: 'Verify Power, Ground, Clock, and Enable Before Blaming Logic',
        explanation:
          'In real labs, 80% of “dead stage” mysteries trace back to `Enable = 0`, an unclocked register, or an unshared ground return.',
      },
    ],
    storyResolution:
      'Two calm boundary probes pinpoint hardware-versus-firmware faults in seconds instead of swapping boards in the dark.',
  },
  'ce-c-6-6': {
    storyTitle: 'Why No Engineer Gets Infinite Speed, Infinite Battery, and $1 Cost at Once',
    storyHook:
      'A wildlife team asks for an Odyssey buoy sensor that samples 100,000 times a second at 16-bit precision, stores a year of uncompressed RAM logs, costs under $5, and runs two years on a coin cell! Do the quick power-and-memory math and the coin cell dies before lunchtime on Day 1!',
    contextWhyItMatters:
      'Real computer engineering isn’t just “making circuits work”—it is balancing four coupled budgets: Power (`mW`), Memory (`bytes`), Latency (`ms`), and Cost (`$`).',
    basicsPlainLanguage:
      'CMOS dynamic power scales linearly with clock frequency AND quadratically with supply voltage (`P_dyn ∝ C · V² · f`)! Lowering clock rate when idle, duty-cycling active time (`P_avg = D · P_on + (1 − D) · P_sleep`), picking right-sized ADC bit width + ring buffers, and offloading threshold watches to hardware comparators lets you meet every scientific requirement inside real battery and RAM ceilings.',
    foundationalPrinciples: [
      {
        title: 'Duty-Cycling Multiplies Battery Life Dramatically',
        explanation:
          'Running `10 mW` for `1%` of each second and sleeping at `10 µW` for `99%` drops average draw nearly 100× down to `~0.11 mW`!',
      },
      {
        title: 'Voltage Squared Dominates Dynamic Silicon Power',
        explanation:
          'Dropping core logic from `5.0 V` to `1.8 V` slashes switching energy per transition by nearly `(1.8 / 5.0)² ≈ 87%`!',
      },
      {
        title: 'Hardware Offload Beats High-Speed Software Polling',
        explanation:
          'Letting a microwatt comparator watch for spikes while the CPU sleeps at `1 Hz` beats keeping a `50 MHz` core awake nonstop.',
      },
    ],
    storyResolution:
      'Quantifying power, RAM, and latency budgets turns impossible wishlists into balanced, buildable engineering designs.',
  },
  'ce-c-6-7': {
    storyTitle: 'Deploying the Complete Odyssey Field Station Hardware From Silicon Up',
    storyHook:
      'From a dark single-wire bulb in CE1.1, you built MOSFET switches, NAND/XOR gates, two’s-complement ALUs, clocked flip-flops, RAM, a Fetch–Decode–Execute CPU, an ADC, a hardware timer, a ring buffer, and a spike latch! Now all of them unite on one live board at Odyssey Lake.',
    contextWhyItMatters:
      'This capstone integrates analog sensing, ADC quantization, timer scheduling, circular RAM buffering, hardware threshold interrupts, and CPU firmware inside strict engineering budgets.',
    basicsPlainLanguage:
      'Configure and verify the full end-to-end embedded architecture: scale the probe’s voltage divider into the ADC’s `[0, V_ref]` window, set timer prescaler/reload to sample on schedule while sleeping between ticks, log fresh codes into a power-of-two ring buffer, latch fast anomalies in hardware so zero spikes are missed, and verify battery endurance + RAM usage pass mission specs!',
    foundationalPrinciples: [
      {
        title: 'Every Abstraction Layer Rests on the Layer Beneath It',
        explanation:
          'Firmware loops run on instructions, which steer datapath MUXes, clocked flip-flops, Boolean gates, and MOSFET voltages.',
      },
      {
        title: 'Match Periodic Logging With Asynchronous Event Latches',
        explanation:
          'Low-rate timer sampling captures steady trends frugally while the hardware comparator latch catches sudden spikes instantly.',
      },
      {
        title: 'Verify Both Functional Accuracy and Budget Margins',
        explanation:
          'A qualified embedded design hits detection deadlines AND stays safely inside milliwatt power and byte-level RAM limits.',
      },
    ],
    storyResolution:
      'You can now look at any smartphone, rover, or sensor station and see not a mysterious black slab, but clear layers of switches, clocks, memory, and code working in harmony.',
  },
};
