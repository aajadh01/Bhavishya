import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';

const JourneyContext = createContext();

export const STAGES = [
  { key: 'profile', label: 'Student Profile', path: '/profile', num: 2 },
  { key: 'discover', label: 'Discover Yourself', path: '/discover', num: 3 },
  { key: 'assessment', label: 'Assessment', path: '/assessment', num: 4 },
  { key: 'challenge', label: 'AI Challenge', path: '/challenge', num: 5 },
  { key: 'analysis', label: 'AI Analysis', path: '/analysis', num: 6 },
  { key: 'careers', label: 'Career Matches', path: '/careers', num: 7 },
  { key: 'why_career', label: 'Why This Career?', path: '/why-career', num: 8 },
  { key: 'explorer', label: 'Career Explorer', path: '/explorer', num: 9 },
  { key: 'comparison', label: 'Career Comparison', path: '/comparison', num: 9 },
  { key: 'skill_gap', label: 'Skill Gap', path: '/skill-gap', num: 10 },
  { key: 'roadmap', label: 'Personalized Roadmap', path: '/roadmap', num: 11 },
  { key: 'decision', label: 'Learning Decision', path: '/decision', num: 12 },
  { key: 'learning', label: 'Learning & Projects', path: '/learning', num: 14 },
  { key: 'progress', label: 'Progress Tracking', path: '/progress', num: 15 },
  { key: 'reassessment', label: 'Reassessment', path: '/reassessment', num: 16 },
  { key: 'report', label: 'Report', path: '/report', num: 17 },
  { key: 'college_finder', label: 'AI College Finder', path: '/college-finder', num: 18 }
];

export const JourneyProvider = ({ children }) => {
  const { user } = useAuth();
  const [journey, setJourney] = useState({
    currentStage: 'profile',
    completedStages: [],
    learningEnrolled: null,
    selectedCareerId: 'web-developer'
  });
  const [loading, setLoading] = useState(true);

  const fetchJourneyState = async () => {
    try {
      const res = await api.get('/journey/state');
      if (res.data.success && res.data.journey) {
        setJourney(res.data.journey);
        return res.data.journey;
      }
    } catch (err) {
      console.error('Error fetching journey:', err);
    } finally {
      setLoading(false);
    }
    return null;
  };

  useEffect(() => {
    if (user) {
      fetchJourneyState();
    } else {
      setLoading(false);
    }
  }, [user]);

  const advanceStage = async (nextStageKey, justCompletedKey, careerId) => {
    try {
      const res = await api.post('/journey/update-stage', {
        stage: nextStageKey,
        completedStage: justCompletedKey,
        selectedCareerId: careerId || journey.selectedCareerId
      });
      if (res.data.success && res.data.journey) {
        setJourney(res.data.journey);
        return res.data.journey;
      }
    } catch (err) {
      console.error('Error advancing journey:', err);
    }
  };

  const setSelectedCareer = async (careerId) => {
    setJourney(prev => ({ ...prev, selectedCareerId: careerId }));
    try {
      await api.post('/journey/update-stage', {
        stage: journey.currentStage,
        selectedCareerId: careerId
      });
    } catch (err) {
      console.error('Error setting career:', err);
    }
  };

  const setLearningChoice = async (enrolled) => {
    try {
      const res = await api.post('/journey/decision', { decision: enrolled });
      if (res.data.success && res.data.journey) {
        setJourney(res.data.journey);
        return res.data.journey;
      }
    } catch (err) {
      console.error('Error setting learning choice:', err);
    }
  };

  const getResumePath = (customJourney) => {
    const target = customJourney || journey;
    const targetStage = target?.currentStage || 'profile';
    const stageObj = STAGES.find(s => s.key === targetStage);
    return stageObj ? stageObj.path : '/profile';
  };

  const isStageAccessible = (stageKey) => {
    if (journey.completedStages?.includes(stageKey)) return true;
    if (journey.currentStage === stageKey) return true;
    if (journey.completedStages?.includes('careers') && ['why_career', 'explorer', 'comparison', 'skill_gap', 'roadmap', 'decision'].includes(stageKey)) {
      return true;
    }
    return false;
  };

  return (
    <JourneyContext.Provider value={{
      journey,
      loading,
      advanceStage,
      setSelectedCareer,
      setLearningChoice,
      getResumePath,
      isStageAccessible,
      refreshJourney: fetchJourneyState
    }}>
      {children}
    </JourneyContext.Provider>
  );
};

export const useJourney = () => useContext(JourneyContext);
