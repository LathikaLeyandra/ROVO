import React, { useState } from 'react';
import { api } from '../services/api';

const Login = ({ onLoginSuccess, onRegisterClick }) => {
  const [view, setView] = useState('selection'); // selection, citizen, authority
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [adminId, setAdminId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleLogin = async (e, type) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    const loginEmail = type === 'citizen' ? email : adminId;
    const loginPassword = type === 'citizen' ? password : adminPassword;

    try {
      const data = await api.auth.login(loginEmail, loginPassword);
      localStorage.setItem('token', data.access_token);
      localStorage.setItem('role', data.role);
      onLoginSuccess(data.role);
    } catch (err) {
      setError(err.message || 'Authentication Failed');
    } finally {
      setLoading(false);
    }
  };

  if (view === 'selection') {
    return (
      <main className="min-h-screen bg-[#050505] flex items-center justify-center p-6 lg:p-12 font-sans selection:bg-blue-500/30 overflow-hidden">
        <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-2 gap-8 animate-fade-in">
          
          {/* Public Portal Option */}
          <div className="group relative bg-[#0f1721] rounded-[2.5rem] border border-slate-800 p-12 overflow-hidden transition-all hover:border-blue-500/50 hover:shadow-[0_0_50px_rgba(59,130,246,0.1)] flex flex-col justify-between h-[500px]">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-9xl">public</span>
            </div>
            <div className="space-y-6 z-10">
              <div className="w-12 h-12 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-500">
                <span className="material-symbols-outlined font-black">person</span>
              </div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">Citizen<br/>Portal</h2>
              <p className="text-slate-500 text-sm font-medium max-w-xs leading-relaxed">
                Access the public interface to report traffic violations, verify evidence with AI, and track incident resolutions in real-time.
              </p>
            </div>
            <button 
              onClick={() => setView('citizen')}
              className="z-10 w-full py-5 rounded-2xl bg-white text-black font-black uppercase tracking-[0.25em] text-[11px] shadow-2xl shadow-white/5 hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-3"
            >
              Enter Public Domain
              <span className="material-symbols-outlined text-sm">arrow_forward</span>
            </button>
          </div>

          {/* Authority Portal Option */}
          <div className="group relative bg-[#1c1c1c] rounded-[2.5rem] border border-slate-800 p-12 overflow-hidden transition-all hover:border-red-500/30 hover:shadow-[0_0_50px_rgba(239,68,68,0.05)] flex flex-col justify-between h-[500px]">
            <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
              <span className="material-symbols-outlined text-9xl">shield</span>
            </div>
            <div className="space-y-6 z-10">
              <div className="w-12 h-12 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500">
                <span className="material-symbols-outlined font-black">verified_user</span>
              </div>
              <h2 className="text-3xl font-black text-white uppercase tracking-tighter leading-none">Command<br/>Center</h2>
              <p className="text-slate-400 text-sm font-medium max-w-xs leading-relaxed">
                Auth-restricted environment for verified enforcement officers and system administrators. Requires valid departmental credentials.
              </p>
            </div>
            <button 
              onClick={() => setView('authority')}
              className="z-10 w-full py-4 rounded-2xl border border-white/10 bg-white/5 text-white font-black uppercase tracking-[0.25em] text-[11px] hover:bg-white hover:text-black transition-all flex items-center justify-center gap-3"
            >
              Authorize Node
              <span className="material-symbols-outlined text-sm">lock_open</span>
            </button>
          </div>
        </div>

        <style>{`
          @keyframes fade-in { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
          .animate-fade-in { animation: fade-in 0.8s cubic-bezier(0.2, 0.8, 0.2, 1) forwards; }
        `}</style>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white font-sans overflow-x-hidden flex items-center justify-center p-6">
      <div className={`w-full max-w-4xl flex flex-col lg:flex-row bg-white rounded-[2.5rem] overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.1)] border border-slate-100 animate-fade-in`}>
        
        {/* Visual Panel */}
        <div className={`lg:w-1/2 p-12 flex flex-col justify-between transition-colors duration-700 ${view === 'citizen' ? 'bg-blue-600' : 'bg-[#1a2530]'} text-white`}>
          <button 
            onClick={() => setView('selection')}
            className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.2em] opacity-60 hover:opacity-100 transition-opacity w-fit"
          >
            <span className="material-symbols-outlined text-lg">arrow_back</span>
            Switch Access Mode
          </button>

          <div className="space-y-6">
            <h1 className="text-5xl font-black uppercase tracking-tighter leading-[0.9]">
              {view === 'citizen' ? 'Citizen' : 'Enforcement'}<br/>Login
            </h1>
            <p className="text-white/60 text-sm font-medium max-w-xs uppercase tracking-widest leading-loose">
              {view === 'citizen' 
                ? 'Securing public safety through community vigilance.' 
                : 'Centralized authority node for regional monitoring.'}
            </p>
          </div>

          <div className="flex items-center gap-4">
             <div className="w-8 h-8 rounded-full border border-white/20 flex items-center justify-center">
                <span className="material-symbols-outlined text-xs">shield</span>
             </div>
             <span className="text-[9px] font-black uppercase tracking-[0.3em] opacity-40">System_V2_Online</span>
          </div>
        </div>

        {/* Form Panel */}
        <div className="lg:w-1/2 p-12 bg-white">
          <form onSubmit={(e) => handleLogin(e, view)} className="space-y-8 h-full flex flex-col justify-center">
            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">{view === 'citizen' ? 'Email Interface' : 'Node Identity'}</label>
                <input
                  type={view === 'citizen' ? 'email' : 'text'}
                  placeholder={view === 'citizen' ? 'citizen@example.gov' : 'ADM-XXXX-XXXX'}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-slate-800 font-bold placeholder:text-slate-300 transition-all shadow-inner"
                  value={view === 'citizen' ? email : adminId}
                  onChange={(e) => view === 'citizen' ? setEmail(e.target.value) : setAdminId(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Security Key</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 outline-none transition-all text-slate-800 font-bold placeholder:text-slate-300 transition-all shadow-inner"
                  value={view === 'citizen' ? password : adminPassword}
                  onChange={(e) => view === 'citizen' ? setPassword(e.target.value) : setAdminPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 animate-shake">
                <span className="material-symbols-outlined text-red-500">warning</span>
                <p className="text-red-600 text-[10px] font-black uppercase tracking-widest">{error}</p>
              </div>
            )}

            <div className="space-y-4 pt-4">
              <button
                type="submit"
                disabled={loading}
                className={`w-full py-5 rounded-2xl font-black uppercase tracking-[0.3em] text-[11px] shadow-2xl transition-all flex items-center justify-center gap-4 ${view === 'citizen' ? 'bg-blue-600 text-white shadow-blue-500/20' : 'bg-slate-900 text-white shadow-slate-900/20'}`}
              >
                {loading ? 'Authenticating...' : 'Authorize Access'}
                {!loading && <span className="material-symbols-outlined text-sm">login</span>}
              </button>
              
              {view === 'citizen' && (
                <button
                  type="button"
                  onClick={onRegisterClick}
                  className="w-full py-4 text-slate-400 hover:text-slate-900 font-bold text-[10px] uppercase tracking-widest transition-colors"
                >
                  Create new citizen node
                </button>
              )}
            </div>
          </form>
        </div>
      </div>

       <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out forwards;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-4px); }
          75% { transform: translateX(4px); }
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </main>
  );
};

export default Login;
