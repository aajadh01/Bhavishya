import { MentorMessage, StudentProfile, JourneyState, LearningProgress } from '../models/schemas.js';
import { answerMentorChat } from '../services/aiEngine.js';

export const getMentorHistory = async (req, res) => {
  try {
    let history = await MentorMessage.findOne({ userId: req.userId });
    if (!history) {
      const profile = await StudentProfile.findOne({ userId: req.userId });
      const name = profile?.fullName || 'there';

      history = await MentorMessage.create({
        userId: req.userId,
        messages: [
          {
            id: 'msg_init',
            sender: 'mentor',
            text: `Hi ${name}! 👋 I'm your BHAVISHYA AI Mentor. Ask me anything about coding, web development, subject choices, or your future career roadmap!`,
            timestamp: new Date()
          }
        ]
      });
    }

    return res.json({ success: true, messages: history.messages });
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

    const profile = await StudentProfile.findOne({ userId: req.userId });
    const journey = await JourneyState.findOne({ userId: req.userId });
    const progress = await LearningProgress.findOne({ userId: req.userId });

    const userMsg = {
      id: `msg_u_${Date.now()}`,
      sender: 'user',
      text: text.trim(),
      timestamp: new Date()
    };

    const mentorReplyText = await answerMentorChat(
      text,
      profile,
      journey?.selectedCareerId === 'ui-ux-designer' ? 'UI/UX Design' : 'Web Development',
      progress?.openedLessons?.[0] || 'HTML Basics',
      progress
    );

    const mentorMsg = {
      id: `msg_m_${Date.now()}`,
      sender: 'mentor',
      text: mentorReplyText,
      timestamp: new Date()
    };

    let history = await MentorMessage.findOne({ userId: req.userId });
    if (!history) {
      history = await MentorMessage.create({
        userId: req.userId,
        messages: [userMsg, mentorMsg]
      });
    } else {
      history.messages.push(userMsg);
      history.messages.push(mentorMsg);
      await MentorMessage.findOneAndUpdate(
        { userId: req.userId },
        { $set: { messages: history.messages } }
      );
    }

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
