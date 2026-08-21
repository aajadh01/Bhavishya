export const APTITUDE_QUESTIONS = [
  // 1 & 2: Logical Reasoning
  {
    id: 'apt_1',
    category: 'logical',
    categoryLabel: 'Logical Reasoning',
    question: 'If all Zips are Zaps, and all Zaps are Zops, are all Zips definitely Zops?',
    options: ['Yes, always', 'No, never', 'Only sometimes', 'Cannot be determined'],
    correctIndex: 0,
    explanation: 'By transitive property of set logic: All Zips ⊆ Zaps ⊆ Zops, therefore all Zips are Zops.'
  },
  {
    id: 'apt_2',
    category: 'logical',
    categoryLabel: 'Logical Reasoning',
    question: 'A clock shows 3:15. What is the approximate angle between the hour and minute hand?',
    options: ['0°', '7.5°', '15°', '22.5°'],
    correctIndex: 1,
    explanation: 'At 3:15, the minute hand is at 15 min (90°). In 15 min, the hour hand moves 15 × 0.5° = 7.5° past the 3 mark (97.5°). Difference = 7.5°.'
  },

  // 3 & 4: Numerical Reasoning
  {
    id: 'apt_3',
    category: 'numerical',
    categoryLabel: 'Numerical Reasoning',
    question: 'Look at this series: 2, 6, 18, 54, ... What number should come next?',
    options: ['108', '148', '162', '216'],
    correctIndex: 2,
    explanation: 'Each number is multiplied by 3: 54 × 3 = 162.'
  },
  {
    id: 'apt_4',
    category: 'numerical',
    categoryLabel: 'Numerical Reasoning',
    question: 'A jacket originally costing ₹2,000 is on a 25% discount. How much do you pay?',
    options: ['₹1,400', '₹1,500', '₹1,600', '₹1,750'],
    correctIndex: 1,
    explanation: '25% of ₹2,000 is ₹500. ₹2,000 - ₹500 = ₹1,500.'
  },

  // 5 & 6: Verbal Reasoning
  {
    id: 'apt_5',
    category: 'verbal',
    categoryLabel: 'Verbal Reasoning',
    question: 'Choose the word that is most opposite in meaning to CANDID:',
    options: ['Dishonest', 'Open', 'Frank', 'Careful'],
    correctIndex: 0,
    explanation: 'Candid means truthful and straightforward. Its direct antonym is dishonest/deceptive.'
  },
  {
    id: 'apt_6',
    category: 'verbal',
    categoryLabel: 'Verbal Reasoning',
    question: 'ARCHITECT : BUILDING :: COMPOSER : ?',
    options: ['Painting', 'Symphony', 'Novel', 'Sculpture'],
    correctIndex: 1,
    explanation: 'An architect designs a building; a composer creates a musical symphony.'
  },

  // 7 & 8: Spatial Reasoning
  {
    id: 'apt_7',
    category: 'spatial',
    categoryLabel: 'Spatial Reasoning',
    question: 'If a 3D cube is unfolded into a cross-shaped net of 6 squares, how many faces touch the center square directly?',
    options: ['2', '3', '4', '5'],
    correctIndex: 2,
    explanation: 'In a standard cross net, the central square has 4 adjacent squares sharing its 4 edges.'
  },
  {
    id: 'apt_8',
    category: 'spatial',
    categoryLabel: 'Spatial Reasoning',
    question: 'If you rotate the letter "F" 90 degrees clockwise and then flip it horizontally, which direction does the horizontal bar point?',
    options: ['Left', 'Right', 'Up', 'Down'],
    correctIndex: 0,
    explanation: 'Rotating F 90° clockwise makes its top bar point down and right. Flipping horizontally mirrors it to point left.'
  },

  // 9 & 10: Pattern Recognition
  {
    id: 'apt_9',
    category: 'pattern',
    categoryLabel: 'Pattern Recognition',
    question: 'What comes next in the sequence: A1, C3, F6, J10, ?',
    options: ['M13', 'N14', 'O15', 'P16'],
    correctIndex: 2,
    explanation: 'The letter positions increase by +2, +3, +4, so next is +5: 10 + 5 = 15 (Letter O).'
  },
  {
    id: 'apt_10',
    category: 'pattern',
    categoryLabel: 'Pattern Recognition',
    question: 'Identify the odd one out: Circle, Sphere, Square, Triangle',
    options: ['Circle', 'Sphere', 'Square', 'Triangle'],
    correctIndex: 1,
    explanation: 'Sphere is a 3-dimensional solid, whereas Circle, Square, and Triangle are 2-dimensional planes.'
  },

  // 11 & 12: Analytical Thinking
  {
    id: 'apt_11',
    category: 'analytical',
    categoryLabel: 'Analytical Thinking',
    question: 'Five students (A, B, C, D, E) ran a race. A finished before B but behind C. D finished before E but behind B. Who came last?',
    options: ['B', 'C', 'D', 'E'],
    correctIndex: 3,
    explanation: 'Order from first to last: C -> A -> B -> D -> E. Therefore, E finished last.'
  },
  {
    id: 'apt_12',
    category: 'analytical',
    categoryLabel: 'Analytical Thinking',
    question: 'If a water tank has two inlet pipes that can fill it in 4 hours and 6 hours respectively, how long will both together take?',
    options: ['2.4 hours', '3.0 hours', '5.0 hours', '10 hours'],
    correctIndex: 0,
    explanation: 'Combined rate = 1/4 + 1/6 = 5/12 per hour. Time = 12/5 = 2.4 hours.'
  },

  // 13 & 14: Problem Solving
  {
    id: 'apt_13',
    category: 'problemSolving',
    categoryLabel: 'Problem Solving',
    question: 'You need to measure exactly 4 liters of water, but you only have a 3-liter jug and a 5-liter jug. What is the quickest first step?',
    options: [
      'Fill the 5-liter jug completely and pour into the 3-liter jug until full',
      'Fill the 3-liter jug twice and discard half',
      'Fill half of each jug',
      'Guess the water level'
    ],
    correctIndex: 0,
    explanation: 'Fill 5L -> pour into 3L -> leaves exactly 2L in the 5L jug. Empty 3L, pour the 2L into 3L, fill 5L and pour 1L to fill 3L -> leaves exactly 4L in the 5L jug!'
  },
  {
    id: 'apt_14',
    category: 'problemSolving',
    categoryLabel: 'Problem Solving',
    question: 'A team has a project deadline in 3 days. A critical software component breaks today. What is the most effective engineering response?',
    options: [
      'Panic and cancel the project',
      'Isolate the failing module, revert recent changes, and write a targeted patch with automated tests',
      'Rewrite the entire project from scratch',
      'Wait until the deadline and explain the issue'
    ],
    correctIndex: 1,
    explanation: 'Isolating the issue, rolling back to the last known stable state, and applying targeted regression testing is the structured engineering solution.'
  }
];

