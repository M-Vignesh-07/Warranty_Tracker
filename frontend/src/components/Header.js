function Header({ title, subtitle, onAdd, onLogout, theme, onThemeToggle }) {
  return (
    <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between bg-white/90 p-6 rounded-3xl shadow-sm border border-slate-200 backdrop-blur">
      <div>
        <p className="text-sm uppercase tracking-[0.25em] text-slate-500 mb-2">{title || 'Dashboard'}</p>
        <h1 className="text-3xl font-semibold text-slate-900">{subtitle || 'Warranty workspace'}</h1>
        <p className="mt-2 text-slate-500 max-w-2xl">
          Manage assets, monitor warranties, and keep maintenance on schedule.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {onAdd && (
          <button
            type="button"
            onClick={onAdd}
            className="inline-flex items-center justify-center rounded-2xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Add Product
          </button>
        )}
        <button
          type="button"
          onClick={onThemeToggle}
          className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center justify-center rounded-2xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default Header;
