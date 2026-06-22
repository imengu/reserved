'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { api } from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';

interface FormData {
  name: string;
  email: string;
  password: string;
}

export default function SetupPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState('');
  const { register, handleSubmit, formState: { isSubmitting, errors } } = useForm<FormData>();

  useEffect(() => {
    api.get<{ setupRequired: boolean }>('/auth/setup-status').then((res) => {
      if (!res.setupRequired) router.replace('/login');
      else setChecking(false);
    });
  }, []);

  if (checking) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-gray-400">Checking setup status…</p>
      </div>
    );
  }

  const onSubmit = async (data: FormData) => {
    setError('');
    try {
      const res = await api.post<any>('/auth/setup', data);
      setAuth(res.user, res.token);
      router.push('/admin/dashboard');
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-950 px-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold text-white">Welcome to CinemaApp</h1>
          <p className="mt-2 text-gray-400">Create the administrator account to get started.</p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="card p-8 space-y-4">
          <div>
            <label className="label">Full name</label>
            <input
              className="input"
              placeholder="Cinema Admin"
              {...register('name', { required: true })}
            />
          </div>

          <div>
            <label className="label">Email</label>
            <input
              className="input"
              type="email"
              placeholder="admin@cinema.com"
              {...register('email', { required: true })}
            />
          </div>

          <div>
            <label className="label">Password</label>
            <input
              className="input"
              type="password"
              placeholder="Min 6 characters"
              {...register('password', { required: true, minLength: 6 })}
            />
            {errors.password && (
              <p className="text-red-400 text-xs mt-1">Minimum 6 characters required</p>
            )}
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-primary w-full py-3 text-lg"
          >
            {isSubmitting ? 'Creating account…' : 'Create Admin Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
