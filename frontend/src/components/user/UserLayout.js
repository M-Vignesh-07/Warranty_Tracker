import { useState } from 'react';
import UserSidebar from './UserSidebar';
import UserDashboardTab from './UserDashboardTab';
import MyProductsTab from './MyProductsTab';
import MaintenanceTab from './MaintenanceTab';
import NotificationsTab from './NotificationsTab';
import ProfileTab from './ProfileTab';
import { Sun, Moon, Bell } from 'lucide-react';

function UserLayout({ onLogout, theme, setTheme }) {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <UserDashboardTab onNavigate={setActiveTab} />;
      case 'products': return <MyProductsTab />;
      case 'maintenance': return <MaintenanceTab />;
      case 'notifications': return <NotificationsTab />;
      case 'profile': return <ProfileTab />;
      default: return <UserDashboardTab onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <UserSidebar active={activeTab} onNavigate={setActiveTab} onLogout={onLogout} />

      {/* Main Content Box */}
      <main className="flex-1 flex flex-col p-4 sm:p-8 ml-0 lg:ml-72 transition-all">
        {/* Header Ribbon */}
        <header className="mb-8 flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-800 capitalize">{activeTab.replace('-', ' ')}</h2>
            <p className="text-sm text-slate-500">Manage your warranties and assets</p>
          </div>
          <div className="flex items-center gap-4">
            <button
              onClick={() => setActiveTab('notifications')}
              className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 transition"
            >
              <Bell className="h-5 w-5" />
            </button>
            <button
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              className="rounded-full bg-slate-100 p-2 text-slate-600 hover:bg-slate-200 transition"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </header>

        {renderContent()}
      </main>
    </div>
  );
}

export default UserLayout;
