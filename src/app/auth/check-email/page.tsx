import { Mail } from 'lucide-react';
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

export default function CheckEmailPage() {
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
            We've sent you a password reset link to your email address. Please
            check your inbox and click the link to reset your password.
          </CardDescription>
        </CardHeader>
        <CardContent className='text-center text-sm text-muted-foreground'>
          <p>
            If you don't see the email, check your spam folder or make sure you
            entered the correct email address.
          </p>
        </CardContent>
        <CardFooter className='flex justify-center'>
          <Link href='/auth/login'>
            <Button variant='outline'>Back to login</Button>
          </Link>
        </CardFooter>
      </Card>
    </div>
  );
}
