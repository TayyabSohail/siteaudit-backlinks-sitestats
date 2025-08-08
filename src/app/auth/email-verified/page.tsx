'use client';

import { CheckCircle } from 'lucide-react';
import Link from 'next/link';

import Logo from '@/components/common/logo';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

import { paths } from '@/constants/paths';

export default function VerifyEmailPage() {
  return (
    <div className='flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 dark:bg-neutral-900 sm:px-6 lg:px-8'>
      <Card className='w-full max-w-md'>
        <CardHeader className='space-y-1'>
          <Logo containerStyles='mx-auto mb-4 w-full' width={180} />
          <div className='flex justify-center'>
            <div className='rounded-full bg-green-100 p-4'>
              <CheckCircle className='h-8 w-8 text-green-600' />
            </div>
          </div>
          <CardTitle className='text-center text-2xl font-bold'>
            Email Verified Successfully
          </CardTitle>
          <CardDescription className='text-center'>
            You have successfully verified your email address. You can now
            continue using our services.
          </CardDescription>
        </CardHeader>
        <CardContent className='text-center text-sm text-muted-foreground'>
          <p>
            Log in to your account and start exploring the features and
            functionalities of our platform.
          </p>
        </CardContent>
        <CardFooter className='flex flex-col gap-4'>
          <Link href={paths.auth.login} className='w-full'>
            <Button className='w-full'>Login</Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
