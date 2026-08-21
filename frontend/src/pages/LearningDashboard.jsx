import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, FolderGit2, Flame, PlayCircle, CheckCircle2, ChevronRight, Upload, Sparkles, Check, HelpCircle, ArrowRight } from 'lucide-react';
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

  const sampleTopics = [
    { id: 'html-basics', title: 'HTML Basics', iconColor: 'bg-indigo-500', progress: 80 },
    { id: 'css-fundamentals', title: 'CSS Fundamentals', iconColor: 'bg-blue-500', progress: 45 },
    { id: 'first-webpage', title: 'JavaScript Basics', iconColor: 'bg-amber-500', progress: 30 },
    { id: 'responsive-design', title: 'Responsive Design', iconColor: 'bg-emerald-500', progress: 20 },
    { id: 'project-setup', title: 'Project: School Sports Website', iconColor: 'bg-purple-500', progress: 10 }
  ];

  return (
    <div className="p-4 space-y-4">
      {/* Header Tabs matching Screen 14 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 font-heading">Learning Journey</h2>
          <p className="text-xs text-slate-500">Completed: {completedCount} topics</p>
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
        {['learning', 'projects', 'challenges'].map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`py-1.5 rounded-lg capitalize transition ${
              activeTab === tab ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {/* Topics List matching Screen 14 */}
      <div className="space-y-2.5">
        {sampleTopics.map((topic) => {
          const isDone = overview?.progress?.completedTopics?.includes(topic.id);
          const score = overview?.progress?.quizScores?.find(q => q.topicId === topic.id)?.score;
          const displayProgress = isDone ? 100 : (score ? Math.max(score, topic.progress) : topic.progress);

          return (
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
                    <span className="text-[11px] font-semibold text-slate-500">Progress:</span>
                    <span className="text-[11px] font-bold text-indigo-600">{displayProgress}%</span>
                    {isDone && <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[3]" />}
                  </div>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-slate-400" />
            </Card>
          );
        })}
      </div>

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
                <p className="text-[10px] text-slate-500">{topicDetail?.levelTitle || 'Level 1: Web Basics'}</p>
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
                    <Upload className="w-8 h-8 text-indigo-600 mx-auto" />
                    <span className="font-bold text-slate-800 block">Upload School Notes / Slides</span>
                    <span className="text-[10px] text-slate-500 block">Supports PDF, DOCX, TXT, PPTX</span>
                    <input
                      type="file"
                      accept=".pdf,.docx,.txt,.pptx"
                      onChange={(e) => setUploadFile(e.target.files[0])}
                      className="text-xs file:mr-2 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:bg-indigo-50 file:text-indigo-700"
                    />
                    <Button type="submit" size="sm" loading={uploading} disabled={!uploadFile} fullWidth>
                      Parse & Generate AI Breakdown
                    </Button>
                  </form>

                  {uploadResult && (
                    <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl space-y-2 text-emerald-950">
                      <span className="font-bold block">✓ {uploadResult.filename} Processed</span>
                      <p className="whitespace-pre-line text-[11px]">{uploadResult.aiExplanation}</p>
                    </div>
                  )}
                </div>
              )}

              {topicTab === 'videos' && (
                <div className="space-y-2.5">
                  {(topicDetail?.videos || []).map((v, idx) => (
                    <a
                      key={idx}
                      href={v.videoUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="flex items-center gap-3 p-2 bg-slate-50 hover:bg-indigo-50 rounded-xl border border-slate-200 transition"
                    >
                      <div className="w-14 h-10 rounded-lg overflow-hidden bg-slate-800 shrink-0 relative">
                        <img src={v.thumbnail} alt={v.title} className="w-full h-full object-cover opacity-80" />
                        <PlayCircle className="w-4 h-4 text-white absolute inset-0 m-auto" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="font-bold text-slate-800 truncate text-[11px]">{v.title}</h4>
                        <p className="text-[10px] text-slate-500">{v.channel} • {v.duration}</p>
                      </div>
                    </a>
                  ))}
                </div>
              )}

              {topicTab === 'practice' && (
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-800">Hands-on Practice Exercises</h4>
                  <ul className="space-y-2">
                    {(topicDetail?.practiceQuestions || []).map((q, idx) => (
                      <li key={idx} className="p-2.5 bg-slate-50 rounded-xl border border-slate-100 text-slate-700">
                        {idx + 1}. {q}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {topicTab === 'quiz' && (
                <div className="space-y-3">
                  {!quizResult ? (
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-slate-600 font-semibold">
                        <span>3-Question Adaptive Quiz</span>
                        <span>Pass: ≥60%</span>
                      </div>
                      {(topicDetail?.quiz || []).map((q, qIdx) => (
                        <div key={qIdx} className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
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
