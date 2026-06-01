import { useEffect, useState } from 'react';
import { notificationsApi } from '../api';

const TYPE_LABEL = {
  '30_day_warning': { label: '30-Day Warning', cls: 'bg-yellow-100 text-yellow-700' },
  '7_day_warning':  { label: '7-Day Warning',  cls: 'bg-orange-100 text-orange-700' },
  expired:          { label: 'Expired',         cls: 'bg-red-100 text-red-700' },
};

const STATUS_LABEL = {
  sent:      { label: 'Unread',     cls: 'bg-gray-100 text-gray-600' },
  seen:      { label: 'Seen',       cls: 'bg-green-100 text-green-700' },
  escalated: { label: 'Escalated',  cls: 'bg-purple-100 text-purple-700' },
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);

  const load = () =>
    notificationsApi.list().then(({ data }) => setNotifications(data)).catch(console.error);

  useEffect(() => { load(); }, []);

  const markSeen = async (id) => {
    await notificationsApi.markSeen(id).catch(console.error);
    load();
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Notifications</h2>

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr className="text-left text-gray-500">
              <th className="px-4 py-3">Type</th>
              <th className="px-4 py-3">Client ID</th>
              <th className="px-4 py-3">Asset ID</th>
              <th className="px-4 py-3">Sent</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Action</th>
            </tr>
          </thead>
          <tbody>
            {notifications.length === 0 && (
              <tr><td colSpan={6} className="px-4 py-8 text-center text-gray-400">No notifications yet.</td></tr>
            )}
            {notifications.map((n) => {
              const t = TYPE_LABEL[n.type] || { label: n.type, cls: 'bg-gray-100 text-gray-600' };
              const s = STATUS_LABEL[n.status] || { label: n.status, cls: 'bg-gray-100 text-gray-600' };
              return (
                <tr key={n.id} className="border-b last:border-0 hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${t.cls}`}>{t.label}</span>
                  </td>
                  <td className="px-4 py-3 text-gray-500 text-xs truncate max-w-[140px]">{n.client_id}</td>
                  <td className="px-4 py-3 text-gray-500 text-xs truncate max-w-[140px]">{n.asset_id}</td>
                  <td className="px-4 py-3 text-gray-500">{new Date(n.sent_at).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${s.cls}`}>{s.label}</span>
                  </td>
                  <td className="px-4 py-3">
                    {n.status === 'sent' && (
                      <button onClick={() => markSeen(n.id)}
                        className="text-xs text-orange-600 hover:text-orange-800 font-medium">
                        Mark Seen
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
