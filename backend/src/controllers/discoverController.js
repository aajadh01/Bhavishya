import { DiscoverProfile, JourneyState } from '../models/schemas.js';

export const getDiscover = async (req, res) => {
  try {
    const discover = await DiscoverProfile.findOne({ userId: req.userId });
    return res.json({ success: true, discover });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

export const saveDiscover = async (req, res) => {
  try {
    const { hobbies, interests, thingsYouEnjoy, workPreferences, aboutMe } = req.body;

    if (!Array.isArray(hobbies) || hobbies.length === 0) {
      return res.status(400).json({ success: false, message: 'Please select or add at least one hobby.' });
    }

    if (aboutMe && aboutMe.trim().length < 10) {
      return res.status(400).json({ success: false, message: 'Please write at least a few words in the About Me section.' });
    }

    const discover = await DiscoverProfile.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: {
          hobbies,
          interests: Array.isArray(interests) ? interests : [],
          thingsYouEnjoy: Array.isArray(thingsYouEnjoy) ? thingsYouEnjoy : [],
          workPreferences: workPreferences || {
            workStyle: 'Team',
            thinkingStyle: 'Both',
            practicalTheory: 'Practical',
            workType: 'Building Things'
          },
          aboutMe: aboutMe || ''
        }
      },
      { new: true, upsert: true }
    );

    // Advance journey stage
    await JourneyState.findOneAndUpdate(
      { userId: req.userId },
      {
        $set: { currentStage: 'assessment' },
        $push: { completedStages: 'discover' }
      },
      { upsert: true }
    );

    return res.json({ success: true, message: 'Discover preferences saved!', discover });
  } catch (error) {
    console.error('Discover Save Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
