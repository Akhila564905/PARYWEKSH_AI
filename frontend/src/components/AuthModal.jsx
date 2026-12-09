import React, { useState } from 'react';
import { X, ShieldAlert, UserCheck, HardHat, Camera, ArrowRight, Lock, UserPlus, LogIn } from 'lucide-react';

export default function AuthModal({ isOpen, onClose, onLoginSuccess, initialTab = 'login' }) {
  const [authMode, setAuthMode] = useState(initialTab); // 'login' or 'signup'
  const [selectedRole, setSelectedRole] = useState('user');
  
  // Login state
  const [username, setUsername] = useState('user');
  const [password, setPassword] = useState('user');

  // Sign Up state
  const [signUpData, setSignUpData] = useState({
    first_name: '',
    last_name: '',
    phone: '',
    email: '',
    location: '',
    username: '',
    password: '',
    confirm_password: ''
  });

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const roles = [
    { id: 'user', name: 'Citizen / User', icon: UserCheck, defaultUser: 'user', desc: 'Scan waste, submit complaints & pay vehicle fines' },
    { id: 'admin', name: 'Admin', icon: ShieldAlert, defaultUser: 'admin', desc: 'Verify AI violations, issue fines & manage workers' },
    { id: 'worker', name: 'Worker', icon: HardHat, defaultUser: 'worker', desc: 'View cleaning tasks, upload photos & log waste kg' },
    { id: 'reporter', name: 'Violation Reporter', icon: Camera, defaultUser: 'reporter', desc: 'Upload dumping evidence & report city hotspots' }
  ];

  const handleRoleSelect = (roleObj) => {
    setSelectedRole(roleObj.id);
    setUsername(roleObj.defaultUser);
    setPassword(roleObj.defaultUser);
    setError('');
    setSuccessMsg('');
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    try {
      const res = await fetch('http://127.0.0.1:5000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed');
      }

      onLoginSuccess(data.user, data.token);
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccessMsg('');

    if (signUpData.password !== signUpData.confirm_password) {
      setError('Password and Confirm Password do not match.');
      setLoading(false);
      return;
    }

    try {
      const res = await fetch('http://127.0.0.1:5000/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(signUpData)
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setSuccessMsg(data.message || 'Registration successful! Please log in now.');
      setUsername(signUpData.username);
      setPassword(signUpData.password);
      setTimeout(() => {
        setAuthMode('login');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content relative max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <button 
          onClick={onClose} 
          className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg bg-slate-800/50"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Auth Mode Toggle */}
        <div className="flex gap-2 mb-6 bg-slate-900/80 p-1 rounded-xl border border-slate-800">
          <button 
            type="button"
            onClick={() => { setAuthMode('login'); setError(''); setSuccessMsg(''); }}
            className={`w-1/2 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              authMode === 'login' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <LogIn className="w-4 h-4" /> LOGIN
          </button>
          <button 
            type="button"
            onClick={() => { setAuthMode('signup'); setError(''); setSuccessMsg(''); }}
            className={`w-1/2 py-2 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
              authMode === 'signup' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
            }`}
          >
            <UserPlus className="w-4 h-4" /> SIGN UP
          </button>
        </div>

        {authMode === 'login' ? (
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-white font-outfit">Role-Based Login</h2>
              <p className="text-xs text-slate-400">Select one of the 4 municipal role credentials to log in.</p>
            </div>

            {/* 4 Role Selection Grid */}
            <div className="grid grid-cols-2 gap-2.5 mb-5">
              {roles.map((role) => {
                const Icon = role.icon;
                const isSelected = selectedRole === role.id;
                return (
                  <button
                    key={role.id}
                    type="button"
                    onClick={() => handleRoleSelect(role)}
                    className={`p-3 rounded-xl text-left border transition-all ${
                      isSelected 
                        ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-lg shadow-cyan-500/20' 
                        : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-500'}`} />
                      <span className="font-bold text-xs">{role.name}</span>
                    </div>
                    <p className="text-[10px] leading-tight opacity-75">{role.desc}</p>
                  </button>
                );
              })}
            </div>

            {/* Quick Credentials Info Box */}
            <div className="bg-slate-900/80 border border-slate-800 rounded-xl p-3 mb-4 flex items-center justify-between text-xs">
              <div className="flex items-center gap-2 text-slate-300">
                <Lock className="w-4 h-4 text-cyan-400" />
                <span>Demo Credentials:</span>
                <code className="bg-slate-950 px-2 py-0.5 rounded text-cyan-300 font-mono">{username} / {password}</code>
              </div>
              <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Pre-filled</span>
            </div>

            {error && (
              <div className="bg-red-500/15 border border-red-500/40 text-red-400 px-4 py-2 rounded-xl text-xs mb-4">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 px-4 py-2 rounded-xl text-xs mb-4">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-3">
              <div className="form-group">
                <label>Username / Login ID</label>
                <input 
                  type="text" 
                  className="form-control text-xs" 
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <input 
                  type="password" 
                  className="form-control text-xs" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full btn-primary py-3 justify-center text-sm font-bold mt-2"
              >
                {loading ? 'Authenticating...' : `LOGIN AS ${selectedRole.toUpperCase()}`}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        ) : (
          <div>
            <div className="mb-4">
              <h2 className="text-xl font-bold text-white font-outfit">Citizen Registration</h2>
              <p className="text-xs text-slate-400">Fill in details to register a new EcoGuard AI account.</p>
            </div>

            {error && (
              <div className="bg-red-500/15 border border-red-500/40 text-red-400 px-4 py-2 rounded-xl text-xs mb-4">
                {error}
              </div>
            )}
            {successMsg && (
              <div className="bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 px-4 py-2 rounded-xl text-xs mb-4">
                {successMsg}
              </div>
            )}

            <form onSubmit={handleSignUp} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label>First Name</label>
                  <input 
                    type="text" 
                    className="form-control text-xs" 
                    value={signUpData.first_name}
                    onChange={(e) => setSignUpData({...signUpData, first_name: e.target.value})}
                    placeholder="e.g. Ramesh"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Last Name</label>
                  <input 
                    type="text" 
                    className="form-control text-xs" 
                    value={signUpData.last_name}
                    onChange={(e) => setSignUpData({...signUpData, last_name: e.target.value})}
                    placeholder="e.g. Kumar"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label>Phone Number</label>
                  <input 
                    type="tel" 
                    className="form-control text-xs" 
                    value={signUpData.phone}
                    onChange={(e) => setSignUpData({...signUpData, phone: e.target.value})}
                    placeholder="e.g. 9876543210"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Gmail / Email</label>
                  <input 
                    type="email" 
                    className="form-control text-xs" 
                    value={signUpData.email}
                    onChange={(e) => setSignUpData({...signUpData, email: e.target.value})}
                    placeholder="e.g. ramesh@gmail.com"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Location / City Area</label>
                <input 
                  type="text" 
                  className="form-control text-xs" 
                  value={signUpData.location}
                  onChange={(e) => setSignUpData({...signUpData, location: e.target.value})}
                  placeholder="e.g. Banjara Hills, Hyderabad"
                  required
                />
              </div>

              <div className="form-group">
                <label>Desired Username</label>
                <input 
                  type="text" 
                  className="form-control text-xs" 
                  value={signUpData.username}
                  onChange={(e) => setSignUpData({...signUpData, username: e.target.value})}
                  placeholder="e.g. ramesh_user"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="form-group">
                  <label>Password</label>
                  <input 
                    type="password" 
                    className="form-control text-xs" 
                    value={signUpData.password}
                    onChange={(e) => setSignUpData({...signUpData, password: e.target.value})}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <input 
                    type="password" 
                    className="form-control text-xs" 
                    value={signUpData.confirm_password}
                    onChange={(e) => setSignUpData({...signUpData, confirm_password: e.target.value})}
                    required
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full btn-primary py-3 justify-center text-sm font-bold bg-gradient-to-r from-emerald-500 to-teal-500 border-none mt-2"
              >
                {loading ? 'Registering Account...' : 'CREATE ACCOUNT & PROCEED TO LOGIN'}
              </button>
            </form>
          </div>
        )}

      </div>
    </div>
  );
}
