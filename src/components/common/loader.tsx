'use client';
import Image from 'next/image';

import { cn } from '@/lib/utils';

import { appConfig } from '@/config/app';

type Props = {
  className?: string;
  width?: number;
  containerStyles?: string;
};

const Loader = ({ className, width = 240, containerStyles }: Props) => {
  const heightMultiplier = 122 / 874;

  return (
    <div
      className={cn(
        'absolute left-0 top-0 mx-auto flex min-h-screen w-full animate-pulse items-center justify-center',
        containerStyles,
      )}
    >
      <Image
        src={appConfig.logo}
        alt='Logo'
        height={width * heightMultiplier}
        width={width}
        className={cn(className)}
      />
    </div>
  );
};

export default Loader;
