import mongoose from 'mongoose';
import { getStore } from '../services/storage.js';

// Schemas
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  avatar: { type: String, default: 'avatar1' },
  createdAt: { type: Date, default: Date.now }
});
export const UserModel = mongoose.models.User || mongoose.model('User', userSchema);

const journeySchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  currentStage: { type: String, default: 'profile' },
  completedStages: { type: [String], default: [] },
  learningEnrolled: { type: Boolean, default: null },
  selectedCareerId: { type: String, default: 'web-developer' },
  updatedAt: { type: Date, default: Date.now }
});
export const JourneyModel = mongoose.models.Journey || mongoose.model('Journey', journeySchema);

const profileSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  fullName: { type: String, required: true },
  age: { type: Number },
  dob: { type: String },
  classLevel: { type: String, required: true },
  schoolName: { type: String, required: true },
  board: { type: String, default: 'CBSE' },
  city: { type: String, default: 'Mumbai' },
  favoriteSubjects: { type: [String], default: [] },
  stream: { type: String, default: null },
  avatar: { type: String, default: 'avatar1' },
  updatedAt: { type: Date, default: Date.now }
});
export const ProfileModel = mongoose.models.Profile || mongoose.model('Profile', profileSchema);

const discoverSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  hobbies: { type: [String], default: [] },
  interests: { type: [String], default: [] },
  thingsYouEnjoy: { type: [String], default: [] },
  workPreferences: {
    workStyle: { type: String, default: 'Team' },
    thinkingStyle: { type: String, default: 'Both' },
    practicalTheory: { type: String, default: 'Practical' },
    workType: { type: String, default: 'Building Things' }
  },
  aboutMe: { type: String, default: '' },
  updatedAt: { type: Date, default: Date.now }
});
export const DiscoverModel = mongoose.models.Discover || mongoose.model('Discover', discoverSchema);

const assessmentSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  aptitudeScores: { type: mongoose.Schema.Types.Mixed, default: {} },
  interestPattern: { type: mongoose.Schema.Types.Mixed, default: {} },
  skillScores: { type: mongoose.Schema.Types.Mixed, default: {} },
  answers: { type: mongoose.Schema.Types.Mixed, default: {} },
  completedAt: { type: Date, default: Date.now }
});
export const AssessmentModel = mongoose.models.Assessment || mongoose.model('Assessment', assessmentSchema);

const challengeSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, required: true },
  contextInputs: { type: [String], default: [] },
  evaluationRubric: { type: [String], default: [] },
  submissionText: { type: String, default: '' },
  attachmentUrl: { type: String, default: null },
  submittedAt: { type: Date, default: null },
  evaluation: { type: mongoose.Schema.Types.Mixed, default: {} }
});
export const ChallengeModel = mongoose.models.Challenge || mongoose.model('Challenge', challengeSchema);

const analysisSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  overallScore: { type: Number, default: 85 },
  profileSummary: { type: String, default: '' },
  strengths: { type: [String], default: [] },
  developmentAreas: { type: [String], default: [] },
  suitableWorkStyle: { type: String, default: '' },
  categoryBreakdown: { type: mongoose.Schema.Types.Mixed, default: {} },
  completedAt: { type: Date, default: Date.now }
});
export const AnalysisModel = mongoose.models.Analysis || mongoose.model('Analysis', analysisSchema);

const careerMatchesSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  matches: [mongoose.Schema.Types.Mixed],
  generatedAt: { type: Date, default: Date.now }
});
export const CareerMatchesModel = mongoose.models.CareerMatches || mongoose.model('CareerMatches', careerMatchesSchema);

const skillGapSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  careerId: { type: String, required: true },
  careerTitle: { type: String, default: '' },
  skills: [mongoose.Schema.Types.Mixed],
  topPriorities: [String],
  updatedAt: { type: Date, default: Date.now }
});
export const SkillGapModel = mongoose.models.SkillGap || mongoose.model('SkillGap', skillGapSchema);

const roadmapSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  careerId: { type: String, required: true },
  levels: [mongoose.Schema.Types.Mixed],
  updatedAt: { type: Date, default: Date.now }
});
export const RoadmapModel = mongoose.models.Roadmap || mongoose.model('Roadmap', roadmapSchema);

const learningProgressSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  enrolled: { type: Boolean, default: false },
  completedTopics: { type: [String], default: [] },
  openedLessons: { type: [String], default: [] },
  quizScores: [mongoose.Schema.Types.Mixed],
  overallProgressPercentage: { type: Number, default: 0 },
  skillGains: { type: mongoose.Schema.Types.Mixed, default: {} },
  updatedAt: { type: Date, default: Date.now }
});
export const LearningProgressModel = mongoose.models.LearningProgress || mongoose.model('LearningProgress', learningProgressSchema);

const mentorMsgSchema = new mongoose.Schema({
  userId: { type: String, required: true },
  messages: [mongoose.Schema.Types.Mixed]
});
export const MentorModel = mongoose.models.MentorMessage || mongoose.model('MentorMessage', mentorMsgSchema);

const reassessmentSchema = new mongoose.Schema({
  userId: { type: String, required: true, unique: true },
  beforeAptitude: { type: mongoose.Schema.Types.Mixed, default: {} },
  afterAptitude: { type: mongoose.Schema.Types.Mixed, default: {} },
  beforeSkills: { type: mongoose.Schema.Types.Mixed, default: {} },
  afterSkills: { type: mongoose.Schema.Types.Mixed, default: {} },
  beforeMatches: [mongoose.Schema.Types.Mixed],
  afterMatches: [mongoose.Schema.Types.Mixed],
  completedAt: { type: Date, default: Date.now }
});
export const ReassessmentModel = mongoose.models.Reassessment || mongoose.model('Reassessment', reassessmentSchema);

// Helper wrapper that queries MongoDB Mongoose first and falls back to Store if offline
const createModelProxy = (Model, storeName) => {
  const store = getStore(storeName);
  return {
    findOne: async (query) => {
      try {
        const res = await Model.findOne(query).lean();
        return res || store.findOne(query);
      } catch (e) {
        return store.findOne(query);
      }
    },
    findById: async (id) => {
      try {
        const res = await Model.findById(id).lean();
        return res || store.findById(id);
      } catch (e) {
        return store.findById(id);
      }
    },
    create: async (doc) => {
      try {
        const res = await Model.create(doc);
        store.create({ ...doc, _id: res._id ? res._id.toString() : doc._id });
        return res;
      } catch (e) {
        return store.create(doc);
      }
    },
    findOneAndUpdate: async (query, update, options = { new: true, upsert: true }) => {
      try {
        const res = await Model.findOneAndUpdate(query, update, { ...options, new: true, lean: true });
        store.findOneAndUpdate(query, update, options);
        return res;
      } catch (e) {
        return store.findOneAndUpdate(query, update, options);
      }
    },
    deleteOne: async (query) => {
      try {
        await Model.deleteOne(query);
      } catch (e) {}
      return store.deleteOne(query);
    }
  };
};

export const User = createModelProxy(UserModel, 'users');
export const JourneyState = createModelProxy(JourneyModel, 'journeys');
export const StudentProfile = createModelProxy(ProfileModel, 'profiles');
export const DiscoverProfile = createModelProxy(DiscoverModel, 'discovers');
export const AssessmentResult = createModelProxy(AssessmentModel, 'assessments');
export const Challenge = createModelProxy(ChallengeModel, 'challenges');
export const ProfileAnalysis = createModelProxy(AnalysisModel, 'analyses');
export const CareerMatches = createModelProxy(CareerMatchesModel, 'careermatches');
export const SkillGap = createModelProxy(SkillGapModel, 'skillgaps');
export const Roadmap = createModelProxy(RoadmapModel, 'roadmaps');
export const LearningProgress = createModelProxy(LearningProgressModel, 'learningprogress');
export const MentorMessage = createModelProxy(MentorModel, 'mentors');
export const Reassessment = createModelProxy(ReassessmentModel, 'reassessments');
