import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, Mail, Lock, User, ArrowRight, Github } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useJourney } from '../context/JourneyContext';
import { Button } from '../components/common/Button';
import { Card } from '../components/common/Card';

export const Login = () => {
  const navigate = useNavigate();
  const { login, register } = useAuth();
  const { refreshJourney, getResumePath } = useJourney();

  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMsg('');
    setLoading(true);

    try {
      if (isSignUp) {
        await register(name, email, password);
        await refreshJourney();
        navigate('/profile');
      } else {
        await login(email, password);
        const j = await refreshJourney();
        const resumePath = getResumePath(j);
        navigate(resumePath);
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleDemoFill = async (type) => {
    const demoEmail = type === 'anmol' ? 'anmol@gmail.com' : 'tanuja@gmail.com';
    const demoName = type === 'anmol' ? 'Anmol Sharma' : 'Tanuja Patel';
    setName(demoName);
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
    setLoading(true);
    try {
      await login(demoEmail, 'password123');
      const j = await refreshJourney();
      const resumePath = getResumePath(j);
      navigate(resumePath);
    } catch (err) {
      setError(err.message || 'Demo login failed. You can also type credentials above.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 flex flex-col justify-center min-h-[750px]">
      {/* Brand Header with Official BHAVISHYA Logo */}
      <div className="text-center mb-6">
        <img
          src="/logo.png"
          alt="BHAVISHYA Official Logo"
          className="w-24 h-24 object-contain mx-auto mb-2 drop-shadow-sm"
        />
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight font-heading">
          BHAVISHYA
        </h1>
        <p className="text-xs font-semibold text-indigo-600 tracking-wider uppercase mt-0.5">
          Discover Today. Build Tomorrow.
        </p>
      </div>

      <Card className="shadow-lg border-slate-100">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-800 font-heading">
            {isSignUp ? 'Create Your Account' : 'Welcome Back!'}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            {isSignUp ? 'Start your AI career discovery journey' : 'Login to continue your journey'}
          </p>
        </div>

        {error && (
          <div className="p-3 mb-4 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
            {error}
          </div>
        )}

        {msg && (
          <div className="p-3 mb-4 bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs rounded-xl font-medium">
            {msg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {isSignUp && (
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Anmol Sharma"
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Email / Mobile</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="text-xs font-semibold text-slate-700">Password</label>
              {!isSignUp && (
                <button
                  type="button"
                  onClick={() => setMsg('Reset instructions sent to your email.')}
                  className="text-[11px] font-semibold text-indigo-600 hover:underline"
                >
                  Forgot Password?
                </button>
              )}
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <Button
            type="submit"
            fullWidth
            loading={loading}
            icon={ArrowRight}
            className="mt-2 py-3"
          >
            {isSignUp ? 'Create Account' : 'Login'}
          </Button>
        </form>

        <div className="relative my-4">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-200"></div>
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold text-slate-400 bg-white px-2">
            Or quick demo login
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleDemoFill('anmol')}
            className="flex items-center justify-center gap-1.5 py-2 px-2.5 border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <span className="w-2 h-2 rounded-full bg-indigo-500"></span>
            Demo (Web Dev)
          </button>
          <button
            type="button"
            onClick={() => handleDemoFill('tanuja')}
            className="flex items-center justify-center gap-1.5 py-2 px-2.5 border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-700 hover:bg-slate-50 transition"
          >
            <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
            Demo (AI & Data)
          </button>
        </div>

        <div className="text-center mt-5 text-xs text-slate-600">
          {isSignUp ? 'Already have an account? ' : 'New here? '}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            className="font-bold text-indigo-600 hover:underline"
          >
            {isSignUp ? 'Login' : 'Sign Up'}
          </button>
        </div>
      </Card>
    </div>
  );
};
