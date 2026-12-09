import React from 'react';
import { 
  ShieldCheck, Camera, Cpu, AlertTriangle, CheckCircle2, Truck, 
  CreditCard, Recycle, FileText, ArrowRight, UserCheck, BarChart3, MapPin, Sparkles, Scale
} from 'lucide-react';

export default function LandingPage({ onOpenAuth }) {
  return (
    <div className="space-y-24 pb-16">
      
      {/* 1. HERO SECTION */}
      <section className="relative pt-12 pb-20 px-6 text-center max-w-5xl mx-auto space-y-8">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-bold uppercase tracking-wider animate-pulse">
          <Sparkles className="w-4 h-4" /> Smart City Municipal AI Enforcement System
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white leading-tight font-outfit">
          PARYWEKSH — Proactive, AI-based Recognition for Yard-Waste Event Knowledge, Surveillance, and Handling
        </h1>

        <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed">
          PARYWEKSH utilizes Artificial Intelligence, Computer Vision, custom-trained <span className="text-cyan-400 font-semibold">YOLOv8 License Plate Recognition</span>, EasyOCR, DeepSORT temporal video object tracking, and automated municipal workflows to detect illegal dumping, identify violator vehicles, coordinate cleaning workers, and manage citizen complaints.
        </p>

        {/* Dual Prominent CTA Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-5 pt-4">
          <button 
            onClick={() => onOpenAuth('signup')}
            className="btn-primary text-lg px-8 py-4 shadow-xl shadow-cyan-500/30 pulse-glow"
          >
            <UserCheck className="w-5 h-5" />
            <span>SIGN UP NOW</span>
          </button>
          
          <button 
            onClick={() => onOpenAuth('login')}
            className="btn-secondary text-lg px-8 py-4 border-cyan-500/40 hover:border-cyan-400"
          >
            <ShieldCheck className="w-5 h-5 text-cyan-400" />
            <span>LOGIN TO DASHBOARD</span>
          </button>
        </div>

        {/* Quick Demo Credentials Banner */}
        <div className="pt-6">
          <div className="inline-flex flex-wrap items-center justify-center gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl px-6 py-3 text-xs text-slate-400">
            <span className="text-white font-bold uppercase tracking-wider">Demo Accounts:</span>
            <span>Admin: <code className="text-cyan-400 font-mono">admin/admin</code></span>
            <span>•</span>
            <span>Citizen: <code className="text-cyan-400 font-mono">user/user</code></span>
            <span>•</span>
            <span>Worker: <code className="text-cyan-400 font-mono">worker/worker</code></span>
            <span>•</span>
            <span>Reporter: <code className="text-cyan-400 font-mono">reporter/reporter</code></span>
          </div>
        </div>
      </section>

      {/* 2. IMPACT STATISTICS CARDS */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        <div className="glass-panel p-6 text-center space-y-2">
          <div className="text-3xl font-extrabold text-cyan-400 font-outfit">YOLOv8 Core</div>
          <p className="text-xs text-slate-400 font-medium">License Plate Detection</p>
        </div>
        <div className="glass-panel p-6 text-center space-y-2">
          <div className="text-3xl font-extrabold text-emerald-400 font-outfit">&lt; 5 Sec</div>
          <p className="text-xs text-slate-400 font-medium">AI Evidence Report Time</p>
        </div>
        <div className="glass-panel p-6 text-center space-y-2">
          <div className="text-3xl font-extrabold text-amber-400 font-outfit">High</div>
          <p className="text-xs text-slate-400 font-medium">Accuracy & Confidence</p>
        </div>
        <div className="glass-panel p-6 text-center space-y-2">
          <div className="text-3xl font-extrabold text-cyan-400 font-outfit">4 Roles</div>
          <p className="text-xs text-slate-400 font-medium">Integrated Municipal Portal</p>
        </div>
      </section>

      {/* 3. PROBLEM STATEMENT & HOW IT WORKS */}
      <section className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-bold uppercase">
            <AlertTriangle className="w-4 h-4" /> Urban Waste Challenge
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-outfit">
            Unmonitored Illegal Dumping Hazards Smart Cities
          </h2>
          <p className="text-slate-300 text-sm leading-relaxed">
            Traditional waste management relies on manual reporting after garbage accumulates. Commercial vehicles often dump waste secretly at night in non-designated zones. EcoGuard AI automates detection using surveillance cameras, isolates violator vehicles, extracts plate numbers, and creates legal evidence reports for municipal enforcement.
          </p>
          <ul className="space-y-3 text-sm text-slate-300">
            <li className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Automated camera surveillance & spatial tracking</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Yellow bounding box license plate localization & crop</span>
            </li>
            <li className="flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>Separation of YOLO Plate Conf vs OCR Conf vs Dumping Conf</span>
            </li>
          </ul>
        </div>

        <div className="glass-panel p-8 space-y-6 border-cyan-500/30">
          <h3 className="text-xl font-bold text-white font-outfit flex items-center gap-2">
            <Cpu className="w-5 h-5 text-cyan-400" />
            AI Computer Vision Pipeline
          </h3>

          <div className="space-y-4 text-xs">
            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">1</div>
              <div>
                <p className="font-bold text-white">YOLOv8 License Plate Detection</p>
                <p className="text-slate-400">Loads <code className="text-cyan-300">models/license_plate/best.pt</code> to draw yellow bounding boxes & crop plates.</p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">2</div>
              <div>
                <p className="font-bold text-white">OCR Character Extraction</p>
                <p className="text-slate-400">Preprocesses plate crop & computes distinct OCR confidence (e.g. 91.7%).</p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">3</div>
              <div>
                <p className="font-bold text-white">DeepSORT Object Tracking & Event Logic</p>
                <p className="text-slate-400">Tracks IDs (<code className="text-cyan-300">V-102</code>, <code className="text-cyan-300">P-021</code>, <code className="text-cyan-300">G-005</code>) to confirm illegal dumping movement.</p>
              </div>
            </div>

            <div className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-cyan-500/20 text-cyan-400 font-bold flex items-center justify-center shrink-0">4</div>
              <div>
                <p className="font-bold text-white">Formal ReportLab PDF Evidence</p>
                <p className="text-slate-400">Generates downloadable legal PDF report marked <code className="text-amber-400 font-bold">PENDING ADMIN VERIFICATION</code>.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. SYSTEM FEATURES GRID */}
      <section className="max-w-7xl mx-auto px-6 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-3xl font-extrabold text-white font-outfit">Comprehensive Municipal Modules</h2>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto">Full-stack functionality tailored for citizens, municipal workers, violation reporters, and city administrators.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          <div className="glass-panel p-6 space-y-4 hover:border-cyan-500/40">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <Camera className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white font-outfit">Violation Reporter Module</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Upload dumping images or videos. System runs YOLOv5 plate detection, OCR, DeepSORT tracking, and generates formal ReportLab PDF reports for Admin review.
            </p>
          </div>

          <div className="glass-panel p-6 space-y-4 hover:border-emerald-500/40">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white font-outfit">Admin Violation Verification</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Municipal authorities review evidence reports, approve or reject violations, auto-issue ₹2,000 fines, assign worker cleaning tasks, and monitor real AI metrics.
            </p>
          </div>

          <div className="glass-panel p-6 space-y-4 hover:border-amber-500/40">
            <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <CreditCard className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white font-outfit">Citizen Penalties & Scanner</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Search vehicle numbers (e.g. <code className="text-amber-300">TS09AB1234</code> [DEMO DATA]), pay fines via mock UPI/Card portal, submit location complaints, and scan garbage for AI disposal instructions.
            </p>
          </div>

          <div className="glass-panel p-6 space-y-4 hover:border-blue-500/40">
            <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Truck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white font-outfit">Municipal Worker Portal</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Workers receive assigned cleaning tasks, navigate to locations, upload before/after photos, and log waste segregation quantities (Wet, Plastic, Metal kg) into MySQL.
            </p>
          </div>

          <div className="glass-panel p-6 space-y-4 hover:border-emerald-500/40">
            <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Recycle className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white font-outfit">Smart Waste Recovery</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Interactive process diagrams showcasing post-collection processing: Organic composting, plastic recycling, paper pulping, glass remelting, and safe e-waste disposal.
            </p>
          </div>

          <div className="glass-panel p-6 space-y-4 hover:border-cyan-500/40">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
              <BarChart3 className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white font-outfit">Real AI Analytics Dashboard</h3>
            <p className="text-xs text-slate-400 leading-relaxed">
              Displays actual YOLO model evaluation metrics (Precision, Recall, mAP50, mAP50-95, F1-score) or explicitly states evaluation status without outputting fake metrics.
            </p>
          </div>

        </div>
      </section>

      {/* 5. CALL TO ACTION */}
      <section className="max-w-5xl mx-auto px-6">
        <div className="glass-panel p-10 text-center space-y-6 border-cyan-500/40 bg-gradient-to-br from-slate-900/90 via-slate-900/60 to-cyan-950/40">
          <h2 className="text-3xl font-bold text-white font-outfit">Experience the Municipal Portal Live</h2>
          <p className="text-slate-300 text-sm max-w-xl mx-auto">
            Log in using any of the four predefined academic roles to evaluate AI dumping detection, license plate recognition, PDF report generation, and fine payments.
          </p>
          <button 
            onClick={() => onOpenAuth('login')}
            className="btn-primary text-base px-8 py-3.5"
          >
            <UserCheck className="w-5 h-5" />
            <span>SELECT ROLE & LOGIN</span>
          </button>
        </div>
      </section>

    </div>
  );
}
