import { SkillGap, AssessmentResult, Challenge } from '../models/schemas.js';
import { generateSkillGapAnalysis } from '../services/aiEngine.js';

export const getOrGenerateSkillGap = async (req, res) => {
  try {
    const { careerId } = req.params;
    const targetCareerId = careerId || 'data-scientist-ai';

    const assessment = await AssessmentResult.findOne({ userId: req.userId });
    const challenge = await Challenge.findOne({ userId: req.userId });

    const gapData = generateSkillGapAnalysis(targetCareerId, assessment, challenge);
    const skillGapDoc = await SkillGap.findOneAndUpdate(
      { userId: req.userId, careerId: targetCareerId },
      {
        $set: {
          careerTitle: gapData.careerTitle,
          skills: gapData.skills,
          topPriorities: gapData.topPriorities,
          updatedAt: new Date()
        }
      },
      { new: true, upsert: true }
    );

    return res.json({ success: true, skillGap: skillGapDoc });
  } catch (error) {
    console.error('Skill Gap Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
