import { useEffect, useState } from 'react';
import axios from 'axios';
import { Users, Database, AlertCircle, TrendingUp, Activity } from 'lucide-react';
import Spinner from '../Spinner';

function AdminDashboardTab() {
  const [adminData, setAdminData] = useState({ users: [], products: [], stats: {} });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/admin/all-products');
        setAdminData(response.data || { users: [], products: [], stats: {} });
      } catch (err) {
        console.error('Failed to load admin data');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex justify-center p-10"><Spinner /></div>;

  const totalUsers = adminData.users?.length || 0;
  const totalProducts = adminData.products?.length || 0;
  const expired = adminData.products?.filter(p => p.status === 'Expired').length || 0;
  const active = adminData.products?.filter(p => p.status === 'Active').length || 0;
  const nearExpiry = adminData.products?.filter(p => p.status === 'Near Expiry').length || 0;

  // Calculate chart bar heights (max 100%)
  const maxVal = Math.max(totalUsers, totalProducts, expired, active, nearExpiry, 1);
  const chartData = [
    { label: 'Total Users', value: totalUsers, color: '#3b82f6', bg: '#3b82f620' },
    { label: 'Global Products', value: totalProducts, color: '#6366f1', bg: '#6366f120' },
    { label: 'Items Expired', value: expired, color: '#ef4444', bg: '#ef444420' },
    { label: 'Items Active', value: active, color: '#22c55e', bg: '#22c55e20' },
    { label: 'Near Expiry', value: nearExpiry, color: '#f59e0b', bg: '#f59e0b20' },
  ];

  // Donut chart data
  const total = active + expired + nearExpiry || 1;
  const activePercent = (active / total) * 100;
  const expiredPercent = (expired / total) * 100;
  const nearExpiryPercent = (nearExpiry / total) * 100;

  // SVG Donut calculations
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const activeStroke = (activePercent / 100) * circumference;
  const expiredStroke = (expiredPercent / 100) * circumference;
  const nearExpiryStroke = (nearExpiryPercent / 100) * circumference;

  const activeOffset = 0;
  const expiredOffset = -activeStroke;
  const nearExpiryOffset = -(activeStroke + expiredStroke);

  return (
    <div className="space-y-6">
      {/* Stat Cards */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Users</p>
              <h3 className="text-2xl font-bold text-slate-900">{totalUsers}</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
              <Database className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Global Products</p>
              <h3 className="text-2xl font-bold text-slate-900">{totalProducts}</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">No. of Items Expired Globally</p>
              <h3 className="text-2xl font-bold text-slate-900">{expired}</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <TrendingUp className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">No. of Items Globally Active</p>
              <h3 className="text-2xl font-bold text-slate-900">{active}</h3>
            </div>
          </div>
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Bar Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-bold text-slate-800">Platform Overview</h3>
          </div>
          <div className="flex items-end justify-around gap-3" style={{ height: '220px' }}>
            {chartData.map((item, i) => {
              const heightPercent = Math.max((item.value / maxVal) * 100, 4);
              return (
                <div key={i} className="flex flex-col items-center gap-2 flex-1">
                  <span className="text-sm font-bold" style={{ color: item.color }}>
                    {item.value}
                  </span>
                  <div className="w-full max-w-[48px] rounded-t-xl relative overflow-hidden transition-all duration-700"
                    style={{
                      height: `${heightPercent}%`,
                      background: `linear-gradient(to top, ${item.color}, ${item.color}90)`,
                      boxShadow: `0 0 12px ${item.color}30`,
                      minHeight: '8px',
                      animation: `barGrow 0.8s ease-out ${i * 0.1}s both`
                    }}
                  >
                    <div className="absolute inset-0 opacity-20" style={{
                      background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)'
                    }} />
                  </div>
                  <span className="text-[10px] font-medium text-slate-500 text-center leading-tight mt-1" style={{ maxWidth: '60px' }}>
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Donut Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 mb-6">
            <Activity className="h-5 w-5 text-indigo-600" />
            <h3 className="text-lg font-bold text-slate-800">Warranty Status Distribution</h3>
          </div>
          <div className="flex items-center justify-center gap-8">
            <div className="relative">
              <svg width="180" height="180" viewBox="0 0 180 180">
                {/* Background circle */}
                <circle cx="90" cy="90" r={radius} fill="none" stroke="#e2e8f0" strokeWidth="20" />
                
                {/* Active segment */}
                <circle cx="90" cy="90" r={radius} fill="none"
                  stroke="#22c55e"
                  strokeWidth="20"
                  strokeDasharray={`${activeStroke} ${circumference - activeStroke}`}
                  strokeDashoffset={activeOffset}
                  transform="rotate(-90 90 90)"
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dasharray 1s ease-out' }}
                />
                
                {/* Expired segment */}
                <circle cx="90" cy="90" r={radius} fill="none"
                  stroke="#ef4444"
                  strokeWidth="20"
                  strokeDasharray={`${expiredStroke} ${circumference - expiredStroke}`}
                  strokeDashoffset={expiredOffset}
                  transform="rotate(-90 90 90)"
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dasharray 1s ease-out' }}
                />
                
                {/* Near Expiry segment */}
                <circle cx="90" cy="90" r={radius} fill="none"
                  stroke="#f59e0b"
                  strokeWidth="20"
                  strokeDasharray={`${nearExpiryStroke} ${circumference - nearExpiryStroke}`}
                  strokeDashoffset={nearExpiryOffset}
                  transform="rotate(-90 90 90)"
                  strokeLinecap="round"
                  style={{ transition: 'stroke-dasharray 1s ease-out' }}
                />

                {/* Center text */}
                <text x="90" y="85" textAnchor="middle" className="text-2xl font-bold" fill="#1e293b">{totalProducts}</text>
                <text x="90" y="105" textAnchor="middle" className="text-xs" fill="#64748b">Total Items</text>
              </svg>
            </div>

            {/* Legend */}
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-green-500 shadow-sm shadow-green-500/40" />
                <div>
                  <p className="text-sm font-semibold text-slate-700">Active</p>
                  <p className="text-xs text-slate-500">{active} items ({Math.round(activePercent)}%)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-red-500 shadow-sm shadow-red-500/40" />
                <div>
                  <p className="text-sm font-semibold text-slate-700">Expired</p>
                  <p className="text-xs text-slate-500">{expired} items ({Math.round(expiredPercent)}%)</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full bg-amber-500 shadow-sm shadow-amber-500/40" />
                <div>
                  <p className="text-sm font-semibold text-slate-700">Near Expiry</p>
                  <p className="text-xs text-slate-500">{nearExpiry} items ({Math.round(nearExpiryPercent)}%)</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      {adminData.recentActivity && adminData.recentActivity.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-800 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {adminData.recentActivity.map((item, i) => (
              <div key={i} className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-100">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-blue-100 p-2 text-blue-600">
                    <Database className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-800">{item.productName}</p>
                    <p className="text-xs text-slate-500">Added by {item.user}</p>
                  </div>
                </div>
                <span className="text-xs text-slate-400">{new Date(item.createdAt).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes barGrow {
          from { transform: scaleY(0); transform-origin: bottom; }
          to { transform: scaleY(1); transform-origin: bottom; }
        }
      `}</style>
    </div>
  );
}

export default AdminDashboardTab;
