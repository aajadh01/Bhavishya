import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gamepad2, Globe, Sparkles, Camera, Heart, Plus, ArrowRight, Activity, Laptop } from 'lucide-react';
import api from '../api/client';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';
import { Chip } from '../components/common/Chip';
import { Badge } from '../components/common/Badge';

const PRESET_HOBBIES = ['Gaming', 'Volleyball', 'Coding', 'Photography', 'Cricket', 'Chess', 'Robotics', 'Music', 'Drawing'];
const PRESET_INTERESTS = ['Making Websites', 'Artificial Intelligence', 'App Development', 'Game Design', 'Astronomy', 'Sports Analytics', 'Digital Marketing'];
const PRESET_THINGS_YOU_LIKE = ['Building Projects', 'Photography', 'Competitive Gaming', 'Solving Puzzles', 'Outdoor Sports', 'Visual Designing'];

export const DiscoverYourself = () => {
  const navigate = useNavigate();
  const { advanceStage } = useJourney();

  const [hobbies, setHobbies] = useState([]);
  const [customHobby, setCustomHobby] = useState('');
  const [interests, setInterests] = useState([]);
  const [thingsYouEnjoy, setThingsYouEnjoy] = useState([]);
  const [workPreferences, setWorkPreferences] = useState({
    workStyle: '',
    thinkingStyle: '',
    practicalTheory: '',
    workType: ''
  });
  const [aboutMe, setAboutMe] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const fetchDiscover = async () => {
      try {
        const res = await api.get('/discover');
        if (res.data.success && res.data.discover) {
          const d = res.data.discover;
          if (d.hobbies?.length) setHobbies(d.hobbies);
          if (d.interests?.length) setInterests(d.interests);
          if (d.thingsYouEnjoy?.length) setThingsYouEnjoy(d.thingsYouEnjoy);
          if (d.workPreferences) setWorkPreferences(d.workPreferences);
          if (d.aboutMe) setAboutMe(d.aboutMe);
        }
      } catch (err) {
        console.log('Discover init');
      }
    };
    fetchDiscover();
  }, []);

  const addCustomHobby = () => {
    if (customHobby.trim() && !hobbies.includes(customHobby.trim())) {
      setHobbies([...hobbies, customHobby.trim()]);
      setCustomHobby('');
    }
  };

  const toggleHobby = (h) => {
    if (hobbies.includes(h)) {
      setHobbies(hobbies.filter(item => item !== h));
    } else {
      setHobbies([...hobbies, h]);
    }
  };

  const toggleInterest = (i) => {
    if (interests.includes(i)) {
      setInterests(interests.filter(item => item !== i));
    } else {
      setInterests([...interests, i]);
    }
  };

  const toggleEnjoyment = (t) => {
    if (thingsYouEnjoy.includes(t)) {
      setThingsYouEnjoy(thingsYouEnjoy.filter(item => item !== t));
    } else {
      setThingsYouEnjoy([...thingsYouEnjoy, t]);
    }
  };

  const handleNext = async (e) => {
    e.preventDefault();
    if (hobbies.length === 0) {
      alert('Please choose or enter at least one hobby.');
      return;
    }
    setSaving(true);
    try {
      await api.post('/discover', {
        hobbies,
        interests,
        thingsYouEnjoy,
        workPreferences,
        aboutMe
      });

      await advanceStage('assessment', 'discover');
      navigate('/assessment');
    } catch (err) {
      alert(err.response?.data?.message || 'Error saving details');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-4">
      {/* Header */}
      <div>
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-800 font-heading">Tell us about yourself</h2>
          <Badge variant="purple">Step 2 of 16</Badge>
        </div>
        <p className="text-xs text-slate-500 mt-0.5">Let's discover your unique interests and passions</p>
      </div>

      {/* 4 Major Cards matching visual reference */}
      <div className="space-y-3">
        {/* Card 1: Hobbies */}
        <Card className="space-y-2.5">
          <div className="flex items-center gap-2 text-indigo-700">
            <div className="p-1.5 rounded-lg bg-indigo-50">
              <Gamepad2 className="w-4 h-4 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800">Your Hobbies</h3>
              <p className="text-[11px] text-slate-500">Selected: {hobbies.join(', ') || 'None'}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {PRESET_HOBBIES.map((h) => (
              <Chip
                key={h}
                label={h}
                selected={hobbies.includes(h)}
                onClick={() => toggleHobby(h)}
              />
            ))}
            {hobbies.filter(h => !PRESET_HOBBIES.includes(h)).map(ch => (
              <Chip
                key={ch}
                label={ch}
                selected={true}
                onRemove={() => toggleHobby(ch)}
              />
            ))}
          </div>

          {/* Custom hobby entry */}
          <div className="flex gap-1.5 pt-1">
            <input
              type="text"
              value={customHobby}
              onChange={(e) => setCustomHobby(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomHobby())}
              placeholder="Add custom hobby..."
              className="flex-1 px-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
            <Button size="sm" onClick={addCustomHobby} icon={Plus}>
              Add
            </Button>
          </div>
        </Card>

        {/* Card 2: Interested in */}
        <Card className="space-y-2">
          <div className="flex items-center gap-2 text-blue-700">
            <div className="p-1.5 rounded-lg bg-blue-50">
              <Globe className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800">Interested In</h3>
              <p className="text-[11px] text-slate-500">What tech & topics excite you?</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_INTERESTS.map((i) => (
              <Chip
                key={i}
                label={i}
                selected={interests.includes(i)}
                onClick={() => toggleInterest(i)}
              />
            ))}
          </div>
        </Card>

        {/* Card 3: Things You Like */}
        <Card className="space-y-2">
          <div className="flex items-center gap-2 text-pink-700">
            <div className="p-1.5 rounded-lg bg-pink-50">
              <Camera className="w-4 h-4 text-pink-600" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-800">Things You Like & Enjoy</h3>
              <p className="text-[11px] text-slate-500">Activities that keep you energized</p>
            </div>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PRESET_THINGS_YOU_LIKE.map((t) => (
              <Chip
                key={t}
                label={t}
                selected={thingsYouEnjoy.includes(t)}
                onClick={() => toggleEnjoyment(t)}
              />
            ))}
          </div>
        </Card>

        {/* Card 4: Work Preferences */}
        <Card className="space-y-2.5">
          <div className="flex items-center gap-2 text-emerald-700">
            <div className="p-1.5 rounded-lg bg-emerald-50">
              <Activity className="w-4 h-4 text-emerald-600" />
            </div>
            <h3 className="text-xs font-bold text-slate-800">Work Preferences</h3>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] font-semibold text-slate-500 uppercase">Work Style</span>
              <div className="flex gap-1 mt-1">
                {['Alone', 'Team'].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setWorkPreferences({ ...workPreferences, workStyle: s })}
                    className={`flex-1 py-1 px-1.5 rounded-lg text-xs font-semibold ${
                      workPreferences.workStyle === s ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-2 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-[10px] font-semibold text-slate-500 uppercase">Thinking Style</span>
              <div className="flex gap-1 mt-1">
                {['Creative', 'Analytical', 'Both'].map(s => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setWorkPreferences({ ...workPreferences, thinkingStyle: s })}
                    className={`flex-1 py-1 px-1 rounded-lg text-[10px] font-semibold ${
                      workPreferences.thinkingStyle === s ? 'bg-indigo-600 text-white' : 'bg-white text-slate-700 border'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </Card>

        {/* Card 5: About Me */}
        <Card className="space-y-1.5">
          <label className="block text-xs font-bold text-slate-800">
            About Me <span className="text-slate-400 font-normal">(Brief bio)</span>
          </label>
          <textarea
            rows="3"
            value={aboutMe}
            onChange={(e) => setAboutMe(e.target.value)}
            placeholder="Tell us what you love doing in your free time, your favorite activities, or what you are curious about..."
            className="w-full p-2.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none resize-none"
          />
        </Card>
      </div>

      <Button
        fullWidth
        onClick={handleNext}
        loading={saving}
        icon={ArrowRight}
        className="py-3 shadow-lg shadow-indigo-200"
      >
        Next
      </Button>
    </div>
  );
};
