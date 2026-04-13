function StatsCard({ label, value, icon, theme }) {
  return (
    <div className={`group rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl ${theme}`}>
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="text-sm uppercase tracking-[0.24em] text-slate-400">{label}</p>
          <p className="mt-4 text-3xl font-semibold text-slate-900">{value ?? 0}</p>
        </div>
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-700 transition group-hover:bg-slate-200">
          {icon}
        </div>
      </div>
    </div>
  );
}

export default StatsCard;
