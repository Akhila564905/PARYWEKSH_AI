import React from 'react';
import { ShieldCheck, LogIn, LogOut, UserCheck, Sparkles, Video, Recycle } from 'lucide-react';

export default function Navbar({ user, onOpenAuth, onLogout, activeRole, setActiveRole }) {
  return (
    <nav className="glass-nav px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveRole('home')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-emerald-400 flex items-center justify-center shadow-lg shadow-cyan-500/30">
            <ShieldCheck className="w-6 h-6 text-slate-950 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl tracking-tight text-white font-outfit">EcoGuard AI</span>
              <span className="bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">Smart City</span>
            </div>
            <p className="text-xs text-slate-400 hidden sm:block">Intelligent Illegal Garbage Dump Detection System</p>
          </div>
        </div>

        {/* Navigation Quick Links */}
        <div className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-300">
          <button 
            onClick={() => setActiveRole('home')} 
            className={`hover:text-cyan-400 transition-colors ${activeRole === 'home' ? 'text-cyan-400 font-semibold' : ''}`}
          >
            Home
          </button>
          
          <button 
            onClick={() => setActiveRole('cctv')} 
            className={`hover:text-cyan-400 transition-colors flex items-center gap-1.5 ${activeRole === 'cctv' ? 'text-cyan-400 font-semibold' : ''}`}
          >
            <Video className="w-4 h-4 text-red-400" /> Live CCTV
          </button>

          <button 
            onClick={() => setActiveRole('sustainability')} 
            className={`hover:text-cyan-400 transition-colors ${activeRole === 'sustainability' ? 'text-cyan-400 font-semibold' : ''}`}
          >
            Waste Recovery
          </button>
          
          {user && (
            <button 
              onClick={() => setActiveRole(user.role)} 
              className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-lg"
            >
              <Sparkles className="w-4 h-4" /> My Dashboard ({user.role.toUpperCase()})
            </button>
          )}
        </div>

        {/* Auth CTA & Profile */}
        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <div className="text-right hidden sm:block">
                <p className="text-sm font-bold text-white leading-tight">{user.name}</p>
                <p className="text-xs text-cyan-400 capitalize font-medium">{user.role}</p>
              </div>
              <button 
                onClick={onLogout}
                className="btn-secondary text-sm py-2 px-3 hover:border-red-500/50 hover:text-red-400"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button 
                onClick={() => onOpenAuth('login')} 
                className="btn-secondary text-sm"
              >
                <LogIn className="w-4 h-4 text-cyan-400" />
                <span>LOGIN</span>
              </button>
              <button 
                onClick={() => onOpenAuth('signup')} 
                className="btn-primary text-sm"
              >
                <UserCheck className="w-4 h-4" />
                <span>SIGN UP</span>
              </button>
            </div>
          )}
        </div>

      </div>
    </nav>
  );
}
