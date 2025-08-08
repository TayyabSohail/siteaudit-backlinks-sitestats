'use client';

import { Menu } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

import { cn } from '@/lib/utils';

import { isTopLevelItem, NavItem } from './nav-wrapper';

type MobileNavProps = {
  navItems: NavItem[];
};

export function MobileNav({ navItems }: MobileNavProps) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant='ghost' size='icon' className='md:hidden'>
          <Menu className='h-5 w-5' />
          <span className='sr-only'>Toggle menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side='left' className='pr-0'>
        <div className='px-7'>
          <Accordion type='single' collapsible className='mt-6'>
            {navItems.map((item, index) => {
              if (isTopLevelItem(item)) {
                return (
                  <AccordionItem key={item.label} value={`item-${index}`}>
                    <AccordionTrigger className='flex items-center'>
                      {item.icon}
                      <span className='ml-2'>{item.label}</span>
                    </AccordionTrigger>
                    {/* Update the AccordionContent to display descriptions */}
                    <AccordionContent>
                      <div className='flex flex-col space-y-2'>
                        {item.items.map((subItem) => (
                          <div key={subItem.label} className='flex flex-col'>
                            <Link
                              href={subItem.href}
                              onClick={() => setOpen(false)}
                              className={cn(
                                'flex items-center rounded-md px-3 py-2 text-sm transition-colors',
                                pathname === subItem.href
                                  ? 'bg-accent text-accent-foreground'
                                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                              )}
                            >
                              {subItem.icon}
                              {subItem.label}
                            </Link>
                          </div>
                        ))}
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              } else {
                return (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      'flex items-center rounded-md px-3 py-2 text-sm transition-colors',
                      pathname === item.href
                        ? 'bg-accent text-accent-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    )}
                  >
                    {item.icon}
                    {item.label}
                  </Link>
                );
              }
            })}
          </Accordion>
        </div>
      </SheetContent>
    </Sheet>
  );
}
