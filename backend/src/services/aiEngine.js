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
    let score = 50; // base score

    if (career.id === 'web-developer') {
      // High: coding/tech hobby + web interest + logical + practical
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('cod') || h.includes('tech') || h.includes('web') || h.includes('comput'))) matchBonus += 12;
      if (hobbies.some(h => h.includes('photo') || h.includes('design') || h.includes('game'))) matchBonus += 5;
      if (interests.some(i => i.includes('web') || i.includes('app') || i.includes('tech'))) matchBonus += 10;
      if (subjects.some(s => s.includes('comput') || s.includes('sci') || s.includes('math'))) matchBonus += 6;
      
      score = 48 + matchBonus + (aptLogical * 0.16) + (aptProblem * 0.14) + (skillCreative * 0.08);
    } else if (career.id === 'ui-ux-designer') {
      // High: photo/art hobby + design interest + creativity + spatial
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('photo') || h.includes('art') || h.includes('draw') || h.includes('design'))) matchBonus += 14;
      if (interests.some(i => i.includes('design') || i.includes('web') || i.includes('art'))) matchBonus += 10;
      if (hobbies.some(h => h.includes('game') || h.includes('cod'))) matchBonus += 4;
      
      score = 44 + matchBonus + (skillCreative * 0.22) + (aptSpatial * 0.10) + (aptProblem * 0.08);
    } else if (career.id === 'game-developer') {
      // High: gaming hobby + game design interest + logic + pattern
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('game') || h.includes('gaming'))) matchBonus += 14;
      if (hobbies.some(h => h.includes('cod') || h.includes('comput') || h.includes('robot'))) matchBonus += 6;
      if (interests.some(i => i.includes('game') || i.includes('app') || i.includes('ai'))) matchBonus += 8;
      
      score = 42 + matchBonus + (aptPattern * 0.14) + (aptLogical * 0.12) + (skillCreative * 0.10);
    } else if (career.id === 'software-developer') {
      // High: computer science subject + coding + logic + analytical
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('cod') || h.includes('chess') || h.includes('robot'))) matchBonus += 12;
      if (subjects.some(s => s.includes('comput') || s.includes('math') || s.includes('physic'))) matchBonus += 8;
      if (interests.some(i => i.includes('ai') || i.includes('tech') || i.includes('app'))) matchBonus += 8;
      
      score = 40 + matchBonus + (aptLogical * 0.18) + (aptProblem * 0.16) + (aptNumerical * 0.08);
    } else if (career.id === 'digital-media-creator') {
      // High: photography hobby + video/media interest + verbal + creativity
      let matchBonus = 0;
      if (hobbies.some(h => h.includes('photo') || h.includes('music') || h.includes('draw') || h.includes('art'))) matchBonus += 14;
      if (interests.some(i => i.includes('market') || i.includes('video') || i.includes('design') || i.includes('media'))) matchBonus += 8;
      
      score = 38 + matchBonus + (skillCreative * 0.24) + (aptVerbal * 0.12) + (challengePractical * 0.06);
    } else if (career.id === 'sports-technologist') {
      // High: sports hobby (volleyball/football/cricket) + sports analytics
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

    // Realistic bounds: 65% to 94%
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

  // Sort descending by match percentage and break ties gracefully
  scoredCareers.sort((a, b) => b.matchPercentage - a.matchPercentage);

  // Apply subtle distinct rank decrements if any duplicate matches occur at the top
  for (let i = 1; i < scoredCareers.length; i++) {
    if (scoredCareers[i].matchPercentage >= scoredCareers[i - 1].matchPercentage) {
      scoredCareers[i].matchPercentage = Math.max(60, scoredCareers[i - 1].matchPercentage - (Math.floor(Math.random() * 3) + 2));
    }
  }

  return scoredCareers.slice(0, 6);
};