export const INTEREST_QUESTIONS = [
  {
    id: 'int_1',
    question: 'If you had an entire weekend with free access to any school lab or studio, where would you spend your time?',
    options: [
      { text: 'Computer & Robotics lab programming new apps or robots', traits: { tech: 95, scientific: 70 } },
      { text: 'Visual Arts, Photography & Design studio creating media', traits: { creative: 95, tech: 40 } },
      { text: 'Science lab conducting biology & chemistry experiments', traits: { scientific: 95, analytical: 75 } },
      { text: 'Organizing a school entrepreneurship or sports club event', traits: { enterprising: 90, social: 80 } }
    ]
  },
  {
    id: 'int_2',
    question: 'What kind of school projects excite you the most?',
    options: [
      { text: 'Building a working website, game, or mechanical model', traits: { tech: 90, creative: 60 } },
      { text: 'Designing posters, magazines, videos, and presentations', traits: { creative: 90, social: 50 } },
      { text: 'Researching scientific phenomena and analyzing statistics', traits: { scientific: 85, analytical: 90 } },
      { text: 'Leading a debate team, moot court, or student council campaign', traits: { enterprising: 85, social: 90 } }
    ]
  },
  {
    id: 'int_3',
    question: 'When you browse YouTube or social media, what content grabs your attention?',
    options: [
      { text: 'Coding tutorials, tech reviews, game development, and AI innovations', traits: { tech: 95 } },
      { text: 'Digital art, cinematography, 3D animations, and music production', traits: { creative: 95 } },
      { text: 'Science documentaries, space missions, medical breakthroughs, and nature', traits: { scientific: 90 } },
      { text: 'Sports match tactics, business startup stories, and finance podcasts', traits: { enterprising: 80, sports: 85 } }
    ]
  },
  {
    id: 'int_4',
    question: 'Which role do you naturally assume in group assignments?',
    options: [
      { text: 'The technical builder who codes the program or sets up the tools', traits: { tech: 90 } },
      { text: 'The visual artist who designs the slide deck, graphics, and layout', traits: { creative: 90 } },
      { text: 'The analytical researcher who verifies facts and cross-checks data', traits: { scientific: 85, analytical: 85 } },
      { text: 'The team coordinator who presents to the class and pitches the idea', traits: { enterprising: 90, social: 85 } }
    ]
  },
  {
    id: 'int_5',
    question: 'Which of these real-world challenges would you enjoy tackling the most?',
    options: [
      { text: 'Creating an automated mobile app to help students share notes and study schedules', traits: { tech: 90, social: 60 } },
      { text: 'Designing a visually stunning brand identity and awareness campaign for a social cause', traits: { creative: 90, social: 70 } },
      { text: 'Inventing a low-cost water purification or renewable energy prototype', traits: { scientific: 90, tech: 60 } },
      { text: 'Managing tournament fixtures, sponsorships, and digital scoreboards for a sports league', traits: { enterprising: 85, sports: 90 } }
    ]
  },
  {
    id: 'int_6',
    question: 'How do you prefer to express your creativity?',
    options: [
      { text: 'Writing code to solve tricky algorithms and building interactive web tools', traits: { tech: 85, creative: 70 } },
      { text: 'Drawing, photography, filmmaking, and UI/UX interface design', traits: { creative: 95 } },
      { text: 'Formulating hypotheses and testing novel scientific methods', traits: { scientific: 85 } },
      { text: 'Crafting persuasive speeches, marketing strategies, and game plans', traits: { enterprising: 85, social: 80 } }
    ]
  },
  {
    id: 'int_7',
    question: 'What kind of work environment appeals to you most in the future?',
    options: [
      { text: 'A dynamic tech lab with dual monitors, fast code deployment, and AI tools', traits: { tech: 90 } },
      { text: 'A bright creative studio with sketchpads, cameras, and design boards', traits: { creative: 90 } },
      { text: 'A scientific research institute or medical facility solving health challenges', traits: { scientific: 90 } },
      { text: 'A buzzing startup incubator, courtroom, or sports arena sideline', traits: { enterprising: 85, sports: 75 } }
    ]
  },
  {
    id: 'int_8',
    question: 'What makes you feel the greatest sense of achievement?',
    options: [
      { text: 'Seeing a program or website I coded run without errors and help real people', traits: { tech: 95 } },
      { text: 'Creating a piece of art, photo series, or video that impresses an audience', traits: { creative: 95 } },
      { text: 'Discovering why a complex natural or mathematical system behaves the way it does', traits: { scientific: 90, analytical: 85 } },
      { text: 'Leading a team to victory in a competition or tournament', traits: { enterprising: 85, sports: 85 } }
    ]
  }
];

