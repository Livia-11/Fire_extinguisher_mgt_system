import { useEffect, useState } from 'react';
import { assetsApi, clientsApi } from '../api';

const STATUS_BADGE = {
  active:        'bg-green-100 text-green-700',
  expiring_soon: 'bg-yellow-100 text-yellow-700',
  expired:       'bg-red-100 text-red-700',
  renewed:       'bg-blue-100 text-blue-700',
};

const EMPTY = { client_id: '', serial_number: '', quantity: 1, purchase_date: '', expiry_date: '' };

export default function Assets() {
  const [assets, setAssets] = useState([]);
  const [clients, setClients] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const load = () => {
    assetsApi.list().then(({ data }) => setAssets(data)).catch(console.error);
  };

  useEffect(() => {
    load();
    clientsApi.list().then(({ data }) => setClients(data)).catch(console.error);
  }, []);

  const clientName = (id) => clients.find((c) => c.id === id)?.full_name || id;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await assetsApi.create(form);
      setForm(EMPTY);
      setShowForm(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to add extinguisher');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this asset?')) return;
    await assetsApi.remove(id).catch(console.error);
    load();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">Fire Extinguishers</h2>
        <button
          onClick={() => setShowForm(!showForm)}
          className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
        >
          {showForm ? 'Cancel' : '+ Add Extinguisher'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-sm p-6 mb-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <h3 className="col-span-full text-lg font-semibold">Register Extinguisher</h3>
          {error && <p className="col-span-full text-red-600 text-sm">{error}</p>}

          <div className="col-span-full">
            <label className="block text-sm font-medium text-gray-700 mb-1">Client *</label>
            <select required value={form.client_id} onChange={(e) => setForm({ ...form, client_id: e.target.value })}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500">
              <option value="">Select client...</option>
              {clients.map((c) => <option key={c.id} value={c.id}>{c.full_name} ({c.national_id})</option>)}
            </select>
          </div>

          {[
            ['serial_number', 'Serial Number', 'text', false],
            ['quantity', 'Quantity', 'number', true],
            ['purchase_date', 'Purchase Date', 'date', true],
            ['expiry_date', 'Expiry Date', 'date', true],
          ].map(([field, label, type, required]) => (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
              <input type={type} required={required} min={type === 'number' ? 1 : undefined}
                value={form[field]}
                onChange={(e) => setForm({ ...form, [field]: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
              />
            </div>
          ))}

          <div className="col-span-full flex justify-end">
            <button type="submit" disabled={loading}
              className="bg-orange-600 hover:bg-orange-700 text-white text-sm font-medium px-6 py-2 rounded-lg disabled:opacity-50">
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr className="text-left text-gray-500">
              <th className="px-4 py-3">Client</th>
              <th className="px-4 py-3">Serial</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Purchase Date</th>
              <th className="px-4 py-3">Expiry Date</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {assets.length === 0 && (
              <tr><td colSpan={7} className="px-4 py-8 text-center text-gray-400">No extinguishers registered yet.</td></tr>
            )}
            {assets.map((a) => (
              <tr key={a.id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="px-4 py-3 font-medium">{clientName(a.client_id)}</td>
                <td className="px-4 py-3 text-gray-500">{a.serial_number || '—'}</td>
                <td className="px-4 py-3">{a.quantity}</td>
                <td className="px-4 py-3">{new Date(a.purchase_date).toLocaleDateString()}</td>
                <td className="px-4 py-3">{new Date(a.expiry_date).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[a.status] || 'bg-gray-100 text-gray-600'}`}>
                    {a.status.replace(/_/g, ' ')}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <button onClick={() => handleDelete(a.id)} className="text-red-500 hover:text-red-700 text-xs">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
