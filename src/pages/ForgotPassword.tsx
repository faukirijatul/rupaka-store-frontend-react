import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { forgotPassword } from '@/services/http/auth';
import { getErrorMessage } from '@/lib/apiError';
import { forgotSchema } from '@/schemas';

export function ForgotPassword() {
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<{ email: string }>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: { email: string }) => {
    setLoading(true);
    setError('');

    try {
      await forgotPassword(data.email);
      setSent(true);
    } catch (err) {
      setError(getErrorMessage(err as Error, 'Password reset failed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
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
            {...register('email')}
            className={`border rounded py-1.5 px-3.5 w-full ${error ? 'border-red-500' : 'border-gray-400'}`}
          />
          {errors.email && <p className="w-full text-left text-xs text-red-600">{errors.email.message}</p>}

          <button className="bg-gray-700 active:bg-gray-900 text-white py-2 px-4 w-full disabled:opacity-70" disabled={loading}>
            {loading ? 'Sending...' : 'Reset Password'}
          </button>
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
