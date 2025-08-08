import React from 'react';

import { Navbar } from '@/components/common/navbar'; // Import the Navbar
import { DomainProvider } from '@/contexts/domain-context'; // Import DomainProvider

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <DomainProvider>
      <div className='flex min-h-screen flex-col'>
        <Navbar /> {/* Render the Navbar here */}
        <main className='flex-1'>{children}</main>{' '}
        {/* Render the specific page content */}
      </div>
    </DomainProvider>
  );
}
