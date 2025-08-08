import { LucideIcon } from 'lucide-react';
import React from 'react';
import { IconType } from 'react-icons/lib';

import { cn } from '@/lib/utils';

type Props = {
  children: React.ReactNode;
  variant: 'info' | 'warning' | 'error' | 'success';
  icon: IconType | LucideIcon;
};

const Banner = ({ children, variant, icon: Icon }: Props) => {
  return (
    <div
      className={cn('flex items-center gap-2 px-4 py-2 text-white', {
        'bg-amber-500': variant === 'warning',
        'bg-red-500': variant === 'error',
        'bg-green-500': variant === 'success',
        'bg-blue-500': variant === 'info',
      })}
    >
      <Icon size={20} />
      {children}
    </div>
  );
};

export default Banner;
