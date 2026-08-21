import { GoogleGenAI } from '@google/genai';
import { CAREER_DATABASE } from './curatedCareers.js';

// Initialize Gemini Client if API key is provided
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === '') return null;
  try {
    return new GoogleGenAI({ apiKey });
  } catch (e) {
    console.warn('[Gemini AI] Initialization error:', e.message);
    return null;
  }
};

// 1. Real-World AI Challenge Generation (Live Gemini / Dynamic Fallback)
export const generatePersonalizedChallenge = async (profile, discover, assessment) => {
  const hobbies = (discover?.hobbies || []).join(', ') || 'Sports, Technology';
  const interests = (discover?.interests || []).join(', ') || 'Technology, Design';
  const subjects = (profile?.favoriteSubjects || []).join(', ') || 'Science, Computer Science';
  const studentName = profile?.fullName || 'Student';
  const classLevel = profile?.classLevel || '9th Standard';

  const hobbyList = discover?.hobbies || ['Sports', 'Technology'];
  const primaryHobby1 = hobbyList[0] || 'Sports';
  const primaryHobby2 = hobbyList[1] || hobbyList[0] || 'Photography';

  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const prompt = `You are the AI curriculum designer for BHAVISHYA, an Indian educational platform.
Generate a class-appropriate real-world hands-on challenge for a ${classLevel} student named ${studentName}.
Student details:
- Hobbies: ${hobbies}
- Interests: ${interests}
- Favorite Subjects: ${subjects}

Create a project scenario that blends at least two of the student's hobbies/interests (${primaryHobby1} and ${primaryHobby2}).
Return a valid JSON object with:
{
  "title": "Short catchy title",
  "description": "Engaging description with 3 clear sub-questions"
}`;

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('AI request timeout')), 3000)
      );

      const aiPromise = gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const response = await Promise.race([aiPromise, timeoutPromise]);
      const parsed = JSON.parse(response.text);
      if (parsed.title && parsed.description) {
        return {
          title: parsed.title,
          description: parsed.description,
          contextInputs: [primaryHobby1, primaryHobby2, interests, classLevel],
          evaluationRubric: ['Creativity', 'Logic', 'Problem Solving', 'Technical Thinking', 'Communication', 'Practical Thinking']
        };
      }
    } catch (err) {
      console.warn('[Gemini AI Challenge Gen Notice] Using computational engine:', err.message);
    }
  }

  // High-fidelity computational fallback
  const title = `Interactive Digital Portal for ${primaryHobby1} & ${primaryHobby2}`;
  const description = `Imagine your school wants a dedicated digital platform/event hub for its upcoming annual ${primaryHobby1} tournament and creative showcase.

Design a concept for the platform! Explain:
1. What key pages and interactive features it should have (e.g. live schedules, photo/video gallery, team stats).
2. How you would make it exciting and easy-to-use for students and parents on mobile phones.
3. What technical or creative tools you would recommend using.`;

  return {
    title,
    description,
    contextInputs: [primaryHobby1, primaryHobby2, interests, classLevel],
    evaluationRubric: ['Creativity', 'Logic', 'Problem Solving', 'Technical Thinking', 'Communication', 'Practical Thinking']
  };
};

