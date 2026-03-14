import React, { useState, useEffect } from 'react';
import AdminLayout from '../components/AdminLayout';
import { api } from '../services/api';

const AdminDashboard = ({ handleLogout, onNavigate, currentView }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchComplaints();
    const interval = setInterval(fetchComplaints, 10000);
    return () => clearInterval(interval);
  }, []);

  const fetchComplaints = async () => {
    try {
      const data = await api.complaints.getAll();
      if (Array.isArray(data)) {
        setComplaints(data);
      } else {
        setComplaints([]);
      }
    } catch (err) {
      console.error('Failed to fetch complaints:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (id, status) => {
    try {
      await api.complaints.verify(id, status);
      fetchComplaints();
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    }
  };

  const [cameraUrl, setCameraUrl] = useState('http://10.189.224.102:8080/video');
  const [activeUrl, setActiveUrl] = useState('');

  // View 1: Live Surveillance Grid
  const renderLiveGrid = () => (
    <div className="flex h-full p-6 gap-6">
      <div className="flex-1 flex flex-col gap-6">
        {/* URL Input Bar */}
        <div className="bg-[#0f1721] p-4 rounded-xl border border-slate-800 flex items-center gap-4">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-500 text-sm">link</span>
            <input 
              type="text" 
              placeholder="Enter IP Webcam URL (e.g., http://192.168.1.5:8080/video)"
              className="w-full bg-[#141c26] border border-slate-700 rounded-lg py-2 pl-12 pr-4 text-[11px] font-bold text-white outline-none focus:border-blue-500 transition-all"
              value={cameraUrl}
              onChange={(e) => setCameraUrl(e.target.value)}
            />
          </div>
          <button 
            onClick={() => setActiveUrl(cameraUrl)}
            className="bg-blue-600 hover:bg-blue-700 text-white text-[9px] font-black uppercase tracking-widest px-6 py-2.5 rounded-lg transition-all"
          >
            Connect Camera
          </button>
        </div>

        <div className="flex-1 grid grid-cols-2 grid-rows-2 gap-6">
          {/* Main Live Feed Slot */}
          <div className="col-span-2 row-span-1 bg-black rounded-xl overflow-hidden border border-slate-800 shadow-2xl relative group h-[400px]">
             {activeUrl ? (
               <img 
                 className="w-full h-full object-contain" 
                 src={`http://localhost:8001/api/stream/video_feed?url=${encodeURIComponent(activeUrl)}`} 
                 alt="Live Stream"
                 onError={(e) => {
                    e.target.src = 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=800&q=80';
                    alert("Failed to connect to IP Camera. Ensure the URL is correct and the endpoint is reachable.");
                 }}
               />
             ) : (
               <div className="w-full h-full flex flex-col items-center justify-center bg-slate-900/50 space-y-4">
                 <span className="material-symbols-outlined text-5xl text-slate-700 animate-pulse">videocam_off</span>
                 <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em]">No Live Feed Connected</p>
               </div>
             )}
             <div className="absolute top-4 left-4 z-10 flex gap-2">
                <div className={`${activeUrl ? 'bg-red-600' : 'bg-slate-600'} text-white text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest flex items-center gap-1`}>
                  <span className={`w-1.5 h-1.5 rounded-full bg-white ${activeUrl ? 'animate-pulse' : ''}`}></span>
                  {activeUrl ? 'LIVE_STREAMING' : 'OFFLINE'}
                </div>
                {activeUrl && (
                    <div className="bg-blue-600/20 backdrop-blur-md text-blue-400 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-widest border border-blue-500/30">
                      NEURAL_DETECTION_ACTIVE
                    </div>
                )}
             </div>
             
             {/* Dynamic Overlay Simulation */}
             <div className="absolute bottom-4 right-4 text-white/40 font-mono text-[8px] space-y-1">
                <p>SYNC_STATUS: {activeUrl ? 'OK' : 'NULL'}</p>
                <p>BUFFER_HEALTH: 98%</p>
             </div>
          </div>

          {/* Secondary Mock Feeds */}
          {[2, 3].map(id => (
            <div key={id} className="bg-[#0f1721] rounded-xl overflow-hidden border border-slate-800 shadow-xl group flex flex-col">
              <div className="relative aspect-video bg-black overflow-hidden">
                <div className="absolute top-2 left-2 z-10 bg-slate-800 text-white/50 text-[8px] font-black px-2 py-0.5 rounded uppercase tracking-widest">CAM_0{id}</div>
                <img
                  className="w-full h-full object-cover opacity-30"
                  src={`https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&q=80&sig=${id}`}
                  alt="Secondary"
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Right Sidebar - Recent Violations */}
      <div className="w-96 flex-shrink-0 bg-[#0f1721] rounded-xl border border-slate-800 flex flex-col shadow-2xl overflow-hidden">
        <div className="p-6 border-b border-slate-800 flex items-center justify-between">
          <h3 className="text-white text-[11px] font-bold uppercase tracking-widest">Recent Violations</h3>
          <span className="bg-red-900/20 text-red-500 text-[8px] font-black px-2 py-1 rounded uppercase tracking-[0.2em]">CRITICAL</span>
        </div>
        <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
          {[
          ].map((v, i) => (
            <div key={i} className="p-4 bg-[#141c26] rounded-xl border border-slate-800/50 space-y-3">
              <div className="flex justify-between items-start">
                <span className={`font-mono text-sm font-black ${v.class === 'red' ? 'text-red-500' : 'text-blue-500'}`}>{v.id}</span>
                <span className="text-slate-600 font-mono text-[9px]">{v.time}</span>
              </div>
              <div>
                <p className="text-white text-[11px] font-bold">{v.type}</p>
                <p className="text-slate-500 text-[9px] uppercase tracking-widest mt-1 flex items-center gap-1">
                  <span className="material-symbols-outlined text-[10px]">location_on</span> {v.loc}
                </p>
              </div>
              <div className="flex gap-2">
                <button className="flex-1 py-2 bg-slate-800 text-white text-[9px] font-bold rounded hover:bg-slate-700 transition-colors uppercase tracking-widest">
                  {v.id === 'BXZ-9841' ? 'Dispatch' : v.id.includes('TRK') ? 'Inspect' : 'Issue Ticket'}
                </button>
                {v.id === 'BXZ-9841' && <button className="flex-1 py-2 border border-slate-800 text-slate-500 text-[9px] font-bold rounded hover:bg-slate-800 transition-colors uppercase tracking-widest">Ignore</button>}
              </div>
            </div>
          ))}
        </div>
        <button className="p-4 border-t border-slate-800 text-slate-500 text-[9px] font-bold uppercase tracking-[0.3em] hover:text-white transition-all text-center">
          View All Incidents
        </button>
      </div>
    </div>
  );

  // View 2: Violation Reports Review
  const renderReports = () => (
    <div className="p-10 space-y-10">
      <div className="flex items-center justify-between">
        <div className="flex gap-8">
          <div className="space-y-1 px-8 border-r border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Pending Review</p>
            <h3 className="text-white text-4xl font-black">{complaints.filter(c => c.status === 'Pending').length}</h3>
            <p className="text-orange-500 text-[9px] font-bold uppercase flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">schedule</span> Requires attention
            </p>
          </div>
          <div className="space-y-1 px-8 border-r border-slate-800">
            <p className="text-slate-500 text-[10px] uppercase font-bold tracking-widest">Approved Reviews</p>
            <h3 className="text-white text-4xl font-black">{complaints.filter(c => c.status === 'Verified by Officer').length}</h3>
            <p className="text-green-500 text-[9px] font-bold uppercase flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">verified</span> Total processed
            </p>
          </div>
        </div>
        <div className="bg-[#0f1721] p-6 rounded-xl border border-slate-800 w-[500px]">
          <div className="flex justify-between mb-3">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest">Current Workload Status</span>
          </div>
          <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-green-500 via-orange-500 to-red-500" style={{ width: '85%' }}></div>
          </div>
        </div>
      </div>

      <div className="bg-[#0f1721] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#141c26] text-[10px] font-bold text-slate-500 uppercase tracking-[0.25em] border-b border-slate-800">
              <th className="px-8 py-6">Video Preview</th>
              <th className="px-8 py-6">Number Plate</th>
              <th className="px-8 py-6">Category</th>
              <th className="px-8 py-6">Location</th>
              <th className="px-8 py-6">Source</th>
              <th className="px-8 py-6">Timestamp</th>
              <th className="px-8 py-6 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-medium">
            {complaints.length === 0 ? (
              <tr><td colSpan="7" className="px-8 py-20 text-center text-slate-500 font-bold uppercase tracking-widest">No pending reports found</td></tr>
            ) : complaints.map((row, i) => (
              <tr key={row.id || i} className="hover:bg-slate-800/30 transition-colors group">
                <td className="px-8 py-6">
                  <div className="w-24 h-14 bg-black rounded border border-slate-800 overflow-hidden relative group">
                    <img className="w-full h-full object-cover opacity-70 group-hover:opacity-100 transition-opacity" src={row.video_path || 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=100&h=80&fit=crop'} alt="Evidence" />
                    <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                      <span className="material-symbols-outlined text-white text-lg">play_circle</span>
                    </div>
                  </div>
                </td>
                <td className="px-8 py-6">
                  <span className="font-mono bg-slate-800 border-x border-slate-700 px-3 py-1 rounded text-white text-[11px] font-black">{row.detected_plate || 'PENDING'}</span>
                </td>
                <td className="px-8 py-6">
                  <span className={`px-3 py-1 rounded text-[9px] font-black uppercase tracking-widest ${row.violation_type === 'Triple Riding' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                    {row.violation_type}
                  </span>
                </td>
                <td className="px-8 py-6 text-slate-400 text-[11px] tracking-wide">{row.location}</td>
                <td className="px-8 py-6 text-slate-400 text-[11px] font-mono">{row.status}</td>
                <td className="px-8 py-6 text-slate-400 text-[11px] font-mono">
                  {new Date(row.timestamp).toLocaleTimeString()}
                </td>
                <td className="px-8 py-6 text-right">
                  <div className="flex justify-end gap-3 text-white">
                    <button className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded text-[9px] font-bold uppercase tracking-widest transition-all">View</button>
                    <button
                      onClick={() => handleVerify(row.id, 'Verified by Officer')}
                      className="bg-green-600 hover:bg-green-700 p-2 rounded transition-all"
                    >
                      <span className="material-symbols-outlined text-sm">check</span>
                    </button>
                    <button
                      onClick={() => handleVerify(row.id, 'Invalid Evidence')}
                      className="bg-red-600 hover:bg-red-700 p-2 rounded transition-all"
                    >
                      <span className="material-symbols-outlined text-sm">close</span>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="p-8 border-t border-slate-800 flex items-center justify-between">
          <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Showing {complaints.length} entries</p>
          <div className="flex gap-2">
            <button className="px-4 py-2 border border-slate-800 rounded text-slate-500 text-[9px] font-bold uppercase tracking-widest hover:bg-slate-800">Prev</button>
            <button className="px-4 py-2 bg-slate-800 text-white rounded text-[9px] font-bold">1</button>
            <button className="px-4 py-2 text-slate-500 rounded text-[9px] font-bold hover:bg-slate-800">2</button>
            <button className="px-4 py-2 text-slate-500 rounded text-[9px] font-bold hover:bg-slate-800">3</button>
            <button className="px-4 py-2 border border-slate-800 rounded text-slate-500 text-[9px] font-bold uppercase tracking-widest hover:bg-slate-800">Next</button>
          </div>
        </div>
      </div>
    </div>
  );

  // View 3: Number Plate Records
  const renderRecords = () => (
    <div className="p-10 space-y-10">
      <div className="bg-[#0f1721] rounded-2xl border border-slate-800 overflow-hidden shadow-2xl">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-[#141c26] text-[10px] font-bold text-slate-500 uppercase tracking-[0.25em] border-b border-slate-800">
              <th className="px-10 py-8">Vehicle Number</th>
              <th className="px-10 py-8">Owner Name</th>
              <th className="px-10 py-8">Violation Count</th>
              <th className="px-10 py-8">Last Violation Date</th>
              <th className="px-10 py-8">Status</th>
              <th className="px-10 py-8 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 font-medium">
            {[
            ].map((row, i) => (
              <tr key={i} className="hover:bg-slate-800/30 transition-colors">
                <td className="px-10 py-8 text-white font-black font-mono tracking-widest text-lg">{row.plate}</td>
                <td className="px-10 py-8 text-slate-300 text-[13px]">{row.name}</td>
                <td className="px-10 py-8 font-mono text-lg font-black" style={{ color: row.count > 5 ? '#ef4444' : row.count > 0 ? '#f59e0b' : '#334155' }}>
                  {row.count}
                </td>
                <td className="px-10 py-8 text-slate-400 font-mono text-[11px]">{row.date}</td>
                <td className="px-10 py-8">
                  <span className={`px-3 py-1 rounded text-[9px] font-black uppercase tracking-widest ${row.color === 'red' ? 'bg-red-500/10 text-red-500' : row.color === 'green' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'}`}>
                    {row.status}
                  </span>
                </td>
                <td className="px-10 py-8 text-right">
                  <button className="text-slate-500 hover:text-white text-[9px] font-bold uppercase tracking-widest transition-all">View Case</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between">
        <button className="bg-white text-black text-[10px] font-black uppercase tracking-[0.2em] px-10 py-4 rounded-lg shadow-xl shadow-white/5 hover:bg-slate-100 transition-all">
          Print Records
        </button>
        <div className="flex items-center gap-4 text-slate-500">
          <span className="material-symbols-outlined text-lg cursor-pointer hover:text-white">chevron_left</span>
          <div className="flex gap-2">
            <span className="bg-slate-800 text-white w-8 h-8 flex items-center justify-center rounded text-[11px] font-black cursor-pointer">1</span>
            <span className="w-8 h-8 flex items-center justify-center rounded text-[11px] font-black cursor-pointer hover:bg-slate-800 transition-all">2</span>
            <span className="w-8 h-8 flex items-center justify-center rounded text-[11px] font-black cursor-pointer hover:bg-slate-800 transition-all">3</span>
            <span className="flex items-center justify-center px-1 font-black">...</span>
            <span className="w-8 h-8 flex items-center justify-center rounded text-[11px] font-black cursor-pointer hover:bg-slate-800 transition-all">14</span>
          </div>
          <span className="material-symbols-outlined text-lg cursor-pointer hover:text-white">chevron_right</span>
        </div>
      </div>
    </div>
  );

  const renderContent = () => {
    switch (currentView) {
      case 'reports': return renderReports();
      case 'records': return renderRecords();
      case 'violations': return renderReports(); // For now, use reports view for violations database
      default: return renderLiveGrid();
    }
  };

  return (
    <AdminLayout handleLogout={handleLogout} onNavigate={onNavigate} currentView={currentView}>
      {renderContent()}
    </AdminLayout>
  );
};

export default AdminDashboard;
