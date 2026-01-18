import './globals.css';
import type { Metadata } from 'next';
import { ErrorBoundary } from '@/app/components/ErrorBoundary';

export const metadata: Metadata = {
  title: 'ResoGen',
  description:
    'A real-time collaborative editor for UN resolutions, meant to be used in Model United Nations conferences.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <ErrorBoundary>{children}</ErrorBoundary>
      </body>
    </html>
  );
}
