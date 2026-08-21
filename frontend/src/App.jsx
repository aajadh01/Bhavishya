import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { JourneyProvider, useJourney } from './context/JourneyContext';
import { AppShell } from './components/layout/AppShell';

import { Login } from './pages/Login';
import { StudentProfile } from './pages/StudentProfile';
import { DiscoverYourself } from './pages/DiscoverYourself';
import { Assessment } from './pages/Assessment';
import { AIChallenge } from './pages/AIChallenge';
import { AIAnalysis } from './pages/AIAnalysis';
import { CareerMatches } from './pages/CareerMatches';
import { WhyThisCareer } from './pages/WhyThisCareer';
import { CareerExplorer } from './pages/CareerExplorer';
import { CareerComparison } from './pages/CareerComparison';
import { SkillGapAnalysis } from './pages/SkillGapAnalysis';
import { PersonalizedRoadmap } from './pages/PersonalizedRoadmap';
import { LearningDecision } from './pages/LearningDecision';
import { AIMentor } from './pages/AIMentor';
import { LearningDashboard } from './pages/LearningDashboard';
import { ProgressTracking } from './pages/ProgressTracking';
import { Reassessment } from './pages/Reassessment';
import { ReportPage } from './pages/ReportPage';
import { AICollegeFinder } from './pages/AICollegeFinder';

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100">
        <div className="w-8 h-8 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const RootRedirect = () => {
  const { user, loading } = useAuth();
  const { getResumePath } = useJourney();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={getResumePath()} replace />;
};

function App() {
  return (
    <AuthProvider>
      <JourneyProvider>
        <Router>
          <AppShell>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Login />} />

              {/* Protected Journey Routes */}
              <Route
                path="/"
                element={<RootRedirect />}
              />
              <Route
                path="/profile"
                element={
                  <ProtectedRoute>
                    <StudentProfile />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/discover"
                element={
                  <ProtectedRoute>
                    <DiscoverYourself />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/assessment"
                element={
                  <ProtectedRoute>
                    <Assessment />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/challenge"
                element={
                  <ProtectedRoute>
                    <AIChallenge />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/analysis"
                element={
                  <ProtectedRoute>
                    <AIAnalysis />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/careers"
                element={
                  <ProtectedRoute>
                    <CareerMatches />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/why-career"
                element={
                  <ProtectedRoute>
                    <WhyThisCareer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/explorer"
                element={
                  <ProtectedRoute>
                    <CareerExplorer />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/comparison"
                element={
                  <ProtectedRoute>
                    <CareerComparison />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/skill-gap"
                element={
                  <ProtectedRoute>
                    <SkillGapAnalysis />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/roadmap"
                element={
                  <ProtectedRoute>
                    <PersonalizedRoadmap />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/decision"
                element={
                  <ProtectedRoute>
                    <LearningDecision />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/mentor"
                element={
                  <ProtectedRoute>
                    <AIMentor />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/learning"
                element={
                  <ProtectedRoute>
                    <LearningDashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/progress"
                element={
                  <ProtectedRoute>
                    <ProgressTracking />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/reassessment"
                element={
                  <ProtectedRoute>
                    <Reassessment />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/report"
                element={
                  <ProtectedRoute>
                    <ReportPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/college-finder"
                element={
                  <ProtectedRoute>
                    <AICollegeFinder />
                  </ProtectedRoute>
                }
              />

              {/* Catch all fallback */}
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AppShell>
        </Router>
      </JourneyProvider>
    </AuthProvider>
  );
}

export default App;
