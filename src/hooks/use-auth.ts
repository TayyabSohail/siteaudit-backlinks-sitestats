'use client';

import { User } from '@supabase/supabase-js';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';

import { supabase } from '@/lib/supabase/client';
import { paths } from '@/constants/paths';

export function useSignUp() {
  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}${paths.auth.emailVerified}`,
        },
      });

      if (error) throw new Error(error.message);
      return data;
    },
  });
}

export function useSignIn() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw new Error(error.message);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      router.push('/dashboard');
      router.refresh();
    },
  });
}

export function useForgotPassword() {
  return useMutation({
    mutationFn: async ({ email }: { email: string }) => {
      const { data, error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}${paths.api.callback.resetPassword}`,
      });

      if (error) throw new Error(error.message);
      return data;
    },
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: async ({ password }: { password: string }) => {
      const { data, error } = await supabase.auth.updateUser({
        password,
      });

      if (error) throw new Error(error.message);
      return data;
    },
  });
}
export function useResendEmail() {
  const [countdown, setCountdown] = useState(0);
  const [resendCount, setResendCount] = useState(0);

  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  const resendMutation = useMutation({
    mutationFn: async () => {
      if (resendCount >= 2) {
        throw new Error('Maximum resend attempts reached');
      }
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: localStorage.getItem('verificationEmail') || '',
      });

      if (error) throw error;
      setResendCount(resendCount + 1);
      setCountdown(60);
    },
    onSuccess: () => {
      toast.success('Verification email resent');
    },
    onError: (error) => {
      toast.error('Failed to resend verification email', {
        description: error.message,
      });
    },
  });
  return {
    countdown,
    resendCount,
    resendMutation,
  };
}

export function useSignOut() {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const { error } = await supabase.auth.signOut();

      if (error) throw new Error(error.message);
      return null;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['user'] });
      router.push(paths.auth.login);
      router.refresh();
    },
  });
}

export function useUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null); // Add error state

  useEffect(() => {
    if (!supabase) return;

    async function getUser() {
      try {
        // Reset error state on new attempt
        setError(null);
        const { data, error: fetchError } = await supabase.auth.getUser(); // Rename error variable to avoid conflict
        if (fetchError) throw fetchError; // Throw the specific error
        setUser(data.user);
      } catch (err) {
        console.error('Error getting user:', err);
        setError(err as Error); // Set the error state
      } finally {
        setLoading(false);
      }
    }

    getUser();

    // Set up auth state listener
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [supabase]);

  return { user, loading, error }; // Return the error state
}
