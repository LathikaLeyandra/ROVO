import React, { useState } from 'react';
import { api } from '../services/api';

const Register = ({ onBackToLogin }) => {
  const [isCitizen, setIsCitizen] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [policeId, setPoliceId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      if (isCitizen) {
        await api.auth.register(email, password, 'user');
        setSuccess('Account provisioned successfully. You may now authorize login.');
      } else {
        await api.auth.registerAdmin({ email, password, name, police_id: policeId });
        setSuccess('Enforcement request submitted for Super Admin review.');
      }
    } catch (err) {
      setError(err.message || 'Enrollment Failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#050505] flex items-center justify-center p-6 font-sans selection:bg-blue-500/30">
      <div className="w-full max-w-5xl bg-[#0f1721] rounded-[2.5rem] border border-slate-800 shadow-[0_50px_100px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col md:flex-row animate-fade-in">
        
        {/* Left Branding Panel */}
        <div className="md:w-5/12 p-12 bg-gradient-to-br from-slate-900 to-[#0f1721] flex flex-col justify-between border-r border-slate-800">
          <div className="space-y-10">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#0f1721] shadow-lg shadow-white/10">
                <span className="material-symbols-outlined font-black">shield</span>
              </div>
              <h2 className="text-white font-bold tracking-widest text-sm uppercase">GovReport Nexus</h2>
            </div>
            
            <div className="space-y-6">
              <h3 className="text-4xl font-black text-white leading-[1.1] uppercase tracking-tighter">
                {isCitizen ? 'Citizen Hub Enrollment' : 'Authority Node Registration'}
              </h3>
              <p className="text-slate-500 text-sm font-medium leading-relaxed">
                {isCitizen 
                  ? 'Access the public portal to report infractions, track resolution status, and contribute to regional safety intelligence.' 
                  : 'Establish a new authoritative node. All enforcement credentials require manual verification by the Root Authority.'}
              </p>
            </div>

            <div className="space-y-4">
               <div className="flex items-center gap-3 text-slate-500">
                  <span className="material-symbols-outlined text-sm">verified</span>
                  <p className="text-[10px] font-bold uppercase tracking-widest">End-to-End Encryption</p>
               </div>
               <div className="flex items-center gap-3 text-slate-500">
                  <span className="material-symbols-outlined text-sm">security</span>
                  <p className="text-[10px] font-bold uppercase tracking-widest">Biometric Readiness</p>
               </div>
            </div>
          </div>

          <button 
            onClick={onBackToLogin}
            className="flex items-center gap-3 text-[10px] font-bold uppercase tracking-widest text-slate-500 hover:text-white transition-all group mt-12"
          >
            <span className="material-symbols-outlined text-lg group-hover:-translate-x-1 transition-transform">arrow_back</span>
            Return to Command Center
          </button>
        </div>

        {/* Right Form Panel */}
        <div className="flex-1 p-12 bg-[#0a1118]/50 overflow-y-auto">
          <div className="flex gap-1 bg-black/40 p-1 rounded-2xl mb-12 w-fit border border-slate-800/50">
            <button 
              onClick={() => { setIsCitizen(true); setError(''); setSuccess(''); }}
              className={`px-8 py-3 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${isCitizen ? 'bg-slate-800 text-white shadow-xl border border-slate-700' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Public
            </button>
            <button 
              onClick={() => { setIsCitizen(false); setError(''); setSuccess(''); }}
              className={`px-8 py-3 text-[10px] font-bold uppercase tracking-widest rounded-xl transition-all ${!isCitizen ? 'bg-slate-800 text-white shadow-xl border border-slate-700' : 'text-slate-500 hover:text-slate-300'}`}
            >
              Authority
            </button>
          </div>

          <form onSubmit={handleRegister} className="space-y-8">
            {!isCitizen && (
              <div className="grid grid-cols-2 gap-6 animate-fade-in">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">Officer Identity</label>
                  <input 
                    className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-700 focus:outline-none focus:border-white/20 transition-all text-sm font-bold" 
                    placeholder="E.g. Officer Miller" 
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">Badge / Police ID</label>
                  <input 
                    className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-700 focus:outline-none focus:border-white/20 transition-all text-sm font-mono font-bold uppercase tracking-widest" 
                    placeholder="POL-00000" 
                    value={policeId}
                    onChange={(e) => setPoliceId(e.target.value)}
                    required 
                  />
                </div>
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">Secure Email Interface</label>
              <input 
                className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-700 focus:outline-none focus:border-white/20 transition-all text-sm font-bold" 
                placeholder="operator@nexus.gov" 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-600 uppercase tracking-widest ml-1">Security Key</label>
              <input 
                className="w-full px-5 py-4 bg-slate-900 border border-slate-800 rounded-xl text-white placeholder:text-slate-700 focus:outline-none focus:border-white/20 transition-all text-sm tracking-widest shadow-inner font-black" 
                placeholder="••••••••••••" 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required 
              />
            </div>

            <div className="pt-4 space-y-6">
              {error && (
                <div className="bg-red-900/10 border border-red-900/20 p-4 rounded-xl flex items-center gap-4 animate-fade-in">
                  <span className="material-symbols-outlined text-red-500 font-black">warning</span>
                  <p className="text-red-500 text-[10px] font-bold uppercase tracking-widest">{error}</p>
                </div>
              )}
              
              {success && (
                <div className="bg-green-900/10 border border-green-900/20 p-4 rounded-xl flex items-center gap-4 animate-fade-in shadow-[0_0_20px_rgba(34,197,94,0.1)]">
                  <span className="material-symbols-outlined text-green-500 font-black">verified</span>
                  <p className="text-green-500 text-[10px] font-bold uppercase tracking-widest">{success}</p>
                </div>
              )}

              <button 
                className="w-full py-5 rounded-2xl bg-white text-black font-black uppercase tracking-[0.25em] text-[11px] shadow-2xl shadow-white/5 hover:scale-[1.01] active:scale-[0.98] transition-all disabled:opacity-50" 
                type="submit"
                disabled={loading}
              >
                {loading ? 'Processing Protocol...' : (isCitizen ? 'Provision Citizen Account' : 'Request Authority Credentials')}
              </button>
            </div>
          </form>
        </div>
      </div>
      
      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s cubic-bezier(0.2, 0.8, 0.2, 1) forwards;
        }
      `}</style>
    </main>
  );
};

export default Register;
