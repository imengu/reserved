'use client';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth.store';

export default function Navbar() {
  const { user, logout } = useAuthStore();

  return (
    <header className="sticky top-0 z-50 bg-gray-900/80 backdrop-blur border-b border-gray-800">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="text-xl font-bold text-cinema">CinemaApp</Link>
        <nav className="flex items-center gap-4">
          {user ? (
            <>
              {user.role === 'admin' && (
                <Link href="/admin/dashboard" className="text-sm text-gray-300 hover:text-white">Admin</Link>
              )}
              <Link href="/orders/my" className="text-sm text-gray-300 hover:text-white">My Tickets</Link>
              <button onClick={logout} className="btn-ghost text-sm">Logout</button>
            </>
          ) : (
            <>
              <Link href="/login" className="text-sm text-gray-300 hover:text-white">Login</Link>
              <Link href="/register" className="btn-primary text-sm">Sign up</Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
