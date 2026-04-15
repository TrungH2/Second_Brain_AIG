import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Brain, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function AuthPage() {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');

  const { signInWithEmail, signUpWithEmail, signInWithGoogle, signInAsPreview, isPreview } = useAuth();
  const navigate = useNavigate();

  const validateForm = (): string | null => {
    if (!email.trim()) return 'Please enter your email address.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return 'Please enter a valid email address.';
    if (!password) return 'Please enter your password.';
    if (!isLogin && password.length < 6) return 'Password must be at least 6 characters.';
    return null;
  };

  const friendlyError = (msg: string): string => {
    if (msg.includes('Invalid login credentials')) return 'Incorrect email or password. Please try again.';
    if (msg.includes('User already registered')) return 'This email is already registered. Try signing in instead.';
    if (msg.includes('Email not confirmed')) return 'Please check your email and confirm your account first.';
    if (msg.includes('rate limit') || msg.includes('429')) return 'Too many attempts. Please wait a moment and try again.';
    if (msg.includes('Network') || msg.includes('fetch')) return 'Network error. Please check your connection.';
    return msg;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      if (isLogin) {
        await signInWithEmail(email, password);
        navigate('/dashboard');
      } else {
        await signUpWithEmail(email, password);
        setSuccess('Account created! Check your email for a confirmation link.');
      }
    } catch (err) {
      setError(friendlyError((err as Error).message));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (err) {
      setError(friendlyError((err as Error).message));
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-primary relative overflow-hidden">
      {/* Background effects */}
      <div className="absolute inset-0">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-accent/3 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative z-10 w-full max-w-md px-6"
      >
        {/* Logo */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: 'spring' }}
            className="inline-flex items-center gap-3 mb-4"
          >
            <div className="w-12 h-12 rounded-lg bg-accent/10 border border-accent/20 flex items-center justify-center">
              <Brain className="w-7 h-7 text-accent" />
            </div>
            <h1 className="text-3xl font-display text-text-primary">Second Brain</h1>
          </motion.div>
          <p className="text-text-secondary text-sm flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-accent" />
            Your personal knowledge manager
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-surface border border-surface-border rounded-xl p-8 shadow-lg">
          {/* Tabs */}
          <div className="flex gap-1 bg-primary rounded-lg p-1 mb-6">
            <button
              id="tab-login"
              onClick={() => { setIsLogin(true); setError(''); setSuccess(''); }}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                isLogin
                  ? 'bg-surface text-text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Sign In
            </button>
            <button
              id="tab-register"
              onClick={() => { setIsLogin(false); setError(''); setSuccess(''); }}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-all duration-200 ${
                !isLogin
                  ? 'bg-surface text-text-primary shadow-sm'
                  : 'text-text-secondary hover:text-text-primary'
              }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-mono text-text-secondary mb-1.5 uppercase tracking-wider">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2.5 bg-primary border border-surface-border rounded-lg text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors outline-none"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-mono text-text-secondary mb-1.5 uppercase tracking-wider">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text-muted" />
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••"
                  minLength={6}
                  className="w-full pl-10 pr-4 py-2.5 bg-primary border border-surface-border rounded-lg text-text-primary text-sm placeholder:text-text-muted focus:border-accent focus:ring-1 focus:ring-accent/20 transition-colors outline-none"
                />
              </div>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            {success && (
              <motion.div
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-3 bg-green-500/10 border border-green-500/20 rounded-lg text-green-400 text-sm"
              >
                {success}
              </motion.div>
            )}

            <button
              id="btn-submit-auth"
              type="submit"
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-accent hover:bg-accent-hover text-primary font-medium rounded-lg transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-primary/30 border-t-primary rounded-full animate-spin" />
              ) : (
                <>
                  {isLogin ? 'Sign In' : 'Create Account'}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px bg-surface-border" />
            <span className="text-xs text-text-muted font-mono">OR</span>
            <div className="flex-1 h-px bg-surface-border" />
          </div>

          {/* Google OAuth */}
          <button
            id="btn-google-auth"
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-2 py-2.5 bg-primary border border-surface-border hover:border-text-muted text-text-primary rounded-lg transition-all duration-200 text-sm"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24">
              <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" />
              <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
              <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
              <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
            </svg>
            Continue with Google
          </button>

          {isPreview && (
            <>
              <div className="flex items-center gap-3 mt-4">
                <div className="flex-1 h-px bg-surface-border" />
                <span className="text-xs text-accent font-mono">PREVIEW</span>
                <div className="flex-1 h-px bg-surface-border" />
              </div>
              <button
                id="btn-demo-login"
                onClick={() => { signInAsPreview(); navigate('/dashboard'); }}
                className="w-full mt-3 flex items-center justify-center gap-2 py-2.5 bg-accent/10 border border-accent/20 text-accent hover:bg-accent/20 rounded-lg transition-all duration-200 text-sm font-medium"
              >
                <Sparkles className="w-4 h-4" />
                Try Preview Mode
              </button>
              <p className="text-center text-text-muted text-[10px] mt-2 font-mono">
                Database not configured. Notes will be stored locally.
              </p>
            </>
          )}
        </div>

        {/* Footer */}
        <p className="text-center text-text-muted text-xs mt-6 font-mono">
          Second Brain
        </p>
      </motion.div>
    </div>
  );
}
