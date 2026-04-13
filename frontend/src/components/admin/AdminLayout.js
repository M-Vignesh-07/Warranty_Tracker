import { useState } from 'react';
import AdminSidebar from './AdminSidebar';
import AdminDashboardTab from './AdminDashboardTab';
import AllProductsTab from './AllProductsTab';
import UserManagementTab from './UserManagementTab';
import { Sun, Moon, LogOut } from 'lucide-react';

function AdminLayout({ onLogout, theme, setTheme }) {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <AdminDashboardTab onNavigate={setActiveTab} />;
      case 'all-products': return <AllProductsTab />;
      case 'users': return <UserManagementTab />;
      default: return <AdminDashboardTab onNavigate={setActiveTab} />;
    }
  };

  return (
    <div className="flex min-h-screen">
      <AdminSidebar active={activeTab} onNavigate={setActiveTab} onLogout={onLogout} />

      <main className="flex-1 flex flex-col p-4 sm:p-8 ml-0 lg:ml-72 transition-all">
        <header className="mb-8 flex items-center justify-between rounded-2xl bg-white p-4 shadow-sm border border-slate-200">
          <div>
            <h2 className="text-xl font-bold text-slate-800 capitalize">
              {activeTab === 'all-products' ? 'Global Warranties' : activeTab.replace('-', ' ')}
            </h2>
            <p className="text-sm text-slate-500">Platform Administrator Portal</p>
          </div>
          <div className="flex items-center gap-4">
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

export default AdminLayout;
