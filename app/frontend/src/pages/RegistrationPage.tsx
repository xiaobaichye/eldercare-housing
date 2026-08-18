import { useState } from 'react';
import { Link, useNavigate, Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

export function RegistrationPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [role, setRole] = useState<'client' | 'staff'>('client');
  const [error, setError] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const { register, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  if (isAuthenticated) {
    return <Navigate to="/facilities" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError({});
    const errs: Record<string, string> = {};
    if (password.length < 8) errs.password = 'Password must be at least 8 characters.';
    if (!username.trim())
      errs.username = 'Username is required.';
    if (Object.keys(errs).length) {
      setError(errs);
      return;
    }
    setSubmitting(true);
    try {
      await register(email, password, role, username);
      navigate('/facilities');
    } catch (err: unknown) {
      const res = err && typeof err === 'object' && 'response' in err
        ? (err as { response?: { data?: Record<string, string[]> } }).response?.data
        : null;
      const errMap: Record<string, string> = {};
      if (res && typeof res === 'object') {
        for (const [k, v] of Object.entries(res)) {
          if (Array.isArray(v)) errMap[k] = v[0] ?? '';
          else if (typeof v === 'string') errMap[k] = v;
        }
      }
      if (Object.keys(errMap).length === 0) errMap.general = 'Registration failed. Please try again.';
      setError(errMap);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-50">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-2xl shadow-xl p-8 space-y-6"
      >
        <h1 className="text-2xl font-bold text-center text-slate-800">Register</h1>
        {error.general && (
          <div className="p-3 bg-red-50 text-red-700 rounded-lg text-sm">{error.general}</div>
        )}
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-slate-700 mb-2">
            Username
          </label>
          <input
            id="username"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
          {error.username && (
            <p className="mt-1 text-sm text-red-600">{error.username}</p>
          )}
        </div>
        <div>
          <label htmlFor="role" className="block text-sm font-medium text-slate-700 mb-2">
            I am a
          </label>
          <select
            id="role"
            value={role}
            onChange={(e) => setRole(e.target.value as 'client' | 'staff')}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          >
            <option value="client">Client — browsing facilities</option>
            <option value="staff">Staff — managing a facility</option>
          </select>
          {error.role && <p className="mt-1 text-sm text-red-600">{error.role}</p>}
        </div>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
          {error.email && <p className="mt-1 text-sm text-red-600">{error.email}</p>}
        </div>
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
            Password
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={8}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-teal-500"
          />
          {error.password && <p className="mt-1 text-sm text-red-600">{error.password}</p>}
          <p className="mt-1 text-xs text-slate-500">At least 8 characters, 1 uppercase, 1 lowercase, 1 digit, 1 special character.</p>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full py-3 bg-teal-600 text-white font-medium rounded-lg hover:bg-teal-700 disabled:opacity-50 transition"
        >
          {submitting ? 'Registering...' : 'Register'}
        </button>
        <p className="text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="text-teal-600 hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
