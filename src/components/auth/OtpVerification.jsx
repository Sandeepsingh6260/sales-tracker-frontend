import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { KeyRound, Zap, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function OtpVerification() {
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const { verifyOtp, otpEmail } = useAuth();
  const navigate = useNavigate();

  const [debugCode, setDebugCode] = useState('');

  useEffect(() => {
    if (!otpEmail) {
      navigate('/login');
    }
    const savedDebug = localStorage.getItem('debugOtp');
    if (savedDebug) {
      setDebugCode(savedDebug);
      setOtp(savedDebug);
    }
  }, [otpEmail, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!otp || otp.trim().length !== 6) {
      toast.error('Please enter a valid 6-digit OTP');
      return;
    }

    setLoading(true);
    try {
      await verifyOtp(otpEmail, otp.trim());
      localStorage.removeItem('debugOtp');
      navigate('/company/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.error || 'Invalid or expired OTP code');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080C14] p-4 relative overflow-hidden font-sans">
      {/* Ambient Glows */}
      <div className="absolute top-1/4 -left-20 w-96 h-96 bg-emerald-500/15 rounded-full filter blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-cyan-500/15 rounded-full filter blur-[120px] pointer-events-none" />

      <div className="relative w-full max-w-md z-10 animate-fade-in">
        <div className="bg-[#0D1322] rounded-3xl p-8 border border-white/10 shadow-2xl shadow-emerald-500/5">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-400 via-teal-500 to-cyan-500 mb-3 shadow-lg shadow-emerald-500/20 text-slate-950">
              <KeyRound className="w-7 h-7" />
            </div>
            <h2 className="text-2xl font-extrabold text-white tracking-tight">Two-Factor Authentication</h2>
            <p className="text-xs text-slate-400 mt-2">
              Enter the 6-digit verification code dispatched for <span className="text-emerald-400 font-semibold">{otpEmail}</span>
            </p>
            {debugCode && (
              <div 
                onClick={() => setOtp(debugCode)}
                className="mt-3 cursor-pointer p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs flex items-center justify-center gap-2 hover:bg-emerald-500/20 transition"
              >
                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                <span>Auto-fill sandbox OTP:</span>
                <span className="font-mono font-bold tracking-widest text-white px-2 py-0.5 rounded bg-black/50 border border-emerald-500/30">{debugCode}</span>
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <input
                type="text"
                maxLength={6}
                autoFocus
                placeholder="------"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                className="w-full px-4 py-3.5 rounded-xl bg-[#080C14] border border-white/10 text-white text-center text-3xl tracking-[0.4em] font-tabular focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none transition"
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6}
              className="w-full py-3.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl text-sm transition-all shadow-lg shadow-emerald-500/20 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" />
              {loading ? 'Verifying Code...' : 'Verify & Launch Workspace'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => navigate('/login')}
              className="text-xs text-slate-400 hover:text-emerald-400 transition flex items-center gap-1.5 mx-auto"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Sign In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}