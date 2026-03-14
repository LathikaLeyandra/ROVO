import React, { useState, useEffect } from 'react';
import SuperAdminLayout from '../components/SuperAdminLayout';
import { api } from '../services/api';

const SuperAdminDashboard = ({ handleLogout, onNavigate, currentView }) => {
   const [requests, setRequests] = useState([]);
   const [loading, setLoading] = useState(true);

   useEffect(() => {
      fetchRequests();
   }, []);

   const fetchRequests = async () => {
      setLoading(true);
      try {
         const data = await api.admin.getPending();
         if (Array.isArray(data)) {
            setRequests(data);
         } else {
            setRequests([]);
         }
      } catch (err) {
         console.error('Failed to fetch admin requests:', err);
      } finally {
         setLoading(false);
      }
   };

   const handleAction = async (id, action) => {
      try {
         if (action === 'approve') {
            await api.admin.approve(id);
         } else {
            await api.admin.deny(id);
         }
         fetchRequests();
      } catch (err) {
         alert('Action failed: ' + err.message);
      }
   };

   const renderAdminManagement = () => (
      <div className="p-10 space-y-10 animate-fade-in">
         {/* Page Title & Controls */}
         <div className="flex items-end justify-between">
            <div className="space-y-2">
               <h2 className="text-4xl font-black text-white uppercase tracking-tighter leading-none">System Administration & Control</h2>
               <p className="text-slate-500 text-[10px] uppercase tracking-[0.4em] font-bold">Global Authority Management Console</p>
            </div>
            <button className="bg-red-800 hover:bg-red-700 text-white text-[10px] font-black uppercase tracking-widest px-8 py-3.5 rounded-sm transition-all shadow-[0_0_20px_rgba(153,27,27,0.2)]">
               Add New Admin Account
            </button>
         </div>

         <div className="grid grid-cols-12 gap-10">
            {/* Main Directory Table */}
            <div className="col-span-12 xl:col-span-8">
               <div className="border border-white/5 bg-[#0d0d0d] rounded-sm overflow-hidden flex flex-col h-full">
                  <div className="px-8 py-6 border-b border-white/5 flex items-center justify-between">
                     <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-white">Active Admin Directory</h3>
                     <div className="flex gap-6">
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Total: <span className="text-slate-300">{requests.length}</span></span>
                        <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Active: <span className="text-slate-300">{requests.filter(a => a.status?.toLowerCase() === 'approved').length}</span></span>
                     </div>
                  </div>

                  <div className="overflow-x-auto">
                     <table className="w-full text-left">
                        <thead>
                           <tr className="bg-[#111111] text-[9px] font-black text-slate-500 uppercase tracking-[0.2em] border-b border-white/5">
                              <th className="px-8 py-5">Admin Name</th>
                              <th className="px-8 py-5">Badge ID</th>
                              <th className="px-8 py-5">Status</th>
                              <th className="px-8 py-5">Account ID</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5 font-medium">
                           {requests.filter(a => a.status?.toLowerCase() === 'approved').length === 0 ? (
                              <tr><td colSpan="4" className="px-8 py-10 text-center text-slate-500 text-[10px] font-bold uppercase tracking-widest">No active admins in directory</td></tr>
                           ) : requests.filter(a => a.status?.toLowerCase() === 'approved').map((admin, idx) => (
                              <tr key={idx} className="hover:bg-white/[0.02] transition-colors group">
                                 <td className="px-8 py-6">
                                    <div className="flex flex-col">
                                       <span className="text-white text-xs font-black uppercase tracking-widest">{admin.name}</span>
                                       <span className="text-red-700 text-[8px] font-bold uppercase tracking-widest mt-1">ENFORCEMENT_OFFICER</span>
                                    </div>
                                 </td>
                                 <td className="px-8 py-6 text-slate-400 text-xs font-bold uppercase tracking-widest">{admin.police_id}</td>
                                 <td className="px-8 py-6">
                                    <span className="px-2 py-0.5 rounded-sm text-[8px] font-black uppercase tracking-widest border text-green-500 bg-green-500/10 border-green-500/20">
                                       {admin.status}
                                    </span>
                                 </td>
                                 <td className="px-8 py-6 flex items-center justify-between">
                                    <div className="text-slate-500 text-[10px] font-mono">ID_{admin.id}</div>
                                 </td>
                              </tr>
                           ))}
                        </tbody>
                     </table>
                  </div>
               </div>
            </div>

            {/* Side Panels */}
            <div className="col-span-12 xl:col-span-4 space-y-10">
               {/* Security Alerts */}
               <div className="border border-red-900 bg-red-900/5 p-8 rounded-sm space-y-6 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4">
                     <span className="text-red-600 text-[8px] font-black uppercase tracking-widest">LVL_5_THREAT</span>
                  </div>
                  <h3 className="text-white text-[11px] font-black uppercase tracking-[0.2em] flex items-center gap-3">
                     <span className="material-symbols-outlined text-red-600 font-black text-sm">error</span>
                     System Surveillance
                  </h3>

                  <div className="space-y-4">
                     <AlertCard
                        title="AUTOMATED_AI_DETECTION"
                        meta="AI Backend: Active (Local Port 5000)"
                        target="Target: Triple Riding & Helmet"
                     />
                     <AlertCard
                        title="DBMS_CONNECTION"
                        meta="FastAPI Gateway: Active (Port 8000)"
                        target="Status: Secure Handshake"
                     />
                  </div>

                  <button className="w-full bg-red-800 hover:bg-red-700 text-white text-[9px] font-black uppercase tracking-[0.3em] py-3.5 rounded-sm transition-all">
                     Acknowledge All Threats
                  </button>
               </div>

               {/* Access Requests */}
               <div className="bg-[#0c0c0c] border border-white/5 rounded-sm flex flex-col">
                  <div className="p-6 border-b border-white/5 flex items-center justify-between">
                     <h3 className="text-[10px] font-black uppercase tracking-[0.25em] text-white">Pending Access Requests</h3>
                     <span className="bg-red-800 text-white text-[9px] font-black px-1.5 py-0.5 rounded-sm">
                        {requests.filter(r => r.status?.toLowerCase() !== 'approved').length}
                     </span>
                  </div>
                  <div className="flex-1 p-6 space-y-6">
                     {loading ? (
                        <div className="p-10 text-center"><div className="w-6 h-6 border-b-2 border-white rounded-full animate-spin inline-block"></div></div>
                     ) : (requests || []).filter(r => r.status?.toLowerCase() !== 'approved').length === 0 ? (
                        <div className="text-center py-10 opacity-30 text-[10px] font-black uppercase tracking-widest">No Pending Credentials</div>
                     ) : (
                        (requests || []).filter(r => r.status?.toLowerCase() !== 'approved').map(req => (
                           <RequestItem key={req.id} req={req} onAction={handleAction} />
                        ))
                     )}
                  </div>
                  <button className="p-4 border-t border-white/5 text-slate-500 hover:text-white text-[9px] font-black uppercase tracking-[0.3em] transition-all text-center">
                     View All Requests
                  </button>
               </div>
            </div>
         </div>
      </div>
   );

   const renderContent = () => {
      switch (currentView) {
         case 'dashboard': return renderAdminManagement();
         case 'protocols': return (
            <div className="flex-1 flex flex-col items-center justify-center p-20 animate-fade-in opacity-40">
               <span className="material-symbols-outlined text-red-700 text-8xl mb-6 font-black">security</span>
               <h3 className="text-2xl font-black text-white uppercase tracking-[0.2em]">Regional Oversight <span className="text-red-700 italic">Protocols</span></h3>
               <p className="text-slate-500 text-xs font-mono mt-2 uppercase tracking-widest">Authoritative heuristics under development...</p>
            </div>
         );
         case 'settings': return (
            <div className="flex-1 flex flex-col items-center justify-center p-20 animate-fade-in opacity-40">
               <span className="material-symbols-outlined text-slate-500 text-8xl mb-6 font-black">settings</span>
               <h3 className="text-2xl font-black text-white uppercase tracking-[0.2em]">System <span className="text-slate-500 italic">Configuration</span></h3>
               <p className="text-slate-500 text-xs font-mono mt-2 uppercase tracking-widest">Core registry access restricted to physical terminal only.</p>
            </div>
         );
         case 'live-feed':
         case 'reports':
         case 'records':
         case 'violation-db':
            return (
               <div className="flex-1 flex flex-col items-center justify-center p-20 animate-fade-in opacity-40">
                  <span className="material-symbols-outlined text-slate-700 text-8xl mb-6 font-black">lock</span>
                  <h3 className="text-2xl font-black text-white uppercase tracking-[0.2em]">Access <span className="text-slate-700 italic">Delegated</span></h3>
                  <p className="text-slate-500 text-xs font-mono mt-2 uppercase tracking-widest">Operations views are managed via standard Admin Interface.</p>
               </div>
            );
         default: return renderAdminManagement();
      }
   };

   return (
      <SuperAdminLayout handleLogout={handleLogout} onNavigate={onNavigate} currentView={currentView}>
         {renderContent()}
      </SuperAdminLayout>
   );
};

