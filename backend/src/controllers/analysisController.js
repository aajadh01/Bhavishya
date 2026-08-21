import { ProfileAnalysis, StudentProfile, DiscoverProfile, AssessmentResult, Challenge, JourneyState } from '../models/schemas.js';
import { generateProfileAnalysis } from '../services/aiEngine.js';

export const getOrGenerateAnalysis = async (req, res) => {
  try {
    let analysis = await ProfileAnalysis.findOne({ userId: req.userId });

    if (!analysis) {
      const profile = await StudentProfile.findOne({ userId: req.userId });
      const discover = await DiscoverProfile.findOne({ userId: req.userId });
      const assessment = await AssessmentResult.findOne({ userId: req.userId });
      const challenge = await Challenge.findOne({ userId: req.userId });

      const data = await generateProfileAnalysis(profile, discover, assessment, challenge);
      analysis = await ProfileAnalysis.create({
        userId: req.userId,
        overallScore: data.overallScore,
        profileSummary: data.profileSummary,
        strengths: data.strengths,
        developmentAreas: data.developmentAreas,
        suitableWorkStyle: data.suitableWorkStyle,
        categoryBreakdown: data.categoryBreakdown
      });
    }

    return res.json({ success: true, analysis });
  } catch (error) {
    console.error('Analysis Generation Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
