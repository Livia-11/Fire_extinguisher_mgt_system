import { useEffect, useState } from 'react';
import { clientsApi, assetsApi, notificationsApi, escalationsApi } from '../api';

function StatCard({ label, value, color, icon }) {
  return (
    <div className="bg-white rounded-xl shadow-sm p-6 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${color}`}>
        {icon}
      </div>
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-2xl font-bold text-gray-900">{value ?? '—'}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState({});
  const [unseen, setUnseen] = useState([]);

  useEffect(() => {
    Promise.all([
      clientsApi.list(),
      assetsApi.list(),
      notificationsApi.unseen(),
      escalationsApi.list(),
    ]).then(([clients, assets, unread, escalations]) => {
      const allAssets = assets.data;
      setStats({
        clients: clients.data.length,
        assets: allAssets.length,
        expiringSoon: allAssets.filter((a) => a.status === 'expiring_soon').length,
        expired: allAssets.filter((a) => a.status === 'expired').length,
        escalations: escalations.data.filter((e) => e.status === 'pending').length,
      });
      setUnseen(unread.data.slice(0, 5));
    }).catch(console.error);
  }, []);

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        <StatCard label="Total Clients"   value={stats.clients}      icon="👥" color="bg-blue-50" />
        <StatCard label="Extinguishers"   value={stats.assets}       icon="🧯" color="bg-orange-50" />
        <StatCard label="Expiring Soon"   value={stats.expiringSoon} icon="⚠️" color="bg-yellow-50" />
        <StatCard label="Expired"         value={stats.expired}      icon="🔴" color="bg-red-50" />
        <StatCard label="Open Escalations" value={stats.escalations} icon="🚨" color="bg-purple-50" />
      </div>

      <div className="bg-white rounded-xl shadow-sm p-6">
        <h3 className="text-lg font-semibold mb-4">Unacknowledged Alerts</h3>
        {unseen.length === 0 ? (
          <p className="text-gray-500 text-sm">No unacknowledged alerts.</p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-left text-gray-500">
                <th className="pb-2">Type</th>
                <th className="pb-2">Asset ID</th>
                <th className="pb-2">Sent</th>
              </tr>
            </thead>
            <tbody>
              {unseen.map((n) => (
                <tr key={n.id} className="border-b last:border-0">
                  <td className="py-2 font-medium text-orange-600">{n.type.replace(/_/g, ' ')}</td>
                  <td className="py-2 text-gray-500 truncate max-w-xs">{n.asset_id}</td>
                  <td className="py-2 text-gray-500">{new Date(n.sent_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
