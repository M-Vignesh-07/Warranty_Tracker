import { useEffect, useState } from 'react';
import axios from 'axios';
import { Plus, Search, Filter, Tag } from 'lucide-react';
import ProductCard from '../ProductCard';
import Modal from '../Modal';
import AddProduct from '../AddProduct';
import Toast from '../Toast';
import Spinner from '../Spinner';

function MyProductsTab() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const query = new URLSearchParams({ search, filter }).toString();
      const response = await axios.get(`http://localhost:5000/api/products/all?${query}`);
      setProducts(response.data || []);
    } catch (error) {
      setToast({ message: 'Unable to fetch products.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex-1 flex flex-col sm:flex-row gap-4">
          <div className="relative flex-1">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Search by product name..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="relative w-full sm:w-48">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-4">
              <Filter className="h-4 w-4 text-slate-400" />
            </div>
            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 appearance-none"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Near Expiry">Near Expiry</option>
              <option value="Expired">Expired</option>
            </select>
          </div>
          <button
            onClick={fetchProducts}
            className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 transition"
          >
            Apply
          </button>
        </div>
        
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" /> Add Product
        </button>
      </div>

      <div className="space-y-6">
        {loading ? (
          <div className="grid place-items-center py-20">
            <Spinner />
          </div>
        ) : products.length ? (
          products.map((product) => (
            <ProductCard key={product._id} product={product} refresh={fetchProducts} setToast={setToast} />
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500 flex flex-col items-center">
            <Tag className="h-12 w-12 text-slate-300 mb-4" />
            <p className="text-lg font-medium text-slate-800">No products found</p>
            <p className="mt-1 text-sm text-slate-500">Add a product to start tracking its warranty.</p>
          </div>
        )}
      </div>

      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)} title="Add New Warranty Product">
        <AddProduct
          refresh={() => { fetchProducts(); setModalOpen(false); }}
          setToast={setToast}
          closeModal={() => setModalOpen(false)}
        />
      </Modal>
      {toast.message && <Toast message={toast.message} type={toast.type} />}
    </div>
  );
}

export default MyProductsTab;
