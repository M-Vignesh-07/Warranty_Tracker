import {
  useEffect,
  useMemo,
  useState,
} from 'react';

import axios from 'axios';

import AddProduct from './AddProduct';
import AdminPanel from './AdminPanel';
import Header from './Header';
import MaintenancePanel from './MaintenancePanel';
import Modal from './Modal';
import ProductCard from './ProductCard';
import Sidebar from './Sidebar';
import Spinner from './Spinner';
import Toast from './Toast';

const API_BASE = 'http://localhost:5000/api';

function Dashboard({ setIsLoggedIn }) {
  const [products, setProducts] = useState([]);
  const [stats, setStats] = useState({});
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });
  const [loading, setLoading] = useState(false);
  const [activeSection, setActiveSection] = useState('dashboard');
  const [notifications, setNotifications] = useState({ nearExpiry: [], expired: [] });
  const [userRole, setUserRole] = useState(localStorage.getItem('role') || 'user');
  const [adminData, setAdminData] = useState({ users: [], products: [] });
  const [adminLoading, setAdminLoading] = useState(false);

  const token = localStorage.getItem('token');

  const setAuthHeader = () => {
    if (token) {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common.Authorization;
    }
  };

  const fetchProducts = async () => {
    setLoading(true);

    try {
      setAuthHeader();
      const query = new URLSearchParams({ search, filter }).toString();
      const response = await axios.get(`${API_BASE}/products/all?${query}`);
      setProducts(response.data || []);
    } catch (error) {
      setToast({ message: 'Unable to fetch products. Please refresh or login again.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      setAuthHeader();
      const response = await axios.get(`${API_BASE}/products/stats`);
      setStats(response.data || {});
    } catch (error) {
      setToast({ message: 'Unable to load dashboard stats.', type: 'error' });
    }
  };

  const fetchNotifications = async () => {
    try {
      setAuthHeader();
      const response = await axios.get(`${API_BASE}/products/notifications`);
      setNotifications(response.data || { nearExpiry: [], expired: [] });
    } catch (error) {
      setToast({ message: 'Unable to load alerts.', type: 'error' });
    }
  };

  const fetchAdminData = async () => {
    if (userRole !== 'admin') return;
    setAdminLoading(true);

    try {
      setAuthHeader();
      const response = await axios.get(`${API_BASE}/admin/all-products`);
      setAdminData(response.data || { users: [], products: [] });
    } catch (error) {
      setToast({ message: 'Unable to load admin data.', type: 'error' });
    } finally {
      setAdminLoading(false);
    }
  };

  const fetchUserRole = async () => {
    if (!token) return;

    try {
      axios.defaults.headers.common.Authorization = `Bearer ${token}`;
      const response = await axios.get(`${API_BASE}/auth/me`);
      setUserRole(response.data.role || 'user');
      localStorage.setItem('role', response.data.role || 'user');
    } catch (error) {
      setToast({ message: 'Session expired. Please login again.', type: 'error' });
      handleLogout();
    }
  };

  const refreshData = async () => {
    await Promise.all([fetchProducts(), fetchStats(), fetchNotifications(), fetchAdminData()]);
    setToast({ message: 'Data refreshed.', type: 'success' });
  };

  useEffect(() => {
    setAuthHeader();
    fetchUserRole();
    refreshData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    delete axios.defaults.headers.common.Authorization;
    setIsLoggedIn(false);
  };

  const handleNavigate = (key) => {
    if (key === 'admin' && userRole !== 'admin') {
      setActiveSection('dashboard');
      return;
    }

    setActiveSection(key);
  };

  const notificationCount = useMemo(
    () => notifications.nearExpiry.length + notifications.expired.length,
    [notifications]
  );

  const upcomingItems = useMemo(() => {
    return [...notifications.nearExpiry, ...notifications.expired]
      .sort((a, b) => new Date(a.expiryDate) - new Date(b.expiryDate))
      .slice(0, 3);
  }, [notifications]);

  const renderDashboardPanel = () => (
    <div className="space-y-6">
      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Overview</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">Warranty health</h2>
            <p className="mt-3 text-slate-500">Stay ahead of warranty expirations and keep devices maintained.</p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center rounded-[1.75rem] bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Add product
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Total products</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{stats.total ?? 0}</p>
          <p className="mt-3 text-sm text-slate-500">All warranties currently tracked.</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Active</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{stats.active ?? 0}</p>
          <p className="mt-3 text-sm text-slate-500">Warranties still valid.</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Near expiry</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{stats.nearExpiry ?? 0}</p>
          <p className="mt-3 text-sm text-slate-500">Expiring within 1 month.</p>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Alerts</p>
            <h3 className="mt-2 text-2xl font-semibold text-slate-900">Upcoming expirations</h3>
          </div>
          <button
            type="button"
            onClick={fetchNotifications}
            className="rounded-full border border-slate-200 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
          >
            Reload alerts
          </button>
        </div>

        <div className="mt-6 grid gap-4">
          {upcomingItems.length ? (
            upcomingItems.map((item) => (
              <div key={item._id} className="rounded-3xl bg-slate-50 p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-base font-semibold text-slate-900">{item.productName}</p>
                    <p className="mt-1 text-sm text-slate-500">Expires {new Date(item.expiryDate).toLocaleDateString()}</p>
                  </div>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-700">{item.status}</span>
                </div>
              </div>
            ))
          ) : (
            <div className="rounded-3xl bg-slate-50 p-5 text-sm text-slate-500">Your warranty portfolio is healthy. No expiry alerts in the next month.</div>
          )}
        </div>
      </div>
    </div>
  );

  const renderProductsPanel = () => (
    <div className="space-y-6">
      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Products</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">Warranty inventory</h2>
            <p className="mt-2 text-slate-500">Browse your active warranties and manage claims in one place.</p>
          </div>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center justify-center rounded-[1.75rem] bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Add product
          </button>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <input
            type="text"
            placeholder="Search by product name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full rounded-[1.5rem] border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 outline-none focus:border-slate-400"
          />
          <div className="flex flex-wrap gap-3">
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="rounded-[1.5rem] border border-slate-200 bg-slate-50 px-4 py-3 text-slate-700 outline-none transition focus:border-slate-400"
            >
              <option value="All">All</option>
              <option value="Active">Active</option>
              <option value="Near Expiry">Near expiry</option>
              <option value="Expired">Expired</option>
            </select>
            <button
              type="button"
              onClick={fetchProducts}
              className="rounded-[1.5rem] bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Apply
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="grid place-items-center py-20">
            <Spinner />
          </div>
        ) : products.length ? (
          products.map((product) => (
            <ProductCard key={product._id} product={product} refresh={refreshData} setToast={setToast} />
          ))
        ) : (
          <div className="rounded-[1.75rem] border border-dashed border-slate-300 bg-slate-50 p-10 text-center text-slate-500">
            No warranties found. Add a product to begin tracking.
          </div>
        )}
      </div>
    </div>
  );

  const renderMaintenancePanel = () => (
    <MaintenancePanel products={products} refresh={refreshData} setToast={setToast} />
  );

  const renderAdminSection = () => (
    <div className="space-y-6">
      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Admin center</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">Platform administration</h2>
            <p className="mt-2 text-slate-500">Review users, manage inventories, and keep the system healthy.</p>
          </div>
          <button
            type="button"
            onClick={refreshData}
            className="inline-flex items-center justify-center rounded-[1.75rem] bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Refresh all data
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">User accounts</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{adminData.users?.length ?? 0}</p>
          <p className="mt-3 text-sm text-slate-500">Registered platform users.</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Warranties</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{adminData.products?.length ?? 0}</p>
          <p className="mt-3 text-sm text-slate-500">Total warranties across the platform.</p>
        </div>
        <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Alerts</p>
          <p className="mt-4 text-4xl font-semibold text-slate-900">{notificationCount}</p>
          <p className="mt-3 text-sm text-slate-500">Pending expiration alerts.</p>
        </div>
      </div>

      {adminLoading ? (
        <div className="rounded-[2rem] bg-white p-10 text-center shadow-sm ring-1 ring-slate-200">
          <Spinner />
        </div>
      ) : (
        <AdminPanel adminData={adminData} />
      )}
    </div>
  );

  const sectionDetails = {
    dashboard: { title: 'Dashboard', subtitle: 'Warranty overview' },
    products: { title: 'Products', subtitle: 'Warranty inventory' },
    maintenance: { title: 'Maintenance', subtitle: 'Service and repairs' },
    admin: { title: 'Admin', subtitle: 'Platform management' },
  };

  const activeTitle = sectionDetails[activeSection]?.title || 'Dashboard';
  const activeSubtitle = sectionDetails[activeSection]?.subtitle || 'Warranty workspace';

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-6 lg:px-8">
        <Sidebar active={activeSection} onNavigate={handleNavigate} onLogout={handleLogout} userRole={userRole} />

        <main className="flex-1 space-y-6">
          <Header
            title={activeTitle}
            subtitle={activeSubtitle}
            onAdd={() => setModalOpen(true)}
            onLogout={handleLogout}
            theme={localStorage.getItem('theme') || 'light'}
            onThemeToggle={() => {
              const current = localStorage.getItem('theme') || 'light';
              const next = current === 'dark' ? 'light' : 'dark';
              localStorage.setItem('theme', next);
              document.documentElement.classList.toggle('dark', next === 'dark');
            }}
          />

          {activeSection === 'dashboard' && renderDashboardPanel()}
          {activeSection === 'products' && renderProductsPanel()}
          {activeSection === 'maintenance' && renderMaintenancePanel()}
          {activeSection === 'admin' && userRole === 'admin' && renderAdminSection()}
          {activeSection === 'admin' && userRole !== 'admin' && (
            <div className="rounded-[2rem] bg-white p-8 shadow-sm ring-1 ring-slate-200">
              <p className="text-lg font-semibold text-slate-900">Access denied</p>
              <p className="mt-3 text-slate-500">This section is reserved for administrators only.</p>
            </div>
          )}
        </main>
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Warranty Product">
        <AddProduct
          refresh={async () => {
            await refreshData();
            setModalOpen(false);
          }}
          setToast={setToast}
          closeModal={() => setModalOpen(false)}
        />
      </Modal>

      <Toast message={toast.message} type={toast.type} />
    </div>
  );
}

export default Dashboard;
