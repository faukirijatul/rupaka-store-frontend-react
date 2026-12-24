import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { registerUser } from '@/redux/slices/userSlice';
import { registerSchema } from '@/schemas';
import type { RegisterPayload } from '@/types';

export function Register() {
  const dispatch = useAppDispatch();
  const { registerLoading } = useAppSelector((state) => state.user);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterPayload>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = async (data: RegisterPayload) => {
    if (data.password !== data.confirmPassword) {
      toast.error('Password and Confirm Password not match');
      return;
    }

    const result = await dispatch(registerUser(data)).unwrap();

    if (result.success) {
      navigate('/login', { replace: true });
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col items-center w-[90%] sm:w-96 m-auto mt-14 gap-4 text-gray-800 min-h-[52vh]"
    >
      <div className="inline-flex items-center gap-3 mb-2 mt-10">
        <h1 className="text-3xl font-semibold">Register</h1>
        <hr className="w-8 border-none h-0.5 bg-gray-800" />
      </div>

      <input
        type="text"
        placeholder="Name"
        {...register('name')}
        className={`border border-gray-400 rounded py-1.5 px-3.5 w-full ${errors.name ? 'border-red-500' : ''}`}
      />
      {errors.name && <p className="w-full text-left text-xs text-red-600">{errors.name.message}</p>}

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
        {...register('password', { validate: (value) => value.length >= 6 ? true : 'Password must be at least 6 characters' })}
        className={`border border-gray-400 rounded py-1.5 px-3.5 w-full ${errors.password ? 'border-red-500' : ''}`}
      />
      {errors.password && <p className="w-full text-left text-xs text-red-600">{errors.password.message}</p>}

      <input
        type="password"
        placeholder="Confirm Password"
        {...register('confirmPassword')}
        className={`border border-gray-400 rounded py-1.5 px-3.5 w-full ${errors.confirmPassword ? 'border-red-500' : ''}`}
      />
      {errors.confirmPassword && <p className="w-full text-left text-xs text-red-600">{errors.confirmPassword.message}</p>}

      <button className="bg-gray-700 active:bg-gray-900 text-white py-2 px-4 w-full disabled:opacity-70" disabled={registerLoading}>
        {registerLoading ? 'Loading...' : 'Register'}
      </button>

      <div className="w-full flex justify-center text-sm mt-1">
        Already have an account?
        <Link to="/login" className="text-gray-700 hover:text-gray-900 font-medium ml-1">
          Login
        </Link>
      </div>
    </form>
  );
}
