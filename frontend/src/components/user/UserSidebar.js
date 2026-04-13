import { LayoutDashboard, Tag, Wrench, Bell, UserCircle, LogOut, Shield } from 'lucide-react';

function UserSidebar({ active, onNavigate, onLogout }) {
  const navItems = [
    { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { key: 'products', label: 'My Products', icon: Tag },
    { key: 'maintenance', label: 'Maintenance', icon: Wrench },
    { key: 'notifications', label: 'Notifications', icon: Bell },
    { key: 'profile', label: 'Profile', icon: UserCircle }
  ];

  return (
    <aside className="fixed inset-y-0 left-0 hidden w-72 flex-col bg-slate-900 border-r border-slate-800 lg:flex shadow-xl z-20">
      <div className="flex h-20 items-center justify-center border-b border-slate-800 px-6">
        <div className="flex items-center gap-2 text-white">
          <Shield className="h-6 w-6 text-blue-500" />
          <span className="text-xl font-bold tracking-tight">WarrantyTracker</span>
        </div>
      </div>

      <nav className="flex-1 space-y-1 mt-6 px-4">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => onNavigate(item.key)}
              className={`flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold transition-all ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.label}
            </button>
          );
        })}
      </nav>

      <div className="border-t border-slate-800 p-4">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-semibold text-rose-500 transition-all hover:bg-rose-500/10 hover:text-rose-400"
        >
          <LogOut className="h-5 w-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}

export default UserSidebar;
