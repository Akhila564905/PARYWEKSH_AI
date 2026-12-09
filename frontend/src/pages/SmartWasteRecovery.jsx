import React from 'react';
import { Recycle, Leaf, Cpu, CheckCircle2, ArrowRight } from 'lucide-react';

export default function SmartWasteRecovery() {
  const processes = [
    { title: 'Organic / Wet Waste', icon: Leaf, desc: 'Processed at municipal biomethanation & composting plants to produce organic fertilizer & Bio-CNG.', color: 'text-emerald-400' },
    { title: 'Plastic Waste', icon: Recycle, desc: 'Shredded into flakes, extruded into pellets, and remanufactured into polyester yarn & building tiles.', color: 'text-cyan-400' },
    { title: 'Paper & Cardboard', icon: Cpu, desc: 'Pulped, de-inked, and recycled into packaging material & recycled paper products.', color: 'text-blue-400' },
    { title: 'Hazardous & E-Waste', icon: CheckCircle2, desc: 'Handled at specialized municipal hazardous treatment facilities with toxic component containment.', color: 'text-amber-400' }
  ];

  return (
    <div className="max-w-7xl mx-auto px-6 py-12 space-y-12">
      <div className="text-center space-y-3">
        <h1 className="text-3xl font-bold text-white font-outfit">Smart City Post-Collection Waste Recovery Process</h1>
        <p className="text-slate-400 text-sm max-w-2xl mx-auto">Scientific segregation and resource recovery workflows powering circular economy smart city initiatives.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {processes.map((proc, idx) => {
          const Icon = proc.icon;
          return (
            <div key={idx} className="glass-panel p-6 space-y-4 hover:border-cyan-500/40">
              <Icon className={`w-8 h-8 ${proc.color}`} />
              <h3 className="text-lg font-bold text-white font-outfit">{proc.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{proc.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
