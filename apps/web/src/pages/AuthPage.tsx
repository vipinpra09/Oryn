import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Sparkles } from 'lucide-react';
import { OrynLogo } from '../components/common/OrynLogo';
import { useAuth } from '../contexts/AuthContext';
import { ApiClientError } from '../services/api';

export function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { login, register, loginAsGuest } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'register') {
        await register(name, email, password);
      } else {
        await login(email, password);
      }
      navigate('/dashboard');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Authentication failed. Please check your details.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGuestDemo = async () => {
    setError('');
    setSubmitting(true);
    try {
      await loginAsGuest();
      navigate('/dashboard');
    } catch (err) {
      setError(
        err instanceof ApiClientError
          ? err.message
          : 'Could not start guest demonstration.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-oryn-soft flex flex-col justify-center py-12 px-4 sm:px-6">
      <div className="max-w-md w-full mx-auto">
        <div className="text-center mb-8">
          <Link to="/" className="inline-block" aria-label="ORYN Home">
            <OrynLogo size="lg" />
          </Link>
          <h1 className="mt-5 text-2xl font-bold text-oryn-navy">
            {mode === 'login' ? 'Welcome back to ORYN' : 'Create your ORYN account'}
          </h1>
          <p className="mt-1.5 text-sm text-oryn-slate">
            {mode === 'login'
              ? 'Sign in to continue your adaptive learning path.'
              : 'Start mapping concepts and closing foundational gaps.'}
          </p>
        </div>

        <div className="bg-white border border-oryn-border rounded-2xl p-6 sm:p-8 shadow-sm">
          {error && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label
                  htmlFor="auth-name"
                  className="block text-sm font-medium text-oryn-navy mb-1"
                >
                  Full name
                </label>
                <input
                  id="auth-name"
                  type="text"
                  required
                  minLength={2}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Alex Rivera"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-oryn-border text-sm focus:border-oryn-blue focus:ring-2 focus:ring-blue-100 outline-none"
                />
              </div>
            )}

            <div>
              <label
                htmlFor="auth-email"
                className="block text-sm font-medium text-oryn-navy mb-1"
              >
                Email address
              </label>
              <input
                id="auth-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@university.edu"
                className="w-full px-3.5 py-2.5 rounded-lg border border-oryn-border text-sm focus:border-oryn-blue focus:ring-2 focus:ring-blue-100 outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-oryn-navy mb-1"
              >
                Password
              </label>
              <input
                id="auth-password"
                type="password"
                required
                minLength={mode === 'register' ? 8 : 1}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={mode === 'register' ? 'Minimum 8 characters' : 'Enter your password'}
                className="w-full px-3.5 py-2.5 rounded-lg border border-oryn-border text-sm focus:border-oryn-blue focus:ring-2 focus:ring-blue-100 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-oryn-blue text-white text-sm font-semibold hover:bg-blue-600 disabled:opacity-60 transition-colors"
            >
              <span>
                {submitting
                  ? 'Please wait...'
                  : mode === 'login'
                    ? 'Sign in'
                    : 'Create account'}
              </span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </form>

          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-oryn-border" />
            <span className="text-xs text-oryn-slate uppercase">or</span>
            <div className="h-px flex-1 bg-oryn-border" />
          </div>

          <button
            type="button"
            disabled={submitting}
            onClick={handleGuestDemo}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-oryn-navy text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-60 transition-colors"
          >
            <Sparkles className="w-4 h-4 text-blue-300" aria-hidden="true" />
            <span>Continue as Guest (Demonstration Mode)</span>
          </button>
          <p className="mt-2 text-xs text-center text-oryn-slate">
            Creates an isolated guest session to explore ORYN without registration.
          </p>

          <p className="mt-6 text-center text-sm text-oryn-slate">
            {mode === 'login' ? (
              <>
                New to ORYN?{' '}
                <Link to="/register" className="text-oryn-blue font-medium hover:underline">
                  Create an account
                </Link>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <Link to="/login" className="text-oryn-blue font-medium hover:underline">
                  Sign in
                </Link>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
