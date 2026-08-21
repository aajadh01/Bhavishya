import fs from 'fs';
import path from 'path';
import pdfParse from 'pdf-parse';
import mammoth from 'mammoth';
import { LearningProgress, Roadmap, JourneyState, DiscoverProfile, SkillGap } from '../models/schemas.js';
import { getTopicCurriculum, generatePersonalizedRoadmap, generateSkillGapAnalysis } from '../services/aiEngine.js';
import { CAREER_DATABASE } from '../services/curatedCareers.js';

export const getLearningOverview = async (req, res) => {
  try {
    const journey = await JourneyState.findOne({ userId: req.userId });
    const careerId = journey?.selectedCareerId || 'data-scientist-ai';
    const career = CAREER_DATABASE.find(c => c.id === careerId) || CAREER_DATABASE[0];

    // Ensure Roadmap exists for this selected career
    let roadmap = await Roadmap.findOne({ userId: req.userId, careerId });
    if (!roadmap) {
      const discover = await DiscoverProfile.findOne({ userId: req.userId });
      const generated = generatePersonalizedRoadmap(careerId, discover);
      roadmap = await Roadmap.findOneAndUpdate(
        { userId: req.userId, careerId },
        {
          $set: {
            levels: generated.levels,
            updatedAt: new Date()
          }
        },
        { new: true, upsert: true }
      );
    }

    let progress = await LearningProgress.findOne({ userId: req.userId });
    if (!progress) {
      // Dynamic baseline skill gains based on the selected career's required skills
      const initialSkillGains = {};
      (career.requiredSkills || []).forEach(s => {
        initialSkillGains[s.name] = s.name.toLowerCase().includes('problem') ? 75 : 25;
      });

      progress = await LearningProgress.create({
        userId: req.userId,
        enrolled: true,
        completedTopics: [],
        openedLessons: [],
        quizScores: [],
        overallProgressPercentage: 0,
        skillGains: initialSkillGains
      });
    }

    // Dynamic Skill Gap
    const skillGap = await SkillGap.findOne({ userId: req.userId, careerId });

    return res.json({
      success: true,
      careerId,
      careerTitle: career.title,
      progress,
      roadmap,
      skillGap,
      canReassess: (progress.completedTopics || []).length >= 3
    });
  } catch (error) {
    console.error('getLearningOverview error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const getTopicDetail = async (req, res) => {
  try {
    const { topicId } = req.params;
    const curriculum = getTopicCurriculum(topicId);
    let progress = await LearningProgress.findOne({ userId: req.userId });

    if (progress && !progress.openedLessons.includes(topicId)) {
      progress.openedLessons.push(topicId);
      await LearningProgress.findOneAndUpdate(
        { userId: req.userId },
        { $set: { openedLessons: progress.openedLessons } }
      );
    }

    return res.json({
      success: true,
      topic: {
        id: topicId,
        ...curriculum,
        isCompleted: progress?.completedTopics?.includes(topicId) || false,
        lastQuizScore: progress?.quizScores?.find(q => q.topicId === topicId)?.score || null
      }
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const uploadLessonDocument = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please attach a document (PDF, DOCX, TXT, PPTX).' });
    }

    const filePath = req.file.path;
    const ext = path.extname(req.file.originalname).toLowerCase();
    let extractedText = '';

    if (ext === '.pdf') {
      const dataBuffer = fs.readFileSync(filePath);
      const pdfData = await pdfParse(dataBuffer);
      extractedText = pdfData.text;
    } else if (ext === '.docx') {
      const docData = await mammoth.extractRawText({ path: filePath });
      extractedText = docData.value;
    } else if (ext === '.txt') {
      extractedText = fs.readFileSync(filePath, 'utf8');
    } else {
      extractedText = `Extracted slides from presentation: ${req.file.originalname}`;
    }

    const preview = extractedText.trim().substring(0, 800) || 'Uploaded document contents processed.';
    const aiExplanation = `### Summary of Uploaded Material (${req.file.originalname})
Based directly on your uploaded notes, here is the structured breakdown:
- **Core Concept**: ${preview.split('\n')[0] || 'Fundamental principles & terminology'}
- **Key Learnings**: Practical application guidelines with code & visual examples.
- **Next Steps**: Test your understanding with the practice quiz!`;

    return res.json({
      success: true,
      message: 'Lesson document uploaded and processed successfully!',
      fileInfo: {
        filename: req.file.originalname,
        size: (req.file.size / 1024).toFixed(1) + ' KB',
        extractedPreview: preview,
        aiExplanation
      }
    });
  } catch (error) {
    console.error('File Upload Error:', error);
    return res.status(500).json({ success: false, message: 'Error processing file: ' + error.message });
  }
};

export const submitQuiz = async (req, res) => {
  try {
    const { topicId, answers } = req.body;
    const curriculum = getTopicCurriculum(topicId);
    const quizQuestions = curriculum.quiz || [];

    let correctCount = 0;
    quizQuestions.forEach((q, idx) => {
      if (answers && Number(answers[idx]) === q.correctIndex) {
        correctCount++;
      }
    });

    const scorePercentage = Math.round((correctCount / Math.max(1, quizQuestions.length)) * 100);

    let progress = await LearningProgress.findOne({ userId: req.userId });
    if (!progress) {
      progress = { completedTopics: [], openedLessons: [], quizScores: [], skillGains: {} };
    }

    const completedSet = new Set(progress.completedTopics || []);
    if (scorePercentage >= 60) {
      completedSet.add(topicId);
    }

    const quizScores = (progress.quizScores || []).filter(q => q.topicId !== topicId);
    quizScores.push({
      topicId,
      score: scorePercentage,
      attempts: 1,
      date: new Date()
    });

    const totalTopicsInCurriculum = 8;
    const overallProgress = Math.min(100, Math.round((completedSet.size / totalTopicsInCurriculum) * 100));

    // Dynamic Skill Progression based on career's required skills
    const journey = await JourneyState.findOne({ userId: req.userId });
    const careerId = journey?.selectedCareerId || 'data-scientist-ai';
    const career = CAREER_DATABASE.find(c => c.id === careerId) || CAREER_DATABASE[0];

    const updatedSkillGains = {};
    (career.requiredSkills || []).forEach((s, idx) => {
      const base = s.name.toLowerCase().includes('problem') || s.name.toLowerCase().includes('logic') ? 70 : 25;
      const increment = completedSet.size * (15 - idx * 2);
      updatedSkillGains[s.name] = Math.min(95, base + increment);
    });

    progress = await LearningProgress.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          completedTopics: Array.from(completedSet),
          quizScores,
          overallProgressPercentage: overallProgress,
          skillGains: updatedSkillGains,
          updatedAt: new Date()
        }
      },
      { new: true, upsert: true }
    );

    let adaptiveRecommendation = '';
    if (scorePercentage >= 80) {
      adaptiveRecommendation = 'Outstanding mastery (≥80%)! We recommend advancing directly to the next advanced topic or building the hands-on project.';
    } else if (scorePercentage >= 60) {
      adaptiveRecommendation = 'Good progress (≥60%)! You passed this topic. Take a quick look at the AI explanation before moving ahead.';
    } else {
      adaptiveRecommendation = 'Score below 60%. We recommend reviewing the foundational video tutorial and simpler AI explanation before retrying.';
    }

    return res.json({
      success: true,
      score: scorePercentage,
      correctCount,
      totalQuestions: quizQuestions.length,
      isPassed: scorePercentage >= 60,
      adaptiveRecommendation,
      overallProgress: progress.overallProgressPercentage,
      completedTopicsCount: (progress.completedTopics || []).length
    });
  } catch (error) {
    console.error('Quiz Submission Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
