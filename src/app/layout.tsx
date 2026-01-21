import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Storefront Runtime Renderer',
  description: 'Multi-tenant storefront rendering engine',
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
