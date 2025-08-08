import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { Toaster } from 'sonner';

import './globals.css';

import { cn } from '@/lib/utils';

import { appConfig } from '@/config/app';

import AppProviders from './providers';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: { default: appConfig.title, template: `%s | ${appConfig.title}` },
  description: appConfig.description,
  keywords: appConfig.keywords,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang='en' suppressHydrationWarning>
      <body className={cn('font-inter antialiased', inter.variable)}>
        <AppProviders>
          <Toaster richColors />
          {children}
        </AppProviders>
      </body>
    </html>
  );
}
