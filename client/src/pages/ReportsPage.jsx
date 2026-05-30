import { useState } from 'react';
import Alert from '../components/Alert';
import api from '../services/api';

function getDefaultDates() {
  const today = new Date();
  const start = new Date(today.getFullYear(), today.getMonth(), 1);
  return {
    startDate: start.toISOString().slice(0, 10),
    endDate: today.toISOString().slice(0, 10),
  };
}

export default function ReportsPage() {
  const [filters, setFilters] = useState(getDefaultDates);
  const [type, setType] = useState('outgoing');
  const [entries, setEntries] = useState([]);
  const [totalAmount, setTotalAmount] = useState(0);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  async function loadReport(event) {
    event.preventDefault();
    setError('');
    setMessage('');
    setLoading(true);

    try {
      const params = new URLSearchParams();
      if (filters.startDate) params.append('startDate', filters.startDate);
      if (filters.endDate) params.append('endDate', filters.endDate);
      params.append('limit', '100');

      const response = await api.get(`/reports/${type}?${params.toString()}`);
      const rows = response.data.data || [];
      setEntries(rows);
      setTotalAmount(response.data.totalAmountCollected || 0);

      if (rows.length === 0) {
        setMessage('No records found for the selected date range.');
      } else {
        setMessage(`Report generated successfully (${rows.length} record${rows.length === 1 ? '' : 's'}).`);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load report');
      setEntries([]);
      setTotalAmount(0);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Reports</h1>
        <p className="text-slate-500">Generate entered and outgoing car reports between date ranges.</p>
        <p className="mt-1 text-sm text-slate-500">
          Outgoing cars only include vehicles that have exited. Entered cars include all entries in the
          selected period.
        </p>
      </div>

      <form onSubmit={loadReport} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="grid gap-4 md:grid-cols-4">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Report type</span>
            <select
              value={type}
              onChange={(event) => setType(event.target.value)}
              className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            >
              <option value="outgoing">Outgoing cars</option>
              <option value="entered">Entered cars</option>
            </select>
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Start date</span>
            <input
              type="date"
              value={filters.startDate}
              onChange={(event) => setFilters({ ...filters, startDate: event.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">End date</span>
            <input
              type="date"
              value={filters.endDate}
              onChange={(event) => setFilters({ ...filters, endDate: event.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
            />
          </label>
          <div className="flex items-end">
            <button
              disabled={loading}
              className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
            >
              {loading ? 'Generating...' : 'Generate'}
            </button>
          </div>
        </div>
      </form>

      <Alert type="error" message={error} />
      <Alert type="info" message={message} />

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="text-lg font-semibold text-slate-900">Report Results</h2>
          {type === 'outgoing' && (
            <span className="rounded-full bg-green-50 px-4 py-2 text-sm font-bold text-green-700">
              Total: {totalAmount.toLocaleString()} RWF
            </span>
          )}
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Plate</th>
                <th className="px-4 py-3">Parking</th>
                <th className="px-4 py-3">Entry</th>
                <th className="px-4 py-3">Exit</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {entries.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    No report data to display yet.
                  </td>
                </tr>
              ) : (
                entries.map((entry) => (
                  <tr key={entry.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-semibold text-slate-900">{entry.plateNumber}</td>
                    <td className="px-4 py-3">{entry.parking?.parkingName}</td>
                    <td className="px-4 py-3">{new Date(entry.entryDateTime).toLocaleString()}</td>
                    <td className="px-4 py-3">
                      {entry.exitDateTime ? new Date(entry.exitDateTime).toLocaleString() : '-'}
                    </td>
                    <td className="px-4 py-3">{entry.chargedAmount.toLocaleString()} RWF</td>
                    <td className="px-4 py-3">{entry.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
