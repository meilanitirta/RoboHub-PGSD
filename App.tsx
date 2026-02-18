
import React, { useState, useEffect } from 'react';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Profile from './pages/Profile';
import Activities from './pages/Activities';
import Learning from './pages/Learning';
import Attendance from './pages/Attendance';
import Gallery from './pages/Gallery';
import AdminPanel from './pages/AdminPanel';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('robo_hub_user');
    return saved ? JSON.parse(saved) : null;
  });
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  useEffect(() => {
    if (user) {
      localStorage.setItem('robo_hub_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('robo_hub_user');
    }
  }, [user]);

  const handleLogout = () => {
    setUser(null);
    setCurrentTab('dashboard');
  };

  const handleUpdateUser = (updatedUser: User) => {
    setUser(updatedUser);
  };

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  const renderContent = () => {
    switch (currentTab) {
      case 'dashboard': return <Dashboard isAdmin={user.role === 'ADMIN'} />;
      case 'profile': return <Profile isAdmin={user.role === 'ADMIN'} />;
      case 'activities': return <Activities isAdmin={user.role === 'ADMIN'} />;
      case 'learning': return <Learning isAdmin={user.role === 'ADMIN'} />;
      case 'attendance': return <Attendance isAdmin={user.role === 'ADMIN'} currentUserId={user.id} />;
      case 'gallery': return <Gallery isAdmin={user.role === 'ADMIN'} />;
      case 'admin': return user.role === 'ADMIN' ? <AdminPanel /> : <Dashboard isAdmin={false} />;
      default: return <Dashboard isAdmin={user.role === 'ADMIN'} />;
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900 font-sans">
      <Sidebar 
        isOpen={isSidebarOpen} 
        activeTab={currentTab} 
        setTab={setCurrentTab} 
        role={user.role} 
        onLogout={handleLogout}
      />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? 'md:ml-64' : 'ml-0'}`}>
        <Navbar 
          user={user} 
          onUpdateUser={handleUpdateUser}
          toggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)} 
          isSidebarOpen={isSidebarOpen} 
        />
        <main className="p-4 md:p-8 mt-16 max-w-7xl mx-auto w-full">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};

export default App;
