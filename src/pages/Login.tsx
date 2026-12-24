import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { loginUser } from '@/redux/slices/userSlice';
import { loginSchema } from '@/schemas';
import type { LoginPayload } from '@/types';

export function Login() {
  const dispatch = useAppDispatch();
  const { loginLoading } = useAppSelector((state) => state.user);
  const navigate = useNavigate();

  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginPayload>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (data: LoginPayload) => {
    const result = await dispatch(loginUser(data)).unwrap();

    if (result) {
      if (result.user.role === 'admin') {
        navigate(redirect || '/admin/orders', { replace: true });
      } else {
        navigate(redirect || '/', { replace: true });
      }
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col items-center w-[90%] sm:w-96 m-auto mt-14 gap-4 text-gray-800 min-h-[52vh]"
    >
      <div className="inline-flex items-center gap-3 mb-2 mt-10">
        <h1 className="text-3xl font-semibold">Login</h1>
        <hr className="w-8 border-none h-0.5 bg-gray-800" />
      </div>

      <input
        type="email"
        placeholder="Email"
        {...register('email')}
        className={`border border-gray-400 rounded py-1.5 px-3.5 w-full ${errors.email ? 'border-red-500' : ''}`}
      />
      {errors.email && <p className="w-full text-left text-xs text-red-600">{errors.email.message}</p>}
      <input
        type="password"
        placeholder="Password"
        {...register('password')}
        className={`border border-gray-400 rounded py-1.5 px-3.5 w-full ${errors.password ? 'border-red-500' : ''}`}
      />
      {errors.password && (
        <p className="w-full text-left text-xs text-red-600">{errors.password.message}</p>
      )}

      <div className="w-full flex justify-start text-sm">
        <Link to="/forgot-password" className="text-gray-700 hover:text-gray-900 font-medium">
          Forgot Password?
        </Link>
      </div>

      <button className="bg-gray-700 active:bg-gray-900 text-white py-2 px-4 w-full disabled:opacity-70" disabled={loginLoading}>
        {loginLoading ? 'Loading...' : 'Login'}
      </button>

      <div className="w-full flex justify-center text-sm mt-1">
        Don't have an account?
        <Link to="/register" className="text-gray-700 hover:text-gray-900 font-medium ml-1">
          Register
        </Link>
      </div>
    </form>
  );
}
