import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'VideoConnect – Instant Video Calls',
  description: 'Create or join video calls instantly. No downloads required. Share a link and connect.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
