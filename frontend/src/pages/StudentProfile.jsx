import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, School, Calendar, BookOpen, MapPin, Sparkles, Check, ArrowRight } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Chip } from '../components/common/Chip';
import { Badge } from '../components/common/Badge';

const SUBJECT_OPTIONS = [
  'Science',
  'Computer Science',
  'Mathematics',
  'English',
  'Social Science',
  'Physics',
  'Chemistry',
  'Biology',
  'Economics',
  'Art & Craft'
];

const STREAM_OPTIONS = ['Science (PCM/B)', 'Commerce', 'Arts / Humanities', 'Vocational / Other'];

export const StudentProfile = () => {
  const navigate = useNavigate();
  const { advanceStage } = useJourney();

  const [fullName, setFullName] = useState('');
  const [classLevel, setClassLevel] = useState('9th Standard');
  const [schoolName, setSchoolName] = useState('');
  const [board, setBoard] = useState('CBSE');
  const [city, setCity] = useState('');
  const [dob, setDob] = useState('');
  const [favoriteSubjects, setFavoriteSubjects] = useState([]);
  const [stream, setStream] = useState('Science (PCM/B)');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await api.get('/profile');
        if (res.data.success && res.data.profile) {
          const p = res.data.profile;
          setFullName(p.fullName || 'Anmol');
          setClassLevel(p.classLevel || '9th Standard');
          setSchoolName(p.schoolName || 'ABC High School');
          setBoard(p.board || 'CBSE');
          setCity(p.city || 'Mumbai');
          setDob(p.dob || '2010-05-02');
          if (p.favoriteSubjects?.length) setFavoriteSubjects(p.favoriteSubjects);
          if (p.stream) setStream(p.stream);
        }
      } catch (err) {
        console.log('New profile initiation');
      } finally {
        setLoading(false);
      }
    };
    fetchProfile();
  }, []);

  const isSeniorClass = classLevel.includes('11') || classLevel.includes('12');

  const toggleSubject = (subject) => {
    if (favoriteSubjects.includes(subject)) {
      setFavoriteSubjects(favoriteSubjects.filter((s) => s !== subject));
    } else {
      setFavoriteSubjects([...favoriteSubjects, subject]);
    }
  };

  const handleNext = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.post('/profile', {
        fullName,
        classLevel,
        schoolName,
        board,
        city,
        dob,
        favoriteSubjects,
        stream: isSeniorClass ? stream : null
      });

      await advanceStage('discover', 'profile');
      navigate('/discover');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Top Banner with Progress Badge */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-slate-800 font-heading">Student Profile</h2>
          <p className="text-xs text-slate-500">Step 1 of 16 • General Info</p>
        </div>
        <Badge variant="emerald" icon={Check}>
          100% Profile Complete
        </Badge>
      </div>

      {/* Avatar Card */}
      <Card className="text-center py-4 bg-gradient-to-b from-indigo-50/50 to-white">
        <div className="relative inline-block mx-auto mb-2">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-400 p-1 shadow-md">
            <div className="w-full h-full rounded-full bg-white flex items-center justify-center overflow-hidden">
              <img
                src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80"
                alt="Student Avatar"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.style.display = 'none';
                }}
              />
              <div className="text-2xl font-black text-indigo-600 font-heading">
                {fullName ? fullName[0] : 'A'}
              </div>
            </div>
          </div>
          <span className="absolute bottom-0 right-0 w-5 h-5 bg-emerald-500 border-2 border-white rounded-full"></span>
        </div>
        <h3 className="text-base font-bold text-slate-800 font-heading">{fullName || 'Student Name'}</h3>
        <p className="text-xs text-slate-500">{classLevel} • {schoolName}</p>
      </Card>

      {/* Form Details */}
      <form onSubmit={handleNext} className="space-y-3.5">
        <Card className="space-y-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Student Name</label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Rahul Sharma"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Class / Standard</label>
              <select
                value={classLevel}
                onChange={(e) => setClassLevel(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
              >
                <option value="8th Standard">8th Standard</option>
                <option value="9th Standard">9th Standard</option>
                <option value="10th Standard">10th Standard</option>
                <option value="11th Standard">11th Standard</option>
                <option value="12th Standard">12th Standard</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Board</label>
              <select
                value={board}
                onChange={(e) => setBoard(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none bg-white"
              >
                <option value="CBSE">CBSE</option>
                <option value="ICSE">ICSE</option>
                <option value="State Board">State Board</option>
                <option value="IB / Cambridge">IB / Cambridge</option>
              </select>
            </div>
          </div>

          {/* Conditional Stream Selection Rule (Only for 11th & 12th) */}
          {isSeniorClass && (
            <div className="p-3 bg-indigo-50/60 rounded-xl border border-indigo-100">
              <label className="block text-xs font-bold text-indigo-900 mb-1.5">
                Academic Stream (11th & 12th)
              </label>
              <div className="flex flex-wrap gap-1.5">
                {STREAM_OPTIONS.map((st) => (
                  <Chip
                    key={st}
                    label={st}
                    selected={stream === st}
                    onClick={() => setStream(st)}
                  />
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">School Name</label>
            <input
              type="text"
              required
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              placeholder="e.g. St. Xavier's High School"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">City</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="e.g. Bengaluru"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Date of Birth</label>
              <input
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>
        </Card>

        {/* Favorite Subjects */}
        <Card>
          <label className="block text-xs font-bold text-slate-800 mb-2">
            Favorite School Subjects <span className="text-slate-400 font-normal">(Select chips)</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {SUBJECT_OPTIONS.map((subj) => (
              <Chip
                key={subj}
                label={subj}
                selected={favoriteSubjects.includes(subj)}
                onClick={() => toggleSubject(subj)}
              />
            ))}
          </div>
        </Card>

        <Button
          type="submit"
          fullWidth
          loading={saving}
          icon={ArrowRight}
          className="py-3 mt-2 shadow-lg shadow-indigo-200"
        >
          Next
        </Button>
      </form>
    </div>
  );
};