export const SKILL_STATEMENTS = [
  {
    id: 'skl_1',
    category: 'digital',
    label: 'Digital & Coding Skills',
    statement: 'I am comfortable exploring software tools, coding basics, or creating digital files on computers.'
  },
  {
    id: 'skl_2',
    category: 'problemSolving',
    label: 'Problem Solving',
    statement: 'When faced with a difficult puzzle or obstacle, I break it down step-by-step until I find a solution.'
  },
  {
    id: 'skl_3',
    category: 'creativity',
    label: 'Creativity & Visual Design',
    statement: 'I love coming up with original visual ideas, photography angles, or creative designs that look appealing.'
  },
  {
    id: 'skl_4',
    category: 'logicalThinking',
    label: 'Logical & Analytical Thinking',
    statement: 'I enjoy spotting patterns, analyzing facts, and making decisions based on data rather than guessing.'
  },
  {
    id: 'skl_5',
    category: 'communication',
    label: 'Communication & Storytelling',
    statement: 'I can explain complex concepts clearly to others through words, visuals, or presentations.'
  },
  {
    id: 'skl_6',
    category: 'teamwork',
    label: 'Collaboration & Teamwork',
    statement: 'I work effectively in diverse groups, listen to other viewpoints, and contribute actively.'
  },
  {
    id: 'skl_7',
    category: 'learningAgility',
    label: 'Curiosity & Fast Learning',
    statement: 'I am eager to learn new tools and technologies on my own using online tutorials and guides.'
  },
  {
    id: 'skl_8',
    category: 'practicalApplication',
    label: 'Hands-on & Practical Execution',
    statement: 'I prefer building tangible projects and real prototypes over purely theoretical reading.'
  },
  {
    id: 'skl_9',
    category: 'leadership',
    label: 'Initiative & Leadership',
    statement: 'I naturally take ownership of projects, organize tasks, and guide teammates toward a common goal.'
  }
];