// 2. Real-World AI Challenge Evaluation (Live Gemini / Rubric Engine)
export const evaluateChallengeSubmission = async (submissionText, contextInputs, profile) => {
  const gemini = getGeminiClient();
  if (gemini && submissionText && submissionText.length > 20) {
    try {
      const prompt = `You are evaluating a school student's submission for BHAVISHYA career platform.
Student Submission:
"${submissionText}"

Evaluate across these 6 axes (integers from 65 to 95):
- creativity
- logic
- problemSolving
- technical
- communication
- practical

Also provide:
- strongestArea (1 concise phrase)
- improvementArea (1 concise phrase)
- feedback (2-3 encouraging constructive sentences)

Return strictly JSON:
{
  "creativity": 85,
  "logic": 80,
  "problemSolving": 82,
  "technical": 78,
  "communication": 84,
  "practical": 86,
  "strongestArea": "...",
  "improvementArea": "...",
  "feedback": "..."
}`;

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('AI request timeout')), 3000)
      );

      const aiPromise = gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: { responseMimeType: 'application/json' }
      });

      const response = await Promise.race([aiPromise, timeoutPromise]);
      const parsed = JSON.parse(response.text);
      if (parsed.creativity && parsed.feedback) {
        return parsed;
      }
    } catch (err) {
      console.warn('[Gemini AI Evaluation Notice] Using rubric evaluation:', err.message);
    }
  }

  // Rubric Scoring Engine
  const length = (submissionText || '').trim().length;
  const text = (submissionText || '').toLowerCase();

  let creativity = 78;
  let logic = 80;
  let problemSolving = 79;
  let technical = 76;
  let communication = 82;
  let practical = 83;

  if (length > 150) {
    creativity += Math.min(10, Math.floor(length / 50));
    logic += Math.min(8, Math.floor(length / 60));
    communication += Math.min(10, Math.floor(length / 45));
    practical += Math.min(8, Math.floor(length / 55));
  }

  if (text.includes('page') || text.includes('feature') || text.includes('user') || text.includes('mobile')) {
    practical += 5;
    problemSolving += 5;
  }
  if (text.includes('html') || text.includes('code') || text.includes('app') || text.includes('database') || text.includes('design')) {
    technical += 7;
    logic += 4;
  }
  if (text.includes('photo') || text.includes('gallery') || text.includes('video') || text.includes('schedule') || text.includes('score')) {
    creativity += 6;
  }

  creativity = Math.min(95, Math.max(65, creativity));
  logic = Math.min(95, Math.max(65, logic));
  problemSolving = Math.min(95, Math.max(65, problemSolving));
  technical = Math.min(95, Math.max(65, technical));
  communication = Math.min(95, Math.max(65, communication));
  practical = Math.min(95, Math.max(65, practical));

  return {
    creativity,
    logic,
    problemSolving,
    technical,
    communication,
    practical,
    strongestArea: practical >= creativity && practical >= logic ? 'Strong Practical & Execution Thinking' : 'Creative Problem Formulation',
    improvementArea: technical < 85 ? 'Deepening technical architecture & database specifications' : 'Adding more granular accessibility considerations',
    feedback: `Excellent initiative! You clearly demonstrated a strong practical grasp of how digital tools can connect real-world student activities like sports, photography, and teamwork. Your suggested layout is user-friendly and well-structured.`
  };
};

// 3. AI Profile Analysis
export const generateProfileAnalysis = async (profile, discover, assessment, challenge) => {
  const aptOverall = assessment?.aptitudeScores?.overall || 80;
  const problemSolving = assessment?.aptitudeScores?.problemSolving || 81;
  const logical = assessment?.aptitudeScores?.logical || 84;
  const challengePractical = challenge?.evaluation?.practical || 83;
  const creativitySkill = assessment?.skillScores?.creativity || 82;

  const overallScore = Math.round((aptOverall * 0.4) + (creativitySkill * 0.3) + (challengePractical * 0.3));

  const strengths = [
    `Strong logical reasoning (${logical}%) and structured problem decomposition`,
    `High creative aptitude (${creativitySkill}%) with visual & multimedia flair`,
    `Practical execution mindset: capable of turning ideas into real solutions`,
    `Enthusiastic curiosity in technology, digital tools, and active collaboration`
  ];

  const developmentAreas = [
    'Formal programming foundations (syntax, version control, algorithms)',
    'UI/UX wireframing and responsive mobile design principles',
    'Data analysis and statistical visualization'
  ];

  const suitableWorkStyle = `${discover?.workPreferences?.workStyle || 'Team-oriented'}, ${discover?.workPreferences?.thinkingStyle || 'Creative-Analytical'} builder with high passion for practical product development.`;

  const categoryBreakdown = {
    'Logical Reasoning': logical,
    'Numerical Reasoning': assessment?.aptitudeScores?.numerical || 78,
    'Verbal Reasoning': assessment?.aptitudeScores?.verbal || 82,
    'Spatial Reasoning': assessment?.aptitudeScores?.spatial || 75,
    'Problem Solving': problemSolving,
    'Creativity': creativitySkill,
    'Practical Application': challengePractical
  };

  return {
    overallScore,
    profileSummary: `A well-rounded, tech-curious learner who combines analytical clarity with strong creative drive. Performs exceptionally well in hands-on challenges that bridge real-world interests with digital experiences.`,
    strengths,
    developmentAreas,
    suitableWorkStyle,
    categoryBreakdown
  };
};

