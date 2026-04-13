import { useState, useEffect } from 'react';
import axios from 'axios';
import MaintenancePanel from '../MaintenancePanel';

function MaintenanceTab() {
  const [products, setProducts] = useState([]);
  const [toast, setToast] = useState({ message: '', type: 'success' });

  const fetchProducts = async () => {
    try {
      const response = await axios.get('http://localhost:5000/api/products/all');
      setProducts(response.data || []);
    } catch (error) {
      setToast({ message: 'Unable to fetch products for maintenance.', type: 'error' });
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  return (
    <div className="space-y-6">
      <MaintenancePanel products={products} refresh={fetchProducts} setToast={setToast} />
    </div>
  );
}

export default MaintenanceTab;