const AlertCard = ({ title, meta, target }) => (
   <div className="bg-black/60 p-5 border-l-2 border-red-800 space-y-2">
      <h4 className="text-white text-[10px] font-black uppercase tracking-widest">{title}</h4>
      <p className="text-slate-500 text-[9px] font-bold tracking-tight">{meta}</p>
      <p className="text-red-800/80 text-[8px] font-bold uppercase tracking-widest italic">{target}</p>
   </div>
);

const RequestItem = ({ req, onAction }) => (
   <div className="space-y-4">
      <div className="flex justify-between items-start">
         <div>
            <p className="text-white text-[11px] font-black uppercase tracking-widest">{req.name}</p>
            <p className="text-slate-600 text-[8px] font-bold uppercase tracking-widest mt-1">DEPT: {req.police_id?.includes('-') ? req.police_id.split('-')[0] : 'AUTHORITY'}_OPS</p>
         </div>
         <span className="text-slate-700 text-[8px] font-bold font-mono uppercase">2h ago</span>
      </div>
      <div className="flex gap-2">
         <button onClick={() => onAction(req.id, 'deny')} className="flex-1 py-2 border border-white/5 bg-white/5 hover:bg-red-900/10 text-slate-300 hover:text-red-500 text-[9px] font-black uppercase tracking-widest transition-all">Deny</button>
         <button onClick={() => onAction(req.id, 'approve')} className="flex-1 py-2 border border-green-900/40 hover:bg-green-900/10 text-green-500 text-[9px] font-black uppercase tracking-widest transition-all">Accept</button>
      </div>
   </div>
);

const getStatusColor = (status) => {
   switch (status) {
      case 'ACTIVE': return 'text-green-500 bg-green-500/10 border-green-500/20';
      case 'PENDING': return 'text-blue-500 bg-blue-500/10 border-blue-500/20';
      case 'SUSPENDED': return 'text-red-500 bg-red-500/10 border-red-500/20';
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/20';
   }
};

const mockAdmins = [];

export default SuperAdminDashboard;
