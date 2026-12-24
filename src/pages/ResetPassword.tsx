import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import axios from 'axios';
import { getErrorMessage } from '../lib/apiError';

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}/api/v1`,
  withCredentials: true,
});

export function ResetPassword() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') ?? '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError('');

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    setLoading(true);
    try {
      await api.post('/auth/reset-password', { token, password });
      setSuccess(true);
    } catch (err) {
      setError(getErrorMessage(err, 'Password reset failed'));
    } finally {
      setLoading(false);
    }
  };

  if (!token) {
    return (
      <div className="flex flex-col items-center w-[90%] sm:w-96 m-auto mt-14 gap-4 text-gray-800 min-h-[52vh]">
        <div className="inline-flex items-center gap-3 mb-2 mt-10">
          <h1 className="text-3xl font-semibold">Invalid Reset Link</h1>
          <hr className="w-8 border-none h-0.5 bg-gray-800" />
        </div>
        <p className="text-sm text-gray-600 text-center">
          The password reset link is invalid or has expired. Please{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
            log in
          </Link>{' '}
          or request a new reset link.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col items-center w-[90%] sm:w-96 m-auto mt-14 gap-4 text-gray-800 min-h-[52vh]"
    >
      <div className="inline-flex items-center gap-3 mb-2 mt-10">
        <h1 className="text-3xl font-semibold">Reset Password</h1>
        <hr className="w-8 border-none h-0.5 bg-gray-800" />
      </div>

      {success ? (
        <p className="text-sm text-gray-600 text-center">
          Your password has been reset successfully.{' '}
          <Link to="/login" className="text-blue-600 hover:text-blue-700 font-medium">
            Log in
          </Link>{' '}
          with your new password.
        </p>
      ) : (
        <>
          <input
            type="password"
            placeholder="New password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={`border rounded py-1.5 px-3.5 w-full ${error ? 'border-red-500' : 'border-gray-400'}`}
            minLength={8}
            required
          />

          <input
            type="password"
            placeholder="Confirm password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className={`border rounded py-1.5 px-3.5 w-full ${error ? 'border-red-500' : 'border-gray-400'}`}
            required
          />

          {error && <p className="w-full text-center text-sm text-red-600">{error}</p>}

          <button className="bg-gray-700 active:bg-gray-900 text-white py-2 px-4 w-full disabled:opacity-70" disabled={loading}>
            {loading ? 'Saving...' : 'Reset Password'}
          </button>
        </>
      )}

      <div className="w-full flex justify-center text-sm mt-4 gap-1">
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
