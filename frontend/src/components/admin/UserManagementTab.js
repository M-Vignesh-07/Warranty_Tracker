import { useEffect, useState } from 'react';
import axios from 'axios';
import Spinner from '../Spinner';
import Toast from '../Toast';
import { Trash2, ShieldAlert, User, Mail, Shield } from 'lucide-react';

function UserManagementTab() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:5000/api/admin/users');
      setUsers(response.data.users || response.data || []);
    } catch (err) {
      setToast({ message: 'Failed to load system users', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleDelete = async (userId) => {
    if (!window.confirm('WARNING: Are you sure you want to completely delete this user and all their associated data?')) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/users/${userId}`);
      setToast({ message: 'User deleted successfully', type: 'success' });
      fetchUsers();
    } catch (err) {
      setToast({ message: 'Failed to delete user', type: 'error' });
    }
  };

  if (loading) return <div className="flex justify-center p-10"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex items-center justify-between">
        <div>
          <h3 className="text-xl font-bold text-slate-800 mb-2">User Registry</h3>
          <p className="text-slate-500 text-sm">Manage all registered accounts. Warning: deleting a user removes all their products.</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {users.map(user => (
          <div key={user._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm relative overflow-hidden">
            <div className={`absolute top-0 right-0 p-2 rounded-bl-2xl ${user.role === 'admin' ? 'bg-red-100 text-red-600' : 'bg-slate-100 text-slate-500'}`}>
              {user.role === 'admin' ? <ShieldAlert className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
            </div>
            <div className="flex items-center gap-4 mb-4">
              <div className={`rounded-full p-3 ${user.role === 'admin' ? 'bg-red-50 text-red-600' : 'bg-blue-50 text-blue-600'}`}>
                <User className="h-6 w-6" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">{user.name}</h4>
                <p className="text-sm font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-1"><Mail className="h-3 w-3" /> {user.email}</p>
              </div>
            </div>
            
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center mt-2">
              <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${user.role === 'admin' ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                {user.role}
              </span>
              {user.role !== 'admin' && (
                <button
                  onClick={() => handleDelete(user._id)}
                  className="flex items-center gap-1 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 shadow-sm"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove Node
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
      {toast.message && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}

export default UserManagementTab;
