import { MentorMessage, StudentProfile, JourneyState, LearningProgress } from '../models/schemas.js';
import { answerMentorChat } from '../services/aiEngine.js';
import { CAREER_DATABASE } from '../services/curatedCareers.js';

export const getMentorHistory = async (req, res) => {
  try {
    const journey = await JourneyState.findOne({ userId: req.userId });
    const careerId = journey?.selectedCareerId || 'data-scientist-ai';
    const career = CAREER_DATABASE.find(c => c.id === careerId) || CAREER_DATABASE[0];
    const careerTitle = career.title;

    let history = await MentorMessage.findOne({ userId: req.userId });
    if (!history || (history.messages || []).length === 0) {
      const profile = await StudentProfile.findOne({ userId: req.userId });
      const name = profile?.fullName ? profile.fullName.split(' ')[0] : 'there';

      history = await MentorMessage.findOneAndUpdate(
        { userId: req.userId },
        {
          $set: {
            messages: [
              {
                id: 'msg_init',
                sender: 'mentor',
                text: `Hi ${name}! 👋 I'm your BHAVISHYA AI Mentor. Ask me anything about ${careerTitle}, required skills, subjects, or your personalized learning roadmap!`,
                timestamp: new Date()
              }
            ]
          }
        },
        { upsert: true, new: true }
      );
    }

    return res.json({ success: true, messages: history.messages, careerTitle, careerId });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const sendMentorMessage = async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || !text.trim()) {
      return res.status(400).json({ success: false, message: 'Message text is required.' });
    }

    const [profile, journey, progress] = await Promise.all([
      StudentProfile.findOne({ userId: req.userId }),
      JourneyState.findOne({ userId: req.userId }),
      LearningProgress.findOne({ userId: req.userId })
    ]);

    const careerId = journey?.selectedCareerId || 'data-scientist-ai';
    const career = CAREER_DATABASE.find(c => c.id === careerId) || CAREER_DATABASE[0];
    const careerTitle = career.title;

    const userMsg = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date()
    };

    const mentorReplyText = await answerMentorChat(
      text,
      profile,
      careerTitle,
      progress?.openedLessons?.[0] || 'Foundational Concepts',
      progress
    );

    const mentorMsg = {
      id: `msg_m_${Date.now()}`,
      sender: 'mentor',
      text: mentorReplyText,
      timestamp: new Date()
    };

    let history = await MentorMessage.findOne({ userId: req.userId });
    const currentMsgs = history?.messages || [];
    currentMsgs.push(userMsg);
    currentMsgs.push(mentorMsg);

    await MentorMessage.findOneAndUpdate(
      { userId: req.userId },
      { $set: { messages: currentMsgs } },
      { upsert: true, new: true }
    );

    return res.json({
      success: true,
      userMessage: userMsg,
      mentorMessage: mentorMsg
    });
  } catch (error) {
    console.error('Mentor Chat Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
