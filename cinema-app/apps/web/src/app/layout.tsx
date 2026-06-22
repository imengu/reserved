import type { Metadata } from 'next';
import './globals.css';
import SetupCheck from '@/components/SetupCheck';

export const metadata: Metadata = {
  title: 'CinemaApp',
  description: 'Online movie ticket booking',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SetupCheck />
        {children}
      </body>
    </html>
  );
}
