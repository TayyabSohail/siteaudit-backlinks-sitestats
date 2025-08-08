import type { Metadata } from 'next';

import { Navbar } from '@/components/common/navbar';
import { LogsTable } from '@/components/logs/logs-table';

export const metadata: Metadata = {
  title: 'Logs',
  description: 'View search logs and cost details',
};

export default function LogsPage() {
  return (
    <div>
      <Navbar />
      <div className='container mx-auto flex flex-col gap-4 p-4 md:p-8'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>Logs</h1>
          <p className='text-muted-foreground'>
            View and filter system activity logs
          </p>
        </div>
        <LogsTable />
      </div>
    </div>
  );
}
