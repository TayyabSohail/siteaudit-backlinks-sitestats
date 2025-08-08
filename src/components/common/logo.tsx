'use client';
import Image from 'next/image';
import Link from 'next/link';

import { cn } from '@/lib/utils';

import { appConfig } from '@/config/app';

type Props = {
  className?: string;
  width?: number;
  containerStyles?: string;
  linkStyles?: string;
};

const Logo = ({
  className,
  width = 240,
  containerStyles,
  linkStyles,
}: Props) => {
  const heightMultiplier = 122 / 874;

  return (
    <div className={cn('flex h-fit w-fit justify-center', containerStyles)}>
      <Link href='/' className={cn(linkStyles)}>
        <Image
          src={appConfig.logo}
          alt='Logo'
          height={width * heightMultiplier}
          width={width}
          className={cn('h-auto w-auto', className)}
        />
      </Link>
    </div>
  );
};

export default Logo;