// 4. Dynamic Multi-Dimensional Career Matching Engine
export const calculateCareerMatches = (profile, discover, assessment, challenge) => {
  const hobbies = (discover?.hobbies || []).map(h => (h || '').toLowerCase());
  const interests = (discover?.interests || []).map(i => (i || '').toLowerCase());
  const subjects = (profile?.favoriteSubjects || []).map(s => (s || '').toLowerCase());

  const aptLogical = assessment?.aptitudeScores?.logical || 80;
  const aptProblem = assessment?.aptitudeScores?.problemSolving || 80;
  const aptNumerical = assessment?.aptitudeScores?.numerical || 75;
  const aptVerbal = assessment?.aptitudeScores?.verbal || 75;
  const aptSpatial = assessment?.aptitudeScores?.spatial || 75;
  const aptPattern = assessment?.aptitudeScores?.pattern || 75;
  const skillCreative = assessment?.skillScores?.creativity || 80;
  const skillDigital = assessment?.skillScores?.digital || 75;
  const challengePractical = challenge?.evaluation?.practical || 80;

  const scoredCareers = CAREER_DATABASE.map(career => {
    let score = 50;

    if (career.id === 'web-developer') {
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('cod') || h.includes('tech') || h.includes('web') || h.includes('comput'))) matchBonus += 12;
      if (hobbies.some(h => h.includes('photo') || h.includes('design') || h.includes('game'))) matchBonus += 5;
      if (interests.some(i => i.includes('web') || i.includes('app') || i.includes('tech'))) matchBonus += 10;
      if (subjects.some(s => s.includes('comput') || s.includes('sci') || s.includes('math'))) matchBonus += 6;
      score = 48 + matchBonus + (aptLogical * 0.16) + (aptProblem * 0.14) + (skillCreative * 0.08);
    } else if (career.id === 'ui-ux-designer') {
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('photo') || h.includes('art') || h.includes('draw') || h.includes('design'))) matchBonus += 14;
      if (interests.some(i => i.includes('design') || i.includes('web') || i.includes('art'))) matchBonus += 10;
      if (hobbies.some(h => h.includes('game') || h.includes('cod'))) matchBonus += 4;
      score = 44 + matchBonus + (skillCreative * 0.22) + (aptSpatial * 0.10) + (aptProblem * 0.08);
    } else if (career.id === 'game-developer') {
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('game') || h.includes('gaming'))) matchBonus += 14;
      if (hobbies.some(h => h.includes('cod') || h.includes('comput') || h.includes('robot'))) matchBonus += 6;
      if (interests.some(i => i.includes('game') || i.includes('app') || i.includes('ai'))) matchBonus += 8;
      score = 42 + matchBonus + (aptPattern * 0.14) + (aptLogical * 0.12) + (skillCreative * 0.10);
    } else if (career.id === 'software-developer') {
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('cod') || h.includes('chess') || h.includes('robot'))) matchBonus += 12;
      if (subjects.some(s => s.includes('comput') || s.includes('math') || s.includes('physic'))) matchBonus += 8;
      if (interests.some(i => i.includes('ai') || i.includes('tech') || i.includes('app'))) matchBonus += 8;
      score = 40 + matchBonus + (aptLogical * 0.18) + (aptProblem * 0.16) + (aptNumerical * 0.08);
    } else if (career.id === 'digital-media-creator') {
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('photo') || h.includes('music') || h.includes('draw') || h.includes('art'))) matchBonus += 14;
      if (interests.some(i => i.includes('market') || i.includes('video') || i.includes('design') || i.includes('media'))) matchBonus += 8;
      score = 38 + matchBonus + (skillCreative * 0.24) + (aptVerbal * 0.12) + (challengePractical * 0.06);
    } else if (career.id === 'sports-technologist') {
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('sport') || h.includes('volley') || h.includes('cricket') || h.includes('foot') || h.includes('fitness'))) matchBonus += 16;
      if (interests.some(i => i.includes('sport') || i.includes('analytic') || i.includes('tech'))) matchBonus += 8;
      score = 36 + matchBonus + (aptProblem * 0.12) + (challengePractical * 0.14) + (aptNumerical * 0.08);
    } else if (career.id === 'data-scientist-ai') {
      let matchBonus = 0;
      if (subjects.some(s => s.includes('math') || s.includes('comput') || s.includes('stat'))) matchBonus += 10;
      if (interests.some(i => i.includes('ai') || i.includes('tech') || i.includes('science'))) matchBonus += 8;
      score = 38 + matchBonus + (aptLogical * 0.18) + (aptNumerical * 0.16) + (aptProblem * 0.08);
    } else if (career.id === 'biomedical-engineer') {
      let matchBonus = 0;
      if (subjects.some(s => s.includes('bio') || s.includes('sci') || s.includes('chem'))) matchBonus += 14;
      if (interests.some(i => i.includes('sci') || i.includes('tech') || i.includes('med'))) matchBonus += 8;
      score = 36 + matchBonus + (aptProblem * 0.14) + (aptLogical * 0.12) + (aptNumerical * 0.10);
    }

    const finalMatch = Math.min(94, Math.max(62, Math.round(score)));

    const supportingHobbies = (discover?.hobbies || []).filter(h => {
      const hl = (h || '').toLowerCase();
      if (career.id.includes('dev') && (hl.includes('cod') || hl.includes('game') || hl.includes('comput'))) return true;
      if (career.id.includes('design') && (hl.includes('photo') || hl.includes('art') || hl.includes('design'))) return true;
      if (career.id.includes('sports') && (hl.includes('sport') || hl.includes('volley') || hl.includes('game'))) return true;
      if (career.id.includes('media') && (hl.includes('photo') || hl.includes('video'))) return true;
      return false;
    });

    const supportingInterests = (discover?.interests || []).filter(i => {
      const il = (i || '').toLowerCase();
      return il.includes('tech') || il.includes('design') || il.includes('sport') || il.includes('science') || il.includes('web');
    });

    return {
      id: career.id,
      title: career.title,
      field: career.field,
      matchPercentage: finalMatch,
      iconType: career.iconType,
      badgeText: career.badgeText,
      shortExplanation: `Matches your ${aptLogical >= 80 ? 'logical reasoning' : 'problem solving'} (${aptLogical}%), creative strengths, and interests.`,
      supportingEvidence: {
        hobbies: supportingHobbies.length ? supportingHobbies : (discover?.hobbies || []).slice(0, 2),
        interests: supportingInterests.length ? supportingInterests : (discover?.interests || []).slice(0, 2),
        aptitude: [
          `Logical Thinking — ${aptLogical}%`,
          `Problem Solving — ${aptProblem}%`,
          `Numerical Reasoning — ${aptNumerical}%`
        ],
        strengths: [
          `Creativity — ${skillCreative}%`,
          `Practical Execution — ${challengePractical}%`
        ],
        challenge: challenge?.evaluation?.strongestArea || 'Strong practical thinking in project design',
        skillsToDevelop: career.requiredSkills.slice(0, 3).map(s => s.name)
      }
    };
  });

  scoredCareers.sort((a, b) => b.matchPercentage - a.matchPercentage);

  for (let i = 1; i < scoredCareers.length; i++) {
    if (scoredCareers[i].matchPercentage >= scoredCareers[i - 1].matchPercentage) {
      scoredCareers[i].matchPercentage = Math.max(60, scoredCareers[i - 1].matchPercentage - (Math.floor(Math.random() * 3) + 2));
    }
  }

  return scoredCareers.slice(0, 6);
};

