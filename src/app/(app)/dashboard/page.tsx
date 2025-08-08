'use client';

import { useUser } from '@/hooks/use-auth';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function DashboardPage() {
  const { user } = useUser();
  return (
    <div className='flex min-h-screen flex-col'>
      <main className='flex-1 bg-neutral-50 p-4 dark:bg-neutral-900'>
        <div className='mx-auto max-w-7xl'>
          <Card>
            <CardHeader>
              <CardTitle>Dashboard</CardTitle>
              <CardDescription>Welcome to your dashboard</CardDescription>
            </CardHeader>
            <CardContent>
              {user && (
                <div>
                  <p>
                    <strong>Email:</strong> {user.email}
                  </p>
                  <p>
                    <strong>User ID:</strong> {user.id}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
