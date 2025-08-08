'use client';

import { ChevronDown } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { cn } from '@/lib/utils';

import { isTopLevelItem, NavItem } from './nav-wrapper';

type NavMenuProps = {
  navItems: NavItem[];
};

export function NavMenu({ navItems }: NavMenuProps) {
  const pathname = usePathname();

  return (
    <nav className='relative z-50 flex items-center space-x-4'>
      {navItems.map((item) => {
        if (isTopLevelItem(item)) {
          // Render top-level item with dropdown
          return (
            <DropdownMenu key={item.label}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  className='flex items-center gap-1 px-3 py-2'
                >
                  {item.icon}
                  {item.label}
                  <ChevronDown className='ml-1 h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className='w-full max-w-sm p-2'
                align='start'
              >
                <DropdownMenuGroup className='grid grid-cols-1 gap-2'>
                  {item.items.map((subItem) => (
                    <DropdownMenuItem key={subItem.label} asChild>
                      <Link
                        href={subItem.href}
                        className={cn(
                          'flex cursor-pointer flex-col items-stretch gap-1 rounded-md p-2 focus:bg-accent',
                          pathname === subItem.href &&
                            'bg-primary/10 text-primary',
                        )}
                      >
                        <div className='flex w-full items-center justify-start font-semibold'>
                          {subItem.icon}
                          <span className='ml-2'>{subItem.label}</span>
                        </div>
                      </Link>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          );
        } else {
          // Render regular link item
          return (
            <Link
              key={item.label}
              href={item.href}
              className={cn(
                'flex items-center rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-accent',
                pathname === item.href
                  ? 'bg-accent text-accent-foreground'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          );
        }
      })}
    </nav>
  );
}
