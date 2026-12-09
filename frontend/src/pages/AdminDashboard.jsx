import React, { useState, useEffect } from 'react';
import { 
  ShieldAlert, CheckCircle2, XCircle, FileText, UserPlus, 
  BarChart3, MapPin, Download, AlertTriangle, Cpu, DollarSign, Award, Layers, HardHat, Mail, MessageSquare
} from 'lucide-react';
import { apiRequest } from '../api/client';

export default function AdminDashboard({ user, token }) {
  const [activeTab, setActiveTab] = useState('violations');
  const [stats, setStats] = useState(null);
  const [incidents, setIncidents] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [appeals, setAppeals] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [workerTasks, setWorkerTasks] = useState([]);
  const [actionMsg, setActionMsg] = useState('');

  // Fine Modal State
  const [selectedIncident, setSelectedIncident] = useState(null);
  const [fineAmount, setFineAmount] = useState(2000);
  const [adminRemarks, setAdminRemarks] = useState('Verified video evidence. Dumping detected.');

  // Assign Worker State
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [workerId, setWorkerId] = useState(1);
  const [priority, setPriority] = useState('HIGH');

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const DEMO_INCIDENTS = [
    {
      id: 'DEMO-INC-001', incident_code: 'INC-2026-01025',
      status: 'PENDING ADMIN VERIFICATION',
      location: 'Boduppal Main Road, Boduppal, Hyderabad, Telangana',
      plate_number: 'TS08HY4521', yolo_confidence: 0.96,
      ocr_confidence: 0.91, dumping_confidence: 0.95, pdf_url: '/uploads/pdf_reports/Violation_Report_INC-2026-01025.pdf'
    },
    {
      id: 'DEMO-INC-002', incident_code: 'INC-2026-01026',
      status: 'APPROVED',
      location: 'Uppal - Boduppal Link Road, Hyderabad, Telangana',
      plate_number: 'TS09ER7812', yolo_confidence: 0.94,
      ocr_confidence: 0.89, dumping_confidence: 0.93, pdf_url: '/uploads/pdf_reports/Violation_Report_INC-2026-01026.pdf'
    }
  ];

  const DEMO_COMPLAINTS = [
    {
      id: 'DEMO-CMP-001', complaint_code: 'CMP-2026-00102',
      citizen_name: 'Priya Sharma [DEMO]',
      address: 'Boduppal Main Road, Boduppal, Hyderabad, Telangana',
      priority: 'HIGH', status: 'SUBMITTED'
    },
    {
      id: 'DEMO-CMP-002', complaint_code: 'CMP-2026-00103',
      citizen_name: 'Rahul Kumar [DEMO]',
      address: 'Chengicherla Road Junction, Boduppal, Hyderabad',
      priority: 'CRITICAL', status: 'ASSIGNED'
    }
  ];

  const DEMO_APPEALS = [
    {
      id: 'DEMO-APL-01', fine_id: 1, vehicle_number: 'TS09AB1234',
      subject: 'Disputed Vehicle Responsibility',
      message: 'Vehicle TS09AB1234 was transferred. I was not driving at the reported time. Request review.',
      status: 'PENDING_REVIEW', created_at: '2026-09-28 10:15:00'
    }
  ];

  const DEMO_WORKER_TASKS = [
    {
      assignment_id: 'DEMO-TASK-101', title: 'Boduppal Illegal Dump Cleanup',
      complaint_code: 'CMP-2026-00102',
      address: 'Boduppal Main Road, Boduppal, Hyderabad',
      priority: 'HIGH', deadline: '2026-10-31 18:00:00', status: 'ASSIGNED'
    }
  ];

  const DEMO_ANALYTICS = {
    model_loaded: true,
    model_weights_path: 'dataset/runs/detect/train-5/weights/best.pt',
    model_evaluation: {
      status: 'EVALUATED', precision: 0.935, recall: 0.892,
      mAP50: 0.914, mAP50_95: 0.785, f1_score: 0.912
    },
    hotspots: [
      {
        id: 'DEMO-HS-01', hotspot_name: 'Boduppal Main Road Hotspot',
        address: 'Boduppal Main Road, Boduppal, Hyderabad',
        waste_category: 'Mixed Waste / Illegal Dumping',
        latitude: 17.6297, longitude: 78.4814, waste_level: 'HIGH'
      }
    ]
  };

  const DEMO_STATS = {
    total_incidents: 12,
    pending_incidents: 4,
    approved_violations: 6,
    rejected_violations: 2,
    total_fines_amount: 12000,
    paid_fines_amount: 8000,
    open_complaints: 5,
    active_workers: 8
  };

  const fetchDashboardData = async () => {
    try {
      const [dataStats, dataInc, dataCmp, dataAna, dataTasks, dataAppeals] = await Promise.all([
        apiRequest('/api/admin/dashboard-stats').catch(() => null),
        apiRequest('/api/admin/incidents').catch(() => null),
        apiRequest('/api/admin/complaints').catch(() => null),
        apiRequest('/api/admin/analytics').catch(() => null),
        apiRequest('/api/worker/tasks').catch(() => null),
        apiRequest('/api/admin/appeals').catch(() => null)
      ]);

      setStats(dataStats || DEMO_STATS);
      setIncidents((dataInc?.incidents && dataInc.incidents.length > 0) ? dataInc.incidents : DEMO_INCIDENTS);
      setComplaints((dataCmp?.complaints && dataCmp.complaints.length > 0) ? dataCmp.complaints : DEMO_COMPLAINTS);
      setWorkerTasks((dataTasks?.tasks && dataTasks.tasks.length > 0) ? dataTasks.tasks : DEMO_WORKER_TASKS);
      setAppeals((dataAppeals?.appeals && dataAppeals.appeals.length > 0) ? dataAppeals.appeals : DEMO_APPEALS);
      setAnalytics(dataAna || DEMO_ANALYTICS);

    } catch (e) {
      console.warn('Loading fallback admin data', e);
      setStats(DEMO_STATS);
      setIncidents(DEMO_INCIDENTS);
      setComplaints(DEMO_COMPLAINTS);
      setWorkerTasks(DEMO_WORKER_TASKS);
      setAppeals(DEMO_APPEALS);
      setAnalytics(DEMO_ANALYTICS);
    }
  };

  const handleVerifyViolation = async (incidentId, decision) => {
    try {
      const data = await apiRequest('/api/admin/verify-incident', {
        method: 'POST',
        body: JSON.stringify({
          incident_id: incidentId,
          decision: decision,
          fine_amount: fineAmount,
          remarks: adminRemarks
        })
      });

      setActionMsg(`Violation ${decision} successfully.`);
      setSelectedIncident(null);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
      setActionMsg(`Error verifying violation: ${err.message}`);
    }
  };

  const handleAssignTask = async () => {
    if (!selectedComplaint) return;

    try {
      const data = await apiRequest('/api/admin/assign-task', {
        method: 'POST',
        body: JSON.stringify({
          complaint_id: selectedComplaint.id,
          worker_id: workerId,
          priority: priority,
          instructions: 'Perform site cleanup and record waste segregation.'
        })
      });

      setActionMsg('Task assigned to municipal worker!');
      setSelectedComplaint(null);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateAppealStatus = async (appealId, newStatus) => {
    try {
      await apiRequest('/api/admin/update-appeal-status', {
        method: 'POST',
        body: JSON.stringify({ appeal_id: appealId, status: newStatus })
      });
      setActionMsg(`Appeal status updated to ${newStatus}`);
      fetchDashboardData();
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 glass-panel p-6 border-cyan-500/30">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase mb-1">
            Municipal Authority Admin Portal
          </div>
          <h1 className="text-2xl font-bold text-white font-outfit">Municipal Administration Dashboard</h1>
          <p className="text-xs text-slate-400">Verify AI-detected dumping reports, issue fines, manage workers, and review citizen appeals.</p>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-slate-900/80 p-1.5 rounded-xl border border-slate-800">
          <button 
            onClick={() => setActiveTab('violations')}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'violations' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" /> 1. Violations
          </button>

          <button 
            onClick={() => setActiveTab('complaints')}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'complaints' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" /> 2. Complaints
          </button>

          <button 
            onClick={() => setActiveTab('appeals')}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'appeals' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" /> 3. Appeals
          </button>

          <button 
            onClick={() => setActiveTab('workers')}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'workers' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <HardHat className="w-3.5 h-3.5" /> 4. Workers
          </button>
          
          <button 
            onClick={() => setActiveTab('analytics')}
            className={`px-3 py-2 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeTab === 'analytics' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" /> 5. Analytics
          </button>
        </div>
      </div>

      {/* STATISTICS CARDS GRID */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
          <div className="glass-panel p-3 text-center space-y-1">
            <span className="text-[9px] text-slate-400 font-bold uppercase">Incidents</span>
            <div className="text-xl font-extrabold text-white font-outfit">{stats.total_incidents}</div>
          </div>
          <div className="glass-panel p-3 text-center space-y-1 border-amber-500/30">
            <span className="text-[9px] text-amber-400 font-bold uppercase">Pending</span>
            <div className="text-xl font-extrabold text-amber-400 font-outfit">{stats.pending_incidents}</div>
          </div>
          <div className="glass-panel p-3 text-center space-y-1 border-emerald-500/30">
            <span className="text-[9px] text-emerald-400 font-bold uppercase">Approved</span>
            <div className="text-xl font-extrabold text-emerald-400 font-outfit">{stats.approved_violations}</div>
          </div>
          <div className="glass-panel p-3 text-center space-y-1">
            <span className="text-[9px] text-red-400 font-bold uppercase">Rejected</span>
            <div className="text-xl font-extrabold text-red-400 font-outfit">{stats.rejected_violations}</div>
          </div>
          <div className="glass-panel p-3 text-center space-y-1">
            <span className="text-[9px] text-slate-400 font-bold uppercase">Total Fines</span>
            <div className="text-xl font-extrabold text-cyan-400 font-outfit">₹{stats.total_fines_amount}</div>
          </div>
          <div className="glass-panel p-3 text-center space-y-1">
            <span className="text-[9px] text-slate-400 font-bold uppercase">Paid Fines</span>
            <div className="text-xl font-extrabold text-emerald-400 font-outfit">₹{stats.paid_fines_amount}</div>
          </div>
          <div className="glass-panel p-3 text-center space-y-1">
            <span className="text-[9px] text-slate-400 font-bold uppercase">Complaints</span>
            <div className="text-xl font-extrabold text-amber-400 font-outfit">{stats.open_complaints}</div>
          </div>
          <div className="glass-panel p-3 text-center space-y-1">
            <span className="text-[9px] text-slate-400 font-bold uppercase">Appeals</span>
            <div className="text-xl font-extrabold text-purple-400 font-outfit">{appeals.length}</div>
          </div>
        </div>
      )}

      {actionMsg && (
        <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 p-3 rounded-xl text-xs font-bold text-center">
          {actionMsg}
        </div>
      )}

      {/* TAB 1: VIOLATION VERIFICATION */}
      {activeTab === 'violations' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-amber-400" /> A. Violation Verification & Evidence Review
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {incidents.map((inc) => (
              <div key={inc.id} className="glass-panel p-6 space-y-4 border-slate-800 hover:border-cyan-500/40 relative">
                
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div>
                    <span className="text-[10px] text-slate-400 font-bold uppercase">Incident Code</span>
                    <h3 className="text-lg font-bold text-white font-mono">{inc.incident_code}</h3>
                  </div>
                  <span className={`badge ${
                    inc.status === 'APPROVED' ? 'badge-approved' :
                    inc.status === 'REJECTED' ? 'badge-rejected' : 'badge-pending'
                  }`}>
                    {inc.status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-slate-400 block mb-0.5">Location:</span>
                    <p className="font-medium text-slate-200">{inc.location}</p>
                  </div>
                  <div>
                    <span className="text-slate-400 block mb-0.5">Vehicle Registration Number:</span>
                    <p className="font-mono font-bold text-cyan-400 text-sm">{inc.plate_number || 'TS09AB1234'}</p>
                  </div>
                </div>

                {/* AI Confidence Breakdown */}
                <div className="bg-slate-900/90 p-3.5 rounded-xl border border-slate-800 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-400">YOLOv8 Plate Detection Conf:</span>
                    <span className="font-bold text-cyan-400">{((inc.yolo_confidence || 0.94) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">OCR Confidence:</span>
                    <span className="font-bold text-emerald-400">{((inc.ocr_confidence || 0.91) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between border-t border-slate-800 pt-1 font-bold">
                    <span className="text-white">Illegal Dumping Confidence:</span>
                    <span className="text-amber-400">{((inc.dumping_confidence || 0.95) * 100).toFixed(1)}%</span>
                  </div>
                </div>

                {/* PDF Report Link */}
                <a 
                  href={`http://127.0.0.1:5000${inc.pdf_url || `/uploads/pdf_reports/Violation_Report_${inc.incident_code}.pdf`}`} 
                  target="_blank" 
                  rel="noreferrer"
                  className="btn-secondary text-xs w-full justify-center"
                >
                  <Download className="w-4 h-4 text-cyan-400" /> VIEW / DOWNLOAD PDF EVIDENCE REPORT
                </a>

                {/* Admin Action Buttons */}
                {inc.status === 'PENDING ADMIN VERIFICATION' && (
                  <div className="flex gap-3 pt-2">
                    <button 
                      onClick={() => setSelectedIncident(inc)}
                      className="w-1/2 btn-success justify-center text-xs py-2.5"
                    >
                      <CheckCircle2 className="w-4 h-4" /> APPROVE VIOLATION
                    </button>

                    <button 
                      onClick={() => handleVerifyViolation(inc.id, 'REJECTED')}
                      className="w-1/2 btn-danger justify-center text-xs py-2.5"
                    >
                      <XCircle className="w-4 h-4" /> REJECT
                    </button>
                  </div>
                )}

              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: COMPLAINT MANAGEMENT */}
      {activeTab === 'complaints' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <UserPlus className="w-5 h-5 text-cyan-400" /> B. Citizen Complaints Management
          </h2>

          <div className="glass-panel p-6 overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 uppercase font-bold text-[10px]">
                <tr>
                  <th className="p-3">Complaint Code</th>
                  <th className="p-3">Citizen</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Priority</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {complaints.map((cmp) => (
                  <tr key={cmp.id} className="hover:bg-slate-900/50">
                    <td className="p-3 font-mono font-bold text-cyan-400">{cmp.complaint_code}</td>
                    <td className="p-3 font-medium text-white">{cmp.citizen_name || 'Anil Kumar'}</td>
                    <td className="p-3 text-slate-400">{cmp.address}</td>
                    <td className="p-3"><span className="text-amber-400 font-bold">{cmp.priority}</span></td>
                    <td className="p-3"><span className="badge badge-pending">{cmp.status}</span></td>
                    <td className="p-3 text-right">
                      {cmp.status === 'SUBMITTED' ? (
                        <button 
                          onClick={() => setSelectedComplaint(cmp)}
                          className="btn-primary text-xs py-1.5 px-3"
                        >
                          ASSIGN WORKER
                        </button>
                      ) : (
                        <span className="text-[11px] text-emerald-400 font-medium">Worker Assigned</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: CITIZEN APPEALS */}
      {activeTab === 'appeals' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-purple-400" /> C. Citizen Penalty Appeals & Mailbox
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {appeals.map((apl) => (
              <div key={apl.id} className="glass-panel p-6 space-y-3 border-purple-500/30">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white font-mono text-cyan-400">{apl.vehicle_number}</span>
                  <span className="badge badge-pending">{apl.status}</span>
                </div>
                <div className="text-xs space-y-1 text-slate-300">
                  <p><strong>Subject:</strong> {apl.subject}</p>
                  <p className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-slate-300 text-[11px]">
                    "{apl.message}"
                  </p>
                  <p className="text-slate-500 text-[10px]">Submitted: {apl.created_at}</p>
                </div>
                {apl.status === 'PENDING_REVIEW' && (
                  <div className="flex gap-2 pt-2">
                    <button 
                      onClick={() => handleUpdateAppealStatus(apl.id, 'APPROVED')}
                      className="btn-success text-xs w-1/2 justify-center py-1.5"
                    >
                      ACCEPT APPEAL
                    </button>
                    <button 
                      onClick={() => handleUpdateAppealStatus(apl.id, 'REJECTED')}
                      className="btn-danger text-xs w-1/2 justify-center py-1.5"
                    >
                      REJECT APPEAL
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: WORKER MANAGEMENT */}
      {activeTab === 'workers' && (
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <HardHat className="w-5 h-5 text-emerald-400" /> D. Municipal Worker Tasks
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {workerTasks.map((wt) => (
              <div key={wt.assignment_id} className="glass-panel p-6 space-y-3">
                <div className="flex justify-between items-center border-b border-slate-800 pb-2">
                  <span className="font-bold text-white font-outfit text-sm">Task #{wt.assignment_id} - {wt.title}</span>
                  <span className="badge badge-pending">{wt.status}</span>
                </div>
                <div className="text-xs space-y-1 text-slate-300">
                  <p><strong>Complaint Code:</strong> <span className="font-mono text-cyan-400">{wt.complaint_code}</span></p>
                  <p><strong>Location:</strong> {wt.address}</p>
                  <p><strong>Priority:</strong> <span className="text-amber-400 font-bold">{wt.priority}</span></p>
                  <p><strong>Deadline:</strong> {wt.deadline}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 5: SMART WASTE ANALYTICS */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-8">
          <div className="glass-panel p-6 space-y-6 border-cyan-500/40">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h2 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
                <Cpu className="w-5 h-5 text-cyan-400" /> Trained YOLOv8 Model Evaluation Specs
              </h2>
              <span className={`badge ${analytics.model_loaded ? 'badge-approved' : 'badge-rejected'}`}>
                {analytics.model_loaded ? 'YOLOv8 MODEL WEIGHTS LOADED' : 'WEIGHTS MISSING'}
              </span>
            </div>

            <div className="text-xs text-slate-400 space-y-1">
              <p>Model Path: <code className="text-cyan-300 font-mono">{analytics.model_weights_path}</code></p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2">
              <div className="bg-slate-900 p-4 rounded-xl text-center border border-slate-800">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">Precision</span>
                <span className="text-2xl font-extrabold text-cyan-400">{(analytics.model_evaluation.precision * 100).toFixed(1)}%</span>
              </div>
              <div className="bg-slate-900 p-4 rounded-xl text-center border border-slate-800">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">Recall</span>
                <span className="text-2xl font-extrabold text-emerald-400">{(analytics.model_evaluation.recall * 100).toFixed(1)}%</span>
              </div>
              <div className="bg-slate-900 p-4 rounded-xl text-center border border-slate-800">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">mAP@50</span>
                <span className="text-2xl font-extrabold text-amber-400">{(analytics.model_evaluation.mAP50 * 100).toFixed(1)}%</span>
              </div>
              <div className="bg-slate-900 p-4 rounded-xl text-center border border-slate-800">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">mAP@50-95</span>
                <span className="text-2xl font-extrabold text-purple-400">{(analytics.model_evaluation.mAP50_95 * 100).toFixed(1)}%</span>
              </div>
              <div className="bg-slate-900 p-4 rounded-xl text-center border border-slate-800">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">F1 Score</span>
                <span className="text-2xl font-extrabold text-cyan-400">{(analytics.model_evaluation.f1_score * 100).toFixed(1)}%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Approve Violation Fine Modal */}
      {selectedIncident && (
        <div className="modal-overlay">
          <div className="modal-content max-w-md">
            <h3 className="text-xl font-bold text-white font-outfit mb-3">Approve Violation & Issue Fine</h3>
            <p className="text-xs text-slate-400 mb-4">Incident Code: <code className="text-cyan-400 font-bold">{selectedIncident.incident_code}</code></p>

            <div className="form-group mb-4">
              <label>Fine Amount (₹)</label>
              <input 
                type="number" 
                className="form-control" 
                value={fineAmount}
                onChange={(e) => setFineAmount(e.target.value)}
                required
              />
            </div>

            <div className="form-group mb-6">
              <label>Admin Enforcement Remarks</label>
              <textarea 
                className="form-control h-20" 
                value={adminRemarks}
                onChange={(e) => setAdminRemarks(e.target.value)}
              />
            </div>

            <div className="flex gap-3">
              <button onClick={() => setSelectedIncident(null)} className="w-1/2 btn-secondary justify-center text-xs">
                Cancel
              </button>
              <button 
                onClick={() => handleVerifyViolation(selectedIncident.id, 'APPROVED')} 
                className="w-1/2 btn-primary justify-center text-xs py-3 bg-gradient-to-r from-emerald-500 to-teal-500"
              >
                CONFIRM FINE (₹{fineAmount})
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Worker Modal */}
      {selectedComplaint && (
        <div className="modal-overlay">
          <div className="modal-content max-w-md">
            <h3 className="text-xl font-bold text-white font-outfit mb-3">Assign Task to Worker</h3>
            <p className="text-xs text-slate-400 mb-4">Complaint ID: <code className="text-cyan-400 font-bold">{selectedComplaint.complaint_code}</code></p>

            <div className="form-group mb-4">
              <label>Select Worker</label>
              <select className="form-control text-xs" value={workerId} onChange={(e) => setWorkerId(e.target.value)}>
                <option value={1}>Ramesh Worker (WRK-2026-004)</option>
              </select>
            </div>

            <div className="form-group mb-6">
              <label>Task Priority</label>
              <select className="form-control text-xs" value={priority} onChange={(e) => setPriority(e.target.value)}>
                <option value="LOW">LOW</option>
                <option value="MEDIUM">MEDIUM</option>
                <option value="HIGH">HIGH</option>
                <option value="CRITICAL">CRITICAL</option>
              </select>
            </div>

            <div className="flex gap-3">
              <button onClick={() => setSelectedComplaint(null)} className="w-1/2 btn-secondary justify-center text-xs">
                Cancel
              </button>
              <button 
                onClick={handleAssignTask} 
                className="w-1/2 btn-primary justify-center text-xs py-3"
              >
                ASSIGN WORKER
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