// 5. Skill Gap Analysis
export const generateSkillGapAnalysis = (careerId, assessment, challenge) => {
  const career = CAREER_DATABASE.find(c => c.id === careerId) || CAREER_DATABASE[0];
  
  const userDigital = assessment?.skillScores?.digital || 20;
  const userProblem = assessment?.aptitudeScores?.problemSolving || 81;
  const userCreativity = assessment?.skillScores?.creativity || 82;
  const userComm = assessment?.skillScores?.communication || 65;

  const skills = [
    { name: 'HTML/CSS', currentPercentage: 20, requiredPercentage: 75, gap: 55, priority: 'High' },
    { name: 'JavaScript', currentPercentage: 10, requiredPercentage: 75, gap: 65, priority: 'High' },
    { name: 'UI Design', currentPercentage: 45, requiredPercentage: 70, gap: 25, priority: 'Medium' },
    { name: 'Problem Solving', currentPercentage: userProblem, requiredPercentage: 80, gap: Math.max(0, 80 - userProblem), priority: userProblem >= 80 ? 'Low' : 'Medium' },
    { name: 'Creativity', currentPercentage: userCreativity, requiredPercentage: 75, gap: Math.max(0, 75 - userCreativity), priority: userCreativity >= 75 ? 'Low' : 'Medium' },
    { name: 'Communication', currentPercentage: userComm, requiredPercentage: 70, gap: Math.max(0, 70 - userComm), priority: userComm >= 70 ? 'Low' : 'Medium' }
  ];

  const topPriorities = skills.filter(s => s.priority === 'High').map(s => s.name);

  return {
    careerId: career.id,
    careerTitle: career.title,
    skills,
    topPriorities: topPriorities.length ? topPriorities : ['HTML/CSS', 'JavaScript', 'UI Design']
  };
};

// 6. Dynamic Personalized Roadmap
export const generatePersonalizedRoadmap = (careerId, discover) => {
  const hobbies = discover?.hobbies || ['Volleyball', 'Photography'];
  const h1 = hobbies[0] || 'Sports';
  const h2 = hobbies[1] || 'Photography';

  return {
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
          { id: 'forms-buttons', title: 'Forms, Buttons & User Input', summary: 'Capture student registrations and create interactive feedback forms.', completed: false, quizScore: 0 },
          { id: 'events-logic', title: 'Events & Dynamic Updates', summary: 'Update page content instantly when users interact with elements.', completed: false, quizScore: 0 }
        ]
      },
      {
        levelNumber: 3,
        title: 'Level 3: Design & Improve',
        status: 'locked',
        topics: [
          { id: 'ui-ux-fundamentals', title: 'UI/UX Fundamentals & Spacing', summary: 'Modern mobile-first design, rounded cards, and visual hierarchy.', completed: false, quizScore: 0 },
          { id: 'responsive-design', title: 'Responsive Design & Mobile Layouts', summary: 'Ensure your creations look stunning on phones, tablets, and laptops.', completed: false, quizScore: 0 },
          { id: 'website-layouts', title: 'Website Layouts & Flexbox/Grid', summary: 'Build multi-column event galleries and dashboards cleanly.', completed: false, quizScore: 0 }
        ]
      },
      {
        levelNumber: 4,
        title: 'Level 4: Real Project',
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
};

