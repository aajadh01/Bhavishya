import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import bcrypt from 'bcryptjs';
import { fileURLToPath } from 'url';
import { connectDB } from './config/db.js';
import apiRoutes from './routes/api.js';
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
  LearningProgressModel
} from './models/schemas.js';
import {
  calculateCareerMatches,
  generateSkillGapAnalysis,
  generatePersonalizedRoadmap,
  generateProfileAnalysis
} from './services/aiEngine.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ extended: true, limit: '20mb' }));

// Static uploads directory
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Health Check (Supports both /api/health and /health)
app.get(['/api/health', '/health'], (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'BHAVISHYA Career Discovery API'
  });
});

// Helper function to seed data
export const seedDefaultData = async () => {
  try {
    const salt = await bcrypt.genSalt(10);
    const defaultPassword = await bcrypt.hash('password123', salt);

    // 1. Seed Anmol
    let anmolUser = await UserModel.findOne({ email: 'anmol@gmail.com' });
    if (!anmolUser) {
      anmolUser = await UserModel.create({
        name: 'Anmol Sharma',
        email: 'anmol@gmail.com',
        password: defaultPassword,
        avatar: 'avatar1'
      });
    }
    const anmolId = anmolUser._id ? anmolUser._id.toString() : anmolUser.id;

    const anmolProfile = await ProfileModel.findOneAndUpdate(
      { userId: anmolId },
      {
        $set: {
          fullName: 'Anmol Sharma',
          classLevel: '9th Standard',
          schoolName: 'ABC High School',
          board: 'CBSE',
          city: 'Mumbai',
          dob: '2010-05-02',
          favoriteSubjects: ['Computer Science', 'Mathematics', 'Science'],
          stream: null,
          avatar: 'avatar1'
        }
      },
      { upsert: true, new: true }
    );

    const anmolDiscover = await DiscoverModel.findOneAndUpdate(
      { userId: anmolId },
      {
        $set: {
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
        }
      },
      { upsert: true, new: true }
    );

    const anmolAssessment = await AssessmentModel.findOneAndUpdate(
      { userId: anmolId },
      {
        $set: {
          aptitudeScores: { logical: 92, numerical: 85, verbal: 80, spatial: 78, problemSolving: 90, overall: 87 },
          interestPattern: { technical: 90, creative: 85, analytical: 80, social: 75 },
          skillScores: { creativity: 88, problemSolving: 90, communication: 75, digital: 60 }
        }
      },
      { upsert: true, new: true }
    );

    const anmolChallenge = await ChallengeModel.findOneAndUpdate(
      { userId: anmolId },
      {
        $set: {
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
        }
      },
      { upsert: true, new: true }
    );

    const anmolAnalysisData = await generateProfileAnalysis(anmolProfile, anmolDiscover, anmolAssessment, anmolChallenge);
    await AnalysisModel.findOneAndUpdate({ userId: anmolId }, { $set: anmolAnalysisData }, { upsert: true, new: true });

    const anmolMatchesData = calculateCareerMatches(anmolProfile, anmolDiscover, anmolAssessment, anmolChallenge);
    await CareerMatchesModel.findOneAndUpdate({ userId: anmolId }, { $set: { matches: anmolMatchesData } }, { upsert: true, new: true });

    const anmolGapData = generateSkillGapAnalysis('web-developer', anmolAssessment, anmolChallenge);
    await SkillGapModel.findOneAndUpdate(
      { userId: anmolId, careerId: 'web-developer' },
      { $set: { careerTitle: anmolGapData.careerTitle, skills: anmolGapData.skills, topPriorities: anmolGapData.topPriorities } },
      { upsert: true, new: true }
    );

    const anmolRoadmapData = generatePersonalizedRoadmap('web-developer', anmolDiscover);
    await RoadmapModel.findOneAndUpdate(
      { userId: anmolId, careerId: 'web-developer' },
      { $set: { levels: anmolRoadmapData.levels } },
      { upsert: true, new: true }
    );

    await LearningProgressModel.findOneAndUpdate(
      { userId: anmolId },
      {
        $set: {
          enrolled: true,
          completedTopics: ['html-basics', 'css-fundamentals', 'first-webpage'],
          openedLessons: ['html-basics', 'css-fundamentals', 'first-webpage'],
          quizScores: [
            { topicId: 'html-basics', score: 100, attempts: 1, date: new Date() },
            { topicId: 'css-fundamentals', score: 100, attempts: 1, date: new Date() },
            { topicId: 'first-webpage', score: 100, attempts: 1, date: new Date() }
          ],
          overallProgressPercentage: 48,
          skillGains: { 'HTML/CSS': 75, 'JavaScript': 40, 'UI Design': 65, 'Problem Solving': 90, 'Creativity': 88, 'Communication': 80 }
        }
      },
      { upsert: true, new: true }
    );

    await JourneyModel.findOneAndUpdate(
      { userId: anmolId },
      {
        $set: {
          currentStage: 'progress',
          completedStages: ['profile', 'discover', 'assessment', 'challenge', 'analysis', 'careers', 'why_career', 'explorer', 'skill_gap', 'roadmap', 'decision', 'learning', 'progress'],
          learningEnrolled: true,
          selectedCareerId: 'web-developer'
        }
      },
      { upsert: true, new: true }
    );

    // 2. Seed Tanuja
    let tanujaUser = await UserModel.findOne({ email: 'tanuja@gmail.com' });
    if (!tanujaUser) {
      tanujaUser = await UserModel.create({
        name: 'Tanuja Patel',
        email: 'tanuja@gmail.com',
        password: defaultPassword,
        avatar: 'avatar2'
      });
    }
    const tanujaId = tanujaUser._id ? tanujaUser._id.toString() : tanujaUser.id;

    const tanujaProfile = await ProfileModel.findOneAndUpdate(
      { userId: tanujaId },
      {
        $set: {
          fullName: 'Tanuja Patel',
          classLevel: '11th Standard',
          schoolName: 'National Science Academy',
          board: 'CBSE',
          city: 'Mumbai',
          dob: '2008-11-14',
          favoriteSubjects: ['Mathematics', 'Computer Science', 'Statistics', 'Physics'],
          stream: 'Science (PCM/B)',
          avatar: 'avatar2'
        }
      },
      { upsert: true, new: true }
    );

    const tanujaDiscover = await DiscoverModel.findOneAndUpdate(
      { userId: tanujaId },
      {
        $set: {
          hobbies: ['Coding', 'Chess', 'Robotics', 'Mathematics'],
          interests: ['Artificial Intelligence', 'Data Science', 'Machine Learning'],
          thingsYouEnjoy: ['Solving Puzzles', 'Building Projects', 'Analyzing Data'],
          workPreferences: { workStyle: 'Both', thinkingStyle: 'Analytical', practicalTheory: 'Practical', workType: 'Building Intelligence' },
          aboutMe: 'Passionate about artificial intelligence, statistical predictive models, and coding algorithms in Python.'
        }
      },
      { upsert: true, new: true }
    );

    const tanujaAssessment = await AssessmentModel.findOneAndUpdate(
      { userId: tanujaId },
      {
        $set: {
          aptitudeScores: { logical: 95, numerical: 96, verbal: 82, spatial: 85, problemSolving: 94, overall: 93 },
          interestPattern: { technical: 95, analytical: 98, creative: 75, social: 68 },
          skillScores: { creativity: 80, problemSolving: 94, communication: 78, digital: 70 }
        }
      },
      { upsert: true, new: true }
    );

    const tanujaChallenge = await ChallengeModel.findOneAndUpdate(
      { userId: tanujaId },
      {
        $set: {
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
        }
      },
      { upsert: true, new: true }
    );

    const tanujaAnalysisData = await generateProfileAnalysis(tanujaProfile, tanujaDiscover, tanujaAssessment, tanujaChallenge);
    await AnalysisModel.findOneAndUpdate({ userId: tanujaId }, { $set: tanujaAnalysisData }, { upsert: true, new: true });

    const tanujaMatchesData = calculateCareerMatches(tanujaProfile, tanujaDiscover, tanujaAssessment, tanujaChallenge);
    await CareerMatchesModel.findOneAndUpdate({ userId: tanujaId }, { $set: { matches: tanujaMatchesData } }, { upsert: true, new: true });

    const tanujaGapData = generateSkillGapAnalysis('data-scientist-ai', tanujaAssessment, tanujaChallenge);
    await SkillGapModel.findOneAndUpdate(
      { userId: tanujaId, careerId: 'data-scientist-ai' },
      { $set: { careerTitle: tanujaGapData.careerTitle, skills: tanujaGapData.skills, topPriorities: tanujaGapData.topPriorities } },
      { upsert: true, new: true }
    );

    const tanujaRoadmapData = generatePersonalizedRoadmap('data-scientist-ai', tanujaDiscover);
    await RoadmapModel.findOneAndUpdate(
      { userId: tanujaId, careerId: 'data-scientist-ai' },
      { $set: { levels: tanujaRoadmapData.levels } },
      { upsert: true, new: true }
    );

    await LearningProgressModel.findOneAndUpdate(
      { userId: tanujaId },
      {
        $set: {
          enrolled: true,
          completedTopics: ['python-basics', 'data-collections'],
          openedLessons: ['python-basics', 'data-collections'],
          quizScores: [
            { topicId: 'python-basics', score: 100, attempts: 1, date: new Date() },
            { topicId: 'data-collections', score: 100, attempts: 1, date: new Date() }
          ],
          overallProgressPercentage: 35,
          skillGains: { 'Mathematics & Statistics': 96, 'Python Programming': 65, 'Analytical Thinking': 95, 'Problem Solving': 94, 'Data Visualization': 50 }
        }
      },
      { upsert: true, new: true }
    );

    await JourneyModel.findOneAndUpdate(
      { userId: tanujaId },
      {
        $set: {
          currentStage: 'learning',
          completedStages: ['profile', 'discover', 'assessment', 'challenge', 'analysis', 'careers', 'why_career', 'explorer', 'skill_gap', 'roadmap', 'decision', 'learning'],
          learningEnrolled: true,
          selectedCareerId: 'data-scientist-ai'
        }
      },
      { upsert: true, new: true }
    );

    console.log('[Auto-Seed] ✅ Seeding finished successfully for Anmol & Tanuja!');
  } catch (err) {
    console.error('[Auto-Seed] Error:', err.message);
  }
};

