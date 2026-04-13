function Sidebar({ active, onNavigate, onLogout, userRole }) {
  const userLinks = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'products', label: 'My Products' },
    { key: 'maintenance', label: 'Maintenance' },
  ];

  const adminLinks = [
    { key: 'dashboard', label: 'Dashboard' },
    { key: 'products', label: 'All Products' },
    { key: 'maintenance', label: 'Maintenance' },
    { key: 'admin', label: 'Admin Panel' },
  ];

  const links = userRole === 'admin' ? adminLinks : userLinks;

  return (
    <aside className="hidden lg:flex lg:w-72 xl:w-80 flex-col gap-6 bg-slate-900 text-slate-100 p-6 rounded-3xl shadow-2xl">
      <div>
        <p className="text-sm uppercase tracking-[0.25em] text-slate-500 mb-4">Warranty Manager</p>
        <h2 className="text-2xl font-semibold">Product Admin</h2>
      </div>

      <nav className="flex flex-col gap-2">
        {links.map((link) => (
          <button
            key={link.key}
            type="button"
            onClick={() => onNavigate(link.key)}
            className={`text-left rounded-2xl px-4 py-3 transition duration-200 ${
              active === link.key ? 'bg-slate-800 text-white shadow-lg' : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
            }`}
          >
            {link.label}
          </button>
        ))}
      </nav>

      <div className="mt-auto pt-4 border-t border-slate-700">
        <button
          type="button"
          onClick={onLogout}
          className="w-full rounded-2xl bg-rose-500/90 px-4 py-3 text-sm font-semibold text-white transition hover:bg-rose-500"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