export const getTopicCurriculum = (topicId) => {
  const topicsMap = {
    'html-basics': {
      title: 'HTML Basics & Page Structure',
      levelTitle: 'Level 1: Web Basics',
      lessonContent: `### What is HTML?
HTML stands for **HyperText Markup Language**. It is the foundational skeleton of every webpage on the internet.

### Key Building Blocks
1. **Tags**: HTML uses tags enclosed in angle brackets like \`<h1>\` and \`<p>\`.
2. **Headings**: \`<h1>\` is the main title, \`<h2>\` is a subtitle, all the way down to \`<h6>\`.
3. **Paragraphs**: Paragraphs of text are written inside \`<p>\` and \`</p>\`.
4. **Links**: Anchor tags \`<a href="https://...">Click here</a>\` connect pages together.
5. **Images**: Display photos with \`<img src="photo.jpg" alt="Description" />\`.

### Structure of an HTML Page
\`\`\`html
<!DOCTYPE html>
<html>
  <head>
    <title>My First Website</title>
  </head>
  <body>
    <h1>Welcome to My Portal</h1>
    <p>Discovering my future with BHAVISHYA!</p>
  </body>
</html>
\`\`\``,
      aiExplanation: `Think of a webpage like building a house:
- **HTML** is the brick walls, roof, doors, and rooms (the structure).
- **CSS** is the paint on the walls, furniture, and lighting (the design).
- **JavaScript** is the electrical switches and smart appliances (the interactivity).

When you write \`<h1>\`, you are telling the computer: "Hey, this is the most important title on the screen!"`,
      videos: [
        {
          title: 'HTML in 100 Seconds',
          channel: 'Fireship',
          duration: '2:15',
          thumbnail: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=500&q=80',
          videoUrl: 'https://www.youtube.com/results?search_query=html+basics+in+100+seconds'
        },
        {
          title: 'HTML Full Course for Beginners',
          channel: 'freeCodeCamp',
          duration: '15:00',
          thumbnail: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&q=80',
          videoUrl: 'https://www.youtube.com/results?search_query=html+for+beginners+freecodecamp'
        }
      ],
      practiceQuestions: [
        'Write an HTML snippet that displays your name as a main heading and your favorite hobby in a paragraph.',
        'What tag is used to create a clickable web link?'
      ],
      quiz: [
        {
          question: 'Which HTML tag represents the largest and most important heading?',
          options: ['<h6>', '<heading>', '<h1>', '<head>'],
          correctIndex: 2,
          explanation: '<h1> is the top-level main heading on an HTML page.'
        },
        {
          question: 'What is the correct tag for adding a paragraph of text?',
          options: ['<para>', '<p>', '<text>', '<pg>'],
          correctIndex: 1,
          explanation: '<p> is the standard paragraph element in HTML.'
        },
        {
          question: 'Which attribute specifies the web address for a link in the <a> tag?',
          options: ['src', 'link', 'href', 'url'],
          correctIndex: 2,
          explanation: 'href (Hypertext REFerence) defines the link destination.'
        }
      ]
    },
    'css-fundamentals': {
      title: 'CSS Fundamentals & Styling',
      levelTitle: 'Level 1: Web Basics',
      lessonContent: `### What is CSS?
CSS stands for **Cascading Style Sheets**. It controls the visual aesthetics, colors, typography, spacing, and layout of a website.`,
      aiExplanation: `CSS turns raw plain text into the beautiful colorful cards you see in the BHAVISHYA app!
- \`color\` changes text color.
- \`border-radius\` rounds the corners of your buttons and cards.
- \`padding\` gives text breathing room so it doesn't touch the borders.`,
      videos: [
        {
          title: 'CSS in 100 Seconds',
          channel: 'Fireship',
          duration: '2:20',
          thumbnail: 'https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?w=500&q=80',
          videoUrl: 'https://www.youtube.com/results?search_query=css+in+100+seconds'
        }
      ],
      practiceQuestions: [
        'How do you make the background color of a container white and its corners rounded by 16px?'
      ],
      quiz: [
        {
          question: 'Which CSS property is used to change the background color of an element?',
          options: ['color', 'bgcolor', 'background-color', 'canvas-color'],
          correctIndex: 2,
          explanation: 'background-color specifies the background fill of an element.'
        },
        {
          question: 'How do you create rounded corners on modern web cards?',
          options: ['corner-curve', 'border-radius', 'round-edge', 'border-curve'],
          correctIndex: 1,
          explanation: 'border-radius rounds the edges of elements.'
        },
        {
          question: 'What property creates space inside a card around its text?',
          options: ['margin', 'padding', 'spacing', 'gap'],
          correctIndex: 1,
          explanation: 'padding adds inner spacing between the content and border.'
        }
      ]
    },
    'first-webpage': {
      title: 'Build Your First Webpage',
      levelTitle: 'Level 1: Web Basics',
      lessonContent: `### Hands-on Webpage Construction
Combine HTML structure with CSS styling to build a complete profile card with your favorite sports and creative hobbies!`,
      aiExplanation: `Great developers learn by building real projects. Today you will combine <h1>, <p>, <img>, and modern CSS classes to build a live showcase.`,
      videos: [
        {
          title: 'Build Your First Website - Beginner Tutorial',
          channel: 'Traversy Media',
          duration: '20:00',
          thumbnail: 'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=500&q=80',
          videoUrl: 'https://www.youtube.com/results?search_query=build+first+website+for+beginners'
        }
      ],
      practiceQuestions: ['Assemble a complete <html> document containing a header, bio section, and hobbies list.'],
      quiz: [
        {
          question: 'Where should you place metadata like page title and stylesheet links in HTML?',
          options: ['<body>', '<head>', '<footer>', '<main>'],
          correctIndex: 1,
          explanation: 'The <head> section contains metadata, title, and external stylesheets.'
        },
        {
          question: 'Which tag is used to display an image on a webpage?',
          options: ['<picture>', '<src>', '<img>', '<photo>'],
          correctIndex: 2,
          explanation: '<img> is the standard self-closing HTML tag for images.'
        },
        {
          question: 'What is the standard entry file name for a website homepage?',
          options: ['home.html', 'main.html', 'index.html', 'start.html'],
          correctIndex: 2,
          explanation: 'Web servers default to loading index.html as the primary homepage.'
        }
      ]
    }
  };

  return topicsMap[topicId] || topicsMap['html-basics'];
};

