'use client';

import { useUser } from '@/hooks/use-auth';

import Loader from '@/components/common/loader';
import { UserSettingsForm } from '@/components/settings-form';

// This is a mock function to simulate fetching user data
// In a real application, you would fetch this data from your backend

export default function SettingsPage() {
  const { loading, user } = useUser();
  if (loading || !user) return <Loader />;
  const userData = user.user_metadata;

  return (
    <div className='container mx-auto flex flex-col items-center justify-center py-10'>
      <h1 className='mb-6 text-3xl font-bold'>Account Settings</h1>
      <UserSettingsForm
        type='settings'
        initialData={{
          firstName: userData.firstName,
          lastName: userData.lastName,
          dataForSeoUsername: userData.dataForSeoUsername,
          dataForSeoPassword: userData.dataForSeoPassword,
          domDetailerApiKey: userData.domDetailerApiKey,
          dataForSeoMinBalance: userData.dataForSeoMinBalance,
          domDetailerMinBalance: userData.domDetailerMinBalance,
        }}
      />
    </div>
  );
}
