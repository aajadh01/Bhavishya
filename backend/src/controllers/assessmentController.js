import { APTITUDE_QUESTIONS, INTEREST_QUESTIONS, SKILL_STATEMENTS } from '../services/assessmentQuestions.js';
import { AssessmentResult, JourneyState } from '../models/schemas.js';

export const getQuestions = async (req, res) => {
  try {
    // Return sanitized questions (without exposing correct answers directly in the raw client payload)
    const sanitizedAptitude = APTITUDE_QUESTIONS.map(q => ({
      id: q.id,
      category: q.category,
      categoryLabel: q.categoryLabel,
      question: q.question,
      options: q.options
    }));

    const sanitizedInterest = INTEREST_QUESTIONS.map(q => ({
      id: q.id,
      question: q.question,
      options: q.options.map(opt => ({ text: opt.text }))
    }));

    const sanitizedSkills = SKILL_STATEMENTS.map(s => ({
      id: s.id,
      category: s.category,
      label: s.label,
      statement: s.statement
    }));

    return res.json({
      success: true,
      data: {
        aptitude: sanitizedAptitude,
        interest: sanitizedInterest,
        skills: sanitizedSkills
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const submitAssessment = async (req, res) => {
  try {
    const { aptitudeAnswers, interestAnswers, skillRatings } = req.body;

    // 1. Calculate Aptitude Category Scores
    const categoryTotals = {
      logical: { correct: 0, total: 0 },
      numerical: { correct: 0, total: 0 },
      verbal: { correct: 0, total: 0 },
      spatial: { correct: 0, total: 0 },
      pattern: { correct: 0, total: 0 },
      analytical: { correct: 0, total: 0 },
      problemSolving: { correct: 0, total: 0 }
    };

    let totalAptitudeCorrect = 0;

    APTITUDE_QUESTIONS.forEach(q => {
      if (categoryTotals[q.category]) {
        categoryTotals[q.category].total += 1;
        const userAnswer = aptitudeAnswers ? aptitudeAnswers[q.id] : undefined;
        if (userAnswer !== undefined && Number(userAnswer) === q.correctIndex) {
          categoryTotals[q.category].correct += 1;
          totalAptitudeCorrect += 1;
        }
      }
    });

    const aptitudeScores = {
      logical: Math.round((categoryTotals.logical.correct / Math.max(1, categoryTotals.logical.total)) * 100),
      numerical: Math.round((categoryTotals.numerical.correct / Math.max(1, categoryTotals.numerical.total)) * 100),
      verbal: Math.round((categoryTotals.verbal.correct / Math.max(1, categoryTotals.verbal.total)) * 100),
      spatial: Math.round((categoryTotals.spatial.correct / Math.max(1, categoryTotals.spatial.total)) * 100),
      pattern: Math.round((categoryTotals.pattern.correct / Math.max(1, categoryTotals.pattern.total)) * 100),
      analytical: Math.round((categoryTotals.analytical.correct / Math.max(1, categoryTotals.analytical.total)) * 100),
      problemSolving: Math.round((categoryTotals.problemSolving.correct / Math.max(1, categoryTotals.problemSolving.total)) * 100),
      overall: Math.round((totalAptitudeCorrect / APTITUDE_QUESTIONS.length) * 100)
    };

    // 2. Calculate Interest Pattern
    const interestPattern = {
      tech: 75,
      creative: 70,
      scientific: 65,
      social: 60,
      enterprising: 60,
      conventional: 50
    };

    if (interestAnswers) {
      INTEREST_QUESTIONS.forEach(q => {
        const selectedIdx = interestAnswers[q.id];
        if (selectedIdx !== undefined && q.options[selectedIdx]?.traits) {
          Object.entries(q.options[selectedIdx].traits).forEach(([trait, val]) => {
            if (interestPattern[trait] !== undefined) {
              interestPattern[trait] = Math.round((interestPattern[trait] + val) / 2);
            }
          });
        }
      });
    }

    // 3. Calculate Skill Scores (1-5 scale to percentage)
    const skillScores = {
      digital: 75,
      communication: 65,
      leadership: 60,
      creativity: 82,
      problemSolving: 81,
      teamwork: 70,
      analytical: 78
    };

    if (skillRatings) {
      SKILL_STATEMENTS.forEach(s => {
        const rating = Number(skillRatings[s.id]); // 1 to 5
        if (rating >= 1 && rating <= 5) {
          const percentage = Math.round((rating / 5) * 100);
          if (s.category === 'digital') skillScores.digital = percentage;
          if (s.category === 'creativity') skillScores.creativity = percentage;
          if (s.category === 'problemSolving') skillScores.problemSolving = percentage;
          if (s.category === 'communication') skillScores.communication = percentage;
          if (s.category === 'teamwork') skillScores.teamwork = percentage;
          if (s.category === 'logicalThinking') skillScores.analytical = percentage;
          if (s.category === 'leadership') skillScores.leadership = percentage;
        }
      });
    }

    const assessment = await AssessmentResult.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          aptitudeScores,
          interestPattern,
          skillScores,
          answers: { aptitudeAnswers, interestAnswers, skillRatings },
          completedAt: new Date()
        }
      },
      { new: true, upsert: true }
    );

    // Advance journey stage to challenge
    await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: { currentStage: 'challenge' },
        $push: { completedStages: 'assessment' }
      },
      { upsert: true }
    );

    return res.json({
      success: true,
      message: 'Assessment completed and verified!',
      assessment
    });
  } catch (error) {
    console.error('Assessment Submission Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getResult = async (req, res) => {
  try {
    const assessment = await AssessmentResult.findOne({ userId: req.userId });
    return res.json({ success: true, assessment });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
