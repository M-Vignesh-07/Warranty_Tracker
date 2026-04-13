import { useEffect, useState } from 'react';
import axios from 'axios';
import { User, Mail, ShieldCheck, MapPin, Phone } from 'lucide-react';
import Spinner from '../Spinner';
import Toast from '../Toast';

function ProfileTab() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({ name: '', phone: '', address: '' });
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/auth/me');
      setProfile(response.data);
      setFormData({
        name: response.data.name || '',
        phone: response.data.phone || '',
        address: response.data.address || ''
      });
    } catch (err) {
      console.error('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await axios.put('http://localhost:5000/api/auth/profile', formData);
      setToast({ message: 'Profile updated successfully!', type: 'success' });
      await fetchProfile();
    } catch (err) {
      setToast({ message: 'Failed to update profile.', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center p-10"><Spinner /></div>;
  if (!profile) return null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
        <div className="bg-gradient-to-r from-blue-600 to-indigo-700 h-32"></div>
        <div className="px-8 pb-8 relative">
          <div className="w-24 h-24 rounded-2xl bg-white p-2 shadow-lg absolute -top-12 border border-slate-100 flex items-center justify-center">
            <User className="h-12 w-12 text-blue-300" />
          </div>
          <div className="mt-16">
            <h2 className="text-3xl font-bold text-slate-900">{profile.name}</h2>
            <div className="flex gap-4 mt-2">
              <div className="flex items-center gap-1 text-slate-500 text-sm">
                <Mail className="h-4 w-4" />
                <span>{profile.email}</span>
              </div>
              {profile.phone && (
                <div className="flex items-center gap-1 text-slate-500 text-sm">
                  <Phone className="h-4 w-4" />
                  <span>{profile.phone}</span>
                </div>
              )}
              {profile.address && (
                <div className="flex items-center gap-1 text-slate-500 text-sm">
                  <MapPin className="h-4 w-4" />
                  <span>{profile.address}</span>
                </div>
              )}
            </div>
            
            <div className="flex items-center gap-2 mt-4 inline-flex rounded-full bg-blue-50 px-3 py-1 mt-6 text-sm font-semibold text-blue-700 uppercase tracking-widest border border-blue-100">
              <ShieldCheck className="h-4 w-4" />
              <span>{profile.role} Account</span>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-4">Account Settings</h3>
        <p className="text-sm text-slate-500 mb-6">Manage your profile details below. Email address changes are not permitted.</p>
        
        <form onSubmit={handleSave} className="space-y-4">
           <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Email Address</label>
             <input disabled type="email" value={profile.email} className="block w-full rounded-xl border border-slate-200 bg-slate-100 py-2.5 px-4 text-slate-500 outline-none cursor-not-allowed" />
           </div>
           <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Full Name</label>
             <input type="text" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
           </div>
           <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Phone Number (Optional)</label>
             <input type="text" value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} placeholder="e.g. +1 234 567 890" className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
           </div>
           <div>
             <label className="block text-sm font-medium text-slate-700 mb-1">Address (Optional)</label>
             <input type="text" value={formData.address} onChange={e => setFormData({ ...formData, address: e.target.value })} placeholder="Full home or office address" className="block w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-4 text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500" />
           </div>
           <button disabled={saving} type="submit" className="mt-4 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition disabled:opacity-50 flex items-center justify-center">
             {saving ? 'Saving...' : 'Save Profile Details'}
           </button>
        </form>
      </div>

      {toast.message && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}

export default ProfileTab;
