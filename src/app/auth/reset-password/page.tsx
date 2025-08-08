'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import * as z from 'zod';

import { useResetPassword } from '@/hooks/use-auth';

import { resetPasswordSchema } from '@/schemas/auth';

import Logo from '@/components/common/logo';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Form } from '@/components/ui/form';
import { ControlledPasswordInput } from '@/components/ui/form/controlled-password-input';

import { paths } from '@/constants/paths';

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
  const router = useRouter();

  const { mutate: resetPassword, isPending } = useResetPassword();

  const form = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: {
      password: '',
      confirmPassword: '',
    },
  });

  const onSubmit = (values: ResetPasswordFormValues) => {
    resetPassword(
      { password: values.password },
      {
        onError: (error) => {
          toast.error(error.message);
        },
        onSuccess: () => {
          toast.success('Password reset successfully');
          router.push(paths.auth.login + '?reset=success');
        },
      },
    );
  };

  return (
    <div className='flex min-h-screen items-center justify-center bg-neutral-50 px-4 py-12 dark:bg-neutral-900 sm:px-6 lg:px-8'>
      <Card className='w-full max-w-md'>
        <CardHeader className='space-y-1'>
          <Logo containerStyles='mx-auto mb-4 w-full' width={180} />
          <CardTitle className='text-2xl font-bold'>Reset password</CardTitle>
          <CardDescription>Enter your new password below</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className='space-y-4'>
              <ControlledPasswordInput
                name='password'
                label='New Password'
                placeholder='Enter your new password'
              />
              <ControlledPasswordInput
                name='confirmPassword'
                label='Confirm New Password'
                placeholder='Confirm your new password'
                hideInstructions
              />
              <Button type='submit' className='w-full' isLoading={isPending}>
                Reset password
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
