import type { LessonNarrativeRegistry } from './types';

export const MATH_LESSON_STORIES: LessonNarrativeRegistry = {
  'math-derivative': {
    storyTitle: 'The Speed Camera’s Frozen Split Second',
    storyHook:
      'Imagine a roadside camera snapping a crystal-clear photo of a sprinter accelerating down a track. In that single frozen frame, zero time passes and her shoes move zero inches—yet the radar display confidently flashes 9.4 meters per second. For two thousand years, philosophers wondered how anything could have a speed inside a frozen instant.',
    contextWhyItMatters:
      'Every curving trend in science—from a rocket’s climbing thrust to a fever spiking or a battery draining—changes pace continuously, so we need a clean way to measure steepness right now rather than only on average.',
    basicsPlainLanguage:
      'Start with a straight wheelchair ramp: rise divided by run gives the exact same tilt everywhere. A curving hill has no single tilt, so we pick two nearby points and draw a straight bridge between them. As we slide the second point closer and closer to the first, the curved slice flattens out until that bridge locks onto one unmistakable local steepness.',
    foundationalPrinciples: [
      {
        title: 'Zooming Flattens Smooth Curves',
        explanation:
          'Magnify almost any smooth curve far enough around one spot and its bend fades away, making a tiny neighborhood behave just like a straight ramp.',
      },
      {
        title: 'Average Rates Bracket the Instant',
        explanation:
          'Measuring change across a shrinking window Δt avoids dividing zero by zero while cornering the exact pace at the target moment.',
      },
      {
        title: 'Slope Sign Encodes Direction',
        explanation:
          'A positive tangent slope means the quantity is climbing, a negative slope means it is falling, and zero marks a flat peak or valley.',
      },
    ],
    storyResolution:
      'That trackside camera never divides zero by zero—just like calculus, it measures motion across a vanishingly brief window where the runner’s curving path acts locally straight, turning Zeno’s ancient paradox into everyday engineering.',
  },
  'exp-math-paper-fold': {
    storyTitle: 'Forty-Two Folds to the Moon',
    storyHook:
      'Hold an ordinary sheet of notebook paper between your fingers—it is thinner than a fingernail, barely a tenth of a millimeter. If someone claimed that folding that single sheet in half forty-two times would build a stack taller than the distance to the Moon, your gut would laugh—until you watch doubling ambush everyday intuition.',
    contextWhyItMatters:
      'Doubling drives compound interest, viral outbreaks, nuclear chain reactions, and computer memory capacities, where early steps look harmless right before exploding past giant landmarks.',
    basicsPlainLanguage:
      'Adding stacks one new sheet each step (1, 2, 3, 4), so progress plods along at a steady pace. Folding multiplies the entire existing stack by two every single time (1, 2, 4, 8, 16). Each new fold adds as much height as every previous fold combined, turning tiny beginnings into astronomical towers surprisingly fast.',
    foundationalPrinciples: [
      {
        title: 'Adding Steps Slowly vs Multiplying Stacks',
        explanation:
          'Repeated addition grows by a fixed step size, whereas repeated multiplication scales the whole current amount on every turn.',
      },
      {
        title: 'Every Doubling Equals All Prior History',
        explanation:
          'Going from 2ⁿ⁻¹ to 2ⁿ adds an amount equal to everything built from the very beginning up to step n − 1.',
      },
      {
        title: 'Quiet Starts Hide Explosive Finishes',
        explanation:
          'Exponential curves look deceptively flat across early steps before shooting nearly straight upward once the base stack grows large.',
      },
    ],
    storyResolution:
      'At fold ten your paper is only as thick as a paperback book, which tricks human intuition—but thirty-two doublings later, multiplying by two over four trillion times carries that humble sheet 440,000 kilometers past the Moon.',
  },
  'math-c-1-1': {
    storyTitle: 'The Merchant’s Ambiguous Clay Tablet',
    storyHook:
      'Picture a warehouse scribe in ancient Babylon counting jars of olive oil onto wet clay. He presses two wedges in the hundreds slot, leaves an awkward thumb-sized gap because there are no tens, and presses five wedges for ones. Months later, another clerk squints at the dried clay: did the scribe mean 205 jars, 25 jars, or 2,005?',
    contextWhyItMatters:
      'Every price tag, odometer, and digital computer relies on positional place value, and none of it works unless we have an unmistakable symbol to guard empty columns.',
    basicsPlainLanguage:
      'In a simple tally system, writing five hundred means scratching five hundred marks. Positional numbers are far smarter: we reuse just ten symbols (0 through 9) and let a digit’s column decide whether it counts ones, tens, or hundreds. Zero does double duty—it means “none” on its own, and inside a larger number it props an empty column open so neighboring digits keep their true scale.',
    foundationalPrinciples: [
      {
        title: 'Columns Multiply a Digit’s Worth',
        explanation:
          'A digit’s value depends on where it stands—the exact same symbol “2” means two, twenty, or two hundred depending on its slot.',
      },
      {
        title: 'Zero Locks Empty Slots Open',
        explanation:
          'Placing 0 inside an empty column prevents higher digits from sliding rightward and collapsing into a much smaller number.',
      },
      {
        title: 'Zero Works as a Number Too',
        explanation:
          'Beyond holding columns, zero represents an exact count of nothing—letting us add, subtract, and anchor the number line cleanly.',
      },
    ],
    storyResolution:
      'Once Indian and Babylonian thinkers gave that empty gap its own crisp symbol—0—no clerk ever confused 205 jars with 25 again, and ten simple digits became enough to write every whole number in the universe.',
  },
  'math-c-1-2': {
    storyTitle: 'One Digit, Two Completely Different Paychecks',
    storyHook:
      'Suppose a summer job offers to pay you $7,070, and a friend jokes that both 7s look identical so they must be worth the same amount. Swap either 7 to a 0, though, and you instantly feel the difference between losing seventy dollars and losing seven thousand.',
    contextWhyItMatters:
      'Understanding the ×10 ladder between columns turns mental math, metric conversions, and reading huge scientific figures from memorization into visual common sense.',
    basicsPlainLanguage:
      'Think of base-10 place value as nested packing boxes. Ten single items pack neatly into one rod of ten; ten rods pack into one flat crate of a hundred; ten crates pack into a pallet of a thousand. Every step one column to the left multiplies a digit’s worth by ten, and every step right divides it into ten smaller pieces.',
    foundationalPrinciples: [
      {
        title: 'The Constant Times-Ten Ladder',
        explanation:
          'Each column is worth exactly ten times the column immediately to its right, repeating the same bundling rule forever.',
      },
      {
        title: 'Shifting Digits Multiplies by Powers',
        explanation:
          'Moving a whole number’s digits one slot left multiplies the entire value by 10; two slots left multiplies by 100.',
      },
      {
        title: 'Flexible Bundling Equivalent Forms',
        explanation:
          'A number like 4,500 can be read flexibly as 4 thousands + 5 hundreds, or unpacked into 45 full boxes of a hundred.',
      },
    ],
    storyResolution:
      'In $7,070, the leftmost 7 sits two columns left of the tens place—multiplying its value by 10 × 10 = 100, which is why position quietly outweighs the shape of the digit itself.',
  },
  'math-c-1-3': {
    storyTitle: 'Why Three Big Nines Still Lose to One Five',
    storyHook:
      'On an arcade scoreboard, Player A posts 4,999 points—packed with flashy 9s—while Player B posts 5,001, mostly humble zeros. A younger sibling points at all those 9s and insists Player A must be ahead, until you line up what those columns actually hold.',
    contextWhyItMatters:
      'Comparing magnitudes quickly keeps you from misreading bank balances, population tables, sensor logs, and inequalities whenever digits try to trick your eye.',
    basicsPlainLanguage:
      'To compare two whole numbers, first count how many digits long they are—more occupied columns always means a bigger scale. When two numbers have the same number of digits, scan from left to right because the leftmost column holds the biggest bundles. Even filling every smaller column to the brim with 9s falls one short of adding just 1 to the next higher place.',
    foundationalPrinciples: [
      {
        title: 'Total Digit Length Sets Scale First',
        explanation:
          'Among positive whole numbers without leading zeros, any five-digit number automatically beats every four-digit number.',
      },
      {
        title: 'Leftmost Differing Column Wins',
        explanation:
          'Scanning left to right finds the largest bundle size where two numbers disagree, settling the comparison in one glance.',
      },
      {
        title: 'Nine Smaller Bundles Never Beat One Larger',
        explanation:
          'Nine hundreds plus nine tens plus nine ones make 999—still strictly less than a single thousand (1,000).',
      },
    ],
    storyResolution:
      'Player A’s 4,999 is one tiny point shy of 5,000, so Player B’s single 5 in the thousands column effortlessly outweighs every 9 to its right.',
  },
  'math-c-1-4': {
    storyTitle: 'Catching a Wild Receipt Before Tapping Pay',
    storyHook:
      'You toss four grocery items priced around $4.89 each into your basket, and the self-checkout screen suddenly flashes $195.60 because a barcode scanned ten times. You don’t need exact cents to know something went wrong—your brain rounds to five dollars times four and spots the error in half a second.',
    contextWhyItMatters:
      'Calculators and spreadsheets happily compute with mistyped keys; estimation is your human radar for catching impossible answers before they cause real mistakes.',
    basicsPlainLanguage:
      'Rounding replaces a fussy number with the nearest friendly benchmark—like the closest ten, hundred, or thousand—by checking the halfway mark on a number line. Once numbers are rounded to clean benchmarks, you can multiply or add in your head to set a sensible neighborhood where the true answer must live.',
    foundationalPrinciples: [
      {
        title: 'Halfway Marks Decide Nearest Benchmarks',
        explanation:
          'On a number line between two benchmarks, anything past the midpoint rounds up and anything below rounds down.',
      },
      {
        title: 'Match Precision to the Real Question',
        explanation:
          'Round coarsely when checking ballpark scale, and keep finer digits when safety margins or tight budgets matter.',
      },
      {
        title: 'Track Overestimates vs Underestimates',
        explanation:
          'Rounding every price upward guarantees your mental total is a safe ceiling you will not exceed at the register.',
      },
    ],
    storyResolution:
      'Rounding $4.89 up to $5 tells you four items must cost just under $20—instantly exposing $195.60 as a tenfold scanning glitch before you ever reach for your wallet.',
  },
  'math-c-1-5': {
    storyTitle: 'The Cashier’s Overflowing Coin Tray',
    storyHook:
      'At a busy festival booth, a volunteer counts $1 bills and $10 bills in separate slots. When a customer hands over 7 ones to add to the 8 ones already there, fifteen loose bills jam the ones slot—until the volunteer bundles ten of them with a rubber band and drops a crisp ten-dollar bill into the next slot.',
    contextWhyItMatters:
      'That simple rubber-band trade demystifies “carrying a 1” so multi-digit addition feels like physical bookkeeping rather than a memorized trick.',
    basicsPlainLanguage:
      'Each place-value column can only display a single digit from 0 to 9. Whenever adding two digits pushes a column to 10 or more, ten items in that column are traded for exactly 1 item in the column to the left, while the leftover ones stay put. Nothing appears by magic—the total value stays completely unchanged.',
    foundationalPrinciples: [
      {
        title: 'Add Like Bundles With Like Bundles',
        explanation:
          'Ones combine with ones and tens combine with tens because only matching unit sizes can be counted together directly.',
      },
      {
        title: 'Ten-for-One Conservation Trade',
        explanation:
          'Carrying a 1 is an exact fair trade—swapping 10 ones for 1 ten preserves the total amount while clearing room in the column.',
      },
      {
        title: 'Carries Can Ripple Across Nine-Chains',
        explanation:
          'Adding 1 to 199 triggers two clean trades in a row—ten ones make a ten, and ten tens make a hundred, landing smoothly at 200.',
      },
    ],
    storyResolution:
      'Bundling ten $1 bills into one $10 bill leaves 5 ones behind and adds 1 to the tens slot—turning “carry the one” into an everyday trade you can picture with your eyes closed.',
  },
  'math-c-1-6': {
    storyTitle: 'Measuring a Board When the Tape End Is Broken',
    storyHook:
      'A carpenter picks up an old steel tape measure whose metal tip broke off at the 3-inch mark. To measure a shelf, she lines the 3-inch mark up with one edge and reads 22 inches at the other—or shifts both ends forward to 0 and 19. Either way, the shelf’s true length never changes.',
    contextWhyItMatters:
      'Seeing subtraction as both “taking away” and “distance between two points” lets you solve tricky problems like 4,002 − 1,998 in your head without messy borrowing across zeros.',
    basicsPlainLanguage:
      'You can think of b − a in two equally valid ways: removing a items from a pile of b, or measuring the gap from a up to b on a number line. When you do use columns and run out of ones, “borrowing” simply unties one bundle from the left column into ten smaller pieces—and when zeros get in the way, shifting both numbers by the same step keeps the gap identical.',
    foundationalPrinciples: [
      {
        title: 'Subtraction Measures Number-Line Distance',
        explanation:
          'The expression b − a asks how far you walk from a to reach b, connecting subtraction directly to addition in reverse.',
      },
      {
        title: 'Unbundling Trades One Ten Into Ten Ones',
        explanation:
          'Regrouping during subtraction never changes the top number’s worth; it just unpacks a larger crate so smaller pieces can be removed.',
      },
      {
        title: 'Shifting Both Endpoints Preserves the Gap',
        explanation:
          'Adding the same offset to both numbers slides the whole interval along the ruler without stretching or shrinking the distance.',
      },
    ],
    storyResolution:
      'Just like sliding that carpenter’s tape by two ticks turns 4,002 − 1,998 into 4,004 − 2,000 = 2,004, viewing subtraction as distance makes messy zeros effortless.',
  },
  'math-c-1-7': {
    storyTitle: 'Counting Auditorium Chairs Without Going Row by Row',
    storyHook:
      'Before a school concert, you’re asked whether an auditorium has at least 400 seats. Walking down every aisle to count one chair at a time takes ten minutes—until you notice 16 neat rows of 25 chairs each, split mentally into 20s and 5s, and know the exact count in seconds.',
    contextWhyItMatters:
      'Moving from “repeated addition” to rectangular area arrays unlocks mental multiplication, geometric area, algebraic factoring, and scaling.',
    basicsPlainLanguage:
      'Multiplying 16 × 25 means arranging 16 rows with 25 squares in each row to form a rectangle. Rotating that rectangle sideways shows 25 rows of 16 cover the exact same tiles, which is why order doesn’t change a product. Better yet, you can slice a wide rectangle into friendlier pieces—like 16 × 20 plus 16 × 5—and add the partial areas.',
    foundationalPrinciples: [
      {
        title: 'Rectangles Make Order Symmetry Obvious',
        explanation:
          'Turning an a-by-b grid ninety degrees produces a b-by-a grid with the exact same tile count, showing visually why a × b = b × a.',
      },
      {
        title: 'Slicing Grids Gives Partial Products',
        explanation:
          'Splitting 25 into 20 + 5 slices one big rectangle into two easy rectangles whose areas add cleanly together.',
      },
      {
        title: 'Multiplication Also Acts as Scaling',
        explanation:
          'Beyond counting grids, multiplying by 3 stretches any length, weight, or recipe to three times its original size.',
      },
    ],
    storyResolution:
      'Slicing 16 × 25 into 16 × 20 (320) plus 16 × 5 (80) reveals 400 seats right away—proving that area models turn intimidating arithmetic into clear visual pieces.',
  },
  'math-c-1-8': {
    storyTitle: 'Thirty-Eight Hikers and Six-Seat Trail Vans',
    storyHook:
      'Thirty-eight hikers arrive at a trailhead where shuttle vans hold at most 6 passengers each. Punch 38 ÷ 6 into a calculator and it spits out 6.3333—which isn’t much help when you cannot order a third of a van or leave two tired hikers stranded in the parking lot.',
    contextWhyItMatters:
      'Real-world division requires interpreting quotients and remainders in context—whether rounding up for transport, rounding down for full batches, or cycling clocks in computer science.',
    basicsPlainLanguage:
      'Division asks two sibling questions: “If I deal 38 items fairly into 6 groups, how many land in each?” or “How many groups of 6 fit inside 38?” Six full groups use 36 items, leaving a remainder of 2 items that cannot fill another whole group. Every division can be checked immediately by multiplying groups times size and adding the remainder back.',
    foundationalPrinciples: [
      {
        title: 'Fair Sharing vs Measuring Group Count',
        explanation:
          'One division expression solves both splitting into equal shares and counting how many fixed-size batches fit.',
      },
      {
        title: 'Remainders Stay Smaller Than the Divisor',
        explanation:
          'If your leftover pile were as big as the group size, you could form one more complete group—so 0 ≤ remainder < divisor.',
      },
      {
        title: 'Context Decides What Leftovers Do',
        explanation:
          'Six remainder 2 means 7 vans to carry everyone, 6 full gift boxes, or 6⅓ cups when splitting liquid.',
      },
    ],
    storyResolution:
      'Because 38 = 6 × 6 + 2, six vans carry 36 hikers and a seventh van is needed for the remaining 2—showing why understanding remainders beats blindly copying decimals.',
  },
  'math-c-1-9': {
    storyTitle: 'Two Friends, One Receipt, Two Different Totals',
    storyHook:
      'Imagine texting a friend: “Grab one $4 sandwich and three $2 juices: 4 + 3 × 2.” One friend reads straight from left to right—4 plus 3 is 7, doubled to $14—while the register charges $10. Without an agreed traffic code for math symbols, the exact same receipt would mean two different prices.',
    contextWhyItMatters:
      'Formulas in physics, spreadsheets, and Python code pack multiple operations onto one line; precedence rules ensure everyone around the world reads the exact same structure.',
    basicsPlainLanguage:
      'Think of multiplication as pre-bundled packages and addition as setting loose items side by side. In 4 + 3 × 2, the “3 × 2” describes three 2-dollar juices bundled together ($6) before you add the $4 sandwich. Parentheses act like a spotlight saying “do this package first,” powers bind tighter than multiplication, and equal-tier pairs like + and − simply run left to right.',
    foundationalPrinciples: [
      {
        title: 'Parentheses Override Every Default Rule',
        explanation:
          'Grouping symbols explicitly fence off whichever sub-calculation you intend to happen first, erasing all guesswork.',
      },
      {
        title: 'Bundles Bind Tighter Than Loose Sums',
        explanation:
          'Exponents summarize repeated multiplication and multiplication summarizes repeated addition, so tighter bundles evaluate before sums.',
      },
      {
        title: 'Equal-Priority Partners Run Left to Right',
        explanation:
          'Subtraction and addition share the same tier—just as division and multiplication do—so evaluate ties in reading order.',
      },
    ],
    storyResolution:
      'Evaluating the 3 × 2 juice bundle first ($6) and adding the $4 sandwich lands squarely on $10—turning order of operations from an arbitrary acronym into natural package logic.',
  },
  'math-c-1-10': {
    storyTitle: 'The Tile Maker’s Unbreakable Thirteen',
    storyHook:
      'A mosaic artist has 12 square tiles and happily arranges them into a 1×12 strip, a 2×6 border, or a cozy 3×4 rectangle. Hand her 13 tiles, though, and every rectangular try leaves an awkward jutting corner—only a skinny single row of 13 works.',
    contextWhyItMatters:
      'Prime numbers are the indivisible “atoms” of arithmetic: they govern common denominators in fractions, gear ratios in machines, and the encryption protecting online banking.',
    basicsPlainLanguage:
      'Factors are whole numbers that multiply cleanly to build a target number—just like side lengths of a tile rectangle. Multiples are what you get by stacking copies of a number (12, 24, 36). Composite numbers like 12 break down into smaller factors, whereas prime numbers greater than 1 (like 2, 3, 5, 7, 13) have only 1 and themselves—and every composite number breaks down into one unique set of primes.',
    foundationalPrinciples: [
      {
        title: 'Factors Divide In vs Multiples Step Out',
        explanation:
          'Factors fit evenly inside a number with zero remainder, whereas multiples grow outward by repeating that number.',
      },
      {
        title: 'Primes Are Arithmetic’s Indivisible Atoms',
        explanation:
          'A prime greater than 1 allows only a single-row tile rectangle, and 1 is excluded so prime recipes stay unique.',
      },
      {
        title: 'One Unique Prime Fingerprint per Number',
        explanation:
          'No matter how you start splitting 60—as 6 × 10 or 4 × 15—you always finish with the exact same primes: 2 × 2 × 3 × 5.',
      },
    ],
    storyResolution:
      'Those 13 stubborn tiles refuse to form a multi-row rectangle because 13 is prime—the exact structural indivisibility that makes primes the building blocks of all whole numbers.',
  },
  'math-c-2-1': {
    storyTitle: 'Measuring Between the Inch Marks',
    storyHook:
      'Picture two runners finishing a sprint between the 0-second and 1-second ticks, or a baker needing more than zero cups of honey but less than one full cup. Whole numbers leave giant silent gaps on a ruler—fractions were invented to give every exact spot inside those gaps a name and an address.',
    contextWhyItMatters:
      'Treating a fraction as one genuine number on the number line—not two separate whole numbers stacked on top of each other—unlocks algebra, slopes, and probability.',
    basicsPlainLanguage:
      'Take the segment from 0 to 1 on a number line and slice it into b equal steps. The bottom number (denominator b) tells you the size of each step, and the top number (numerator a) counts how many of those steps you walk from 0. Walk past b steps—like 5/4—and you simply stroll right past 1 using the exact same step size.',
    foundationalPrinciples: [
      {
        title: 'Denominator Names the Step Size',
        explanation:
          'Cutting the unit interval from 0 to 1 into b equal pieces creates unit steps of size 1/b.',
      },
      {
        title: 'Numerator Counts Steps From Zero',
        explanation:
          'The fraction a/b sits at the exact point reached by taking a steps of length 1/b starting at zero.',
      },
      {
        title: 'Fractions Past One Are Normal Numbers',
        explanation:
          'Numbers like 7/4 are not broken; they simply count seven quarter-steps to land cleanly at 1¾ on the line.',
      },
    ],
    storyResolution:
      'Once every fraction has a single pinpointed home on the number line, fractions stop feeling like two competing digits and behave with the exact same order and logic as whole numbers.',
  },
  'math-c-2-2': {
    storyTitle: 'Why Half a Berry Pie Beats Half a Cupcake',
    storyHook:
      'Suppose a cousin offers to trade you “one-half for one-half”: she gets half of a giant family pizza, and you get half of a bite-sized cracker. The fraction word “one-half” is honest on both sides, yet nobody at the table thinks that trade is fair!',
    contextWhyItMatters:
      'In science, finance, and everyday statistics, a fraction or percentage means nothing until you check both whether the slices are equal and what “one whole” represents.',
    basicsPlainLanguage:
      'Two ground rules anchor every fraction. First, the slices must have equal measure—cutting a square into three uneven strips does not make thirds. Second, a fraction always scales a specific whole: 3/5 is built by taking three copies of the unit piece 1/5 of that exact whole. Change the size of the whole, and the physical amount changes right along with it.',
    foundationalPrinciples: [
      {
        title: 'Equal Measure Beats Mere Piece Count',
        explanation:
          'Four pieces only represent fourths when every piece covers the exact same length, area, or weight.',
      },
      {
        title: 'Unit Fractions Build Every Other Fraction',
        explanation:
          'Just as 3 is 1 + 1 + 1, the fraction 3/8 is simply three copies of the single unit block 1/8.',
      },
      {
        title: 'Every Fraction Depends on Its Reference Whole',
        explanation:
          'Comparing two fractions only compares amounts fairly when both fractions refer to the same underlying whole.',
      },
    ],
    storyResolution:
      'Spotting the hidden whole explains the pizza-versus-cracker trick immediately: 1/2 is a consistent scaling rule, so scaling two different wholes naturally yields two different amounts.',
  },
  'math-c-2-3': {
    storyTitle: 'Slicing the Same Lasagna Twice as Fine',
    storyHook:
      'A pan of lasagna comes out of the oven cut into 4 big squares, and you put 3 of them onto a serving platter. Before guests arrive, you run a knife across the pan so every original square splits into 2 smaller pieces—turning your 3 squares into 6 smaller pieces without adding a single crumb of food.',
    contextWhyItMatters:
      'Equivalent fractions are the engine behind simplifying answers, reading ruler sixteenth-marks, and lining up different fractions onto a common grid.',
    basicsPlainLanguage:
      'When you slice every piece into k smaller equal parts, you get k times as many total pieces per whole (multiplying the denominator by k) AND k times as many pieces in your serving (multiplying the numerator by k). Because k/k equals 1, multiplying top and bottom by the same nonzero number changes the cut resolution without moving the point on the number line.',
    foundationalPrinciples: [
      {
        title: 'Finer Cuts Multiply Both Counts Equally',
        explanation:
          'Splitting each part in k multiplies both numerator and denominator by k, leaving the shaded coverage untouched.',
      },
      {
        title: 'Multiplying by k Over k Scales by One',
        explanation:
          'Because k/k = 1, rewriting 3/4 as (3×2)/(4×2) = 6/8 multiplies the value by one—the identity that preserves size.',
      },
      {
        title: 'Simplifying Fuses Slices Back Together',
        explanation:
          'Dividing top and bottom by a shared factor regroups tiny slices into the coarsest, cleanest equivalent view.',
      },
    ],
    storyResolution:
      'Whether you call that serving 3/4 of the pan or 6/8 of the pan, both names point to the exact same lasagna and the exact same spot on the number line.',
  },
  'math-c-2-4': {
    storyTitle: 'Who Drank More Water on the Hike?',
    storyHook:
      'Halfway up a sunny ridge, Maya says she has 5/8 of her 1-liter bottle left, while Leo has 3/7 of his identical bottle left. Your first instinct might reach for cross-multiplying on scrap paper—until you notice 5/8 is more than half a bottle and 3/7 is less than half, settling the question in two seconds.',
    contextWhyItMatters:
      'Thinking with benchmarks (0, 1/2, 1) and shared numerators or denominators builds genuine number sense instead of mechanical rule-following.',
    basicsPlainLanguage:
      'Before doing heavy arithmetic, inspect structure. If two fractions have the same bottom number (5/8 vs 3/8), the pieces are identical so more pieces wins. If they have the same top number (3/7 vs 3/8), both hikers hold three pieces—and seventh-slices are larger than eighth-slices because the whole was cut fewer times! When neither matches and benchmarks are close, subdivide into a common grid.',
    foundationalPrinciples: [
      {
        title: 'More Cuts Make Smaller Unit Pieces',
        explanation:
          'Dividing one whole among 7 shares leaves bigger pieces than dividing among 8, so 1/7 > 1/8 and 3/7 > 3/8.',
      },
      {
        title: 'Anchor Against Zero, Half, and One',
        explanation:
          'Checking which side of 1/2 or how close to 1 two fractions sit often resolves comparisons with zero calculation.',
      },
      {
        title: 'Common Grids Resolve Close Ties Cleanly',
        explanation:
          'Rewriting 4/5 and 5/6 in thirtieths (24/30 vs 25/30) compares equal-sized units when intuition alone is too close to call.',
      },
    ],
    storyResolution:
      'Spotting that 5/8 sits above 4/8 (one-half) while 3/7 sits below 3.5/7 settles the trail debate instantly—and saves common denominators for the close finishes that truly need them.',
  },
  'math-c-2-5': {
    storyTitle: 'Why Eighths Stay Eighths When You Combine Slices',
    storyHook:
      'Imagine two pizza boxes on a kitchen counter, each cut into 8 equal slices: one box holds 3 slices and the other holds 2. Slide them together and you obviously have 5 eighth-slices (5/8)—yet on paper, one of the most common habits in school math is writing 3/8 + 2/8 = 5/16, accidentally shrinking the slices to sixteenths!',
    contextWhyItMatters:
      'Understanding why denominators stay put prevents the #1 fraction error and mirrors combining like terms (3x + 2x = 5x) later in algebra.',
    basicsPlainLanguage:
      'Think of the denominator as a noun naming what kind of thing you are counting—like “eighths,” “apples,” or “meters”—and the numerator as how many of them you have. Three eighths plus two eighths equals five eighths, just as three apples plus two apples equals five apples, not five “double-apples.” Only the count on top changes.',
    foundationalPrinciples: [
      {
        title: 'Denominators Act as Unit Nouns',
        explanation:
          'In a/d + b/d, the d names the fixed slice size while a + b counts how many slices of that size you now hold.',
      },
      {
        title: 'Number-Line Jumps Share Step Length',
        explanation:
          'Walking 3 steps of 1/8 and then 2 more steps of 1/8 lands at 5 steps of 1/8, never shrinking the step.',
      },
      {
        title: 'Regroup Whole Units Past d Over d',
        explanation:
          'Whenever combined slices pass d/d—such as 5/8 + 6/8 = 11/8—every 8 eighths form 1 full whole plus 3/8.',
      },
    ],
    storyResolution:
      'Sliding 3 slices and 2 slices into one 8-slice box fills 5/8 of the box—making it visually impossible to ever add denominators together by mistake again.',
  },
  'math-c-2-6': {
    storyTitle: 'Adding Feet and Inches Without Mixing Units',
    storyHook:
      'If someone asks what 1 half-cup plus 1 third-cup of flour equals, saying “2 fifths” makes the exact same mistake as saying 1 foot plus 1 inch equals “2 something-in-betweens.” You cannot count uneven scoops together until you re-mark both cups with a shared smaller tick!',
    contextWhyItMatters:
      'Finding a common unit before adding shows up everywhere—from carpentry fractions and musical beats (half notes plus triplets) to rational expressions in algebra.',
    basicsPlainLanguage:
      'Because halves and thirds have different sizes, we slice both into a finer unit that fits evenly into each: sixths! Half a cup becomes 3 sixth-cups, and a third of a cup becomes 2 sixth-cups. Now every piece has the exact same size, so we simply count 3 + 2 = 5 sixths (5/6).',
    foundationalPrinciples: [
      {
        title: 'Addition Demands Identical Unit Sizes',
        explanation:
          'Counting pieces together only makes physical sense after every piece represents the exact same fraction of the whole.',
      },
      {
        title: 'Common Multiples Subdivide Cleanly',
        explanation:
          'Any shared multiple of the denominators—especially the least common multiple—gives a grid that splits both fractions without leftovers.',
      },
      {
        title: 'Value Stays Fixed Before You Add',
        explanation:
          'Replacing 1/2 with 3/6 and 1/3 with 2/6 uses equivalent fractions first, so neither ingredient amount changes.',
      },
    ],
    storyResolution:
      'Re-marking both measuring cups in sixths turns two mismatched scoops into 3/6 + 2/6 = 5/6 of a cup—clean, exact, and nearly one full cup.',
  },
  'math-c-2-7': {
    storyTitle: 'Planting Herbs in Part of a Garden Plot',
    storyHook:
      'A community gardener reserves 3/4 of a raised bed for vegetables, and plants sweet basil across 2/3 of that vegetable section. Standing by the wooden frame, she wonders what fraction of the entire bed is now basil—and notices her string lines have naturally divided the bed into a neat grid of rectangles.',
    contextWhyItMatters:
      'Seeing fraction multiplication as “taking a part of a part” explains why multiplying by a fraction between 0 and 1 makes an amount smaller, overturning whole-number habits.',
    basicsPlainLanguage:
      'Slice a unit square vertically into 4 columns and shade 3 of them (3/4). Now slice horizontally into 3 rows and double-shade 2 of those rows (2/3 of your shaded area). The whole bed now has 4 × 3 = 12 equal grid squares, and the basil covers 3 × 2 = 6 of them—giving 6/12, or 1/2! Denominators multiply to count total grid cells; numerators multiply to count overlapping cells.',
    foundationalPrinciples: [
      {
        title: 'Of Means Scaling One Part by Another',
        explanation:
          'Finding 2/3 of 3/4 scales the 3/4 region down, explaining why multiplying by a proper fraction shrinks a positive quantity.',
      },
      {
        title: 'Grid Intersections Explain a·c Over b·d',
        explanation:
          'b vertical cuts crossed by d horizontal cuts create b × d equal cells, while a × c counts the doubly selected rectangle.',
      },
      {
        title: 'Shared Factors Cancel Before Multiplying',
        explanation:
          'In (2/3) × (3/4), the 3s divide out cleanly to leave 2/4 = 1/2 right away without giant intermediate numbers.',
      },
    ],
    storyResolution:
      'Looking down at those crossed garden strings, 6 out of 12 squares—exactly half the bed—hold basil, turning “multiply straight across” into a picture you can literally see.',
  },
  'math-c-2-8': {
    storyTitle: 'Scooping Half-Cup Servings From Three Cups of Oats',
    storyHook:
      'You have 3 cups of rolled oats and a 1/2-cup scoop. Ask anyone in the kitchen how many scoops fit in 3 cups and they immediately say “6!”—yet show them 3 ÷ (1/2) on a worksheet and many people hesitate why dividing suddenly produced a bigger number than 3, or why teachers say “flip and multiply.”',
    contextWhyItMatters:
      'Understanding why dividing by a fraction multiplies by its reciprocal replaces one of math’s most famous “black-box rules” with rock-solid intuition.',
    basicsPlainLanguage:
      'Division asks “How many copies of the divisor fit inside the dividend?” Ask first how many 1/2-cup scoops fit inside 1 single cup: clearly 2 scoops! Since 1 cup holds 2 scoops, 3 cups hold 3 × 2 = 6 scoops. What if the scoop is 3/4 cup? Four quarter-cups fit per cup, grouped three at a time, giving 4/3 scoops per cup—so dividing by c/d always multiplies by d/c.',
    foundationalPrinciples: [
      {
        title: 'Smaller Scoops Mean More Scoops Fit',
        explanation:
          'When you measure a fixed amount using a unit smaller than 1, it takes more than one scoop per whole—so the answer grows.',
      },
      {
        title: 'Reciprocals Count Fit Inside One Whole',
        explanation:
          'The reciprocal d/c tells you exactly how many c/d-sized pieces pack inside 1 single unit.',
      },
      {
        title: 'Common Denominators Also Reveal Division',
        explanation:
          'Rewriting 3 ÷ (3/4) as (12/4) ÷ (3/4) asks how many 3-quarters fit in 12-quarters: simply 12 ÷ 3 = 4.',
      },
    ],
    storyResolution:
      'Inverting and multiplying is never a magic trick—it simply counts how many scoops fit into 1 cup first, then scales up by the total cups you have.',
  },
  'math-c-2-9': {
    storyTitle: 'Why 0.3 Beats 0.27 at the Stopwatch Finish',
    storyHook:
      'In a robotics sprint, Bot A finishes 0.27 meters ahead of the line while Bot B finishes 0.3 meters ahead. Because 27 is bigger than 3 in whole numbers, a spectator cheers for Bot A—forgetting that decimals extend the exact same ×10 place-value columns to the right of the decimal point.',
    contextWhyItMatters:
      'Metric measurements, currency, engineering tolerances, and scientific sensors all speak in decimals; reading them as base-10 fractions eliminates place-alignment bugs.',
    basicsPlainLanguage:
      'Cross the decimal point heading right and each column divides by 10: tenths (1/10), hundredths (1/100), thousandths (1/1,000). So 0.3 means 3 tenths—which is 30 hundredths (0.30), easily beating 27 hundredths (0.27)! That’s also why we line up decimal points when adding (tenths with tenths) and count total decimal places when multiplying (tenths × tenths = hundredths).',
    foundationalPrinciples: [
      {
        title: 'Decimals Are Base-Ten Fractions in Disguise',
        explanation:
          'Every decimal digit carries a denominator of 10, 100, or 1,000 determined strictly by how far right of the ones place it sits.',
      },
      {
        title: 'Trailing Zeros Refine Grid Without Changing Worth',
        explanation:
          'Writing 0.3 as 0.30 slices 3 tenths into 30 hundredths so unequal-length decimals compare and add effortlessly.',
      },
      {
        title: 'Multiplying Tenths Produces Hundredths',
        explanation:
          'Since (3/10) × (4/10) = 12/100 = 0.12, decimal placement in products follows straight from fraction denominators.',
      },
    ],
    storyResolution:
      'Seeing 0.3 as 30 hundredths right beside 27 hundredths crowns Bot B the clear winner by 3 centimeters—no memorization required.',
  },
  'math-c-2-10': {
    storyTitle: 'Why One-Third Refuses to Stop on Your Calculator',
    storyHook:
      'Split $1.00 four ways and everyone gets a crisp $0.25. Split that same dollar three ways on a calculator and a parade of threes marches across the screen forever: 0.3333333… Why do some simple fractions end cleanly while others loop into an unbreakable rhythm?',
    contextWhyItMatters:
      'Knowing when decimals terminate versus repeat protects engineers and programmers from rounding losses and reveals deep structure linking fractions to rational numbers.',
    basicsPlainLanguage:
      'Every terminating decimal is secretly a fraction over 10, 100, or 1,000—and 10 is built solely from the primes 2 and 5! When a simplified fraction’s denominator uses only 2s and 5s (like 1/4 or 3/8), we can scale it to a power of 10 and the division stops. If another prime like 3 or 7 lurks in the denominator, remainders can never hit 0—and since only finitely many remainders exist, they must eventually cycle.',
    foundationalPrinciples: [
      {
        title: 'Twos and Fives Decide Clean Termination',
        explanation:
          'In lowest terms, a/b terminates in base 10 if and only if b’s prime factors consist exclusively of 2s and 5s.',
      },
      {
        title: 'Finite Remainders Force Repeating Loops',
        explanation:
          'Dividing by 7 allows only remainders 1 through 6, so long division must revisit a prior remainder within six steps and loop.',
      },
      {
        title: 'Every Repeating Pattern Rebuilds a Fraction',
        explanation:
          'Multiplying by 10ᵏ and subtracting cancels the infinite tail cleanly, proving every repeating decimal is rational.',
      },
    ],
    storyResolution:
      'Because 3 cannot divide evenly into 10, 100, or any power of 10, 1 ÷ 3 leaves a remainder of 1 on every single step—turning an endless string of 3s into a completely predictable rhythm.',
  },
  'math-c-3-1': {
    storyTitle: 'Two Pitchers of Lemonade and One Extra Spoon of Sugar',
    storyHook:
      'Picture mixing one glass of lemonade with 1 scoop of lemon and 3 scoops of water, then mixing a second glass by adding “+2 to both”: 3 scoops of lemon and 5 scoops of water. Both glasses have a gap of 2 scoops, yet take a sip of the second glass and your face puckers—it tastes way more sour!',
    contextWhyItMatters:
      'Taste, paint shade, map scale, gear speed, and photo aspect ratios all depend on relative multiplication (ratios), never additive differences.',
    basicsPlainLanguage:
      'Adding 2 to both ingredients shrank water from “3 times the lemon” down to less than “2 times the lemon.” A ratio compares quantities multiplicatively—telling you how many parts of one thing pair with each part of another. You can compare part-to-part (1 lemon : 3 water) or part-to-whole (1 lemon out of 4 total parts), as long as you keep the relative balance intact.',
    foundationalPrinciples: [
      {
        title: 'Multiplicative Balance Beats Additive Gaps',
        explanation:
          'Adding the same constant to two unequal quantities changes their relative proportion and alters concentration or steepness.',
      },
      {
        title: 'Part-to-Part Links Cleanly to Part-to-Whole',
        explanation:
          'A 2 : 3 mix of blue to yellow paint automatically means 2/5 of the total bucket is blue and 3/5 is yellow.',
      },
      {
        title: 'Order in a Ratio Carries Meaning',
        explanation:
          'Mixing 1 part espresso to 4 parts milk makes a creamy latte; flipping 4 : 1 makes a wake-up shot.',
      },
    ],
    storyResolution:
      'To make a bigger pitcher that tastes identical to 1 : 3, you double or triple both scoops (2 : 6 or 3 : 9)—preserving the multiplicative harmony your taste buds actually detect.',
  },
  'math-c-3-2': {
    storyTitle: 'Scaling Mural Paint From a Test Card to a Brick Wall',
    storyHook:
      'An artist mixes the exact ocean-teal shade she loves on a palette using 2 drops of ultramarine blue and 5 drops of white. Now she has to paint a thirty-foot mural wall—how does she mix gallons of paint so the giant wall matches her tiny test card without shifting a shade darker or paler?',
    contextWhyItMatters:
      'Ratio tables and double number lines let chefs, chemists, pharmacists, and builders scale mixtures up or down—including fractional batches—without losing exact character.',
    basicsPlainLanguage:
      'Every batch that keeps the exact same 2-to-5 relationship forms an equivalent ratio: 4 : 10, 6 : 15, or even 1 : 2.5. Picture two number lines pinned together at 0—one counting blue and one counting white. Stretching or shrinking both lines by the same multiplier k lands on an equivalent mixture every time.',
    foundationalPrinciples: [
      {
        title: 'Shared Multipliers Preserve Exact Character',
        explanation:
          'Multiplying or dividing every component of a ratio by the same positive factor k > 0 keeps concentration invariant.',
      },
      {
        title: 'Ratio Tables Let You Hop and Combine',
        explanation:
          'Because 2:5 and 6:15 share the same rate, adding their columns (8:20) also stays on the exact same teal shade line.',
      },
      {
        title: 'Double Number Lines Pin Zero to Zero',
        explanation:
          'Zero blue pairs with zero white, making equivalent ratios march out in lockstep intervals from a shared origin.',
      },
    ],
    storyResolution:
      'Measuring 6 quarts of ultramarine blue with 15 quarts of white scales her 2 : 5 palette drop test by ×3—delivering the exact ocean teal across the entire brick wall.',
  },
  'math-c-3-3': {
    storyTitle: 'The Supermarket Shelf Tag Showdown',
    storyHook:
      'Standing in the cereal aisle, you hold two boxes of identical granola: a 12-ounce box for $4.80 and an 18-ounce family box for $6.30. Bigger boxes aren’t always cheaper—supermarkets sometimes slip a “bulk mirage” onto the shelf, and only reducing both prices to 1 single ounce reveals the real winner.',
    contextWhyItMatters:
      'Unit rates—“per 1 ounce,” “miles per 1 hour,” “heartbeats per 1 minute”—turn awkward unequal packages into fair, instant apple-to-apple comparisons.',
    basicsPlainLanguage:
      'Divide the first quantity by the second to find how much pairs with 1 single unit: $4.80 ÷ 12 oz = $0.40 per ounce, while $6.30 ÷ 18 oz = $0.35 per ounce. Even better, every situation gives TWO valid unit rates—$0.40 per ounce OR 2.5 ounces per dollar—and the word following “per” always tells you which quantity went on the bottom.',
    foundationalPrinciples: [
      {
        title: 'Standardizing to One Unlocks Fair Comparison',
        explanation:
          'Once two options are expressed per 1 identical unit, comparing them requires nothing more than comparing two numbers.',
      },
      {
        title: 'Per Names the Denominator Quantity',
        explanation:
          'Dollars per ounce divides dollars by ounces; ounces per dollar divides ounces by dollars—both true, answering sister questions.',
      },
      {
        title: 'Unit Rate Scales Linearly to Any Target',
        explanation:
          'Knowing 1 ounce costs $0.35 lets you price 10 ounces, 24 ounces, or x ounces with a single multiplication.',
      },
    ],
    storyResolution:
      'At 35 cents per ounce versus 40 cents per ounce, the 18-ounce box wins cleanly—saving five cents on every single ounce you pour.',
  },
  'math-c-3-4': {
    storyTitle: 'Three Free-Throw Shooters and One Shared Scoreboard',
    storyHook:
      'Three basketball players compare practice stats: Ana made 17 of 20 shots, Ben made 21 of 25, and Cleo made 43 of 50. Comparing 17/20, 21/25, and 43/50 in raw fractions feels foggy—until everyone translates their streak into shots made “per 100 attempts.”',
    contextWhyItMatters:
      'Percentages give science, medicine, polls, and battery indicators one universal 100-grid ruler so anyone can grasp proportions at a glance.',
    basicsPlainLanguage:
      '“Per-cent” literally means “per hundred.” Writing 85% is just compact shorthand for the fraction 85/100 or the decimal 0.85. Zero percent means none, 50% means half, 100% means one complete whole, and percentages above 100%—like 150%—are completely real whenever a new amount grows past 1.5 times its original baseline.',
    foundationalPrinciples: [
      {
        title: 'Percent Means Out of One Hundred',
        explanation:
          'Every percentage p% equals p/100 and 0.01 × p—three interchangeable outfits worn by the exact same number.',
      },
      {
        title: 'Mental Benchmarks Speed Everyday Estimates',
        explanation:
          'Finding 10% (divide by 10) and 5% (half of 10%) lets you assemble 15% tips or 35% discounts in seconds.',
      },
      {
        title: 'Values Above 100% Measure Growth Past One Whole',
        explanation:
          '200% of a target simply means 2 full copies of that baseline, while 0.5% means half of a single hundredth.',
      },
    ],
    storyResolution:
      'On a shared 100-shot scale, Ana shoots 85%, Ben 84%, and Cleo 86%—crowning Cleo by a single basket once everyone stands on the same hundred-grid.',
  },
  'math-c-3-5': {
    storyTitle: 'Decoding a Dead Laptop Battery Estimate',
    storyHook:
      'Your laptop warns: “15% battery remaining—36 minutes left.” From that single pop-up, how long would a full 100% charge last on this workload? People who memorize “formula triangles” often guess whether to multiply or divide—whereas one clear balance sentence solves all three percent puzzles forever.',
    contextWhyItMatters:
      'Whether finding tax on a bill, what percent of data arrived, or the original total from a partial sample, one multiplicative equation handles every case cleanly.',
    basicsPlainLanguage:
      'Every percent relationship says the exact same thing in plain English: Part = (Percent as a decimal) × Whole. Here, 36 minutes IS 15% (0.15) OF the full battery Whole: 36 = 0.15 × Whole. Instead of memorizing three separate rules, write that one sentence, plug in the two facts you know, and undo multiplication with division when needed!',
    foundationalPrinciples: [
      {
        title: 'One Equation Replaces Three Memorized Rules',
        explanation:
          'Part = Rate × Whole handles missing parts, missing rates, and missing wholes using basic inverse operations.',
      },
      {
        title: 'One-Percent Unit Bridges Build Intuition',
        explanation:
          'If 15% equals 36 minutes, dividing by 15 shows 1% equals 2.4 minutes—so 100% must equal 240 minutes (4 hours).',
      },
      {
        title: 'Sanity Check Against the Whole',
        explanation:
          'Whenever the percentage is under 100%, the Part must stay smaller than the Whole—instantly catching upside-down division.',
      },
    ],
    storyResolution:
      'Dividing 36 minutes by 0.15 reveals a 240-minute (4-hour) full battery capacity—proving one clear relationship beats memorized tricks every time.',
  },
  'math-c-3-6': {
    storyTitle: 'The Jacket Marked Up 20%, Then Discounted 20%',
    storyHook:
      'A boutique raises a $100 jacket’s price by 20% before winter, then puts a bright “20% OFF!” tag on it in January. Shoppers naturally assume +20% followed by −20% lands right back at $100—so why does the register ring up $96 instead?',
    contextWhyItMatters:
      'Percent-change traps trip up investors, journalists, and shoppers daily because people overlook that the second percentage acts on a brand-new baseline.',
    basicsPlainLanguage:
      'The +20% markup took 20% of $100, adding $20 to reach $120. But the January −20% discount takes 20% of the NEW $120 price—subtracting $24 to land at $96! Cleaner still: use growth multipliers. Increasing by 20% multiplies by 1.20; decreasing by 20% multiplies by 0.80; and 1.20 × 0.80 = 0.96, which is 4% below where you started.',
    foundationalPrinciples: [
      {
        title: 'Percent Change Always Anchors to the Starting Base',
        explanation:
          'A 20% cut from a larger number removes more dollars than a 20% boost added to a smaller number.',
      },
      {
        title: 'Multipliers Chain Changes in One Step',
        explanation:
          'Representing +r% as (1 + r) and −r% as (1 − r) lets consecutive changes multiply cleanly without intermediate confusion.',
      },
      {
        title: 'Plus r Then Minus r Shrinks by r Squared',
        explanation:
          'Because (1 + r)(1 − r) = 1 − r², any symmetric up-and-down percent swing always finishes slightly below the start.',
      },
    ],
    storyResolution:
      'Multiplying $100 × 1.20 × 0.80 lands straight on $96—showing why tracking the shifting baseline keeps you immune to headline percent illusions.',
  },
  'math-c-3-7': {
    storyTitle: 'If a Toddler Doubles Height by Age Four…',
    storyHook:
      'At birth, Leo was 50 centimeters long; by his second birthday he reached 88 centimeters. If you applied a blind proportion and doubled again by age 4, 8, and 16, teenage Leo would tower past a two-story house! Clearly, not every pair of growing numbers is proportional.',
    contextWhyItMatters:
      'Spotting true proportionality—and catching sneaky fixed-fee or curved impostors—prevents bad extrapolations in science labs, pricing plans, and engineering.',
    basicsPlainLanguage:
      'Two quantities y and x are proportional ONLY when y = k · x for one fixed constant k. That single rule creates two instant acid tests: first, zero input must give zero output (0 hours rented = $0); second, doubling x must strictly double y everywhere. Add even a $5 flat entry fee (y = 5 + 3x), and the graph misses (0, 0), breaking proportionality!',
    foundationalPrinciples: [
      {
        title: 'Constant Ratio y Over x Everywhere',
        explanation:
          'In a true proportion, dividing y by x at every nonzero data point yields the exact same constant of proportionality k.',
      },
      {
        title: 'Straight Line Through the Origin Test',
        explanation:
          'Graphing a proportional relationship always produces a straight line passing directly through (0, 0) with slope k.',
      },
      {
        title: 'Fixed Starting Fees Break Doubling',
        explanation:
          'When a scooter costs $3 to unlock plus $2 per mile, 1 mile costs $5 and 2 miles cost $7—doubling distance fails to double cost.',
      },
    ],
    storyResolution:
      'Checking (0, 0) and constant k protects you from “cross-multiplying everything in sight”—separating genuine linear scaling from curved or offset relationships.',
  },
  'math-c-3-8': {
    storyTitle: 'The $327 Million Spacecraft Lost Over Pound-Seconds',
    storyHook:
      'In September 1999, NASA’s Mars Climate Orbiter fired its thrusters to enter Martian orbit—and burned up in the atmosphere because one ground software team output thrust in English pound-seconds while the spacecraft navigation code expected metric newton-seconds.',
    contextWhyItMatters:
      'Dimensional analysis—treating units like cancelable algebraic symbols—is the single most reliable guardrail across physics, chemistry, medicine, and engineering.',
    basicsPlainLanguage:
      'Since 1,000 meters equals 1 kilometer, the fraction (1,000 m / 1 km) equals 1! Multiplying any measurement by a “fancy form of 1” changes the unit outfits without changing the physical length or speed. Arrange each conversion fraction so unwanted units sit diagonally across top and bottom and cancel out, leaving only the target unit standing.',
    foundationalPrinciples: [
      {
        title: 'Conversion Ratios Multiply by Exact One',
        explanation:
          'Because numerator and denominator name the exact same physical amount, multiplying converts units without altering reality.',
      },
      {
        title: 'Units Cancel Diagonally Like Factors',
        explanation:
          'If you accidentally flip a conversion upside down, you get absurd units like km²/m instead of meters—catching the slip immediately.',
      },
      {
        title: 'Square and Cube Units Convert Every Dimension',
        explanation:
          'Because 1 meter is 100 cm along both length and width, 1 square meter holds 100 × 100 = 10,000 square centimeters.',
      },
    ],
    storyResolution:
      'Writing units explicitly on every fraction makes mismatched systems scream on the page long before a rocket—or a dosage calculation—ever leaves the pad.',
  },
  'math-c-3-9': {
    storyTitle: 'All of Earth’s History on One Classroom Meterstick',
    storyHook:
      'Hold a 1-meter wooden ruler horizontally from left (Earth’s birth 4.54 billion years ago) to right (today). If you asked a friend to mark where Tyrannosaurus rex walked or where all recorded human history fits, most people guess somewhere near the middle—until proportional scaling squeezes human writing into the width of a microscopic dust grain at the very tip.',
    contextWhyItMatters:
      'Scale models let architects shrink skyscrapers onto blueprints, biologists enlarge cells onto posters, and geologists make billions of years graspable.',
    basicsPlainLanguage:
      'A scale strip uses one constant conversion factor across the entire line: 1,000 millimeters ÷ 4,540 million years ≈ 0.22 millimeters per million years. Once that unit scale is locked, every event lands at its honest proportional address—early oceans near the left end, dinosaurs just 14.5 millimeters from the right tip, and pyramids thinner than a brushstroke at 999.999 mm.',
    foundationalPrinciples: [
      {
        title: 'One Scale Factor Governs the Entire Model',
        explanation:
          'Every millimeter on the meterstick represents 4.54 million years—keeping relative time gaps completely faithful.',
      },
      {
        title: 'Linear Scales Reveal True Proportions',
        explanation:
          'Seeing 88% of Earth’s timeline pass before complex animals appear corrects compressed textbook timelines instantly.',
      },
      {
        title: 'Extreme Spans Invite Zoomed Inset Strips',
        explanation:
          'When two events crowd within 0.01 mm at the tip, magnifying the final millimeter by ×1,000 preserves proportional honesty.',
      },
    ],
    storyResolution:
      'That single 1-meter strip turns abstract billions into physical millimeters you can point to with your finger—connecting middle-school ratios directly to cosmic deep time.',
  },
  'math-c-4-1': {
    storyTitle: 'Descending Below Sea Level in Death Valley',
    storyHook:
      'Drive down into Badwater Basin in California and the roadside elevation sign reads “−86 meters.” Nobody dug an anti-matter mountain—the minus sign simply tells you that if sea level is our chosen zero floor, you are standing 86 meters below that reference mark.',
    contextWhyItMatters:
      'Signed numbers let one clean number line describe temperatures below freezing, ocean depths, financial debts, and backward motion without inventing separate formulas for each.',
    basicsPlainLanguage:
      'Extend the familiar whole-number line leftward past 0 like a mirror! Every positive number +a to the right of zero has a twin opposite −a the exact same distance to the left. On this horizontal line, “greater than” ALWAYS means farther right: so −2°C is warmer (greater) than −10°C, even though 10 looks bigger as an unsigned count.',
    foundationalPrinciples: [
      {
        title: 'Zero Acts as the Mirror Reference Point',
        explanation:
          'Positive and negative signs measure opposite directions relative to a chosen zero baseline like sea level or freezing.',
      },
      {
        title: 'Farther Right Always Means Greater',
        explanation:
          'Because −3 sits to the right of −8 on the number line, −3 > −8 just as −3°C is warmer than −8°C.',
      },
      {
        title: 'Opposites Cancel Back to Zero',
        explanation:
          'Stepping +a and then −a lands squarely back at 0, making opposites natural additive partners.',
      },
    ],
    storyResolution:
      'Once negative numbers live as mirror addresses left of zero, comparing elevations, debts, and winter lows becomes as visual as glancing left and right along a ruler.',
  },
  'math-c-4-2': {
    storyTitle: 'Two Drones Parked on Opposite Sides of Home Base',
    storyHook:
      'A delivery drone flies 6 kilometers east (+6) while an identical drone flies 6 kilometers west (−6). Their GPS coordinates have opposite signs, yet when both return to base, their batteries burned the exact same energy because distance traveled doesn’t care which compass direction you pointed.',
    contextWhyItMatters:
      'Absolute value measures pure magnitude—error tolerance in labs, distance between two points, and speed versus velocity—whenever size matters without sign.',
    basicsPlainLanguage:
      'Vertical bars |x| ask one simple geometric question: “How many steps away from 0 is x on the number line?” Both +6 and −6 sit 6 steps from 0, so |6| = 6 and |−6| = 6. More generally, |a − b| measures the distance between ANY two numbers a and b without worrying which one is larger!',
    foundationalPrinciples: [
      {
        title: 'Distance From Zero Is Never Negative',
        explanation:
          'You cannot stand fewer than zero steps away from home base, so |x| ≥ 0 for every real number x.',
      },
      {
        title: 'Two Mirror Points Share Each Positive Distance',
        explanation:
          'Solving |x| = 6 uncovers both +6 and −6 because two symmetric directions sit 6 units from zero.',
      },
      {
        title: 'Absolute Difference Measures Any Gap',
        explanation:
          'Whether you compute |3 − (−5)| or |−5 − 3|, both give 8—the exact span separating −5 and +3.',
      },
    ],
    storyResolution:
      'Separating “how far” (|x| = 6 km) from “which way” (+ or −) gives engineers a crisp symbol for pure size and error bounds.',
  },
  'math-c-4-3': {
    storyTitle: 'Hot-Air Balloons: Flame Puffs and Sandbags',
    storyHook:
      'Imagine piloting a hot-air balloon hovering at altitude. Adding a puff of hot air (+1) lifts you up; tossing on a heavy sandbag (−1) pulls you down. Now ask what happens when you DROP (subtract) three heavy sandbags overboard: − (−3) makes the balloon rise +3 meters!',
    contextWhyItMatters:
      'Having both a physical cancellation model (balloon/charges) and a number-line arrow model makes signed addition and subtraction intuitive for life.',
    basicsPlainLanguage:
      'Think of positive and negative units as zero-pairs (+1 and −1 cancel to 0). Adding two negatives (−4 + −3) piles up more sandbags to reach −7. Adding mixed signs (+5 + −2) cancels two zero-pairs and leaves +3. And subtracting ANY number is identical to adding its opposite: removing a debt or dropping a sandbag pushes you upward!',
    foundationalPrinciples: [
      {
        title: 'Opposite Pairs Neutralize to Zero',
        explanation:
          'Each +1 cancels one −1 cleanly, so when signs differ, the larger magnitude wins by the leftover difference.',
      },
      {
        title: 'Subtracting Means Adding the Opposite',
        explanation:
          'Rewriting a − b as a + (−b) turns every signed subtraction—including a − (−3) = a + 3—into straightforward addition.',
      },
      {
        title: 'Arrow Walks Confirm Every Sign',
        explanation:
          'Starting at a, adding +b steps right while adding −b steps left—giving an instant visual check on the number line.',
      },
    ],
    storyResolution:
      'Tossing 3 sandbags overboard lightens the basket so the balloon climbs 3 meters—turning “minus a negative is a plus” from a chant into physical common sense.',
  },
  'math-c-4-4': {
    storyTitle: 'Playing a Backward Video in Reverse',
    storyHook:
      'Film a person walking backward (leftward, at −2 meters per second). Now play that video clip IN REVERSE (−3 seconds into the past): on your screen, where was the walker 3 seconds ago? Six meters to the RIGHT (+6)! Somehow two reversals combined to point forward.',
    contextWhyItMatters:
      'Why (−2) × (−3) = +6 puzzles almost everyone who only learned rules by rote; seeing both the motion story and pattern consistency makes algebra’s sign laws click forever.',
    basicsPlainLanguage:
      'Think of multiplying by −1 as a 180° flip across zero on the number line. Flip +2 once and you land at −2; flip it a second time and you land right back on the positive side at +2! You can also watch the pattern table: (−2)×2 = −4, (−2)×1 = −2, (−2)×0 = 0—each step down adds +2, forcing (−2)×(−1) = +2 to keep arithmetic unbroken.',
    foundationalPrinciples: [
      {
        title: 'Negative Multipliers Flip Direction Across Zero',
        explanation:
          'Scaling by +k stretches in place, whereas scaling by −k stretches by k AND reflects across 0.',
      },
      {
        title: 'Two Reflections Restore Original Orientation',
        explanation:
          'Turning around twice faces you forward again, so the product or quotient of two negatives is always positive.',
      },
      {
        title: 'Distributivity Demands Consistency',
        explanation:
          'Because −2 × (3 + (−3)) must equal −2 × 0 = 0, (−6) plus (−2)(−3) can only balance to zero if (−2)(−3) = +6.',
      },
    ],
    storyResolution:
      'Rewinding backward motion lands in positive territory AND preserves every law of algebra—giving two independent proofs why negative times negative must be positive.',
  },
  'math-c-4-5': {
    storyTitle: 'King Shirham’s Chessboard Wheat Surprise',
    storyHook:
      'According to legend, the inventor of chess asked for a modest-sounding reward: 1 grain of wheat on square one, 2 on square two, 4 on square three—doubling across all 64 squares. The king agreed before doing the math, never guessing that 2⁶³ grains weighs more than a trillion tons of wheat.',
    contextWhyItMatters:
      'Exponents give scientists, computer engineers, and economists compact notation for repeated multiplication—and prevent confusing 2⁵ (32) with 2 × 5 (10).',
    basicsPlainLanguage:
      'In the expression bⁿ, the base b is the factor being multiplied, and the small raised exponent n counts how many copies of b multiply together: 2⁵ = 2 × 2 × 2 × 2 × 2 = 32. Watch parentheses carefully with negatives: (−3)² squares the whole (−3)×(−3) = +9, whereas −3² applies the exponent to 3 first and negates the result (−9).',
    foundationalPrinciples: [
      {
        title: 'Exponents Count Multiplicative Factors',
        explanation:
          'Whereas 3 × 4 adds three fours (12), 3⁴ multiplies four threes (81)—climbing dramatically faster.',
      },
      {
        title: 'Parentheses Control What Gets Repeated',
        explanation:
          'An exponent only grabs what sits immediately beneath it unless parentheses bundle a minus sign or fraction inside.',
      },
      {
        title: 'Dimensional Powers Name Squares and Cubes',
        explanation:
          'Side s squared (s²) counts area tiles on a flat square, and s cubed (s³) counts unit cubes filling a 3D box.',
      },
    ],
    storyResolution:
      'Compact exponent notation lets us write that chessboard’s final square cleanly as 2⁶³—capturing sixty-three doublings in three tiny characters.',
  },
  'math-c-4-6': {
    storyTitle: 'Stepping Down the Powers Ladder Past Zero',
    storyHook:
      'Ask ten adults what 5⁰ or 2⁻³ equals: half will guess 5⁰ = 0 and the other half will guess 2⁻³ = −8! Neither is true—and you don’t have to take anyone’s word for it, because walking down a simple division ladder forces both answers right before your eyes.',
    contextWhyItMatters:
      'Zero and negative exponents unify giant cosmic powers (10⁹) and microscopic atomic powers (10⁻⁹) into one seamless arithmetic rulebook.',
    basicsPlainLanguage:
      'Watch powers of 2 step down by dividing by 2 each time: 2³ = 8, 2² = 4, 2¹ = 2. Divide by 2 one more time to reach 2⁰: 2 ÷ 2 = 1! Keep dividing by 2 into negative territory: 2⁻¹ = 1/2, 2⁻² = 1/4, 2⁻³ = 1/8. Negative exponents NEVER make a positive base negative—they simply mean reciprocal division!',
    foundationalPrinciples: [
      {
        title: 'Multiplying Same Bases Adds Factor Counts',
        explanation:
          'Joining a chain of m copies of a with n more copies gives m + n total copies: aᵐ · aⁿ = aᵐ⁺ⁿ.',
      },
      {
        title: 'Dividing Same Bases Subtracts Exponents',
        explanation:
          'Canceling matching factors top and bottom explains both a⁵/a² = a³ and a³/a³ = a⁰ = 1 (for any a ≠ 0).',
      },
      {
        title: 'Negative Exponents Mean Reciprocals, Not Minus Signs',
        explanation:
          'Writing a⁻ⁿ means 1 / aⁿ—shrinking toward zero through division rather than crossing into negative numbers.',
      },
    ],
    storyResolution:
      'Once you see every step down the exponent staircase divides by the base, 5⁰ = 1 and 2⁻³ = 1/8 stop looking strange and become inevitable.',
  },
  'math-c-4-7': {
    storyTitle: 'The Diagonal Shortcut That Broke Greek Fractions',
    storyHook:
      'Walk straight across the diagonal of a 1-meter by 1-meter patio tile. The ancient Pythagoreans believed every length in nature could be written as a neat whole-number ratio—until one thinker proved that this innocent diagonal, √2 meters long, can NEVER be written as a fraction of whole numbers!',
    contextWhyItMatters:
      'Square roots invert squaring in geometry, physics formulas, and statistics, while irrational numbers fill the microscopic holes left between fractions on the real number line.',
    basicsPlainLanguage:
      'If a square tile covers Area = 25 square units, its side length must be the positive number that multiplies by itself to give 25: √25 = 5. What if Area = 2? Since 1² = 1 (too small) and 2² = 4 (too big), √2 lives smoothly between 1 and 2—right around 1.414—with non-repeating decimals that go on forever, yet its geometric length on the patio tile is rock-solid exact.',
    foundationalPrinciples: [
      {
        title: 'Square Roots Ask for the Square’s Side Length',
        explanation:
          'For A ≥ 0, the principal root √A names the unique non-negative side length whose square equals A.',
      },
      {
        title: 'Perfect Squares Bracket Every Other Root',
        explanation:
          'Because 9 < 11 < 16, you know immediately without a calculator that √11 sits between 3 and 4 (closer to 3).',
      },
      {
        title: 'Irrational Numbers Have Exact Locations',
        explanation:
          'Even though √2 and π never terminate or repeat as decimals, each occupies one razor-sharp point on the continuous number line.',
      },
    ],
    storyResolution:
      'That 1-by-1 tile diagonal proves the real number line holds more than fractions—and sandwiching √A between perfect squares lets you estimate any root in seconds.',
  },
  'math-c-4-8': {
    storyTitle: 'Taming Twenty-Three Zeros Without Going Cross-Eyed',
    storyHook:
      'Try reading 0.0000000001 meters (the width of a hydrogen atom) or 5,970,000,000,000,000,000,000,000 kg (Earth’s mass) aloud without losing your place! One dropped zero changes a planet into an asteroid, which is why scientists pack long zero trails into scientific notation.',
    contextWhyItMatters:
      'Chemistry moles, astronomy light-years, computer clock hertz, and microchip nanometers all communicate in a × 10ⁿ so scale jumps out in a split second.',
    basicsPlainLanguage:
      'Scientific notation splits every number into two clean parts: a readable front number a between 1 and 10 (1 ≤ |a| < 10), multiplied by a power of ten 10ⁿ that immediately announces the scale. Positive n means a big number (10²⁴ shifts 24 places bigger); negative n means a tiny microscopic fraction (10⁻¹⁰ shifts 10 places smaller).',
    foundationalPrinciples: [
      {
        title: 'Front Coefficient Shows Digits, Power Shows Scale',
        explanation:
          'Writing 5.97 × 10²⁴ separates precision digits (5.97) from magnitude (10²⁴) so your eye never counts zeros manually.',
      },
      {
        title: 'Exponent Laws Make Giant Arithmetic Simple',
        explanation:
          'Multiplying (3 × 10⁸) by (2 × 10⁵) just multiplies 3 × 2 = 6 and adds exponents 8 + 5 = 13 to get 6 × 10¹³.',
      },
      {
        title: 'Re-Normalize Whenever Front Drifts Past Ten',
        explanation:
          'If multiplying front parts yields 15 × 10⁶, trading a factor of 10 restores standard form: 1.5 × 10⁷.',
      },
    ],
    storyResolution:
      'Instead of squinting at twenty-four zeros, 1.0 × 10⁻¹⁰ m and 5.97 × 10²⁴ kg let you span from single atoms to whole planets on one tidy line.',
  },
  'math-c-4-9': {
    storyTitle: 'Enrico Fermi and the Piano Tuners of Chicago',
    storyHook:
      'Physicist Enrico Fermi was famous for asking seemingly impossible questions—like “Roughly how many piano tuners work in Chicago?”—and landing remarkably close to the phonebook count in two minutes on the back of an envelope using powers of ten.',
    contextWhyItMatters:
      'Order-of-magnitude thinking lets scientists, founders, and engineers test whether an idea is physically plausible before spending months building it.',
    basicsPlainLanguage:
      'An “order of magnitude” means one factor of 10. Two quantities that differ by 3 orders of magnitude differ by 10³ = 1,000 times! When you chain rough estimates—population (~3×10⁶), households, pianos, tunings per year—slight overestimates and underestimates tend to partially cancel, landing you in the right power-of-ten ballpark rapidly.',
    foundationalPrinciples: [
      {
        title: 'Subtract Exponents to Compare Giant Scales',
        explanation:
          'Dividing ~10¹¹ stars in a galaxy by ~10⁸ seconds in three years shows instantly you would need ~10³ stars/sec to count them.',
      },
      {
        title: 'Geometric Midpoints Split Powers of Ten',
        explanation:
          'Because √10 ≈ 3.16, quantities below ~3.2 × 10ⁿ sit closer in order of magnitude to 10ⁿ while larger ones round toward 10ⁿ⁺¹.',
      },
      {
        title: 'Break Unknowns Into Everyday Factors',
        explanation:
          'Replacing one mysterious number with three or four familiar rates turns “impossible guesses” into transparent arithmetic.',
      },
    ],
    storyResolution:
      'Chaining clean powers of ten narrows Chicago’s piano tuners right around ~10²—proving back-of-the-envelope math is a superpower for reality-checking the world.',
  },
  'math-c-5-1': {
    storyTitle: 'Predicting Seating for the Hundredth Banquet Table',
    storyHook:
      'Imagine lining square café tables end-to-end down a sunny courtyard: 1 table seats 4 people, 2 joined tables seat 6, and 3 joined tables seat 8. If 100 tables are booked for Saturday’s festival, sketching 100 squares on a napkin is painful—unless you spot the visual rule hiding in the seats!',
    contextWhyItMatters:
      'Algebra begins the moment you stop counting one case at a time and capture a growing pattern in a general rule that works for ANY step n.',
    basicsPlainLanguage:
      'Look at where people actually sit on n joined tables: every single table holds 2 people on its top and bottom edges (that’s 2n seats), plus 1 person capped on the far left end and 1 on the far right end (+2)! So n tables always seat 2n + 2 people. Seeing HOW the geometry grows writes the formula directly without blind guessing.',
    foundationalPrinciples: [
      {
        title: 'Constant Step Growth Signals a Multiplier',
        explanation:
          'Adding +2 seats every time n increases by 1 means the formula contains 2 × n as its growing engine.',
      },
      {
        title: 'Anchor Offset Comes From the Fixed Pieces',
        explanation:
          'The two end-cap chairs never change whether you have 1 table or 100 tables, contributing the +2 constant.',
      },
      {
        title: 'Different Visual Slices Build Equivalent Rules',
        explanation:
          'Counting 4 on the first table plus 2 on the remaining (n − 1) tables gives 4 + 2(n − 1), which simplifies to the exact same 2n + 2.',
      },
    ],
    storyResolution:
      'Plugging n = 100 into 2n + 2 gives 202 chairs in three seconds—showing how algebra turns visual patterns into effortless predictions.',
  },
  'math-c-5-2': {
    storyTitle: 'Why Letters Joined Numbers in the First Place',
    storyHook:
      'Before the late 1500s, mathematicians wrote algebra out in long tangled sentences like “Take the unknown thing, multiply it by itself, and add three of the thing…” When François Viète and René Descartes started using single letters like x, t, and k, pages of dense prose shrank into crystal-clear lines.',
    contextWhyItMatters:
      'Knowing whether a letter acts as a mystery unknown to solve for, a varying input, or a tunable setting keeps physics, coding, and math formulas crystal clear.',
    basicsPlainLanguage:
      'A variable is simply a named placeholder representing a number—never a mysterious non-number! It wears three helpful hats depending on context: an UNKNOWN pinned down by a clue (2x + 3 = 11), a VARYING QUANTITY that sweeps across values (like elapsed time t), or a PARAMETER that sets the scenario (like tax rate r). Every law of arithmetic still applies to it.',
    foundationalPrinciples: [
      {
        title: 'Same Letter Means Same Value Inside One Problem',
        explanation:
          'Wherever x appears twice in an expression like x² + 3x, plugging in x = 4 substitutes 4 into every single x slot.',
      },
      {
        title: 'Juxtaposition Means Quiet Multiplication',
        explanation:
          'Writing 5t means 5 × t (not fifty-something!), keeping expressions compact and visually distinct from × signs.',
      },
      {
        title: 'Distinguish Unknowns, Inputs, and Parameters',
        explanation:
          'In d = v·t, constant speed v sets the parameter while time t varies to determine distance d.',
      },
    ],
    storyResolution:
      'Once you treat letters as ordinary numbers wearing name tags, evaluating and rearranging formulas feels just as natural as working with 5s and 10s.',
  },
  'math-c-5-3': {
    storyTitle: 'The Two-Pan Brass Scale in an Apothecary Shop',
    storyHook:
      'Write “8 + 4 = ☐ + 5” on a chalkboard and ask young students what goes in the box: remarkably, many write 12! Years of calculator buttons train people to read “=” as “spit out the answer now” rather than Welsh mathematician Robert Recorde’s original 1557 vision: two parallel lines of identical length because nothing could be more equal.',
    contextWhyItMatters:
      'Reading “=” as symmetric balance rather than a one-way “compute” arrow is the single biggest mindset leap from arithmetic into real equation solving and programming.',
    basicsPlainLanguage:
      'Picture an equation as a level two-pan brass balance scale. The left pan (8 + 4) weighs 12, so the right pan (☐ + 5) must ALSO weigh 12—meaning the box holds 7! Because the scale is balanced, whatever you add, subtract, multiply, or divide on the left pan MUST be done identically to the right pan to keep the beam level.',
    foundationalPrinciples: [
      {
        title: 'Equals Declares Same Worth on Both Sides',
        explanation:
          'An equation states that two expressions name the exact same number, whether written 12 = x + 5 or x + 5 = 12.',
      },
      {
        title: 'Identical Actions Preserve Balance',
        explanation:
          'Removing 5 weights from both pans keeps a balanced scale level while stripping clutter away from the unknown.',
      },
      {
        title: 'Never Chain Unbalanced Scratch Steps With Equals',
        explanation:
          'Writing “8 + 4 = 12 + 5 = 17” breaks truth because 8 + 4 does not equal 17; keep each = statement genuinely balanced.',
      },
    ],
    storyResolution:
      'Seeing those two parallel bars as a level scale makes 8 + 4 = 7 + 5 obvious at a glance and prepares you to solve any equation cleanly.',
  },
  'math-c-5-4': {
    storyTitle: 'Sorting Mixed Fruit Crates at the Market',
    storyHook:
      'A grocer unloads 3 crates of apples, 2 crates of bananas, 4 more crates of apples, and 1 loose apple. Nobody calls that “9 apple-bananas”—she naturally stacks like with like: 7 crates of apples, 2 crates of bananas, and 1 loose apple.',
    contextWhyItMatters:
      'Simplifying equivalent expressions trims cluttered formulas down to their leanest form while guaranteeing they produce the exact same output for every input.',
    basicsPlainLanguage:
      'Two algebraic expressions are equivalent when they evaluate to the exact same number for EVERY choice of the variable—like 3x + 2y + 4x + 1 and 7x + 2y + 1. You can combine “like terms” (terms with the exact same variable and exponent, like 3x and 4x) because 3 copies of x plus 4 copies of x make 7 copies of x—while x and x² stay separate just like rods and squares!',
    foundationalPrinciples: [
      {
        title: 'Only Matching Variable Powers Combine Directly',
        explanation:
          '3x and 4x count the same unit x to make 7x, whereas 3x + 4x² mixes lengths with areas and stays uncombined.',
      },
      {
        title: 'Equivalent Expressions Match at Every Test Input',
        explanation:
          'Substituting a quick test number like x = 2 into before-and-after forms catches sign or grouping slips immediately.',
      },
      {
        title: 'Signs Travel Attached to Their Following Term',
        explanation:
          'Reading 5x − 2 + 3x as 5x + (−2) + 3x ensures the minus sign stays glued to 2 whenever you reorder terms.',
      },
    ],
    storyResolution:
      'Grouping 3x + 4x into 7x while keeping 2y and 1 distinct works for the exact same common-sense reason crates of apples don’t merge with bananas.',
  },
  'math-c-5-5': {
    storyTitle: 'Pricing Combo Lunch Bags for a Field Trip',
    storyHook:
      'You pack 4 identical lunch bags, and inside EACH bag sits one $x sandwich and one $3 cookie. You can calculate the total bill two ways: price one bag (x + 3) and multiply by 4, OR pay for all 4 sandwiches (4x) plus all 4 cookies ($12). Forgetting to multiply the cookie gives free cookies away!',
    contextWhyItMatters:
      'The distributive property a(b + c) = ab + ac bridges multiplication and addition—driving mental arithmetic, expanding parentheses, and factoring backward in algebra.',
    basicsPlainLanguage:
      'Draw a rectangle of height a and split its width into b + c. Its total area a(b + c) equals the left sub-rectangle ab plus the right sub-rectangle ac! Every term inside the parentheses gets scaled by the outside factor—and when a minus sign sits outside, like −2(x − 5), distributing −2 across both x and −5 flips the second sign cleanly to −2x + 10.',
    foundationalPrinciples: [
      {
        title: 'Outside Factor Scales Every Inside Term',
        explanation:
          'In 4(x + 3), all four bags contain both items, requiring 4·x + 4·3 = 4x + 12 rather than 4x + 3.',
      },
      {
        title: 'Factoring Runs Distributivity in Reverse',
        explanation:
          'Pulling a shared factor out of 6x + 15 rewrites it cleanly as 3(2x + 5), exposing common structure.',
      },
      {
        title: 'Watch Negative Signs Across Parentheses',
        explanation:
          'Treating −(x − 4) as (−1)(x + (−4)) distributes (−1) to every piece, yielding −x + 4 without guesswork.',
      },
    ],
    storyResolution:
      'Whether you picture lunch bags or split rectangles, 4(x + 3) = 4x + 12 guarantees neither the sandwiches nor the cookies ever get left behind.',
  },
  'math-c-5-6': {
    storyTitle: 'Unwrapping a Gift Box in Reverse Order',
    storyHook:
      'Think about wrapping a birthday gift: first you place the watch inside a box, and second you tie a ribbon around the outside. When your friend unwraps it, she doesn’t reach through the ribbon first—she unties the outer ribbon first, then opens the inner box!',
    contextWhyItMatters:
      'Solving linear equations like 3x + 7 = 22 is the everyday workhorse of science, budgeting, and coding—and the “unwrap in reverse” story makes every step obvious.',
    basicsPlainLanguage:
      'Look at what happened to x in 3x + 7 = 22: first x was multiplied by 3, and then 7 was added. To isolate x on our balanced scale, undo those operations in reverse order using inverse pairs! First undo +7 by subtracting 7 from both sides (3x = 15); then undo ×3 by dividing both sides by 3 (x = 5). Plug 5 back in—3(5) + 7 = 22—and you KNOW you’re right.',
    foundationalPrinciples: [
      {
        title: 'Inverse Operations Undo Each Other',
        explanation:
          'Subtraction undoes addition and division undoes nonzero multiplication, peeling layers cleanly off the unknown.',
      },
      {
        title: 'Unwrap Outer Layers Before Inner Multipliers',
        explanation:
          'Undoing the loose +7 term before dividing by 3 avoids unnecessary fractions until the very final step.',
      },
      {
        title: 'Substitution Proves Your Answer Certain',
        explanation:
          'Algebra is self-checking: plugging your solution back into the original equation verifies balance with 100% certainty.',
      },
    ],
    storyResolution:
      'Untying +7 first and opening ×3 second reveals x = 5 effortlessly—and checking 3(5) + 7 = 22 means you never have to wonder whether your algebra worked.',
  },
  'math-c-5-7': {
    storyTitle: 'When Does the Gym Membership Beat Day Passes?',
    storyHook:
      'Climbing Gym A charges $12 per visit with zero signup fee. Climbing Gym B charges a $30 signup fee plus $7 per visit. After how many climbing sessions do both plans cost the exact same dollar amount—and what if two plans have parallel rates that NEVER cross?',
    contextWhyItMatters:
      'Equations with variables on both sides model break-even decisions, catching-up motion problems, and engineering trade-offs across two competing options.',
    basicsPlainLanguage:
      'Set the two cost formulas equal: 12v = 30 + 7v. Right now v sits on both pans of the scale! Subtract 7v from both sides to gather all variables onto one pan: 5v = 30, giving v = 6 visits. What if all variables cancel out? Landing on a false statement like 0 = 10 means NO solution (parallel lines); landing on 10 = 10 means EVERY v works (identical plans).',
    foundationalPrinciples: [
      {
        title: 'Gather Variable Terms Onto One Pan First',
        explanation:
          'Subtracting 7v from both sides collects the unknown in one place, turning a two-sided puzzle into a familiar one-step equation.',
      },
      {
        title: 'Break-Even Point Marks Where Regimes Flip',
        explanation:
          'At v = 6 visits both gyms cost $72; fewer than 6 favors Gym A, and more than 6 favors Gym B.',
      },
      {
        title: 'Zero-Variable Endings Diagnose Special Cases',
        explanation:
          'A contradiction like 0 = 5 signals parallel lines that never meet, while an identity like 4 = 4 signals identical plans.',
      },
    ],
    storyResolution:
      'Knowing the two plans tie at exactly 6 visits turns an intimidating wall of membership fine print into a crystal-clear choice.',
  },
  'math-c-5-8': {
    storyTitle: 'Why Multiplying by Minus One Flips Who Wins',
    storyHook:
      'Everybody agrees that 2 is less than 5 (2 < 5). Now put a minus sign in front of both numbers—comparing debts or depths of −2 meters and −5 meters—and suddenly −2 sits HIGHER (farther right) than −5: −2 > −5! Why did the inequality arrow suddenly flip around?',
    contextWhyItMatters:
      'Inequalities model real-world safety ceilings, weight limits, and budget caps where a whole range of answers works instead of just one number.',
    basicsPlainLanguage:
      'Adding or subtracting any number slides two points along the number line together, keeping left-versus-right order intact. Multiplying or dividing by a POSITIVE number stretches them without swapping sides. But multiplying or dividing by a NEGATIVE number reflects the entire number line like a mirror across 0—turning “to the left of” (<) into “to the right of” (>)!',
    foundationalPrinciples: [
      {
        title: 'Shifts and Positive Scales Preserve Order',
        explanation:
          'Adding, subtracting, or multiplying by positive numbers never swaps which point sits farther right on the line.',
      },
      {
        title: 'Negative Multipliers Mirror Left and Right',
        explanation:
          'Reflecting across zero reverses every relative position, requiring < to flip to > (and ≤ to ≥).',
      },
      {
        title: 'Solution Rays Show Infinite Valid Answers',
        explanation:
          'Unlike an equation’s single dot, x ≤ 6 shades an entire half-line of safe values, tested in a heartbeat with x = 0.',
      },
    ],
    storyResolution:
      'Seeing negative multiplication as a mirror flip across zero explains the famous sign-flip rule forever—and plugging in one test number confirms your shaded direction.',
  },
  'math-c-5-9': {
    storyTitle: 'Descartes’s Fly on the Bedroom Ceiling',
    storyHook:
      'Legend tells how philosopher René Descartes lay sick in bed watching a fly buzz from corner to corner across his tiled ceiling—and realized he could pinpoint the fly’s exact spot at any moment just by counting how many tiles EAST and how many tiles NORTH it sat from the corner.',
    contextWhyItMatters:
      'Crossing two perpendicular number lines fused ancient geometry with algebra—powering GPS maps, video-game pixels, data charts, and calculus.',
    basicsPlainLanguage:
      'Cross a horizontal x-axis and a vertical y-axis at (0, 0), called the origin. Every ordered pair (x, y) is a two-step walking address: start at (0, 0), walk x steps horizontally first (right for +, left for −), and then walk y steps vertically (up for +, down for −). Swapping (3, −2) with (−2, 3) lands in a completely different quadrant!',
    foundationalPrinciples: [
      {
        title: 'Horizontal First, Vertical Second',
        explanation:
          'In an ordered pair (x, y), the first coordinate always measures horizontal run from the origin and the second measures vertical rise.',
      },
      {
        title: 'Sign Pairs Identify Four Quadrants',
        explanation:
          '(+, +) sits top-right, (−, +) top-left, (−, −) bottom-left, and (+, −) bottom-right, while zeros land directly on an axis.',
      },
      {
        title: 'Axis Differences Measure Step Distances',
        explanation:
          'Between two points sharing a row or column, subtracting coordinates gives exact grid distance across zero.',
      },
    ],
    storyResolution:
      'That two-number ceiling address turned every algebraic equation into a visible curve—and every geometric shape into coordinates a computer can calculate.',
  },
  'math-c-5-10': {
    storyTitle: 'Why Highway Grade Signs Care About Rise Over Run',
    storyHook:
      'Driving through mountain passes, yellow warning signs alert truckers: “8% Steep Grade Ahead.” That single number warns that for every 100 meters forward (run), the road drops 8 meters vertically (rise)—a constant rate of change that holds whether you measure across 10 meters or a full kilometer.',
    contextWhyItMatters:
      'Slope connects geometric steepness on a graph directly to real-world rates of change like speed (meters per second), hourly pay, and tank fill rates.',
    basicsPlainLanguage:
      'Between any two points on a straight line, slope m equals vertical change divided by horizontal change: m = Δy / Δx = (y₂ − y₁) / (x₂ − x₁). Thanks to similar triangles, picking ANY two points on the same straight line gives the exact same ratio! Positive slope climbs left-to-right, negative falls, horizontal flat lines have slope 0, and vertical walls have undefined slope (Δx = 0).',
    foundationalPrinciples: [
      {
        title: 'Vertical Change Divided by Horizontal Step',
        explanation:
          'Slope answers “How much does y change every time x advances by +1 unit to the right?”',
      },
      {
        title: 'Similar Triangles Keep Straight-Line Slope Constant',
        explanation:
          'Doubling the horizontal step on a line automatically doubles the vertical rise, keeping Δy / Δx identical everywhere.',
      },
      {
        title: 'Zero Rise Is Flat, Zero Run Is Undefined',
        explanation:
          '0 / 5 = 0 describes a level floor, whereas 5 / 0 divides by zero—explaining why vertical lines have no numerical slope.',
      },
    ],
    storyResolution:
      'Reading slope as “change in output per 1 unit of input” lets you glance at any line graph and immediately read the physical rate driving it.',
  },
  'math-c-5-11': {
    storyTitle: 'Four Ways to Describe the Exact Same Taxi Meter',
    storyHook:
      'Step into a city cab where the meter starts at $4.00 and clicks up $2.50 per mile. The driver describes it in words, a sticker shows a fare table for 1–5 miles, the receipt prints y = 2.5x + 4, and your rideshare app draws a rising line—four different lenses on one dependable function.',
    contextWhyItMatters:
      'Moving fluently among words, tables, equations, and graphs lets you spot starting values and rates instantly in science labs, finance, and software.',
    basicsPlainLanguage:
      'A function is a reliable input-output machine: feed in one input x (miles) and it produces ONE unambiguous output f(x) (fare). For any linear function y = mx + b, b is the starting snapshot at x = 0 (where the graph crosses the y-axis), and m is the steady step added every time x increases by 1.',
    foundationalPrinciples: [
      {
        title: 'One Input Gives Exactly One Output',
        explanation:
          'A predictable rule never quotes two conflicting fares for the exact same 3-mile trip—the essence of a mathematical function.',
      },
      {
        title: 'Intercept b Captures Where You Start',
        explanation:
          'Evaluating f(0) = b links the equation’s constant, the table’s x = 0 row, and the graph’s vertical-axis crossing.',
      },
      {
        title: 'Slope m Captures How Fast You Move',
        explanation:
          'Constant first differences in the table equal the graph’s steepness m and the multiplier attached to x.',
      },
    ],
    storyResolution:
      'Once you see b = 4 as the starting flag-drop and m = 2.50 as the per-mile climb, tables, formulas, and graphs all read like dialects of one language.',
  },
  'math-c-6-1': {
    storyTitle: 'The Kitchen Door Frame Off by Quarter of an Inch',
    storyHook:
      'Imagine ordering a custom refrigerator after eyeballing your doorway with a floppy sewing tape, only to watch movers get stuck on delivery day by 4 millimeters. Every physical measurement chooses a unit AND carries an unavoidable margin of uncertainty set by the finest tick on the tool.',
    contextWhyItMatters:
      'Geometry connects idealized points and segments to real carpentry, machining, and lab experiments where units and precision decide whether parts actually fit.',
    basicsPlainLanguage:
      'Smaller unit ticks give finer precision: a millimeter ruler narrows your reading window ten times tighter than a centimeter ruler! Also keep precision separate from accuracy: a laser measure miscalibrated by +5 cm gives super-consistent (precise) readings that are systematically off target (inaccurate), whereas honest lab measurements report the reading ± half the smallest scale division.',
    foundationalPrinciples: [
      {
        title: 'Finer Scale Divisions Tighten Precision',
        explanation:
          'Smaller tick spacing shrinks the uncertainty window around the true length, though no physical ruler reaches infinite precision.',
      },
      {
        title: 'Precision Means Repeatability, Accuracy Means Truth',
        explanation:
          'Tightly clustered darts far from the bullseye are precise without being accurate; calibration aligns both.',
      },
      {
        title: 'Compound Shapes Accumulate Rounding Bounds',
        explanation:
          'Rounding four cabinet widths early can stack small errors together; keep extra guard digits until the final cut.',
      },
    ],
    storyResolution:
      'Measuring with steel millimeter ticks and respecting ± uncertainty ensures the new fridge glides cleanly through the kitchen doorway on the first try.',
  },
  'math-c-6-2': {
    storyTitle: 'Tearing the Three Corners Off Any Paper Triangle',
    storyHook:
      'Cut ANY triangle out of scrap paper—skinny, wide, or lopsided—tear off its three pointed corners, and slide those three tips together point-to-point on your desk. Like clockwork, their outer edges snap into one dead-straight 180° line every single time!',
    contextWhyItMatters:
      'Angle relationships let surveyors, animators, navigators, and structural engineers deduce unreachable corners from just one or two known turns.',
    basicsPlainLanguage:
      'An angle measures how far one ray turns around a hinge—NOT how long its drawn arms are! A full spin is 360°, so a half-turn forming a straight line is 180° and a square corner is 90°. Crossing two straight lines makes equal “vertical” angles across the X, and drawing a parallel line across a triangle’s peak reveals via alternating Z-angles why every flat triangle’s interior turns total 180°.',
    foundationalPrinciples: [
      {
        title: 'Angles Measure Rotation, Never Arm Length',
        explanation:
          'Zooming in on a 30° wedge lengthens the drawn rays on paper while leaving the 30° turn at the vertex unchanged.',
      },
      {
        title: 'Straight Lines Split 180° and X-Crossings Match',
        explanation:
          'Supplementary neighbors on a line sum to 180°, forcing opposite vertical angles across an intersection to match.',
      },
      {
        title: 'Parallel Lines Lock Triangle Sums to 180°',
        explanation:
          'Alternate interior angles copy both base corners up beside the top vertex, assembling one exact 180° straight turn.',
      },
    ],
    storyResolution:
      'That torn-paper corner trick isn’t a coincidence—parallel lines guarantee every flat triangle’s three turns add up to one clean half-spin.',
  },
  'math-c-6-3': {
    storyTitle: 'Why Bridge Trusses Use Triangles Instead of Squares',
    storyHook:
      'Bolt four wooden sticks into a square frame with single pins at the corners and push lightly sideways: the whole square flops flat into a slanted diamond! Now bolt THREE sticks into a triangle: push as hard as you can and the frame refuses to budge unless the wood itself snaps.',
    contextWhyItMatters:
      'Understanding why triangles are rigid, why circles keep constant radius, and how polygons subdivide explains bridges, bike frames, cranes, and geodesic domes.',
    basicsPlainLanguage:
      'Three fixed side lengths lock a triangle’s angles into one unique rigid shape—which is why adding a diagonal cross-brace turns a wobbly rectangle into two unshakeable triangles! Any n-sided polygon slices cleanly into (n − 2) triangles from one corner, giving total interior angle sum (n − 2) × 180°, while a circle collects every point at one exact radius r from its center.',
    foundationalPrinciples: [
      {
        title: 'Triangle Inequality Gates Possible Shapes',
        explanation:
          'Three sticks only close into a triangle when the two shorter sticks together reach strictly farther than the longest stick.',
      },
      {
        title: 'Triangulation Gives Polygons Strength and Angle Sums',
        explanation:
          'Splitting an n-gon into (n − 2) triangles both stiffens frames and proves interior angles sum to (n − 2)·180°.',
      },
      {
        title: 'Circles Enforce Constant Distance From Center',
        explanation:
          'Because every point on a wheel rim sits distance r from the axle, a rolling wheel carries a vehicle at steady height without bouncing.',
      },
    ],
    storyResolution:
      'Glance up at any steel railway bridge or roof truss and you’ll spot triangles everywhere—geometry’s simplest guarantee of structural rigidity.',
  },
  'math-c-6-4': {
    storyTitle: 'Moving Blueprints Without Stretching a Bolt Hole',
    storyHook:
      'When a game engine slides a character forward, spins a spaceship, or flips a sprite across a mirror lake, imagine the disaster if turning 45° accidentally stretched the ship wider! Animators rely on “rigid motions” that move shapes smoothly while keeping every length and angle rock-solid.',
    contextWhyItMatters:
      'Translations, rotations, and reflections define geometric congruence, crystal symmetry, molecular handedness in chemistry, and 2D/3D computer graphics.',
    basicsPlainLanguage:
      'Three basic moves preserve exact size and shape: a TRANSLATION slides every point by the same step (Δx, Δy); a ROTATION spins every point by the same angle around a pivot; and a REFLECTION flips every point perpendicularly across a mirror line (reversing left-right handedness, like a left glove turning into a right glove). Any shape that maps onto itself under one of these moves has symmetry!',
    foundationalPrinciples: [
      {
        title: 'Rigid Motions Preserve Lengths and Angles',
        explanation:
          'Sliding, turning, or flipping never stretches segments or bends corners, defining what it means for two figures to be congruent.',
      },
      {
        title: 'Reflections Reverse Orientation, Rotations Keep It',
        explanation:
          'One mirror flip swaps clockwise order to counterclockwise; two mirror flips restore original handedness.',
      },
      {
        title: 'Symmetry Means Indistinguishable After a Move',
        explanation:
          'An equilateral triangle looks identical after a 120° spin or across three mirror lines, encoding deep geometric balance.',
      },
    ],
    storyResolution:
      'Tracking coordinates through slides, turns, and mirror flips lets architects and graphics engines move complex designs with zero distortion.',
  },
  'math-c-6-5': {
    storyTitle: 'Twenty-Four Meters of Fence and the Biggest Possible Dog Run',
    storyHook:
      'You buy 24 meters of wire fencing to enclose a rectangular yard for an energetic puppy. Build a long skinny 1 m × 11 m corridor and the perimeter is 24 m, yet your puppy gets only 11 square meters of grass—while a neighbor using the EXACT same 24 meters of fence gets 36 square meters, more than three times the space!',
    contextWhyItMatters:
      'Separating boundary length (perimeter) from interior space (area) prevents a classic everyday misconception and introduces geometric optimization.',
    basicsPlainLanguage:
      'Perimeter walks around the outside edge in 1D length units (2L + 2W = 24 m), whereas area counts 2D unit squares packed inside (L × W in m²). They are NOT locked together! As you widen a skinny 1×11 rectangle toward balanced sides—2×10 (20 m²), 4×8 (32 m²), 6×6 (36 m²)—interior area climbs steadily and peaks right at the square.',
    foundationalPrinciples: [
      {
        title: 'Perimeter Counts 1D Edge, Area Counts 2D Tiles',
        explanation:
          'Two shapes can share identical fence length while enclosing dramatically different interior areas—or share area with very different fences.',
      },
      {
        title: 'Balanced Dimensions Maximize Rectangular Area',
        explanation:
          'For a fixed rectangular perimeter, equalizing length and width into a square encloses the largest possible interior space.',
      },
      {
        title: 'Skinny Shapes Maximize Edge per Unit Area',
        explanation:
          'Radiator fins and plant roots intentionally do the opposite—stretching skinny shapes to pack huge boundary perimeter around small area.',
      },
    ],
    storyResolution:
      'Staking out a 6 m × 6 m square gives your puppy all 36 m² of grass from that same 24-meter roll of fence—tripling play space through pure geometry.',
  },
  'math-c-6-6': {
    storyTitle: 'Sliding a Crooked Deck Stack Straight Upward',
    storyHook:
      'Stack 52 playing cards neatly on a table and view the side profile as a rectangle. Now nudge the stack into a slanted parallelogram: did you add or remove a single card? Not one—so its side area MUST still equal base times perpendicular height, NOT base times the slanted edge!',
    contextWhyItMatters:
      'Cut-and-rearrange reasoning lets you derive the area of parallelograms, triangles, trapezoids, and irregular floor plans from scratch without memorizing fragile formulas.',
    basicsPlainLanguage:
      'Slice the overhanging right-triangle corner off one side of a parallelogram and slide it to the other end: it clicks straight into a rectangle of area b × h (where h is straight-up perpendicular height). Next, notice ANY triangle is literally half of a parallelogram made from two identical copies of itself—proving A = ½ · b · h for every triangle, even obtuse ones!',
    foundationalPrinciples: [
      {
        title: 'Height Always Meets Base at Ninety Degrees',
        explanation:
          'Slanted side lengths stretch when a shape leans over without adding interior space; only perpendicular altitude h measures true stack height.',
      },
      {
        title: 'Every Triangle Is Half a Parallelogram',
        explanation:
          'Rotating a twin copy of any triangle and joining their long edges forms a b-by-h parallelogram, guaranteeing triangle area ½bh.',
      },
      {
        title: 'Dissect Complex Floor Plans Into Simple Pieces',
        explanation:
          'L-shaped rooms, pentagons, and gables yield exact areas by adding friendly rectangles/triangles or subtracting cutouts from a bounding box.',
      },
    ],
    storyResolution:
      'Once you picture that sheared deck of cards and doubled triangle, you never have to memorize area formulas blindly—you can rebuild them in five seconds.',
  },
  'math-c-6-7': {
    storyTitle: 'Wrapping String Around Wheels From Coins to Ferrises',
    storyHook:
      'Wrap a piece of string snugly around a soup can, unroll it, and compare its length to the can’s width across the lid: it fits three times plus a tiny extra seventh! Repeat on a bicycle tire or a giant Ferris wheel and that exact same mysterious multiplier—about 3.14159, called π—shows up every single time.',
    contextWhyItMatters:
      'Pi links straight diameters to curved wheel distances, pipe cross-sections, pizza value comparisons, and wave cycles across physics and engineering.',
    basicsPlainLanguage:
      'By definition, π is simply Circumference ÷ Diameter for any circle—giving C = πd = 2πr. Where does the area formula πr² come from? Slice a circle like a pizza into 16 thin wedges and interlock them alternating up and down: they form a nearly rectangular strip of height r and base half-circumference (πr), whose area is literally (πr) × r = πr²!',
    foundationalPrinciples: [
      {
        title: 'Pi Is Every Circle’s Universal Ratio C Over d',
        explanation:
          'All circles are geometrically similar, locking boundary circumference at π ≈ 3.14159 times diameter regardless of size.',
      },
      {
        title: 'Rearranged Wedges Reveal Area πr²',
        explanation:
          'Unfolding thin radial sectors into a strip of height r and width πr explains why radius gets squared for area.',
      },
      {
        title: 'Doubling Diameter Quadruples Circular Area',
        explanation:
          'A 16-inch pizza has twice the radius of an 8-inch pizza, giving 2² = 4 times as much food—not twice as much!',
      },
    ],
    storyResolution:
      'Interlocking those pizza wedges turns C = 2πr and A = πr² into one connected picture—and proves one 16-inch pie beats two 8-inch pies hands down.',
  },
  'math-c-6-8': {
    storyTitle: 'Cardboard Outside vs Popcorn Packed Inside',
    storyHook:
      'A packaging designer builds a shipping box of length 40 cm, width 30 cm, and height 20 cm. Her factory boss asks two totally different questions: “How many square centimeters of cardboard do we buy to fold the walls?” and “How many cubic centimeters of foam peanuts fit inside?”',
    contextWhyItMatters:
      'Keeping 2D surface area (wrapping skin) distinct from 3D volume (interior capacity) governs shipping costs, water tanks, engine cylinders, and cell biology.',
    basicsPlainLanguage:
      'Unfold the box flat into a cardboard net of 6 rectangles (top/bottom, front/back, left/right) and add their areas to get Surface Area (measured in cm²). To find Volume, cover the bottom floor with 1-cm cubes (Base Area = 40 × 30 = 1,200 cubes per layer) and stack 20 identical layers upward: Volume = Base Area × height = 24,000 cm³! That same layer-stacking rule works for cylinders too (V = πr²h).',
    foundationalPrinciples: [
      {
        title: 'Unfolded Nets Count 2D Wrapping Skin',
        explanation:
          'Surface area sums every exposed outer face in square units—determining paint, cardboard, or heat loss across walls.',
      },
      {
        title: 'Stacking Base Layers Builds 3D Volume',
        explanation:
          'Every prism or cylinder with uniform cross-section has Volume = (Base Area) × (perpendicular height) in cubic units.',
      },
      {
        title: 'Compact Shapes Minimize Skin per Liter',
        explanation:
          'A tall skinny tube uses far more metal or cardboard than a squat cube-like container holding the exact same volume.',
      },
    ],
    storyResolution:
      'Picturing flat unfolded cardboard versus stacked layers of cubes keeps cm² and cm³ unmistakable on every blueprint.',
  },
  'math-c-6-9': {
    storyTitle: 'Why You Never See an Ant the Size of an Elephant',
    storyHook:
      'Classic sci-fi movies love magnifying an ordinary ant to 100 times its normal length so it can carry cars around. In real physics, Galileo pointed out nearly four centuries ago that the poor giant ant’s legs would snap under its own weight the instant it stood up!',
    contextWhyItMatters:
      'When you scale every length of an object by k, areas grow by k² and volumes/weights grow by k³—governing architecture, ship models, heat retention, and animal anatomy.',
    basicsPlainLanguage:
      'Double every edge of a 1×1×1 cube (scale factor k = 2) to make a 2×2×2 cube: each edge is 2× longer, each square face is 2² = 4× larger in area, and the interior packs 2³ = 8 unit cubes of volume! Because bone strength depends on cross-sectional AREA (k²) while body weight depends on VOLUME (k³), scaling an ant by k = 100 multiplies leg strength by 10,000 but multiplies weight by 1,000,000!',
    foundationalPrinciples: [
      {
        title: 'Similar Shapes Keep Angles and Scale Ratios Equal',
        explanation:
          'Magnifying a blueprint by k stretches every linear dimension by k while preserving every corner angle untouched.',
      },
      {
        title: 'Areas Scale as k² While Volumes Scale as k³',
        explanation:
          'Tripling a statue’s height requires 3² = 9 times as much gold paint on the surface and 3³ = 27 times as much bronze to cast it.',
      },
      {
        title: 'The Square-Cube Law Shapes Living Design',
        explanation:
          'Because mass (k³) outpaces cross-section and skin area (k²), elephants require thick pillar legs and large radiator ears.',
      },
    ],
    storyResolution:
      'Galileo’s square–cube insight unites geometry with biology and engineering—showing why scaling up always demands redesigning thickness, not just zooming a photo.',
  },
  'math-c-6-10': {
    storyTitle: 'Ancient Rope-Stretchers and the Twelve-Knot Loop',
    storyHook:
      'Before laser levels existed, ancient builders tied 12 equally spaced knots in a closed loop of rope and staked corners with 3, 4, and 5 intervals on the sides. Pull all three sides taut and—without any protractor—a crisp, dead-accurate 90° square corner snaps into place!',
    contextWhyItMatters:
      'The Pythagorean Theorem a² + b² = c² is arguably the single most useful bridge in mathematics—powering construction layout, GPS distance formulas, vectors, and trigonometry.',
    basicsPlainLanguage:
      'Build literal physical squares outward on all three sides of a right triangle: a 3×3 square (area 9) and a 4×4 square (area 16) on the two legs meeting at 90°, and a 5×5 square (area 25) on the slanted hypotenuse across from 90°. Rearranging four copies of the triangle inside an (a + b) outer box proves visually for ALL right triangles that the two leg-square areas equal the hypotenuse-square area: a² + b² = c²!',
    foundationalPrinciples: [
      {
        title: 'Two Leg Squares Sum to the Hypotenuse Square',
        explanation:
          'In any right triangle, c sits strictly opposite the 90° corner as the longest side, satisfying a² + b² = c².',
      },
      {
        title: 'Equal Square Sum Also Proves Ninety Degrees',
        explanation:
          'The converse holds too: if side lengths satisfy 3² + 4² = 5², the corner opposite 5 is guaranteed to be a true 90° right angle.',
      },
      {
        title: 'Coordinate Slants Turn Into Right Triangles',
        explanation:
          'Any diagonal distance between (x₁, y₁) and (x₂, y₂) is simply the hypotenuse √((Δx)² + (Δy)²) of horizontal run and vertical rise.',
      },
    ],
    storyResolution:
      'From ancient stone foundations to 3D game engines computing pixel distances millions of times a second, a² + b² = c² turns right corners into exact lengths.',
  },
  'math-c-7-1': {
    storyTitle: 'How a Cropped Axis Made a 2% Bump Look Like a Skyscraper',
    storyHook:
      'Open a news feed and spot two bar charts showing the exact same company sales rising from $98M to $100M. Chart A starts its vertical axis at $0 and shows two nearly level bars; Chart B crops the axis to start at $97.5M, making the second bar tower five times taller than the first!',
    contextWhyItMatters:
      'Critical graph reading protects you from visual spin in headlines, dashboards, and presentations while teaching you how to present real data honestly.',
    basicsPlainLanguage:
      'Bar charts compare magnitudes by visual BAR HEIGHT—so cropping the baseline away from zero breaks proportional honesty and exaggerates tiny differences! Before trusting any chart’s dramatic shape, run a 5-second checklist: check the vertical baseline, check whether axis intervals step evenly (not skipping years!), check units versus raw counts, and check whether 3D tilt distorts slice sizes.',
    foundationalPrinciples: [
      {
        title: 'Bar Heights Demand a Zero Baseline',
        explanation:
          'Because eyes judge bar length ratios, starting a bar chart at 97 instead of 0 turns a 2% nudge into a misleading 500% visual leap.',
      },
      {
        title: 'Uneven Time Gaps Warp Apparent Slope',
        explanation:
          'Plotting 2010, 2020, 2021, and 2022 at equal horizontal spacing makes steady growth look like a sudden bend.',
      },
      {
        title: 'Compare Rates Rather Than Raw Totals Across Unequal Groups',
        explanation:
          'A huge city naturally logs more total events than a small town; dividing per 100,000 residents reveals true relative risk.',
      },
    ],
    storyResolution:
      'Glancing at the axis baseline and tick spacing first makes you immune to visual exaggerations—turning misleading charts back into clear numbers.',
  },
  'math-c-7-2': {
    storyTitle: 'Why Average Waiting Time Hid Two Totally Different Lunch Rushes',
    storyHook:
      'A café manager hears the “average wait” is 5 minutes and assumes customers trickle through smoothly. Plot every single order on a dot plot, though, and two sharp mountains pop out—1 minute at 11 AM and 12 minutes at noon—with almost nobody actually waiting 5 minutes!',
    contextWhyItMatters:
      'Plotting the full distribution reveals bimodal subpopulations, skewed tails, gaps, and outliers that a single summary number completely erases.',
    basicsPlainLanguage:
      'A distribution shows every observed value and how often each occurs (using dot plots or equal-width histograms). Look at four features: SHAPE (symmetric bell vs skewed tail pulled left or right), CLUSTERS (where points bunch, sometimes two separate peaks!), GAPS (empty zones), and OUTLIERS (unusual extreme readings that deserve investigation rather than blind deletion).',
    foundationalPrinciples: [
      {
        title: 'Always Plot Data Before Summarizing',
        explanation:
          'Very different datasets—a single mound, a U-shape, or two separate rushes—can share the exact same mean.',
      },
      {
        title: 'Skewness Names the Stretched Tail Direction',
        explanation:
          'Income or wait times with a few huge high values stretch a long tail rightward, making the distribution right-skewed.',
      },
      {
        title: 'Two Peaks Hint at Two Hidden Groups',
        explanation:
          'A bimodal histogram usually signals two distinct regimes mixed together, like weekday commuters mixed with weekend strollers.',
      },
    ],
    storyResolution:
      'Seeing those two separate peaks tells the café manager to add a second barista specifically for the noon rush—an insight invisible inside a lone average.',
  },
  'math-c-7-3': {
    storyTitle: 'When One Billionaire Moves Into a Small Town',
    storyHook:
      'Nine neighbors on Oak Street each earn around $60,000 a year. On Tuesday, a tech billionaire earning $100 million buys the house at the end of the block: overnight, the street’s “average” (mean) income skyrockets past $10 million—even though nine out of ten households didn’t gain a dime!',
    contextWhyItMatters:
      'Knowing how mean (“balance point”) and median (“middle person”) react to extreme outliers explains why housing reports and salary surveys always quote medians.',
    basicsPlainLanguage:
      'The MEAN adds every value and shares equally (Σx / n)—physically acting like the seesaw fulcrum where leftward and rightward distances balance! Slide one point far to the right and that fulcrum must chase it. The MEDIAN lines everyone up in order and picks the middle spot: sliding the rightmost person from $80K to $100M doesn’t move the middle person an inch!',
    foundationalPrinciples: [
      {
        title: 'Mean Acts as the Physical Balance Fulcrum',
        explanation:
          'Every point pulls on the mean in proportion to its distance, making the mean sensitive to every single extreme value.',
      },
      {
        title: 'Median Resists Outliers by Tracking Rank Order',
        explanation:
          'Only crossing over the middle position changes the median, making it the honest “typical” center for skewed incomes or home prices.',
      },
      {
        title: 'Mean Minus Median Diagnoses Skew Direction',
        explanation:
          'On symmetric data mean and median agree; a high right tail pulls the mean noticeably above the median.',
      },
    ],
    storyResolution:
      'Reporting Oak Street’s median income (~$60K) alongside its mean ($10M+) tells the whole truth—keeping extreme outliers from hijacking what “typical” means.',
  },
  'math-c-7-4': {
    storyTitle: 'San Francisco vs St. Louis: Same Average Temperature, Totally Different Closets',
    storyHook:
      'San Francisco and St. Louis both post an annual average temperature right around 57°F (14°C). Pack identical suitcases for both cities, though, and you’ll freeze in a St. Louis January blizzard and roast in its July heatwave while San Francisco hovers mild all year!',
    contextWhyItMatters:
      'Center without spread tells only half the story: consistency in manufacturing, battery life, climate, and medicine is measured by variability.',
    basicsPlainLanguage:
      'Spread measures how tightly or widely data scatters around the center. RANGE (max − min) spans the whole field in one subtraction, though one wild outlier stretches it easily. INTERQUARTILE RANGE (IQR = Q₃ − Q₁) fences off the middle 50% of sorted values—ignoring the bottom 25% and top 25%—giving a rock-steady measure of typical spread visualized by the box in a boxplot.',
    foundationalPrinciples: [
      {
        title: 'Center Alone Hides Consistency vs Volatility',
        explanation:
          'Two batteries both averaging 10 hours behave completely differently if Brand A runs 9.8–10.2 h while Brand B swings 2–18 h.',
      },
      {
        title: 'Range Captures Extremes, IQR Captures Typical Spread',
        explanation:
          'Because Q₃ − Q₁ trims both outer quarters, a single sensor glitch cannot inflate the interquartile range.',
      },
      {
        title: 'Pair Median With IQR on Skewed Data',
        explanation:
          'Five-number summaries (min, Q₁, median, Q₃, max) display center, spread, and skew simultaneously in one clean boxplot.',
      },
    ],
    storyResolution:
      'Comparing St. Louis’s wide seasonal IQR against San Francisco’s tight coastal box immediately tells you which suitcase needs both a parka and shorts.',
  },
  'math-c-7-5': {
    storyTitle: 'Why Tasting One Spoonful Works Only After Stirring the Soup',
    storyHook:
      'In 1936, Literary Digest polled 2.4 MILLION readers and confidently predicted Landon would beat Roosevelt in a landslide—while young George Gallup polled a tiny random sample of a few thousand voters and nailed Roosevelt’s victory! How did 2.4 million answers lose so badly?',
    contextWhyItMatters:
      'Understanding random sampling versus selection bias separates trustworthy clinical trials and polls from loud, unrepresentative online surveys.',
    basicsPlainLanguage:
      'Tasting a pot of soup doesn’t require drinking the whole pot—one spoonful works great IF you stir thoroughly first! Literary Digest sampled telephone and car owners during the Great Depression, systematically leaving out working-class voters. A huge biased sample only measures the wrong group with extra decimal places; only random selection gives every member of the target population a fair chance to be heard.',
    foundationalPrinciples: [
      {
        title: 'Randomness Prevents Systematic Blind Spots',
        explanation:
          'Choosing participants by chance—not convenience or voluntary click-ins—keeps vocal or wealthy subgroups from skewing results.',
      },
      {
        title: 'Huge Sample Size Never Fixes Selection Bias',
        explanation:
          'Measuring ten million people from only one slice of the population just locks in the bias with false confidence.',
      },
      {
        title: 'Larger Unbiased Samples Shrink Random Wobble',
        explanation:
          'Once a sample IS genuinely random, increasing sample size n narrows natural luck-of-the-draw variation cleanly.',
      },
    ],
    storyResolution:
      'Gallup’s well-stirred spoonful beat 2.4 million unmixed responses—proving that HOW you sample always matters before HOW MANY you ask.',
  },
  'math-c-7-6': {
    storyTitle: 'Why Rolling Two Dice Hits Seven Six Times More Often Than Two',
    storyHook:
      'In board games like Catan, resources sitting on “7” or “6” trigger constantly while “2” and “12” feel like desert droughts. Someone new to probability might shrug—“There are eleven sums from 2 to 12, shouldn’t each sum have a 1/11 chance?”—until you color one die red and one die blue!',
    contextWhyItMatters:
      'Listing equally likely atomic outcomes (the sample space) prevents classic counting traps in games, genetics, passwords, and reliability engineering.',
    basicsPlainLanguage:
      'Coloring the dice Red and Blue reveals 6 × 6 = 36 equally likely ordered pairs! Only ONE pair makes 2: (1, 1). Six distinct pairs make 7: (1,6), (2,5), (3,4), (4,3), (5,2), and (6,1)! Whenever step 1 has m choices and step 2 has n choices, the multiplication counting principle multiplies m × n total pathways—letting you count passwords or outfits without drawing giant grids.',
    foundationalPrinciples: [
      {
        title: 'Count Equally Likely Atomic Outcomes First',
        explanation:
          'Sums 2 through 12 are NOT equally likely because (3, 4) and (4, 3) are two physically distinct dice outcomes.',
      },
      {
        title: 'Multiply Choices Across Sequential Stages',
        explanation:
          'Four shirt options paired with 3 pants options and 2 shoe options branch into 4 × 3 × 2 = 24 complete outfits.',
      },
      {
        title: 'Complements Simplify At-Least-One Questions',
        explanation:
          'Finding P(at least one 6) is effortless via 1 − P(zero 6s), since probabilities across the full sample space sum to 1.',
      },
    ],
    storyResolution:
      'Seeing 6/36 (1/6) for seven versus 1/36 for snake-eyes explains why board-game cities cluster around 6, 7, and 8.',
  },
  'math-c-7-7': {
    storyTitle: 'Ten Spins Said “Streak!”—A Thousand Spins Told the Truth',
    storyHook:
      'Build a fair spinner that is 1/4 teal and 3/4 gold, spin it 10 times, and watch teal hit 5 times out of 10 (50%)! Does that mean geometry is broken? Keep spinning to 500 or 1,000 trials and watch the noisy teal percentage settle gently right onto 25%.',
    contextWhyItMatters:
      'Connecting theoretical probability (geometry/symmetry) to experimental relative frequency explains why short streaks fool human intuition while long runs obey the Law of Large Numbers.',
    basicsPlainLanguage:
      'Theoretical probability predicts P(teal) = 90° / 360° = 0.25 from the spinner’s physical symmetry before a single spin happens. Experimental frequency counts (hits ÷ spins) in actual trials. Over 10 spins, wild bounces are totally normal! Over thousands of spins, random fluctuations average out—NOT because the spinner “remembers” and owes you gold, but because early lucky streaks get diluted in a sea of fresh spins.',
    foundationalPrinciples: [
      {
        title: 'Symmetry Sets Theoretical Probability Between 0 and 1',
        explanation:
          'On a balanced spinner, each sector’s probability equals its central angle divided by the full 360° circle.',
      },
      {
        title: 'Short Runs Bounce Wildly Without Any Bug',
        explanation:
          'Small trial counts naturally swing far above or below 25%; judging fairness from five flips mistakes luck for bias.',
      },
      {
        title: 'Long Runs Settle by Dilution, Never Memory',
        explanation:
          'Coins and spinners have zero memory (no gambler’s fallacy)—proportions converge simply as total trials n grows large.',
      },
    ],
    storyResolution:
      'Watching wild 10-spin jitters calm down into a smooth 25% line at 1,000 spins turns the Law of Large Numbers into something you have witnessed firsthand.',
  },
  'math-c-7-8': {
    storyTitle: 'Drawing Two Socks in the Dark Without Putting the First Back',
    storyHook:
      'A drawer holds 3 blue socks and 2 gray socks. Pull one sock, toss it BACK, and pull again: both pulls face 3/5 blue odds. Pull two socks to actually WEAR (without replacement), though, and once your first hand grabs a blue sock, only 2 blue socks remain among 4!',
    contextWhyItMatters:
      'Tree diagrams track both independent events (coins, servers) and dependent conditional chains (cards, medical screening, quality inspection) without tangling probabilities.',
    basicsPlainLanguage:
      'Draw a branching tree left-to-right for each step in time! Write each branch’s probability right on the twig—updating counts on step 2 if step 1 changed the bag (without replacement). To find the chance of following one specific path end-to-end (AND), MULTIPLY along its branches: (3/5) × (2/4) = 6/20. To combine two mutually exclusive winning paths (OR, like Blue-Blue or Gray-Gray), ADD their path totals!',
    foundationalPrinciples: [
      {
        title: 'Check Whether Step One Changes Step Two',
        explanation:
          'Replacement keeps trials independent; drawing without replacement alters both remaining favorable items and total pool size.',
      },
      {
        title: 'Multiply Along Branches for Sequential AND',
        explanation:
          'Needing event A AND then event B narrows possibilities twice—multiplying fractions makes the joint probability smaller.',
      },
      {
        title: 'Add Across Separate Endpoints for Disjoint OR',
        explanation:
          'Distinct non-overlapping ways to succeed add their path probabilities—and every tree’s final leaves always sum to 1.',
      },
    ],
    storyResolution:
      'Adding the Blue-Blue path (6/20) and Gray-Gray path (2/20) shows a 40% chance of a matching pair in the dark—solved cleanly on a 4-branch tree.',
  },
  'math-c-7-9': {
    storyTitle: 'The Carnival Booth That Wins Every Saturday Without Cheating',
    storyHook:
      'A county-fair wheel costs $2 per spin: a 1/10 slice pays a flashy $10 plush prize, and the other 9/10 pays $0. Individual players occasionally walk away grinning with a giant bear—so how does the booth owner calmly know before opening the tent that 500 spins will net right around $500 for charity?',
    contextWhyItMatters:
      'Expected value powers insurance pricing, warranty budgets, clinical decision-making, and choosing the right mathematical model across real-world uncertainty.',
    basicsPlainLanguage:
      'Expected value E[X] is the probability-weighted average outcome per play over the long run: multiply each outcome by its probability and add them up! Here, the player averages (1/10)($10) + (9/10)($0) = $1.00 back per $2 ticket—losing $1.00 per spin on average even though no single spin ever pays $1.00! Pairing expected value with ratios, algebra, geometry, and spread completes your toolkit for modeling real decisions.',
    foundationalPrinciples: [
      {
        title: 'Weight Every Outcome by Its Probability',
        explanation:
          'E[X] = Σ xᵢ · P(xᵢ) balances rare big jackpots against frequent small losses to reveal long-run average payoff per trial.',
      },
      {
        title: 'Expected Value Need Not Match Any Single Play',
        explanation:
          'Just as an average family can have 2.3 children, a game paying $0 or $10 has a completely meaningful $1.00 long-run average.',
      },
      {
        title: 'Match Your Mathematical Lens to the Question',
        explanation:
          'Use proportions for scaling, equations for exact targets, inequalities for limits, medians for skewed data, and E[X] for repeated risk.',
      },
    ],
    storyResolution:
      'Over 500 spins, $2 tickets bring in $1,000 while ~50 winners claim ~$500 in prizes—showing how probability turns individual randomness into predictable long-run clarity.',
  },
};
