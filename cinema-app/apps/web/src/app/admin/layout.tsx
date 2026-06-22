'use client';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { useAuthStore } from '@/store/auth.store';
import Toaster from '@/components/Toaster';
import clsx from 'clsx';

const NAV = [
  { href: '/admin/dashboard', label: 'Dashboard' },
  { href: '/admin/halls', label: 'Halls' },
  { href: '/admin/movies', label: 'Movies' },
  { href: '/admin/sessions', label: 'Sessions' },
  { href: '/admin/orders', label: 'Orders' },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuthStore();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!user || user.role !== 'admin') router.replace('/login');
  }, [user]);

  if (!user || user.role !== 'admin') return null;

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-56 bg-gray-900 border-r border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <Link href="/admin/dashboard" className="text-lg font-bold text-cinema">Admin Panel</Link>
        </div>
        <nav className="flex-1 p-2 space-y-1">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={clsx(
                'block px-3 py-2 rounded-lg text-sm transition-colors',
                pathname.startsWith(item.href)
                  ? 'bg-cinema text-white'
                  : 'text-gray-300 hover:bg-gray-800 hover:text-white',
              )}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-800 space-y-2">
          <Link href="/" className="block text-xs text-gray-500 hover:text-gray-300">← View site</Link>
          <button onClick={logout} className="text-xs text-gray-500 hover:text-red-400">Logout</button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-8 overflow-auto">{children}</main>
      <Toaster />
    </div>
  );
}
