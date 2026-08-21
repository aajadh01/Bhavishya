import {
  JourneyState,
  StudentProfile,
  DiscoverProfile,
  AssessmentResult,
  Challenge,
  CareerMatches,
  LearningProgress
} from '../models/schemas.js';

export const STAGE_ORDER = [
  'profile',
  'discover',
  'assessment',
  'challenge',
  'analysis',
  'careers',
  'why_career',
  'explorer',
  'comparison',
  'skill_gap',
  'roadmap',
  'decision',
  'learning',
  'progress',
  'reassessment',
  'report'
];

// Helper to determine the true furthest stage achieved by a student
export const resolveFurthestStage = async (userId) => {
  const completed = new Set();

  const profile = await StudentProfile.findOne({ userId });
  if (profile && profile.fullName) completed.add('profile');

  const discover = await DiscoverProfile.findOne({ userId });
  if (discover && (discover.hobbies?.length || discover.aboutMe)) completed.add('discover');

  const assessment = await AssessmentResult.findOne({ userId });
  if (assessment && assessment.aptitudeScores?.overall !== undefined) completed.add('assessment');

  const challenge = await Challenge.findOne({ userId });
  if (challenge && challenge.evaluation?.practical !== undefined) completed.add('challenge');

  const careers = await CareerMatches.findOne({ userId });
  if (careers && careers.matches?.length) {
    completed.add('analysis');
    completed.add('careers');
    completed.add('why_career');
    completed.add('explorer');
    completed.add('skill_gap');
    completed.add('roadmap');
  }

  const learning = await LearningProgress.findOne({ userId });
  if (learning && learning.enrolled) {
    completed.add('decision');
    completed.add('learning');
    if ((learning.completedTopics || []).length >= 1) completed.add('progress');
    if ((learning.completedTopics || []).length >= 3) completed.add('reassessment');
  }

  // Determine resume stage
  let resumeStage = 'profile';
  if (!completed.has('profile')) resumeStage = 'profile';
  else if (!completed.has('discover')) resumeStage = 'discover';
  else if (!completed.has('assessment')) resumeStage = 'assessment';
  else if (!completed.has('challenge')) resumeStage = 'challenge';
  else if (!completed.has('analysis')) resumeStage = 'analysis';
  else if (!completed.has('careers')) resumeStage = 'careers';
  else if (learning?.enrolled) {
    if ((learning.completedTopics || []).length >= 3) resumeStage = 'report';
    else if ((learning.completedTopics || []).length >= 1) resumeStage = 'progress';
    else resumeStage = 'learning';
  } else {
    resumeStage = 'careers';
  }

  return {
    currentStage: resumeStage,
    completedStages: Array.from(completed)
  };
};

export const getJourneyState = async (req, res) => {
  try {
    let journey = await JourneyState.findOne({ userId: req.userId });
    const resolved = await resolveFurthestStage(req.userId);

    // Merge completed stages
    const mergedCompleted = Array.from(new Set([
      ...(journey?.completedStages || []),
      ...resolved.completedStages
    ]));

    // Use furthest stage if user's stage was behind completed data
    const stageToUse = (journey?.currentStage && mergedCompleted.includes(journey.currentStage))
      ? resolved.currentStage
      : (journey?.currentStage || resolved.currentStage);

    journey = await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          currentStage: stageToUse,
          completedStages: mergedCompleted,
          learningEnrolled: journey?.learningEnrolled !== undefined ? journey.learningEnrolled : null,
          selectedCareerId: journey?.selectedCareerId || 'web-developer',
          updatedAt: new Date()
        }
      },
      { new: true, upsert: true }
    );

    return res.json({ success: true, journey });
  } catch (error) {
    console.error('getJourneyState error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStage = async (req, res) => {
  try {
    const { stage, completedStage, selectedCareerId } = req.body;
    let journey = await JourneyState.findOne({ userId: req.userId });

    const completedSet = new Set(journey?.completedStages || []);
    if (completedStage) completedSet.add(completedStage);

    const updateData = {
      currentStage: stage || journey?.currentStage || 'profile',
      completedStages: Array.from(completedSet),
      selectedCareerId: selectedCareerId || journey?.selectedCareerId || 'web-developer',
      updatedAt: new Date()
    };

    journey = await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      { $set: updateData },
      { new: true, upsert: true }
    );

    return res.json({ success: true, journey });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const setLearningDecision = async (req, res) => {
  try {
    const { decision } = req.body; // true = enrolled, false = explore only
    const journey = await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          learningEnrolled: Boolean(decision),
          currentStage: decision ? 'learning' : 'careers',
          updatedAt: new Date()
        },
        $addToSet: { completedStages: 'decision' }
      },
      { new: true, upsert: true }
    );

    return res.json({ success: true, journey });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
