import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import api from '../services/api';

export default function EntriesPage() {
  const [parkings, setParkings] = useState([]);
  const [entries, setEntries] = useState([]);
  const [form, setForm] = useState({ plateNumber: '', parkingId: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [ticket, setTicket] = useState(null);
  const [bill, setBill] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    setError('');

    try {
      const [parkingResponse, entryResponse] = await Promise.all([
        api.get('/parking?limit=100'),
        api.get('/entries?limit=100'),
      ]);
      setParkings(parkingResponse.data.data || []);
      setEntries(entryResponse.data.data || []);
    } catch (err) {
      const message = err.response?.data?.message || 'Failed to load parking and entry data';
      setError(message);
      setParkings([]);
      setEntries([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleEntry(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setBill(null);

    try {
      const response = await api.post('/entries/in', {
        plateNumber: form.plateNumber.toUpperCase(),
        parkingId: Number(form.parkingId),
      });
      setTicket(response.data.ticket);
      setMessage('Car entry registered and ticket generated');
      setForm({ plateNumber: '', parkingId: '' });
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register entry');
    }
  }

  async function handleExit(entryId) {
    setMessage('');
    setError('');
    setTicket(null);

    try {
      const response = await api.put(`/entries/out/${entryId}`);
      setBill(response.data.bill);
      setMessage('Car exit registered and bill generated');
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register exit');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Car Entry & Exit</h1>
        <p className="text-slate-500">Register incoming cars, generate tickets, and bill outgoing cars.</p>
      </div>

      <form onSubmit={handleEntry} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Register Incoming Car</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Plate number</span>
            <input
              value={form.plateNumber}
              onChange={(event) => setForm({ ...form, plateNumber: event.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 uppercase outline-none focus:border-blue-500"
              placeholder="RAD123A"
              required
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Parking</span>
            <select
              value={form.parkingId}
              onChange={(event) => setForm({ ...form, parkingId: event.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              required
              disabled={loading || parkings.length === 0}
            >
              <option value="">
                {loading
                  ? 'Loading parking areas...'
                  : parkings.length === 0
                    ? 'No parking areas available'
                    : 'Select parking'}
              </option>
              {parkings.map((parking) => (
                <option key={parking.id} value={parking.id}>
                  {parking.code} - {parking.parkingName} ({parking.availableSpaces} spaces)
                </option>
              ))}
            </select>
          </label>
          <div className="flex items-end">
            <button className="w-full rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
              Register Entry
            </button>
          </div>
        </div>
        {!loading && parkings.length === 0 && (
          <p className="mt-3 text-sm text-amber-700">
            No parking areas found. Login as admin and register parking first on the Parking page.
          </p>
        )}
      </form>

      <Alert type="success" message={message} />
      <Alert type="error" message={error} />

      {(ticket || bill) && (
        <div className="grid gap-4 md:grid-cols-2">
          {ticket && (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-5 text-sm text-green-900">
              <h3 className="text-lg font-bold">Parking Ticket</h3>
              <p>Ticket: {ticket.ticketNumber}</p>
              <p>Plate: {ticket.plateNumber}</p>
              <p>Parking: {ticket.parkingName}</p>
              <p>Entry: {new Date(ticket.entryDateTime).toLocaleString()}</p>
              <p>Fee/hour: {ticket.feePerHour.toLocaleString()} RWF</p>
            </div>
          )}
          {bill && (
            <div className="rounded-2xl border border-blue-200 bg-blue-50 p-5 text-sm text-blue-900">
              <h3 className="text-lg font-bold">Parking Bill</h3>
              <p>Bill: {bill.billNumber}</p>
              <p>Plate: {bill.plateNumber}</p>
              <p>Hours: {bill.hoursParked}</p>
              <p>Fee/hour: {bill.feePerHour.toLocaleString()} RWF</p>
              <p className="font-bold">Total: {bill.chargedAmount.toLocaleString()} RWF</p>
            </div>
          )}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Entry Records</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Plate</th>
                <th className="px-4 py-3">Parking</th>
                <th className="px-4 py-3">Entry</th>
                <th className="px-4 py-3">Exit</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Action</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold text-slate-900">{entry.plateNumber}</td>
                  <td className="px-4 py-3">{entry.parking?.parkingName}</td>
                  <td className="px-4 py-3">{new Date(entry.entryDateTime).toLocaleString()}</td>
                  <td className="px-4 py-3">
                    {entry.exitDateTime ? new Date(entry.exitDateTime).toLocaleString() : '-'}
                  </td>
                  <td className="px-4 py-3">{entry.chargedAmount.toLocaleString()} RWF</td>
                  <td className="px-4 py-3">{entry.status}</td>
                  <td className="px-4 py-3">
                    {entry.status === 'IN' && (
                      <button
                        onClick={() => handleExit(entry.id)}
                        className="rounded-lg bg-green-600 px-3 py-2 text-xs font-semibold text-white hover:bg-green-700"
                      >
                        Mark Exit
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
