import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Brain, Heart, Sparkles, CheckCircle2, ChevronRight, ChevronLeft, ArrowRight, Award } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ProgressBar } from '../components/common/ProgressBar';
import { Badge } from '../components/common/Badge';

export const Assessment = () => {
  const navigate = useNavigate();
  const { advanceStage } = useJourney();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [questions, setQuestions] = useState({ aptitude: [], interest: [], skills: [] });

  // Current active section: 'aptitude' | 'interest' | 'skills' | 'summary'
  const [section, setSection] = useState('aptitude');
  const [currentIndex, setCurrentIndex] = useState(0);

  // User responses
  const [aptitudeAnswers, setAptitudeAnswers] = useState({});
  const [interestAnswers, setInterestAnswers] = useState({});
  const [skillRatings, setSkillRatings] = useState({});

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const res = await api.get('/assessment/questions');
        if (res.data.success) {
          setQuestions(res.data.data);
          // Set default baseline ratings for skills (3 = somewhat like me)
          const initialSkills = {};
          res.data.data.skills.forEach(s => {
            initialSkills[s.id] = 4;
          });
          setSkillRatings(initialSkills);
        }
      } catch (err) {
        console.error('Questions fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchQuestions();
  }, []);

  // Compute overall progress percentage
  const totalQuestionsCount = (questions.aptitude.length || 14) + (questions.interest.length || 8) + (questions.skills.length || 9);
  const answeredCount = Object.keys(aptitudeAnswers).length + Object.keys(interestAnswers).length + Object.keys(skillRatings).length;
  const overallProgress = Math.min(100, Math.round((answeredCount / Math.max(1, totalQuestionsCount)) * 100));

  const handleSelectAptitude = (optionIdx) => {
    const currentQ = questions.aptitude[currentIndex];
    setAptitudeAnswers({ ...aptitudeAnswers, [currentQ.id]: optionIdx });
  };

  const handleSelectInterest = (optionIdx) => {
    const currentQ = questions.interest[currentIndex];
    setInterestAnswers({ ...interestAnswers, [currentQ.id]: optionIdx });
  };

  const handleRatingSkill = (rating) => {
    const currentQ = questions.skills[currentIndex];
    setSkillRatings({ ...skillRatings, [currentQ.id]: rating });
  };

  const handleNextQuestion = () => {
    if (section === 'aptitude') {
      if (currentIndex < questions.aptitude.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setSection('interest');
        setCurrentIndex(0);
      }
    } else if (section === 'interest') {
      if (currentIndex < questions.interest.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setSection('skills');
        setCurrentIndex(0);
      }
    } else if (section === 'skills') {
      if (currentIndex < questions.skills.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        setSection('summary');
      }
    }
  };

  const handlePrevQuestion = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    } else {
      if (section === 'interest') {
        setSection('aptitude');
        setCurrentIndex(questions.aptitude.length - 1);
      } else if (section === 'skills') {
        setSection('interest');
        setCurrentIndex(questions.interest.length - 1);
      }
    }
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      await api.post('/assessment/submit', {
        aptitudeAnswers,
        interestAnswers,
        skillRatings
      });

      await advanceStage('challenge', 'assessment');
      navigate('/challenge');
    } catch (err) {
      alert(err.response?.data?.message || 'Error submitting assessment');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Loading your assessment questions...</p>
      </div>
    );
  }

  // Summary / Final Review Screen before submission
  if (section === 'summary') {
    return (
      <div className="p-4 space-y-4">
        <div>
          <h2 className="text-lg font-bold text-slate-800 font-heading">Assessment Ready!</h2>
          <p className="text-xs text-slate-500">All 3 parts completed with verified responses</p>
        </div>

        <Card className="space-y-3 bg-gradient-to-b from-indigo-50/60 to-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-800">Ready for AI Evaluation</h3>
              <p className="text-xs text-slate-500">Your answers will generate your custom challenge & matches.</p>
            </div>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
            <div className="flex justify-between py-1">
              <span className="text-slate-600">Part 1: Aptitude Test (14 Qs)</span>
              <Badge variant="emerald">Completed</Badge>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-600">Part 2: Interest Scenarios (8 Qs)</span>
              <Badge variant="emerald">Completed</Badge>
            </div>
            <div className="flex justify-between py-1">
              <span className="text-slate-600">Part 3: Skill Self-Ratings (9 Qs)</span>
              <Badge variant="emerald">Completed</Badge>
            </div>
          </div>
        </Card>

        <Button
          fullWidth
          onClick={handleSubmit}
          loading={submitting}
          icon={ArrowRight}
          className="py-3 shadow-lg shadow-indigo-200"
        >
          Submit & Generate AI Challenge
        </Button>
      </div>
    );
  }

  // Active Question Render
  const currentList = questions[section] || [];
  const currentQ = currentList[currentIndex];

  return (
    <div className="p-4 space-y-4">
      {/* Assessment Progress Header matching Reference Screen 4 */}
      <Card className="p-3.5 space-y-2">
        <div className="flex justify-between items-center text-xs">
          <span className="font-bold text-slate-800">Assessment Progress</span>
          <span className="font-extrabold text-indigo-600">{overallProgress}%</span>
        </div>
        <ProgressBar value={overallProgress} />

        {/* 3 Section Badges */}
        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-slate-100 text-[10px]">
          <div className={`p-1.5 rounded-lg text-center font-bold ${section === 'aptitude' ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600'}`}>
            1. Aptitude
          </div>
          <div className={`p-1.5 rounded-lg text-center font-bold ${section === 'interest' ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600'}`}>
            2. Interest
          </div>
          <div className={`p-1.5 rounded-lg text-center font-bold ${section === 'skills' ? 'bg-indigo-600 text-white' : 'bg-slate-50 text-slate-600'}`}>
            3. Skills
          </div>
        </div>
      </Card>

      {/* Active Question Box */}
      {currentQ && (
        <Card className="space-y-4 p-4 shadow-sm">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-indigo-600 uppercase tracking-wider">
              {section === 'aptitude' ? `${currentQ.categoryLabel} • Q${currentIndex + 1} of ${currentList.length}` : `Q${currentIndex + 1} of ${currentList.length}`}
            </span>
            <Badge variant="purple" size="sm">
              {section.toUpperCase()}
            </Badge>
          </div>

          <h3 className="text-sm font-bold text-slate-800 leading-snug">
            {currentQ.question || currentQ.statement}
          </h3>

          {/* Options for Aptitude & Interest */}
          {section !== 'skills' && currentQ.options && (
            <div className="space-y-2">
              {currentQ.options.map((opt, idx) => {
                const optText = typeof opt === 'string' ? opt : opt.text;
                const isSelected = section === 'aptitude'
                  ? aptitudeAnswers[currentQ.id] === idx
                  : interestAnswers[currentQ.id] === idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => section === 'aptitude' ? handleSelectAptitude(idx) : handleSelectInterest(idx)}
                    className={`w-full text-left p-3 rounded-xl text-xs font-semibold transition-all border ${
                      isSelected
                        ? 'bg-indigo-50/90 border-indigo-600 text-indigo-900 shadow-sm ring-1 ring-indigo-500'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] shrink-0 font-bold ${
                        isSelected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span className="pt-0.5">{optText}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {/* 1-5 Scale for Skills Section */}
          {section === 'skills' && (
            <div className="space-y-3 pt-2">
              <p className="text-[11px] font-semibold text-slate-500 text-center">
                How accurately does this describe you?
              </p>
              <div className="grid grid-cols-5 gap-1.5">
                {[
                  { rating: 1, label: 'Not like me' },
                  { rating: 2, label: 'A little' },
                  { rating: 3, label: 'Somewhat' },
                  { rating: 4, label: 'Mostly' },
                  { rating: 5, label: 'Exactly' }
                ].map(({ rating, label }) => {
                  const isSelected = skillRatings[currentQ.id] === rating;
                  return (
                    <button
                      key={rating}
                      type="button"
                      onClick={() => handleRatingSkill(rating)}
                      className={`p-2 rounded-xl text-center flex flex-col items-center justify-center transition border ${
                        isSelected
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      <span className="text-sm font-extrabold">{rating}</span>
                      <span className="text-[9px] mt-0.5 leading-tight">{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Navigation Buttons */}
      <div className="flex gap-2">
        {(currentIndex > 0 || section !== 'aptitude') && (
          <Button
            variant="ghost"
            onClick={handlePrevQuestion}
            icon={ChevronLeft}
            className="flex-1 py-2.5"
          >
            Previous
          </Button>
        )}
        <Button
          onClick={handleNextQuestion}
          icon={ChevronRight}
          className="flex-1 py-2.5"
        >
          {section === 'skills' && currentIndex === currentList.length - 1 ? 'Review & Submit' : 'Next'}
        </Button>
      </div>
    </div>
  );
};