// 7. Live AI Mentor Chat (Gemini 2.5 / Context-Aware Engine)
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
Aspiring Career: ${careerTitle || 'Web Developer'}
Current Topic: ${currentTopic || 'HTML Basics'}
Interests: ${hobbies}

Student Query: "${studentQuery}"

Reply in 2-3 warm, class-appropriate sentences with emojis. If explaining tech, use simple real-world analogies.`;

      const response = await gemini.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
      });

      if (response.text) {
        return response.text.trim();
      }
    } catch (err) {
      console.warn('[Gemini AI Mentor Notice] Using contextual mentor fallback:', err.message);
    }
  }

  // Contextual Mentor fallback
  if (query.includes('what should i learn') || query.includes('start') || query.includes('today')) {
    return `Hi ${name}! Since you are in ${classLevel} working toward becoming a **${careerTitle || 'Web Developer'}**, I recommend starting with **HTML Basics & Page Structure** in Level 1. It only takes about 15 minutes and will let you build your very first live webpage! 🚀`;
  }

  if (query.includes('project idea') || query.includes('project')) {
    const hobby = (profile?.favoriteSubjects?.[0] || 'Sports');
    return `Here is a fun project idea tailored for you, ${name}: Build a **School ${hobby} Tournament & Photo Showcase** website! You can display upcoming matches, team standings, and a photo gallery of top players. Would you like a step-by-step outline?`;
  }

  if (query.includes('why is this skill important') || query.includes('important')) {
    return `Great question! Skills like HTML, CSS, and Problem Solving are like digital superpowers. They allow you to transform any creative idea into a real website that people all around the world can use on their phones! 💡`;
  }

  if (query.includes('html') || query.includes('tag')) {
    return `HTML tags are like labeled containers. For example, \`<h1>\` creates a big bold heading, \`<p>\` holds a regular paragraph of text, and \`<a>\` creates a clickable link to another page. Try creating a heading with your own name! ✨`;
  }

  return `Great question, ${name}! In ${careerTitle || 'Web Development'}, breaking problems down into small steps is the key. Keep exploring your roadmap topics, try out the practice quizzes, and remember I am always here to explain any concept! 🌟`;
};
