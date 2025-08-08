'use client';

import { UserSettingsForm } from '@/components/settings-form';

export default function OnboardingPage() {
  return (
    <div className='container mx-auto flex flex-col items-center justify-center py-10'>
      <h1 className='mb-6 text-3xl font-bold'>Welcome to Keywords Digger</h1>
      <UserSettingsForm type='onboarding' />
    </div>
  );
}
