import { Roadmap, DiscoverProfile } from '../models/schemas.js';
import { generatePersonalizedRoadmap } from '../services/aiEngine.js';
import { CAREER_DATABASE } from '../services/curatedCareers.js';

export const getOrGenerateRoadmap = async (req, res) => {
  try {
    const { careerId } = req.params;
    const targetCareerId = careerId || 'digital-media-creator';
    const career = CAREER_DATABASE.find(c => c.id === targetCareerId) || CAREER_DATABASE[0];

    const discover = await DiscoverProfile.findOne({ userId: req.userId });
    const generated = generatePersonalizedRoadmap(targetCareerId, discover);

    const roadmapDoc = await Roadmap.findOneAndUpdate(
      { userId: req.userId, careerId: targetCareerId },
      {
        $set: {
          careerId: targetCareerId,
          careerTitle: career.title,
          levels: generated.levels,
          updatedAt: new Date()
        }
      },
      { new: true, upsert: true }
    );

    const result = roadmapDoc?.toObject ? roadmapDoc.toObject() : { ...roadmapDoc };
    result.careerTitle = career.title;

    return res.json({ success: true, roadmap: result });
  } catch (error) {
    console.error('Roadmap Error:', error);
    return res.status(500).json({ success: false, message: error.message });
  }
};
