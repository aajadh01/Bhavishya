import { Challenge, StudentProfile, DiscoverProfile, AssessmentResult, JourneyState } from '../models/schemas.js';
import { generatePersonalizedChallenge, evaluateChallengeSubmission } from '../services/aiEngine.js';

export const getOrGenerateChallenge = async (req, res) => {
  try {
    let challenge = await Challenge.findOne({ userId: req.userId });

    if (!challenge) {
      const profile = await StudentProfile.findOne({ userId: req.userId });
      const discover = await DiscoverProfile.findOne({ userId: req.userId });
      const assessment = await AssessmentResult.findOne({ userId: req.userId });

      const generated = await generatePersonalizedChallenge(profile, discover, assessment);
      challenge = await Challenge.create({
        userId: req.userId,
        title: generated.title,
        description: generated.description,
        contextInputs: generated.contextInputs,
        evaluationRubric: generated.evaluationRubric
      });
    }

    return res.json({ success: true, challenge });
  } catch (error) {
    console.error('Challenge Generation Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const submitChallenge = async (req, res) => {
  try {
    const { submissionText, attachmentUrl } = req.body;
    let challenge = await Challenge.findOne({ userId: req.userId });
    const profile = await StudentProfile.findOne({ userId: req.userId });

    const evaluation = await evaluateChallengeSubmission(
      submissionText || 'Completed challenge project layout with interactive pages.',
      challenge ? challenge.contextInputs : [],
      profile
    );

    challenge = await Challenge.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          submissionText: submissionText || '',
          attachmentUrl: attachmentUrl || null,
          submittedAt: new Date(),
          evaluation
        }
      },
      { new: true, upsert: true }
    );

    // Advance journey stage to analysis
    await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: { currentStage: 'analysis' },
        $push: { completedStages: 'challenge' }
      },
      { upsert: true }
    );

    return res.json({
      success: true,
      message: 'Challenge submitted and analyzed successfully!',
      challenge
    });
  } catch (error) {
    console.error('Challenge Submit Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
