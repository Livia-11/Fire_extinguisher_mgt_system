import { useEffect, useState } from 'react';
import { escalationsApi } from '../api';

const STATUS_BADGE = {
  pending:  'bg-yellow-100 text-yellow-700',
  reported: 'bg-blue-100 text-blue-700',
  resolved: 'bg-green-100 text-green-700',
};

export default function Escalations() {
  const [escalations, setEscalations] = useState([]);
  const [report, setReport] = useState(null);
  const [notes, setNotes] = useState('');
  const [activeId, setActiveId] = useState(null);

  const load = () =>
    escalationsApi.list().then(({ data }) => setEscalations(data)).catch(console.error);

  useEffect(() => { load(); }, []);

  const viewReport = async (id) => {
    const { data } = await escalationsApi.getReport(id).catch(() => ({ data: null }));
    setReport(data?.report || null);
  };

  const markReported = async (id) => {
    await escalationsApi.report(id, notes).catch(console.error);
    setActiveId(null);
    setNotes('');
    load();
  };

  const markResolved = async (id) => {
    await escalationsApi.resolve(id, notes).catch(console.error);
    setActiveId(null);
    setNotes('');
    load();
  };

  return (
    <div className="p-8">
      <h2 className="text-2xl font-bold text-gray-900 mb-6">Escalations</h2>

      {report && (
        <div className="bg-white rounded-xl shadow-sm p-6 mb-6 border border-purple-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-purple-800">Police / Authority Report</h3>
            <button onClick={() => setReport(null)} className="text-gray-400 hover:text-gray-700 text-lg">✕</button>
          </div>
          <dl className="grid grid-cols-2 gap-3 text-sm">
            {Object.entries(report.client).map(([k, v]) => (
              <div key={k}>
                <dt className="text-gray-500 capitalize">{k.replace(/_/g, ' ')}</dt>
                <dd className="font-medium">{v || '—'}</dd>
              </div>
            ))}
            <div className="col-span-2">
              <dt className="text-gray-500">Reason</dt>
              <dd className="font-medium">{report.reason}</dd>
            </div>
          </dl>
          <button
            onClick={() => window.print()}
            className="mt-4 bg-purple-600 hover:bg-purple-700 text-white text-sm font-medium px-4 py-2 rounded-lg"
          >
            Print Report
          </button>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 border-b">
            <tr className="text-left text-gray-500">
              <th className="px-4 py-3">Reason</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Reported At</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody>
            {escalations.length === 0 && (
              <tr><td colSpan={4} className="px-4 py-8 text-center text-gray-400">No escalations.</td></tr>
            )}
            {escalations.map((e) => (
              <tr key={e.id} className="border-b last:border-0 hover:bg-gray-50">
                <td className="px-4 py-3 max-w-sm">{e.reason}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${STATUS_BADGE[e.status] || 'bg-gray-100'}`}>
                    {e.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-gray-500">{new Date(e.reported_at).toLocaleString()}</td>
                <td className="px-4 py-3 flex gap-2 flex-wrap">
                  <button onClick={() => viewReport(e.id)}
                    className="text-xs text-purple-600 hover:text-purple-800 font-medium">View Report</button>
                  {e.status === 'pending' && (
                    <>
                      {activeId === e.id ? (
                        <div className="flex items-center gap-1">
                          <input value={notes} onChange={(ev) => setNotes(ev.target.value)}
                            placeholder="Notes..."
                            className="border rounded px-2 py-1 text-xs" />
                          <button onClick={() => markReported(e.id)}
                            className="text-xs text-blue-600 hover:text-blue-800 font-medium">Report</button>
                          <button onClick={() => markResolved(e.id)}
                            className="text-xs text-green-600 hover:text-green-800 font-medium">Resolve</button>
                          <button onClick={() => setActiveId(null)} className="text-xs text-gray-400">Cancel</button>
                        </div>
                      ) : (
                        <button onClick={() => setActiveId(e.id)}
                          className="text-xs text-orange-600 hover:text-orange-800 font-medium">Take Action</button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
