import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import Sidebar from '@/components/layout/Sidebar';
import '@/styles/globals.css';

export const metadata: Metadata = {
  title: 'Edge AI Monitoring Platform',
  description: 'Realtime monitoring and control platform for Raspberry Pi edge AI devices. Monitor sensor data, predictions, signal analysis, and AI model training.',
  keywords: ['edge AI', 'Raspberry Pi', 'monitoring', 'WPT', 'fault detection', 'industrial IoT'],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body>
        <div className="app-layout">
          <Sidebar />
          <main className="app-main">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
