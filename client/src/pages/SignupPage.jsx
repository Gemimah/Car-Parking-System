import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Alert from '../components/Alert';
import api from '../services/api';

export default function SignupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    try {
      await api.post('/auth/signup', form);
      navigate(`/verify-otp?email=${encodeURIComponent(form.email)}`);
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 px-4 py-10">
      <form onSubmit={handleSubmit} className="w-full max-w-xl rounded-3xl bg-white p-8 shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-wide text-blue-600">Create account</p>
        <h1 className="mt-2 text-3xl font-bold text-slate-900">User Registration</h1>
        <p className="mt-2 text-slate-500">Register as a parking attendant and verify your email.</p>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <Alert type="error" message={error} />
          {[
            ['firstName', 'First name'],
            ['lastName', 'Last name'],
            ['email', 'Email'],
            ['password', 'Password'],
          ].map(([name, label]) => (
            <label key={name} className={name === 'password' ? 'block sm:col-span-2' : 'block'}>
              <span className="text-sm font-medium text-slate-700">{label}</span>
              <input
                type={name === 'password' ? 'password' : name === 'email' ? 'email' : 'text'}
                value={form[name]}
                onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 outline-none focus:border-blue-500"
                required
                minLength={name === 'password' ? 6 : undefined}
              />
            </label>
          ))}
        </div>

        <button className="mt-6 w-full rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700">
          Sign up
        </button>

        <p className="mt-5 text-center text-sm text-slate-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-blue-600">
            Login
          </Link>
        </p>
      </form>
    </main>
  );
}
