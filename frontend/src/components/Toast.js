function Toast({ message, type }) {
  if (!message) return null;

  const background = type === 'success' ? 'bg-emerald-500' : type === 'error' ? 'bg-rose-500' : 'bg-slate-700';

  return (
    <div className={`fixed bottom-6 right-6 z-50 max-w-xs rounded-3xl px-5 py-4 text-white shadow-2xl ${background} animate-fade-in`}> 
      <p className="text-sm font-semibold">{message}</p>
    </div>
  );
}

export default Toast;
