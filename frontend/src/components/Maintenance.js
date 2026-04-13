import {
  useEffect,
  useState,
} from 'react';

import axios from 'axios';

function Maintenance({ productId, refresh, setToast }) {
  const [records, setRecords] = useState([]);
  const [serviceDate, setServiceDate] = useState('');
  const [description, setDescription] = useState('');
  const [expanded, setExpanded] = useState(false);
  const [editRecord, setEditRecord] = useState(null);
  const [editDate, setEditDate] = useState('');
  const [editDescription, setEditDescription] = useState('');

  const fetchRecords = async () => {
    try {
      const res = await axios.get(`http://localhost:5000/api/maintenance/${productId}`);
      setRecords(res.data || []);
    } catch (error) {
      setToast?.({ message: 'Unable to load maintenance history.', type: 'error' });
    }
  };

  useEffect(() => {
    fetchRecords();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const handleAdd = async (e) => {
    e.preventDefault();

    if (!serviceDate || !description) {
      setToast?.({ message: 'Please enter maintenance details.', type: 'error' });
      return;
    }

    try {
      await axios.post('http://localhost:5000/api/maintenance/add', {
        productId,
        serviceDate,
        description,
      });

      setServiceDate('');
      setDescription('');
      refresh?.();
      fetchRecords();
      setToast?.({ message: 'Maintenance record saved.', type: 'success' });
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

  const handleUpdate = async (e) => {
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
      fetchRecords();
      refresh?.();
    } catch (error) {
      setToast?.({ message: 'Unable to update maintenance record.', type: 'error' });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this maintenance record?')) return;

    try {
      await axios.delete(`http://localhost:5000/api/maintenance/${id}`);
      setToast?.({ message: 'Maintenance record deleted.', type: 'success' });
      if (editRecord?._id === id) cancelEdit();
      fetchRecords();
      refresh?.();
    } catch (error) {
      setToast?.({ message: 'Unable to delete maintenance record.', type: 'error' });
    }
  };

  return (
    <div className="rounded-[1.75rem] border border-slate-200 bg-slate-50 p-4 shadow-sm">
      <button
        type="button"
        onClick={() => setExpanded((current) => !current)}
        className="flex w-full items-center justify-between text-left text-sm font-semibold text-slate-700"
      >
        <span>Warranty maintenance</span>
        <span className="text-slate-500">{expanded ? 'Hide' : 'Show'}</span>
      </button>

      {expanded && (
        <div className="mt-5 space-y-4">
          <form onSubmit={handleAdd} className="grid gap-3 sm:grid-cols-[180px_1fr]">
            <input
              type="date"
              value={serviceDate}
              onChange={(e) => setServiceDate(e.target.value)}
              className="rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-slate-400"
            />
            <div className="space-y-3">
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Service details"
                className="w-full rounded-3xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-slate-400"
              />
              <button
                type="submit"
                className="rounded-3xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Save record
              </button>
            </div>
          </form>

          <div className="space-y-4">
            {records.length ? (
              records.map((record) => (
                <div key={record._id} className="relative overflow-hidden rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
                  <div className="absolute left-3 top-4 h-3 w-3 rounded-full bg-slate-900" />
                  <div className="ml-6 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Service date</p>
                        <p className="mt-1 text-sm font-semibold text-slate-900">{new Date(record.serviceDate).toLocaleDateString()}</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => beginEdit(record)}
                          className="rounded-full border border-slate-200 bg-slate-50 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(record._id)}
                          className="rounded-full border border-rose-200 bg-rose-50 px-4 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                        >
                          Delete
                        </button>
                      </div>
                    </div>

                    {editRecord?._id === record._id ? (
                      <form onSubmit={handleUpdate} className="grid gap-3 sm:grid-cols-[180px_1fr]">
                        <input
                          type="date"
                          value={editDate}
                          onChange={(e) => setEditDate(e.target.value)}
                          className="rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                        />
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={editDescription}
                            onChange={(e) => setEditDescription(e.target.value)}
                            className="w-full rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 outline-none focus:border-slate-400"
                          />
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="submit"
                              className="rounded-3xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
                            >
                              Save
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
                    ) : (
                      <p className="text-slate-700">{record.description}</p>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-3xl bg-white p-4 text-sm text-slate-500 shadow-sm">No maintenance history yet.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Maintenance;