'use client';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function LoginPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm<{ email: string; password: string }>();
  const { setAuth } = useAuthStore();
  const router = useRouter();

  const onSubmit = async (data: { email: string; password: string }) => {
    try {
      const res = await api.post<any>('/auth/login', data);
      setAuth(res.user, res.token);
      router.push(res.user.role === 'admin' ? '/admin/dashboard' : '/');
    } catch (e: any) {
      setError('root', { message: e.message });
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20">
      <div className="card p-8 space-y-6">
        <h1 className="text-2xl font-bold text-center">Sign In</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" {...register('email', { required: true })} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" {...register('password', { required: true })} />
          </div>
          {errors.root && <p className="text-red-400 text-sm">{errors.root.message}</p>}
          <button className="btn-primary w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-400">
          Don&apos;t have an account?{' '}
          <Link href="/register" className="text-cinema hover:underline">Sign up</Link>
        </p>
      </div>
    </div>
  );
}
