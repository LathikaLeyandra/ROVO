import React, { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import { api } from '../services/api';

const CitizenDashboard = ({ handleLogout, onNavigate }) => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const data = await api.complaints.getAll();
      
      if (!Array.isArray(data)) {
        console.error('API returned non-array data:', data);
        setReports([]);
        return;
      }

      setReports(data);

      const newStats = data.reduce((acc, report) => {
        acc.total++;
        if (report.status === 'Pending') acc.pending++;
        else if (report.status === 'Verified by Officer') acc.approved++;
        else if (report.status === 'Invalid Evidence') acc.rejected++;
        return acc;
      }, { total: 0, pending: 0, approved: 0, rejected: 0 });

      setStats(newStats);
    } catch (err) {
      console.error('Failed to fetch reports:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusStyles = {
    'Pending': 'bg-orange-50 text-orange-600 border-orange-100',
    'Verified by Officer': 'bg-green-50 text-green-600 border-green-100',
    'Invalid Evidence': 'bg-red-50 text-red-600 border-red-100'
  };

  return (
    <Layout handleLogout={handleLogout} onNavigate={onNavigate} currentView="dashboard">
      <div className="space-y-8 animate-fade-in">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-slate-800 tracking-tight">Citizen Dashboard</h2>
            <p className="text-slate-500 font-medium">Manage and monitor your submitted traffic violation reports via the national portal.</p>
          </div>
          <button
            onClick={() => onNavigate('report')}
            className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center gap-2 w-fit"
          >
            <span className="material-symbols-outlined text-xl">add_circle</span>
            Submit New Report
          </button>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Reports"
            value={stats.total}
            icon="description"
            color="blue"
            barWidth="100%"
          />
          <StatCard
            title="Pending Review"
            value={stats.pending}
            icon="pending_actions"
            color="orange"
            barWidth={stats.total > 0 ? `${(stats.pending / stats.total) * 100}%` : '0%'}
          />
          <StatCard
            title="Approved Violations"
            value={stats.approved}
            icon="verified"
            color="green"
            barWidth={stats.total > 0 ? `${(stats.approved / stats.total) * 100}%` : '0%'}
          />
          <StatCard
            title="Rejected Reports"
            value={stats.rejected}
            icon="block"
            color="red"
            barWidth={stats.total > 0 ? `${(stats.rejected / stats.total) * 100}%` : '0%'}
          />
        </div>

        {/* Activity Table */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
            <h3 className="font-bold text-slate-800">Recent Activity</h3>
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 bg-white border border-slate-200 rounded-lg text-xs font-bold text-slate-600 hover:bg-slate-50 transition-colors">
                FILTER
              </button>
              <button className="px-4 py-2 bg-blue-600 rounded-lg text-xs font-bold text-white hover:bg-blue-700 transition-colors">
                EXPORT CSV
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            {loading ? (
              <div className="p-20 text-center text-slate-400">
                <span className="material-symbols-outlined animate-spin text-4xl mb-2">progress_activity</span>
                <p className="font-medium">Loading reports...</p>
              </div>
            ) : reports.length === 0 ? (
              <div className="p-20 text-center text-slate-400">
                <span className="material-symbols-outlined text-6xl mb-4 opacity-20">folder_open</span>
                <p className="font-medium text-lg">No reports found</p>
                <p className="text-sm">You haven't submitted any violation reports yet.</p>
              </div>
            ) : (
              <table className="w-full text-left">
                <thead>
                  <tr className="text-[11px] font-bold text-slate-500 uppercase tracking-wider bg-slate-50/50 border-b border-slate-100">
                    <th className="px-8 py-4">Preview</th>
                    <th className="px-8 py-4">Violation Type</th>
                    <th className="px-8 py-4">License Plate</th>
                    <th className="px-8 py-4">Location</th>
                    <th className="px-8 py-4">Date Submitted</th>
                    <th className="px-8 py-4">Status</th>
                    <th className="px-8 py-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reports.map((report) => (
                    <tr key={report.id} className="hover:bg-slate-50/50 transition-colors group">
                      <td className="px-8 py-5">
                        <div className="w-20 h-12 rounded-lg bg-slate-100 overflow-hidden relative">
                          <img
                            src={report.video_url || `https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=200&h=120&fit=crop`}
                            alt="Evidence"
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                        </div>
                      </td>
                      <td className="px-8 py-5">
                        <span className="font-semibold text-slate-800">{report.violation_type}</span>
                      </td>
                      <td className="px-8 py-5 text-slate-500 font-bold font-mono">
                        {report.detected_plate || 'N/A'}
                      </td>
                      <td className="px-8 py-5 text-slate-500 font-medium">
                        {report.location}
                      </td>
                      <td className="px-8 py-5 text-slate-500 font-medium">
                        {new Date(report.timestamp).toLocaleDateString('en-US', {
                          year: 'numeric', month: 'short', day: 'numeric',
                          hour: '2-digit', minute: '2-digit'
                        })}
                      </td>
                      <td className="px-8 py-5">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${statusStyles[report.status] || 'bg-slate-100 text-slate-600'}`}>
                          {report.status === 'Verified by Officer' ? 'Approved' :
                            report.status === 'Invalid Evidence' ? 'Rejected' :
                              report.status}
                        </span>
                      </td>
                      <td className="px-8 py-5 text-right">
                        <button className="text-blue-600 font-bold text-sm hover:underline">View Details</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

const StatCard = ({ title, value, icon, color, barWidth }) => {
  const colors = {
    blue: 'text-blue-600 bg-blue-50 border-blue-600',
    orange: 'text-orange-600 bg-orange-50 border-orange-600',
    green: 'text-green-600 bg-green-50 border-green-600',
    red: 'text-red-600 bg-red-50 border-red-600',
  };

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm relative overflow-hidden group hover:border-slate-300 transition-all">
      <div className="flex justify-between items-start mb-4">
        <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</span>
        <span className={`material-symbols-outlined ${colors[color].split(' ')[0]} text-2xl`}>
          {icon}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <span className="text-4xl font-bold text-slate-800 tracking-tight">
          {String(value).padStart(2, '0')}
        </span>
      </div>
      <div className="mt-6 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
        <div
          className={`h-full ${colors[color].split(' ')[2].replace('border-', 'bg-')} transition-all duration-1000`}
          style={{ width: barWidth }}
        ></div>
      </div>
    </div>
  );
};

export default CitizenDashboard;
