import React from 'react';

const SuperAdminLayout = ({ children, handleLogout, onNavigate, currentView }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-[#0a0a0a] text-slate-100 font-sans selection:bg-red-500/30">
      {/* Left Sidebar */}
      <aside className="w-72 flex-shrink-0 bg-[#0c0c0c] border-r border-white/5 flex flex-col z-20">
        <div className="p-8 pb-10 flex items-center gap-4">
          <div className="w-10 h-10 bg-red-700 rounded-sm flex items-center justify-center text-white shadow-[0_0_20px_rgba(185,28,28,0.2)]">
            <span className="material-symbols-outlined font-black text-xl">shield</span>
          </div>
          <div>
            <h1 className="text-white font-black text-sm uppercase tracking-tighter leading-none">AUTHORITY</h1>
            <p className="text-slate-500 text-[9px] uppercase tracking-widest mt-1 font-bold">CORE_SYSTEM_v4.2</p>
          </div>
        </div>
        
        <nav className="flex-1 px-0 py-4 space-y-8 overflow-y-auto custom-scrollbar">
          <div>
            <p className="px-8 py-2 text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-2">Operations</p>
            <SidebarLink 
              active={currentView === 'live-feed'} 
              onClick={() => onNavigate && onNavigate('live-feed')} 
              icon="videocam" 
              label="Live Camera Feed" 
            />
            <SidebarLink 
              active={currentView === 'reports'} 
              onClick={() => onNavigate && onNavigate('reports')} 
              icon="description" 
              label="User Reports" 
            />
            <SidebarLink 
              active={currentView === 'records'} 
              onClick={() => onNavigate && onNavigate('records')} 
              icon="person_search" 
              label="Number Plate Records" 
            />
            <SidebarLink 
              active={currentView === 'violation-db'} 
              onClick={() => onNavigate && onNavigate('violation-db')} 
              icon="warning" 
              label="Violations Database" 
            />
          </div>

          <div>
            <p className="px-8 py-2 text-[9px] font-black text-slate-600 uppercase tracking-[0.2em] mb-2">Supervision</p>
            <SidebarLink 
              active={currentView === 'dashboard'} 
              onClick={() => onNavigate && onNavigate('dashboard')} 
              icon="manage_accounts" 
              label="Admin Management" 
            />
            <SidebarLink 
              active={currentView === 'protocols'} 
              onClick={() => onNavigate && onNavigate('protocols')} 
              icon="analytics" 
              label="System Reports" 
            />
            <SidebarLink 
              active={currentView === 'settings'} 
              onClick={() => onNavigate && onNavigate('settings')} 
              icon="settings" 
              label="Settings" 
            />
          </div>
        </nav>
        
        <div className="p-6 border-t border-white/5">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-transparent hover:bg-white/5 rounded border border-white/10 text-slate-400 hover:text-white transition-all text-[10px] font-black uppercase tracking-[0.2em]"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            Logout System
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0a0a0a]">
        {/* Top Header */}
        <header className="h-16 flex items-center justify-between px-10 border-b border-white/5 bg-[#0a0a0a] z-50">
          <div className="flex items-center gap-3 px-4 py-1.5 bg-white/5 border border-white/10 rounded-sm">
            <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse shadow-[0_0_8px_#22c55e]"></span>
            <span className="text-[9px] font-bold text-slate-300 uppercase tracking-widest">Network Online</span>
          </div>
          
          <div className="flex items-center gap-10">
            <button className="p-2 text-slate-400 hover:text-white transition-all relative">
              <span className="material-symbols-outlined text-xl">notifications</span>
              <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full border border-[#0a0a0a]"></span>
            </button>
            <div className="flex items-center gap-4 border-l border-white/10 pl-10">
              <div className="text-right">
                <p className="text-white text-[10px] font-black uppercase tracking-widest leading-none">SUPERADMIN01</p>
                <p className="text-red-700 text-[8px] font-bold uppercase tracking-widest mt-1">LVL_9_CLEARANCE</p>
              </div>
              <div className="size-10 bg-white/10 border border-white/5 rounded-sm p-1">
                <img className="size-full object-cover rounded-sm grayscale hover:grayscale-0 transition-all" alt="Root" src="https://ui-avatars.com/api/?name=Root+Admin&background=1e293b&color=fff"/>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar animate-fade-in">
          {children}
        </div>
        
        {/* Authoritative Footer */}
        <footer className="h-12 border-t border-white/5 bg-[#0a0a0a] flex items-center justify-between px-10">
           <div className="flex items-center gap-10">
              <div className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                 <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Server_01: <span className="text-slate-300">Nominal</span></p>
              </div>
              <div className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                 <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Crypto_Engine: <span className="text-slate-300">Active</span></p>
              </div>
              <div className="flex items-center gap-2">
                 <span className="w-1.5 h-1.5 bg-green-500 rounded-full"></span>
                 <p className="text-[8px] font-bold text-slate-500 uppercase tracking-widest">Latency: <span className="text-slate-300">24ms</span></p>
              </div>
           </div>
           <p className="text-[8px] font-mono text-slate-600 uppercase tracking-[0.2em]">Last_Backup: 2023.10.27_12:00:00_UTC</p>
        </footer>
      </main>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.1);
        }
      `}</style>
    </div>
  );
};

const SidebarLink = ({ active, onClick, icon, label, disabled }) => (
  <button 
    onClick={onClick}
    disabled={disabled}
    className={`w-full flex items-center gap-4 px-8 py-3.5 transition-all relative ${disabled ? 'opacity-20 cursor-not-allowed' : active ? 'bg-red-800/10 text-white' : 'text-slate-500 hover:text-white hover:bg-white/5'}`}
  >
    {active && <div className="absolute left-0 top-0 bottom-0 w-1 bg-red-700 shadow-[0_0_10px_#b91c1c]"></div>}
    <span className={`material-symbols-outlined text-lg ${active ? 'text-white' : 'text-slate-600'}`}>{icon}</span>
    <span className={`text-[10px] font-bold uppercase tracking-[0.15em] ${active ? 'text-white' : 'text-slate-500'}`}>{label}</span>
  </button>
);

export default SuperAdminLayout;
