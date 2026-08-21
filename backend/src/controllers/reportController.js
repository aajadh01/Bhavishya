import { StudentProfile, DiscoverProfile, AssessmentResult, Challenge, CareerMatches, LearningProgress, Reassessment } from '../models/schemas.js';

export const getGrowthReport = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.userId });
    const discover = await DiscoverProfile.findOne({ userId: req.userId });
    const assessment = await AssessmentResult.findOne({ userId: req.userId });
    const challenge = await Challenge.findOne({ userId: req.userId });
    const careerMatches = await CareerMatches.findOne({ userId: req.userId });
    const progress = await LearningProgress.findOne({ userId: req.userId });
    const reassessment = await Reassessment.findOne({ userId: req.userId });

    return res.json({
      success: true,
      reportType: 'BHAVISHYA Growth Report',
      generatedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      student: {
        name: profile?.fullName || 'Student',
        classLevel: profile?.classLevel || '9th Standard',
        school: profile?.schoolName || 'ABC High School',
        board: profile?.board || 'CBSE',
        city: profile?.city || 'Mumbai',
        favoriteSubjects: profile?.favoriteSubjects || [],
        stream: profile?.stream
      },
      discover: {
        hobbies: discover?.hobbies || [],
        interests: discover?.interests || [],
        workPreferences: discover?.workPreferences || {}
      },
      assessment: {
        aptitude: assessment?.aptitudeScores || {},
        skills: assessment?.skillScores || {}
      },
      challenge: {
        title: challenge?.title || 'Real-World AI Challenge',
        evaluation: challenge?.evaluation || {}
      },
      learningJourney: {
        completedTopicsCount: progress?.completedTopics?.length || 0,
        overallProgressPercentage: progress?.overallProgressPercentage || 0,
        skillGains: progress?.skillGains || {}
      },
      reassessment: reassessment || null,
      topCareerMatches: careerMatches?.matches?.slice(0, 5) || []
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getDiscoveryReport = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.userId });
    const discover = await DiscoverProfile.findOne({ userId: req.userId });
    const assessment = await AssessmentResult.findOne({ userId: req.userId });
    const challenge = await Challenge.findOne({ userId: req.userId });
    const careerMatches = await CareerMatches.findOne({ userId: req.userId });

    return res.json({
      success: true,
      reportType: 'Career Discovery Report',
      isExplorationOnly: true,
      learningProgressNote: 'Learning journey not yet started. Student explored career possibilities.',
      generatedAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      student: {
        name: profile?.fullName || 'Student',
        classLevel: profile?.classLevel || '9th Standard',
        school: profile?.schoolName || 'ABC High School',
        board: profile?.board || 'CBSE',
        city: profile?.city || 'Mumbai',
        favoriteSubjects: profile?.favoriteSubjects || [],
        stream: profile?.stream
      },
      discover: {
        hobbies: discover?.hobbies || [],
        interests: discover?.interests || [],
        workPreferences: discover?.workPreferences || {}
      },
      assessment: {
        aptitude: assessment?.aptitudeScores || {},
        skills: assessment?.skillScores || {}
      },
      challenge: {
        title: challenge?.title || 'Real-World AI Challenge',
        evaluation: challenge?.evaluation || {}
      },
      topCareerMatches: careerMatches?.matches?.slice(0, 6) || []
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};
