import { useEffect, useState } from 'react';
import axios from 'axios';
import { PackageOpen, CheckCircle, AlertTriangle, XCircle, ArrowRight } from 'lucide-react';

function UserDashboardTab({ onNavigate }) {
  const [stats, setStats] = useState({ total: 0, active: 0, expired: 0, nearExpiry: 0 });
  const [upcoming, setUpcoming] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const statsRes = await axios.get('http://localhost:5000/api/products/stats');
        setStats(statsRes.data || { total: 0, active: 0, expired: 0, nearExpiry: 0 });

        const notifRes = await axios.get('http://localhost:5000/api/products/notifications');
        const items = [...(notifRes.data.nearExpiry || []), ...(notifRes.data.expired || [])];
        setUpcoming(items.sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate)).slice(0, 5));
      } catch (err) {
        console.error('Error fetching dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex justify-center p-10"><span className="text-slate-500">Loading dashboard...</span></div>;

  return (
    <div className="space-y-6">
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        {/* Stat Cards */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <PackageOpen className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Total Products</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.total}</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Active Warranties</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.active}</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-yellow-50 p-3 text-yellow-600">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Near Expiry</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.nearExpiry}</h3>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <XCircle className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">Expired</p>
              <h3 className="text-2xl font-bold text-slate-900">{stats.expired}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center justify-between">
            <h3 className="text-lg font-bold text-slate-800">Action Required</h3>
            <button onClick={() => onNavigate('products')} className="text-sm font-medium text-blue-600 hover:text-blue-500 flex items-center gap-1">
              View all <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <div className="space-y-4">
            {upcoming.length ? upcoming.map(item => (
              <div key={item._id} className="flex items-center justify-between rounded-xl bg-slate-50 p-4 border border-slate-100">
                <div>
                  <h4 className="font-semibold text-slate-800">{item.productName}</h4>
                  <p className="text-sm text-slate-500">Expires: {new Date(item.expiryDate).toLocaleDateString()}</p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                  item.status === 'Expired' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                }`}>
                  {item.status}
                </span>
              </div>
            )) : (
              <p className="text-sm text-slate-500">All warranties are healthy. No upcoming expirations.</p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-blue-600 to-indigo-700 p-6 shadow-sm text-white flex flex-col justify-center items-start">
          <h3 className="text-2xl font-bold mb-2">Track a new asset</h3>
          <p className="text-blue-100 mb-6">Keep your hardware and software warranties organized in the cloud.</p>
          <button onClick={() => onNavigate('products')} className="px-6 py-3 bg-white text-blue-600 rounded-xl font-bold hover:bg-slate-50 transition shadow-sm">
            Add Product Now
          </button>
        </div>
      </div>
    </div>
  );
}

export default UserDashboardTab;
