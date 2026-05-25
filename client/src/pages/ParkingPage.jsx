import { useEffect, useState } from 'react';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

const initialForm = {
  code: '',
  parkingName: '',
  availableSpaces: '',
  totalSpaces: '',
  location: '',
  feePerHour: '',
};

export default function ParkingPage() {
  const { isAdmin } = useAuth();
  const [parkings, setParkings] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  async function loadParkings() {
    const response = await api.get('/parking?limit=100');
    setParkings(response.data.data || []);
  }

  useEffect(() => {
    loadParkings().catch(console.error);
  }, []);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');

    try {
      await api.post('/parking', {
        ...form,
        availableSpaces: Number(form.availableSpaces),
        totalSpaces: Number(form.totalSpaces),
        feePerHour: Number(form.feePerHour),
      });
      setMessage('Parking registered successfully');
      setForm(initialForm);
      await loadParkings();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to register parking');
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Parking Management</h1>
        <p className="text-slate-500">Register and track parking locations and available spaces.</p>
      </div>

      {isAdmin && (
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-900">Register Parking</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <Alert type="success" message={message} />
            <Alert type="error" message={error} />
            {[
              ['code', 'Code'],
              ['parkingName', 'Parking name'],
              ['location', 'Location'],
              ['availableSpaces', 'Available spaces'],
              ['totalSpaces', 'Total spaces'],
              ['feePerHour', 'Fee per hour'],
            ].map(([name, label]) => (
              <label key={name} className="block">
                <span className="text-sm font-medium text-slate-700">{label}</span>
                <input
                  type={['availableSpaces', 'totalSpaces', 'feePerHour'].includes(name) ? 'number' : 'text'}
                  value={form[name]}
                  onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                  required
                  min={['availableSpaces', 'feePerHour'].includes(name) ? 0 : 1}
                />
              </label>
            ))}
          </div>
          <button className="mt-5 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">
            Save Parking
          </button>
        </form>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-900">Parking Areas</h2>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Location</th>
                <th className="px-4 py-3">Available</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Fee/hour</th>
              </tr>
            </thead>
            <tbody>
              {parkings.map((parking) => (
                <tr key={parking.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-semibold text-blue-700">{parking.code}</td>
                  <td className="px-4 py-3">{parking.parkingName}</td>
                  <td className="px-4 py-3">{parking.location}</td>
                  <td className="px-4 py-3">{parking.availableSpaces}</td>
                  <td className="px-4 py-3">{parking.totalSpaces}</td>
                  <td className="px-4 py-3">{parking.feePerHour.toLocaleString()} RWF</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
