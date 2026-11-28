import type { Lesson } from '../../types/curriculum';

export const bioCodeOfLifeLesson: Lesson = {
  id: 'bio-code-of-life',
  subjectId: 'biology',
  unitId: 'bio-u1',
  title: 'The Code of Life: From DNA to Protein Folding',
  subtitle: 'Every human cell holds 3 billion letters of DNA—yet swapping a SINGLE letter in one gene can reshape hemoglobin and bend red blood cells into sickles.',
  durationMinutes: 8,
  difficulty: 'Foundational',
  standardsTag: 'AP Biology 6.4 · Gene Expression & Mutations',
  prerequisites: ['Base-pairing (A-T, C-G)', 'Polar vs. nonpolar molecules'],
  learningObjectives: [
    'Transcribe a DNA template sequence into complementary mRNA codons (using U in place of T).',
    'Translate 3-letter mRNA codons into an amino acid sequence.',
    'Predict how a single point mutation alters amino acid chemistry and 3D protein folding.',
  ],
  steps: [
    {
      id: 'bio-s0',
      phase: 'Ground Zero',
      title: 'Before We Begin: From Four Letters to Living Machines',
      prompt: '',
      groundZero: {
        realWorldAnchor:
          'Every muscle fiber, enzyme, and oxygen-carrying blood cell in your body is built from instructions written in a four-letter chemical alphabet.',
        basicPrinciple:
          'Cells keep their master recipes safely stored in {{term:dna|DNA}}, copy a single recipe onto a working slip of {{term:mrna|mRNA}}, and read it in three-letter words called {{term:codon|codons}}. Each word picks one {{term:amino-acid|amino acid}} bead, and once linked together, water-loving and {{term:hydrophobic|hydrophobic}} beads fold the chain into a working 3D shape.',
        diagramId: 'biology',
        diagramCaption:
          'DNA instructions copy into 3-letter codons that assemble an amino acid chain, which folds into a 3D protein.',
      },
    },
    {
      id: 'bio-s1',
      phase: 'Curiosity Hook',
      title: 'Why Must Codons Be 3 Letters Long?',
      prompt:
        '{{term:dna|DNA}} uses an alphabet of just 4 chemical bases (A, T, C, G), yet cells must specify 20 different {{term:amino-acid|amino acids}} plus a STOP signal to build proteins. Nature solved this with a triplet code: reading 3 bases at a time gives 4³ = 64 distinct {{term:codon|codons}}—more than enough for all 20 amino acids.',
      insightCallout:
        'Wait: why not 2 letters? With 2 bases per codon, you only get 4² = 16 combinations—too few to encode 20 amino acids!',
      widget: {
        type: 'bio-system',
        initialDna: 'TACCTTTTACTG',
        allowMutation: false,
        promptHint: 'Inspect how the 12-base DNA template transcribes into 4 mRNA codons and folds into a 4-residue peptide.',
      },
      professorNote: {
        title: "Professor's Note: George Gamow & Combinatorics in Biology",
        formula: '4¹ = 4  |  4² = 16 (< 20)  |  4³ = 64 (≥ 20 + STOP)',
        body: 'Before the genetic code was cracked experimentally by Nirenberg and Matthaei in 1961, physicist George Gamow used pure combinatorics to predict that codons had to be at least 3 nucleotides long. The extra redundancy (64 codons for 20 amino acids) makes the code remarkably resilient to silent mutations at the 3rd ("wobble") base.',
      },
    },
    {
      id: 'bio-s2',
      phase: 'Predict First',
      title: 'One Letter Swap in Hemoglobin',
      prompt:
        'In normal human hemoglobin, codon #6 is GAA, which places a water-loving, negatively charged Glutamic Acid (Glu) on the protein’s outer surface. A single base mutation changes GAA → GUA, inserting oily, water-fearing Valine (Val) on the outside. What happens inside the watery red blood cell?',
      quiz: {
        prompt: 'What occurs when a charged surface amino acid (Glu) is replaced by a hydrophobic residue (Val)?',
        allowRetry: true,
        options: [
          {
            id: 'nothing',
            label: 'Nothing changes—1 amino acid out of 146 is too tiny to affect the protein’s shape.',
            isCorrect: false,
            feedback:
              'Shape is driven by chemistry, not just size! Even one exposed greasy (hydrophobic) patch acts like a strip of Velcro in water.',
          },
          {
            id: 'sticky-patch',
            label: 'The exposed hydrophobic Valine avoids water by sticking to neighboring hemoglobin molecules, causing them to clump into stiff fibers.',
            isCorrect: true,
            feedback:
              'Spot on! To hide the nonpolar Valine from surrounding water, hemoglobin molecules polymerize into rigid rods—the exact molecular cause of sickle-cell disease.',
          },
          {
            id: 'stops-translation',
            label: 'The ribosome halts immediately because GUA is a STOP codon.',
            isCorrect: false,
            feedback:
              'The three STOP codons are UAA, UAG, and UGA. GUA still codes for an amino acid (Valine), producing a full-length—but chemically altered—protein (a missense mutation).',
          },
          {
            id: 'dissolves-dna',
            label: 'The mutated protein swims back into the nucleus and destroys the DNA strand.',
            isCorrect: false,
            feedback:
              'Information in the Central Dogma flows forward from DNA → RNA → Protein; the altered protein stays in the cytoplasm where its altered shape impairs oxygen transport.',
          },
        ],
      },
    },
    {
      id: 'bio-s3',
      phase: 'Interactive Exploration',
      title: 'Mutate a Live DNA Strand',
      prompt:
        'Click any {{term:dna|DNA}} base below to mutate it and watch transcription ({{term:mrna|mRNA}}), translation ({{term:amino-acid|amino acids}}), and the 3D-inspired folding state react instantly. Try two experiments: (1) Mutate base #5 (T → A) to trigger the Glu → Val {{term:hydrophobic|hydrophobic}} shift, and (2) create a premature STOP {{term:codon|codon}} (UAA / UAG / UGA).',
      widget: {
        type: 'bio-system',
        initialDna: 'TACCTTTTACTG',
        allowMutation: true,
        highlightMutantIndex: 4,
        promptHint: 'Click base #5 ("T" in CTT) to cycle it to "A" (CAT → mRNA GUA → Valine), or mutate codon 3 into a STOP!',
      },
      professorNote: {
        title: 'Why the Genetic Code Is Degenerate (Error-Tolerant)',
        body: 'Try mutating base #6 (T → C) in the CTT codon: mRNA changes from GAA to GAG—and BOTH still encode Glutamic Acid (Glu)! Because silent substitutions in the third position often preserve the same amino acid, evolution shaped the genetic code to buffer common copying errors.',
      },
    },
    {
      id: 'bio-s4',
      phase: 'Formalize & Connect',
      title: 'The Central Dogma: Sequence Dictates Shape',
      prompt:
        '{{term:dna|DNA}} stores archival instructions safely in the nucleus; {{term:mrna|mRNA}} carries a working transcript to the ribosome; and the resulting chain of polar, {{term:hydrophobic|hydrophobic}}, and charged {{term:amino-acid|amino acids}} folds spontaneously according to the laws of chemistry:',
      formulaReveal: {
        equation: 'DNA (3′→5′)  ⟶  mRNA (5′→3′)  ⟶  Polypeptide  ⟶  3D Fold',
        caption: 'Linear digital information becomes a 3D physical machine through hydrophobic collapse and electrostatic bonds.',
      },
      insightCallout:
        'In biology, structure IS function: enzymes, antibodies, ion channels, and muscle fibers are all just folded strings of the same 20 amino acids.',
    },
    {
      id: 'bio-s5',
      phase: 'Mastery Challenge',
      title: 'Which Mutation Is Usually Most Destructive?',
      prompt:
        'Compare two mutations near the start of a 300-amino-acid enzyme gene: Mutation X substitutes a single DNA letter (silent or single amino acid change). Mutation Y DELETES a single DNA letter. Why is Mutation Y almost always catastrophic?',
      quiz: {
        prompt: 'Why does deleting 1 single DNA base near the start of a gene usually destroy the entire protein?',
        allowRetry: true,
        options: [
          {
            id: 'frameshift',
            label: 'It shifts the 3-letter reading frame for every single codon downstream (a frameshift), scrambling the entire remaining protein.',
            isCorrect: true,
            feedback:
              'Exactly right! Because the ribosome reads strictly in non-overlapping triplets without spaces, deleting 1 base shifts every downstream triplet—almost always hitting a random premature STOP codon.',
          },
          {
            id: 'shorter-dna',
            label: 'The ribosome refuses to bind to any mRNA whose length is not divisible by 10.',
            isCorrect: false,
            feedback:
              'Ribosomes simply start at AUG and march 3 bases at a time until a STOP codon—they don’t check total strand length in advance.',
          },
          {
            id: 'same-effect',
            label: 'Deleting 1 letter is actually milder because it only removes one-third of one amino acid.',
            isCorrect: false,
            feedback:
              'Amino acids cannot be built from two-thirds of a codon! The ribosome steals the first base of the next codon, cascading the error across the entire rest of the gene.',
          },
          {
            id: 'no-uracil',
            label: 'Deleting a base prevents RNA polymerase from using Uracil (U).',
            isCorrect: false,
            feedback:
              'RNA polymerase still transcribes smoothly base-by-base; the catastrophe happens during triplet decoding at the ribosome.',
          },
        ],
      },
      professorNote: {
        title: 'Why Deleting 3 Bases Is Far Less Damaging Than Deleting 1',
        body: 'In 1961, Crick and Brenner proved the triplet nature of DNA by showing that deleting 1 or 2 bases broke a viral gene completely, whereas deleting 3 bases restored the original reading frame downstream—missing just a single amino acid!',
      },
    },
  ],
  connections: [
    {
      targetSubjectId: 'chemistry',
      targetConcept: 'Polar vs. Nonpolar Interactions',
      bridgeTitle: 'Electronegativity Drives Protein Folding',
      explanation:
        'The hydrophobic effect that folds proteins into 3D shapes is directly caused by water’s polar O–H bonds excluding nonpolar hydrocarbon side chains.',
      targetLessonId: 'chem-bonding',
    },
    {
      targetSubjectId: 'cs',
      targetConcept: 'Error-Tolerant Digital Encoding',
      bridgeTitle: 'DNA Is a Base-4 Prefix-Free Code',
      explanation:
        'Each DNA base stores log₂(4) = 2 bits of information, so a 3-base codon encodes 6 bits (64 states) with built-in redundancy against point errors.',
      targetLessonId: 'cs-binary-search',
    },
    {
      targetSubjectId: 'bighistory',
      targetConcept: 'Threshold 5: Life on Earth',
      bridgeTitle: 'Information Storage Unlocked Biosphere Complexity',
      explanation:
        'Nearly 3.8 billion years ago, self-replicating nucleic acids launched biological evolution—storing and refining chemical blueprints across geological time.',
      targetLessonId: 'bighistory-stars',
    },
  ],
};
