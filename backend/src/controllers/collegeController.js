import {
  StudentProfile,
  DiscoverProfile,
  AssessmentResult,
  Challenge,
  JourneyState
} from '../models/schemas.js';
import {
  recommendColleges,
  recalculateWhatIf,
  compareColleges
} from '../services/collegeFinderEngine.js';

export const getCollegeRecommendations = async (req, res) => {
  try {
    const { locationPreference, careerId } = req.body || {};

    const [profile, discover, assessment, challenge, journey] = await Promise.all([
      StudentProfile.findOne({ userId: req.userId }),
      DiscoverProfile.findOne({ userId: req.userId }),
      AssessmentResult.findOne({ userId: req.userId }),
      Challenge.findOne({ userId: req.userId }),
      JourneyState.findOne({ userId: req.userId })
    ]);

    const targetCareerId = careerId || journey?.selectedCareerId || 'data-scientist-ai';
    const locPref = locationPreference || 'all_india';

    const result = recommendColleges(
      profile,
      discover,
      assessment,
      challenge,
      targetCareerId,
      locPref
    );

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('getCollegeRecommendations error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getWhatIfRecommendations = async (req, res) => {
  try {
    const { alternativeCareerId, locationPreference } = req.body;
    if (!alternativeCareerId) {
      return res.status(400).json({ success: false, message: 'alternativeCareerId is required' });
    }

    const [profile, discover, assessment, challenge] = await Promise.all([
      StudentProfile.findOne({ userId: req.userId }),
      DiscoverProfile.findOne({ userId: req.userId }),
      AssessmentResult.findOne({ userId: req.userId }),
      Challenge.findOne({ userId: req.userId })
    ]);

    const result = recalculateWhatIf(
      profile,
      discover,
      assessment,
      challenge,
      alternativeCareerId,
      locationPreference || 'all_india'
    );

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('getWhatIfRecommendations error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getCollegeComparison = async (req, res) => {
  try {
    const { collegeIds, careerId } = req.body;
    if (!collegeIds || !Array.isArray(collegeIds) || collegeIds.length === 0) {
      return res.status(400).json({ success: false, message: 'Array of collegeIds is required' });
    }

    const [profile, discover, assessment, challenge, journey] = await Promise.all([
      StudentProfile.findOne({ userId: req.userId }),
      DiscoverProfile.findOne({ userId: req.userId }),
      AssessmentResult.findOne({ userId: req.userId }),
      Challenge.findOne({ userId: req.userId }),
      JourneyState.findOne({ userId: req.userId })
    ]);

    const targetCareerId = careerId || journey?.selectedCareerId || 'data-scientist-ai';

    const result = compareColleges(
      collegeIds.slice(0, 4),
      profile,
      discover,
      assessment,
      challenge,
      targetCareerId
    );

    return res.json({
      success: true,
      data: result
    });
  } catch (error) {
    console.error('getCollegeComparison error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