// Explicit Seed endpoint
app.get(['/api/seed', '/seed'], async (req, res) => {
  await seedDefaultData();
  res.json({
    success: true,
    message: 'Database seeded successfully on Atlas!',
    accounts: [
      { email: 'tanuja@gmail.com', password: 'password123', path: 'AI & Data Scientist' },
      { email: 'anmol@gmail.com', password: 'password123', path: 'Web Developer' }
    ]
  });
});

// API Routes
app.use('/api', apiRoutes);
app.use(apiRoutes);

// Serve Frontend Static Build if available (for unified origin & Web2APK Pro)
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
if (fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Error Handling Middleware
app.use((err, req, res, next) => {
  console.error('[Error Handler]', err);
  if (err.name === 'MulterError') {
    return res.status(400).json({ success: false, message: `Upload error: ${err.message}` });
  }
  return res.status(500).json({
    success: false,
    message: err.message || 'An unexpected server error occurred.'
  });
});

// Start Server
const startServer = async () => {
  await connectDB();
  await seedDefaultData(); // Auto-seed on server startup!
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`  🚀 BHAVISHYA Server running on port ${PORT}`);
    console.log(`  🔗 Health Check: http://localhost:${PORT}/api/health`);
    console.log(`  🌱 Auto-Seeder: http://localhost:${PORT}/api/seed`);
    console.log(`  📱 Web2APK / Unified App: http://localhost:${PORT}`);
    console.log(`  🎓 Discover Today. Build Tomorrow.`);
    console.log(`====================================================`);
  });
};

startServer();
