import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, FolderGit2, Flame, PlayCircle, CheckCircle2, ChevronRight, Upload, Sparkles, Check, HelpCircle, ArrowRight, Star } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { ProgressBar } from '../components/common/ProgressBar';
import { Badge } from '../components/common/Badge';

export const LearningDashboard = () => {
  const navigate = useNavigate();
  const { advanceStage } = useJourney();

  const [activeTab, setActiveTab] = useState('learning'); // 'learning' | 'projects' | 'challenges'
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState(null);

  // Active Topic Inspection Modal State
  const [selectedTopicId, setSelectedTopicId] = useState(null);
  const [topicDetail, setTopicDetail] = useState(null);
  const [topicTab, setTopicTab] = useState('lesson'); // 'lesson' | 'ai' | 'upload' | 'videos' | 'practice' | 'quiz'
  const [loadingTopic, setLoadingTopic] = useState(false);

  // Upload state
  const [uploadFile, setUploadFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  // Quiz state
  const [quizAnswers, setQuizAnswers] = useState({});
  const [submittingQuiz, setSubmittingQuiz] = useState(false);
  const [quizResult, setQuizResult] = useState(null);

  const fetchOverview = async () => {
    try {
      setLoading(true);
      const res = await api.get('/learning/overview');
      if (res.data.success) {
        setOverview(res.data);
      }
    } catch (err) {
      console.error('Overview fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  const openTopic = async (topicId) => {
    setSelectedTopicId(topicId);
    setTopicTab('lesson');
    setQuizResult(null);
    setQuizAnswers({});
    setUploadResult(null);
    try {
      setLoadingTopic(true);
      const res = await api.get(`/learning/topic/${topicId}`);
      if (res.data.success) {
        setTopicDetail(res.data.topic);
      }
    } catch (err) {
      console.error('Topic detail error:', err);
    } finally {
      setLoadingTopic(false);
    }
  };

  const handleFileUpload = async (e) => {
    e.preventDefault();
    if (!uploadFile) return;
    const formData = new FormData();
    formData.append('document', uploadFile);

    setUploading(true);
    try {
      const res = await api.post('/learning/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setUploadResult(res.data.fileInfo);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  const handleQuizSubmit = async () => {
    setSubmittingQuiz(true);
    try {
      const res = await api.post('/learning/quiz/submit', {
        topicId: selectedTopicId,
        answers: quizAnswers
      });
      if (res.data.success) {
        setQuizResult(res.data);
        await fetchOverview();
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Quiz submission failed');
    } finally {
      setSubmittingQuiz(false);
    }
  };

  const completedCount = overview?.progress?.completedTopics?.length || 0;
  const canReassess = completedCount >= 3;
  const careerTitle = overview?.careerTitle || 'Career Learning';

  // Dynamically extract all topics from the student's career roadmap
  const colors = ['bg-indigo-600', 'bg-blue-600', 'bg-emerald-600', 'bg-purple-600', 'bg-amber-500', 'bg-pink-600'];

  const dynamicTopics = (overview?.roadmap?.levels || []).flatMap((lvl, lvlIdx) =>
    (lvl.topics || []).map((t, tIdx) => {
      const isDone = overview?.progress?.completedTopics?.includes(t.id);
      const score = overview?.progress?.quizScores?.find(q => q.topicId === t.id)?.score;
      const progress = isDone ? 100 : (score || (lvl.levelNumber === 1 && tIdx === 0 ? 30 : 0));

      return {
        id: t.id,
        title: t.title,
        summary: t.summary,
        levelNumber: lvl.levelNumber,
        levelTitle: lvl.title,
        iconColor: colors[(lvlIdx * 2 + tIdx) % colors.length],
        progress,
        isDone
      };
    })
  );

  const capstoneProject = (overview?.roadmap?.levels || []).find(l => l.levelNumber === 4)?.project || {
    title: `Capstone Showcase Portfolio for ${careerTitle}`,
    description: 'Combine all learned fundamentals into a professional real-world project!',
    features: ['Practical hands-on execution', 'Digital portfolio showcase', 'Ready to present to mentors']
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 font-heading">Learning Journey</h2>
          <p className="text-xs text-slate-500">
            {careerTitle} • {completedCount} topic(s) completed
          </p>
        </div>
        <Button
          size="sm"
          variant={canReassess ? 'success' : 'outline'}
          onClick={() => {
            advanceStage('progress', 'learning');
            navigate('/progress');
          }}
        >
          View Progress
        </Button>
      </div>

      {/* 3 Tabs */}
      <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-xl text-xs font-bold">
        {[
          { id: 'learning', label: 'Learning' },
          { id: 'projects', label: 'Projects' },
          { id: 'challenges', label: 'Challenges' }
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`py-1.5 rounded-lg capitalize transition ${
              activeTab === tab.id ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: DYNAMIC TOPICS LIST */}
      {activeTab === 'learning' && (
        <div className="space-y-2.5">
          {dynamicTopics.length > 0 ? (
            dynamicTopics.map((topic) => (
              <Card
                key={topic.id}
                hover
                onClick={() => openTopic(topic.id)}
                className="p-3.5 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-xl ${topic.iconColor} text-white flex items-center justify-center font-bold text-xs shadow-sm`}>
                    {topic.title[0]}
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-slate-800">{topic.title}</h3>
                    <div className="flex items-center gap-2 mt-0.5">
                      <span className="text-[10px] text-slate-400 font-medium">{topic.levelTitle}</span>
                      <span className="text-[10px] text-slate-300">•</span>
                      <span className="text-[11px] font-bold text-indigo-600">{topic.progress}%</span>
                      {topic.isDone && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />}
                    </div>
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-slate-400" />
              </Card>
            ))
          ) : (
            <div className="p-8 text-center text-xs text-slate-500">
              Loading your customized curriculum topics...
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PROJECTS TAB */}
      {activeTab === 'projects' && (
        <div className="space-y-3">
          <Card className="p-4 space-y-3 border-indigo-200 bg-gradient-to-br from-indigo-50/40 via-white to-purple-50/30">
            <div className="flex items-center gap-2 text-indigo-900 font-bold text-sm">
              <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
              <span>{capstoneProject.title}</span>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              {capstoneProject.description}
            </p>
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-bold text-indigo-800 uppercase tracking-wider block">
                Deliverables & Features:
              </span>
              {(capstoneProject.features || []).map((feat, fIdx) => (
                <div key={fIdx} className="flex items-center gap-2 text-xs text-slate-700">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                  <span>{feat}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: CHALLENGES TAB */}
      {activeTab === 'challenges' && (
        <div className="space-y-3">
          <Card className="p-4 space-y-2">
            <div className="flex items-center gap-2 text-slate-800 font-bold text-xs">
              <Flame className="w-4 h-4 text-rose-500" />
              <span>Weekly Practical Challenge</span>
            </div>
            <p className="text-xs text-slate-600">
              Complete any 3 topic quizzes with score ≥80% to earn your Verified Growth Badge!
            </p>
            <ProgressBar value={Math.min(100, Math.round((completedCount / 3) * 100))} color="bg-rose-500" height="h-2" />
            <span className="text-[10px] text-slate-400 block text-right font-bold">
              {completedCount} / 3 Complete
            </span>
          </Card>
        </div>
      )}

      {/* Reassessment unlock helper banner */}
      <Card className="p-3 bg-indigo-50/60 border-indigo-100 flex items-center justify-between text-xs">
        <div>
          <span className="font-bold text-indigo-900 block">Reassessment Milestone</span>
          <span className="text-slate-600 text-[11px]">
            {canReassess ? '🎉 Unlocked! Ready to verify your score gains.' : `Complete ${Math.max(0, 3 - completedCount)} more topic(s) to unlock.`}
          </span>
        </div>
        <Button
          size="sm"
          disabled={!canReassess}
          onClick={() => {
            advanceStage('reassessment', 'learning');
            navigate('/reassessment');
          }}
          className="text-xs shrink-0"
        >
          Reassess
        </Button>
      </Card>

      {/* Topic Detail Modal / View Drawer */}
      {selectedTopicId && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-md bg-white rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-200">
            {/* Modal Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-sm font-bold text-slate-800 font-heading">
                  {topicDetail?.title || 'Topic Exploration'}
                </h3>
                <p className="text-[10px] text-slate-500">{topicDetail?.levelTitle || 'Level 1: Core Foundations'}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTopicId(null)}
                className="p-1 rounded-full text-slate-400 hover:bg-slate-200"
              >
                ✕
              </button>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-slate-100 px-3 overflow-x-auto no-scrollbar gap-2 bg-white text-xs font-semibold">
              {[
                { id: 'lesson', label: 'Lesson' },
                { id: 'ai', label: 'AI Explanation' },
                { id: 'upload', label: 'Upload Notes' },
                { id: 'videos', label: 'Videos' },
                { id: 'practice', label: 'Practice' },
                { id: 'quiz', label: 'Adaptive Quiz' }
              ].map(t => (
                <button
                  key={t.id}
                  onClick={() => setTopicTab(t.id)}
                  className={`py-2.5 px-2 border-b-2 transition whitespace-nowrap ${
                    topicTab === t.id
                      ? 'border-indigo-600 text-indigo-600 font-bold'
                      : 'border-transparent text-slate-500 hover:text-slate-800'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Modal Tab Body */}
            <div className="p-4 overflow-y-auto flex-1 space-y-3 text-xs leading-relaxed">
              {topicTab === 'lesson' && (
                <div className="space-y-2 whitespace-pre-line text-slate-700">
                  {topicDetail?.lessonContent || 'Loading lesson contents...'}
                </div>
              )}

              {topicTab === 'ai' && (
                <div className="p-3 bg-indigo-50/70 border border-indigo-100 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-indigo-900 font-bold">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    <span>AI Conceptual Explanation</span>
                  </div>
                  <p className="text-slate-700 whitespace-pre-line leading-relaxed">
                    {topicDetail?.aiExplanation}
                  </p>
                </div>
              )}

              {topicTab === 'upload' && (
                <div className="space-y-3">
                  <form onSubmit={handleFileUpload} className="p-4 border-2 border-dashed border-indigo-200 rounded-2xl text-center space-y-2">
                    <Upload className="w-6 h-6 text-indigo-600 mx-auto" />
                    <div>
                      <p className="font-bold text-slate-800">Upload Topic Notes</p>
                      <p className="text-[10px] text-slate-500">PDF, DOCX, or TXT (Max 10MB)</p>
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt"
                      onChange={(e) => setUploadFile(e.target.files[0])}
                      className="text-xs text-slate-500 file:mr-2 file:py-1 file:px-2.5 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
                    />
                    <Button type="submit" size="sm" loading={uploading} disabled={!uploadFile} fullWidth>
                      Process with AI
                    </Button>
                  </form>

                  {uploadResult && (
                    <Card className="p-3 bg-emerald-50 border-emerald-200 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-emerald-800 font-bold text-xs">
                        <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                        <span>{uploadResult.filename} Processed</span>
                      </div>
                      <p className="text-[11px] text-slate-700 whitespace-pre-line">
                        {uploadResult.aiExplanation}
                      </p>
                    </Card>
                  )}
                </div>
              )}

              {topicTab === 'videos' && (
                <div className="space-y-2">
                  {(topicDetail?.videos || []).map((v, vIdx) => (
                    <a
                      key={vIdx}
                      href={v.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2.5 border border-slate-200 rounded-xl flex items-center justify-between hover:bg-slate-50 transition group"
                    >
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-red-500 text-white flex items-center justify-center shadow-sm">
                          <PlayCircle className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-slate-800 group-hover:text-indigo-600 transition">{v.title}</h4>
                          <span className="text-[10px] text-slate-400 font-medium">{v.channel} • {v.duration}</span>
                        </div>
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-indigo-600 transition" />
                    </a>
                  ))}
                </div>
              )}

              {topicTab === 'practice' && (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800">Hands-on Practice Prompts</h4>
                  {(topicDetail?.practiceQuestions || []).map((pq, pqIdx) => (
                    <Card key={pqIdx} className="p-3 bg-slate-50 border-slate-200 space-y-1">
                      <span className="text-[10px] font-bold text-indigo-600 uppercase">Challenge #{pqIdx + 1}</span>
                      <p className="text-slate-700">{pq}</p>
                    </Card>
                  ))}
                </div>
              )}

              {topicTab === 'quiz' && (
                <div className="space-y-3">
                  {!quizResult ? (
                    <div className="space-y-3">
                      {(topicDetail?.quiz || []).map((q, qIdx) => (
                        <div key={qIdx} className="p-3 bg-slate-50 rounded-xl space-y-2">
                          <p className="font-bold text-slate-800">{qIdx + 1}. {q.question}</p>
                          <div className="space-y-1">
                            {q.options.map((opt, optIdx) => (
                              <button
                                key={optIdx}
                                type="button"
                                onClick={() => setQuizAnswers({ ...quizAnswers, [qIdx]: optIdx })}
                                className={`w-full text-left p-2 rounded-lg text-xs font-semibold border transition ${
                                  quizAnswers[qIdx] === optIdx
                                    ? 'bg-indigo-600 text-white border-indigo-600'
                                    : 'bg-white text-slate-700 border-slate-200'
                                }`}
                              >
                                {opt}
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                      <Button
                        fullWidth
                        onClick={handleQuizSubmit}
                        loading={submittingQuiz}
                        disabled={Object.keys(quizAnswers).length < (topicDetail?.quiz?.length || 3)}
                      >
                        Submit Adaptive Quiz
                      </Button>
                    </div>
                  ) : (
                    <div className="p-4 bg-gradient-to-b from-indigo-50 to-white rounded-2xl border border-indigo-100 text-center space-y-2.5">
                      <div className="text-3xl font-extrabold text-indigo-600 font-heading">
                        {quizResult.score}%
                      </div>
                      <Badge variant={quizResult.isPassed ? 'emerald' : 'amber'}>
                        {quizResult.isPassed ? 'Topic Mastered! 🎉' : 'Needs Practice'}
                      </Badge>
                      <p className="text-xs text-slate-700 font-medium leading-relaxed">
                        {quizResult.adaptiveRecommendation}
                      </p>
                      <Button size="sm" onClick={() => setQuizResult(null)} variant="outline">
                        Try Again
                      </Button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
