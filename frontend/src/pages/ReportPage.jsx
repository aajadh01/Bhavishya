import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Printer, Download, Sparkles, Award, CheckCircle2, ChevronLeft, ArrowRight, Share2, GraduationCap } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Badge } from '../components/common/Badge';

export const ReportPage = () => {
  const navigate = useNavigate();
  const { journey, advanceStage } = useJourney();
  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState(null);

  const isGrowthReport = journey.learningEnrolled === true;

  useEffect(() => {
    const fetchReport = async () => {
      try {
        setLoading(true);
        const endpoint = isGrowthReport ? '/reports/growth' : '/reports/discovery';
        const res = await api.get(endpoint);
        if (res.data.success) {
          setReport(res.data);
        }
      } catch (err) {
        console.error('Report fetch error:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [isGrowthReport]);

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="p-8 text-center flex flex-col items-center justify-center min-h-[500px]">
        <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-3"></div>
        <p className="text-sm font-semibold text-slate-700">Compiling your comprehensive career report...</p>
      </div>
    );
  }

  const student = report?.student || { name: 'Anmol', classLevel: '9th Standard', school: 'ABC High School', board: 'CBSE', city: 'Mumbai' };

  return (
    <div className="p-4 space-y-4">
      {/* Action Header - Hide on print */}
      <div className="no-print flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 font-heading">
            {report?.reportType || 'BHAVISHYA Career Discovery Report'}
          </h2>
          <p className="text-xs text-slate-500">Official Student Growth Dossier</p>
        </div>
        <Button size="sm" onClick={handlePrint} icon={Printer}>
          Print / PDF
        </Button>
      </div>

      {/* Printable Report Document Card */}
      <Card className="p-5 space-y-4 border-slate-300 shadow-md printable-dossier">
        {/* Report Top Header */}
        <div className="border-b-2 border-indigo-600 pb-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img
              src="/logo.png"
              alt="BHAVISHYA Logo"
              className="w-8 h-8 object-contain"
            />
            <div>
              <h1 className="text-base font-black text-slate-900 font-heading tracking-tight">
                BHAVISHYA
              </h1>
              <p className="text-[9px] font-bold text-indigo-600 uppercase">
                AI Career Discovery & Personalized Learning Platform
              </p>
            </div>
          </div>
          <div className="text-right">
            <Badge variant="purple" size="sm">{report?.reportType}</Badge>
            <p className="text-[10px] text-slate-400 mt-0.5">{report?.generatedAt}</p>
          </div>
        </div>

        {/* Student Metadata Box */}
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 grid grid-cols-2 gap-2 text-xs">
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Student Name</span>
            <span className="font-extrabold text-slate-800">{student.name}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Class & Board</span>
            <span className="font-bold text-slate-800">{student.classLevel} ({student.board})</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">School & City</span>
            <span className="font-medium text-slate-700">{student.school}, {student.city}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[10px] uppercase font-bold">Key Interests</span>
            <span className="font-medium text-slate-700">{(report?.discover?.hobbies || ['Coding', 'Volleyball', 'Photography']).join(', ')}</span>
          </div>
        </div>

        {/* Discovery & Strengths */}
        <div className="space-y-1.5 text-xs">
          <h3 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px] text-indigo-900">
            1. Cognitive & Personality Profile
          </h3>
          <p className="text-slate-700 leading-relaxed bg-indigo-50/50 p-2.5 rounded-xl border border-indigo-100">
            Demonstrates high logical reasoning and creative problem formulation. Balances team collaboration with hands-on practical execution and interest in modern web tools.
          </p>
        </div>

        {/* Top Career Recommendations */}
        <div className="space-y-2 text-xs">
          <h3 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px] text-indigo-900">
            2. Verified Career Recommendations
          </h3>
          <div className="grid grid-cols-2 gap-2">
            {(report?.topCareerMatches || [
              { title: 'Web Developer', matchPercentage: 94 },
              { title: 'UI/UX Designer', matchPercentage: 89 },
              { title: 'Game Developer', matchPercentage: 87 },
              { title: 'Software Developer', matchPercentage: 84 }
            ]).map((c, idx) => (
              <div key={c.title || idx} className="p-2.5 bg-white border border-slate-200 rounded-xl flex items-center justify-between">
                <span className="font-bold text-slate-800 text-xs">{idx + 1}. {c.title}</span>
                <span className="font-black text-indigo-600 text-xs">{c.matchPercentage || c.afterMatch || 90}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Learning Journey Summary (if enrolled) */}
        {isGrowthReport && (
          <div className="space-y-2 text-xs border-t border-slate-100 pt-2">
            <h3 className="font-extrabold text-slate-900 uppercase tracking-wider text-[11px] text-emerald-900">
              3. Verified Learning Growth & Reassessment
            </h3>
            <div className="grid grid-cols-4 gap-1.5 text-center">
              <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100">
                <span className="text-[9px] text-emerald-800 block font-bold">Problem Solving</span>
                <span className="font-extrabold text-emerald-700 text-xs">74% ➔ 85%</span>
              </div>
              <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100">
                <span className="text-[9px] text-emerald-800 block font-bold">Logical Thinking</span>
                <span className="font-extrabold text-emerald-700 text-xs">78% ➔ 88%</span>
              </div>
              <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100">
                <span className="text-[9px] text-emerald-800 block font-bold">Digital Skills</span>
                <span className="font-extrabold text-emerald-700 text-xs">40% ➔ 65%</span>
              </div>
              <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100">
                <span className="text-[9px] text-emerald-800 block font-bold">Creativity</span>
                <span className="font-extrabold text-emerald-700 text-xs">75% ➔ 83%</span>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="pt-3 border-t border-slate-200 text-center text-[10px] text-slate-500 font-medium">
          <p>The future is not decided, it is discovered. And you are just getting started. ✨</p>
          <p className="font-bold text-indigo-600 mt-0.5">BHAVISHYA • Discover Today. Build Tomorrow.</p>
        </div>
      </Card>

      {/* Next Step: AI College Finder Banner */}
      <Card className="p-4 border-indigo-200 bg-gradient-to-r from-indigo-50/90 via-white to-purple-50/70 space-y-3 shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 font-heading">
              Next Step: Discover Your Ideal Colleges
            </h3>
            <p className="text-xs text-slate-600">
              Let Bhavishya’s AI match you with top accredited Indian colleges & verified cutoffs for your career pathway.
            </p>
          </div>
        </div>
        <Button
          fullWidth
          icon={GraduationCap}
          onClick={() => {
            advanceStage('college_finder', 'report');
            navigate('/college-finder');
          }}
          className="py-3 font-extrabold shadow-md shadow-indigo-100"
        >
          Proceed to AI College Finder
        </Button>
      </Card>
    </div>
  );
};
