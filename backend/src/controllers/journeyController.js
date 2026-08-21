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
  'report',
  'college_finder'
];

// High-speed parallel stage resolver
export const resolveFurthestStage = async (userId) => {
  const completed = new Set();

  // Run all database checks concurrently in parallel (1 single round-trip)
  const [profile, discover, assessment, challenge, careers, learning] = await Promise.all([
    StudentProfile.findOne({ userId }),
    DiscoverProfile.findOne({ userId }),
    AssessmentResult.findOne({ userId }),
    Challenge.findOne({ userId }),
    CareerMatches.findOne({ userId }),
    LearningProgress.findOne({ userId })
  ]);

  if (profile && profile.fullName) completed.add('profile');
  if (discover && (discover.hobbies?.length || discover.aboutMe)) completed.add('discover');
  if (assessment && assessment.aptitudeScores?.overall !== undefined) completed.add('assessment');
  if (challenge && challenge.evaluation?.practical !== undefined) completed.add('challenge');

  if (careers && careers.matches?.length) {
    completed.add('analysis');
    completed.add('careers');
    completed.add('why_career');
    completed.add('explorer');
    completed.add('comparison');
    completed.add('skill_gap');
    completed.add('roadmap');
  }

  if (learning && learning.enrolled) {
    completed.add('decision');
    completed.add('learning');
    if ((learning.completedTopics || []).length >= 1) completed.add('progress');
    if ((learning.completedTopics || []).length >= 3) completed.add('reassessment');
  }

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
    const [journey, resolved] = await Promise.all([
      JourneyState.findOne({ userId: req.userId }),
      resolveFurthestStage(req.userId)
    ]);

    const mergedCompleted = Array.from(new Set([
      ...(journey?.completedStages || []),
      ...resolved.completedStages
    ]));

    const stageToUse = (journey?.currentStage && mergedCompleted.includes(journey.currentStage))
      ? resolved.currentStage
      : (journey?.currentStage || resolved.currentStage);

    const updatedJourney = await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          currentStage: stageToUse,
          completedStages: mergedCompleted,
          learningEnrolled: journey?.learningEnrolled !== undefined ? journey.learningEnrolled : null,
          selectedCareerId: journey?.selectedCareerId || 'data-scientist-ai',
          updatedAt: new Date()
        }
      },
      { new: true, upsert: true }
    );

    return res.json({ success: true, journey: updatedJourney });
  } catch (error) {
    console.error('getJourneyState error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const updateStage = async (req, res) => {
  try {
    const { stage, completedStage, selectedCareerId } = req.body;
    const journey = await JourneyState.findOne({ userId: req.userId });

    const completedSet = new Set(journey?.completedStages || []);
    if (completedStage) completedSet.add(completedStage);

    const updateData = {
      currentStage: stage || journey?.currentStage || 'profile',
      completedStages: Array.from(completedSet),
      selectedCareerId: selectedCareerId || journey?.selectedCareerId || 'data-scientist-ai',
      updatedAt: new Date()
    };

    const updated = await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      { $set: updateData },
      { new: true, upsert: true }
    );

    return res.json({ success: true, journey: updated });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const setLearningDecision = async (req, res) => {
  try {
    const { decision } = req.body;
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
