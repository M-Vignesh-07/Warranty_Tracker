import { useState } from 'react';
import axios from 'axios';
import { Mail, Lock, Shield, ArrowRight, LayoutDashboard, BellRing, User, UserPlus, LogIn } from 'lucide-react';

function Login({ setIsLoggedIn }) {
  const [tab, setTab] = useState('user');
  const [userMode, setUserMode] = useState('existing'); // 'existing' or 'new'

  // Login fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Signup fields
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  // Admin fields
  const [adminId, setAdminId] = useState('');
  const [pin, setPin] = useState('');

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    const payload = tab === 'admin'
      ? { email: adminId, password: pin }
      : { email, password };

    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', payload);
      if (tab === 'admin' && res.data.role !== 'admin') {
        setError('Admin access required. Please use an admin account.');
        setLoading(false);
        return;
      }

      localStorage.setItem('token', res.data.token);
      localStorage.setItem('role', res.data.role);
      axios.defaults.headers.common.Authorization = `Bearer ${res.data.token}`;
      setIsLoggedIn(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please check your credentials and try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    if (signupPassword !== confirmPassword) {
      setError('Passwords do not match.');
      setLoading(false);
      return;
    }

    if (signupPassword.length < 6) {
      setError('Password must be at least 6 characters.');
      setLoading(false);
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/auth/signup', {
        name: signupName,
        email: signupEmail,
        password: signupPassword
      });
      setSuccess('Account created successfully! Switching to login...');
      setTimeout(() => {
        setUserMode('existing');
        setEmail(signupEmail);
        setSignupName('');
        setSignupEmail('');
        setSignupPassword('');
        setConfirmPassword('');
        setSuccess('');
      }, 1500);
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%)' }}>
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[52%] relative flex-col justify-between overflow-hidden p-16" style={{
        background: 'linear-gradient(135deg, #1e40af 0%, #1e3a8a 40%, #0f172a 100%)'
      }}>
        {/* Decorative circles */}
        <div className="absolute -top-32 -left-32 w-96 h-96 rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #60a5fa, transparent)' }} />
        <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] rounded-full opacity-10" style={{ background: 'radial-gradient(circle, #818cf8, transparent)' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] rounded-full opacity-5" style={{ background: 'radial-gradient(circle, #fff, transparent)' }} />

        <div className="relative z-10 flex items-center gap-3">
          <div className="rounded-xl bg-white/10 p-2.5 backdrop-blur-sm border border-white/20">
            <Shield className="h-7 w-7 text-blue-300" />
          </div>
          <span className="text-xl font-bold tracking-tight text-white">WarrantyTracker</span>
        </div>

        <div className="relative z-10 my-auto">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-300/80">Enterprise Asset Management</p>
          <h1 className="mb-6 text-4xl font-bold leading-tight xl:text-5xl xl:leading-[1.1] text-white">
            Secure your assets,<br />never miss a warranty<br />deadline.
          </h1>
          <p className="max-w-md text-lg leading-relaxed text-blue-100/70">
            The professional SaaS solution for tracking products, managing maintenance schedules, and securely storing invoices.
          </p>

          <div className="mt-12 grid gap-5 sm:grid-cols-2">
            <div className="rounded-2xl p-5 backdrop-blur-md border border-white/10" style={{ background: 'rgba(255,255,255,0.07)' }}>
              <BellRing className="mb-3 h-6 w-6 text-blue-300" />
              <h3 className="text-sm font-semibold text-white">Proactive Alerts</h3>
              <p className="mt-1 text-xs text-blue-200/70">Get notified 7 days before warranties expire.</p>
            </div>
            <div className="rounded-2xl p-5 backdrop-blur-md border border-white/10" style={{ background: 'rgba(255,255,255,0.07)' }}>
              <LayoutDashboard className="mb-3 h-6 w-6 text-blue-300" />
              <h3 className="text-sm font-semibold text-white">Clear Dashboard</h3>
              <p className="mt-1 text-xs text-blue-200/70">Role-based access separating admins and users.</p>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-xs text-blue-300/40">
          © 2026 WarrantyTracker — Enterprise Edition
        </div>
      </div>

      {/* Right Panel - Auth Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10 lg:p-16 relative overflow-hidden">
        {/* Subtle background pattern for right side */}
        <div className="absolute inset-0" style={{
          background: 'linear-gradient(160deg, #0f172a 0%, #1a2744 30%, #162032 60%, #0f172a 100%)'
        }} />
        <div className="absolute inset-0 opacity-[0.03]" style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.3) 1px, transparent 0)',
          backgroundSize: '40px 40px'
        }} />

        {/* Mobile branding header */}
        <div className="absolute top-6 left-6 flex items-center gap-2 lg:hidden z-10">
          <Shield className="h-6 w-6 text-blue-400" />
          <span className="text-lg font-bold text-white">WarrantyTracker</span>
        </div>

        <div className="relative z-10 w-full max-w-md">
          {/* Glass card for form */}
          <div className="rounded-3xl p-8 sm:p-10 backdrop-blur-xl border border-white/10" style={{
            background: 'rgba(255,255,255,0.05)',
            boxShadow: '0 25px 50px -12px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.05)'
          }}>
            <div className="mb-8">
              <h2 className="text-2xl font-bold text-white">
                {tab === 'admin' ? 'Admin Access' : (userMode === 'new' ? 'Create Account' : 'Welcome Back')}
              </h2>
              <p className="mt-2 text-slate-400 text-sm">
                {tab === 'admin' ? 'Enter your admin credentials to continue.' : (userMode === 'new' ? 'Register a new account to get started.' : 'Log in to your account to continue.')}
              </p>
            </div>

            {/* Portal Toggle */}
            <div className="mb-6 flex rounded-xl p-1 border border-white/10" style={{ background: 'rgba(255,255,255,0.05)' }}>
              <button
                type="button"
                onClick={() => { setTab('user'); setError(''); setSuccess(''); }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  tab === 'user' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                User Portal
              </button>
              <button
                type="button"
                onClick={() => { setTab('admin'); setError(''); setSuccess(''); }}
                className={`flex-1 rounded-lg py-2.5 text-sm font-semibold transition-all ${
                  tab === 'admin' ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-400 hover:text-slate-300'
                }`}
              >
                Admin Portal
              </button>
            </div>

            {/* New/Existing User Toggle (only for user portal) */}
            {tab === 'user' && (
              <div className="mb-6 flex gap-2">
                <button
                  type="button"
                  onClick={() => { setUserMode('existing'); setError(''); setSuccess(''); }}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all border ${
                    userMode === 'existing'
                      ? 'border-blue-500/50 text-blue-400 bg-blue-500/10'
                      : 'border-white/10 text-slate-500 hover:text-slate-400 hover:border-white/20'
                  }`}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  Existing User
                </button>
                <button
                  type="button"
                  onClick={() => { setUserMode('new'); setError(''); setSuccess(''); }}
                  className={`flex-1 flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold transition-all border ${
                    userMode === 'new'
                      ? 'border-blue-500/50 text-blue-400 bg-blue-500/10'
                      : 'border-white/10 text-slate-500 hover:text-slate-400 hover:border-white/20'
                  }`}
                >
                  <UserPlus className="h-3.5 w-3.5" />
                  New User
                </button>
              </div>
            )}

            {/* Error / Success Messages */}
            {error && (
              <div className="mb-5 rounded-xl border border-red-500/30 bg-red-500/10 p-3.5 text-sm text-red-400">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-5 rounded-xl border border-green-500/30 bg-green-500/10 p-3.5 text-sm text-green-400">
                {success}
              </div>
            )}

            {/* ADMIN LOGIN FORM */}
            {tab === 'admin' && (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Admin ID / Email</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Shield className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="text"
                      required
                      value={adminId}
                      onChange={(e) => setAdminId(e.target.value)}
                      className="block w-full rounded-xl border border-white/10 py-3 pl-11 pr-4 text-white outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                      placeholder="admin@system.io"
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-sm font-medium text-slate-300">Security PIN / Password</label>
                  </div>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Lock className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="password"
                      required
                      value={pin}
                      onChange={(e) => setPin(e.target.value)}
                      className="block w-full rounded-xl border border-white/10 py-3 pl-11 pr-4 text-white outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-70 shadow-lg shadow-blue-600/30"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
                >
                  {loading ? 'Authenticating...' : 'Sign In to Admin Panel'}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>
              </form>
            )}

            {/* USER LOGIN FORM */}
            {tab === 'user' && userMode === 'existing' && (
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Email Address</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Mail className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="block w-full rounded-xl border border-white/10 py-3 pl-11 pr-4 text-white outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                      placeholder="name@company.com"
                    />
                  </div>
                </div>
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <label className="block text-sm font-medium text-slate-300">Password</label>
                    <button type="button" className="text-xs font-medium text-blue-400 hover:text-blue-300">
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Lock className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="block w-full rounded-xl border border-white/10 py-3 pl-11 pr-4 text-white outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                      placeholder="••••••••"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-70 shadow-lg shadow-blue-600/30"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
                >
                  {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
                  {!loading && <ArrowRight className="h-4 w-4" />}
                </button>

                {/* Social Logins */}
                <div className="pt-4">
                  <div className="relative">
                    <div className="absolute inset-0 flex items-center">
                      <div className="w-full border-t border-white/10"></div>
                    </div>
                    <div className="relative flex justify-center text-xs">
                      <span className="px-4 text-slate-500" style={{ background: 'transparent' }}>Or continue with</span>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <button type="button" className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white" style={{ background: 'rgba(255,255,255,0.03)' }}>
                      <svg className="h-4 w-4" viewBox="0 0 24 24">
                        <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                        <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                        <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                        <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
                      </svg>
                      Google
                    </button>
                    <button type="button" className="flex items-center justify-center gap-2 rounded-xl border border-white/10 py-2.5 text-xs font-semibold text-slate-400 transition hover:bg-white/5 hover:text-white" style={{ background: 'rgba(255,255,255,0.03)' }}>
                      <svg className="h-4 w-4 text-[#1877F2]" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.469h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.469h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                      </svg>
                      Facebook
                    </button>
                  </div>
                </div>
              </form>
            )}

            {/* USER SIGNUP FORM */}
            {tab === 'user' && userMode === 'new' && (
              <form onSubmit={handleSignup} className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Full Name</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <User className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="text"
                      required
                      value={signupName}
                      onChange={(e) => setSignupName(e.target.value)}
                      className="block w-full rounded-xl border border-white/10 py-3 pl-11 pr-4 text-white outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                      placeholder="John Doe"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Email Address</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Mail className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="email"
                      required
                      value={signupEmail}
                      onChange={(e) => setSignupEmail(e.target.value)}
                      className="block w-full rounded-xl border border-white/10 py-3 pl-11 pr-4 text-white outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                      placeholder="name@company.com"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Password</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Lock className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="password"
                      required
                      value={signupPassword}
                      onChange={(e) => setSignupPassword(e.target.value)}
                      className="block w-full rounded-xl border border-white/10 py-3 pl-11 pr-4 text-white outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">Confirm Password</label>
                  <div className="relative">
                    <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
                      <Lock className="h-4 w-4 text-slate-500" />
                    </div>
                    <input
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="block w-full rounded-xl border border-white/10 py-3 pl-11 pr-4 text-white outline-none transition-colors focus:border-blue-500 focus:ring-1 focus:ring-blue-500 placeholder-slate-500"
                      style={{ background: 'rgba(255,255,255,0.05)' }}
                      placeholder="Re-enter password"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex w-full items-center justify-center gap-2 rounded-xl py-3.5 text-sm font-bold text-white transition hover:opacity-90 disabled:opacity-70 shadow-lg shadow-blue-600/30 mt-2"
                  style={{ background: 'linear-gradient(135deg, #2563eb, #4f46e5)' }}
                >
                  {loading ? 'Creating Account...' : 'Create Account'}
                  {!loading && <UserPlus className="h-4 w-4" />}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Login;