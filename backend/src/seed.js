import mongoose from 'mongoose';
import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import {
  UserModel,
  JourneyModel,
  ProfileModel,
  DiscoverModel,
  AssessmentModel,
  ChallengeModel,
  AnalysisModel,
  CareerMatchesModel,
  SkillGapModel,
  RoadmapModel,
  LearningProgressModel,
  MentorModel,
  ReassessmentModel
} from './models/schemas.js';
import {
  calculateCareerMatches,
  generateSkillGapAnalysis,
  generatePersonalizedRoadmap,
  generateProfileAnalysis
} from './services/aiEngine.js';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/bhavishya';

const seedDatabase = async () => {
  console.log(`🔌 Connecting to MongoDB Atlas cluster at: ${MONGODB_URI.split('@')[1] || MONGODB_URI}...`);
  
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB Atlas successfully!');

    console.log('🧹 Clearing previous collection data...');
    await Promise.all([
      UserModel.deleteMany({}),
      JourneyModel.deleteMany({}),
      ProfileModel.deleteMany({}),
      DiscoverModel.deleteMany({}),
      AssessmentModel.deleteMany({}),
      ChallengeModel.deleteMany({}),
      AnalysisModel.deleteMany({}),
      CareerMatchesModel.deleteMany({}),
      SkillGapModel.deleteMany({}),
      RoadmapModel.deleteMany({}),
      LearningProgressModel.deleteMany({}),
      MentorModel.deleteMany({}),
      ReassessmentModel.deleteMany({})
    ]);
    console.log('✅ Collections reset.');

    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('password123', salt);

    // =========================================================================
    // 1. SEED STUDENT 1: Anmol Sharma (Web Development Pathway)
    // =========================================================================
    console.log('🌱 Seeding Student 1: Anmol Sharma (Web Developer)...');
    const anmolUser = await UserModel.create({
      name: 'Anmol Sharma',
      email: 'anmol@gmail.com',
      password: defaultPassword,
      avatar: 'avatar1'
    });
    const anmolId = anmolUser._id.toString();

    const anmolProfile = await ProfileModel.create({
      userId: anmolId,
      fullName: 'Anmol Sharma',
      classLevel: '9th Standard',
      schoolName: 'ABC High School',
      board: 'CBSE',
      city: 'Mumbai',
      dob: '2010-05-02',
      favoriteSubjects: ['Computer Science', 'Mathematics', 'Science'],
      stream: null,
      avatar: 'avatar1'
    });

    const anmolDiscover = await DiscoverModel.create({
      userId: anmolId,
      hobbies: ['Gaming', 'Volleyball', 'Coding', 'Photography'],
      interests: ['Making Websites', 'Artificial Intelligence', 'App Development'],
      thingsYouEnjoy: ['Building Projects', 'Photography', 'Competitive Gaming'],
      workPreferences: {
        workStyle: 'Team',
        thinkingStyle: 'Both',
        practicalTheory: 'Practical',
        workType: 'Building Products'
      },
      aboutMe: 'I enjoy playing volleyball with my school team, photography on weekends, and learning how to build interactive websites.'
    });

    const anmolAssessment = await AssessmentModel.create({
      userId: anmolId,
      aptitudeScores: {
        logical: 92,
        numerical: 85,
        verbal: 80,
        spatial: 78,
        problemSolving: 90,
        overall: 87
      },
      interestPattern: {
        technical: 90,
        creative: 85,
        analytical: 80,
        social: 75
      },
      skillScores: {
        creativity: 88,
        problemSolving: 90,
        communication: 75,
        digital: 60
      }
    });

    const anmolChallenge = await ChallengeModel.create({
      userId: anmolId,
      title: 'Interactive Digital Portal for Gaming & Volleyball',
      description: 'Design a concept for a school tournament platform with live scoring and a photo gallery.',
      contextInputs: ['Gaming', 'Volleyball', 'Making Websites', '9th Standard'],
      submissionText: 'I would design a 3-page responsive web portal: 1) Home page with live tournament fixture schedules. 2) Gallery page showcasing photography highlights and player stats. 3) Registration form where students and parents can sign up!',
      evaluation: {
        creativity: 88,
        logic: 85,
        problemSolving: 87,
        technical: 82,
        communication: 86,
        practical: 89,
        strongestArea: 'Strong Practical & Execution Thinking',
        improvementArea: 'Deepening database schema architecture',
        feedback: 'Outstanding initiative! You clearly demonstrated a strong practical grasp of connecting real-world student activities with modern web tools.'
      }
    });

    const anmolAnalysisData = await generateProfileAnalysis(anmolProfile, anmolDiscover, anmolAssessment, anmolChallenge);
    await AnalysisModel.create({
      userId: anmolId,
      ...anmolAnalysisData
    });

    const anmolMatchesData = calculateCareerMatches(anmolProfile, anmolDiscover, anmolAssessment, anmolChallenge);
    await CareerMatchesModel.create({
      userId: anmolId,
      matches: anmolMatchesData
    });

    const anmolGapData = generateSkillGapAnalysis('web-developer', anmolAssessment, anmolChallenge);
    await SkillGapModel.create({
      userId: anmolId,
      careerId: 'web-developer',
      careerTitle: anmolGapData.careerTitle,
      skills: anmolGapData.skills,
      topPriorities: anmolGapData.topPriorities
    });

    const anmolRoadmapData = generatePersonalizedRoadmap('web-developer', anmolDiscover);
    await RoadmapModel.create({
      userId: anmolId,
      careerId: 'web-developer',
      levels: anmolRoadmapData.levels
    });

    await LearningProgressModel.create({
      userId: anmolId,
      enrolled: true,
      completedTopics: ['html-basics', 'css-fundamentals', 'first-webpage'],
      openedLessons: ['html-basics', 'css-fundamentals', 'first-webpage'],
      quizScores: [
        { topicId: 'html-basics', score: 100, attempts: 1, date: new Date() },
        { topicId: 'css-fundamentals', score: 100, attempts: 1, date: new Date() },
        { topicId: 'first-webpage', score: 100, attempts: 1, date: new Date() }
      ],
      overallProgressPercentage: 48,
      skillGains: {
        'HTML/CSS': 75,
        'JavaScript': 40,
        'UI Design': 65,
        'Problem Solving': 90,
        'Creativity': 88,
        'Communication': 80
      }
    });

    await JourneyModel.create({
      userId: anmolId,
      currentStage: 'progress',
      completedStages: [
        'profile',
        'discover',
        'assessment',
        'challenge',
        'analysis',
        'careers',
        'why_career',
        'explorer',
        'skill_gap',
        'roadmap',
        'decision',
        'learning',
        'progress'
      ],
      learningEnrolled: true,
      selectedCareerId: 'web-developer'
    });

    // =========================================================================
    // 2. SEED STUDENT 2: Tanuja Patel (AI & Data Science Pathway)
    // =========================================================================
    console.log('🌱 Seeding Student 2: Tanuja Patel (AI & Data Scientist)...');
    const tanujaUser = await UserModel.create({
      name: 'Tanuja Patel',
      email: 'tanuja@gmail.com',
      password: defaultPassword,
      avatar: 'avatar2'
    });
    const tanujaId = tanujaUser._id.toString();

    const tanujaProfile = await ProfileModel.create({
      userId: tanujaId,
      fullName: 'Tanuja Patel',
      classLevel: '11th Standard',
      schoolName: 'National Science Academy',
      board: 'CBSE',
      city: 'Mumbai',
      dob: '2008-11-14',
      favoriteSubjects: ['Mathematics', 'Computer Science', 'Statistics', 'Physics'],
      stream: 'Science (PCM/B)',
      avatar: 'avatar2'
    });

    const tanujaDiscover = await DiscoverModel.create({
      userId: tanujaId,
      hobbies: ['Coding', 'Chess', 'Robotics', 'Mathematics'],
      interests: ['Artificial Intelligence', 'Data Science', 'Machine Learning'],
      thingsYouEnjoy: ['Solving Puzzles', 'Building Projects', 'Analyzing Data'],
      workPreferences: {
        workStyle: 'Both',
        thinkingStyle: 'Analytical',
        practicalTheory: 'Practical',
        workType: 'Building Intelligence'
      },
      aboutMe: 'Passionate about artificial intelligence, statistical predictive models, and coding algorithms in Python.'
    });

    const tanujaAssessment = await AssessmentModel.create({
      userId: tanujaId,
      aptitudeScores: {
        logical: 95,
        numerical: 96,
        verbal: 82,
        spatial: 85,
        problemSolving: 94,
        overall: 93
      },
      interestPattern: {
        technical: 95,
        analytical: 98,
        creative: 75,
        social: 68
      },
      skillScores: {
        creativity: 80,
        problemSolving: 94,
        communication: 78,
        digital: 70
      }
    });

    const tanujaChallenge = await ChallengeModel.create({
      userId: tanujaId,
      title: 'AI Smart School Traffic & Attendance Optimizer',
      description: 'Design an AI-driven data model to forecast student attendance patterns and optimize morning bus routes.',
      contextInputs: ['Coding', 'Mathematics', 'Artificial Intelligence', '11th Standard'],
      submissionText: 'I would build a Python-based machine learning model that analyzes historical attendance, weather data, and GPS telemetry from school buses to dynamically calculate the fastest routes.',
      evaluation: {
        creativity: 90,
        logic: 96,
        problemSolving: 95,
        technical: 92,
        communication: 88,
        practical: 93,
        strongestArea: 'Exceptional Algorithmic & Statistical Modeling',
        improvementArea: 'Adding user interface for bus drivers',
        feedback: 'Brilliant conceptualization! Your data pipeline and feature engineering approach reflect high scientific rigor.'
      }
    });

    const tanujaAnalysisData = await generateProfileAnalysis(tanujaProfile, tanujaDiscover, tanujaAssessment, tanujaChallenge);
    await AnalysisModel.create({
      userId: tanujaId,
      ...tanujaAnalysisData
    });

    const tanujaMatchesData = calculateCareerMatches(tanujaProfile, tanujaDiscover, tanujaAssessment, tanujaChallenge);
    await CareerMatchesModel.create({
      userId: tanujaId,
      matches: tanujaMatchesData
    });

    const tanujaGapData = generateSkillGapAnalysis('data-scientist-ai', tanujaAssessment, tanujaChallenge);
    await SkillGapModel.create({
      userId: tanujaId,
      careerId: 'data-scientist-ai',
      careerTitle: tanujaGapData.careerTitle,
      skills: tanujaGapData.skills,
      topPriorities: tanujaGapData.topPriorities
    });

    const tanujaRoadmapData = generatePersonalizedRoadmap('data-scientist-ai', tanujaDiscover);
    await RoadmapModel.create({
      userId: tanujaId,
      careerId: 'data-scientist-ai',
      levels: tanujaRoadmapData.levels
    });

    await LearningProgressModel.create({
      userId: tanujaId,
      enrolled: true,
      completedTopics: ['python-basics', 'data-collections'],
      openedLessons: ['python-basics', 'data-collections'],
      quizScores: [
        { topicId: 'python-basics', score: 100, attempts: 1, date: new Date() },
        { topicId: 'data-collections', score: 100, attempts: 1, date: new Date() }
      ],
      overallProgressPercentage: 35,
      skillGains: {
        'Mathematics & Statistics': 96,
        'Python Programming': 65,
        'Analytical Thinking': 95,
        'Problem Solving': 94,
        'Data Visualization': 50
      }
    });

    await JourneyModel.create({
      userId: tanujaId,
      currentStage: 'learning',
      completedStages: [
        'profile',
        'discover',
        'assessment',
        'challenge',
        'analysis',
        'careers',
        'why_career',
        'explorer',
        'skill_gap',
        'roadmap',
        'decision',
        'learning'
      ],
      learningEnrolled: true,
      selectedCareerId: 'data-scientist-ai'
    });

    console.log('\n========================================================');
    console.log('🎉 DATABASE SEEDING COMPLETED SUCCESSFULLY ON ATLAS!');
    console.log('========================================================');
    console.log('👥 Available Demo Accounts:');
    console.log('  1. Anmol Sharma (Web Developer):  anmol@gmail.com  / password123');
    console.log('  2. Tanuja Patel (AI & Data Sci):  tanuja@gmail.com / password123');
    console.log('========================================================\n');

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding Error:', error);
    process.exit(1);
  }
};

seedDatabase();
