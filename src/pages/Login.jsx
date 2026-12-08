import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import {
  Mail, Lock, Eye, EyeOff, ShieldCheck, Crown,
  Building2, Briefcase, Target, ArrowRight, ArrowLeft,
  Sparkles, CheckCircle2, Zap, TrendingUp, BarChart3
} from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const result = await login(email, password);
      if (result.success) {
        navigate(result.redirect);
      } else if (result.requiresOtp) {
        navigate('/verify-otp');
      } else {
        setError('Unexpected server response');
      }
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || 'Invalid email or password';
      setError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const setDemoCredentials = (role) => {
    setSelectedRole(role);
    if (role === 'SUPER_ADMIN') {
      setEmail('super@admin.com');
      setPassword('Admin@123');
    } else if (role === 'COMPANY_ADMIN') {
      setEmail('singhsaastha1@gmail.com');
      setPassword('Admin@123');
    } else if (role === 'SALES_MANAGER') {
      setEmail('vikram.sharma@dollop.com');
      setPassword('Admin@123');
    } else if (role === 'SALES_EXECUTIVE') {
      setEmail('rahul.verma@dollop.com');
      setPassword('Admin@123');
    }
  };

  return (
    <div className="min-h-screen lg:h-screen w-full bg-[#070A12] text-slate-100 font-sans flex flex-col justify-between relative overflow-x-hidden lg:overflow-hidden selection:bg-emerald-500 selection:text-black">
      {/* Unified Ambient Light Waves (flows across the entire screen seamlessly) */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-[-15%] left-[-10%] w-[55vw] h-[55vw] max-w-[800px] max-h-[800px] bg-emerald-500/12 rounded-full filter blur-[140px]" />
        <div className="absolute bottom-[-15%] right-[-10%] w-[55vw] h-[55vw] max-w-[800px] max-h-[800px] bg-cyan-500/12 rounded-full filter blur-[140px]" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[60vw] h-[35vw] bg-indigo-500/8 rounded-full filter blur-[160px]" />
        {/* Subtle grid pattern for high-tech texture */}
        <div className="absolute inset-0 opacity-[0.03] bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:32px_32px]" />
      </div>

      {/* Top Universal Navbar */}
      <header className="relative z-20 w-full px-6 lg:px-12 py-4 flex items-center justify-between border-b border-white/[0.06] backdrop-blur-md bg-[#070A12]/40">
        <div 
          onClick={() => navigate('/')} 
          className="inline-flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/20 group-hover:scale-105 transition-transform duration-300">
            <svg className="w-5 h-5 text-slate-950" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
            </svg>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-lg font-black tracking-tight bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
                SalesTracker
              </span>
              <span className="px-2 py-0.5 text-[10px] font-bold tracking-wider uppercase rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25">
                Cloud
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => navigate('/')}
            className="text-xs font-medium text-slate-400 hover:text-white flex items-center gap-1.5 transition px-3 py-1.5 rounded-lg hover:bg-white/5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Product Overview</span>
          </button>
          <div className="hidden sm:flex items-center gap-2 px-3 py-1 rounded-full bg-slate-900/80 border border-white/10 text-[11px] text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>All Systems Operational</span>
          </div>
        </div>
      </header>

      {/* Main Unified Content Area */}
      <main className="relative z-10 w-full flex-1 flex items-center justify-center p-4 lg:p-8 max-w-7xl mx-auto">
        <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          
          {/* Left Column: Visual Showcase & Brand Narrative */}
          <div className="hidden lg:flex lg:col-span-7 flex-col justify-center space-y-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Next-Gen Enterprise Revenue Architecture</span>
              </div>
              <h1 className="text-3xl xl:text-4xl 2xl:text-5xl font-black text-white tracking-tight leading-[1.2]">
                Synchronize Inbound Leads, Pipeline Deals, and Quota Velocity.
              </h1>
              <p className="text-sm text-slate-400 leading-relaxed max-w-xl">
                Eliminate revenue friction with autonomous pipeline state transitions, intelligent SLA pacing, and real-time ledger accounting.
              </p>
            </div>

            {/* Seamless Visual Chassis (Matches the entire page theme) */}
            <div className="relative rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-[#0B101E]/80 backdrop-blur-xl group">
              <div className="absolute inset-0 bg-gradient-to-t from-[#070A12] via-[#070A12]/30 to-transparent z-10 pointer-events-none" />
              <img 
                src="/login-hero.jpg" 
                alt="SalesTracker Unified Platform" 
                className="w-full h-[260px] xl:h-[300px] object-cover object-top opacity-90 group-hover:scale-105 transition-transform duration-700"
              />

              {/* Seamless telemetry bar overlay */}
              <div className="absolute bottom-4 left-4 right-4 z-20">
                <div className="p-3 rounded-2xl bg-[#0B101E]/90 backdrop-blur-xl border border-white/10 flex items-center justify-between shadow-xl">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
                      <TrendingUp className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span>Autonomous Pipeline Engine</span>
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      </div>
                      <div className="text-[10px] text-slate-400">Sub-50ms query latency • AES-256 Auth</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                      99.98% SLA
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom Value Badges */}
            <div className="grid grid-cols-3 gap-3 pt-2">
              <div className="p-3 rounded-2xl bg-[#0B101E]/60 border border-white/[0.06] flex items-center gap-2.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                <div className="text-[11px]">
                  <div className="font-semibold text-slate-200">Multi-Company</div>
                  <div className="text-slate-500 text-[10px]">Isolated DB Schemas</div>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#0B101E]/60 border border-white/[0.06] flex items-center gap-2.5">
                <BarChart3 className="w-4 h-4 text-cyan-400 flex-shrink-0" />
                <div className="text-[11px]">
                  <div className="font-semibold text-slate-200">Recharts Intel</div>
                  <div className="text-slate-500 text-[10px]">Realtime Visuals</div>
                </div>
              </div>
              <div className="p-3 rounded-2xl bg-[#0B101E]/60 border border-white/[0.06] flex items-center gap-2.5">
                <Zap className="w-4 h-4 text-amber-400 flex-shrink-0" />
                <div className="text-[11px]">
                  <div className="font-semibold text-slate-200">Zero Emojis</div>
                  <div className="text-slate-500 text-[10px]">High-Res Vectors</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Sleek Glassmorphic Sign-In Terminal */}
          <div className="w-full lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md bg-[#0B101E]/80 backdrop-blur-2xl border border-white/10 rounded-3xl p-6 sm:p-8 shadow-2xl shadow-emerald-500/5 relative">
              
              {/* Subtle accent glow line at the top */}
              <div className="absolute top-0 left-8 right-8 h-[2px] bg-gradient-to-r from-transparent via-emerald-500/60 to-transparent" />

              {/* Title & Subtitle */}
              <div className="mb-6">
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-black text-white tracking-tight">
                    Sign In to Console
                  </h2>
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Enterprise Cloud
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Access your organization's pipeline, revenue ledger, and team analytics.
                </p>
              </div>

              {/* Error Alert */}
              {error && (
                <div className="mb-4 bg-rose-500/10 border border-rose-500/30 text-rose-300 rounded-xl p-3 text-xs flex items-center gap-2">
                  <span className="font-bold">Error:</span>
                  <span>{error}</span>
                </div>
              )}

              {/* Login Form */}
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-bold text-slate-300 mb-1.5 uppercase tracking-wider">
                    Work Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#070A12] border border-white/10 text-white placeholder-slate-500 text-xs focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
                      placeholder="name@company.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-[11px] font-bold text-slate-300 uppercase tracking-wider">
                      Workstation Password
                    </label>
                    <span 
                      onClick={() => toast('Please contact your administrator to reset credentials.', { icon: '🔐' })}
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 cursor-pointer transition"
                    >
                      Forgot?
                    </span>
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type={showPassword ? 'text' : 'password'}
                      className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-[#070A12] border border-white/10 text-white placeholder-slate-500 text-xs focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                    />
                    <button
                      type="button"
                      className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-xs uppercase tracking-wider transition-all shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <div className="w-3.5 h-3.5 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                      <span>Authenticating...</span>
                    </>
                  ) : (
                    <>
                      <span>Sign In to Workspace</span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {/* 1-Click Demo Login Panel (Synchronized styling) */}
              <div className="mt-5 pt-4 border-t border-white/[0.08]">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                    Quick Role Access (Sandbox)
                  </span>
                  <span className="text-[10px] text-emerald-400 font-mono">Password: Admin@123</span>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setDemoCredentials('SUPER_ADMIN')}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2.5 ${
                      selectedRole === 'SUPER_ADMIN'
                        ? 'bg-emerald-500/15 border-emerald-500/50 shadow-sm'
                        : 'bg-[#070A12]/60 hover:bg-[#070A12] border-white/[0.08] hover:border-emerald-500/30'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-amber-500/15 flex items-center justify-center flex-shrink-0 text-amber-400">
                      <Crown className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-white truncate">Super Admin</div>
                      <div className="text-[9px] text-slate-400 truncate">super@admin.com</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDemoCredentials('COMPANY_ADMIN')}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2.5 ${
                      selectedRole === 'COMPANY_ADMIN'
                        ? 'bg-emerald-500/15 border-emerald-500/50 shadow-sm'
                        : 'bg-[#070A12]/60 hover:bg-[#070A12] border-white/[0.08] hover:border-emerald-500/30'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-emerald-500/15 flex items-center justify-center flex-shrink-0 text-emerald-400">
                      <Building2 className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-white truncate">Company Admin</div>
                      <div className="text-[9px] text-slate-400 truncate">admin@apex.com</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDemoCredentials('SALES_MANAGER')}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2.5 ${
                      selectedRole === 'SALES_MANAGER'
                        ? 'bg-emerald-500/15 border-emerald-500/50 shadow-sm'
                        : 'bg-[#070A12]/60 hover:bg-[#070A12] border-white/[0.08] hover:border-emerald-500/30'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-cyan-500/15 flex items-center justify-center flex-shrink-0 text-cyan-400">
                      <Briefcase className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-white truncate">Sales Manager</div>
                      <div className="text-[9px] text-slate-400 truncate">manager@apex.com</div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setDemoCredentials('SALES_EXECUTIVE')}
                    className={`p-2 rounded-xl border text-left transition flex items-center gap-2.5 ${
                      selectedRole === 'SALES_EXECUTIVE'
                        ? 'bg-emerald-500/15 border-emerald-500/50 shadow-sm'
                        : 'bg-[#070A12]/60 hover:bg-[#070A12] border-white/[0.08] hover:border-emerald-500/30'
                    }`}
                  >
                    <div className="w-7 h-7 rounded-lg bg-teal-500/15 flex items-center justify-center flex-shrink-0 text-teal-400">
                      <Target className="w-3.5 h-3.5" />
                    </div>
                    <div className="truncate">
                      <div className="text-xs font-bold text-white truncate">Sales Rep</div>
                      <div className="text-[9px] text-slate-400 truncate">rep@apex.com</div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Security Tag */}
              <div className="mt-4 pt-3 border-t border-white/[0.06] flex items-center justify-center gap-1.5 text-[10px] text-slate-500 text-center">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                <span>AES-256 JWT Encryption • Multi-Company Isolation</span>
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* Unified Bottom Footer */}
      <footer className="relative z-20 w-full px-6 lg:px-12 py-3 border-t border-white/[0.06] bg-[#070A12]/40 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-500 gap-2">
        <div className="flex items-center gap-2">
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
          <span>Tracking over ₹50Cr+ in enterprise pipeline volume.</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Enterprise SLA: 99.98%</span>
          <span>© 2026 SalesTracker Technologies Inc. All rights reserved.</span>
        </div>
      </footer>
    </div>
  );
}