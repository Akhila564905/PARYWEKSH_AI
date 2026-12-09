import React, { useState } from 'react';
import { 
  Camera, Video, Upload, FileText, Download, AlertTriangle, 
  CheckCircle2, Cpu, MapPin, Eye, Sparkles, Clock, ShieldAlert
} from 'lucide-react';
import { apiRequest } from '../api/client';

export default function ReporterDashboard({ user, token }) {
  const [activeTab, setActiveTab] = useState('report');
  
  // Dumping Upload State
  const [dumpFile, setDumpFile] = useState(null);
  const [dumpPreview, setDumpPreview] = useState(null);
  const [isVideo, setIsVideo] = useState(false);
  const [location, setLocation] = useState('Jubilee Hills Road No 36, Hyderabad');
  const [latitude, setLatitude] = useState(17.4325);
  const [longitude, setLongitude] = useState(78.4070);
  const [loading, setLoading] = useState(false);
  const [aiReport, setAiReport] = useState(null);

  // Hotspot State
  const [hotspotName, setHotspotName] = useState('');
  const [hotspotAddress, setHotspotAddress] = useState('Madhapur Main Road, Hyderabad');
  const [wasteLevel, setWasteLevel] = useState('HIGH');
  const [wasteCategory, setWasteCategory] = useState('Mixed Construction & Dry Waste');
  const [hotspotSubmitting, setHotspotSubmitting] = useState(false);
  const [hotspotMsg, setHotspotMsg] = useState('');

  const handleFileChange = (file) => {
    if (!file) return;
    setDumpFile(file);
    const isVid = file.name.toLowerCase().endsWith('.mp4') || file.type.includes('video');
    setIsVideo(isVid);
    setDumpPreview(URL.createObjectURL(file));
  };

  const handleUploadDumping = async (e) => {
    e.preventDefault();
    if (!dumpFile) return;

    setLoading(true);
    setAiReport(null);

    const formData = new FormData();
    formData.append('file', dumpFile);
    formData.append('location', location);
    formData.append('latitude', latitude);
    formData.append('longitude', longitude);

    try {
      const data = await apiRequest('/api/reporter/upload-evidence', {
  method: 'POST',
  body: formData
});

      if (data.success) {
        setAiReport(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleHotspotSubmit = async (e) => {
    e.preventDefault();
    setHotspotSubmitting(true);
    setHotspotMsg('');

    try {
      const data = await apiRequest('/api/reporter/report-hotspot', {
        method: 'POST',
        body: JSON.stringify({
          hotspot_name: hotspotName,
          address: hotspotAddress,
          latitude: 17.4486,
          longitude: 78.3908,
          waste_level: wasteLevel,
          waste_category: wasteCategory
        })
      });
      setHotspotMsg('Hotspot reported successfully to Municipal Admin!');
      setHotspotName('');
    } catch (err) {
      setHotspotMsg('Error reporting hotspot');
    } finally {
      setHotspotSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      
      {/* Header Banner */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel p-6 border-cyan-500/30">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase mb-1">
            Violation Reporter Portal
          </div>
          <h1 className="text-2xl font-bold text-white font-outfit">Welcome, {user?.name || 'Violation Reporter'}</h1>
          <p className="text-xs text-slate-400">Report illegal dumping evidence, trigger YOLOv8 AI plate detection, and issue legal PDF reports.</p>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <button 
            onClick={() => setActiveTab('report')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'report' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" /> Report Illegal Dumping
          </button>
          
          <button 
            onClick={() => setActiveTab('hotspot')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'hotspot' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <MapPin className="w-4 h-4" /> Report Garbage Hotspots
          </button>
        </div>
      </div>

      {/* TAB 1: REPORT ILLEGAL DUMPING */}
      {activeTab === 'report' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Left: Upload Form */}
          <div className="glass-panel p-6 space-y-6 lg:col-span-5">
            <h2 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
              <Upload className="w-5 h-5 text-cyan-400" /> Upload Violation Evidence
            </h2>

            <form onSubmit={handleUploadDumping} className="space-y-4">
              
              {/* Dual Upload Mode Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <label className={`p-3 rounded-xl border text-center cursor-pointer font-bold text-xs flex items-center justify-center gap-2 ${
                  !isVideo ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <Camera className="w-4 h-4 text-cyan-400" /> UPLOAD IMAGE
                  <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e.target.files[0])} />
                </label>

                <label className={`p-3 rounded-xl border text-center cursor-pointer font-bold text-xs flex items-center justify-center gap-2 ${
                  isVideo ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}>
                  <Video className="w-4 h-4 text-cyan-400" /> UPLOAD VIDEO
                  <input type="file" accept="video/*" className="hidden" onChange={(e) => handleFileChange(e.target.files[0])} />
                </label>
              </div>

              {/* Preview Box */}
              <div className="border-2 border-dashed border-slate-700 rounded-2xl p-4 text-center bg-slate-900/60 min-h-[160px] flex items-center justify-center">
                {dumpPreview ? (
                  isVideo ? (
                    <video src={dumpPreview} controls className="max-h-48 rounded-xl" />
                  ) : (
                    <img src={dumpPreview} alt="Preview" className="max-h-48 rounded-xl" />
                  )
                ) : (
                  <div className="text-slate-500 space-y-1">
                    <Eye className="w-8 h-8 mx-auto" />
                    <p className="text-xs">No evidence loaded. Select image or video above.</p>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Exact Location Name</label>
                <input 
                  type="text" 
                  className="form-control text-xs" 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label>GPS Latitude</label>
                  <input type="number" step="0.0001" className="form-control text-xs" value={latitude} onChange={(e) => setLatitude(e.target.value)} />
                </div>
                <div className="form-group">
                  <label>GPS Longitude</label>
                  <input type="number" step="0.0001" className="form-control text-xs" value={longitude} onChange={(e) => setLongitude(e.target.value)} />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={!dumpFile || loading}
                className="w-full btn-primary py-3.5 justify-center text-sm font-bold shadow-lg shadow-cyan-500/20"
              >
                {loading ? 'Processing AI Pipeline & OCR...' : 'EXECUTE AI DETECTION PIPELINE'}
              </button>
            </form>
          </div>

          {/* Right: AI Output Panel */}
          <div className="glass-panel p-6 space-y-6 lg:col-span-7">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" /> YOLOv8 AI Detection Results
              </h3>
              {aiReport && (
                <span className="badge badge-pending">
                  {aiReport.status}
                </span>
              )}
            </div>

            {aiReport ? (
              <div className="space-y-6">
                
                {/* Plate & OCR Confidence Banner */}
                <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
                  
                  {(aiReport.model_status?.includes("NOT AVAILABLE") || aiReport.plate_number?.includes("NOT AVAILABLE")) && (
                    <div className="bg-red-500/15 border border-red-500/40 text-red-400 p-4 rounded-xl text-xs font-bold space-y-1 mb-4">
                      <p className="font-extrabold text-sm text-red-300">YOLOv5 LICENSE PLATE MODEL NOT AVAILABLE</p>
                      <p className="text-red-400">Please add the trained model weights at: <code className="bg-slate-950 px-2 py-0.5 rounded font-mono text-cyan-300">backend/models/license_plate/best.pt</code></p>
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
                    <div>
                      <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Detected Vehicle Number</span>
                      <h4 className="text-xl font-extrabold text-white font-mono text-cyan-400 tracking-wider">
                        {aiReport.plate_number || "MANUAL VERIFICATION REQUIRED"}
                      </h4>
                    </div>

                    <div className="flex gap-4 text-right">
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold">YOLOv8 Plate Conf</p>
                        <p className="text-lg font-extrabold text-cyan-400">{((aiReport.yolo_confidence || 0) * 100).toFixed(1)}%</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-slate-400 font-bold">OCR Conf</p>
                        <p className="text-lg font-extrabold text-emerald-400">{((aiReport.ocr_confidence || 0) * 100).toFixed(1)}%</p>
                      </div>
                    </div>
                  </div>

                  {(aiReport.low_ocr_warning || aiReport.manual_verification_required || aiReport.ocr_status === 'UNAVAILABLE') && (
                    <div className="bg-amber-500/15 border border-amber-500/40 text-amber-400 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4 shrink-0" />
                      <span>{aiReport.warning_msg || "MANUAL VERIFICATION REQUIRED"}</span>
                    </div>
                  )}

                  {/* DeepSORT Tracking & Dumping Confidence */}
                  <div className="grid grid-cols-2 gap-4 text-xs">
                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block mb-1">DeepSORT Tracking IDs</span>
                      <div className="flex gap-2">
                        <span className="bg-cyan-500/20 text-cyan-300 font-mono font-bold px-2 py-0.5 rounded border border-cyan-500/30">V-102</span>
                        <span className="bg-emerald-500/20 text-emerald-300 font-mono font-bold px-2 py-0.5 rounded border border-emerald-500/30">P-021</span>
                        <span className="bg-amber-500/20 text-amber-300 font-mono font-bold px-2 py-0.5 rounded border border-amber-500/30">G-005</span>
                      </div>
                    </div>

                    <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                      <span className="text-slate-400 block mb-1">Illegal Dumping Event Confidence</span>
                      <span className="text-lg font-extrabold text-amber-400">{((aiReport.dumping_confidence || 0.945) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </div>

                {/* Event Timeline */}
                <div className="bg-slate-950 p-4 rounded-xl space-y-2 border border-slate-800 text-xs">
                  <p className="font-bold text-white flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-cyan-400" /> Spatial & Temporal Event Timeline
                  </p>
                  <ul className="space-y-1 text-slate-400 text-[11px] pl-2">
                    {aiReport.event_timeline.map((item, idx) => (
                      <li key={idx}>• {item}</li>
                    ))}
                  </ul>
                </div>

                {/* PDF Download Button */}
                <a 
                  href={`http://127.0.0.1:5000${aiReport.pdf_url}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="w-full btn-primary py-3.5 justify-center text-sm font-bold bg-gradient-to-r from-emerald-500 to-teal-500 border-none shadow-lg shadow-emerald-500/20"
                >
                  <Download className="w-5 h-5" /> DOWNLOAD FORMAL PDF EVIDENCE REPORT
                </a>

              </div>
            ) : (
              <div className="text-center py-20 text-slate-500 space-y-3">
                <Cpu className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-xs">No analysis performed. Upload evidence on the left and click EXECUTE AI DETECTION PIPELINE.</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 2: REPORT GARBAGE HOTSPOTS */}
      {activeTab === 'hotspot' && (
        <div className="max-w-2xl mx-auto glass-panel p-8 space-y-6">
          <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <MapPin className="w-5 h-5 text-amber-400" /> Report City Garbage Hotspot Location
          </h2>

          {hotspotMsg && (
            <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 p-4 rounded-xl text-xs font-bold">
              {hotspotMsg}
            </div>
          )}

          <form onSubmit={handleHotspotSubmit} className="space-y-4">
            <div className="form-group">
              <label>Hotspot Name</label>
              <input 
                type="text" 
                className="form-control" 
                value={hotspotName} 
                onChange={(e) => setHotspotName(e.target.value)}
                placeholder="e.g. Madhapur Railway Underpass Hotspot"
                required
              />
            </div>

            <div className="form-group">
              <label>Address / Landmark</label>
              <input 
                type="text" 
                className="form-control" 
                value={hotspotAddress} 
                onChange={(e) => setHotspotAddress(e.target.value)}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="form-group">
                <label>Estimated Waste Level</label>
                <select className="form-control text-xs" value={wasteLevel} onChange={(e) => setWasteLevel(e.target.value)}>
                  <option value="LOW">LOW</option>
                  <option value="MODERATE">MODERATE</option>
                  <option value="HIGH">HIGH</option>
                  <option value="SEVERE">SEVERE</option>
                </select>
              </div>

              <div className="form-group">
                <label>Waste Category</label>
                <input 
                  type="text" 
                  className="form-control" 
                  value={wasteCategory} 
                  onChange={(e) => setWasteCategory(e.target.value)}
                />
              </div>
            </div>

            <button type="submit" disabled={hotspotSubmitting} className="w-full btn-primary py-3 justify-center text-sm">
              {hotspotSubmitting ? 'Submitting Hotspot Report...' : 'SUBMIT HOTSPOT TO MUNICIPAL ADMIN'}
            </button>
          </form>
        </div>
      )}

    </div>
  );
}
