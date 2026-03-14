import React from 'react';

const AdminLayout = ({ children, handleLogout, onNavigate, currentView }) => {
  return (
    <div className="flex h-screen overflow-hidden bg-[#0a1118] text-slate-100 font-sans">
      {/* Sidebar */}
      <aside className="w-72 flex-shrink-0 bg-[#0f1721] border-r border-slate-800 flex flex-col z-20">
        <div className="p-10 flex items-center gap-4">
          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-[#0f1721] shadow-lg shadow-white/5">
            <span className="material-symbols-outlined font-black">security</span>
          </div>
          <div>
            <h1 className="text-white font-bold text-sm uppercase tracking-widest leading-none">TMS ADMIN</h1>
            <p className="text-slate-500 text-[9px] uppercase tracking-widest mt-1">Command & Control</p>
          </div>
        </div>
        
        <nav className="flex-1 px-4 py-4 space-y-1">
          <SidebarLink 
            active={currentView === 'dashboard'} 
            onClick={() => onNavigate && onNavigate('dashboard')} 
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
            icon="tag" 
            label="Number Plate Records" 
          />
          <SidebarLink 
            active={currentView === 'violations'} 
            onClick={() => onNavigate && onNavigate('violations')} 
            icon="warning" 
            label="Violations Database" 
          />
        </nav>
        
        <div className="p-6 border-t border-slate-800 space-y-4">
          <div className="flex items-center gap-4 p-4 rounded-xl bg-slate-800/20 border border-slate-700/50">
            <img className="size-10 rounded-lg object-cover" alt="Admin" src="https://ui-avatars.com/api/?name=Cmdr+Harrison&background=0f172a&color=fff"/>
            <div>
              <p className="text-white text-xs font-bold truncate">Cmdr. Harrison</p>
              <p className="text-slate-500 text-[8px] uppercase tracking-widest">Clearance Level 5</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-3 px-4 py-3 bg-slate-800/40 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-all text-[10px] font-bold uppercase tracking-widest border border-slate-700/50"
          >
            <span className="material-symbols-outlined text-sm">logout</span>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 bg-[#0a1118]">
        {/* Top Navbar */}
        <header className="h-20 flex items-center justify-between px-10 border-b border-slate-800/60 bg-[#0f1721]/50 backdrop-blur-md sticky top-0 z-50">
          <div className="flex items-center gap-10">
            <h2 className="font-bold text-lg text-white tracking-tight">
              {currentView === 'dashboard' ? 'Regional Surveillance Grid' : 
               currentView === 'reports' ? 'Violation Reports Review' : 
               'Number Plate Records'}
            </h2>
            <div className="flex items-center gap-2 px-3 py-1 bg-green-900/10 border border-green-800/20 rounded text-[9px] font-bold text-green-500 uppercase tracking-widest">
              <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse mr-1"></span>
              System Online: 1,429 Nodes
            </div>
          </div>
          
          <div className="flex items-center gap-8">
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-lg">search</span>
              <input 
                className="bg-[#0a1118] border border-slate-800 rounded-lg py-2.5 pl-10 pr-6 text-[11px] text-slate-300 focus:outline-none focus:border-slate-500 w-80 placeholder:text-slate-600 transition-all" 
                placeholder="Search vehicle, location, or tag..." 
                type="text"
              />
            </div>
            
            <div className="flex items-center gap-6">
              <button className="p-2 text-slate-400 hover:text-white transition-all relative">
                <span className="material-symbols-outlined">notifications</span>
                <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full"></span>
              </button>
              <button className="p-2 text-slate-400 hover:text-white transition-all">
                <span className="material-symbols-outlined">settings</span>
              </button>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto custom-scrollbar animate-fade-in">
          {children}
        </div>
      </main>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

const SidebarLink = ({ active, onClick, icon, label }) => (
  <button 
    onClick={onClick}
    className={`w-full flex items-center gap-4 px-6 py-4 rounded-xl transition-all ${active ? 'bg-slate-800/60 text-white border border-slate-700/50 shadow-xl' : 'text-slate-500 hover:text-white'}`}
  >
    <span className={`material-symbols-outlined text-xl ${active ? 'text-white' : 'text-slate-600'}`}>{icon}</span>
    <span className="text-[11px] font-bold uppercase tracking-widest">{label}</span>
  </button>
);

export default AdminLayout;
