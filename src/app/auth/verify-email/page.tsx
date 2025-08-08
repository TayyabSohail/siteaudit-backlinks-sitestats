'use client';

import { Mail } from 'lucide-react';
import Link from 'next/link';

import { useResendEmail } from '@/hooks/use-auth';

import Logo from '@/components/common/logo';
import { Button } from '@/components/ui/button';
import { CardFooter } from '@/components/ui/card';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { paths } from '@/constants/paths';

export default function VerifyEmailPage() {
  const { countdown, resendCount, resendMutation } = useResendEmail();

  return (
    <div className='flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 dark:bg-neutral-900 sm:px-6 lg:px-8'>
      <Card className='w-full max-w-md'>
        <CardHeader className='space-y-1'>
          <Logo containerStyles='mx-auto mb-4 w-full' width={180} />
          <div className='flex justify-center'>
            <div className='rounded-full bg-primary/10 p-4'>
              <Mail className='h-8 w-8 text-primary' />
            </div>
          </div>
          <CardTitle className='text-center text-2xl font-bold'>
            Check your email
          </CardTitle>
          <CardDescription className='text-center'>
            We've sent you a verification link to your email address. Please
            check your inbox and click the link to verify your account.
          </CardDescription>
        </CardHeader>
        <CardContent className='text-center text-sm text-muted-foreground'>
          <p>
            If you don't see the email, check your spam folder or make sure you
            entered the correct email address.
          </p>
        </CardContent>
        <CardFooter className='flex flex-col gap-4'>
          <Button
            onClick={() => resendMutation.mutate()}
            isLoading={resendMutation.isPending || countdown > 0}
            disabled={countdown > 0 || resendCount >= 2}
            className='w-full'
          >
            {countdown > 0
              ? `Resend in ${countdown}s`
              : 'Resend verification email'}
          </Button>
          <Link href={paths.auth.login} className='w-full'>
            <Button variant='outline' className='w-full'>
              Back to login
            </Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
