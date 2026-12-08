import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Building2, Target, Zap, ShieldCheck, BarChart3, Search,
  ArrowRight, ArrowUpRight, Lock, CheckCircle2,
  TrendingUp
} from 'lucide-react';

export default function LandingPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('pipeline');

  return (
    <div className="min-h-screen salestracker-bg text-slate-100 font-sans selection:bg-emerald-500 selection:text-black relative overflow-x-hidden">
      {/* Top Ambient Glow Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1100px] h-[450px] bg-gradient-to-b from-emerald-500/15 via-cyan-500/10 to-transparent blur-[140px] pointer-events-none" />
      <div className="absolute top-1/3 -left-48 w-96 h-96 bg-emerald-600/10 rounded-full blur-[130px] pointer-events-none" />
      <div className="absolute top-2/3 -right-48 w-96 h-96 bg-cyan-600/10 rounded-full blur-[130px] pointer-events-none" />

      {/* Navigation Bar */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#080C14]/80 border-b border-white/5 transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Brand Vector Logo */}
          <div 
            onClick={() => navigate('/')} 
            className="flex items-center gap-3 cursor-pointer group"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-500 flex items-center justify-center shadow-lg shadow-emerald-500/25 group-hover:scale-105 transition">
              <svg className="w-5 h-5 text-black" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
              </svg>
            </div>
            <div>
              <span className="text-lg font-extrabold text-white tracking-tight flex items-center gap-2">
                SalesTracker <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">Cloud</span>
              </span>
              <span className="text-[10px] text-slate-400 block -mt-0.5 tracking-wide">Enterprise Revenue Operating System</span>
            </div>
          </div>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-300">
            <a href="#features" className="hover:text-emerald-400 transition">Capabilities</a>
            <a href="#preview" className="hover:text-emerald-400 transition">Live Preview</a>
            <a href="#metrics" className="hover:text-emerald-400 transition">Performance</a>
            <a href="#security" className="hover:text-emerald-400 transition">Security Architecture</a>
          </nav>

          {/* Quick Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white hover:bg-white/5 border border-white/10 transition"
            >
              Sign In
            </button>
            <button
              onClick={() => navigate('/login')}
              className="salestracker-btn-primary px-5 py-2.5 text-xs font-semibold flex items-center gap-2"
            >
              <span>Launch App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-16 px-6 text-center max-w-5xl mx-auto z-10">
        {/* Announcement Pill */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 mb-8 animate-fade-in shadow-inner">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span className="text-xs font-semibold text-emerald-400 tracking-wide">
            Enterprise Sales Operations • Autonomous Revenue System
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-white leading-[1.15] mb-6">
          Accelerate Deals with <br className="hidden sm:inline" />
          <span className="salestracker-gradient-text">Unified Revenue Intelligence</span>
        </h1>

        {/* Hero Subtitle */}
        <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed font-normal">
          From prospect qualification to closed revenue. Supercharge your sales organization with automated pipelines, dynamic monthly quota pacing, real-time STOMP telemetry, and complete company data isolation.
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-14">
          <button
            onClick={() => navigate('/login')}
            className="w-full sm:w-auto salestracker-btn-primary px-8 py-4 text-sm font-bold flex items-center justify-center gap-2.5 shadow-xl shadow-emerald-500/25"
          >
            <span>Open SalesTracker Workspace</span>
            <ArrowRight className="w-4 h-4" />
          </button>
          <a
            href="#preview"
            className="w-full sm:w-auto px-7 py-4 rounded-xl text-sm font-semibold bg-white/[0.04] hover:bg-white/[0.08] text-white border border-white/10 hover:border-emerald-500/30 transition flex items-center justify-center gap-2"
          >
            <span>Explore Live Telemetry</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>

        {/* Social Proof Badges with Lucide Icons */}
        <div className="pt-6 border-t border-white/5 flex flex-wrap items-center justify-center gap-8 text-xs text-slate-400 uppercase tracking-wider font-semibold">
          <span className="flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            SOC-2 & ISO 27001 Ready
          </span>
          <span className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            Sub-50ms Query Velocity
          </span>
          <span className="flex items-center gap-2">
            <Building2 className="w-4 h-4 text-teal-400" />
            Complete Company Data Isolation
          </span>
          <span className="flex items-center gap-2">
            <Lock className="w-4 h-4 text-emerald-400" />
            AES-256 JJWT Auth
          </span>
        </div>
      </section>

      {/* Interactive Live Dashboard Preview */}
      <section id="preview" className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        <div className="salestracker-card p-2 sm:p-4 border border-white/10 rounded-3xl shadow-2xl relative overflow-hidden group">
          {/* Glass header with window buttons */}
          <div className="px-4 py-3 bg-[#080C14]/80 rounded-2xl border border-white/5 flex flex-wrap items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-red-500/80" />
              <span className="w-3 h-3 rounded-full bg-yellow-500/80" />
              <span className="w-3 h-3 rounded-full bg-emerald-500/80" />
              <span className="ml-3 text-xs font-mono text-slate-400 hidden sm:inline">app.salestracker.io/pipeline</span>
            </div>

            <div className="flex items-center gap-1.5 bg-black/40 p-1 rounded-xl border border-white/5">
              {[
                { id: 'pipeline', label: 'CRM Pipeline' },
                { id: 'quotas', label: 'Target Pacing' },
                { id: 'team', label: 'Team Activity' }
              ].map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3 py-1 rounded-lg text-xs font-medium transition ${
                    activeTab === tab.id
                      ? 'bg-emerald-500 text-black font-semibold shadow-md'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Mock Dashboard Body */}
          <div className="p-4 sm:p-6 bg-[#080C14]/60 rounded-2xl border border-white/5 space-y-6">
            {/* 4 Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Total Revenue</div>
                <div className="text-2xl font-bold text-white font-tabular mt-1">₹4,82,50,000</div>
                <span className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
                  <TrendingUp className="w-3 h-3" /> +28.4% vs last cycle
                </span>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Active Deals</div>
                <div className="text-2xl font-bold text-cyan-400 font-tabular mt-1">142 In Flow</div>
                <span className="text-[10px] text-slate-400 mt-1 block">82% Win Velocity</span>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Target Attainment</div>
                <div className="text-2xl font-bold text-emerald-400 font-tabular mt-1">94.8%</div>
                <span className="text-[10px] text-emerald-400 font-semibold mt-1 block">Ahead of schedule</span>
              </div>
              <div className="p-4 rounded-xl bg-white/[0.03] border border-white/5">
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Active Company</div>
                <div className="text-2xl font-bold text-purple-400 font-tabular mt-1">Dollop Infotech</div>
                <span className="text-[10px] text-slate-400 mt-1 block">Enterprise Active</span>
              </div>
            </div>

            {/* Interactive Section Content */}
            {activeTab === 'pipeline' && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-fade-in">
                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-cyan-400 uppercase">
                    <span>Proposal Sent (14)</span>
                    <span>₹68.5L</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0F172A] border border-white/5 space-y-1 hover:border-cyan-500/30 transition">
                    <div className="text-xs font-semibold text-white">Fintech Cloud Expansion</div>
                    <div className="text-[11px] text-slate-400">₹18,50,000 • Decision next week</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0F172A] border border-white/5 space-y-1 hover:border-cyan-500/30 transition">
                    <div className="text-xs font-semibold text-white">Logistics IoT Tracking</div>
                    <div className="text-[11px] text-slate-400">₹12,00,000 • In review</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-amber-400 uppercase">
                    <span>Negotiation (8)</span>
                    <span>₹1.4 Cr</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0F172A] border border-white/5 space-y-1 hover:border-amber-500/30 transition">
                    <div className="text-xs font-semibold text-white">HealthCare AI Platform</div>
                    <div className="text-[11px] text-slate-400">₹45,00,000 • Final terms</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0F172A] border border-white/5 space-y-1 hover:border-amber-500/30 transition">
                    <div className="text-xs font-semibold text-white">E-Commerce Retargeting</div>
                    <div className="text-[11px] text-slate-400">₹24,00,000 • Legal clearance</div>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-white/[0.02] border border-white/5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-emerald-400 uppercase">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      Closed Won (28)
                    </span>
                    <span>₹2.7 Cr</span>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0F172A] border border-emerald-500/20 space-y-1">
                    <div className="text-xs font-semibold text-white">Global Retail ERP Suite</div>
                    <div className="text-[11px] text-emerald-400 font-semibold">₹62,00,000 • Paid & Deployed</div>
                  </div>
                  <div className="p-3 rounded-lg bg-[#0F172A] border border-emerald-500/20 space-y-1">
                    <div className="text-xs font-semibold text-white">Telecom Infrastructure SLA</div>
                    <div className="text-[11px] text-emerald-400 font-semibold">₹38,00,000 • Closed Today</div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'quotas' && (
              <div className="p-6 rounded-xl bg-white/[0.02] border border-white/5 space-y-4 animate-fade-in">
                <div className="flex justify-between items-center text-xs text-slate-400">
                  <span className="font-semibold text-white">Q3 Revenue Benchmarks Pacing</span>
                  <span className="text-emerald-400 font-semibold">Target: ₹5,00,00,000</span>
                </div>
                <div className="w-full bg-white/5 h-4 rounded-full overflow-hidden p-0.5">
                  <div className="bg-gradient-to-r from-emerald-500 to-cyan-400 h-full rounded-full transition-all duration-1000" style={{ width: '88%' }} />
                </div>
                <div className="grid grid-cols-3 text-center text-xs text-slate-300 pt-2 border-t border-white/5">
                  <div>
                    <span className="text-slate-500 block">Achieved</span>
                    <span className="text-white font-bold text-sm">₹4.4 Cr</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Current Pacing</span>
                    <span className="text-emerald-400 font-bold text-sm">114% of pace</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Remaining</span>
                    <span className="text-slate-300 font-bold text-sm">₹60 Lakhs</span>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'team' && (
              <div className="space-y-2.5 animate-fade-in">
                {[
                  { name: 'Sandeep Singh', role: 'Company Admin', action: 'Approved ₹45L Deal in Negotiation', time: '2 mins ago', color: 'bg-emerald-500' },
                  { name: 'Aastha Singh', role: 'Sales Manager', action: 'Assigned ₹15L monthly target to rep #4', time: '14 mins ago', color: 'bg-cyan-500' },
                  { name: 'Rahul Verma', role: 'Sales Executive', action: 'Converted qualified lead #108 to proposal', time: '1 hour ago', color: 'bg-purple-500' }
                ].map((act, i) => (
                  <div key={i} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg ${act.color} text-black font-bold text-xs flex items-center justify-center`}>
                        {act.name.charAt(0)}
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-white">{act.name}</span>
                        <span className="text-[11px] text-slate-400 block">{act.action}</span>
                      </div>
                    </div>
                    <span className="text-[11px] text-slate-500">{act.time}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Feature Capabilities Grid */}
      <section id="features" className="max-w-6xl mx-auto px-6 py-20 relative z-10">
        <div className="text-center mb-16">
          <span className="salestracker-badge mb-3">Enterprise Core Features</span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Built for High-Growth Sales Organizations
          </h2>
          <p className="text-sm text-slate-400 max-w-xl mx-auto mt-2">
            Every feature is architected for zero data bleed between companies, sub-second API roundtrips, and transparent sales operations.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Building2,
              title: 'Multi-Company Architecture',
              desc: 'Dedicated company boundaries ensure each organization’s sales pipelines, users, and leads are securely isolated.',
              tag: 'Isolated DB Schema'
            },
            {
              icon: Target,
              title: 'Dynamic Quotas & Pacing',
              desc: 'Assign monthly and quarterly revenue targets to individual executives. Monitor team pacing live with benchmark charts.',
              tag: 'Automated Analytics'
            },
            {
              icon: Zap,
              title: 'Live STOMP WebSockets',
              desc: 'Instant updates across clients. When a deal advances or status changes, all team dashboards sync in real-time.',
              tag: 'Zero Lag Sync'
            },
            {
              icon: ShieldCheck,
              title: '2-Factor OTP Verification',
              desc: 'Spring Security JJWT combined with dual-layer OTP token verification guarantees workspace security against unauthorized access.',
              tag: 'Enterprise Auth'
            },
            {
              icon: BarChart3,
              title: 'Unified Lead-to-Deal Engine',
              desc: 'Single-click conversions from captured lead into pipeline deal, and from closed-won deal into permanent audited sale.',
              tag: 'Deal Velocity'
            },
            {
              icon: Search,
              title: 'Comprehensive Audit Trails',
              desc: 'Full immutable compliance logs recording actor ID, company, entity mutations, and timestamps for regulatory safety.',
              tag: '100% Auditable'
            }
          ].map((feat, idx) => {
            const Icon = feat.icon;
            return (
              <div
                key={idx}
                className="salestracker-card p-6 border border-white/5 hover:border-emerald-500/30 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-5 group-hover:scale-110 transition">
                    <Icon className="w-6 h-6 text-emerald-400" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-2">{feat.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{feat.desc}</p>
                </div>
                <div className="pt-4 mt-6 border-t border-white/5">
                  <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">{feat.tag}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Metrics Banner */}
      <section id="metrics" className="max-w-6xl mx-auto px-6 py-12 relative z-10">
        <div className="salestracker-card p-8 sm:p-12 border border-emerald-500/20 rounded-3xl bg-gradient-to-r from-emerald-950/30 via-[#0D1322] to-cyan-950/30">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-white font-tabular">₹50Cr+</div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Deals Tracked</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-emerald-400 font-tabular">99.98%</div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">System Availability</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-cyan-400 font-tabular">&lt; 50ms</div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">API Response Time</div>
            </div>
            <div>
              <div className="text-3xl sm:text-4xl font-extrabold text-purple-400 font-tabular">100%</div>
              <div className="text-xs text-slate-400 mt-1 uppercase tracking-wider font-semibold">Data Segregation</div>
            </div>
          </div>
        </div>
      </section>

      {/* Final Call to Action */}
      <section className="max-w-4xl mx-auto px-6 py-20 text-center relative z-10">
        <div className="salestracker-card p-10 sm:p-14 border border-white/10 rounded-3xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
            Ready to Experience the Next-Gen Workspace?
          </h2>
          <p className="text-sm text-slate-400 max-w-lg mx-auto mb-8">
            Access your company workspace, manage leads, configure quotas, and accelerate revenue growth with SalesTracker.
          </p>

          <button
            onClick={() => navigate('/login')}
            className="salestracker-btn-primary px-9 py-4 text-sm font-bold shadow-xl flex items-center justify-center gap-2 mx-auto"
          >
            <span>Open Workspace Login</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-6 text-center text-xs text-slate-500">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <span className="font-bold text-white">SalesTracker</span>
            <span>• Enterprise Revenue Intelligence</span>
          </div>
          <div>
            Powered by Spring Boot, React & Cryptographic JJWT Security
          </div>
          <div className="flex items-center gap-4 text-slate-400">
            <button onClick={() => navigate('/login')} className="hover:text-emerald-400">Workspace Login</button>
            <span>•</span>
            <button onClick={() => navigate('/login')} className="hover:text-emerald-400">Super Admin</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
