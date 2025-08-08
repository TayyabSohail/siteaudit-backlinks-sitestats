import Link from 'next/link';

import { Button } from '@/components/ui/button';

import { paths } from '@/constants/paths';

export function HeroSection() {
  return (
    <div className='relative min-h-screen overflow-hidden bg-gradient-to-b from-primary/20 to-background py-16 sm:py-24 lg:py-32'>
      <div className='mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8'>
        <div className='relative z-10 text-center'>
          <h1 className='text-4xl font-extrabold tracking-tight text-primary sm:text-5xl lg:text-6xl'>
            Unlock the Power of Keywords
          </h1>
          <p className='mx-auto mt-6 max-w-3xl text-xl text-muted-foreground'>
            Discover, analyze, and optimize your content with Keywords Digger.
            Our advanced research tools help you stay ahead in the SEO game.
          </p>
          <div className='mt-10 flex justify-center gap-4'>
            <Link href={paths.auth.login}>
              <Button size='lg'>Get Started</Button>
            </Link>
            <Link href={paths.auth.signup}>
              <Button variant='outline' size='lg'>
                Sign Up
              </Button>
            </Link>
          </div>
        </div>
      </div>
      <div className='absolute inset-0 z-0 opacity-20'>
        <svg
          className='h-full w-full'
          viewBox='0 0 1000 1000'
          xmlns='http://www.w3.org/2000/svg'
        >
          <defs>
            <pattern
              id='grid'
              width='50'
              height='50'
              patternUnits='userSpaceOnUse'
            >
              <path
                d='M 50 0 L 0 0 0 50'
                fill='none'
                stroke='currentColor'
                strokeWidth='1'
              />
            </pattern>
          </defs>
          <rect width='100%' height='100%' fill='url(#grid)' />
        </svg>
      </div>
    </div>
  );
}
