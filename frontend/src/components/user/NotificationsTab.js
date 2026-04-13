import { useEffect, useState } from 'react';
import axios from 'axios';
import { Bell, AlertTriangle, XCircle, Wrench } from 'lucide-react';
import Spinner from '../Spinner';

function NotificationsTab() {
  const [notifications, setNotifications] = useState({ nearExpiry: [], expired: [], maintenance: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const notifRes = await axios.get('http://localhost:5000/api/products/notifications');
        const maintRes = await axios.get('http://localhost:5000/api/maintenance/upcoming');
        setNotifications({
          nearExpiry: notifRes.data.nearExpiry || [],
          expired: notifRes.data.expired || [],
          maintenance: maintRes.data || []
        });
      } catch (err) {
        console.error('Failed to load notifications');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex justify-center p-10"><Spinner /></div>;

  const totalAlerts = notifications.nearExpiry.length + notifications.expired.length + notifications.maintenance.length;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-2">Notification Center</h3>
        <p className="text-slate-500 text-sm">You have {totalAlerts} unread system alerts requiring attention.</p>
      </div>

      <div className="space-y-4">
        {totalAlerts === 0 && (
           <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500 flex flex-col items-center">
             <Bell className="h-12 w-12 text-slate-300 mb-4" />
             <p className="text-lg font-medium text-slate-800">You're all caught up!</p>
             <p className="mt-1 text-sm text-slate-500">No pending alerts, expirations or maintenance requests.</p>
           </div>
        )}

        {notifications.expired.map(item => (
          <div key={`exp-${item._id}`} className="flex items-start gap-4 rounded-2xl bg-red-50 p-5 border border-red-100">
            <div className="rounded-full bg-red-100 p-2 text-red-600"><XCircle className="h-5 w-5" /></div>
            <div>
              <p className="font-bold text-red-900">Warranty Expired</p>
              <p className="text-sm text-red-700 mt-1">The warranty for <strong className="font-semibold">{item.productName}</strong> has expired on {new Date(item.expiryDate).toLocaleDateString()}.</p>
            </div>
          </div>
        ))}

        {notifications.nearExpiry.map(item => (
          <div key={`near-${item._id}`} className="flex items-start gap-4 rounded-2xl bg-yellow-50 p-5 border border-yellow-100">
            <div className="rounded-full bg-yellow-100 p-2 text-yellow-600"><AlertTriangle className="h-5 w-5" /></div>
            <div>
              <p className="font-bold text-yellow-900">Expiring Soon</p>
              <p className="text-sm text-yellow-700 mt-1">The warranty for <strong className="font-semibold">{item.productName}</strong> is expiring soon on {new Date(item.expiryDate).toLocaleDateString()}.</p>
            </div>
          </div>
        ))}

        {notifications.maintenance.map(item => (
           <div key={`maint-${item._id}`} className="flex items-start gap-4 rounded-2xl bg-blue-50 p-5 border border-blue-100">
            <div className="rounded-full bg-blue-100 p-2 text-blue-600"><Wrench className="h-5 w-5" /></div>
            <div>
              <p className="font-bold text-blue-900">Upcoming Maintenance</p>
              <p className="text-sm text-blue-700 mt-1">Scheduled service on {new Date(item.serviceDate).toLocaleDateString()} - {item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default NotificationsTab;
