import React, { useState } from 'react';

const Layout = ({ children, handleLogout, onNavigate, currentView }) => {
  const [profileOpen, setProfileOpen] = useState(false);

  return (
    <div className="bg-[#f8fafc] min-h-screen font-sans flex flex-col text-slate-900">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 h-16 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 md:px-8 h-full flex items-center justify-between">
          {/* Logo */}
          <div 
            className="flex items-center gap-2 cursor-pointer group" 
            onClick={() => onNavigate('dashboard')}
          >
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white shadow-lg shadow-blue-500/20 group-hover:bg-blue-700 transition-colors">
              <span className="material-symbols-outlined text-xl">security</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight text-slate-800">GovReport</h1>
          </div>

          {/* Center Navigation */}
          <nav className="hidden md:flex items-center gap-8 h-full">
            <button 
              onClick={() => onNavigate('dashboard')}
              className={`text-sm font-semibold h-full px-1 flex items-center transition-all relative ${currentView === 'dashboard' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Dashboard
              {currentView === 'dashboard' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-full"></span>}
            </button>
            <button 
              onClick={() => onNavigate('report')}
              className={`text-sm font-semibold h-full px-1 flex items-center transition-all relative ${currentView === 'report' ? 'text-blue-600' : 'text-slate-500 hover:text-slate-800'}`}
            >
              Upload Report
              {currentView === 'report' && <span className="absolute bottom-0 left-0 w-full h-0.5 bg-blue-600 rounded-full"></span>}
            </button>
            <button 
              className="text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors"
            >
              Profile
            </button>
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-6">
            <button 
              onClick={handleLogout}
              className="hidden sm:flex items-center gap-2 text-sm font-bold text-slate-600 hover:text-slate-900 transition-colors"
            >
              <span className="material-symbols-outlined text-lg">logout</span>
              Logout
            </button>
            
            <div className="relative">
              <button 
                onClick={() => setProfileOpen(!profileOpen)}
                className="w-10 h-10 rounded-full bg-orange-100 border-2 border-orange-200 flex items-center justify-center text-orange-600 hover:scale-105 transition-all overflow-hidden"
              >
                <img src={`https://ui-avatars.com/api/?name=User&background=ffedd5&color=ea580c`} alt="User" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 md:px-8 py-10 animate-fade-in">
        {children}
      </main>

      {/* Footer */}
      <footer className="py-8 bg-white border-t border-slate-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="text-slate-500 text-sm">
            © 2026 Department of Transportation. Official Government Information System.
          </p>
          <div className="flex gap-8 text-sm font-semibold text-slate-400">
            <a href="#" className="hover:text-blue-600 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-blue-600 transition-colors">Accessibility</a>
          </div>
        </div>
      </footer>

      <style>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.5s ease-out forwards;
        }
        .material-symbols-outlined {
          font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
        }
      `}</style>
    </div>
  );
};

export default Layout;
