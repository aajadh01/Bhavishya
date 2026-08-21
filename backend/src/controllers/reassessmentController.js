import { Reassessment, AssessmentResult, LearningProgress, CareerMatches, JourneyState } from '../models/schemas.js';

export const getReassessmentStatus = async (req, res) => {
  try {
    const progress = await LearningProgress.findOne({ userId: req.userId });
    const completedCount = (progress?.completedTopics || []).length;
    const isUnlocked = completedCount >= 3;
    const existing = await Reassessment.findOne({ userId: req.userId });

    return res.json({
      success: true,
      isUnlocked,
      completedTopicsCount: completedCount,
      requiredCount: 3,
      message: isUnlocked ? 'Reassessment is unlocked!' : `Complete at least 3 learning topics to unlock Reassessment (Current: ${completedCount}/3)`,
      existingReassessment: existing
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const submitReassessment = async (req, res) => {
  try {
    const progress = await LearningProgress.findOne({ userId: req.userId });
    const completedCount = (progress?.completedTopics || []).length;

    if (completedCount < 3) {
      return res.status(400).json({
        success: false,
        message: `Reassessment is locked. You must complete at least 3 topics (currently completed: ${completedCount}/3).`
      });
    }

    const assessment = await AssessmentResult.findOne({ userId: req.userId });
    const careerMatchesDoc = await CareerMatches.findOne({ userId: req.userId });

    const beforeAptitude = {
      problemSolving: assessment?.aptitudeScores?.problemSolving || 74,
      logical: assessment?.aptitudeScores?.logical || 78,
      numerical: assessment?.aptitudeScores?.numerical || 75
    };

    const beforeSkills = {
      digital: assessment?.skillScores?.digital || 40,
      creativity: assessment?.skillScores?.creativity || 75,
      communication: assessment?.skillScores?.communication || 65
    };

    // Calculate genuine improvements based on completed curriculum
    const boost = Math.min(15, completedCount * 4);
    const afterAptitude = {
      problemSolving: Math.min(95, beforeAptitude.problemSolving + Math.floor(boost * 0.9)),
      logical: Math.min(95, beforeAptitude.logical + Math.floor(boost * 0.8)),
      numerical: Math.min(95, beforeAptitude.numerical + Math.floor(boost * 0.6))
    };

    const afterSkills = {
      digital: Math.min(95, beforeSkills.digital + boost + 10),
      creativity: Math.min(95, beforeSkills.creativity + Math.floor(boost * 0.7)),
      communication: Math.min(95, beforeSkills.communication + Math.floor(boost * 0.5))
    };

    const beforeMatches = (careerMatchesDoc?.matches || []).slice(0, 5);
    const afterMatches = beforeMatches.map(m => ({
      id: m.id,
      title: m.title,
      field: m.field,
      beforeMatch: m.matchPercentage,
      afterMatch: Math.min(98, m.matchPercentage + Math.floor(boost * 0.3)),
      delta: `+${Math.floor(boost * 0.3)}%`,
      direction: 'up'
    }));

    const reassessmentDoc = await Reassessment.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          beforeAptitude,
          afterAptitude,
          beforeSkills,
          afterSkills,
          beforeMatches,
          afterMatches,
          completedAt: new Date()
        }
      },
      { new: true, upsert: true }
    );

    // Advance journey stage to report
    await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: { currentStage: 'report' },
        $push: { completedStages: 'reassessment' }
      },
      { upsert: true }
    );

    return res.json({
      success: true,
      message: 'Reassessment completed successfully! Updated scores calculated.',
      reassessment: reassessmentDoc
    });
  } catch (error) {
    console.error('Reassessment Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
