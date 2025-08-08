import { Globe } from 'lucide-react';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';

import { cn } from '@/lib/utils';

interface FaviconProps {
  src: string | null | undefined;
  title: string;
  className?: string;
}

const Favicon = ({ src, title, className }: FaviconProps) => {
  return (
    <Avatar className={cn('size-8 rounded-full bg-muted p-1.5', className)}>
      <AvatarImage
        src={src || undefined}
        alt={title}
        className='object-contain'
        onError={(e) => {
          e.currentTarget.src = '';
        }}
      />
      <AvatarFallback className='rounded-none'>
        <Globe className='h-5 w-5 text-muted-foreground' />
      </AvatarFallback>
    </Avatar>
  );
};

export default Favicon;
