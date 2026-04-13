import { useState } from 'react';

import axios from 'axios';

function EditProduct({ product, refresh, setToast, closeModal }) {
  const initialWarrantyUnit = product.warrantyPeriod && product.warrantyPeriod % 12 === 0 ? 'years' : 'months';
  const initialWarrantyValue = product.warrantyPeriod && initialWarrantyUnit === 'years' ? product.warrantyPeriod / 12 : product.warrantyPeriod || '';

  const [productName, setProductName] = useState(product.productName || '');
  const [purchaseDate, setPurchaseDate] = useState(
    product.purchaseDate ? new Date(product.purchaseDate).toISOString().split('T')[0] : ''
  );
  const [warrantyPeriod, setWarrantyPeriod] = useState(initialWarrantyValue);
  const [warrantyUnit, setWarrantyUnit] = useState(initialWarrantyUnit);
  const [invoiceFile, setInvoiceFile] = useState(null);
  const [invoiceName, setInvoiceName] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdate = async (e) => {
    e.preventDefault();

    if (!productName || !purchaseDate || !warrantyPeriod) {
      setToast?.({ message: 'Please fill in all fields.', type: 'error' });
      return;
    }

    setLoading(true);

    try {
      await axios.put(`http://localhost:5000/api/products/${product._id}`, {
        productName,
        purchaseDate,
        warrantyPeriod,
        warrantyUnit,
      });

      if (invoiceFile) {
        const formData = new FormData();
        formData.append('productId', product._id);
        formData.append('invoice', invoiceFile);

        await axios.post('http://localhost:5000/api/products/upload-invoice', formData, {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        });
      }

      setToast?.({ message: 'Product updated successfully.', type: 'success' });
      await refresh();
      closeModal?.();
    } catch (error) {
      setToast?.({ message: 'Unable to update product.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleUpdate} className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Product name</span>
          <input
            type="text"
            value={productName}
            onChange={(e) => setProductName(e.target.value)}
            className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
          />
        </label>

        <label className="block">
          <span className="text-sm font-semibold text-slate-700">Purchase date</span>
          <input
            type="date"
            value={purchaseDate}
            onChange={(e) => setPurchaseDate(e.target.value)}
            className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
          />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Warranty period</span>
        <div className="mt-3 flex gap-3">
          <input
            type="number"
            value={warrantyPeriod}
            onChange={(e) => setWarrantyPeriod(e.target.value)}
            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
          />
          <select
            value={warrantyUnit}
            onChange={(e) => setWarrantyUnit(e.target.value)}
            className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
          >
            <option value="months">Months</option>
            <option value="years">Years</option>
          </select>
        </div>
      </label>

      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Upload invoice</span>
        <input
          type="file"
          accept="application/pdf,image/*"
          onChange={(e) => {
            const file = e.target.files[0];
            setInvoiceFile(file);
            setInvoiceName(file?.name || '');
          }}
          className="mt-3 w-full text-slate-900"
        />
        {invoiceName && <p className="mt-2 text-sm text-slate-500">Selected file: {invoiceName}</p>}
        {product.invoiceFile && (
          <p className="mt-2 text-sm text-slate-500">
            Current invoice: <a className="text-sky-600 hover:underline" href={`http://localhost:5000${product.invoiceFile}`} target="_blank" rel="noreferrer">View file</a>
          </p>
        )}
      </label>

      <button
        type="submit"
        className="inline-flex w-full items-center justify-center rounded-3xl bg-slate-900 px-5 py-4 text-sm font-semibold text-white transition hover:bg-slate-700"
      >
        {loading ? 'Saving...' : 'Update product'}
      </button>
    </form>
  );
}

export default EditProduct;
