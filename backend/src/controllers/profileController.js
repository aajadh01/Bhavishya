import { StudentProfile, JourneyState } from '../models/schemas.js';

export const getProfile = async (req, res) => {
  try {
    const profile = await StudentProfile.findOne({ userId: req.userId });
    return res.json({ success: true, profile });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const saveProfile = async (req, res) => {
  try {
    const { fullName, age, dob, classLevel, schoolName, board, city, favoriteSubjects, stream, avatar } = req.body;

    if (!fullName || !classLevel || !schoolName) {
      return res.status(400).json({ success: false, message: 'Please fill in full name, class, and school.' });
    }

    const isSeniorClass = classLevel.includes('11') || classLevel.includes('12');
    const finalStream = isSeniorClass ? (stream || 'Science') : null;

    let profile = await StudentProfile.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          fullName,
          age: Number(age) || 15,
          dob: dob || '2010-05-02',
          classLevel,
          schoolName,
          board: board || 'CBSE',
          city: city || 'Mumbai',
          favoriteSubjects: Array.isArray(favoriteSubjects) ? favoriteSubjects : ['Science', 'Computer Science'],
          stream: finalStream,
          avatar: avatar || 'avatar1'
        }
      },
      { new: true, upsert: true }
    );

    // Update journey progress
    await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: { currentStage: 'discover' },
        $push: { completedStages: 'profile' }
      },
      { upsert: true }
    );

    return res.json({ success: true, message: 'Profile saved successfully!', profile });
  } catch (error) {
    console.error('Save Profile Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
