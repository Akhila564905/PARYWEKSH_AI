import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import AuthModal from './components/AuthModal';

import LandingPage from './pages/LandingPage';
import CitizenDashboard from './pages/CitizenDashboard';
import ReporterDashboard from './pages/ReporterDashboard';
import AdminDashboard from './pages/AdminDashboard';
import WorkerDashboard from './pages/WorkerDashboard';
import SmartWasteRecovery from './pages/SmartWasteRecovery';
import CCTVMonitoring from './pages/CCTVMonitoring';

export default function App() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState('');
  const [activeRole, setActiveRole] = useState('home');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialTab, setAuthInitialTab] = useState('login');

  useEffect(() => {
    const savedUser = localStorage.getItem('ecoguard_user');
    const savedToken = localStorage.getItem('ecoguard_token');
    if (savedUser && savedToken) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser(parsed);
        setToken(savedToken);
        setActiveRole(parsed.role);
      } catch (e) {
        console.log(e);
      }
    }
  }, []);

  const openAuthModal = (tab = 'login') => {
    setAuthInitialTab(tab);
    setAuthModalOpen(true);
  };

  const handleLoginSuccess = (userData, userToken) => {
    setUser(userData);
    setToken(userToken);
    localStorage.setItem('ecoguard_user', JSON.stringify(userData));
    localStorage.setItem('ecoguard_token', userToken);
    setActiveRole(userData.role);
  };

  const handleLogout = () => {
    setUser(null);
    setToken('');
    localStorage.removeItem('ecoguard_user');
    localStorage.removeItem('ecoguard_token');
    setActiveRole('home');
  };

  const renderActivePage = () => {
    switch (activeRole) {
      case 'user':
      case 'citizen':
        return <CitizenDashboard user={user} token={token} />;
      case 'reporter':
        return <ReporterDashboard user={user} token={token} />;
      case 'admin':
        return <AdminDashboard user={user} token={token} />;
      case 'worker':
        return <WorkerDashboard user={user} token={token} />;
      case 'cctv':
        return <CCTVMonitoring />;
      case 'sustainability':
        return <SmartWasteRecovery />;
      default:
        return <LandingPage onOpenAuth={(tab) => openAuthModal(tab)} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col justify-between">
      <div>
        <Navbar 
          user={user} 
          onOpenAuth={(tab) => openAuthModal(tab)} 
          onLogout={handleLogout} 
          activeRole={activeRole}
          setActiveRole={setActiveRole}
        />

        <main>
          {renderActivePage()}
        </main>
      </div>

      <Footer />

      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        initialTab={authInitialTab}
      />
    </div>
  );
}
