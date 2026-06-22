'use client';
import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from '@/lib/api';

export default function SetupCheck() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (pathname === '/setup') return;
    api.get<{ setupRequired: boolean }>('/auth/setup-status').then((res) => {
      if (res.setupRequired) router.replace('/setup');
    }).catch(() => {});
  }, [pathname]);

  return null;
}
