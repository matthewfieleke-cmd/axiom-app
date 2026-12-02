import { buildMathCourseLesson } from './lessonFactory';
import type { Lesson } from '../../types/curriculum';

export const MODULE_7_LESSONS: Lesson[] = [
  // M7.1
  buildMathCourseLesson({
    id: 'math-c-7-1',
    courseCode: 'M7.1',
    unitId: 'math-m7',
    title: 'Reading Graphs Critically and Spotting Misleading Axes',
    centralQuestion: 'How can two charts display the exact same numbers yet tell completely opposite visual stories?',
    observableOutcome: 'Read values accurately from bar, line, and scatter charts and detect truncated y-axes, inconsistent intervals, and cherry-picked windows.',
    interactionSummary: 'Toggle between a truncated axis and a zero-baseline axis on the same dataset to see visual exaggeration vanish.',
    prerequisiteIds: ['math-c-5-9', 'math-c-3-4'],
    prerequisites: ['Coordinate graphs', 'Percent change'],
    standardsTag: 'CCSS 6.SP.B.4 · HSS-ID.A.1',
    tryFirst: {
      title: 'The Dramatic Bar Chart',
      prompt: 'A bar chart shows Brand A at 98% reliability and Brand B at 95% reliability, but the y-axis starts at 94% instead of 0%. Brand A’s bar looks 4 times taller than Brand B’s. What is actually true?',
      quiz: {
        prompt: 'What is the real difference between 98% and 95%?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Brand A is 4 times as reliable as Brand B',
            isCorrect: false,
            feedback: 'The bar height is 4 times taller ONLY because the first 94% of both bars was sliced off!',
          },
          {
            id: 'b',
            label: 'Brand A is 3 percentage points higher—a modest difference visually exaggerated by a truncated axis',
            isCorrect: true,
            feedback: 'Yes! Bar heights encode magnitude from 0. Chopping off the bottom of a bar chart destroys proportional comparison.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Inspect Axis Baseline Effects',
      prompt: 'Toggle the chart axis and examine how the exact same data values can appear flat or dramatic depending on where the vertical axis starts.',
      widget: {
        type: 'math-data-lab',
        mode: 'graph-read',
        initialValues: [94, 95, 96, 97, 98],
        minValue: 0,
        maxValue: 100,
        unitLabel: '%',
        promptHint: 'Compare the visual bar ratio with the true numeric ratio.',
      },
    },
    whyItWorks: {
      title: 'A 3-Point Checklist for Any Graph',
      prompt: 'Before trusting any chart in news, science, or finance, inspect three things: (1) Where does the y-axis start (0 or truncated)? (2) Are tick marks evenly spaced? (3) What are the units and sample size behind each bar?',
      formulaReveal: {
        equation: 'Bar chart height ∝ value ONLY when baseline = 0',
        caption: 'Line charts may zoom in to show small trends—bar charts should almost always start at 0.',
      },
      workedExample: {
        title: 'Checking Visual Ratio vs. True Ratio',
        problem: 'Revenue rose from $50M to $55M. On a chart starting at $49M, how many times taller is the $55M bar than the $50M bar?',
        steps: [
          { expression: 'True ratio: 55 / 50 = 1.10 (a 10% increase)', explanation: 'Compare actual values.' },
          { expression: 'Drawn heights above $49M: (55 − 49) = 6 vs. (50 − 49) = 1', explanation: 'The drawn bar looks 6× taller!' },
        ],
        takeaway: 'Always read the axis numbers directly—never judge by bar height alone.',
      },
      goDeeper: {
        title: 'Area Distortion in Pictographs',
        formula: 'Double width AND height  ⇒  4× visual area for a 2× value',
        body: 'Replacing bars with scaled icons (like doubling a coffee cup’s height AND width for 2× sales) quadruples its ink area—a sneaky application of the k² scaling law from Module 6.',
      },
    },
    yourTurn: {
      title: 'Compute the True Percentage Increase',
      prompt: 'A zoomed-in chart makes a jump from 80 to 88 look huge. What is the actual percent increase from 80 to 88?',
      mathInput: {
        prompt: 'Actual percent increase:',
        placeholder: 'e.g. 10%',
        unitSuffix: '%',
        acceptedAnswers: ['10', '10%'],
        misconceptions: [
          { match: '8', feedback: '8 is the raw increase (88 − 80). Divide by the starting value 80 to get the percentage: 8 / 80 = 10%.' },
        ],
        hint: '(88 − 80) ÷ 80 × 100%.',
        fallbackFeedback: '8 ÷ 80 = 0.10 = 10%.',
        successFeedback: '10%! Always translate dramatic visuals back into true relative change.',
        keypad: ['%'],
      },
    },
    applyIt: {
      title: 'Spotting the Exaggeration Factor',
      prompt: 'Values 102 and 106 are plotted on a bar chart whose y-axis starts at 100. How many times taller is the 106 bar than the 102 bar on that misleading chart?',
      mathInput: {
        prompt: 'Drawn height ratio:',
        placeholder: 'e.g. 3',
        acceptedAnswers: ['3'],
        misconceptions: [
          { match: '1.04', feedback: '1.04 is the TRUE ratio (106/102). Above a baseline of 100, the drawn heights are (106 − 100) = 6 and (102 − 100) = 2!' },
        ],
        hint: 'Subtract the baseline 100 from each value, then divide: (106 − 100) ÷ (102 − 100).',
        fallbackFeedback: '6 ÷ 2 = 3 times taller on screen, for less than a 4% true difference!',
        successFeedback: '3 times taller visually for a 3.9% true difference! Knowing this calculation makes you immune to misleading charts.',
      },
    },
    connections: [
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Global Temperature & Population Curves',
        bridgeTitle: 'Choosing Honest Baselines in Climate Data',
        explanation: 'Climate graphs plot anomalies relative to a baseline specifically so small global shifts (+1.2 °C) are readable without hiding what zero means.',
      },
    ],
  }),

  // M7.2
  buildMathCourseLesson({
    id: 'math-c-7-2',
    courseCode: 'M7.2',
    unitId: 'math-m7',
    title: 'Distributions: Shape, Clusters, Gaps, and Outliers',
    centralQuestion: 'What does the overall shape of a dataset tell you that a single summary number hides?',
    observableOutcome: 'Describe a distribution’s center, symmetry or skew, clusters, gaps, and outliers from dot plots and histograms.',
    interactionSummary: 'Inspect dot plots and adjust values to see symmetric, skewed, and bimodal distributions take shape.',
    prerequisiteIds: ['math-c-7-1', 'math-c-1-4'],
    prerequisites: ['Reading graphs', 'Ordering numbers'],
    standardsTag: 'CCSS 6.SP.A.2 · 6.SP.B.4',
    tryFirst: {
      title: 'Two Classes, Same Average',
      prompt: 'Class A’s quiz scores cluster tightly between 78 and 84. Class B has half its students at 60 and half at 100. Both average 80. Do they need the same lesson tomorrow?',
      quiz: {
        prompt: 'What does looking at the distribution reveal?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Yes—both averages are 80, so the classes performed identically',
            isCorrect: false,
            feedback: 'Not a single student in Class B actually scored 80! An average alone hides bimodal splits.',
          },
          {
            id: 'b',
            label: 'No—Class B is split into two distinct groups (bimodal), while Class A is tightly clustered',
            isCorrect: true,
            feedback: 'Exactly! Always look at the shape of the distribution before summarizing it with one number.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Shape a Dot Plot',
      prompt: 'Adjust the data point in the lab and observe how pulling one value far to the right creates a right-skewed tail and an outlier.',
      widget: {
        type: 'math-data-lab',
        mode: 'spread',
        initialValues: [12, 14, 15, 15, 16, 18],
        movableIndex: 5,
        minValue: 5,
        maxValue: 45,
        unitLabel: 'pts',
        promptHint: 'Drag the top value to 40 and observe the gap and right skew.',
      },
    },
    whyItWorks: {
      title: 'Four Features of Any Distribution',
      prompt: 'Data scientists describe every distribution by four features: Center (typical value), Spread (how wide it stretches), Shape (symmetric, left-skewed, right-skewed, or bimodal), and Unusual features (gaps and outliers).',
      formulaReveal: {
        equation: 'Distribution Story = Center + Spread + Shape + Outliers',
        caption: 'Skew is named for the direction of the long thin TAIL—not the tall peak.',
      },
      workedExample: {
        title: 'Right-Skewed Household Incomes',
        problem: 'Most households in a town earn $40k–$80k, with a few billionaires far to the right. Which direction is the skew?',
        steps: [
          { expression: 'Peak sits on the left ($40k–$80k)', explanation: 'Where most observations cluster.' },
          { expression: 'Long tail stretches to the right (high values)', explanation: 'Skew follows the tail → right-skewed (positively skewed).' },
        ],
        takeaway: 'Remember "skew points to the tail."',
      },
      goDeeper: {
        title: 'Histograms vs. Bar Charts',
        formula: 'Histogram = binned continuous numbers;  Bar chart = discrete categories',
        body: 'In a histogram, adjacent bars touch because they cover contiguous numeric intervals (bins), and changing bin width can reveal or hide clusters.',
      },
    },
    yourTurn: {
      title: 'Count Observations in a Bin',
      prompt: 'A dataset of 8 reaction times (in ms) is: 210, 215, 220, 225, 240, 245, 290, 310. How many observations fall in the interval [200, 250)?',
      mathInput: {
        prompt: 'Count in [200, 250):',
        placeholder: 'e.g. 6',
        acceptedAnswers: ['6'],
        misconceptions: [
          { match: '4', feedback: 'Check 240 and 245—both are strictly less than 250, so they belong in [200, 250) too!' },
        ],
        hint: 'Count every value ≥ 200 and < 250.',
        fallbackFeedback: '210, 215, 220, 225, 240, and 245 are all below 250 → 6 values.',
        successFeedback: '6 values! The two values at 290 and 310 form a separate right cluster/tail.',
      },
    },
    applyIt: {
      title: 'Identify Skew From Real Context',
      prompt: 'On a very easy exam where almost everyone scores 92–100, a handful of students who missed class score 35–55. Which way is the distribution skewed?',
      quiz: {
        prompt: 'Direction of skew:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Left-skewed (the long tail stretches toward low scores on the left)',
            isCorrect: true,
            feedback: 'Yes! Most scores pile up on the right near 100, and the sparse tail stretches left—that is left-skewed.',
          },
          {
            id: 'b',
            label: 'Right-skewed (because the tall peak is on the right)',
            isCorrect: false,
            feedback: 'Common trap! Skew is named for the long tail, not the peak. Here the tail extends to the left.',
          },
          {
            id: 'c',
            label: 'Symmetric',
            isCorrect: false,
            feedback: 'Scores are capped at 100 on the right, so the distribution cannot mirror its low-score tail.',
          },
        ],
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Natural Selection on Trait Distributions',
        bridgeTitle: 'Evolution Reshapes Bell Curves',
        explanation: 'Stabilizing selection narrows a trait’s spread, while disruptive selection splits one bell curve into a bimodal distribution.',
      },
    ],
  }),

  // M7.3 — FEATURED BENCHMARK: Move one data point to change the mean while keeping the median fixed
  buildMathCourseLesson({
    id: 'math-c-7-3',
    courseCode: 'M7.3',
    unitId: 'math-m7',
    title: 'Mean vs. Median: Moving One Point Without Budging the Middle',
    centralQuestion: 'How can a single extreme data point drag the average (mean) far away while leaving the median completely frozen?',
    observableOutcome: 'Calculate mean and median, demonstrate interactively why the median resists outliers, and choose the better measure of center for skewed data.',
    interactionSummary: 'Drag one data point upward on a dot plot and watch the Mean climb steadily while the Median stays locked in place.',
    prerequisiteIds: ['math-c-7-2'],
    prerequisites: ['Distributions & outliers'],
    standardsTag: 'CCSS 6.SP.B.5 · HSS-ID.A.3',
    tryFirst: {
      title: 'Billionaire Walks Into a Coffee Shop',
      prompt: 'Five friends in a café have annual incomes of $40k, $45k, $50k, $55k, and $60k (mean = $50k, median = $50k). A person earning $5,000k walks in and replaces the $60k seat. What happens to the mean and the median?',
      quiz: {
        prompt: 'Effect of replacing $60k with $5,000k:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Both the mean and median jump over $1,000k',
            isCorrect: false,
            feedback: 'Check the ordered list: 40, 45, 50, 55, 5000. Which number is still sitting right in the middle?',
          },
          {
            id: 'b',
            label: 'The mean skyrockets to $1,038k, while the median stays completely unchanged at $50k!',
            isCorrect: true,
            feedback: 'Exactly! The mean sums every dollar (so one outlier dominates it). The median only cares about rank order, so $50k never moves an inch.',
          },
          {
            id: 'c',
            label: 'Neither changes very much because only 1 of 5 numbers changed',
            isCorrect: false,
            feedback: 'Add them up: (40 + 45 + 50 + 55 + 5000) ÷ 5 = 1,038! One outlier can completely hijack the mean.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Move One Point — Lock the Median',
      prompt: 'Drag the highlighted rightmost data point up from 18 to 48. Watch the Mean marker chase the outlier to the right while the Median marker stays rock-solid at 14!',
      widget: {
        type: 'math-data-lab',
        mode: 'mean-median',
        initialValues: [10, 12, 14, 16, 18],
        movableIndex: 4,
        minValue: 14,
        maxValue: 50,
        unitLabel: '',
        promptHint: 'Notice: as long as the moved point stays ≥ 14, the middle value (14) never budges, while every +5 shift adds +1 to the mean!',
      },
      insightCallout: 'With 5 data points, increasing one point by Δ increases the mean by Δ/5—yet the median does not change at all as long as the point stays on the same side of the middle.',
    },
    whyItWorks: {
      title: 'Balance Point vs. Halfway Rank',
      prompt: 'The mean is the physical balance point (center of mass) of the data: moving one heavy point far right forces the fulcrum right to stay balanced. The median is the 50th-percentile rank—half the values sit below it, half above it—so it ignores how far away the extremes drift.',
      formulaReveal: {
        equation: 'Mean = (Sum of all values) / n     |     Median = middle value when sorted',
        caption: 'Use median for skewed data (incomes, home prices); use mean when total sum matters (total load, fair share).',
      },
      workedExample: {
        title: 'Engineering a Target Mean Without Moving the Median',
        problem: 'Given [10, 12, 14, 16, 18] (mean = 14, median = 14), what must you replace 18 with to raise the mean to 20 while keeping the median at 14?',
        steps: [
          { expression: 'Target sum = 5 × 20 = 100', explanation: 'Mean 20 across 5 numbers requires total sum 100.' },
          { expression: 'First four sum = 10 + 12 + 14 + 16 = 52', explanation: 'Keep the lower four numbers untouched.' },
          { expression: 'New 5th value = 100 − 52 = 48', explanation: 'In [10, 12, 14, 16, 48], mean = 20 and median is STILL 14!' },
        ],
        takeaway: 'Mean is sensitive to every single value’s distance; median is resistant (robust) to outliers.',
      },
      goDeeper: {
        title: 'Why Mean Is Minimizing Squared Distance',
        formula: 'Mean minimizes Σ(xᵢ − c)²;   Median minimizes Σ|xᵢ − c|',
        body: 'Squaring errors punishes outliers quadratically, which is why the mean gets pulled so hard toward extreme points, whereas absolute errors treat a point 100 units away with the same tug as one 1 unit away.',
      },
    },
    yourTurn: {
      title: 'Find the Median of an Even-Sized List',
      prompt: 'Find the median of these 6 commute times (in minutes): 12, 30, 18, 14, 55, 22.',
      mathInput: {
        prompt: 'Median commute time:',
        placeholder: 'e.g. 20',
        unitSuffix: 'min',
        acceptedAnswers: ['20'],
        misconceptions: [
          { match: '25.17', feedback: '25.17 is the mean! Sort the list first and find the middle value.' },
          { match: '16', feedback: 'Did you forget to sort the list first? Sorting gives 12, 14, 18, 22, 30, 55—the two middle numbers are 18 and 22.' },
        ],
        hint: 'Sort from smallest to largest, then average the 3rd and 4th numbers.',
        fallbackFeedback: 'Sorted: 12, 14, 18, 22, 30, 55. Halfway between 18 and 22 is 20.',
        successFeedback: '20 minutes! Notice how the 55-minute outlier pulled the mean up to 25.2 min while the median stayed realistic at 20 min.',
      },
    },
    applyIt: {
      title: 'Shift the Mean by +4 Using One Value',
      prompt: 'For the 5 values [4, 6, 8, 10, 12], both mean and median are 8. You increase ONLY the 12 so the new mean becomes 12 while the median stays 8. What must the new largest value be?',
      mathInput: {
        prompt: 'New largest value:',
        placeholder: 'e.g. 32',
        acceptedAnswers: ['32'],
        misconceptions: [
          { match: '16', feedback: 'Adding +4 to one of 5 numbers only raises the mean by 4/5 = 0.8! To raise the mean by +4, raise the total sum by 5 × 4 = 20.' },
        ],
        hint: 'To raise the mean of 5 numbers by 4, the total sum must increase by 5 × 4 = 20.',
        fallbackFeedback: '12 + 20 = 32 (new sum = 60, mean = 60/5 = 12, median = 8).',
        successFeedback: '32! Every +1 change in the mean of n numbers requires changing the total sum by n.',
      },
    },
    connections: [
      {
        targetSubjectId: 'cs',
        targetConcept: 'Server Latency (p50 vs. Mean)',
        bridgeTitle: 'Why Engineers Track Median (p50) Latency',
        explanation: 'A single slow network request can double average response time even when 99% of users get instant pages—so systems track medians and percentiles.',
      },
    ],
  }),

  // M7.4
  buildMathCourseLesson({
    id: 'math-c-7-4',
    courseCode: 'M7.4',
    unitId: 'math-m7',
    title: 'Spread and Variability: Range and Interquartile Range',
    centralQuestion: 'Why is knowing the average temperature of a city useless without knowing how wildly it swings?',
    observableOutcome: 'Calculate range, quartiles (Q1, Q3), and interquartile range (IQR) and explain why IQR resists outliers better than range.',
    interactionSummary: 'Shift an outlier point and compare how Range explodes while the middle-50% IQR stays steady.',
    prerequisiteIds: ['math-c-7-3'],
    prerequisites: ['Mean and median'],
    standardsTag: 'CCSS 6.SP.B.5.C · HSS-ID.A.2',
    tryFirst: {
      title: 'Packing for Two 15 °C Cities',
      prompt: 'San Francisco averages 15 °C year-round (ranging 10 °C to 20 °C). A desert plateau also averages 15 °C (ranging −10 °C at night to +40 °C by day). Which number separates these two climates?',
      quiz: {
        prompt: 'What statistic distinguishes these two cities?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Their mean temperature',
            isCorrect: false,
            feedback: 'Both cities have the exact same mean (15 °C)! Center alone hides climate swings.',
          },
          {
            id: 'b',
            label: 'Their spread (range of 10 °C vs. 50 °C)',
            isCorrect: true,
            feedback: 'Yes! Center tells you what is typical; spread tells you how predictable or volatile the data is.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Range vs. Interquartile Range',
      prompt: 'Drag the top value outward and compare Range (max − min) with IQR (Q3 − Q1, the span of the middle 50% of values).',
      widget: {
        type: 'math-data-lab',
        mode: 'spread',
        initialValues: [10, 12, 14, 15, 16, 18, 20],
        movableIndex: 6,
        minValue: 20,
        maxValue: 50,
        unitLabel: '',
        promptHint: 'Notice how dragging 20 → 48 blows up the Range while IQR stays calm!',
      },
    },
    whyItWorks: {
      title: 'Measuring the Middle Half (IQR)',
      prompt: 'Range = max − min uses only the two most extreme points, so a single typo or outlier destroys it. Splitting sorted data into four quarters gives Q1 (median of lower half) and Q3 (median of upper half). IQR = Q3 − Q1 measures the exact width of the central 50%.',
      formulaReveal: {
        equation: 'Range = Max − Min     |     IQR = Q3 − Q1',
        caption: 'Pair Median with IQR for skewed data; pair Mean with MAD / Standard Deviation for symmetric data.',
      },
      workedExample: {
        title: 'Computing Quartiles',
        problem: 'Find Q1, Q3, and IQR of [4, 6, 7, 10, 12, 15, 18, 20].',
        steps: [
          { expression: 'Lower half: [4, 6, 7, 10]  ⇒  Q1 = (6 + 7)/2 = 6.5', explanation: 'Median of the bottom 4 values.' },
          { expression: 'Upper half: [12, 15, 18, 20]  ⇒  Q3 = (15 + 18)/2 = 16.5', explanation: 'Median of the top 4 values.' },
          { expression: 'IQR = 16.5 − 6.5 = 10', explanation: 'The middle 50% spans 10 units.' },
        ],
        takeaway: 'IQR is the spread twin of the median—immune to extreme outliers.',
      },
      goDeeper: {
        title: 'The 1.5 × IQR Outlier Fence',
        formula: 'Outlier if  x < Q1 − 1.5·IQR   or   x > Q3 + 1.5·IQR',
        body: 'Statistician John Tukey invented box plots and the 1.5 × IQR rule so analysts could flag unusual data points objectively rather than by gut feeling.',
      },
    },
    yourTurn: {
      title: 'Calculate the IQR',
      prompt: 'For the sorted dataset [2, 5, 7, 9, 13, 17, 21, 50], Q1 = 6 and Q3 = 19. What is the IQR?',
      mathInput: {
        prompt: 'IQR = Q3 − Q1:',
        placeholder: 'e.g. 13',
        acceptedAnswers: ['13'],
        misconceptions: [
          { match: '48', feedback: '48 is the Range (50 − 2). IQR is Q3 − Q1 = 19 − 6.' },
        ],
        hint: 'Subtract Q1 from Q3.',
        fallbackFeedback: '19 − 6 = 13.',
        successFeedback: '13! Notice how the outlier 50 expanded the Range to 48 while the IQR stayed 13.',
      },
    },
    applyIt: {
      title: 'Mean Absolute Deviation (MAD)',
      prompt: 'A lab measures four voltage readings: 8 V, 10 V, 10 V, 12 V (mean = 10 V). What is the Mean Absolute Deviation (the average distance of each reading from 10 V)?',
      mathInput: {
        prompt: 'Mean Absolute Deviation:',
        placeholder: 'e.g. 1',
        unitSuffix: 'V',
        acceptedAnswers: ['1'],
        misconceptions: [
          { match: '0', feedback: 'Signed differences (−2, 0, 0, +2) cancel to 0! MAD uses ABSOLUTE distances: 2, 0, 0, 2.' },
          { match: '4', feedback: '4 is the SUM of absolute deviations (2 + 0 + 0 + 2). Divide by 4 readings to get the mean!' },
        ],
        hint: 'Find |8−10|, |10−10|, |10−10|, |12−10|, then average those four distances.',
        fallbackFeedback: '(2 + 0 + 0 + 2) ÷ 4 = 1 V.',
        successFeedback: '1 V! On average, readings sit 1 volt away from the mean—absolute value from Module 4 powers spread measurement.',
      },
    },
    connections: [
      {
        targetSubjectId: 'ee',
        targetConcept: 'Signal Noise & Precision Specs',
        bridgeTitle: 'Reliability Means Low Spread',
        explanation: 'A precision power supply isn’t just 5.0 V on average—it must have tiny spread (low ripple) around 5.0 V.',
      },
    ],
  }),

  // M7.5
  buildMathCourseLesson({
    id: 'math-c-7-5',
    courseCode: 'M7.5',
    unitId: 'math-m7',
    title: 'Samples, Bias, and What a Sample Can Claim',
    centralQuestion: 'Why can a random sample of 1,000 people beat a biased survey of 100,000 people?',
    observableOutcome: 'Distinguish random from biased samples, recognize sampling variability, and explain how larger random samples narrow estimation error.',
    interactionSummary: 'Draw repeated samples of varying sizes to watch estimate scatter shrink as sample size grows.',
    prerequisiteIds: ['math-c-7-4', 'math-c-3-4'],
    prerequisites: ['Spread & variability', 'Percentages'],
    standardsTag: 'CCSS 7.SP.A.1 · 7.SP.A.2',
    tryFirst: {
      title: 'The Famous 1936 Poll Disaster',
      prompt: 'A magazine surveyed 2,400,000 readers drawn from telephone directories and car registrations during the Great Depression—and predicted the wrong presidential winner by 19 points, while George Gallup nailed it with 50,000 people. Why?',
      quiz: {
        prompt: 'Why did 2.4 million responses fail so badly?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '2.4 million was still too small a sample',
            isCorrect: false,
            feedback: '2.4 million is gigantic! Size cannot fix a skewed selection method.',
          },
          {
            id: 'b',
            label: 'Sampling bias: in 1936, phone and car owners were far wealthier than the overall electorate',
            isCorrect: true,
            feedback: 'Exactly! Collecting more biased data just locks in the wrong answer with greater confidence. Random representation beats raw size.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Watch Sample Size Shrink Noise',
      prompt: 'Compare small samples against larger random samples from the same population. Notice that unbiased samples center around the true value, and larger n shrinks the wobble.',
      widget: {
        type: 'math-data-lab',
        mode: 'sample-size',
        initialValues: [42, 48, 51, 55, 49, 53],
        minValue: 0,
        maxValue: 100,
        unitLabel: '%',
        promptHint: 'Observe how larger sample sizes tighten around the true population proportion.',
      },
    },
    whyItWorks: {
      title: 'Randomness Removes Systematic Bias; Size Reduces Random Noise',
      prompt: 'Every sample estimate differs slightly from the whole population (sampling variability). Random selection ensures errors average out to zero (unbiased). Increasing sample size n shrinks the typical margin of error proportionally to 1/√n.',
      formulaReveal: {
        equation: 'Margin of error ≈ 1 / √n   (for a 95% random poll)',
        caption: 'To cut margin of error in half, you need 4× as many random responses.',
      },
      workedExample: {
        title: 'Using a Random Sample to Estimate a Population',
        problem: 'In a random sample of 80 fish tagged and checked in a lake, 12 are trout. Estimate how many trout live in a lake of 2,000 fish.',
        steps: [
          { expression: 'Sample proportion = 12 / 80 = 0.15 (15%)', explanation: 'Compute the rate inside the random sample.' },
          { expression: '0.15 × 2,000 = 300 trout', explanation: 'Scale up proportionally—knowing this is an estimate with uncertainty.' },
        ],
        takeaway: 'Ask "How were people chosen?" BEFORE asking "How many people were surveyed?"',
      },
      goDeeper: {
        title: 'Why 1,000 People Suffice for a Nation of 300 Million',
        formula: '1 / √1000 ≈ ±3.2%  (independent of total population size!)',
        body: 'Just like one well-stirred spoonful tests a giant pot of soup just as well as a small bowl, a truly random sample’s accuracy depends on sample size n, not on what fraction of the country you polled.',
      },
    },
    yourTurn: {
      title: 'Estimate From a Random Sample',
      prompt: 'A factory randomly inspects 50 circuit boards out of a batch of 2,500 and finds 3 defective boards. What is the best point estimate for defective boards in the whole batch?',
      mathInput: {
        prompt: 'Estimated defective boards:',
        placeholder: 'e.g. 150',
        acceptedAnswers: ['150'],
        misconceptions: [
          { match: '6', feedback: '6% is the defect rate (3/50). Multiply 6% by the full batch of 2,500 boards.' },
        ],
        hint: '3/50 = 6%, or note 2,500 is 50 times larger than 50.',
        fallbackFeedback: '3 × (2500 / 50) = 3 × 50 = 150.',
        successFeedback: '150 boards! Scaling an unbiased sample lets factories catch defects without destroying every product.',
      },
    },
    applyIt: {
      title: 'Margin of Error Scaling',
      prompt: 'A random poll of n = 400 voters has a margin of error of about ±5% (since 1/√400 = 1/20 = 5%). Using 1/√n, roughly how many voters must you poll to cut the margin of error in half to ±2.5%?',
      mathInput: {
        prompt: 'Required sample size n:',
        placeholder: 'e.g. 1600',
        acceptedAnswers: ['1600'],
        misconceptions: [
          { match: '800', feedback: 'Doubling n only shrinks error by √2 ≈ 1.41. Because of the square root in 1/√n, halving error requires 2² = 4 times the sample!' },
        ],
        hint: '1 / √n = 0.025 = 1/40 → √n = 40.',
        fallbackFeedback: '40² = 1,600 voters.',
        successFeedback: '1,600 voters (4× as many)! That √n law explains why ultra-precise polls and clinical trials get expensive so fast.',
      },
    },
    connections: [
      {
        targetSubjectId: 'biology',
        targetConcept: 'Randomized Clinical Trials',
        bridgeTitle: 'Randomization Protects Medical Evidence',
        explanation: 'Randomly assigning patients to treatment vs. placebo eliminates hidden selection bias so doctors can isolate real drug effects.',
      },
    ],
  }),

  // M7.6
  buildMathCourseLesson({
    id: 'math-c-7-6',
    courseCode: 'M7.6',
    unitId: 'math-m7',
    title: 'Counting Outcomes and Building Sample Spaces',
    centralQuestion: 'Why is rolling a sum of 7 with two dice six times more likely than rolling a sum of 2?',
    observableOutcome: 'List complete sample spaces using tables and grids, count outcomes with the Fundamental Counting Principle, and compute equally-likely probabilities.',
    interactionSummary: 'Inspect an outcome grid for two dice to count every equally-likely pair contributing to each sum.',
    prerequisiteIds: ['math-c-2-1', 'math-c-1-6'],
    prerequisites: ['Fractions as part of a whole', 'Multiplication'],
    standardsTag: 'CCSS 7.SP.C.8.B',
    tryFirst: {
      title: 'Two Coins: Is "One Head, One Tail" 1/3 or 1/2?',
      prompt: 'You flip a nickel and a dime. Someone says: "There are 3 outcomes—two heads, two tails, or one of each—so one of each has probability 1/3." What is the catch?',
      quiz: {
        prompt: 'True probability of getting one Head and one Tail:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: '1/3, because there are 3 outcomes',
            isCorrect: false,
            feedback: 'Those 3 outcomes are NOT equally likely! "One of each" happens TWO different ways: (H, T) and (T, H).',
          },
          {
            id: 'b',
            label: '1/2 (2 out of 4 equally likely pairs: HH, HT, TH, TT)',
            isCorrect: true,
            feedback: 'Yes! Probability = favorable / total ONLY when every item in the sample space is equally likely.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Map the Full Sample Space',
      prompt: 'Explore the 2D outcome grid. Notice how the Fundamental Counting Principle multiplies choices (6 × 6 = 36 equally likely dice pairs), and 6 different pairs sum to 7 while only (1,1) sums to 2!',
      widget: {
        type: 'math-spinner-lab',
        mode: 'sample-space',
        initialWinSectors: 6,
        initialTotalSectors: 36,
        promptHint: 'Count how many of the 36 ordered dice pairs produce each sum.',
      },
    },
    whyItWorks: {
      title: 'Equally Likely Outcomes First',
      prompt: 'When every outcome in a sample space is equally likely, P(Event) = (favorable outcomes) / (total outcomes), always lying between 0 (impossible) and 1 (certain). And if choice 1 has m options and choice 2 has n options, together there are m × n ordered pairs.',
      formulaReveal: {
        equation: '0 ≤ P(E) = (# favorable) / (# total equally likely) ≤ 1',
        caption: 'Always build an equally-likely sample space before counting.',
      },
      workedExample: {
        title: 'Probability of Rolling Sum = 8',
        problem: 'Two fair 6-sided dice are rolled. What is P(sum = 8)?',
        steps: [
          { expression: 'Total equally likely ordered pairs = 6 × 6 = 36', explanation: 'Treat die 1 and die 2 as distinguishable.' },
          { expression: 'Pairs summing to 8: (2,6), (3,5), (4,4), (5,3), (6,2) → 5 pairs', explanation: '(2,6) and (6,2) are two distinct outcomes; (4,4) occurs once.' },
          { expression: 'P(sum = 8) = 5/36 ≈ 13.9%', explanation: 'Divide favorable by total.' },
        ],
        takeaway: 'Never lump distinguishable outcomes together before counting probabilities.',
      },
      goDeeper: {
        title: 'Why 7 Is the King of Two Dice',
        formula: 'P(7) = 6/36 = 1/6   vs.   P(2) = 1/36',
        body: 'In board games like Catan, the dots under 6 and 8 (5/36 each) and the robber on 7 (6/36) are literally the counts along the diagonals of the 6 × 6 sample space.',
      },
    },
    yourTurn: {
      title: 'Count the Combinations',
      prompt: 'A lab lock uses 1 letter from {A, B, C, D} followed by 1 digit from {0, 1, 2, 3, 4}. How many distinct codes are possible?',
      mathInput: {
        prompt: 'Total possible codes:',
        placeholder: 'e.g. 20',
        acceptedAnswers: ['20'],
        misconceptions: [
          { match: '9', feedback: '9 adds 4 + 5! Every one of the 4 letters can pair with ALL 5 digits, so multiply: 4 × 5.' },
        ],
        hint: 'Use the Fundamental Counting Principle: 4 choices × 5 choices.',
        fallbackFeedback: '4 × 5 = 20 codes.',
        successFeedback: '20 codes! Multiplying independent stage choices builds sample spaces effortlessly.',
      },
    },
    applyIt: {
      title: 'Sum of 9 on Two Dice',
      prompt: 'You roll two fair 6-sided dice. What is the probability that the sum is 9? (Give a fraction like 1/9 or 4/36.)',
      mathInput: {
        prompt: 'P(sum = 9) =',
        placeholder: 'e.g. 1/9 or 4/36',
        acceptedAnswers: ['4/36', '1/9'],
        misconceptions: [
          { match: '2/36', feedback: 'Don’t forget order! (3,6) and (6,3) are two different rolls, and (4,5) and (5,4) are two more—4 pairs total.' },
          { match: '1/11', feedback: 'Sums 2 through 12 are NOT equally likely—count out of all 36 ordered pairs!' },
        ],
        hint: 'List all ordered pairs adding to 9: (3,6), (4,5), (5,4), (6,3).',
        fallbackFeedback: '4 favorable pairs out of 36 total = 4/36 = 1/9.',
        successFeedback: '1/9 (4/36)! Equivalent fractions like 4/36 and 1/9 both work.',
        keypad: ['/'],
      },
    },
    connections: [
      {
        targetSubjectId: 'chemistry',
        targetConcept: 'Entropy & Microstates',
        bridgeTitle: 'Nature Prefers High-Count Outcomes',
        explanation: 'Gas molecules spread evenly across a room for the exact same reason two dice roll 7 more than 2: vastly more microstates correspond to the mixed state!',
      },
    ],
  }),

  // M7.7 — FEATURED BENCHMARK: Design a spinner and compare experimental vs. predicted probability
  buildMathCourseLesson({
    id: 'math-c-7-7',
    courseCode: 'M7.7',
    unitId: 'math-m7',
    title: 'Designing a Spinner: Predicted Probability vs. Experiment',
    centralQuestion: 'If a spinner is built to land on Blue 25% of the time, why might 10 spins give 40% Blue—and what happens after 500 spins?',
    observableOutcome: 'Design a spinner for a target theoretical probability, run simulated trials, and explain how experimental relative frequency converges toward predicted probability (Law of Large Numbers).',
    interactionSummary: 'Configure shaded vs. total sectors on a custom spinner, run 1×, 10×, and 100× spin trials, and compare experimental % against theoretical %.',
    prerequisiteIds: ['math-c-7-6', 'math-c-7-5'],
    prerequisites: ['Sample spaces', 'Samples & variability'],
    standardsTag: 'CCSS 7.SP.C.6 · 7.SP.C.7',
    tryFirst: {
      title: 'Five Heads in a Row',
      prompt: 'You spin a fair 50/50 spinner 5 times and get Blue 4 times (80%). Does that prove the spinner is rigged?',
      quiz: {
        prompt: 'What is the most reasonable conclusion after only 5 spins?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'Yes—a fair spinner must give 50% on every small batch of spins',
            isCorrect: false,
            feedback: 'Short runs are naturally noisy! Even a completely fair coin/spinner lands 4-out-of-5 or 5-out-of-5 more than a third of the time.',
          },
          {
            id: 'b',
            label: 'No—small samples fluctuate wildly; run many more spins to test whether it converges near 50%',
            isCorrect: true,
            feedback: 'Yes! Theoretical probability predicts long-run relative frequency, not exact counts in tiny runs.',
          },
          {
            id: 'c',
            label: 'Now Gray is "due" on the next spin to balance out the Blues',
            isCorrect: false,
            feedback: 'That is the Gambler’s Fallacy! The spinner has no memory—every fresh spin still has probability 50%.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Design and Test Your Spinner',
      prompt: 'Set the spinner to 2 shaded sectors out of 8 (predicted probability 25%). Click Spin ×10, then Spin ×100 several times, and watch the experimental win rate wobble at first, then lock onto 25%!',
      widget: {
        type: 'math-spinner-lab',
        mode: 'spinner',
        initialWinSectors: 2,
        initialTotalSectors: 8,
        targetProbability: 0.25,
        promptHint: 'Try changing sectors to 3/8 (37.5%) and running 200+ spins to watch convergence.',
      },
      insightCallout: 'Watch two things at once: after 500 spins, the experimental PERCENTAGE hugs 25% tightly, even if the raw count is off by 8 or 10 spins from 125.',
    },
    whyItWorks: {
      title: 'The Law of Large Numbers',
      prompt: 'Theoretical probability is the exact fraction of the spinner’s area shaded (e.g., 2/8 = 25%). Experimental probability is (wins observed) ÷ (total spins). As total spins n grows large, random fluctuations get divided by a huge n, forcing the experimental ratio closer and closer to the theoretical prediction.',
      formulaReveal: {
        equation: 'P_exp = (wins) / n   →   P_theory   as  n → ∞',
        caption: 'Short-run randomness is noisy; long-run proportions are remarkably predictable.',
      },
      workedExample: {
        title: 'Designing a 37.5% Spinner',
        problem: 'Design an 8-sector equal spinner with theoretical win probability 37.5%, and predict wins in 240 spins.',
        steps: [
          { expression: '0.375 × 8 = 3 sectors', explanation: 'Shade 3 of the 8 equal sectors (3/8 = 37.5%).' },
          { expression: 'Predicted wins ≈ 0.375 × 240 = 90 wins', explanation: 'Expect roughly 90 wins—plus or minus normal random wobble.' },
        ],
        takeaway: 'Probability never guarantees an exact count on n trials; it predicts the proportion as n grows.',
      },
      goDeeper: {
        title: 'Proportion Converges, Raw Difference Can Grow',
        formula: '|wins/n − p| ~ 1/√n → 0,   while   |wins − np| ~ √n',
        body: 'In 10,000 fair coin flips, being 50 heads away from 5,000 is completely normal—yet 5,050/10,000 = 50.5%, extraordinarily close to 50%!',
      },
    },
    yourTurn: {
      title: 'Design a Target Spinner',
      prompt: 'You want a 12-sector spinner with equal wedges to have a theoretical win probability of 1/3. How many sectors should you shade?',
      mathInput: {
        prompt: 'Shaded sectors out of 12:',
        placeholder: 'e.g. 4',
        acceptedAnswers: ['4'],
        misconceptions: [
          { match: '3', feedback: '3/12 = 1/4 = 25%. For 1/3 of 12 sectors, compute 12 ÷ 3.' },
        ],
        hint: 'Find the numerator so ? / 12 = 1 / 3.',
        fallbackFeedback: '(1/3) × 12 = 4 sectors.',
        successFeedback: '4 sectors! 4/12 = 1/3 ≈ 33.3%.',
      },
    },
    applyIt: {
      title: 'Spotting a Biased Spinner From Data',
      prompt: 'A spinner is advertised as 20% win (1/5). Over 500 independent spins, it wins 150 times. What is the experimental win percentage?',
      mathInput: {
        prompt: 'Experimental win percentage:',
        placeholder: 'e.g. 30%',
        unitSuffix: '%',
        acceptedAnswers: ['30', '30%', '0.3'],
        misconceptions: [
          { match: '20', feedback: '20% is the advertised theoretical claim—compute the observed 150 ÷ 500!' },
        ],
        hint: 'Divide 150 by 500 and convert to a percent.',
        fallbackFeedback: '150 / 500 = 30 / 100 = 30%.',
        successFeedback: '30% (150 vs. expected 100)! At n = 500, being 10 percentage points high is strong evidence the spinner is biased.',
        keypad: ['%'],
      },
    },
    connections: [
      {
        targetSubjectId: 'physics',
        targetConcept: 'Radioactive Decay & Half-Life',
        bridgeTitle: 'Random Atoms, Predictable Clocks',
        explanation: 'No one can predict when one individual atom will decay, yet across billions of atoms the Law of Large Numbers makes carbon dating astonishingly accurate.',
      },
    ],
  }),

  // M7.8
  buildMathCourseLesson({
    id: 'math-c-7-8',
    courseCode: 'M7.8',
    unitId: 'math-m7',
    title: 'Compound Events, Independence, and Tree Diagrams',
    centralQuestion: 'When do you MULTIPLY probabilities ("and"), and when do you ADD them ("or")?',
    observableOutcome: 'Distinguish independent from dependent events and compute compound probabilities using multiplication along tree branches and complements (1 − P).',
    interactionSummary: 'Inspect a multi-stage probability tree to see independent probabilities multiply along paths.',
    prerequisiteIds: ['math-c-7-6', 'math-c-2-7'],
    prerequisites: ['Sample spaces', 'Multiplying fractions'],
    standardsTag: 'CCSS 7.SP.C.8 · HSS-CP.A.2',
    tryFirst: {
      title: 'Two Independent Rain Forecasts',
      prompt: 'There is a 1/2 chance of rain Saturday and an independent 1/2 chance of rain Sunday. Someone says: "1/2 + 1/2 = 1, so it is 100% guaranteed to rain this weekend!" What is wrong?',
      quiz: {
        prompt: 'What is the true probability it rains on BOTH days vs. at least one day?',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'It is 100% guaranteed to rain',
            isCorrect: false,
            feedback: 'Wait—can’t both Saturday AND Sunday be dry? (Dry, Dry) has probability 1/2 × 1/2 = 1/4!',
          },
          {
            id: 'b',
            label: 'P(both days) = 1/4, and P(at least one day) = 1 − 1/4 = 3/4 (75%)',
            isCorrect: true,
            feedback: 'Yes! Adding 1/2 + 1/2 double-counts the (Rain, Rain) overlap! Multiply for AND (1/4), and use 1 − P(neither) for AT LEAST ONE (3/4).',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Follow Branches of a Compound Tree',
      prompt: 'Adjust the single-stage win probability and observe how two independent wins multiply (p × p), while "at least one win" equals 1 − (1 − p)².',
      widget: {
        type: 'math-spinner-lab',
        mode: 'compound',
        initialWinSectors: 1,
        initialTotalSectors: 4,
        promptHint: 'Watch P(Win AND Win) shrink rapidly while P(at least one Win) grows.',
      },
    },
    whyItWorks: {
      title: 'Multiply Along Branches, Add Across Disjoint Paths',
      prompt: 'For independent events A and B (where knowing A tells you nothing about B), P(A and B) = P(A) × P(B)—literally taking a fraction of a fraction! For mutually exclusive events, P(A or B) = P(A) + P(B). And for "at least one," flipping to the complement 1 − P(none) avoids messy overlap.',
      formulaReveal: {
        equation: 'Independent: P(A and B) = P(A) · P(B)     |     P(at least one) = 1 − P(none)',
        caption: 'Multiplication narrows to a sub-fraction; complement flips "at least one" into a single branch.',
      },
      workedExample: {
        title: 'Redundant Spacecraft Thrusters',
        problem: 'A thruster has a 10% (0.1) chance of failing. If a spacecraft carries 2 independent thrusters, what is the chance BOTH fail?',
        steps: [
          { expression: 'P(fail 1 AND fail 2) = 0.1 × 0.1 = 0.01 (1%)', explanation: 'Independent failure probabilities multiply.' },
          { expression: 'P(at least one works) = 1 − 0.01 = 0.99 (99%)', explanation: 'Redundancy turns 90% reliability into 99%!' },
        ],
        takeaway: 'Independent backup systems multiply failure risk down exponentially.',
      },
      goDeeper: {
        title: 'Dependent Events (Without Replacement)',
        formula: 'P(A and B) = P(A) · P(B | A)',
        body: 'Drawing two aces from a 52-card deck without putting the first back is dependent: the first ace is 4/52, leaving only 3 aces in 51 cards (3/51), so P = (4/52)(3/51) = 1/221.',
      },
    },
    yourTurn: {
      title: 'Three Fair Coins in a Row',
      prompt: 'What is the probability of flipping 3 fair coins and getting Heads all 3 times?',
      mathInput: {
        prompt: 'P(HHH) =',
        placeholder: 'e.g. 1/8 or 0.125',
        acceptedAnswers: ['1/8', '0.125', '12.5%'],
        misconceptions: [
          { match: '1/6', feedback: '1/6 multiplies 1/2 × 1/3. Multiply 1/2 × 1/2 × 1/2 = 1/8!' },
          { match: '3/2', feedback: 'Probabilities can never exceed 1! Multiply (1/2)³ instead of adding 1/2 + 1/2 + 1/2.' },
        ],
        hint: 'Multiply 1/2 × 1/2 × 1/2.',
        fallbackFeedback: '(1/2)³ = 1/8 = 0.125.',
        successFeedback: '1/8 (12.5%)! Each independent coin cut halves the remaining probability.',
        keypad: ['/', '.'],
      },
    },
    applyIt: {
      title: 'At Least One 6 in Two Dice Rolls',
      prompt: 'You roll two fair 6-sided dice. Using the complement rule 1 − P(neither is a 6), what is the probability that AT LEAST ONE die shows a 6?',
      mathInput: {
        prompt: 'P(at least one 6) =',
        placeholder: 'e.g. 11/36',
        acceptedAnswers: ['11/36'],
        tolerance: 0.005,
        misconceptions: [
          { match: '12/36', feedback: '1/6 + 1/6 = 12/36 double-counts the roll (6, 6)! Subtract that 1 overlap (or compute 1 − (5/6)²).' },
          { match: '25/36', feedback: '25/36 is P(NO sixes)! Subtract from 1 to get P(at least one 6).' },
        ],
        hint: 'P(not 6 on one die) = 5/6. So P(neither is 6) = (5/6)(5/6) = 25/36. Subtract from 1.',
        fallbackFeedback: '1 − 25/36 = 11/36.',
        successFeedback: '11/36 (≈ 30.6%)! That exact puzzle sparked modern probability theory in the 1654 Pascal–Fermat letters.',
        keypad: ['/'],
      },
    },
    connections: [
      {
        targetSubjectId: 'ce',
        targetConcept: 'Hardware Redundancy & Error Rates',
        bridgeTitle: 'Why Data Centers Replicate Drives',
        explanation: 'Storing data across three independent drives drops simultaneous failure risk from p to p³.',
      },
    ],
  }),

  // M7.9 — CAPSTONE: Expected value & choosing the right mathematical tool
  buildMathCourseLesson({
    id: 'math-c-7-9',
    courseCode: 'M7.9',
    unitId: 'math-m7',
    title: 'Expected Value and Choosing the Right Mathematical Tool',
    centralQuestion: 'How do you weigh payoff against probability to make smart decisions under uncertainty—and know which math tool any real problem calls for?',
    observableOutcome: 'Compute expected value as a probability-weighted average and synthesize arithmetic, ratios, algebra, geometry, and probability to choose the right model on unfamiliar problems.',
    interactionSummary: 'Test a spinner game’s long-run average payout per spin and verify how it matches expected value.',
    prerequisiteIds: ['math-c-7-7', 'math-c-7-8', 'math-c-5-11', 'math-c-6-10'],
    prerequisites: ['Spinner probability', 'Compound events', 'Functions & geometry foundations'],
    standardsTag: 'CCSS HSS-MD.A.2 · Course Capstone',
    tryFirst: {
      title: 'Is This Carnival Game Worth $3?',
      prompt: 'A game costs $3 to play. You spin a 4-sector spinner: 1 sector pays $10, and the other 3 sectors pay $0. On average over many games, do you gain or lose money?',
      quiz: {
        prompt: 'Average net outcome per play:',
        allowRetry: true,
        options: [
          {
            id: 'a',
            label: 'You gain $7 whenever you win, so it is a winning game',
            isCorrect: false,
            feedback: 'Winning pays $10 only 1/4 of the time! Average payout is (1/4)($10) = $2.50, which is LESS than the $3 ticket.',
          },
          {
            id: 'b',
            label: 'You lose $0.50 per play on average (expected payout $2.50 vs. $3 cost)',
            isCorrect: true,
            feedback: 'Yes! Over 400 games, you pay $1,200 and win ~$1,000 back—losing $0.50 per spin on average.',
          },
          {
            id: 'c',
            label: 'You break even',
            isCorrect: false,
            feedback: 'Check (1/4) × 10 = 2.50, which falls $0.50 short of the $3 ticket price.',
          },
        ],
      },
    },
    buildDiscover: {
      title: 'Simulate Expected Value in Action',
      prompt: 'Set the spinner to 1 out of 4 winning sectors (25%) and run 100 spins. Multiply your observed win fraction by $10 to see the average payout per play converge toward $2.50!',
      widget: {
        type: 'math-spinner-lab',
        mode: 'spinner',
        initialWinSectors: 1,
        initialTotalSectors: 4,
        targetProbability: 0.25,
        promptHint: 'Expected payout = P(win) × $10 = 0.25 × $10 = $2.50 per spin.',
      },
    },
    whyItWorks: {
      title: 'Expected Value = Probability-Weighted Mean',
      prompt: 'Expected value E[X] multiplies each possible outcome by its probability and adds them up: E[X] = Σ (value × probability). It is the long-run average per trial—combining fractions, decimals, algebra, and probability into a single decision tool.',
      formulaReveal: {
        equation: 'E[X] = x₁·P(x₁) + x₂·P(x₂) + ··· + xₖ·P(xₖ)',
        caption: 'Never judge a decision by best-case payoff alone—weight every outcome by how likely it is.',
      },
      workedExample: {
        title: 'Expected Value of a Fair Die',
        problem: 'You win the dollar amount shown on a fair 6-sided die ($1 through $6). What is the fair price to play?',
        steps: [
          { expression: 'E[X] = (1+2+3+4+5+6) × (1/6)', explanation: 'Each face has probability 1/6.' },
          { expression: 'E[X] = 21 / 6 = $3.50', explanation: 'Notice you can never roll $3.50 on a single turn—yet over 1,000 rolls your average locks onto $3.50!' },
        ],
        takeaway: 'Across this entire course, you now have a full toolkit: arithmetic & fractions for exact parts, ratios & powers for scale, algebra for structure, geometry for space, and statistics & probability for uncertainty.',
      },
      goDeeper: {
        title: 'Recognizing Which Mathematical Tool to Reach For',
        formula: 'Fixed ratio? → Proportions | Constant change? → Linear y=mx+b | Repeated scaling? → Exponents | Uncertainty? → Probability & E[X]',
        body: 'Mathematical maturity isn’t memorizing formulas—it is recognizing the underlying structure of a real problem and choosing the right model on your own.',
      },
    },
    yourTurn: {
      title: 'Compute Expected Payout',
      prompt: 'A raffle sells 100 tickets. One ticket wins $200, four tickets win $25 each, and the rest win $0. What is the expected payout (in dollars) of 1 ticket?',
      mathInput: {
        prompt: 'Expected value per ticket:',
        placeholder: 'e.g. 3',
        unitSuffix: '$',
        acceptedAnswers: ['3', '3.00'],
        misconceptions: [
          { match: '300', feedback: '$300 is the TOTAL prize pool across all 100 tickets. Divide by 100 tickets to find the expected value of 1 ticket.' },
          { match: '2.25', feedback: 'Check the four $25 prizes: 4 × $25 = $100, plus $200 = $300 total ÷ 100 = $3.' },
        ],
        hint: 'E = (1/100)(200) + (4/100)(25) + (95/100)(0).',
        fallbackFeedback: '2 + 1 + 0 = $3 per ticket.',
        successFeedback: '$3 per ticket! If tickets cost $5, the organizer keeps $2 per ticket on average for the fundraiser.',
      },
    },
    applyIt: {
      title: 'Course Synthesis: Pick the Right Model',
      prompt: 'A small town’s solar capacity starts at 4 MW and doubles every 3 years. Meanwhile, a competing plan starts at 10 MW and adds a constant 4 MW every 3 years. After 9 years (3 intervals), how many MORE megawatts does the doubling plan produce than the linear plan?',
      mathInput: {
        prompt: 'Difference at year 9 (doubling − linear):',
        placeholder: 'e.g. 10',
        unitSuffix: 'MW',
        acceptedAnswers: ['10'],
        misconceptions: [
          { match: '32', feedback: '32 MW is the doubling plan’s total (4 × 2³). Subtract the linear plan’s total (10 + 3×4 = 22 MW)!' },
          { match: '22', feedback: '22 MW is the linear plan’s total. Find 32 − 22.' },
        ],
        hint: 'Doubling: 4 × 2³ = 32 MW. Linear: 10 + 4(3) = 22 MW. Subtract them.',
        fallbackFeedback: '32 MW − 22 MW = 10 MW.',
        successFeedback: '10 MW ahead! Exponential growth starts smaller (4 vs. 10) yet overtakes linear growth—and you have completed the entire 68-lesson Mathematics Foundations course!',
      },
    },
    connections: [
      {
        targetSubjectId: 'math',
        targetConcept: 'Instantaneous Change (Calculus Flagship)',
        bridgeTitle: 'Continue to Calculus',
        explanation: 'Now that you master functions, slope, geometry, and rates, step directly into Odyssey’s Flagship Calculus lesson on derivatives!',
        targetLessonId: 'math-derivative',
      },
      {
        targetSubjectId: 'bighistory',
        targetConcept: 'Modeling Planetary & Cosmic Systems',
        bridgeTitle: 'Math Is the Language of All 8 Disciplines',
        explanation: 'Every subject in Odyssey—from digital logic to orbital mechanics and evolutionary genetics—runs on the foundations you just built.',
        targetLessonId: 'bighistory-stars',
      },
    ],
  }),
];
