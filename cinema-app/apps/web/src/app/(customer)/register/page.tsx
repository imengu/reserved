'use client';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/lib/api';
import Link from 'next/link';

export default function RegisterPage() {
  const { register, handleSubmit, formState: { errors, isSubmitting }, setError } = useForm<{ name: string; email: string; password: string }>();
  const { setAuth } = useAuthStore();
  const router = useRouter();

  const onSubmit = async (data: any) => {
    try {
      const res = await api.post<any>('/auth/register', data);
      setAuth(res.user, res.token);
      router.push('/');
    } catch (e: any) {
      setError('root', { message: e.message });
    }
  };

  return (
    <div className="max-w-md mx-auto mt-20">
      <div className="card p-8 space-y-6">
        <h1 className="text-2xl font-bold text-center">Create Account</h1>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Name</label>
            <input className="input" {...register('name', { required: true })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input" type="email" {...register('email', { required: true })} />
          </div>
          <div>
            <label className="label">Password</label>
            <input className="input" type="password" {...register('password', { required: true, minLength: 6 })} />
          </div>
          {errors.root && <p className="text-red-400 text-sm">{errors.root.message}</p>}
          <button className="btn-primary w-full" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Creating...' : 'Create Account'}
          </button>
        </form>
        <p className="text-center text-sm text-gray-400">
          Already have an account?{' '}
          <Link href="/login" className="text-cinema hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
