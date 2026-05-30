import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import Alert from '../components/Alert';
import api from '../services/api';

export default function VerifyOtpPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    email: searchParams.get('email') || '',
    otp: '',
  });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);

    try {
      await api.post('/auth/verify-otp', {
        email: form.email.trim(),
        otp: form.otp.trim(),
      });
      setMessage('Account verified. Redirecting to login...');
      setTimeout(() => navigate('/login'), 1000);
    } catch (err) {
      setError(err.response?.data?.message || 'OTP verification failed');
    } finally {
      setLoading(false);
    }
  }

  async function handleResendOtp() {
    setMessage('');
    setError('');
    setLoading(true);

    try {
      const response = await api.post('/auth/resend-otp', { email: form.email.trim() });
      setMessage(response.data.message);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <form onSubmit={handleSubmit} className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Email verification</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">Verify OTP</h1>
        <p className="mt-2 text-slate-500">
          Enter the latest 6-digit code from your email. If you signed up more than once, only the
          newest OTP works.
        </p>

        <div className="mt-6 space-y-4">
          <Alert type="success" message={message} />
          <Alert type="error" message={error} />
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => setForm({ ...form, email: event.target.value })}
              className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              required
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">OTP code</span>
            <input
              inputMode="numeric"
              pattern="\d{6}"
              value={form.otp}
              onChange={(event) =>
                setForm({ ...form, otp: event.target.value.replace(/\D/g, '').slice(0, 6) })
              }
              className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
              required
              maxLength={6}
            />
          </label>
        </div>

        <button
          disabled={loading}
          className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
        >
          Verify account
        </button>

        <button
          type="button"
          disabled={loading || !form.email}
          onClick={handleResendOtp}
          className="mt-3 w-full rounded-xl border border-slate-300 px-4 py-3 font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
        >
          Resend OTP
        </button>

        <Link to="/login" className="mt-5 block text-center text-sm font-semibold text-blue-600">
          Back to login
        </Link>
      </form>
    </main>
  );
}
