import { useState } from 'react';
import axios from 'axios';
import EditProduct from './EditProduct';
import Modal from './Modal';
import { Cloud, Download, Trash2, Edit2 } from 'lucide-react';

function ProductCard({ product, refresh, setToast }) {
  const [editOpen, setEditOpen] = useState(false);

  const statusColors = {
    Active: 'bg-green-100 text-green-700',
    Expired: 'bg-red-100 text-red-700',
    'Near Expiry': 'bg-yellow-100 text-yellow-700'
  };

  const statusClass = statusColors[product.status] || 'bg-slate-100 text-slate-700';
  const expiryText = product.expiryDate ? new Date(product.expiryDate).toLocaleDateString() : 'N/A';

  const handleDelete = async () => {
    if (!window.confirm('Delete this product? This cannot be undone.')) return;

    try {
      await axios.delete(`http://localhost:5000/api/products/${product._id}`);
      setToast?.({ message: 'Product deleted successfully.', type: 'success' });
      refresh?.();
    } catch (error) {
      setToast?.({ message: 'Unable to delete product.', type: 'error' });
    }
  };

  const fileName = product.invoiceFile ? product.invoiceFile.split('/').pop() : null;

  return (
    <article className="group rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs uppercase tracking-widest text-blue-500 font-semibold mb-1">Warranty Product</p>
          <h3 className="text-2xl font-bold text-slate-900">{product.productName}</h3>
          <p className="mt-1 text-sm text-slate-500">Purchased on {product.purchaseDate ? new Date(product.purchaseDate).toLocaleDateString() : 'N/A'}</p>
        </div>
        <div className="flex flex-col items-end gap-3">
          <span className={`inline-flex rounded-full px-4 py-1.5 text-xs font-bold uppercase tracking-wider ${statusClass}`}>{product.status}</span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditOpen(true)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition hover:bg-slate-50 shadow-sm"
            >
              <Edit2 className="h-3.5 w-3.5" /> Edit
            </button>
            <button
              type="button"
              onClick={handleDelete}
              className="flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-600 transition hover:bg-red-100 shadow-sm"
            >
              <Trash2 className="h-3.5 w-3.5" /> Delete
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
          <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-1">Expiry</p>
          <p className="font-bold text-slate-800">{expiryText}</p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 border border-slate-100">
          <p className="text-xs uppercase tracking-widest text-slate-400 font-semibold mb-1">Warranty period</p>
          <p className="font-bold text-slate-800">{product.warrantyPeriod} months</p>
        </div>
        
        {product.invoiceFile && (
          <div className="rounded-xl bg-blue-50 p-4 border border-blue-100 sm:col-span-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="rounded-full bg-white p-2 shadow-sm text-blue-500">
                <Cloud className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-blue-800 uppercase tracking-wide">Stored securely in cloud</p>
                <p className="text-xs text-blue-600 truncate max-w-[150px]">{fileName}</p>
              </div>
            </div>
            <a
              href={`http://localhost:5000${product.invoiceFile}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-white px-3 py-2 text-xs font-bold text-blue-700 shadow-sm transition hover:bg-blue-100"
              download
            >
              <Download className="h-4 w-4" /> Download
            </a>
          </div>
        )}
      </div>

      <Modal isOpen={editOpen} onClose={() => setEditOpen(false)} title="Edit Product">
        <EditProduct
          product={product}
          refresh={refresh}
          setToast={setToast}
          closeModal={() => setEditOpen(false)}
        />
      </Modal>
    </article>
  );
}

export default ProductCard;
