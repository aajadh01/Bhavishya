import { Roadmap, DiscoverProfile, JourneyState } from '../models/schemas.js';
import { generatePersonalizedRoadmap } from '../services/aiEngine.js';

export const getOrGenerateRoadmap = async (req, res) => {
  try {
    const { careerId } = req.params;
    const targetCareerId = careerId || 'web-developer';

    let roadmapDoc = await Roadmap.findOne({ userId: req.userId, careerId: targetCareerId });

    if (!roadmapDoc) {
      const discover = await DiscoverProfile.findOne({ userId: req.userId });
      const generated = generatePersonalizedRoadmap(targetCareerId, discover);

      roadmapDoc = await Roadmap.findOneAndUpdate(
        { userId: req.userId, careerId: targetCareerId },
        {
          $set: {
            levels: generated.levels,
            updatedAt: new Date()
          }
        },
        { new: true, upsert: true }
      );
    }

    return res.json({ success: true, roadmap: roadmapDoc });
  } catch (error) {
    console.error('Roadmap Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
