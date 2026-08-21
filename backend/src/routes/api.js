import express from 'express';
import { requireAuth } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

import * as authCtrl from '../controllers/authController.js';
import * as journeyCtrl from '../controllers/journeyController.js';
import * as profileCtrl from '../controllers/profileController.js';
import * as discoverCtrl from '../controllers/discoverController.js';
import * as assessmentCtrl from '../controllers/assessmentController.js';
import * as challengeCtrl from '../controllers/challengeController.js';
import * as analysisCtrl from '../controllers/analysisController.js';
import * as careerCtrl from '../controllers/careerController.js';
import * as skillGapCtrl from '../controllers/skillGapController.js';
import * as roadmapCtrl from '../controllers/roadmapController.js';
import * as learningCtrl from '../controllers/learningController.js';
import * as mentorCtrl from '../controllers/mentorController.js';
import * as reassessmentCtrl from '../controllers/reassessmentController.js';
import * as reportCtrl from '../controllers/reportController.js';
import * as collegeCtrl from '../controllers/collegeController.js';

const router = express.Router();

// 1. Auth Routes
router.post('/auth/register', authCtrl.register);
router.post('/auth/login', authCtrl.login);
router.get('/auth/me', requireAuth, authCtrl.getMe);
router.post('/auth/forgot-password', authCtrl.forgotPassword);

// 2. Journey Routes
router.get('/journey/state', requireAuth, journeyCtrl.getJourneyState);
router.post('/journey/update-stage', requireAuth, journeyCtrl.updateStage);
router.post('/journey/decision', requireAuth, journeyCtrl.setLearningDecision);

// 3. Profile Routes
router.get('/profile', requireAuth, profileCtrl.getProfile);
router.post('/profile', requireAuth, profileCtrl.saveProfile);
router.put('/profile', requireAuth, profileCtrl.saveProfile);

// 4. Discover Routes
router.get('/discover', requireAuth, discoverCtrl.getDiscover);
router.post('/discover', requireAuth, discoverCtrl.saveDiscover);
router.put('/discover', requireAuth, discoverCtrl.saveDiscover);

// 5. Assessment Routes
router.get('/assessment/questions', requireAuth, assessmentCtrl.getQuestions);
router.post('/assessment/submit', requireAuth, assessmentCtrl.submitAssessment);
router.get('/assessment/result', requireAuth, assessmentCtrl.getResult);

// 6. Challenge Routes
router.get('/challenge/current', requireAuth, challengeCtrl.getOrGenerateChallenge);
router.post('/challenge/generate', requireAuth, challengeCtrl.getOrGenerateChallenge);
router.post('/challenge/submit', requireAuth, challengeCtrl.submitChallenge);

// 7. Analysis Routes
router.get('/analysis', requireAuth, analysisCtrl.getOrGenerateAnalysis);
router.post('/analysis/generate', requireAuth, analysisCtrl.getOrGenerateAnalysis);

// 8. Career Routes
router.get('/careers', requireAuth, careerCtrl.getOrGenerateCareerMatches);
router.post('/careers/generate', requireAuth, careerCtrl.getOrGenerateCareerMatches);
router.get('/careers/:careerId', requireAuth, careerCtrl.getCareerById);
router.get('/careers/:careerId/why', requireAuth, careerCtrl.getWhyCareer);
router.post('/careers/compare', requireAuth, careerCtrl.compareCareers);

// 9. Skill Gap Routes
router.get('/skills/gap/:careerId', requireAuth, skillGapCtrl.getOrGenerateSkillGap);
router.post('/skills/gap/:careerId', requireAuth, skillGapCtrl.getOrGenerateSkillGap);

// 10. Roadmap Routes
router.get('/roadmap/:careerId', requireAuth, roadmapCtrl.getOrGenerateRoadmap);
router.post('/roadmap/:careerId', requireAuth, roadmapCtrl.getOrGenerateRoadmap);

// 11. Learning Routes
router.get('/learning/overview', requireAuth, learningCtrl.getLearningOverview);
router.get('/learning/topic/:topicId', requireAuth, learningCtrl.getTopicDetail);
router.post('/learning/upload', requireAuth, upload.single('document'), learningCtrl.uploadLessonDocument);
router.post('/learning/quiz/submit', requireAuth, learningCtrl.submitQuiz);

// 12. Mentor Routes
router.get('/mentor/history', requireAuth, mentorCtrl.getMentorHistory);
router.post('/mentor/chat', requireAuth, mentorCtrl.sendMentorMessage);

// 13. Reassessment Routes
router.get('/reassessment/status', requireAuth, reassessmentCtrl.getReassessmentStatus);
router.post('/reassessment/submit', requireAuth, reassessmentCtrl.submitReassessment);

// 14. Report Routes
router.get('/reports/growth', requireAuth, reportCtrl.getGrowthReport);
router.get('/reports/discovery', requireAuth, reportCtrl.getDiscoveryReport);

// 15. AI College Finder Routes (NEW)
router.post('/colleges/recommend', requireAuth, collegeCtrl.getCollegeRecommendations);
router.post('/colleges/what-if', requireAuth, collegeCtrl.getWhatIfRecommendations);
router.post('/colleges/compare', requireAuth, collegeCtrl.getCollegeComparison);

export default router;
