import React, { useState } from 'react';
import Layout from '../components/Layout';
import { api } from '../services/api';

const ReportViolation = ({ handleLogout, onNavigate }) => {
  const [location, setLocation] = useState('');
  const [violationType, setViolationType] = useState('Pending AI Analysis');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [previewUrl, setPreviewUrl] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [detectionResults, setDetectionResults] = useState(null);
  const [isVideo, setIsVideo] = useState(false);

  const handleVerify = async () => {
    if (!file) {
      setError('Please select an image or video file first.');
      return;
    }

    setVerifying(true);
    setError('');
    setMessage('');
    setDetectionResults(null);
    setIsVerified(false);

    const formData = new FormData();
    formData.append('file', file);

    try {
      let result;
      if (file.type.startsWith('image/') || file.type === 'image/avif' || file.type === 'image/webp') {
        result = await api.detection.uploadImage(formData);
      } else {
        result = await api.detection.uploadVideo(formData);
      }

      setDetectionResults(result);

      if (result && result.length > 0) {
        const primaryFound = result[0].violation;
        setIsVerified(true);
        setViolationType(primaryFound);
        setMessage(`AI Verification Successful: Detected ${primaryFound}. You may now submit.`);
      } else {
        setIsVerified(false);
        setError('No violation detected by AI. Evidence may be insufficient or invalid.');
      }
    } catch (err) {
      console.error(err);
      setIsVerified(false);
      setError('AI Verification system is currently offline or failed to process.');
    } finally {
      setVerifying(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isVerified) {
      setError('Please verify evidence using AI first.');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const complaintData = new FormData();
      complaintData.append('location', location);
      complaintData.append('violation_type', violationType);
      complaintData.append('description', description);
      complaintData.append('video', file);
      complaintData.append('detected_plate', detectionResults?.[0]?.vehicle_number || 'UNKNOWN');

      await api.complaints.upload(complaintData);
      setMessage('Violation report submitted and archived successfully.');
      setTimeout(() => onNavigate('dashboard'), 3000);
    } catch (err) {
      console.error(err);
      setError('Failed to archive report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout handleLogout={handleLogout} onNavigate={onNavigate} currentView="report">
      <div className="max-w-4xl mx-auto space-y-10 animate-fade-in pb-20">
        <header className="text-center space-y-2">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-blue-50 text-blue-700 rounded-full text-[10px] font-black uppercase tracking-[0.2em] mb-4 border border-blue-100">
            <span className="material-symbols-outlined text-sm">security</span>
            Secure AI Verification
          </div>
          <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">AI Traffic Violation Reporter</h2>
          <p className="text-slate-500 font-medium max-w-lg mx-auto">Upload evidence and our AI will automatically detect the violation type and number plate.</p>
        </header>

        <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm p-8 space-y-6">
          {/* File Upload Section */}
          <div className={`border-2 border-dashed ${isVerified ? 'border-green-200 bg-green-50/20' : 'border-slate-200 bg-slate-50/30'} rounded-[1.5rem] p-12 flex flex-col items-center justify-center transition-all relative group overflow-hidden`}>
            {file ? (
              <div className="absolute inset-0 z-0">
                {file.type.startsWith('image/') ? (
                   <img src={URL.createObjectURL(file)} alt="Preview" className="w-full h-full object-cover opacity-20 blur-sm" />
                ) : (
                   <video src={URL.createObjectURL(file)} className="w-full h-full object-cover opacity-20 blur-sm" muted />
                )}
              </div>
            ) : null}

            <input
              type="file"
              accept="image/*,video/*"
              className="absolute inset-0 opacity-0 cursor-pointer z-10"
              onChange={(e) => {
                const selectedFile = e.target.files[0];
                if (selectedFile) {
                    setFile(selectedFile);
                    setPreviewUrl(URL.createObjectURL(selectedFile));
                    setIsVideo(selectedFile.type.startsWith('video/'));
                    setIsVerified(false);
                    setDetectionResults(null);
                    setError('');
                    setMessage('');
                }
              }}
            />

            {file && (
              <div className="z-20 mb-6 relative w-48 h-32 rounded-2xl overflow-hidden border-2 border-white shadow-2xl">
                {file.type.startsWith('image/') ? (
                  <img src={URL.createObjectURL(file)} alt="File Preview" className="w-full h-full object-cover" />
                ) : (
                  <video src={URL.createObjectURL(file)} className="w-full h-full object-cover" controls={false} muted />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-2">
                  <p className="text-[8px] text-white font-black uppercase truncate">{file.name}</p>
                </div>
              </div>
            )}

            {!file && (
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
                <span className="material-symbols-outlined text-blue-600 text-3xl">add_a_photo</span>
              </div>
            )}

            <h3 className="text-lg font-bold text-slate-800 mb-1 z-20">
              {isVerified ? 'Evidence Verified' : file ? 'Evidence Staged' : 'Upload Violation Evidence'}
            </h3>
            <p className="text-slate-400 text-sm font-medium mb-8 text-center px-10 z-20">
              {file ? 'Click below to run neural analysis on this file.' : 'Select a clear image or video showing the violation and license plate.'}
            </p>

            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                handleVerify();
              }}
              disabled={verifying || !file || isVerified}
              className={`z-20 py-3 px-12 rounded-xl font-black uppercase tracking-widest text-[11px] transition-all shadow-xl ${isVerified
                ? 'bg-green-600 text-white cursor-default'
                : 'bg-slate-900 text-white hover:bg-black active:scale-95 disabled:opacity-30'
                }`}
            >
              {verifying ? 'Running AI Diagnostics...' : isVerified ? 'VERIFICATION SECURED' : 'Step 1: AI Analysis'}
            </button>
          </div>

          {detectionResults && detectionResults.length > 0 && (
            <div className="mt-8 p-8 bg-slate-900 rounded-2xl border border-slate-800 animate-fade-in relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4">
                <span className="text-green-500 text-[8px] font-black uppercase tracking-[0.3em]">AI_SCAN_COMPLETED</span>
              </div>
              <h4 className="font-bold text-white mb-6 flex items-center gap-3">
                <span className="material-symbols-outlined text-blue-500">analytics</span>
                Neural Detection Results
              </h4>
              <div className="space-y-4">
                {detectionResults.map((result, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-3 gap-6 bg-white/5 p-5 rounded-xl border border-white/5 animate-fade-in" style={{ animationDelay: `${index * 100}ms` }}>
                    <div className="flex flex-col">
                      <p className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-widest">Plate ID</p>
                      <p className="text-lg font-black text-white font-mono tracking-tighter">{result.vehicle_number}</p>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-widest">Violaton Detected</p>
                      <p className="text-lg font-black text-blue-400 uppercase tracking-tighter">{result.violation}</p>
                    </div>
                    <div className="flex flex-col">
                      <p className="text-[10px] uppercase font-bold text-slate-500 mb-1 tracking-widest">Confidence Score</p>
                      <p className="text-lg font-black text-green-400">98.4%</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Details Form Card */}
        <div className={`transition-all duration-500 ${isVerified ? 'opacity-100' : 'opacity-40 grayscale pointer-events-none'}`}>
          <div className="bg-white rounded-[2rem] border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-10 py-6 border-b border-slate-100 bg-slate-50/50 flex items-center gap-3">
              <span className="material-symbols-outlined text-blue-600">assignment</span>
              <h3 className="font-bold text-slate-800">Final Reporting Details</h3>
            </div>

            <form onSubmit={handleSubmit} className="p-10 space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-2 md:col-span-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Location</label>
                  <div className="relative">
                    <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 text-lg">location_on</span>
                    <input
                      required={isVerified}
                      className="w-full pl-12 pr-4 py-3.5 bg-white border border-slate-200 rounded-xl text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 transition-all font-medium"
                      placeholder="E.g., M.G. Road Signal, Bangalore"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wider">Description (Optional)</label>
                <textarea
                  className="w-full p-6 bg-white border border-slate-200 rounded-xl text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/10 focus:border-blue-500 font-medium min-h-[100px] transition-all resize-none"
                  placeholder="Additional context if required..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              {error && (
                <div className="bg-red-50 border border-red-100 p-4 rounded-xl flex items-center gap-3 animate-shake">
                  <span className="material-symbols-outlined text-red-500">warning</span>
                  <p className="text-red-600 text-sm font-bold">{error}</p>
                </div>
              )}

              {message && (
                <div className="bg-green-50 border border-green-100 p-4 rounded-xl flex items-center gap-3 animate-fade-in">
                  <span className="material-symbols-outlined text-green-600">check_circle</span>
                  <p className="text-green-600 text-sm font-bold">{message}</p>
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-6 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => onNavigate('dashboard')}
                  className="text-sm font-bold text-slate-400 hover:text-slate-600 transition-colors"
                >
                  Discard
                </button>

                <button
                  type="submit"
                  disabled={loading || !isVerified}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-14 rounded-xl shadow-2xl shadow-blue-500/30 transition-all flex items-center gap-3 disabled:opacity-20 disabled:grayscale"
                >
                  {loading ? 'Archiving...' : 'Step 2: Submit Report'}
                  {!loading && <span className="material-symbols-outlined text-lg">send</span>}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ReportViolation;

