import React from 'react';
import { ShieldCheck, Cpu, Code2, Award } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-slate-800 bg-slate-950 py-8 px-6 text-slate-400 text-xs mt-16">
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
        
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-5 h-5 text-cyan-400" />
          <span className="font-bold text-white font-outfit">EcoGuard AI</span>
          <span>— Intelligent Illegal Garbage Dumping Detection & Vehicle Identification System</span>
        </div>

        <div className="flex items-center gap-4 text-slate-500">
          <span className="flex items-center gap-1"><Cpu className="w-3.5 h-3.5 text-cyan-400" /> YOLOv5 + PyTorch + EasyOCR</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Code2 className="w-3.5 h-3.5 text-emerald-400" /> React + Flask REST API</span>
          <span>•</span>
          <span className="flex items-center gap-1"><Award className="w-3.5 h-3.5 text-amber-400" /> B.Tech Major Project</span>
        </div>

      </div>
    </footer>
  );
}
