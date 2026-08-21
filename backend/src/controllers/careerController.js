import { CareerMatches, StudentProfile, DiscoverProfile, AssessmentResult, Challenge, JourneyState } from '../models/schemas.js';
import { calculateCareerMatches } from '../services/aiEngine.js';
import { CAREER_DATABASE } from '../services/curatedCareers.js';

export const getOrGenerateCareerMatches = async (req, res) => {
  try {
    let matchesDoc = await CareerMatches.findOne({ userId: req.userId });

    if (!matchesDoc || !matchesDoc.matches || matchesDoc.matches.length === 0) {
      const profile = await StudentProfile.findOne({ userId: req.userId });
      const discover = await DiscoverProfile.findOne({ userId: req.userId });
      const assessment = await AssessmentResult.findOne({ userId: req.userId });
      const challenge = await Challenge.findOne({ userId: req.userId });

      const matches = calculateCareerMatches(profile, discover, assessment, challenge);
      matchesDoc = await CareerMatches.findOneAndUpdate(
        { userId: req.userId },
        { $set: { matches, generatedAt: new Date() } },
        { new: true, upsert: true }
      );
    }

    return res.json({ success: true, matches: matchesDoc.matches });
  } catch (error) {
    console.error('Career Matches Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCareerById = async (req, res) => {
  try {
    const { careerId } = req.params;
    const career = CAREER_DATABASE.find(c => c.id === careerId) || CAREER_DATABASE[0];

    // Find student match info if available
    const matchesDoc = await CareerMatches.findOne({ userId: req.userId });
    const matchInfo = matchesDoc?.matches?.find(m => m.id === careerId) || null;

    return res.json({
      success: true,
      career: {
        ...career,
        matchPercentage: matchInfo ? matchInfo.matchPercentage : 88,
        supportingEvidence: matchInfo ? matchInfo.supportingEvidence : null
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getWhyCareer = async (req, res) => {
  try {
    const { careerId } = req.params;
    let matchesDoc = await CareerMatches.findOne({ userId: req.userId });
    if (!matchesDoc) {
      const profile = await StudentProfile.findOne({ userId: req.userId });
      const discover = await DiscoverProfile.findOne({ userId: req.userId });
      const assessment = await AssessmentResult.findOne({ userId: req.userId });
      const challenge = await Challenge.findOne({ userId: req.userId });
      const matches = calculateCareerMatches(profile, discover, assessment, challenge);
      matchesDoc = { matches };
    }

    const match = matchesDoc.matches.find(m => m.id === careerId) || matchesDoc.matches[0];
    const career = CAREER_DATABASE.find(c => c.id === careerId) || CAREER_DATABASE[0];

    return res.json({
      success: true,
      data: {
        careerId: match.id,
        title: match.title,
        matchPercentage: match.matchPercentage,
        supportingEvidence: match.supportingEvidence,
        requiredSkills: career.requiredSkills
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const compareCareers = async (req, res) => {
  try {
    const { careerId1, careerId2 } = req.body;
    const career1 = CAREER_DATABASE.find(c => c.id === careerId1) || CAREER_DATABASE[0];
    const career2 = CAREER_DATABASE.find(c => c.id === careerId2) || CAREER_DATABASE[1];

    const matchesDoc = await CareerMatches.findOne({ userId: req.userId });
    const match1 = matchesDoc?.matches?.find(m => m.id === career1.id)?.matchPercentage || 91;
    const match2 = matchesDoc?.matches?.find(m => m.id === career2.id)?.matchPercentage || 86;

    const profile = await StudentProfile.findOne({ userId: req.userId });
    const name = profile?.fullName || 'You';

    const verdict = match1 >= match2
      ? `${name} matches ${match1}% with ${career1.title} compared to ${match2}% with ${career2.title}. While both offer strong creative and technical paths, your logical reasoning scores and current hobby profile align slightly faster with ${career1.title} projects!`
      : `${name} matches ${match2}% with ${career2.title} compared to ${match1}% with ${career1.title}. Your strong visual flair and creative communication give you an edge in ${career2.title}!`;

    return res.json({
      success: true,
      comparison: {
        career1: { ...career1, matchPercentage: match1 },
        career2: { ...career2, matchPercentage: match2 },
        verdict
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
