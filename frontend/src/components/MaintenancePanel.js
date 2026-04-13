import {
  useEffect,
  useState,
} from 'react';

import axios from 'axios';

function MaintenancePanel({ products, refresh, setToast }) {
  const [selectedProductId, setSelectedProductId] = useState('');
  const [records, setRecords] = useState([]);
  const [serviceDate, setServiceDate] = useState('');
  const [description, setDescription] = useState('');
  const [editRecord, setEditRecord] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editDescription, setEditDescription] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!selectedProductId && products.length) {
      setSelectedProductId(products[0]._id);
    }
  }, [products, selectedProductId]);

  useEffect(() => {
    if (selectedProductId) {
      fetchRecords();
    } else {
      setRecords([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProductId]);

  const fetchRecords = async () => {
    if (!selectedProductId) return;
    setLoading(true);
    try {
      const res = await axios.get(`http://localhost:5000/api/maintenance/${selectedProductId}`);
      setRecords(res.data || []);
    } catch (error) {
      setToast?.({ message: 'Unable to load maintenance history.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };

  const selectedProduct = products.find((product) => product._id === selectedProductId);

  const handleAddRecord = async (e) => {
    e.preventDefault();
    if (!selectedProductId || !serviceDate || !description) {
      setToast?.({ message: 'Please select a product and enter maintenance details.', type: 'error' });
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/maintenance/add', {
        productId: selectedProductId,
        serviceDate,
        description,
      });
      setServiceDate('');
      setDescription('');
      setToast?.({ message: 'Maintenance record saved.', type: 'success' });
      await fetchRecords();
      refresh?.();
    } catch (error) {
      setToast?.({ message: 'Unable to save maintenance record.', type: 'error' });
    }
  };

  const beginEdit = (record) => {
    setEditRecord(record);
    setEditDate(new Date(record.serviceDate).toISOString().split('T')[0]);
    setEditDescription(record.description);
  };

  const cancelEdit = () => {
    setEditRecord(null);
    setEditDate('');
    setEditDescription('');
  };

  const handleUpdateRecord = async (e) => {
    e.preventDefault();
    if (!editDate || !editDescription) {
      setToast?.({ message: 'Please update both date and description.', type: 'error' });
      return;
    }

    try {
      await axios.put(`http://localhost:5000/api/maintenance/${editRecord._id}`, {
        serviceDate: editDate,
        description: editDescription,
      });
      setToast?.({ message: 'Maintenance record updated.', type: 'success' });
      cancelEdit();
      await fetchRecords();
      refresh?.();
    } catch (error) {
      setToast?.({ message: 'Unable to update maintenance record.', type: 'error' });
    }
  };

  const handleDeleteRecord = async (id) => {
    if (!window.confirm('Delete this maintenance record?')) return;

    try {
      await axios.delete(`http://localhost:5000/api/maintenance/${id}`);
      setToast?.({ message: 'Maintenance record deleted.', type: 'success' });
      if (editRecord?._id === id) cancelEdit();
      await fetchRecords();
      refresh?.();
    } catch (error) {
      setToast?.({ message: 'Unable to delete maintenance record.', type: 'error' });
    }
  };

  return (
    <div className="space-y-6">
      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.28em] text-slate-500">Maintenance</p>
            <h2 className="mt-2 text-3xl font-semibold text-slate-900">Warranty care records</h2>
            <p className="mt-3 text-slate-500">Track service and maintenance history for each warranty item.</p>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-700">
            {selectedProduct ? (
              <>
                <p className="font-semibold text-slate-900">Selected product</p>
                <p>{selectedProduct.productName}</p>
              </>
            ) : (
              <p>No product selected yet.</p>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto]">
          <div>
            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Select product</span>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="mt-3 w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-slate-400"
              >
                <option value="">Choose a product</option>
                {products.map((product) => (
                  <option key={product._id} value={product._id}>
                    {product.productName}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <button
            type="button"
            onClick={() => fetchRecords()}
            className="whitespace-nowrap rounded-[1.75rem] bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            Refresh history
          </button>
        </div>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <form onSubmit={handleAddRecord} className="grid gap-4 lg:grid-cols-[220px_1fr]">
          <input
            type="date"
            value={serviceDate}
            onChange={(e) => setServiceDate(e.target.value)}
            className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
          />
          <div className="space-y-4">
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Enter maintenance details"
              className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
            />
            <button
              type="submit"
              className="rounded-[1.75rem] bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              Add maintenance record
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-[2rem] bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <h3 className="text-xl font-semibold text-slate-900">History</h3>
        <div className="mt-6 space-y-4">
          {loading ? (
            <p className="text-slate-500">Loading maintenance records...</p>
          ) : records.length ? (
            records.map((record) => (
              <div key={record._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Service date</p>
                    <p className="mt-1 text-lg font-semibold text-slate-900">{new Date(record.serviceDate).toLocaleDateString()}</p>
                    <p className="mt-3 text-slate-700">{record.description}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => beginEdit(record)}
                      className="rounded-2xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRecord(record._id)}
                      className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      Delete
                    </button>
                  </div>
                </div>

                {editRecord?._id === record._id && (
                  <form onSubmit={handleUpdateRecord} className="mt-5 grid gap-4 lg:grid-cols-[220px_1fr]">
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-slate-400"
                    />
                    <div className="space-y-3">
                      <input
                        type="text"
                        value={editDescription}
                        onChange={(e) => setEditDescription(e.target.value)}
                        className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-slate-400"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          className="rounded-3xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                        >
                          Save record
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          className="rounded-3xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>
            ))
          ) : (
            <p className="rounded-3xl bg-slate-50 p-6 text-sm text-slate-500">No maintenance records found yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}

export default MaintenancePanel;
