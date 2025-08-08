import { createServerClient } from '@supabase/ssr';
import { NextRequest, NextResponse } from 'next/server';

import { paths } from '@/constants/paths';

import { env } from '@/env';

import { Database } from '@/types/supabase';

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value),
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options),
          );
        },
      },
    },
  );

  // const { data } = await supabase.auth.getSession();
  // const user = data.session?.user;

  const {
    data: { user },
  } = await supabase.auth.getUser();
  const pathname = request.nextUrl.pathname;
  if ((isDashboardRoute(pathname) || isOnboardingRoute(pathname)) && !user) {
    const url = request.nextUrl.clone();
    url.pathname = paths.auth.login;
    return NextResponse.redirect(url);
  }
  if (user) {
    const userData = user.user_metadata;
    if (isAuthRoute(pathname) && pathname !== paths.auth.resetPassword) {
      // * if user is on any auth route except reset password
      // * and user is not on the dashboard
      // * redirect to dashboard
      const url = request.nextUrl.clone();
      url.pathname = paths.dashboard.index;
      return NextResponse.redirect(url);
    }
    if (!userData.onboarded && !isOnboardingRoute(pathname)) {
      // * if user is not onboarded
      // * and user is not on onboarding route
      // * redirect to onboarding
      const url = request.nextUrl.clone();
      url.pathname = paths.onboarding;
      return NextResponse.redirect(url);
    }
  }

  return supabaseResponse;
}

const isDashboardRoute = (pathname: string) => {
  return pathname.startsWith('/dashboard');
};

const isOnboardingRoute = (pathname: string) => {
  return pathname.startsWith('/onboarding');
};

const isAuthRoute = (pathname: string) => {
  return pathname.startsWith('/auth');
};
