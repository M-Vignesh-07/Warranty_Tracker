import { useEffect, useState } from 'react';
import axios from 'axios';
import ProductCard from '../ProductCard';
import Spinner from '../Spinner';
import { Database } from 'lucide-react';

function AllProductsTab() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get('http://localhost:5000/api/admin/all-products');
        setProducts(response.data.products || []);
      } catch (err) {
        console.error('Failed to load admin products');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex justify-center p-10"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-xl font-bold text-slate-800 mb-2">Global Registry</h3>
        <p className="text-slate-500 text-sm">View all system assets. As an admin, you have full visibility into user tracking data.</p>
      </div>

      <div className="space-y-6">
        {products.length ? (
          products.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))
        ) : (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500 flex flex-col items-center">
            <Database className="h-12 w-12 text-slate-300 mb-4" />
            <p className="text-lg font-medium text-slate-800">No system products</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default AllProductsTab;