// 5. Dynamic Career-Specific Skill Gap Analysis
export const generateSkillGapAnalysis = (careerId, assessment, challenge) => {
  const career = CAREER_DATABASE.find(c => c.id === careerId) || CAREER_DATABASE[0];
  
  const aptLogical = assessment?.aptitudeScores?.logical || 75;
  const aptProblem = assessment?.aptitudeScores?.problemSolving || 75;
  const aptNumerical = assessment?.aptitudeScores?.numerical || 70;
  const aptVerbal = assessment?.aptitudeScores?.verbal || 70;
  const skillCreative = assessment?.skillScores?.creativity || 75;
  const skillDigital = assessment?.skillScores?.digital || 30;
  const skillComm = assessment?.skillScores?.communication || 65;

  const skills = (career.requiredSkills || []).map((reqSkill) => {
    const sName = reqSkill.name;
    const sLower = sName.toLowerCase();
    const requiredPercentage = reqSkill.required || 75;

    let currentPercentage = 20; // baseline for specialized technical tools

    if (sLower.includes('problem') || sLower.includes('logic') || sLower.includes('algorithm')) {
      currentPercentage = Math.round((aptProblem * 0.6) + (aptLogical * 0.4));
    } else if (sLower.includes('math') || sLower.includes('statistic') || sLower.includes('numerical')) {
      currentPercentage = aptNumerical;
    } else if (sLower.includes('creativ') || sLower.includes('visual') || sLower.includes('story')) {
      currentPercentage = skillCreative;
    } else if (sLower.includes('communi') || sLower.includes('present') || sLower.includes('verbal') || sLower.includes('team')) {
      currentPercentage = skillComm;
    } else if (sLower.includes('python') || sLower.includes('javascript') || sLower.includes('html') || sLower.includes('code') || sLower.includes('program')) {
      currentPercentage = Math.min(40, Math.max(10, Math.round(skillDigital * 0.5)));
    } else if (sLower.includes('ui') || sLower.includes('design') || sLower.includes('figma') || sLower.includes('edit')) {
      currentPercentage = Math.min(50, Math.max(25, Math.round(skillCreative * 0.55)));
    } else if (sLower.includes('sport') || sLower.includes('sensor') || sLower.includes('bio') || sLower.includes('engine')) {
      currentPercentage = Math.min(45, Math.max(15, Math.round(aptProblem * 0.4)));
    }

    const gap = Math.max(0, requiredPercentage - currentPercentage);
    let priority = 'Low';
    if (gap >= 40) priority = 'High';
    else if (gap >= 20) priority = 'Medium';

    return {
      name: sName,
      currentPercentage,
      requiredPercentage,
      gap,
      priority
    };
  });

  const topPriorities = skills.filter(s => s.priority === 'High').map(s => s.name);

  return {
    careerId: career.id,
    careerTitle: career.title,
    skills,
    topPriorities: topPriorities.length ? topPriorities : skills.slice(0, 2).map(s => s.name)
  };
};

