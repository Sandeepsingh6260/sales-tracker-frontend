import React, { useState } from 'react';
import { superAdminAPI } from '../../services/api';
import toast from 'react-hot-toast';
import { Building2, User, Mail, Lock, Phone, X, ArrowRight, ArrowLeft, Check } from 'lucide-react';

export default function CreateCompanyModal({ onClose, onSuccess }) {
  const [step, setStep] = useState(1);
  const [companyData, setCompanyData] = useState({ name: '', subscriptionPlan: 'TRIAL' });
  const [adminData, setAdminData] = useState({ name: '', email: '', password: '', phone: '' });
  const [companyId, setCompanyId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const createCompany = async () => {
    if (!companyData.name.trim()) {
      setErrors({ name: 'Company name is required' });
      return;
    }
    setLoading(true);
    try {
      const res = await superAdminAPI.createCompany(companyData);
      setCompanyId(res.data.id);
      setStep(2);
      toast.success('Company created successfully! Now set up primary administrator.');
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else toast.error(err.response?.data?.error || 'Failed to create company');
    } finally {
      setLoading(false);
    }
  };

  const createAdmin = async () => {
    setLoading(true);
    try {
      await superAdminAPI.createCompanyAdmin(companyId, adminData);
      toast.success('Administrator onboarded successfully!');
      onSuccess();
      onClose();
    } catch (err) {
      if (err.response?.data?.errors) setErrors(err.response.data.errors);
      else toast.error(err.response?.data?.error || 'Failed to onboard administrator');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-[#040711]/80 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-[#0B101E] border border-slate-800/80 rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden shadow-emerald-500/5">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800/80 bg-slate-900/40">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Register New Company</h2>
              <p className="text-xs text-slate-400">Step {step} of 2 • {step === 1 ? 'Company Details' : 'Primary Admin Setup'}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Indicator */}
        <div className="grid grid-cols-2 p-1 bg-slate-900/80 border-b border-slate-800/60 text-xs">
          <div className={`py-2 text-center font-medium flex items-center justify-center gap-2 ${step === 1 ? 'text-emerald-400 bg-emerald-500/10 rounded' : 'text-slate-400'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${step === 1 ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-300'}`}>1</span>
            Company Details
          </div>
          <div className={`py-2 text-center font-medium flex items-center justify-center gap-2 ${step === 2 ? 'text-emerald-400 bg-emerald-500/10 rounded' : 'text-slate-500'}`}>
            <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${step === 2 ? 'bg-emerald-500 text-slate-950' : 'bg-slate-800 text-slate-400'}`}>2</span>
            Primary Admin
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          {step === 1 && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Company Legal Name *</label>
                <div className="relative">
                  <Building2 className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                    placeholder="e.g. Apex Dynamics Ltd."
                    value={companyData.name}
                    onChange={e => {
                      setCompanyData({...companyData, name: e.target.value});
                      if (errors.name) setErrors({...errors, name: null});
                    }}
                  />
                </div>
                {errors.name && <p className="text-rose-400 text-xs mt-1.5">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Subscription Tier</label>
                <select
                  className="w-full px-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-white text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                  value={companyData.subscriptionPlan}
                  onChange={e => setCompanyData({...companyData, subscriptionPlan: e.target.value})}
                >
                  <option value="TRIAL">TRIAL — 14-Day Full Sandbox</option>
                  <option value="BASIC">BASIC — Small Teams & Sales</option>
                  <option value="GROWTH">GROWTH — Advanced Pipeline & Analytics</option>
                  <option value="ENTERPRISE">ENTERPRISE — Dedicated Cluster & SLA</option>
                </select>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={createCompany}
                  disabled={loading}
                  className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  {loading ? 'Validating...' : 'Next: Setup Admin'}
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}

          {step === 2 && (
            <>
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Administrator Full Name *</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                    placeholder="e.g. Eleanor Vance"
                    value={adminData.name}
                    onChange={e => setAdminData({...adminData, name: e.target.value})}
                  />
                </div>
                {errors.name && <p className="text-rose-400 text-xs mt-1.5">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Work Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                    placeholder="admin@organization.com"
                    value={adminData.email}
                    onChange={e => setAdminData({...adminData, email: e.target.value})}
                  />
                </div>
                {errors.email && <p className="text-rose-400 text-xs mt-1.5">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Default Password *</label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                    placeholder="Minimum 8 characters"
                    value={adminData.password}
                    onChange={e => setAdminData({...adminData, password: e.target.value})}
                  />
                </div>
                {errors.password && <p className="text-rose-400 text-xs mt-1.5">{errors.password}</p>}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1.5 uppercase tracking-wider">Phone Number</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-900/80 border border-slate-800 rounded-xl text-white placeholder-slate-500 text-sm focus:border-emerald-500 focus:outline-none transition-colors"
                    placeholder="+1 (555) 000-0000"
                    value={adminData.phone}
                    onChange={e => setAdminData({...adminData, phone: e.target.value})}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center pt-4 border-t border-slate-800/80">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2 text-xs font-semibold text-slate-400 hover:text-white bg-slate-800/60 hover:bg-slate-800 rounded-xl transition-colors flex items-center gap-1.5"
                >
                  <ArrowLeft className="w-3.5 h-3.5" /> Back
                </button>
                <button
                  type="button"
                  onClick={createAdmin}
                  disabled={loading}
                  className="px-5 py-2 text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-xl transition-all flex items-center gap-2 shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                >
                  {loading ? 'Provisioning...' : 'Complete Provisioning'}
                  <Check className="w-3.5 h-3.5" />
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}