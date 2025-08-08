import { type EmailOtpType } from '@supabase/supabase-js';
import { redirect } from 'next/navigation';
import { type NextRequest } from 'next/server';

import { createSupabaseServerClient } from '@/lib/supabase/server';
import { paths } from '@/constants/paths';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const token_hash = searchParams.get('token_hash');
  const type = searchParams.get('type') as EmailOtpType | null;
  const next = type === 'recovery' ? paths.auth.resetPassword : '/';

  if (token_hash && type) {
    const supabase = await createSupabaseServerClient();

    const { error } = await supabase.auth.verifyOtp({
      type,
      token_hash,
    });
    if (error) {
      console.log(error);
      redirect(`${paths.error}?error=${error.message}`);
    }
  }

  redirect(next);
  // redirect the user to an error page with some instructions
}