// 6. Dynamic Personalized 4-Level Roadmap Generator
export const generatePersonalizedRoadmap = (careerId, discover) => {
  const hobbies = discover?.hobbies || ['Sports', 'Technology'];
  const h1 = hobbies[0] || 'Sports';
  const h2 = hobbies[1] || 'Technology';

  // Career Specific Roadmap Templates
  const roadmapsByCareer = {
    'data-scientist-ai': {
      careerId: 'data-scientist-ai',
      levels: [
        {
          levelNumber: 1,
          title: 'Level 1: Python & Data Basics',
          status: 'in_progress',
          topics: [
            { id: 'python-basics', title: 'Python Fundamentals & Data Types', summary: 'Variables, loops, lists, and writing your first Python scripts.', completed: false, quizScore: 0 },
            { id: 'data-collections', title: 'Lists, Dictionaries & Math Ops', summary: 'Organizing collections of information and calculating averages.', completed: false, quizScore: 0 },
            { id: 'stats-intro', title: 'Intro to Statistics & Probability', summary: 'Understanding mean, median, patterns, and data variance.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 2,
          title: 'Level 2: Data Analysis & Visualization',
          status: 'locked',
          topics: [
            { id: 'pandas-basics', title: 'Working with Tables & Datasets', summary: 'Filtering, sorting, and cleaning spreadsheet tables with code.', completed: false, quizScore: 0 },
            { id: 'data-charts', title: 'Creating Visual Charts & Graphs', summary: 'Plotting line charts, bar graphs, and heatmaps for insights.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 3,
          title: 'Level 3: Machine Learning & Predictions',
          status: 'locked',
          topics: [
            { id: 'ml-concepts', title: 'How AI Learns from Data', summary: 'Supervised vs unsupervised learning and decision trees.', completed: false, quizScore: 0 },
            { id: 'prediction-models', title: 'Training Your First Classifier', summary: 'Building a predictive model to classify trends accurately.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 4,
          title: 'Level 4: Capstone AI Project',
          status: 'locked',
          topics: [
            { id: 'ai-capstone-project', title: `Project: AI ${h1} Performance Predictor`, summary: `Train a smart machine learning model to predict ${h1} match outcomes and student stats.`, completed: false, quizScore: 0 }
          ],
          project: {
            title: `Build an AI ${h1} Analytics & Prediction Model`,
            description: `Combine Python, dataset analysis, and machine learning to build an intelligent forecasting dashboard!`,
            features: [
              `Import real-world ${h1} tournament data`,
              `Train a machine learning classifier model`,
              `Generate visual performance forecasts & insight cards`
            ]
          }
        }
      ]
    },
    'ui-ux-designer': {
      careerId: 'ui-ux-designer',
      levels: [
        {
          levelNumber: 1,
          title: 'Level 1: UI Design Principles',
          status: 'in_progress',
          topics: [
            { id: 'design-basics', title: 'Visual Hierarchy & Color Theory', summary: 'Color harmony, modern contrast, and typography hierarchy.', completed: false, quizScore: 0 },
            { id: 'spacing-layout', title: 'Spacing, Grids & Rounded Cards', summary: 'The 8pt grid system, margins, and card layout structure.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 2,
          title: 'Level 2: User Research & Wireframing',
          status: 'locked',
          topics: [
            { id: 'user-flows', title: 'User Journey Mapping & Personas', summary: 'Understanding user pain points and designing step-by-step flows.', completed: false, quizScore: 0 },
            { id: 'wireframing', title: 'Low-Fidelity Screen Wireframes', summary: 'Sketching mobile layouts before adding visual styling.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 3,
          title: 'Level 3: Figma & Interactive Prototyping',
          status: 'locked',
          topics: [
            { id: 'figma-basics', title: 'Figma Components & Auto-Layout', summary: 'Building reusable button components and responsive frames.', completed: false, quizScore: 0 },
            { id: 'prototype-animations', title: 'Clickable Prototype Micro-interactions', summary: 'Connecting screens with smooth transitions and tap gestures.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 4,
          title: 'Level 4: Capstone UI/UX Project',
          status: 'locked',
          topics: [
            { id: 'ui-capstone-project', title: `Project: Modern ${h1} App UI Design`, summary: `Design a complete high-fidelity mobile app interface and prototype for ${h1}.`, completed: false, quizScore: 0 }
          ],
          project: {
            title: `Design a Complete ${h1} Mobile App in Figma`,
            description: `Design a professional, modern mobile app from scratch!`,
            features: [
              `User research and interactive wireframe flows`,
              `Modern dark/light UI design system with auto-layout`,
              `Clickable prototype ready for mobile testing`
            ]
          }
        }
      ]
    },
    'game-developer': {
      careerId: 'game-developer',
      levels: [
        {
          levelNumber: 1,
          title: 'Level 1: Game Design & 2D Sprites',
          status: 'in_progress',
          topics: [
            { id: 'game-mechanics', title: 'Game Mechanics & Player Controls', summary: 'Inputs, jump physics, boundaries, and level loops.', completed: false, quizScore: 0 },
            { id: 'sprite-animation', title: '2D Sprites & Animation States', summary: 'Idle, run, jump, and collision hitboxes.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 2,
          title: 'Level 2: Game Logic & Scripting',
          status: 'locked',
          topics: [
            { id: 'game-scripting', title: 'Game Scripting & Score Systems', summary: 'Variables for health, coins, lives, and high scores.', completed: false, quizScore: 0 },
            { id: 'enemy-ai', title: 'Enemy AI & Obstacle Spawners', summary: 'Automating enemy patrol paths and random item spawns.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 3,
          title: 'Level 3: Physics & Audio Polish',
          status: 'locked',
          topics: [
            { id: 'game-physics', title: 'Collisions, Gravity & Particle Effects', summary: 'Explosions, spark effects, and smooth physics.', completed: false, quizScore: 0 }
          ]
        },
        {
          levelNumber: 4,
          title: 'Level 4: Capstone Game Project',
          status: 'locked',
          topics: [
            { id: 'game-capstone-project', title: `Project: 2D ${h1} Action Game`, summary: `Build a playable action arcade game featuring ${h1} challenges.`, completed: false, quizScore: 0 }
          ],
          project: {
            title: `Build an Arcade ${h1} Action Game`,
            description: `Code a complete playable game from start to victory screen!`,
            features: [
              `Smooth player controls and physics`,
              `Dynamic scoring, sound effects, and powerups`,
              `Multi-level boss challenge and leaderboard`
            ]
          }
        }
      ]
    }
  };

  // Fallback / Web Developer default
  const defaultRoadmap = {
    careerId,
    levels: [
      {
        levelNumber: 1,
        title: 'Level 1: Web Basics',
        status: 'in_progress',
        topics: [
          { id: 'html-basics', title: 'HTML Basics & Page Structure', summary: 'Learn tags, headings, links, and how browsers render content.', completed: false, quizScore: 0 },
          { id: 'css-fundamentals', title: 'CSS Fundamentals & Styling', summary: 'Colors, fonts, cards, and styling your web pages beautifully.', completed: false, quizScore: 0 },
          { id: 'first-webpage', title: 'Build Your First Webpage', summary: 'Create a personal profile page showcasing your favorite activities.', completed: false, quizScore: 0 }
        ]
      },
      {
        levelNumber: 2,
        title: 'Level 2: Make It Interactive',
        status: 'locked',
        topics: [
          { id: 'js-basics', title: 'JavaScript Basics & Variables', summary: 'Learn how to make buttons click and calculate scores dynamically.', completed: false, quizScore: 0 },
          { id: 'forms-buttons', title: 'Forms, Buttons & User Input', summary: 'Capture student registrations and create interactive feedback forms.', completed: false, quizScore: 0 }
        ]
      },
      {
        levelNumber: 3,
        title: 'Level 3: Modern Layouts & Design',
        status: 'locked',
        topics: [
          { id: 'ui-ux-fundamentals', title: 'Responsive Design & Mobile Layouts', summary: 'Modern mobile-first design, rounded cards, and visual hierarchy.', completed: false, quizScore: 0 }
        ]
      },
      {
        levelNumber: 4,
        title: 'Level 4: Capstone Project',
        status: 'locked',
        topics: [
          { id: 'project-setup', title: `Project: School ${h1} Portal & ${h2} Showcase`, summary: `Build a real-world web portal featuring ${h1} schedule, match results, and ${h2} photo gallery.`, completed: false, quizScore: 0 }
        ],
        project: {
          title: `Build a School ${h1} & ${h2} Website`,
          description: `Combine everything you learned to build an awesome real web portal!`,
          features: [
            `Add ${h1} tournament schedule & live score card`,
            `Interactive ${h2} photo gallery with filter tabs`,
            `Student registration form & responsive mobile design`
          ]
        }
      }
    ]
  };

  return roadmapsByCareer[careerId] || defaultRoadmap;
};

// 7. Dynamic Topic Curriculum & Adaptive Quiz Provider
export const getTopicCurriculum = (topicId) => {
  const topicsMap = {
    'python-basics': {
      title: 'Python Fundamentals & Data Types',
      levelTitle: 'Level 1: Python & Data Basics',
      lessonContent: `### What is Python?
Python is the most popular programming language in the world for **Artificial Intelligence, Data Science, and Automation**.

### Key Concepts
1. **Variables**: Containers for storing data like \`name = "Tanuja"\` or \`score = 95\`.
2. **Data Types**:
   - **Strings**: Text enclosed in quotes (\`"AI"\`)
   - **Integers**: Whole numbers (\`42\`)
   - **Floats**: Decimal numbers (\`3.14\`)
   - **Booleans**: \`True\` or \`False\`
3. **Printing Output**: Use \`print("Hello AI World!")\` to display results.

\`\`\`python
# Simple Python Script
student_name = "Tanuja"
math_score = 92
print(f"{student_name} scored {math_score}% in Data Analysis!")
\`\`\``,
      aiExplanation: `Think of Python like giving step-by-step recipes to a supercomputer. Because Python uses simple English-like syntax, it allows Data Scientists to analyze millions of rows of data in just seconds!`,
      videos: [
        {
          title: 'Python in 100 Seconds',
          channel: 'Fireship',
          duration: '2:15',
          thumbnail: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=500&q=80',
          videoUrl: 'https://www.youtube.com/results?search_query=python+in+100+seconds'
        },
        {
          title: 'Python for Beginners Full Course',
          channel: 'Programming with Mosh',
          duration: '15:00',
          thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&q=80',
          videoUrl: 'https://www.youtube.com/results?search_query=python+for+beginners'
        }
      ],
      practiceQuestions: [
        'Write a Python variable to store your dream career title and print it.',
        'What data type would you use to store whether an AI model has finished training?'
      ],
      quiz: [
        {
          question: 'Which function is used in Python to display output on the screen?',
          options: ['echo()', 'console.log()', 'print()', 'display()'],
          correctIndex: 2,
          explanation: 'print() is the standard built-in Python function to output text to the console.'
        },
        {
          question: 'What data type represents decimal numbers like 98.6 in Python?',
          options: ['Integer', 'Float', 'String', 'Boolean'],
          correctIndex: 1,
          explanation: 'Float (Floating point number) represents numbers with fractional decimal points.'
        },
        {
          question: 'How do you create a comment in Python that the computer ignores?',
          options: ['// comment', '/* comment */', '# comment', '<!-- comment -->'],
          correctIndex: 2,
          explanation: '# denotes single-line comments in Python.'
        }
      ]
    },
    'data-collections': {
      title: 'Lists, Dictionaries & Math Ops',
      levelTitle: 'Level 1: Python & Data Basics',
      lessonContent: `### Storing Collections in Python
Data Scientists work with thousands of records at once. Python provides powerful collection structures:
1. **Lists**: Ordered items like \`scores = [85, 90, 78, 96]\`
2. **Dictionaries**: Key-value pairs like \`student = {"name": "Tanuja", "city": "Mumbai"}\``,
      aiExplanation: `A list is like a row of student desks in your classroom where each desk has a number. A dictionary is like a real dictionary where you look up a word (key) to get its definition (value)!`,
      videos: [
        {
          title: 'Python Lists & Dictionaries Explained',
          channel: 'Corey Schafer',
          duration: '12:00',
          thumbnail: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=500&q=80',
          videoUrl: 'https://www.youtube.com/results?search_query=python+lists+and+dictionaries'
        }
      ],
      practiceQuestions: ['How do you access the first item in a Python list?'],
      quiz: [
        {
          question: 'What is the index number of the very first element in a Python list?',
          options: ['1', '0', '-1', 'first'],
          correctIndex: 1,
          explanation: 'Python uses zero-based indexing, so list[0] accesses the first element.'
        },
        {
          question: 'Which brackets are used to create a Python dictionary with key-value pairs?',
          options: ['( )', '[ ]', '{ }', '< >'],
          correctIndex: 2,
          explanation: 'Curly braces { } define dictionaries in Python.'
        },
        {
          question: 'What operator is used to calculate powers (exponents) in Python?',
          options: ['^', '**', '^^', 'pow'],
          correctIndex: 1,
          explanation: '** (double asterisk) calculates powers in Python (e.g. 2 ** 3 = 8).'
        }
      ]
    },
    'html-basics': {
      title: 'HTML Basics & Page Structure',
      levelTitle: 'Level 1: Web Basics',
      lessonContent: `### What is HTML?
HTML stands for **HyperText Markup Language**. It is the foundational skeleton of every webpage on the internet.`,
      aiExplanation: `Think of a webpage like building a house: HTML is the walls and rooms, CSS is the paint and styling, and JavaScript is the electrical switches!`,
      videos: [
        {
          title: 'HTML in 100 Seconds',
          channel: 'Fireship',
          duration: '2:15',
          thumbnail: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80',
          videoUrl: 'https://www.youtube.com/results?search_query=html+basics+in+100+seconds'
        }
      ],
      practiceQuestions: ['Write an HTML snippet with a heading and paragraph.'],
      quiz: [
        {
          question: 'Which HTML tag represents the largest main heading?',
          options: ['<h6>', '<heading>', '<h1>', '<head>'],
          correctIndex: 2,
          explanation: '<h1> is the top-level main heading on an HTML page.'
        },
        {
          question: 'What is the tag for a paragraph?',
          options: ['<para>', '<p>', '<text>', '<pg>'],
          correctIndex: 1,
          explanation: '<p> is the standard paragraph element in HTML.'
        },
        {
          question: 'Which attribute sets the link URL in an <a> tag?',
          options: ['src', 'link', 'href', 'url'],
          correctIndex: 2,
          explanation: 'href (Hypertext REFerence) defines the link destination.'
        }
      ]
    }
  };

  return topicsMap[topicId] || topicsMap['python-basics'];
};

// 8. Live AI Mentor Chat (Gemini 2.5 / Context-Aware Engine)
export const answerMentorChat = async (studentQuery, profile, careerTitle, currentTopic, progress) => {
  const query = (studentQuery || '').toLowerCase();
  const name = profile?.fullName || 'friend';
  const classLevel = profile?.classLevel || '9th Standard';
  const hobbies = (profile?.favoriteSubjects || []).join(', ') || 'sports and technology';

  const gemini = getGeminiClient();
  if (gemini) {
    try {
      const prompt = `You are the friendly, encouraging AI Mentor in BHAVISHYA platform for Indian school students.
Student: ${name} (${classLevel})
Aspiring Career: ${careerTitle || 'AI & Data Scientist'}
Current Topic: ${currentTopic || 'Python Fundamentals'}
Interests: ${hobbies}

Student Query: "${studentQuery}"

Reply in 2-3 warm, class-appropriate sentences with emojis. If explaining tech, use simple real-world analogies.`;

      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('AI request timeout')), 3000)
      );

      const aiPromise = gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      const response = await Promise.race([aiPromise, timeoutPromise]);
      if (response.text) {
        return response.text.trim();
      }
    } catch (err) {
      console.warn('[Gemini AI Mentor Notice] Using contextual mentor fallback:', err.message);
    }
  }

  // Contextual Mentor fallback
  if (query.includes('what should i learn') || query.includes('start') || query.includes('today')) {
    return `Hi ${name}! Since you are aspiring to become an **${careerTitle || 'AI & Data Scientist'}**, I recommend starting with **${currentTopic || 'Python Fundamentals'}** in Level 1. It only takes 15 minutes and will give you the foundational tools to start analyzing real data! 🚀`;
  }

  if (query.includes('project idea') || query.includes('project')) {
    const hobby = (profile?.favoriteSubjects?.[0] || 'Sports');
    return `Here is a fun project idea tailored for you, ${name}: Build an **AI ${hobby} Performance Predictor**! You can analyze player match stats and predict future outcomes. Would you like a step-by-step breakdown? 💡`;
  }

  return `Great question, ${name}! In ${careerTitle || 'AI & Data Science'}, understanding the core patterns step-by-step is the key. Keep exploring your roadmap topics, try out the practice quizzes, and remember I am always here to guide you! 🌟`;
};
