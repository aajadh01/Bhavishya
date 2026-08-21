import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  Sparkles,
  MapPin,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
  Scale,
  Target,
  Award,
  ChevronRight,
  Info,
  SlidersHorizontal,
  X,
  TrendingUp,
  ShieldCheck,
  Building,
  ArrowRight
} from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';
import { CircularProgress } from '../components/common/CircularProgress';

export const AICollegeFinder = () => {
  const navigate = useNavigate();
  const { journey } = useJourney();

  const [hasDiscovered, setHasDiscovered] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [locationPref, setLocationPref] = useState('all_india');

  // "What If?" exploration state
  const [selectedWhatIfCareer, setSelectedWhatIfCareer] = useState('');
  const [isWhatIfActive, setIsWhatIfActive] = useState(false);

  // College comparison state (up to 4)
  const [compareIds, setCompareIds] = useState([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [comparisonData, setComparisonData] = useState(null);
  const [loadingCompare, setLoadingCompare] = useState(false);

  // Target details modal
  const [activeTargetCollege, setActiveTargetCollege] = useState(null);

  const analysisStepsList = [
    'Analyzing your career trajectory & skills...',
    'Understanding your education pathway...',
    'Finding suitable degree courses...',
    'Searching accredited Indian colleges...',
    'Checking verified previous cutoff data...',
    'Comparing with your academic & aptitude profile...',
    'Preparing your personalized college ranking...'
  ];

  const careerOptions = [
    { id: 'data-scientist-ai', title: 'AI & Data Scientist' },
    { id: 'web-developer', title: 'Web Developer' },
    { id: 'ui-ux-designer', title: 'UI/UX Designer' },
    { id: 'digital-media-creator', title: 'Photographer / Digital Media Specialist' },
    { id: 'game-developer', title: 'Game Developer' },
    { id: 'software-developer', title: 'Software Developer' },
    { id: 'sports-technologist', title: 'Sports Technology & Analytics' },
    { id: 'biomedical-engineer', title: 'Biomedical & Healthcare Engineer' }
  ];

  const fetchRecommendations = async (loc = locationPref, career = null) => {
    try {
      setLoading(true);
      let res;
      if (career) {
        res = await api.post('/colleges/what-if', {
          alternativeCareerId: career,
          locationPreference: loc
        });
      } else {
        res = await api.post('/colleges/recommend', {
          locationPreference: loc
        });
      }

      if (res.data.success) {
        setData(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching colleges:', err);
    } finally {
      setLoading(false);
    }
  };

  const startAIDiscovery = async () => {
    setAnalyzing(true);
    setAnalysisStep(0);

    for (let i = 0; i < analysisStepsList.length; i++) {
      setAnalysisStep(i);
      await new Promise(resolve => setTimeout(resolve, 380));
    }

    await fetchRecommendations(locationPref);
    setAnalyzing(false);
    setHasDiscovered(true);
  };

  const handleLocationChange = (newLoc) => {
    setLocationPref(newLoc);
    if (hasDiscovered) {
      fetchRecommendations(newLoc, isWhatIfActive ? selectedWhatIfCareer : null);
    }
  };

  const handleWhatIfChange = (careerId) => {
    if (!careerId) {
      setIsWhatIfActive(false);
      setSelectedWhatIfCareer('');
      fetchRecommendations(locationPref, null);
    } else {
      setIsWhatIfActive(true);
      setSelectedWhatIfCareer(careerId);
      fetchRecommendations(locationPref, careerId);
    }
  };

  const toggleCompare = (collegeId) => {
    setCompareIds(prev => {
      if (prev.includes(collegeId)) {
        return prev.filter(id => id !== collegeId);
      }
      if (prev.length >= 4) {
        alert('You can compare up to 4 colleges at a time.');
        return prev;
      }
      return [...prev, collegeId];
    });
  };

  const handleOpenComparison = async () => {
    if (compareIds.length < 2) {
      alert('Please select at least 2 colleges to compare.');
      return;
    }
    setShowCompareModal(true);
    setLoadingCompare(true);
    try {
      const res = await api.post('/colleges/compare', {
        collegeIds: compareIds,
        careerId: isWhatIfActive ? selectedWhatIfCareer : null
      });
      if (res.data.success) {
        setComparisonData(res.data.data);
      }
    } catch (err) {
      console.error('Comparison error:', err);
    } finally {
      setLoadingCompare(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-indigo-600 to-purple-600 text-white flex items-center justify-center shadow-md">
            <GraduationCap className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-slate-800 font-heading tracking-tight">
              AI College Finder
            </h1>
            <p className="text-[11px] text-slate-500 font-medium">
              Personalized Degree & College Recommendations
            </p>
          </div>
        </div>
        <Badge variant="purple">🎓 Next Step</Badge>
      </div>

      {/* STAGE 1: INITIAL DISCOVERY TRIGGER */}
      {!hasDiscovered && !analyzing && (
        <Card className="p-6 text-center space-y-4 border-indigo-200 bg-gradient-to-b from-indigo-50/60 via-white to-purple-50/30">
          <div className="w-16 h-16 rounded-3xl bg-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-200">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>

          <div className="space-y-1.5 max-w-sm mx-auto">
            <h2 className="text-base font-extrabold text-slate-900 font-heading">
              Let Bhavishya Find Colleges For You
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Instead of browsing hundreds of generic colleges, Bhavishya’s AI analyzes your class, aptitude scores, selected career, and interests to find your ideal courses and verified cutoffs.
            </p>
          </div>

          {/* Signals Preview */}
          <div className="p-3 bg-white rounded-2xl border border-slate-200 grid grid-cols-2 gap-2 text-left text-xs">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Analyzed Career</span>
              <span className="font-extrabold text-slate-800">
                {careerOptions.find(c => c.id === journey.selectedCareerId)?.title || 'Target Career'}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Profile Signals</span>
              <span className="font-bold text-indigo-600">Aptitude, Challenge & Stream</span>
            </div>
          </div>

          <Button
            fullWidth
            onClick={startAIDiscovery}
            icon={Sparkles}
            className="py-3.5 text-sm font-extrabold shadow-lg shadow-indigo-200"
          >
            Let Bhavishya Find Colleges For Me
          </Button>
        </Card>
      )}

      {/* STAGE 2: AI SCANNING ANIMATION */}
      {analyzing && (
        <Card className="p-8 text-center space-y-5 border-indigo-200 bg-white shadow-xl">
          <div className="relative w-20 h-20 mx-auto flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-indigo-200 border-t-indigo-600 animate-spin"></div>
            <GraduationCap className="w-8 h-8 text-indigo-600" />
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-800 font-heading">
              AI Analyzing Your Profile & College Fit
            </h3>
            <p className="text-xs font-bold text-indigo-600 min-h-[20px] transition-all duration-300">
              {analysisStepsList[analysisStep]}
            </p>
          </div>

          <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
            <div
              className="bg-indigo-600 h-full rounded-full transition-all duration-300"
              style={{ width: `${Math.round(((analysisStep + 1) / analysisStepsList.length) * 100)}%` }}
            />
          </div>
        </Card>
      )}

      {/* STAGE 3: PERSONALIZED RESULTS VIEW */}
      {hasDiscovered && data && !analyzing && (
        <div className="space-y-4">
          {/* Controls Bar: Location Preference + What If Explorer */}
          <Card className="p-3 space-y-3 border-slate-200">
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2 text-xs">
              {/* Location Filter */}
              <div className="flex items-center gap-1.5 flex-1">
                <MapPin className="w-4 h-4 text-indigo-600 shrink-0" />
                <span className="font-bold text-slate-700 whitespace-nowrap">Location:</span>
                <select
                  value={locationPref}
                  onChange={(e) => handleLocationChange(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-slate-800 outline-none focus:border-indigo-500 flex-1"
                >
                  <option value="all_india">🇮🇳 Anywhere in India</option>
                  <option value="my_state">📍 My State (Maharashtra)</option>
                  <option value="my_city">🏙️ My City ({data.rankedColleges?.[0]?.city || 'Local'})</option>
                </select>
              </div>

              {/* What If Dropdown */}
              <div className="flex items-center gap-1.5 flex-1">
                <RefreshCw className={`w-3.5 h-3.5 text-purple-600 shrink-0 ${isWhatIfActive ? 'animate-spin' : ''}`} />
                <span className="font-bold text-slate-700 whitespace-nowrap">What If:</span>
                <select
                  value={selectedWhatIfCareer}
                  onChange={(e) => handleWhatIfChange(e.target.value)}
                  className={`border rounded-xl px-2.5 py-1.5 text-xs font-semibold outline-none flex-1 ${
                    isWhatIfActive
                      ? 'bg-purple-50 border-purple-300 text-purple-900 font-bold'
                      : 'bg-slate-50 border-slate-200 text-slate-800'
                  }`}
                >
                  <option value="">🎯 Current: {data.careerTitle}</option>
                  {careerOptions
                    .filter(c => c.id !== data.careerId)
                    .map(c => (
                      <option key={c.id} value={c.id}>
                        🔄 Explore: {c.title}
                      </option>
                    ))}
                </select>
              </div>
            </div>

            {isWhatIfActive && (
              <div className="p-2 bg-purple-50 rounded-xl border border-purple-200 flex items-center justify-between text-[11px] text-purple-900">
                <span>
                  🔄 Exploring alternative colleges for <strong>{careerOptions.find(c => c.id === selectedWhatIfCareer)?.title}</strong> (Original recommendation preserved).
                </span>
                <button
                  type="button"
                  onClick={() => handleWhatIfChange('')}
                  className="font-bold underline text-purple-700 ml-2"
                >
                  Reset
                </button>
              </div>
            )}
          </Card>

          {/* Class-Aware Preparation Guidance */}
          {data.classGuidance && (
            <Card className="p-3.5 bg-gradient-to-r from-slate-900 to-indigo-950 text-white space-y-2">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  {data.classGuidance.phaseTitle}
                </h3>
              </div>
              <ul className="space-y-1 text-slate-300 text-[11px] leading-relaxed">
                {(data.classGuidance.actionPoints || []).map((pt, pIdx) => (
                  <li key={pIdx} className="flex items-start gap-1.5">
                    <span className="text-emerald-400 font-bold">•</span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          {/* Results Counter & Compare Trigger */}
          <div className="flex items-center justify-between px-1">
            <span className="text-xs font-extrabold text-slate-700">
              {data.totalFound} AI-Ranked Colleges for {data.careerTitle}
            </span>
            {compareIds.length >= 2 && (
              <Button
                size="sm"
                variant="purple"
                onClick={handleOpenComparison}
                icon={Scale}
                className="text-xs shadow-md animate-bounce"
              >
                Compare ({compareIds.length}/4)
              </Button>
            )}
          </div>

          {/* RANKED COLLEGE CARDS */}
          <div className="space-y-3.5">
            {data.rankedColleges?.map((college) => {
              const isSelectedForCompare = compareIds.includes(college.collegeId);
              const isTarget = college.tierCategory === 'Target';
              const isAmbitious = college.tierCategory === 'Ambitious';

              return (
                <Card
                  key={`${college.collegeId}_${college.courseName}`}
                  className="p-4 space-y-3 border-slate-200 hover:border-indigo-300 transition duration-150 shadow-sm"
                >
                  {/* Card Header: Rank Badge + Match Score */}
                  <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                    <div className="space-y-0.5">
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${
                          college.rankPosition === 1 ? 'bg-amber-100 text-amber-800 border border-amber-300' :
                          college.rankPosition === 2 ? 'bg-slate-100 text-slate-700 border border-slate-300' :
                          college.rankPosition === 3 ? 'bg-orange-100 text-orange-800 border border-orange-300' :
                          'bg-indigo-50 text-indigo-700'
                        }`}>
                          {college.rankBadge}
                        </span>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isTarget ? 'bg-emerald-100 text-emerald-800' :
                          isAmbitious ? 'bg-amber-100 text-amber-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {isTarget ? '🟢 Target' : isAmbitious ? '🟡 Ambitious' : '🔵 Safe'}
                        </span>
                      </div>

                      <h3 className="text-sm font-extrabold text-slate-900 font-heading pt-1">
                        {college.collegeName}
                      </h3>

                      <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                        <Building className="w-3 h-3 text-slate-400" />
                        <span>{college.type}</span>
                        <span>•</span>
                        <MapPin className="w-3 h-3 text-slate-400" />
                        <span>{college.city}, {college.state}</span>
                      </div>
                    </div>

                    {/* Match Score Badge */}
                    <div className="text-right shrink-0">
                      <div className="px-2.5 py-1 rounded-xl bg-indigo-600 text-white text-center shadow-sm">
                        <span className="text-[10px] uppercase font-bold block leading-none">Match</span>
                        <span className="text-sm font-black font-heading">{college.matchScore}%</span>
                      </div>
                    </div>
                  </div>

                  {/* Course & Degree Info */}
                  <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400 uppercase text-[10px] font-bold">Recommended Course</span>
                      <span className="text-[10px] font-semibold text-slate-500">{college.duration}</span>
                    </div>
                    <p className="font-extrabold text-xs text-indigo-950">
                      {college.courseName}
                    </p>
                    <div className="text-[11px] text-slate-600">
                      <strong>Admission Pathway:</strong> {college.admissionRoute}
                    </div>
                  </div>

                  {/* Previous Cutoff & Verified Source */}
                  <div className="p-2.5 bg-emerald-50/70 rounded-xl border border-emerald-200 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-emerald-900 flex items-center gap-1 text-[11px]">
                        <TrendingUp className="w-3.5 h-3.5 text-emerald-600" />
                        Previous Cutoff Benchmark ({college.cutoffYear}):
                      </span>
                      <Badge variant="emerald" size="sm">{college.cutoffYear}</Badge>
                    </div>
                    <p className="font-black text-xs text-emerald-800">
                      {college.previousCutoff}
                    </p>
                    <p className="text-[10px] text-emerald-700 font-medium">
                      <strong>Source:</strong> {college.verifiedSource}
                    </p>
                  </div>

                  {/* Why AI Recommends This College */}
                  <div className="p-3 bg-indigo-50/50 border border-indigo-100 rounded-xl space-y-1 text-xs">
                    <div className="flex items-center gap-1.5 font-bold text-indigo-900 text-[11px]">
                      <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Why Bhavishya AI Recommends It:</span>
                    </div>
                    <p className="text-slate-700 leading-relaxed text-[11px]">
                      {college.whyAIRecommends}
                    </p>
                  </div>

                  {/* Action Buttons */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setActiveTargetCollege(college)}
                      className="py-2 px-2.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-1 transition"
                    >
                      <Target className="w-3.5 h-3.5 text-indigo-600" />
                      <span>My Target</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => toggleCompare(college.collegeId)}
                      className={`py-2 px-2.5 border rounded-xl text-xs font-bold flex items-center justify-center gap-1 transition ${
                        isSelectedForCompare
                          ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                          : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'
                      }`}
                    >
                      <Scale className="w-3.5 h-3.5" />
                      <span>{isSelectedForCompare ? 'Selected ✓' : 'Compare'}</span>
                    </button>

                    <a
                      href={college.websiteUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-2.5 bg-white hover:bg-slate-50 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 flex items-center justify-center gap-1 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-slate-500" />
                      <span>Website</span>
                    </a>

                    <a
                      href={college.admissionPortalUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-2.5 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-xl text-xs font-bold text-indigo-700 flex items-center justify-center gap-1 transition"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-indigo-600" />
                      <span>Admission</span>
                    </a>
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* 🎯 MY COLLEGE TARGET MODAL */}
      {activeTargetCollege && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-3xl p-5 space-y-4 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-extrabold text-slate-800 font-heading">
                  My College Target & Gap Analysis
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveTargetCollege(null)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-1">
              <h4 className="font-extrabold text-slate-900 text-sm">{activeTargetCollege.collegeName}</h4>
              <p className="text-xs text-indigo-600 font-bold">{activeTargetCollege.courseName}</p>
            </div>

            {/* Target vs Cutoff Comparison Grid */}
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Current Performance</span>
                <span className="font-extrabold text-slate-800 text-sm">
                  {activeTargetCollege.targetMetrics.currentPerformance}
                </span>
              </div>
              <div className="p-3 bg-emerald-50 rounded-2xl border border-emerald-200">
                <span className="text-[10px] text-emerald-700 font-bold uppercase block">Previous Cutoff</span>
                <span className="font-extrabold text-emerald-900 text-xs">
                  {activeTargetCollege.targetMetrics.previousCutoff}
                </span>
              </div>
              <div className="p-3 bg-indigo-50 rounded-2xl border border-indigo-200">
                <span className="text-[10px] text-indigo-700 font-bold uppercase block">Recommended Target</span>
                <span className="font-extrabold text-indigo-950 text-xs">
                  {activeTargetCollege.targetMetrics.recommendedTarget}
                </span>
              </div>
              <div className="p-3 bg-purple-50 rounded-2xl border border-purple-200">
                <span className="text-[10px] text-purple-700 font-bold uppercase block">Target Gap</span>
                <span className="font-extrabold text-purple-900 text-sm">
                  {activeTargetCollege.targetMetrics.gap} points
                </span>
              </div>
            </div>

            {/* Match Breakdown Radar / Scores */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">Match Score Breakdown:</span>
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <div className="flex justify-between">
                  <span className="text-slate-600">Career Match:</span>
                  <span className="font-bold text-indigo-600">{activeTargetCollege.scoreBreakdown.careerMatch}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Course Match:</span>
                  <span className="font-bold text-indigo-600">{activeTargetCollege.scoreBreakdown.courseMatch}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Academic Fit:</span>
                  <span className="font-bold text-indigo-600">{activeTargetCollege.scoreBreakdown.academicFit}%</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-600">Location Fit:</span>
                  <span className="font-bold text-indigo-600">{activeTargetCollege.scoreBreakdown.locationFit}%</span>
                </div>
              </div>
            </div>

            <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200 text-[10px] text-amber-900 leading-snug">
              ⚠️ <strong>Note:</strong> {activeTargetCollege.targetMetrics.disclaimer}
            </div>

            <Button fullWidth onClick={() => setActiveTargetCollege(null)}>
              Done
            </Button>
          </div>
        </div>
      )}

      {/* ⚖️ COLLEGE COMPARISON MODAL */}
      {showCompareModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
          <div className="w-full max-w-4xl bg-white rounded-3xl p-5 space-y-4 shadow-2xl max-h-[90vh] flex flex-col animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Scale className="w-5 h-5 text-indigo-600" />
                <h3 className="text-sm font-extrabold text-slate-800 font-heading">
                  AI College Side-by-Side Comparison ({comparisonData?.colleges?.length || compareIds.length} Colleges)
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowCompareModal(false)}
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {loadingCompare ? (
              <div className="p-12 text-center text-xs text-slate-500">
                <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                Comparing college parameters...
              </div>
            ) : comparisonData ? (
              <div className="overflow-x-auto flex-1 pb-2">
                <table className="w-full text-xs text-left border-collapse min-w-[500px]">
                  <thead>
                    <tr className="border-b-2 border-slate-200 bg-slate-50">
                      <th className="p-2.5 font-bold text-slate-500 uppercase text-[10px] w-36">Attribute</th>
                      {comparisonData.colleges?.map(c => (
                        <th key={c.collegeId} className="p-2.5 font-black text-indigo-950 text-xs">
                          {c.collegeName}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {comparisonData.attributes?.map(attr => (
                      <tr key={attr.key} className="hover:bg-slate-50/50">
                        <td className="p-2.5 font-bold text-slate-500 text-[11px] bg-slate-50/30">
                          {attr.label}
                        </td>
                        {comparisonData.colleges?.map(c => (
                          <td key={c.collegeId} className="p-2.5 font-semibold text-slate-800 text-[11px]">
                            {attr.format ? attr.format(c) : c[attr.key]}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : null}

            <Button fullWidth onClick={() => setShowCompareModal(false)}>
              Close Comparison
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
