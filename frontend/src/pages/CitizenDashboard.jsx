import React, { useState, useEffect } from 'react';
import { 
  Camera, Upload, Search, CreditCard, AlertCircle, CheckCircle2, 
  MapPin, FileText, Sparkles, RefreshCw, Leaf, Check, MessageSquare, Send
} from 'lucide-react';
import { apiRequest } from '../api/client';

export default function CitizenDashboard({ user, token }) {
  const [activeTab, setActiveTab] = useState('penalties');
  
  // 1. Penalty Search & Payment State
  const [searchVehicle, setSearchVehicle] = useState('TS09AB1234');
  const [penalties, setPenalties] = useState([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedFine, setSelectedFine] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [paymentProcessing, setPaymentProcessing] = useState(false);
  const [paymentSuccessMsg, setPaymentSuccessMsg] = useState('');

  // 2. Appeal State
  const [selectedAppealFine, setSelectedAppealFine] = useState(null);
  const [appealSubject, setAppealSubject] = useState('Disputed Fine / Vehicle Responsibility');
  const [appealMessage, setAppealMessage] = useState('');
  const [appealSubmitting, setAppealSubmitting] = useState(false);
  const [appealMsg, setAppealMsg] = useState('');

  // 3. Scan Garbage State
  const [scanFile, setScanFile] = useState(null);
  const [scanPreview, setScanPreview] = useState(null);
  const [scanLoading, setScanLoading] = useState(false);
  const [scanResult, setScanResult] = useState(null);

  // 4. Complaint State
  const [complaintForm, setComplaintForm] = useState({
    title: '', description: '', phone: user?.phone || '', address: 'Banjara Hills, Hyderabad',
    latitude: 17.4156, longitude: 78.4347
  });
  const [complaintFile, setComplaintFile] = useState(null);
  const [complaintSubmitting, setComplaintSubmitting] = useState(false);
  const [complaintsList, setComplaintsList] = useState([]);
  const [complaintMessage, setComplaintMessage] = useState('');
  const [geoLocating, setGeoLocating] = useState(false);

  useEffect(() => {
    handleSearchPenalty();
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    try {
      const data = await apiRequest('/api/citizen/complaints');
      if (data.complaints) setComplaintsList(data.complaints);
    } catch (e) {
      console.log(e);
    }
  };

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }
    setGeoLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setComplaintForm(prev => ({
          ...prev,
          latitude: parseFloat(pos.coords.latitude.toFixed(4)),
          longitude: parseFloat(pos.coords.longitude.toFixed(4)),
          address: `GPS: ${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E`
        }));
        setGeoLocating(false);
      },
      (err) => {
        console.error('GPS Geolocation Error:', err);
        alert('Could not retrieve GPS coordinates. Please allow location permissions.');
        setGeoLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleScanUpload = async (e) => {
    e.preventDefault();
    if (!scanFile) return;

    setScanLoading(true);
    setScanResult(null);

    const formData = new FormData();
    formData.append('image', scanFile);

    try {
      const data = await apiRequest('/api/citizen/scan-garbage', {
        method: 'POST',
        body: formData
      });
      if (data.result) {
        setScanResult(data.result);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setScanLoading(false);
    }
  };

  const handleComplaintSubmit = async (e) => {
    e.preventDefault();
    setComplaintSubmitting(true);
    setComplaintMessage('');

    const formData = new FormData();
    formData.append('title', complaintForm.title);
    formData.append('description', complaintForm.description);
    formData.append('phone', complaintForm.phone);
    formData.append('address', complaintForm.address);
    formData.append('latitude', complaintForm.latitude);
    formData.append('longitude', complaintForm.longitude);
    if (complaintFile) formData.append('image', complaintFile);

    try {
      const data = await apiRequest('/api/citizen/complaints', {
        method: 'POST',
        body: formData
      });
      setComplaintMessage(`Complaint submitted successfully! Code: ${data.complaint_code}`);
      fetchComplaints();
      setComplaintForm({ title: '', description: '', phone: user?.phone || '', address: 'Banjara Hills, Hyderabad', latitude: 17.4156, longitude: 78.4347 });
      setComplaintFile(null);
    } catch (err) {
      setComplaintMessage('Error submitting complaint');
    } finally {
      setComplaintSubmitting(false);
    }
  };

  const handleSearchPenalty = async (e) => {
    if (e) e.preventDefault();
    setSearchLoading(true);
    setPaymentSuccessMsg('');
    try {
      const data = await apiRequest(`/api/citizen/penalties?vehicle=${searchVehicle.trim().toUpperCase()}`);
      setPenalties(data.penalties || []);
    } catch (e) {
      console.log(e);
    } finally {
      setSearchLoading(false);
    }
  };

  const handlePayFine = async () => {
    if (!selectedFine) return;
    setPaymentProcessing(true);

    try {
      const data = await apiRequest('/api/citizen/pay-fine', {
        method: 'POST',
        body: JSON.stringify({
          fine_id: selectedFine.fine_id,
          payment_method: paymentMethod
        })
      });

      setPaymentSuccessMsg(`Payment Successful! Receipt Generated. Txn ID: ${data.transaction_id}`);
      setSelectedFine(null);
      handleSearchPenalty();
    } catch (err) {
      console.error(err);
    } finally {
      setPaymentProcessing(false);
    }
  };

  const handleSendAppeal = async (e) => {
    e.preventDefault();
    if (!selectedAppealFine || !appealMessage) return;

    setAppealSubmitting(true);
    setAppealMsg('');

    try {
      const data = await apiRequest('/api/citizen/appeal', {
        method: 'POST',
        body: JSON.stringify({
          fine_id: selectedAppealFine.fine_id,
          vehicle_number: selectedAppealFine.vehicle_number,
          subject: appealSubject,
          message: appealMessage
        })
      });

      setAppealMsg('Appeal submitted successfully! Municipal Admin will review your message.');
      setSelectedAppealFine(null);
      setAppealMessage('');
    } catch (err) {
      setAppealMsg('Error submitting appeal');
    } finally {
      setAppealSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 glass-panel p-6 border-cyan-500/30">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase mb-1">
            Citizen Portal
          </div>
          <h1 className="text-2xl font-bold text-white font-outfit">Welcome, {user?.name || 'Citizen'}</h1>
          <p className="text-xs text-slate-400">Search vehicle penalties, submit fine appeals, and report garbage complaints with live GPS.</p>
        </div>

        {/* Dashboard Tabs */}
        <div className="flex gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <button 
            onClick={() => { setActiveTab('penalties'); handleSearchPenalty(); }}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'penalties' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <CreditCard className="w-4 h-4" /> 1. KNOW YOUR PENALTIES
          </button>

          <button 
            onClick={() => setActiveTab('scan')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'scan' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Camera className="w-4 h-4" /> 2. AI Waste Classifier
          </button>
          
          <button 
            onClick={() => setActiveTab('complaint')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              activeTab === 'complaint' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-4 h-4" /> 3. Submit Complaint
          </button>
        </div>
      </div>

      {/* TAB 1: KNOW YOUR PENALTIES & PAYMENT */}
      {activeTab === 'penalties' && (
        <div className="space-y-8">
          
          <div className="glass-panel p-6 space-y-6 max-w-2xl mx-auto text-center">
            <div className="space-y-2">
              <h2 className="text-2xl font-bold text-white font-outfit flex items-center justify-center gap-2">
                <CreditCard className="w-6 h-6 text-amber-400" /> KNOW YOUR PENALTIES
              </h2>
              <p className="text-xs text-slate-400">Enter registration number to search AI-verified illegal dumping violation fines.</p>
            </div>

            <form onSubmit={handleSearchPenalty} className="flex gap-3 max-w-md mx-auto">
              <input 
                type="text" 
                className="form-control text-center text-lg font-mono tracking-widest uppercase font-bold" 
                value={searchVehicle}
                onChange={(e) => setSearchVehicle(e.target.value)}
                placeholder="e.g. TS09AB1234" 
                required
              />
              <button type="submit" className="btn-primary shrink-0 px-6">
                <Search className="w-5 h-5" /> SEARCH
              </button>
            </form>
            <p className="text-[11px] text-cyan-400 font-mono">
  Search any vehicle number with an issued fine.
</p>
      
          </div>

          {paymentSuccessMsg && (
            <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 p-4 rounded-xl text-sm font-bold text-center max-w-2xl mx-auto">
              {paymentSuccessMsg}
            </div>
          )}

          {appealMsg && (
            <div className="bg-purple-500/15 border border-purple-500/40 text-purple-300 p-4 rounded-xl text-sm font-bold text-center max-w-2xl mx-auto">
              {appealMsg}
            </div>
          )}

          {/* Penalties Results Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {penalties.map((pen) => (
              <div key={pen.fine_id} className="glass-panel p-6 space-y-4 border-amber-500/30 relative">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">Vehicle Registration Number</span>
                    <h3 className="text-xl font-extrabold text-white font-mono">{pen.vehicle_number}</h3>
                  </div>
                  <span className={`badge ${pen.status === 'PAID' ? 'badge-paid' : 'badge-unpaid'}`}>
                    {pen.status}
                  </span>
                </div>

                <div className="space-y-2 text-xs text-slate-300 bg-slate-900/80 p-4 rounded-xl border border-slate-800">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Violation Code:</span>
                    <span className="font-mono font-bold text-cyan-400">{pen.incident_code}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Location:</span>
                    <span className="font-medium text-slate-200">{pen.location}</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-800 pt-2 font-bold text-sm">
                    <span className="text-white">Fine Amount:</span>
                    <span className="text-amber-400 text-base">₹{pen.amount}</span>
                  </div>
                </div>

                {pen.status === 'UNPAID' ? (
                  <div className="flex gap-3">
                    <button 
                      onClick={() => setSelectedFine(pen)}
                      className="w-1/2 btn-primary py-2.5 justify-center text-xs shadow-lg shadow-amber-500/20 bg-gradient-to-r from-amber-500 to-orange-500 border-none"
                    >
                      PAY FINE (₹{pen.amount})
                    </button>
                    <button 
                      onClick={() => setSelectedAppealFine(pen)}
                      className="w-1/2 btn-secondary py-2.5 justify-center text-xs border-purple-500/30 text-purple-300 hover:bg-purple-500/10"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> APPEAL ISSUE
                    </button>
                  </div>
                ) : (
                  <div className="text-center py-2 bg-emerald-500/10 text-emerald-400 font-bold rounded-xl text-xs border border-emerald-500/30 flex items-center justify-center gap-2">
                    <Check className="w-4 h-4" /> Fine Cleared • Incident Closed
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>
      )}
      {!searchLoading && penalties.length === 0 && (
  <div className="max-w-2xl mx-auto text-center p-8 rounded-xl border border-slate-800 bg-slate-900/50">
    <AlertCircle className="w-8 h-8 text-slate-500 mx-auto mb-3" />
    <p className="text-sm font-bold text-slate-300">
      No penalties found for {searchVehicle.trim().toUpperCase() || "this vehicle"}.
    </p>
    <p className="text-xs text-slate-500 mt-2">
      A penalty appears here after the corresponding violation has been reviewed and approved by the admin.
    </p>
  </div>
)}

      {/* TAB 2: SCAN GARBAGE */}
      {activeTab === 'scan' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          
          <div className="glass-panel p-6 space-y-6">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
                <Camera className="w-5 h-5 text-cyan-400" /> AI Deep Learning Waste Classifier
              </h2>
              <p className="text-xs text-slate-400">Upload a photo of waste (plastic bottle, food peel, paper, glass) for instant AI identification.</p>
            </div>

            <form onSubmit={handleScanUpload} className="space-y-4">
              <div className="border-2 border-dashed border-slate-700 hover:border-cyan-500/50 rounded-2xl p-8 text-center space-y-3 cursor-pointer bg-slate-900/40">
                {scanPreview ? (
                  <img src={scanPreview} alt="Preview" className="max-h-48 mx-auto rounded-xl shadow-lg" />
                ) : (
                  <>
                    <Upload className="w-10 h-10 text-cyan-400 mx-auto" />
                    <p className="text-xs text-slate-300 font-semibold">Click or drag image file to upload</p>
                    <p className="text-[11px] text-slate-500">Supports JPG, PNG, WEBP (Banana peel, plastic bottle, paper)</p>
                  </>
                )}
                <input 
                  type="file" 
                  accept="image/*" 
                  className="hidden" 
                  id="scan-file-input"
                  onChange={(e) => {
                    if (e.target.files[0]) {
                      setScanFile(e.target.files[0]);
                      setScanPreview(URL.createObjectURL(e.target.files[0]));
                    }
                  }}
                />
                <label htmlFor="scan-file-input" className="block btn-secondary text-xs w-max mx-auto cursor-pointer">
                  Select Photograph
                </label>
              </div>

              <button 
                type="submit" 
                disabled={!scanFile || scanLoading}
                className="w-full btn-primary py-3 justify-center text-sm"
              >
                {scanLoading ? 'Analyzing AI Computer Vision Model...' : 'ANALYSE WASTE WITH AI'}
              </button>
            </form>
          </div>

          {/* AI Scan Result Card */}
          <div className="glass-panel p-6 space-y-6">
            <h3 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" /> AI Classification Results
            </h3>

            {scanResult ? (
              <div className="space-y-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <p className="text-xs text-slate-400 font-medium">Detected Item</p>
                    <p className="text-xl font-bold text-white font-outfit">{scanResult.item}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-400 font-medium">Model Confidence</p>
                    <p className="text-lg font-extrabold text-emerald-400">{(scanResult.confidence * 100).toFixed(1)}%</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Waste Category:</span>
                    <span className="font-bold text-cyan-400 bg-cyan-500/10 px-2.5 py-1 rounded-full border border-cyan-500/30">{scanResult.category}</span>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400">Recommended Bin:</span>
                    <span className="font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/30">{scanResult.bin}</span>
                  </div>
                </div>

                <div className="bg-slate-950 p-4 rounded-xl space-y-2 border border-slate-800 text-xs">
                  <p className="font-bold text-amber-400 flex items-center gap-1.5">
                    <Leaf className="w-4 h-4" /> Recommended Action
                  </p>
                  <p className="text-slate-300 font-medium">{scanResult.action}</p>
                  <p className="text-slate-400 leading-relaxed text-[11px] pt-1">{scanResult.instructions}</p>
                </div>
              </div>
            ) : (
              <div className="text-center py-16 text-slate-500 space-y-2">
                <Camera className="w-12 h-12 text-slate-700 mx-auto" />
                <p className="text-xs">No scan executed yet. Upload an image and click ANALYSE to view AI results.</p>
              </div>
            )}
          </div>

        </div>
      )}

      {/* TAB 3: SUBMIT COMPLAINT WITH LIVE GPS */}
      {activeTab === 'complaint' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="glass-panel p-6 space-y-6 md:col-span-1">
            <h2 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
              <FileText className="w-5 h-5 text-cyan-400" /> Report Garbage Overflow
            </h2>

            {complaintMessage && (
              <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 px-4 py-3 rounded-xl text-xs font-semibold">
                {complaintMessage}
              </div>
            )}

            <form onSubmit={handleComplaintSubmit} className="space-y-4">
              <div className="form-group">
                <label>Complaint Title</label>
                <input 
                  type="text" 
                  className="form-control text-xs" 
                  value={complaintForm.title}
                  onChange={(e) => setComplaintForm({...complaintForm, title: e.target.value})}
                  placeholder="e.g. Garbage dumped near Metro pillar 42" 
                  required
                />
              </div>

              <div className="form-group">
                <label>Description</label>
                <textarea 
                  className="form-control text-xs h-20" 
                  value={complaintForm.description}
                  onChange={(e) => setComplaintForm({...complaintForm, description: e.target.value})}
                  placeholder="Describe waste volume, smell, or hazards..."
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input 
                  type="text" 
                  className="form-control text-xs" 
                  value={complaintForm.phone}
                  onChange={(e) => setComplaintForm({...complaintForm, phone: e.target.value})}
                  required
                />
              </div>

              <div className="form-group">
                <div className="flex justify-between items-center mb-1">
                  <label className="mb-0">Location Address</label>
                  <button 
                    type="button" 
                    onClick={handleUseMyLocation}
                    disabled={geoLocating}
                    className="text-[11px] font-bold text-cyan-400 hover:underline flex items-center gap-1"
                  >
                    <MapPin className="w-3 h-3" /> {geoLocating ? 'Acquiring GPS...' : 'USE CURRENT LOCATION'}
                  </button>
                </div>
                <input 
                  type="text" 
                  className="form-control text-xs" 
                  value={complaintForm.address}
                  onChange={(e) => setComplaintForm({...complaintForm, address: e.target.value})}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="form-group">
                  <label>Latitude</label>
                  <input type="number" step="0.0001" className="form-control text-xs" value={complaintForm.latitude} onChange={(e) => setComplaintForm({...complaintForm, latitude: e.target.value})} />
                </div>
                <div className="form-group">
                  <label>Longitude</label>
                  <input type="number" step="0.0001" className="form-control text-xs" value={complaintForm.longitude} onChange={(e) => setComplaintForm({...complaintForm, longitude: e.target.value})} />
                </div>
              </div>

              <div className="form-group">
                <label>Evidence Image</label>
                <input 
                  type="file" 
                  accept="image/*" 
                  className="form-control text-xs" 
                  onChange={(e) => setComplaintFile(e.target.files[0])}
                />
              </div>

              <button 
                type="submit" 
                disabled={complaintSubmitting}
                className="w-full btn-primary py-3 justify-center text-sm"
              >
                {complaintSubmitting ? 'Submitting Complaint...' : 'SUBMIT COMPLAINT'}
              </button>
            </form>
          </div>

          {/* Complaints Tracker Table */}
          <div className="glass-panel p-6 space-y-6 md:col-span-2">
            <h3 className="text-lg font-bold text-white font-outfit flex items-center gap-2">
              <MapPin className="w-5 h-5 text-cyan-400" /> My Submitted Complaints Status
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-300">
                <thead className="bg-slate-900/80 text-slate-400 uppercase font-bold text-[10px]">
                  <tr>
                    <th className="p-3">Complaint ID</th>
                    <th className="p-3">Title</th>
                    <th className="p-3">Location</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {complaintsList.map((cmp) => (
                    <tr key={cmp.id || cmp.complaint_code} className="hover:bg-slate-900/50">
                      <td className="p-3 font-mono font-bold text-cyan-400">{cmp.complaint_code}</td>
                      <td className="p-3 font-medium text-white">{cmp.title}</td>
                      <td className="p-3 text-slate-400">{cmp.address}</td>
                      <td className="p-3">
                        <span className={`badge ${
                          cmp.status === 'CLOSED' ? 'badge-closed' : 'badge-pending'
                        }`}>
                          {cmp.status}
                        </span>
                      </td>
                      <td className="p-3 text-slate-500">{cmp.created_at?.substring(0,10) || '2026-09-06'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* Mock Payment Gateway Modal */}
      {selectedFine && (
        <div className="modal-overlay">
          <div className="modal-content max-w-md">
            <h3 className="text-xl font-bold text-white font-outfit mb-4">Smart City Payment Gateway</h3>
            <p className="text-xs text-slate-400 mb-4">Paying fine of <span className="text-amber-400 font-bold text-base">₹{selectedFine.amount}</span> for Vehicle <code className="text-cyan-400 font-bold">{selectedFine.vehicle_number}</code></p>

            <div className="space-y-3 mb-6">
              <label className="text-xs text-slate-400 font-semibold block">Select Payment Mode:</label>
              <div className="grid grid-cols-3 gap-3">
                {['UPI', 'CARD', 'NET_BANKING'].map((m) => (
                  <button 
                    key={m}
                    type="button"
                    onClick={() => setPaymentMethod(m)}
                    className={`py-2 rounded-xl text-xs font-bold border ${
                      paymentMethod === m ? 'bg-cyan-500/20 border-cyan-400 text-white' : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {m.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setSelectedFine(null)} className="w-1/2 btn-secondary justify-center text-xs">
                Cancel
              </button>
              <button 
                onClick={handlePayFine} 
                disabled={paymentProcessing}
                className="w-1/2 btn-primary justify-center text-xs py-3 bg-gradient-to-r from-emerald-500 to-teal-500"
              >
                {paymentProcessing ? 'Processing Payment...' : 'CONFIRM PAYMENT'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Citizen Fine Appeal Modal */}
      {selectedAppealFine && (
        <div className="modal-overlay">
          <div className="modal-content max-w-md">
            <h3 className="text-xl font-bold text-white font-outfit mb-2">Submit Fine Appeal to Admin</h3>
            <p className="text-xs text-slate-400 mb-4">Vehicle Number: <code className="text-cyan-400 font-bold">{selectedAppealFine.vehicle_number}</code> (Fine ID #{selectedAppealFine.fine_id})</p>

            <form onSubmit={handleSendAppeal} className="space-y-4">
              <div className="form-group">
                <label className="text-xs text-slate-300">Appeal Subject</label>
                <input 
                  type="text" 
                  className="form-control text-xs" 
                  value={appealSubject}
                  onChange={(e) => setAppealSubject(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="text-xs text-slate-300">Appeal Message & Explanation</label>
                <textarea 
                  className="form-control text-xs h-24" 
                  value={appealMessage}
                  onChange={(e) => setAppealMessage(e.target.value)}
                  placeholder="Explain why this fine is being disputed (e.g., vehicle transferred, wrong location)..."
                  required
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setSelectedAppealFine(null)} className="w-1/2 btn-secondary justify-center text-xs">
                  Cancel
                </button>
                <button 
                  type="submit" 
                  disabled={appealSubmitting}
                  className="w-1/2 btn-primary justify-center text-xs py-3 bg-gradient-to-r from-purple-600 to-indigo-600 border-none"
                >
                  <Send className="w-3.5 h-3.5" /> {appealSubmitting ? 'Sending Appeal...' : 'SUBMIT APPEAL'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
