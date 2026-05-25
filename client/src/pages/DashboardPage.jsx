import { useEffect, useState } from 'react';
import StatCard from '../components/StatCard';
import api from '../services/api';

export default function DashboardPage() {
  const [parkings, setParkings] = useState([]);
  const [entries, setEntries] = useState([]);

  useEffect(() => {
    async function loadDashboard() {
      const [parkingResponse, entriesResponse] = await Promise.all([
        api.get('/parking?limit=100'),
        api.get('/entries?limit=100'),
      ]);
      setParkings(parkingResponse.data.data || []);
      setEntries(entriesResponse.data.data || []);
    }

    loadDashboard().catch(console.error);
  }, []);

  const availableSpaces = parkings.reduce((sum, parking) => sum + parking.availableSpaces, 0);
  const totalSpaces = parkings.reduce((sum, parking) => sum + parking.totalSpaces, 0);
  const activeCars = entries.filter((entry) => entry.status === 'IN').length;
  const collected = entries.reduce((sum, entry) => sum + Number(entry.chargedAmount || 0), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-500">Monitor spaces, parked cars, and collected revenue.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Parking Areas" value={parkings.length} hint="Registered locations" />
        <StatCard label="Available Spaces" value={availableSpaces} hint={`Out of ${totalSpaces}`} />
        <StatCard label="Cars Inside" value={activeCars} hint="Currently parked" />
        <StatCard label="Revenue" value={`${collected.toLocaleString()} RWF`} hint="From completed exits" />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Recent Entries</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Plate</th>
                <th className="px-4 py-3">Parking</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Entry Time</th>
                <th className="px-4 py-3">Amount</th>
              </tr>
            </thead>
            <tbody>
              {entries.slice(0, 8).map((entry) => (
                <tr key={entry.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold text-slate-900">{entry.plateNumber}</td>
                  <td className="px-4 py-3">{entry.parking?.parkingName}</td>
                  <td className="px-4 py-3">{entry.status}</td>
                  <td className="px-4 py-3">{new Date(entry.entryDateTime).toLocaleString()}</td>
                  <td className="px-4 py-3">{entry.chargedAmount.toLocaleString()} RWF</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
