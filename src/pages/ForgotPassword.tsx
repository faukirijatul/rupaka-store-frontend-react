import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link } from 'react-router-dom';

import axios from 'axios';
import { getErrorMessage } from '../lib/apiError';
import type { AxiosError } from 'axios';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  withCredentials: true,
});

export function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await api.post('/auth/forgot-password', { email });
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Password reset failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col items-center w-[90%] sm:w-96 m-auto mt-14 gap-4 text-gray-800 min-h-[52vh]"
    >
      <div className="inline-flex items-center gap-3 mb-2 mt-10">
        <h1 className="text-3xl font-semibold">{sent ? 'Check Your Email' : 'Forgot Password?'}</h1>
        <hr className="w-8 border-none h-0.5 bg-gray-800" />
      </div>

      {!sent ? (
        <>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={`border rounded py-1.5 px-3.5 w-full ${error ? 'border-red-500' : 'border-gray-400'}`}
            required
          />

          <button className="bg-gray-700 active:bg-gray-900 text-white py-2 px-4 w-full disabled:opacity-70" disabled={loading}>
            {loading ? 'Sending...' : 'Reset Password'}
          </button>

          {error && <p className="w-full text-center text-sm text-red-600">{error}</p>}
        </>
      ) : (
        <p className="text-sm text-gray-600">
          We've sent a password reset link to your inbox. If you didn't receive it, please check your spam folder.
        </p>
      )}

      <div className="w-full flex justify-center text-sm mt-1 gap-1">
        <Link to="/login" className="text-gray-700 hover:text-gray-900 font-medium">
          Back to login
        </Link>
        <span className="text-gray-400">|</span>
        <Link to="/register" className="text-gray-700 hover:text-gray-900 font-medium">
          Create an account
        </Link>
      </div>
    </form>
  );
}
